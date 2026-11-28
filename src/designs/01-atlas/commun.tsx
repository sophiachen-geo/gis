/**
 * Atlas vivant — appareil cartographique commun aux trois planches :
 * le cadre (double filet, amorces graduées, réticule, lecture en marge) et sa caméra,
 * l’échelle graphique, les cartons emboîtés (tableau d’assemblage, choix d’échelle)
 * et la mise en page de la feuille.
 */
import { createContext, useContext, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type MutableRefObject, type PointerEvent, type ReactNode } from "react";
import { PORT, REGION, interpolerEmprise, stationVQ, vue, type Emprise, type Vue } from "../../core/geo";
import { pasClavier, useMouvementReduit, useTaille } from "../../core/hooks";
import { EXPERIENCES, nb, type NumExperience } from "../../core/content";
import { depuisPlan, exprimer, lire, versPlan, type EN, type ScrId } from "../../core/geodesy";
import { Plan, TRACES } from "./fond";

// ───────────────────────────────────────────── contexte de l’atlas
export interface Ctx {
  /** Corps de base (px) : la plus petite taille de texte de la planche. */
  u: number;
  /** Mise en page étroite (marge sous la carte). */
  etroit: boolean;
  /** Largeur de la scène (px). */
  largeur: number;
  exp: NumExperience;
  surExp: (e: NumExperience) => void;
  /** Dernière emprise montrée par le cadre : la caméra repart de là quand la planche ou l’échelle change. */
  camera: MutableRefObject<Emprise | null>;
  /** État des planches, conservé quand on tourne la page. */
  etape: number;
  setEtape: (n: number | ((p: number) => number)) => void;
  ech: number;
  setEch: (n: number) => void;
  second: "B" | "C";
  setSecond: (s: "B" | "C") => void;
  coord: EN;
  setCoord: (c: EN | ((p: EN) => EN)) => void;
}
export const AtlasCtx = createContext<Ctx>(null as unknown as Ctx);
export const useAtlas = () => useContext(AtlasCtx);

/** Espaces insécables devant la ponctuation haute. */
export const typo = (s: string) => s.replace(/ ([?!;:»])/g, "\u00a0$1").replace(/« /g, "«\u00a0");

export const ROMAIN: Record<NumExperience, string> = { 1: "I", 2: "II", 3: "III" };
const COURT: Record<NumExperience, string> = { 1: "La valeur", 2: "Les systèmes", 3: "Les couches" };

/** Centre de la feuille du port (planche II). */
export const CENTRE_PORT = { x: 332150, y: 5186650 };
/** Les trois cadrages de la planche II, du quai à la région. */
export const ECHELLES = [
  { largeur: 1350, limites: PORT, nom: "le quai" },
  { largeur: 9000, limites: REGION, nom: "la ville" },
  { largeur: 72000, limites: REGION, nom: "la région" },
];

// ───────────────────────────────────────────── emprises
/** Fenêtre centrée de `largeurM` mètres au rapport donné, réduite et recentrée pour tenir dans `limites`. */
export function fenetre(centre: { x: number; y: number }, largeurM: number, ratio: number, limites?: Emprise): Emprise {
  let w = largeurM;
  let cx = centre.x, cy = centre.y;
  if (limites) {
    w = Math.min(w, limites.xmax - limites.xmin, (limites.ymax - limites.ymin) * ratio);
    const h = w / ratio;
    cx = Math.min(Math.max(cx, limites.xmin + w / 2), limites.xmax - w / 2);
    cy = Math.min(Math.max(cy, limites.ymin + h / 2), limites.ymax - h / 2);
  }
  const h = w / ratio;
  return { xmin: cx - w / 2, xmax: cx + w / 2, ymin: cy - h / 2, ymax: cy + h / 2 };
}

/** Échelle nominale : celle qu’aurait la planche imprimée sur 18 cm de large. Arrondie à deux chiffres significatifs. */
export function echelleNominale(e: Emprise): number {
  const d = (e.xmax - e.xmin) / 0.18;
  const p = 10 ** (Math.floor(Math.log10(d)) - 1);
  return Math.round(d / p) * p;
}

// ───────────────────────────────────────────── le cadre : mesures et caméra
export interface EtatCadre {
  ref: React.RefObject<HTMLDivElement | null>;
  /** Taille extérieure (px). */
  W: number;
  H: number;
  /** Largeur de la bande entre les deux filets. */
  b: number;
  /** Taille du champ de la carte. */
  w: number;
  h: number;
  /** Vue courante : pendant un mouvement de caméra, elle change à chaque image. */
  v: Vue | null;
  /** Vue d’arrivée (cadrage demandé). */
  vCible: Vue | null;
  /** Vrai tant que la caméra n’est pas arrivée. */
  mouvement: boolean;
}

const adoucir = (p: number) => (p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2);
/** Même centre, même largeur, hauteur donnée par le rapport du cadre. */
const ajuster = (e: Emprise, ratio: number): Emprise => {
  const cx = (e.xmin + e.xmax) / 2, cy = (e.ymin + e.ymax) / 2, w = e.xmax - e.xmin, h = w / ratio;
  return { xmin: cx - w / 2, xmax: cx + w / 2, ymin: cy - h / 2, ymax: cy + h / 2 };
};
const proches = (a: Emprise, b: Emprise) => {
  const t = (b.xmax - b.xmin) * 0.004;
  return Math.abs(a.xmin - b.xmin) < t && Math.abs(a.xmax - b.xmax) < t && Math.abs(a.ymin - b.ymin) < t && Math.abs(a.ymax - b.ymax) < t;
};

