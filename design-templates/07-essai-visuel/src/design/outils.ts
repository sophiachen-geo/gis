/** Outils propres à l’essai défilant : interpolation pilotée par le défilement, caméra, tracés mémorisés. */
import { REGION, PORT, region, port, vue, chemin, cheminEau, cheminPolygones, type Emprise, type Vue } from "../moteur/geo";
import { nb } from "../contenu/content";
import { CHAPITRE_II, TERRITOIRE } from "../contenu/textes";

export const borne = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
/** Interpolation géométrique : pour les tailles et les échelles (zoom perçu comme régulier). */
export const lerpGeo = (a: number, b: number, t: number) => a * Math.pow(b / a, t);
/** Progression 0 → 1 de t entre a et b, adoucie aux deux bouts. */
export function pl(t: number, a: number, b: number): number {
  const x = borne((t - a) / (b - a));
  return x * x * (3 - 2 * x);
}

export const TEINTES = {
  brume: "#e8ebe7",
  eau: "#557069",
  eauProfonde: "#48625d",
  fond: "#2e4a4b",
  vase: "#b7aa95",
  pierre: "#3b3f3e",
  encre: "#14201f",
  ecume: "#fbfdfa",
  vert: "#1c7a55",
  rouge: "#c5362c",
};

const hex = (c: string) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
/** Mélange de deux teintes (#rrggbb). */
export function melange(c1: string, c2: string, t: number): string {
  const a = hex(c1), b = hex(c2);
  return `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], borne(t)))).join(" ")})`;
}

// ───────────────────────────────────────────── le « monde » : tracés calculés une seule fois
// Les couches sont tracées une fois en mètres (origine : coin nord-ouest de la région) ;
// la caméra n’est qu’une transformation appliquée au groupe. Rien n’est recalculé au défilement.
const MONDE = vue(REGION, REGION.xmax - REGION.xmin, REGION.ymax - REGION.ymin);

let memo: ReturnType<typeof construire> | null = null;
function construire() {
  return {
    eau: cheminEau(MONDE),
    // Le fleuve seul : aux chapitres I et II, la carte ne garde que lui (lacs et affluents n’arrivent
    // qu’avec la couche « hydrographie » du chapitre III). Le texte repose ainsi sur une terre calme.
    fleuve: cheminEau(MONDE, region.eau.slice(0, 1)),
    rivieres: chemin(region.rivieres.filter((r) => r.nom).flatMap((r) => r.lignes), MONDE),
    autoroutes: chemin(region.routes.filter((r) => r.classe === "autoroute").flatMap((r) => r.lignes), MONDE),
    principales: chemin(region.routes.filter((r) => r.classe === "principale").flatMap((r) => r.lignes), MONDE),
    portEau: cheminPolygones(port.eau, MONDE),
    portBati: chemin(port.batiments, MONDE, true),
    portRues: chemin([...port.rues.principale, ...port.rues.collectrice], MONDE),
    portCadre: { x: MONDE.x(PORT.xmin), y: MONDE.y(PORT.ymax), l: PORT.xmax - PORT.xmin, h: PORT.ymax - PORT.ymin },
    regionCadre: { x: 0, y: 0, l: REGION.xmax - REGION.xmin, h: REGION.ymax - REGION.ymin },
  };
}
export const traces = () => (memo ??= construire());

/** Transformation SVG qui place le « monde » selon une vue. */
export const transfoMonde = (v: Vue) => `translate(${v.x(REGION.xmin).toFixed(2)} ${v.y(REGION.ymax).toFixed(2)}) scale(${v.k.toPrecision(7)})`;

/** Emprise large de `largeurM` mètres dans laquelle `p` apparaît à (ax·W, ay·H). */
export function empriseAncree(p: { x: number; y: number }, largeurM: number, W: number, H: number, ax: number, ay: number): Emprise {
  const h = (largeurM * H) / W;
  return { xmin: p.x - ax * largeurM, xmax: p.x + (1 - ax) * largeurM, ymax: p.y + ay * h, ymin: p.y - (1 - ay) * h };
}

export const largeurVue = (e: Emprise) => e.xmax - e.xmin;

/** Vue d’ensemble de la région, adaptée au format de la scène. */
export function empriseRegion(W: number, H: number): Emprise {
  const portrait = W / H < 0.95;
  const { centre, largeur } = TERRITOIRE.vueRegion;
  return empriseAncree({ x: centre.E, y: centre.N }, portrait ? largeur.portrait : largeur.paysage, W, H, portrait ? 0.53 : 0.5, portrait ? 0.68 : 0.5);
}

