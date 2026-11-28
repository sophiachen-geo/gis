/**
 * Fond géographique commun et outils de dessin / d’analyse.
 *
 * Toutes les géométries sont dans le « plan » : UTM 19N NAD83, en mètres
 * (x = abscisse E, y = ordonnée N, y vers le NORD). Les anneaux et les lignes
 * sont des tableaux plats [x0, y0, x1, y1, …].
 *
 * Sources : © les contributeurs d’OpenStreetMap (ODbL) pour les géométries ;
 * tuiles Terrarium (Mapzen / RNCan MNEC / SRTM) pour le relief.
 * Voir scripts/build-geodata.mjs.
 */
import regionBrut from "./data/region.json" with { type: "json" };
import portBrut from "./data/port.json" with { type: "json" };
import reliefBrut from "./data/relief.json" with { type: "json" };
import stationsBrut from "./data/stations.json" with { type: "json" };

export interface Emprise {
  xmin: number;
  ymin: number;
  xmax: number;
  ymax: number;
}
/** Tableau plat [x0, y0, x1, y1, …] en mètres (plan UTM 19N NAD83). */
export type Trace = number[];

export type ClasseRoute = "autoroute" | "principale" | "secondaire";
export interface PlanEau {
  nom: string | null;
  km2: number;
  /** Premier anneau = contour extérieur ; les suivants = îles (trous). */
  anneaux: Trace[];
}
export interface Riviere {
  nom: string; // "" = cours d’eau non nommé
  km: number;
  lignes: Trace[];
}
export interface Route {
  classe: ClasseRoute;
  nom: string;
  ref: string; // numéro de route, "" si aucun
  km: number; // longueur de chaussées
  lignes: Trace[];
}
export interface Lieu {
  nom: string;
  genre: "state_capital" | "city" | "town" | "village" | "suburb";
  /** Population OpenStreetMap ; null quand OSM ne la fournit pas. */
  population: number | null;
  x: number;
  y: number;
  /** 1 = capitale, 2 = ville, 3 = repères régionaux, 4 = le reste. */
  rang: 1 | 2 | 3 | 4;
}
export interface Station {
  id: string;
  nom: string;
  rive: "nord" | "sud" | "île";
  /** Niveau d’eau d’exemple (m au-dessus du zéro des cartes), à 7 h 30. */
  niveau: number;
  lon: number;
  lat: number;
  x: number;
  y: number;
}