/**
 * Mesure le cadre et pilote sa caméra : quand le cadrage demandé change (autre planche, autre
 * échelle, autre passe), l’emprise montrée glisse continûment de l’ancienne à la nouvelle.
 * Les trois planches sont ainsi trois cadrages d’un même territoire.
 */
export function useCadre(calc: (ratio: number) => Emprise, deps: unknown[]): EtatCadre {
  const { u, etroit, camera } = useAtlas();
  const reduit = useMouvementReduit();
  const [ref, t] = useTaille<HTMLDivElement>();
  const b = Math.round(u * (etroit ? 2.1 : 2.55));
  const w = Math.max(20, Math.round(t.largeur) - 2 * b);
  const h = Math.max(20, Math.round(t.hauteur) - 2 * b);
  const pret = t.largeur > 0;
  const ratio = w / h;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const cible = useMemo(() => (pret ? calc(ratio) : null), [w, h, pret, ...deps]);
  const [enRoute, setEnRoute] = useState<Emprise | null>(null);
  const [arrivee, setArrivee] = useState<Emprise | null>(null);

  useLayoutEffect(() => {
    if (!cible) return;
    const depart = camera.current ? ajuster(camera.current, ratio) : null;
    if (!depart || reduit || proches(depart, cible)) {
      camera.current = cible;
      setEnRoute(null);
      setArrivee(cible);
      return;
    }
    const duree = 520 + 70 * Math.abs(Math.log2((cible.xmax - cible.xmin) / (depart.xmax - depart.xmin)));
    let raf = 0;
    let t0 = 0;
    setEnRoute(depart);
    const pas = (now: number) => {
      if (!t0) t0 = now;
      const p = Math.min(1, (now - t0) / duree);
      if (p >= 1) {
        camera.current = cible;
        setEnRoute(null);
        setArrivee(cible);
        return;
      }
      const e = interpolerEmprise(depart, cible, adoucir(p));
      camera.current = e;
      setEnRoute(e);
      raf = requestAnimationFrame(pas);
    };
    raf = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cible, reduit]);

  const montree = enRoute ?? (arrivee === cible || !camera.current || !cible ? cible : ajuster(camera.current, ratio));
  const v = useMemo(() => (montree ? vue(montree, w, h, "contain") : null), [montree, w, h]);
  const vCible = useMemo(() => (cible ? vue(cible, w, h, "contain") : null), [cible, w, h]);
  return { ref, W: Math.round(t.largeur), H: Math.round(t.hauteur), b, w, h, v, vCible, mouvement: montree !== cible };
}

// ───────────────────────────────────────────── amorces (graduations du cadre)
export type Encre = "noir" | "magenta" | "gris";
export type Cote = "bas" | "haut" | "gauche" | "droite";
/** Étiquette à la manière des cartes topographiques : chiffres principaux en grand. */
export type Etiquette = string | { a: string; b: string; c?: string; suf?: string } | { t: string; hemi: string };
export interface Amorce {
  /** Position le long du côté (px, repère du champ). */
  pos: number;
  lab?: Etiquette;
}
export interface Graduation {
  amorces: Amorce[];
  encre?: Encre;
  /** Graduations présentes mais sans système de référence : étiquettes suivies d’un « ? ». */
  indefini?: boolean;
}
export interface Epingle {
  cote: Cote;
  pos: number;
  texte: string;
  encre: Encre;
}

const multiples = (min: number, max: number, pas: number) => {
  const out: number[] = [];
  for (let k = Math.ceil(min / pas - 1e-9); k * pas <= max + 1e-9; k++) out.push(k * pas);
  return out;
};

/** Pas « rond » (m) tel que deux lignes soient distantes d’au moins `minPx`. */
export function pasRond(k: number, minPx: number): number {
  for (const p of [20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000]) if (p * k >= minPx) return p;
  return 100000;
}

function etiquetteUTM(val: number, axe: "E" | "N", pas: number, premier: boolean): Etiquette {
  const s = String(Math.round(val));
  const n = axe === "E" ? 1 : 2;
  const a = s.slice(0, n), b = s.slice(n, n + 2), c = s.slice(n + 2);
  if (pas >= 1000) return premier ? { a, b, c, suf: ` m ${axe}` } : { a, b };
  return { a, b, c };
}

/** Carroyage du plan de dessin (UTM 19N NAD83) : lignes et amorces. */
export function carroyagePlan(v: Vue, pas: number, pasLab = pas) {
  const e = v.emprise;
  const xs = multiples(e.xmin, e.xmax, pas), ys = multiples(e.ymin, e.ymax, pas);
  const lab = (val: number) => Math.abs(val / pasLab - Math.round(val / pasLab)) < 1e-6;
  const premierX = xs.find(lab), premierY = ys.find(lab);
  return {
    pas,
    lignes: [...xs.map((x) => [v.x(x), 0, v.x(x), v.hauteur]), ...ys.map((y) => [0, v.y(y), v.largeur, v.y(y)])] as number[][],
    bas: xs.map((x): Amorce => ({ pos: v.x(x), lab: lab(x) ? etiquetteUTM(x, "E", pasLab, x === premierX) : undefined })),
    gauche: ys.map((y): Amorce => ({ pos: v.y(y), lab: lab(y) ? etiquetteUTM(y, "N", pasLab, y === premierY) : undefined })),
  };
}

