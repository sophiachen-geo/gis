/**
 * Planche — appareil cartographique commun aux trois planches :
 * le cadre (double filet, amorces graduées, réticule, lecture en marge),
 * l’échelle graphique, le tableau d’assemblage et la mise en page de la feuille.
 */
import { createContext, useContext, useEffect, useId, useMemo, useRef, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { vue, type Emprise, type Vue } from "../../core/geo";
import { pasClavier, useTaille } from "../../core/hooks";
import { EXPERIENCES, nb, type NumExperience } from "../../core/content";
import { depuisPlan, exprimer, lire, versPlan, type ScrId } from "../../core/geodesy";

// ───────────────────────────────────────────── contexte de la planche
export interface Ctx {
  /** Corps de base (px) : la plus petite taille de texte de la planche. */
  u: number;
  /** Mise en page étroite (marge sous la carte). */
  etroit: boolean;
  exp: NumExperience;
  surExp: (e: NumExperience) => void;
}
export const AtlasCtx = createContext<Ctx>({ u: 13, etroit: false, exp: 1, surExp: () => {} });
export const useAtlas = () => useContext(AtlasCtx);

/** Espaces insécables devant la ponctuation haute (les textes communs utilisent des espaces ordinaires). */
export const typo = (s: string) => s.replace(/ ([?!;:»])/g, "\u00a0$1").replace(/« /g, "«\u00a0");

export const ROMAIN: Record<NumExperience, string> = { 1: "I", 2: "II", 3: "III" };
const COURT: Record<NumExperience, string> = { 1: "La valeur", 2: "Les systèmes", 3: "Les couches" };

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

// ───────────────────────────────────────────── le cadre : mesures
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
  v: Vue | null;
}
export function useCadre(calc: (ratio: number) => Emprise, deps: unknown[]): EtatCadre {
  const { u, etroit } = useAtlas();
  const [ref, t] = useTaille<HTMLDivElement>();
  const b = Math.round(u * (etroit ? 2.1 : 2.55));
  const w = Math.max(20, Math.round(t.largeur) - 2 * b);
  const h = Math.max(20, Math.round(t.hauteur) - 2 * b);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const v = useMemo(() => (t.largeur > 0 ? vue(calc(w / h), w, h, "contain") : null), [w, h, t.largeur > 0, ...deps]);
  return { ref, W: Math.round(t.largeur), H: Math.round(t.hauteur), b, w, h, v };
}

// ───────────────────────────────────────────── amorces (graduations du cadre)
export type Encre = "noir" | "magenta" | "gris";
export type Cote = "bas" | "haut" | "gauche" | "droite";
/** Étiquette à la manière des cartes topographiques : chiffres principaux en grand. */
export type Etiquette = string | { a: string; b: string; c?: string; suf?: string };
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

const dm = (v: number, axe: "lat" | "lon", avecHemi: boolean) => {
  const a = Math.abs(v) + 1e-9;
  const d = Math.floor(a), m = Math.round((a - d) * 60);
  const h = axe === "lat" ? (v >= 0 ? "N" : "S") : v >= 0 ? "E" : "O";
  return `${m === 60 ? d + 1 : d}° ${String(m === 60 ? 0 : m).padStart(2, "0")}′${avecHemi ? " " + h : ""}`;
};

/** Amorces géographiques (longitudes sur les bords haut et bas, latitudes à gauche et à droite). */
export function amorcesGeo(v: Vue, minPx = 96) {
  const e = v.emprise;
  const cx = (e.xmin + e.xmax) / 2, cy = (e.ymin + e.ymax) / 2;
  const so = depuisPlan({ E: e.xmin, N: e.ymin }), ne = depuisPlan({ E: e.xmax, N: e.ymax });
  const no = depuisPlan({ E: e.xmin, N: e.ymax }), se = depuisPlan({ E: e.xmax, N: e.ymin });
  const pxLon = (v.largeur / Math.abs(se.lon - so.lon)) / 60, pxLat = (v.hauteur / Math.abs(no.lat - so.lat)) / 60; // px par minute
  const choisir = (px: number) => [0.5, 1, 2, 5, 10, 20, 30, 60].find((m) => m * px >= minPx) ?? 60;
  const pLon = choisir(pxLon) / 60, pLat = choisir(pxLat) / 60;
  const lons = multiples(Math.min(so.lon, no.lon) - pLon, Math.max(se.lon, ne.lon) + pLon, pLon);
  const lats = multiples(Math.min(so.lat, se.lat) - pLat, Math.max(no.lat, ne.lat) + pLat, pLat);
  const dedans = (p: number, max: number) => p >= 0 && p <= max;
  const cote = (vals: number[], pos: (val: number) => number, max: number, axe: "lat" | "lon"): Amorce[] => {
    const a = vals.map((val) => ({ val, pos: pos(val) })).filter((x) => dedans(x.pos, max));
    return a.map((x, i) => ({ pos: x.pos, lab: dm(x.val, axe, i === 0) }));
  };
  return {
    bas: cote(lons, (l) => v.x(croiseMeridien(l, e.ymin, cx)), v.largeur, "lon"),
    haut: cote(lons, (l) => v.x(croiseMeridien(l, e.ymax, cx)), v.largeur, "lon"),
    gauche: cote(lats, (l) => v.y(croiseParallele(l, e.xmin, cy)), v.hauteur, "lat").reverse(),
    droite: cote(lats, (l) => v.y(croiseParallele(l, e.xmax, cy)), v.hauteur, "lat").reverse(),
  };
}

// ───────────────────────────────────────────── le cadre : dessin
const ENCRE: Record<Encre, string> = { noir: "var(--noir)", magenta: "var(--magenta)", gris: "var(--gris)" };

function TexteEtiquette({ lab, indefini }: { lab: Etiquette; indefini?: boolean }) {
  if (typeof lab === "string") return <>{lab + (indefini ? " ?" : "")}</>;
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

// ───────────────────────────────────────────── tableau d’assemblage (navigation)
export function Assemblage() {
  const { exp, surExp } = useAtlas();
  return (
    <nav className="at-assemblage" aria-label="Tableau d’assemblage des planches">
      <p className="at-rubrique">Tableau d’assemblage</p>
      <ol>
        {([1, 2, 3] as NumExperience[]).map((n) => (
          <li key={n}>
            <button type="button" aria-current={exp === n ? "page" : undefined} onClick={() => surExp(n)} aria-label={`Planche ${ROMAIN[n]} — ${EXPERIENCES[n].titre}`}>
              <span className="at-assemblage__num">{ROMAIN[n]}</span>
              <span className="at-assemblage__nom">{COURT[n]}</span>
            </button>
          </li>
        ))}
      </ol>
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