const RANG3 = new Set([
  "Beauport", "Charlesbourg", "Sainte-Foy", "L’Ancienne-Lorette", "Saint-Augustin-de-Desmaures", "Boischatel", "Neuville", "Saint-Nicolas",
  "Lauzon", "Sainte-Pétronille", "Château-Richer", "Wendake", "Stoneham", "Saint-Henri", "Beaumont", "Saint-Laurent-de-l’Île-d’Orléans",
  "Saint-Jean-de-l’Île-d’Orléans", "Sainte-Famille-de-l’Île-d’Orléans", "Saint-François-de-l’Île-d’Orléans", "Saint-Michel-de-Bellechasse",
  "Lac-Beauport", "Sainte-Anne-de-Beaupré", "Shannon", "Saint-Jean-Chrysostome", "Cap-Rouge", "Charny", "Saint-Romuald", "Val-Bélair",
]);
const DEFAUTS_OSM = new Set([100, 1000, 5000]); // valeurs par défaut des tuiles, pas des populations réelles
/** Apostrophe typographique pour tous les noms issus des données. */
const typo = <T extends { nom: string | null }>(o: T): T => (o.nom ? { ...o, nom: o.nom.replace(/'/g, "’") } : o);

export const REGION: Emprise = regionBrut.emprise;
export const PORT: Emprise = portBrut.emprise;

export const region = {
  eau: (regionBrut.eau as PlanEau[]).map(typo),
  rivieres: (regionBrut.rivieres as Riviere[]).map(typo),
  routes: (regionBrut.routes as Route[]).map(typo),
  boises: regionBrut.boises as Trace[][],
  traverse: regionBrut.traverse as { nom: string; lignes: Trace[] }[],
  lieux: (regionBrut.lieux as Omit<Lieu, "rang">[])
    .map(typo)
    .map((l): Lieu => ({
      ...l,
      population: l.population != null && !DEFAUTS_OSM.has(l.population) ? l.population : null,
      rang: l.genre === "state_capital" ? 1 : l.genre === "city" ? 2 : RANG3.has(l.nom) ? 3 : 4,
    }))
    .sort((a, b) => a.rang - b.rang || (b.population ?? 0) - (a.population ?? 0)),
};

export const port = {
  /** Polygones d’eau à grande échelle (fleuve, bassins). */
  eau: portBrut.eau as Trace[][],
  rues: portBrut.rues as Record<"principale" | "collectrice" | "locale", Trace[]>,
  /** Emprises de bâtiments (un anneau chacun). */
  batiments: portBrut.batiments as Trace[],
};

export const relief = {
  emprise: reliefBrut.emprise as Emprise,
  /** Taille de cellule (m). */
  pas: reliefBrut.pas as number,
  nx: reliefBrut.nx as number,
  ny: reliefBrut.ny as number,
  /** Altitudes (m), rangée 0 au NORD, de l’ouest vers l’est : altitudes[j * nx + i]. */
  altitudes: reliefBrut.altitudes as number[],
  /** Courbes de niveau, équidistance 50 m. */
  courbes: reliefBrut.courbes as { h: number; lignes: Trace[] }[],
};

export const stations = (stationsBrut as Station[]).map(typo);
export const stationVQ = stations.find((s) => s.id === "vieux-quebec")!;

// ───────────────────────────────────────────── vues (plan → écran)

export interface Vue {
  emprise: Emprise;
  largeur: number;
  hauteur: number;
  /** Pixels par mètre. */
  k: number;
  x: (E: number) => number;
  y: (N: number) => number;
  pt: (E: number, N: number) => [number, number];
  /** Écran → plan. */
  inv: (px: number, py: number) => { E: number; N: number };
  /** Dénominateur de l’échelle si 1 px CSS = 1/96 po (indicatif). */
  denominateur: number;
}

/**
 * Construit la transformation plan → écran pour afficher `emprise` dans une
 * boîte largeur × hauteur. "contain" montre toute l’emprise ; "cover" remplit la boîte.
 */
export function vue(emprise: Emprise, largeur: number, hauteur: number, mode: "contain" | "cover" = "cover"): Vue {
  const kx = largeur / (emprise.xmax - emprise.xmin);
  const ky = hauteur / (emprise.ymax - emprise.ymin);
  const k = mode === "contain" ? Math.min(kx, ky) : Math.max(kx, ky);
  const cx = (emprise.xmin + emprise.xmax) / 2;
  const cy = (emprise.ymin + emprise.ymax) / 2;
  const x = (E: number) => largeur / 2 + (E - cx) * k;
  const y = (N: number) => hauteur / 2 - (N - cy) * k;
  return {
    emprise,
    largeur,
    hauteur,
    k,
    x,
    y,
    pt: (E, N) => [x(E), y(N)],
    inv: (px, py) => ({ E: cx + (px - largeur / 2) / k, N: cy - (py - hauteur / 2) / k }),
    denominateur: 1 / (k * (0.0254 / 96)),
  };
}

/** Emprise centrée sur (x, y), large de `largeurM` mètres, au rapport largeur/hauteur donné. */
export function cadre(centre: { x: number; y: number }, largeurM: number, ratio: number): Emprise {
  const h = largeurM / ratio;
  return { xmin: centre.x - largeurM / 2, xmax: centre.x + largeurM / 2, ymin: centre.y - h / 2, ymax: centre.y + h / 2 };
}

/** Interpolation entre deux emprises (zoom continu). t = 0 → a, t = 1 → b. Interpolation géométrique de la taille. */
export function interpolerEmprise(a: Emprise, b: Emprise, t: number): Emprise {
  const wa = a.xmax - a.xmin, wb = b.xmax - b.xmin, ha = a.ymax - a.ymin, hb = b.ymax - b.ymin;
  const w = wa * Math.pow(wb / wa, t), h = ha * Math.pow(hb / ha, t);
  // Le centre suit le zoom (trajectoire droite dans l’espace « log-taille »).
  const s = wa === wb ? t : (w - wa) / (wb - wa);
  const cx = (a.xmin + a.xmax) / 2 + ((b.xmin + b.xmax) / 2 - (a.xmin + a.xmax) / 2) * s;
  const cy = (a.ymin + a.ymax) / 2 + ((b.ymin + b.ymax) / 2 - (a.ymin + a.ymax) / 2) * s;
  return { xmin: cx - w / 2, xmax: cx + w / 2, ymin: cy - h / 2, ymax: cy + h / 2 };
}

const r1 = (n: number) => Math.round(n * 10) / 10;

/** Chemin SVG pour une liste de lignes ou d’anneaux. */
export function chemin(traces: Trace[], v: Vue, fermer = false): string {
  let d = "";
  for (const t of traces) {
    for (let i = 0; i < t.length; i += 2) d += (i ? "L" : "M") + r1(v.x(t[i])) + " " + r1(v.y(t[i + 1]));
    if (fermer) d += "Z";
  }
  return d;
}
/** Chemin SVG pour des polygones à trous (utiliser fill-rule="evenodd"). */
export const cheminPolygones = (polys: Trace[][], v: Vue): string => polys.map((p) => chemin(p, v, true)).join("");
export const cheminEau = (v: Vue, plans: PlanEau[] = region.eau): string => plans.map((p) => chemin(p.anneaux, v, true)).join("");

/** Dessine des traces dans un contexte Canvas 2D (appeler fill()/stroke() ensuite). */
export function tracer(ctx: CanvasRenderingContext2D, traces: Trace[], v: Vue, fermer = false): void {
  for (const t of traces) {
    for (let i = 0; i < t.length; i += 2) {
      if (i === 0) ctx.moveTo(v.x(t[i]), v.y(t[i + 1]));
      else ctx.lineTo(v.x(t[i]), v.y(t[i + 1]));
    }
    if (fermer) ctx.closePath();
  }
}

// ───────────────────────────────────────────── analyse spatiale (la « sonde »)

const dansAnneau = (x: number, y: number, r: Trace): boolean => {
  let c = false;
  for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2)
    if (r[i + 1] > y !== r[j + 1] > y && x < ((r[j] - r[i]) * (y - r[i + 1])) / (r[j + 1] - r[i + 1]) + r[i]) c = !c;
  return c;
};
const dansPolygone = (x: number, y: number, anneaux: Trace[]) => dansAnneau(x, y, anneaux[0]) && !anneaux.slice(1).some((h) => dansAnneau(x, y, h));

/** Altitude interpolée (m) à une position du plan ; null hors de la grille. */
export function altitude(E: number, N: number): number | null {
  const { emprise, pas, nx, ny, altitudes } = relief;
  const fx = (E - emprise.xmin) / pas - 0.5;
  const fy = (emprise.ymax - N) / pas - 0.5;
  if (fx < 0 || fy < 0 || fx > nx - 1 || fy > ny - 1) return null;
  const i = Math.min(Math.floor(fx), nx - 2), j = Math.min(Math.floor(fy), ny - 2);
  const u = fx - i, w = fy - j;
  const a = (ii: number, jj: number) => altitudes[jj * nx + ii];
  return a(i, j) * (1 - u) * (1 - w) + a(i + 1, j) * u * (1 - w) + a(i, j + 1) * (1 - u) * w + a(i + 1, j + 1) * u * w;
}

/** Valeur brute de la cellule du MNT (sans interpolation) et indices de la cellule. */
export function cellule(E: number, N: number): { i: number; j: number; altitude: number } | null {
  const { emprise, pas, nx, ny, altitudes } = relief;
  const i = Math.floor((E - emprise.xmin) / pas), j = Math.floor((emprise.ymax - N) / pas);
  if (i < 0 || j < 0 || i >= nx || j >= ny) return null;
  return { i, j, altitude: altitudes[j * nx + i] };
}

/** Plan d’eau (échelle régionale) qui contient la position, sinon null. */
export function planEau(E: number, N: number): PlanEau | null {
  return region.eau.find((p) => dansPolygone(E, N, p.anneaux)) ?? null;
}
/** Vrai si la position tombe dans l’eau à l’échelle du port (géométrie détaillée). */
export function dansEauPort(E: number, N: number): boolean {
  return port.eau.some((p) => dansPolygone(E, N, p));
}

function distTrace(x: number, y: number, t: Trace): number {
  let d = Infinity;
  for (let i = 0; i < t.length - 2; i += 2) {
    const ax = t[i], ay = t[i + 1], dx = t[i + 2] - ax, dy = t[i + 3] - ay;
    const u = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
    const e = Math.hypot(x - ax - u * dx, y - ay - u * dy);
    if (e < d) d = e;
  }
  return d;
}

/** Route la plus proche (par défaut parmi autoroutes et routes principales) et distance en mètres. */
export function routeProche(E: number, N: number, classes: ClasseRoute[] = ["autoroute", "principale"]): { route: Route; distance: number } | null {
  let best: { route: Route; distance: number } | null = null;
  for (const r of region.routes) {
    if (!classes.includes(r.classe)) continue;
    for (const l of r.lignes) {
      const d = distTrace(E, N, l);
      if (!best || d < best.distance) best = { route: r, distance: d };
    }
  }
  return best;
}
export function riviereProche(E: number, N: number): { riviere: Riviere; distance: number } | null {
  let best: { riviere: Riviere; distance: number } | null = null;
  for (const r of region.rivieres) {
    if (!r.nom) continue;
    for (const l of r.lignes) {
      const d = distTrace(E, N, l);
      if (!best || d < best.distance) best = { riviere: r, distance: d };
    }
  }
  return best;
}
export function stationProche(E: number, N: number): { station: Station; distance: number } {
  let best = { station: stations[0], distance: Infinity };
  for (const s of stations) {
    const d = Math.hypot(s.x - E, s.y - N);
    if (d < best.distance) best = { station: s, distance: d };
  }
  return best;
}
export function lieuProche(E: number, N: number, rangMax: 1 | 2 | 3 | 4 = 4): { lieu: Lieu; distance: number } {
  let best = { lieu: region.lieux[0], distance: Infinity };
  for (const l of region.lieux) {
    if (l.rang > rangMax) continue;
    const d = Math.hypot(l.x - E, l.y - N);
    if (d < best.distance) best = { lieu: l, distance: d };
  }
  return best;
}

// ───────────────────────────────────────────── relief : grilles dérivées

export interface Grille {
  pas: number;
  nx: number;
  ny: number;
  /** v[j * nx + i], rangée 0 au nord. */
  v: Float32Array;
}

const cacheGrilles = new Map<number, Grille>();
/** Agrège le MNT (300 m) par blocs de `facteur` cellules (moyenne) : 2 → 600 m, 4 → 1,2 km… */
export function grilleRelief(facteur = 1): Grille {
  const c = cacheGrilles.get(facteur);
  if (c) return c;
  const nx = Math.floor(relief.nx / facteur), ny = Math.floor(relief.ny / facteur);
  const v = new Float32Array(nx * ny);
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      let s = 0;
      for (let dj = 0; dj < facteur; dj++) for (let di = 0; di < facteur; di++) s += relief.altitudes[(j * facteur + dj) * relief.nx + i * facteur + di];
      v[j * nx + i] = s / (facteur * facteur);
    }
  const g = { pas: relief.pas * facteur, nx, ny, v };
  cacheGrilles.set(facteur, g);
  return g;
}

/** Ombrage (0 = ombre, 1 = pleine lumière) d’une grille, éclairage du nord-ouest par défaut. */
export function ombrage(g: Grille, azimutDeg = 315, hauteurDeg = 45, exageration = 2): Float32Array {
  const out = new Float32Array(g.nx * g.ny);
  const az = (azimutDeg * Math.PI) / 180, alt = (hauteurDeg * Math.PI) / 180;
  const lx = Math.sin(az) * Math.cos(alt), ly = Math.cos(az) * Math.cos(alt), lz = Math.sin(alt);
  const a = (i: number, j: number) => g.v[Math.min(g.ny - 1, Math.max(0, j)) * g.nx + Math.min(g.nx - 1, Math.max(0, i))];
  for (let j = 0; j < g.ny; j++)
    for (let i = 0; i < g.nx; i++) {
      const dzdx = ((a(i + 1, j) - a(i - 1, j)) / (2 * g.pas)) * exageration;
      const dzdy = ((a(i, j - 1) - a(i, j + 1)) / (2 * g.pas)) * exageration; // y vers le nord
      const n = Math.hypot(dzdx, dzdy, 1);
      out[j * g.nx + i] = Math.max(0, (-dzdx * lx - dzdy * ly + lz) / n);
    }
  return out;
}

/** Rectangle (plan) couvert par la cellule (i, j) d’une grille de relief. */
export function emprisCellule(g: Grille, i: number, j: number): Emprise {
  return { xmin: REGION.xmin + i * g.pas, xmax: REGION.xmin + (i + 1) * g.pas, ymax: REGION.ymax - j * g.pas, ymin: REGION.ymax - (j + 1) * g.pas };
}

/** Bornes « rondes » pour graduer un axe : tous les multiples de `pas` dans [min, max]. */
export function graduations(min: number, max: number, pas: number): number[] {
  const out: number[] = [];
  for (let v = Math.ceil(min / pas) * pas; v <= max + 1e-9; v += pas) out.push(Math.round(v / pas) * pas);
  return out;
}

export const ATTRIBUTION = "Fond de carte : © les contributeurs d’OpenStreetMap (ODbL). Relief : tuiles Terrarium (RNCan, SRTM).";