/** Droite « coordonnée = valeur » d’un autre système projeté, tracée dans le champ ; croisements avec les bords. */
export function droiteScr(v: Vue, scr: ScrId, axe: "E" | "N", valeur: number) {
  const coins = [
    [v.emprise.xmin, v.emprise.ymin], [v.emprise.xmax, v.emprise.ymin], [v.emprise.xmin, v.emprise.ymax], [v.emprise.xmax, v.emprise.ymax],
  ].map(([E, N]) => exprimer(depuisPlan({ E, N }), scr));
  const autre = axe === "E" ? coins.map((c) => c.N) : coins.map((c) => c.E);
  const m = (Math.max(...autre) - Math.min(...autre)) * 0.2 + 50;
  const t0 = Math.min(...autre) - m, t1 = Math.max(...autre) + m;
  const p = (t: number) => {
    const q = versPlan(lire(axe === "E" ? { E: valeur, N: t } : { E: t, N: valeur }, scr));
    return v.pt(q.E, q.N);
  };
  const [x1, y1] = p(t0), [x2, y2] = p(t1);
  // croisements : bord haut / bas pour une droite « E », bord gauche / droit pour une droite « N »
  const enY = (y: number) => x1 + ((y - y1) / (y2 - y1)) * (x2 - x1);
  const enX = (x: number) => y1 + ((x - x1) / (x2 - x1)) * (y2 - y1);
  return axe === "E"
    ? { seg: [x1, y1, x2, y2], debut: enY(v.hauteur), fin: enY(0) }
    : { seg: [x1, y1, x2, y2], debut: enX(0), fin: enX(v.largeur) };
}

/** Carroyage d’un second système projeté (NAD27, MTM…), surimprimé : lignes, amorces en haut et à droite. */
export function carroyageScr(v: Vue, scr: ScrId, pas: number, pasLab = pas) {
  const coins = [
    [v.emprise.xmin, v.emprise.ymin], [v.emprise.xmax, v.emprise.ymin], [v.emprise.xmin, v.emprise.ymax], [v.emprise.xmax, v.emprise.ymax],
  ].map(([E, N]) => exprimer(depuisPlan({ E, N }), scr));
  const es = multiples(Math.min(...coins.map((c) => c.E)), Math.max(...coins.map((c) => c.E)), pas);
  const ns = multiples(Math.min(...coins.map((c) => c.N)), Math.max(...coins.map((c) => c.N)), pas);
  const lab = (val: number) => Math.abs(val / pasLab - Math.round(val / pasLab)) < 1e-6;
  const lignes: number[][] = [];
  const haut: Amorce[] = [], droite: Amorce[] = [];
  const dansX = (x: number) => x >= 0 && x <= v.largeur, dansY = (y: number) => y >= 0 && y <= v.hauteur;
  const premierE = es.filter((e) => lab(e) && dansX(droiteScr(v, scr, "E", e).fin))[0];
  const premierN = ns.filter((n) => lab(n) && dansY(droiteScr(v, scr, "N", n).fin))[0];
  for (const e of es) {
    const d = droiteScr(v, scr, "E", e);
    lignes.push(d.seg);
    if (dansX(d.fin)) haut.push({ pos: d.fin, lab: lab(e) ? etiquetteUTM(e, "E", pasLab, e === premierE) : undefined });
  }
  for (const n of ns) {
    const d = droiteScr(v, scr, "N", n);
    lignes.push(d.seg);
    if (dansY(d.fin)) droite.push({ pos: d.fin, lab: lab(n) ? etiquetteUTM(n, "N", pasLab, n === premierN) : undefined });
  }
  return { pas, lignes, haut, droite };
}

/** Abscisse (plan) où le méridien `lon` coupe la droite N = constante. */
export function croiseMeridien(lon: number, N: number, E0: number): number {
  let E = E0;
  for (let i = 0; i < 3; i++) E = versPlan({ lon, lat: depuisPlan({ E, N }).lat }).E;
  return E;
}
/** Ordonnée (plan) où le parallèle `lat` coupe la droite E = constante. */
export function croiseParallele(lat: number, E: number, N0: number): number {
  let N = N0;
  for (let i = 0; i < 3; i++) N = versPlan({ lon: depuisPlan({ E, N }).lon, lat }).N;
  return N;
}

/** Degrés, minutes — et secondes quand le pas des amorces descend sous la minute. */
const dm = (v: number, axe: "lat" | "lon", avecHemi: boolean, secondes: boolean): Etiquette => {
  const total = Math.round(Math.abs(v) * (secondes ? 3600 : 60));
  const d = Math.floor(total / (secondes ? 3600 : 60));
  const m = secondes ? Math.floor((total % 3600) / 60) : total % 60;
  const t = `${d}° ${String(m).padStart(2, "0")}′` + (secondes ? ` ${String(total % 60).padStart(2, "0")}″` : "");
  const h = axe === "lat" ? (v >= 0 ? "N" : "S") : v >= 0 ? "E" : "O";
  return avecHemi ? { t, hemi: h } : t;
};