/** Opacité du détail portuaire (bâti, quais) selon la largeur de terrain visible. */
export const detailPort = (largeurM: number) => 1 - pl(Math.log(largeurM), Math.log(TERRITOIRE.detailPort.plein), Math.log(TERRITOIRE.detailPort.nul));

const RONDS = [20, 50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000];
/** Échelle graphique : la plus grande longueur ronde qui tient dans `maxPx`. */
export function echelleGraphique(k: number, maxPx: number): { m: number; px: number; texte: string } {
  let m = RONDS[0];
  for (const r of RONDS) if (r * k <= maxPx) m = r;
  return { m, px: m * k, texte: m < 1000 ? `${nb(m)} m` : `${nb(m / 1000)} km` };
}

/** Point où la droite passant par p, de direction d, coupe x = X (ou y = Y). */
export const coupeX = (p: [number, number], d: [number, number], X: number): [number, number] => [X, p[1] + ((X - p[0]) / d[0]) * d[1]];
export const coupeY = (p: [number, number], d: [number, number], Y: number): [number, number] => [p[0] + ((Y - p[1]) / d[1]) * d[0], Y];

/** Heure décimale → « 1 h 56 ». */
export function heure(h: number): string {
  let hh = Math.floor(h), mm = Math.round((h - hh) * 60);
  if (mm === 60) { hh += 1; mm = 0; }
  return mm === 0 ? `${hh} h` : `${hh} h ${String(mm).padStart(2, "0")}`;
}

/** Longueur du palier final (en hauteurs de scène) pendant lequel le dernier pas reste en place. */
export const PALIER = 0.8;

export interface PropsChapitre {
  /** Position dans le chapitre, en pas (0 = premier pas en place ; au-delà du dernier pas : palier). */
  t: number;
  /** Taille de la scène en pixels CSS. */
  W: number;
  H: number;
  /** Fait défiler jusqu’au pas i du chapitre (en douceur, sauf demande contraire). */
  aller: (i: number, doux?: boolean) => void;
  /** L’utilisateur demande moins de mouvement. */
  reduit: boolean;
}

/** Présence d’un texte du récit selon la position t : il se pose autour de t = i, puis s’efface. */
export function presence(t: number, i: number, opts: { premier?: boolean; dernier?: boolean } = {}): number {
  const entree = opts.premier ? 1 : pl(t, i - 0.46, i - 0.2);
  const sortie = opts.dernier ? 1 : 1 - pl(t, i + 0.2, i + 0.46);
  return entree * sortie;
}

/** Distance (m) d’un point du plan au trait de rive du port (contour du polygone d’eau détaillé). */
export function distanceRive(E: number, N: number): number {
  let d = Infinity;
  for (const poly of port.eau)
    for (const a of poly)
      for (let i = 0; i < a.length - 2; i += 2) {
        const ax = a[i], ay = a[i + 1], dx = a[i + 2] - ax, dy = a[i + 3] - ay;
        const u = Math.max(0, Math.min(1, ((E - ax) * dx + (N - ay) * dy) / (dx * dx + dy * dy || 1)));
        const e = Math.hypot(E - ax - u * dx, N - ay - u * dy);
        if (e < d) d = e;
      }
  return d;
}

/** « dans l’eau », « sur le quai » (à moins de largeurQuai m de la rive, côté terre) ou « sur la terre ferme » : voir CHAPITRE_II.milieux. */
export function milieuLisible(milieu: "eau" | "terre" | null, E: number, N: number): string {
  const M = CHAPITRE_II.milieux;
  if (milieu == null) return M.horsPort;
  if (milieu === "eau") return M.eau;
  return distanceRive(E, N) <= M.largeurQuai ? M.quai : M.terre;
}

/** Sommets du contour du fleuve (plan) compris dans une fenêtre : pour montrer ce qu’est un polygone. */
export function sommetsFleuve(xmin: number, xmax: number, ymin: number, ymax: number): [number, number][] {
  const out: [number, number][] = [];
  for (const a of region.eau[0].anneaux) for (let i = 0; i < a.length; i += 2) if (a[i] >= xmin && a[i] <= xmax && a[i + 1] >= ymin && a[i + 1] <= ymax) out.push([a[i], a[i + 1]]);
  return out;
}