/** Pas des amorces géographiques, en minutes d’arc (de la seconde au degré). */
const PAS_ARC = [1 / 60, 2 / 60, 5 / 60, 10 / 60, 15 / 60, 0.5, 1, 2, 5, 10, 20, 30, 60];

/** Amorces géographiques (longitudes sur les bords haut et bas, latitudes à gauche et à droite). */
export function amorcesGeo(v: Vue, minPx = 96) {
  const e = v.emprise;
  const cx = (e.xmin + e.xmax) / 2, cy = (e.ymin + e.ymax) / 2;
  const so = depuisPlan({ E: e.xmin, N: e.ymin }), ne = depuisPlan({ E: e.xmax, N: e.ymax });
  const no = depuisPlan({ E: e.xmin, N: e.ymax }), se = depuisPlan({ E: e.xmax, N: e.ymin });
  const pxLon = (v.largeur / Math.abs(se.lon - so.lon)) / 60, pxLat = (v.hauteur / Math.abs(no.lat - so.lat)) / 60; // px par minute
  const choisir = (px: number) => PAS_ARC.find((m) => m * px >= minPx) ?? 60;
  const mLon = choisir(pxLon), mLat = choisir(pxLat);
  const pLon = mLon / 60, pLat = mLat / 60;
  const lons = multiples(Math.min(so.lon, no.lon) - pLon, Math.max(se.lon, ne.lon) + pLon, pLon);
  const lats = multiples(Math.min(so.lat, se.lat) - pLat, Math.max(no.lat, ne.lat) + pLat, pLat);
  const dedans = (p: number, max: number) => p >= 0 && p <= max;
  const cote = (vals: number[], pos: (val: number) => number, max: number, axe: "lat" | "lon", pasMin: number, premierADroite: boolean): Amorce[] => {
    const a = vals.map((val) => ({ val, pos: pos(val) })).filter((x) => dedans(x.pos, max));
    // l’hémisphère est porté par la première amorce étiquetable (loin des coins)
    const marge = v.largeur * 0.04;
    const ordre = premierADroite ? a.slice().reverse() : a;
    const porteur = ordre.find((x) => x.pos > marge && x.pos < max - marge);
    return a.map((x) => ({ pos: x.pos, lab: dm(x.val, axe, x === porteur, pasMin < 1) }));
  };
  return {
    bas: cote(lons, (l) => v.x(croiseMeridien(l, e.ymin, cx)), v.largeur, "lon", mLon, false),
    haut: cote(lons, (l) => v.x(croiseMeridien(l, e.ymax, cx)), v.largeur, "lon", mLon, false),
    gauche: cote(lats, (l) => v.y(croiseParallele(l, e.xmin, cy)), v.hauteur, "lat", mLat, false).reverse(),
    droite: cote(lats, (l) => v.y(croiseParallele(l, e.xmax, cy)), v.hauteur, "lat", mLat, false).reverse(),
  };
}

// ───────────────────────────────────────────── le cadre : dessin
const ENCRE: Record<Encre, string> = { noir: "var(--noir)", magenta: "var(--magenta)", gris: "var(--gris)" };

function TexteEtiquette({ lab, indefini }: { lab: Etiquette; indefini?: boolean }) {
  const doute = indefini ? "\u202f?" : "";
  if (typeof lab === "string") return <>{lab + doute}</>;
  if ("t" in lab)
    return (
      <>
        {lab.t}
        <tspan className="at-am__hemi" dx="0.3em">
          {lab.hemi}
        </tspan>
        {doute}
      </>
    );
  return (
    <>
      <tspan className="at-am__petit">{lab.a}</tspan>
      <tspan className="at-am__grand">{lab.b}</tspan>
      {lab.c && <tspan className="at-am__petit">{lab.c}</tspan>}
      {lab.suf && <tspan className="at-am__petit">{lab.suf}</tspan>}
    </>
  );
}

export interface ReticuleLecture {
  bas?: string;
  gauche?: string;
  haut?: string;
  droite?: string;
  /** Encre des lectures du haut et de droite (par défaut : noir). */
  encreSecond?: Encre;
}

interface CadreProps {
  c: EtatCadre;
  /** Description de la carte pour les lecteurs d’écran. */
  etiquette: string;
  graduations?: Partial<Record<Cote, Graduation>>;
  epingles?: Epingle[];
  /** Position du réticule (px, repère du champ) ; null = pas de réticule. */
  reticule?: { x: number; y: number } | null;
  lecture?: ReticuleLecture;
  surReticule?: (p: { x: number; y: number } | null) => void;
  /** Contenu SVG du champ (découpé au filet intérieur). */
  children?: ReactNode;
  /** Contenu SVG par-dessus le cadre, non découpé (repère du champ). */
  dessus?: ReactNode;
  /** Contenu HTML positionné dans le champ. */
  html?: ReactNode;
  className?: string;
}

export function Cadre({ c, etiquette, graduations = {}, epingles = [], reticule, lecture, surReticule, children, dessus, html, className }: CadreProps) {
  const { u } = useAtlas();
  const id = useId().replace(/:/g, "");
  const { W, H, b, w, h } = c;
  const raf = useRef(0);
  const dernier = useRef<{ x: number; y: number } | null>(null);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const bouger = (e: PointerEvent<HTMLDivElement>) => {
    if (!surReticule || !c.ref.current) return;
    const r = c.ref.current.getBoundingClientRect();
    const x = e.clientX - r.left - b, y = e.clientY - r.top - b;
    if (x < 0 || y < 0 || x > w || y > h) return;
    dernier.current = { x, y };
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => surReticule(dernier.current));
  };
  const touche = (e: KeyboardEvent<HTMLDivElement>) => {
    if (!surReticule || e.target !== e.currentTarget) return;
    const d = pasClavier(e, 4);
    if (!d) return;
    e.preventDefault();
    const p = reticule ?? { x: w / 2, y: h / 2 };
    surReticule({ x: Math.min(w, Math.max(0, p.x + d.dx)), y: Math.min(h, Math.max(0, p.y + d.dy)) });
  };

  const tick = u * 0.42;
  const corps = u; // étiquettes d’amorces
  const coin = u * 1.6; // pas d’étiquette trop près des coins
  const amorces = (cote: Cote, g: Graduation) => {
    const couleur = ENCRE[g.indefini ? "gris" : (g.encre ?? "noir")];
    const horiz = cote === "bas" || cote === "haut";
    const max = horiz ? w : h;
    // une étiquette cède la place à l’épingle qui tombe sur elle
    const onglets = epingles.filter((e) => e.cote === cote).map((e) => ({ pos: e.pos, n: e.texte.length }));
    const lu = reticule && lecture ? lecture[cote] : undefined;
    if (reticule && lu) onglets.push({ pos: horiz ? reticule.x : reticule.y, n: lu.length });
    const gene = (p: number) => onglets.some((e) => Math.abs(e.pos - p) < (e.n * corps * 0.56 + corps * 0.9) / 2 + corps * 2.7);
    return (
      <g key={cote} stroke={couleur} fill={couleur} className={"at-am" + (g.indefini ? " at-am--indefini" : "")}>
        {g.amorces.map((a, i) => {
          const p = a.pos;
          const long = a.lab ? tick : tick * 0.55;
          const [x1, y1, x2, y2] =
            cote === "bas" ? [b + p, b + h, b + p, b + h + long] : cote === "haut" ? [b + p, b, b + p, b - long] : cote === "gauche" ? [b, b + p, b - long, b + p] : [b + w, b + p, b + w + long, b + p];
          const montrer = a.lab && p > coin && p < max - coin && !gene(p);
          const tx = cote === "gauche" ? b * 0.5 : cote === "droite" ? b + w + b * 0.5 : b + p;
          const ty = cote === "bas" ? b + h + b * 0.5 : cote === "haut" ? b * 0.5 : b + p;
          return (
            <g key={i}>
              <line x1={x1} y1={y1} x2={x2} y2={y2} strokeWidth={a.lab ? 0.9 : 0.6} />
              {montrer && (
                <text
                  x={tx}
                  y={ty}
                  stroke="none"
                  fontSize={corps}
                  textAnchor="middle"
                  dominantBaseline="central"
                  transform={horiz ? undefined : `rotate(-90 ${tx} ${ty})`}
                  dy={horiz ? (cote === "bas" ? u * 0.12 : -u * 0.02) : cote === "gauche" ? -u * 0.02 : u * 0.1}
                >
                  <TexteEtiquette lab={a.lab!} indefini={g.indefini} />
                </text>
              )}
            </g>
          );
        })}
      </g>
    );
  };

  /** Onglet de lecture posé dans la bande : plein (réticule) ou au trait (épingle). */
  const onglet = (cote: Cote, pos: number, texte: string, encre: Encre, plein: boolean, cle: string) => {
    const horiz = cote === "bas" || cote === "haut";
    const larg = texte.length * corps * 0.56 + corps * 0.9;
    const haut = b - 5;
    const max = horiz ? w : h;
    const p = Math.min(Math.max(pos, larg / 2 - b + 2), max - larg / 2 + b - 2);
    const cx = cote === "gauche" ? b * 0.5 : cote === "droite" ? b + w + b * 0.5 : b + p;
    const cy = cote === "bas" ? b + h + b * 0.5 : cote === "haut" ? b * 0.5 : b + p;
    const couleur = ENCRE[encre];
    return (
      <g key={cle} transform={horiz ? undefined : `rotate(-90 ${cx} ${cy})`} className="at-onglet">
        <rect x={cx - larg / 2} y={cy - haut / 2} width={larg} height={haut} fill={plein ? couleur : "var(--papier)"} stroke={couleur} strokeWidth={1} />
        <text x={cx} y={cy} dy={u * 0.06} fontSize={corps} textAnchor="middle" dominantBaseline="central" fill={plein ? "var(--papier)" : couleur}>
          {texte}
        </text>
      </g>
    );
  };

  const second = lecture?.encreSecond ?? "noir";
  return (
    <div
      ref={c.ref}
      className={"at-cadre" + (className ? " " + className : "")}
      tabIndex={surReticule ? 0 : -1}
      role="group"
      aria-roledescription="carte"
      aria-label={etiquette + (surReticule ? " Flèches : déplacer le réticule ; Maj : par grands pas." : "")}
      onPointerMove={bouger}
      onPointerDown={bouger}
      onKeyDown={touche}
    >
      {W > 0 && (
        <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" focusable="false">
          <defs>
            <clipPath id={`clip-${id}`}>
              <rect x={0} y={0} width={w} height={h} />
            </clipPath>
          </defs>
          <g transform={`translate(${b} ${b})`} clipPath={`url(#clip-${id})`}>
            {children}
            {reticule && (
              <g className="at-reticule">
                <line x1={0} y1={reticule.y} x2={reticule.x - 7} y2={reticule.y} />
                <line x1={reticule.x + 7} y1={reticule.y} x2={w} y2={reticule.y} />
                <line x1={reticule.x} y1={0} x2={reticule.x} y2={reticule.y - 7} />
                <line x1={reticule.x} y1={reticule.y + 7} x2={reticule.x} y2={h} />
                <circle cx={reticule.x} cy={reticule.y} r={7} />
              </g>
            )}
          </g>
          {(Object.keys(graduations) as Cote[]).map((k) => amorces(k, graduations[k]!))}
          <rect className="at-filet at-filet--int" x={b} y={b} width={w} height={h} />
          <rect className="at-filet at-filet--ext" x={1.25} y={1.25} width={W - 2.5} height={H - 2.5} />
          <g transform={`translate(${b} ${b})`}>{dessus}</g>
          {epingles.map((e, i) => onglet(e.cote, e.pos, e.texte, e.encre, false, `e${i}`))}
          {reticule && lecture && (
            <>
              {lecture.bas && onglet("bas", reticule.x, lecture.bas, "noir", true, "rb")}
              {lecture.gauche && onglet("gauche", reticule.y, lecture.gauche, "noir", true, "rg")}
              {lecture.haut && onglet("haut", reticule.x, lecture.haut, second, true, "rh")}
              {lecture.droite && onglet("droite", reticule.y, lecture.droite, second, true, "rd")}
            </>
          )}
        </svg>
      )}
      {html && (
        <div className="at-cadre__html" style={{ left: b, top: b, width: w, height: h }}>
          {html}
        </div>
      )}
    </div>
  );
}

// ───────────────────────────────────────────── échelle graphique
export function EchelleGraphique({ v, nominal }: { v: Vue; nominal?: number }) {
  const { u } = useAtlas();
  const cible = u * 13;
  const choix = [50, 100, 200, 400, 500, 1000, 2000, 4000, 5000, 10000, 20000, 40000];
  const L = choix.reduce((best, c) => (Math.abs(c * v.k - cible) < Math.abs(best * v.k - cible) ? c : best), choix[0]);
  const px = L * v.k;
  const km = L >= 2000;
  const f = (m: number) => (km ? nb(m / 1000, m % 1000 === 0 ? 0 : 1) : nb(m));
  const hb = u * 0.5;
  const W = px + u * 5, H = u * 2.5;
  const x0 = u * 0.5;
  return (
    <div className="at-echelle">
      {nominal && (
        <p className="at-echelle__frac">
          1 : {nb(nominal)}
        </p>
      )}
      <svg width={W} height={H} role="img" aria-label={`Échelle graphique : ${f(L)} ${km ? "kilomètres" : "mètres"}`}>
        {[0, 1, 2, 3].map((i) => (
          <rect key={i} x={x0 + (px / 4) * i} y={1} width={px / 4} height={hb} fill={i % 2 === 0 ? "var(--noir)" : "var(--papier)"} stroke="var(--noir)" strokeWidth={1} />
        ))}
        {[0, L / 2, L].map((m, i) => (
          <text key={i} x={x0 + (px * i) / 2} y={hb + u * 1.25} fontSize={u} textAnchor={i === 0 ? "middle" : "middle"} fill="var(--noir)">
            {f(m)}
            {i === 2 ? (km ? " km" : " m") : ""}
          </text>
        ))}
      </svg>
    </div>
  );
}

// ───────────────────────────────────────────── cartons emboîtés
export interface NiveauCarton {
  cle: string;
  emprise: Emprise;
  /** Libellé complet, pour les lecteurs d’écran. */
  aria: string;
  /** Légende imprimée sous le carton. */
  legende: ReactNode;
  /** Désignation portée dans le carton (numéro de planche). */
  chiffre?: string;
}
export interface PointCarton {
  x: number;
  y: number;
  aria: string;
  legende: ReactNode;
  actif: boolean;
  surChoix: () => void;
}

/**
 * Suite de cartons de situation, du plus petit au plus grand agrandissement : chaque carton porte
 * l’emprise du suivant, reliée à lui par deux rappels. Chaque emprise est un bouton : c’est la carte
 * qui sert à choisir la carte.
 */
export function Cartons({ niveaux, largeurs, actif, surChoix, point, mode, etiquette }: {
  niveaux: NiveauCarton[];
  /** Largeur de chaque carton, en unités u. */
  largeurs: number[];
  actif: number | null;
  surChoix: (i: number) => void;
  point?: PointCarton;
  /** « page » : navigation entre planches (aria-current) ; « choix » : option retenue (aria-pressed). */
  mode: "page" | "choix";
  etiquette: string;
}) {
  const { u } = useAtlas();
  const g = Math.round(u * 1.9);
  const dims = niveaux.map((n, i) => {
    const w = Math.round(largeurs[i] * u);
    return { w, h: Math.round(w / ((n.emprise.xmax - n.emprise.xmin) / (n.emprise.ymax - n.emprise.ymin))) };
  });
  const H = Math.max(...dims.map((d) => d.h));
  let curseur = 0;
  // les cartons reposent sur une même ligne de pied : leurs légendes s’alignent
  const pos = dims.map((d) => {
    const p = { x: curseur, y: H - d.h, ...d };
    curseur += d.w + g;
    return p;
  });
  const largeur = curseur - g;
  const vues = useMemo(() => niveaux.map((n, i) => vue(n.emprise, dims[i].w, dims[i].h, "contain")), // eslint-disable-next-line react-hooks/exhaustive-deps
    [niveaux.map((n) => `${n.emprise.xmin},${n.emprise.xmax},${n.emprise.ymin}`).join("|"), dims.map((d) => d.w).join(",")]);
  /** Emprise du carton suivant, dessinée dans le carton i (jamais plus petite qu’un demi-corps). */
  const empreintes = niveaux.slice(0, -1).map((_, i) => {
    const s = niveaux[i + 1].emprise, v = vues[i];
    let x0 = v.x(s.xmin), x1 = v.x(s.xmax), y0 = v.y(s.ymax), y1 = v.y(s.ymin);
    const min = Math.max(6, u * 0.5);
    if (x1 - x0 < min) { const c = (x0 + x1) / 2; x0 = c - min / 2; x1 = c + min / 2; }
    if (y1 - y0 < min * 0.7) { const c = (y0 + y1) / 2; y0 = c - min * 0.35; y1 = c + min * 0.35; }
    return { x0, y0, x1, y1 };
  });
  const dernier = niveaux.length - 1;
  const pt = point ? vues[dernier].pt(point.x, point.y) : null;
  const pointX = pt ? pos[dernier].x + pt[0] : 0, pointY = pt ? pos[dernier].y + pt[1] : 0;
  const legH = u * 1.7;

  return (
    <div className="at-cartons" role="group" aria-label={etiquette} style={{ height: H + legH, width: largeur }}>
      {niveaux.map((n, i) => {
        const v = vues[i], d = pos[i];
        const detail = n.emprise.xmax - n.emprise.xmin < 6000;
        const e = empreintes[i];
        return (
          <button
            key={n.cle}
            type="button"
            className="at-cartons__carton"
            style={{ left: d.x, top: d.y, width: d.w, height: d.h + legH }}
            aria-label={n.aria}
            {...(mode === "page" ? { "aria-current": actif === i ? ("page" as const) : undefined } : { "aria-pressed": actif === i })}
            onClick={() => surChoix(i)}
          >
            <svg width={d.w} height={d.h} viewBox={`0 0 ${d.w} ${d.h}`} aria-hidden="true" focusable="false">
              <Plan v={v}>
                <path d={TRACES.fleuve} className="at-eau at-eau--carton" fillRule="evenodd" />
                {detail && (
                  <>
                    <path d={TRACES.portCadre} className="at-cache" />
                    <path d={TRACES.portEau} className="at-eau at-eau--carton" fillRule="evenodd" />
                  </>
                )}
              </Plan>
              {e && <rect x={e.x0} y={e.y0} width={e.x1 - e.x0} height={e.y1 - e.y0} className="at-cartons__empreinte" />}
              {n.chiffre && (
                <text x={u * 0.55} y={u * 1.75} fontSize={u * 1.55} className="at-cartons__chiffre">
                  {n.chiffre}
                </text>
              )}
              <rect x={0.75} y={0.75} width={d.w - 1.5} height={d.h - 1.5} className="at-cartons__filet" />
            </svg>
            <span className="at-cartons__leg">{n.legende}</span>
          </button>
        );
      })}
      <svg className="at-cartons__rappels" width={largeur + (point ? u : 0)} height={H} viewBox={`0 0 ${largeur + (point ? u : 0)} ${H}`} aria-hidden="true" focusable="false">
        {empreintes.map((e, i) => (
          <g key={i} className="at-cartons__rappel">
            <line x1={pos[i].x + e.x1} y1={pos[i].y + e.y0} x2={pos[i + 1].x} y2={pos[i + 1].y} />
            <line x1={pos[i].x + e.x1} y1={pos[i].y + e.y1} x2={pos[i + 1].x} y2={pos[i + 1].y + pos[i + 1].h} />
          </g>
        ))}
        {point && pt && (
          <g className={"at-cartons__pt" + (point.actif ? " at-cartons__pt--actif" : "")}>
            <line x1={pointX + u * 0.75} y1={pointY} x2={largeur + u * 0.7} y2={pointY} />
            <path d="M0 -5 L5 4 L-5 4 Z" transform={`translate(${pointX} ${pointY}) scale(${u / 9.5})`} />
          </g>
        )}
      </svg>
      {point && pt && (
        <>
          {/* le symbole lui-même se clique ; le bouton accessible est la légende, hors du carton */}
          <span className="at-cartons__cible" style={{ left: pointX, top: pointY }} onClick={point.surChoix} aria-hidden="true" />
          <button type="button" className="at-cartons__point" style={{ left: largeur + u * 0.9, top: pointY }} aria-label={point.aria} aria-current={point.actif ? "page" : undefined} onClick={point.surChoix}>
            <span className="at-cartons__leg">{point.legende}</span>
          </button>
        </>
      )}
    </div>
  );
}

// ───────────────────────────────────────────── tableau d’assemblage (navigation)
/**
 * Une vraie carte-index : la feuille de la région (planche III) porte l’emprise de la feuille du
 * port (planche II), agrandie à côté ; celle-ci porte le point de la station (planche I).
 */
/** Vrai quand la planche vient d’être changée au clavier depuis le tableau d’assemblage : le focus doit y revenir. */
let focusARendre = false;
/** À appeler juste avant de tourner la planche depuis le tableau d’assemblage (flèches du clavier). */
export const rendreFocusAuTableau = () => { focusARendre = true; };

export function Assemblage() {
  const { exp, surExp: tourner, largeur } = useAtlas();
  const nav = useRef<HTMLElement | null>(null);
  // La feuille est recomposée à chaque planche : on rend le focus à l’emprise de la planche courante.
  useEffect(() => {
    if (!focusARendre) return;
    focusARendre = false;
    nav.current?.querySelector<HTMLElement>('[aria-current="page"]')?.focus();
  }, []);
  const surExp = (n: NumExperience) => {
    focusARendre = !!nav.current?.contains(document.activeElement);
    tourner(n);
  };
  // sur écran très étroit, les cartons se resserrent pour que la légende de la planche I reste lisible
  const serre = largeur < 520;
  const niveaux = useMemo<NiveauCarton[]>(
    () => [
      { cle: "III", emprise: REGION, aria: `Planche III — ${EXPERIENCES[3].titre} : la feuille de la région`, legende: <><b>III</b> {COURT[3]}</>, chiffre: "III" },
      { cle: "II", emprise: fenetre(CENTRE_PORT, ECHELLES[0].largeur, 1.42, PORT), aria: `Planche II — ${EXPERIENCES[2].titre} : la feuille du port`, legende: <><b>II</b> {COURT[2]}</>, chiffre: "II" },
    ],
    [],
  );
  return (
    <nav ref={nav} className="at-assemblage" aria-label="Tableau d’assemblage des planches">
      <p className="at-rubrique">Tableau d’assemblage</p>
      <Cartons
        mode="page"
        etiquette="Trois planches, trois cadrages du même territoire"
        niveaux={niveaux}
        largeurs={serre ? [8.6, 6.4] : [11.8, 8.6]}
        actif={exp === 3 ? 0 : exp === 2 ? 1 : null}
        surChoix={(i) => surExp(i === 0 ? 3 : 2)}
        point={{ x: stationVQ.x, y: stationVQ.y, aria: `Planche I — ${EXPERIENCES[1].titre} : le point de la station`, legende: <><b>I</b> {COURT[1]}</>, actif: exp === 1, surChoix: () => surExp(1) }}
      />
    </nav>
  );
}

// ───────────────────────────────────────────── la feuille
export function Planche({ carte, pied, marge }: { carte: ReactNode; pied: ReactNode; marge: ReactNode }) {
  const { exp } = useAtlas();
  return (
    <div className="at-feuille">
      <div className="at-col at-col--carte">
        <div className="at-carte">{carte}</div>
        <div className="at-pied">{pied}</div>
      </div>
      <aside className="at-col at-col--marge" aria-label="Marge de la planche">
        <header className="at-tete">
          <p className="at-numero">Planche {ROMAIN[exp]}</p>
          <h1 className="at-titre">{typo(EXPERIENCES[exp].titre)}</h1>
          <p className="at-accroche">{typo(EXPERIENCES[exp].accroche)}</p>
        </header>
        <div className="at-corps">{marge}</div>
        <Assemblage />
      </aside>
    </div>
  );
}

/** Point à la fraction t d’un tracé plat, et angle local (degrés, repère écran de la vue). */
export function surTrace(t: number[], f: number, v: Vue): { x: number; y: number; angle: number } {
  let total = 0;
  for (let i = 0; i < t.length - 2; i += 2) total += Math.hypot(t[i + 2] - t[i], t[i + 3] - t[i + 1]);
  let reste = total * f;
  for (let i = 0; i < t.length - 2; i += 2) {
    const d = Math.hypot(t[i + 2] - t[i], t[i + 3] - t[i + 1]);
    if (reste <= d || i >= t.length - 4) {
      const r = d ? Math.min(1, reste / d) : 0;
      const x = t[i] + (t[i + 2] - t[i]) * r, y = t[i + 1] + (t[i + 3] - t[i + 1]) * r;
      let a = (Math.atan2(-(t[i + 3] - t[i + 1]), t[i + 2] - t[i]) * 180) / Math.PI;
      if (a > 90) a -= 180;
      if (a < -90) a += 180;
      return { x: v.x(x), y: v.y(y), angle: a };
    }
    reste -= d;
  }
  return { x: v.x(t[0]), y: v.y(t[1]), angle: 0 };
}
