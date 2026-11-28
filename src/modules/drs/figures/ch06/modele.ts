/**
 * Chapitre 6 — calculs purs (aucun texte pédagogique, aucun style).
 *
 * Tout ce que les trois figures du chapitre affichent comme nombre sort d’ici : coordonnées
 * converties, aires et longueurs, grilles du modèle de hauteur de la végétation, retours lidar
 * simulés, triangulation de Delaunay, maillage 3D et son volume, adéquation à l’usage.
 * Les données du scénario (arbres, bâtiment, jeu de données) arrivent en paramètre depuis le
 * contenu (contenu/ch06.ts) ; elles sont fictives. Testé dans tests/ch06.test.ts.
 *
 * Imports avec extension « .ts » : le module est chargé tel quel par node --test.
 */
import { type Point, type Rect, type Polygone, pt, airePolygone, longueurPolyligne, dansRect, EPS } from "../../../../geometrie/plan.ts";
import { tmInverse, tmDirect, SCR, GRS80, type LonLat, type EN } from "../../../../core/geodesy.ts";

export type TypeComposante = "reference" | "geometrie" | "attributs" | "temps" | "metadonnees" | "qualite";

// ───────────────────────────────────────────── coordonnées

/** Repère local du site → MTM 7 (axes parallèles au quadrillage : simple translation). */
export const versMTM7 = (origine: EN, p: Point): EN => ({ E: origine.E + p.x, N: origine.N + p.y });
export const depuisMTM7 = (origine: EN, e: EN): Point => pt(e.E - origine.E, e.N - origine.N);
/** Repère local → latitude, longitude NAD83 (SCRS) (Mercator transverse inverse, fuseau MTM 7). */
export const versGeographique = (origine: EN, p: Point): LonLat => tmInverse(versMTM7(origine, p), SCR.MTM7_NAD83.projection!, GRS80);
/** Latitude, longitude NAD83 (SCRS) → MTM 7. */
export const geoVersMTM7 = (g: LonLat): EN => tmDirect(g, SCR.MTM7_NAD83.projection!, GRS80);
export const ecartPlan = (a: EN, b: EN) => Math.hypot(a.E - b.E, a.N - b.N);

// ───────────────────────────────────────────── géométrie d’une entité

export type Geometrie = { type: "Point"; sommets: [Point] } | { type: "LineString"; sommets: Point[] } | { type: "Polygon"; sommets: Point[] };

/** Dimension topologique : 0 (point), 1 (ligne), 2 (polygone). */
export const dimension = (g: Geometrie) => (g.type === "Point" ? 0 : g.type === "LineString" ? 1 : 2);
/** Mesure propre à la géométrie : rien pour un point, la longueur d’une ligne, l’aire d’un polygone. */
export function mesureGeometrie(g: Geometrie): { longueur?: number; aire?: number; perimetre?: number } {
  if (g.type === "LineString") return { longueur: longueurPolyligne(g.sommets) };
  if (g.type === "Polygon") return { aire: airePolygone(g.sommets), perimetre: longueurPolyligne([...g.sommets, g.sommets[0]]) };
  return {};
}

// ───────────────────────────────────────────── qualité et adéquation à l’usage

export interface MesureQualite {
  cle: string;
  /** Valeur annoncée (m, %, années…). Pour l’actualité, calculée par `valeursQualite`. */
  valeur?: number;
  /** Date du levé (AAAA-MM-JJ) : la valeur est alors l’âge des données, en années. */
  date?: string;
  /** « auPlus » : la valeur doit être inférieure ou égale à l’exigence (une erreur, un âge) ; « auMoins » : supérieure ou égale (une complétude). */
  sens: "auPlus" | "auMoins";
}
/** Âge (années, décimal) entre deux dates AAAA-MM-JJ. */
export function ageEnAnnees(debut: string, fin: string): number {
  const j = (s: string) => Date.UTC(+s.slice(0, 4), +s.slice(5, 7) - 1, +s.slice(8, 10));
  return (j(fin) - j(debut)) / (365.2425 * 86400000);
}
export const valeurQualite = (m: MesureQualite, dateUsage: string): number => (m.date ? ageEnAnnees(m.date, dateUsage) : m.valeur ?? NaN);
/** Une exigence d’usage est-elle satisfaite ? null : l’usage n’exige rien sur cet élément. */
export function satisfait(m: MesureQualite, exigence: number | undefined, dateUsage: string): boolean | null {
  if (exigence == null) return null;
  const v = valeurQualite(m, dateUsage);
  return m.sens === "auPlus" ? v <= exigence + EPS : v >= exigence - EPS;
}
/** Bilan : adéquat si toutes les exigences exprimées sont satisfaites. */
export function adequation(mesures: MesureQualite[], exigences: Record<string, number>, dateUsage: string) {
  const details = mesures.map((m) => ({ cle: m.cle, valeur: valeurQualite(m, dateUsage), exigence: exigences[m.cle], ok: satisfait(m, exigences[m.cle], dateUsage) }));
  return { details, adequat: details.every((d) => d.ok !== false) };
}

// ───────────────────────────────────────────── la végétation de la cour (modèle de référence)

export interface ArbreModele {
  id: string;
  position: Point;
  /** Hauteur totale (m). */
  hauteur: number;
  /** Hauteur de la base de la couronne (m). */
  baseCouronne: number;
  /** Rayon moyen de la couronne (m). */
  rayonCouronne: number;
  /** Diamètre à hauteur de poitrine (m). */
  dhp: number;
  /** Déphasage de l’irrégularité de la couronne (rad). */
  phase: number;
}
export interface Scene {
  arbres: ArbreModele[];
  batiment: { emprise: Rect; hauteur: number };
  /** Sol : plan incliné passant par `altitude` au point `origine` (m, CGVD2013). */
  sol: { altitude: number; origine: Point; penteX: number; penteY: number };
  /** Fenêtre étudiée (repère local, m). */
  fenetre: Rect;
  graine: number;
}

/** Irrégularité de la couronne : amplitudes des harmoniques 3 et 5 (le rayon moyen reste `rayonCouronne`). */
const H3 = 0.08, H5 = 0.05;
export const rayonDans = (a: ArbreModele, theta: number) => a.rayonCouronne * (1 + H3 * Math.sin(3 * theta + a.phase) + H5 * Math.cos(5 * theta + 1.7 * a.phase));
/** Contour de la couronne projetée au sol, en n sommets. */
export function contourCouronne(a: ArbreModele, n: number): Polygone {
  const out: Polygone = [];
  for (let i = 0; i < n; i++) {
    const t = (2 * Math.PI * i) / n;
    const r = rayonDans(a, t);
    out.push(pt(a.position.x + r * Math.cos(t), a.position.y + r * Math.sin(t)));
  }
  return out;
}
/** Aire exacte de la couronne projetée : ½∫r²dθ = πR²(1 + (a₃² + a₅²)/2). */
export const aireCouronneExacte = (a: ArbreModele) => Math.PI * a.rayonCouronne ** 2 * (1 + (H3 * H3 + H5 * H5) / 2);
/** Demi-axe vertical et hauteur du centre de la couronne (ellipsoïde). */
export const axesCouronne = (a: ArbreModele) => {
  const c = (a.hauteur - a.baseCouronne) / 2;
  return { c, zc: a.baseCouronne + c };
};
/** Volume exact de la couronne : (4/3) · c · aire de la section horizontale. */
export const volumeCouronneExact = (a: ArbreModele) => (4 / 3) * axesCouronne(a).c * aireCouronneExacte(a);

export const altitudeSol = (s: Scene, p: Point) => s.sol.altitude + s.sol.penteX * (p.x - s.sol.origine.x) + s.sol.penteY * (p.y - s.sol.origine.y);

/** Dessus et dessous de la couronne au-dessus du sol en p (m), ou null hors de la couronne. */
export function traverseeCouronne(a: ArbreModele, p: Point): { dessus: number; dessous: number } | null {
  const dx = p.x - a.position.x, dy = p.y - a.position.y;
  const d = Math.hypot(dx, dy);
  const r = rayonDans(a, Math.atan2(dy, dx));
  if (d >= r) return null;
  const { c, zc } = axesCouronne(a);
  const e = c * Math.sqrt(1 - (d / r) ** 2);
  return { dessus: zc + e, dessous: zc - e };
}
/** Hauteur de la végétation au-dessus du sol en p (m) : 0 hors des couronnes. */
export function hauteurVegetation(s: Scene, p: Point): number {
  let h = 0;
  for (const a of s.arbres) {
    const t = traverseeCouronne(a, p);
    if (t && t.dessus > h) h = t.dessus;
  }
  return h;
}

// ───────────────────────────────────────────── mode matriciel : modèle de hauteur de la canopée

export interface Grille {
  /** Coin nord-ouest (repère local, m). */
  x0: number;
  y0: number;
  /** Taille des cellules (m). */
  taille: number;
  nx: number;
  ny: number;
  /** Valeurs ligne par ligne, du nord au sud, d’ouest en est. */
  valeurs: number[];
}
/**
 * Grille du modèle de hauteur de la canopée : chaque cellule reçoit la hauteur MAXIMALE de la
 * végétation dans la cellule (échantillonnée tous les `pasEchantillon` m), comme un MHC tiré
 * des premiers retours lidar.
 */
export function grilleMHC(s: Scene, emprise: Rect, taille: number, pasEchantillon = 0.25): Grille {
  const nx = Math.round((emprise.xmax - emprise.xmin) / taille), ny = Math.round((emprise.ymax - emprise.ymin) / taille);
  const k = Math.max(1, Math.round(taille / pasEchantillon));
  const valeurs: number[] = [];
  for (let r = 0; r < ny; r++)
    for (let c = 0; c < nx; c++) {
      const xg = emprise.xmin + c * taille, yh = emprise.ymax - r * taille;
      let m = 0;
      for (let i = 0; i < k; i++) for (let j = 0; j < k; j++) m = Math.max(m, hauteurVegetation(s, pt(xg + ((i + 0.5) * taille) / k, yh - ((j + 0.5) * taille) / k)));
      valeurs.push(m);
    }
  return { x0: emprise.xmin, y0: emprise.ymax, taille, nx, ny, valeurs };
}
/** Cellule (colonne, rangée depuis le nord) qui contient p ; null hors de la grille. */
export function celluleDe(g: Grille, p: Point): { col: number; rang: number } | null {
  const col = Math.floor((p.x - g.x0) / g.taille), rang = Math.floor((g.y0 - p.y) / g.taille);
  return col >= 0 && col < g.nx && rang >= 0 && rang < g.ny ? { col, rang } : null;
}
export const valeurCellule = (g: Grille, col: number, rang: number) => g.valeurs[rang * g.nx + col];
/** Centre d’une cellule (repère local). */
export const centreCellule = (g: Grille, col: number, rang: number): Point => pt(g.x0 + (col + 0.5) * g.taille, g.y0 - (rang + 0.5) * g.taille);
/** Aire couverte par les cellules dont la valeur atteint le seuil (m²). */
export const aireAuDessus = (g: Grille, seuil: number) => g.valeurs.filter((v) => v >= seuil - EPS).length * g.taille * g.taille;
/** Classe de hauteur (0 = sous le premier seuil). */
export const classe = (v: number, seuils: number[]) => seuils.filter((s) => v >= s - EPS).length;

// ───────────────────────────────────────────── nuage de points (retours lidar simulés)

/** Générateur pseudo-aléatoire déterministe (mulberry32). */
export function aleatoire(graine: number): () => number {
  let a = graine >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Classes ASPRS utilisées : 2 sol, 5 végétation haute, 6 bâtiment. */
export type ClasseLidar = 2 | 5 | 6;
export interface RetourLidar {
  /** Repère local (m). */
  x: number;
  y: number;
  /** Altitude (m, CGVD2013). */
  z: number;
  classe: ClasseLidar;
  intensite: number;
  retour: number;
  nbRetours: number;
}
/**
 * Retours lidar SIMULÉS sur la fenêtre : impulsions sur une grille perturbée de `densite`
 * impulsions/m² ; premier retour sur le dessus de la couronne, parfois un retour intermédiaire
 * dans la couronne et un dernier retour au sol ; un seul retour sur le toit ou le sol nu.
 */
export function nuageLidar(s: Scene, densite: number): RetourLidar[] {
  const rnd = aleatoire(s.graine);
  const pas = 1 / Math.sqrt(densite);
  const f = s.fenetre;
  const nx = Math.round((f.xmax - f.xmin) / pas), ny = Math.round((f.ymax - f.ymin) / pas);
  const out: RetourLidar[] = [];
  const toit = altitudeSol(s, pt((s.batiment.emprise.xmin + s.batiment.emprise.xmax) / 2, (s.batiment.emprise.ymin + s.batiment.emprise.ymax) / 2)) + s.batiment.hauteur;
  const r1 = (v: number) => Math.round(v * 100) / 100;
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const p = pt(f.xmin + (i + 0.5 + (rnd() - 0.5) * 0.7) * pas, f.ymin + (j + 0.5 + (rnd() - 0.5) * 0.7) * pas);
      const sol = altitudeSol(s, p);
      const u1 = rnd(), u2 = rnd(), u3 = rnd(), u4 = rnd();
      if (dansRect(p, s.batiment.emprise)) {
        out.push({ x: r1(p.x), y: r1(p.y), z: r1(toit + (u1 - 0.5) * 0.04), classe: 6, intensite: Math.round(150 + 40 * u2), retour: 1, nbRetours: 1 });
        continue;
      }
      let haut: { dessus: number; dessous: number } | null = null;
      for (const a of s.arbres) {
        const t = traverseeCouronne(a, p);
        if (t && (!haut || t.dessus > haut.dessus)) haut = t;
      }
      if (!haut) {
        out.push({ x: r1(p.x), y: r1(p.y), z: r1(sol + (u1 - 0.5) * 0.06), classe: 2, intensite: Math.round(90 + 40 * u2), retour: 1, nbRetours: 1 });
        continue;
      }
      const echos: { z: number; classe: ClasseLidar; i: number }[] = [{ z: sol + haut.dessus - 0.3 * u1, classe: 5, i: 40 + 50 * u2 }];
      if (u3 < 0.5) echos.push({ z: sol + haut.dessous + (haut.dessus - haut.dessous) * 0.15 + (haut.dessus - haut.dessous) * 0.6 * u4, classe: 5, i: 20 + 30 * u4 });
      if (u2 < 0.42) echos.push({ z: sol + (u3 - 0.5) * 0.06, classe: 2, i: 15 + 25 * u1 });
      echos.sort((a, b) => b.z - a.z);
      echos.forEach((e, k) => out.push({ x: r1(p.x), y: r1(p.y), z: r1(e.z), classe: e.classe, intensite: Math.round(e.i), retour: k + 1, nbRetours: echos.length }));
    }
  return out;
}
export const compterClasses = (n: RetourLidar[]) => ({ 2: n.filter((p) => p.classe === 2).length, 5: n.filter((p) => p.classe === 5).length, 6: n.filter((p) => p.classe === 6).length });

// ───────────────────────────────────────────── triangulation de Delaunay (Bowyer–Watson)

export type Triangle = [number, number, number];
/**
 * Triangulation de Delaunay d’un semis de points distincts (Bowyer–Watson incrémental, avec un
 * sommet « à l’infini » traité symboliquement : les faces infinies bordent l’enveloppe convexe,
 * si bien qu’aucun triangle de l’enveloppe ne manque, même pour un semis très allongé).
 * Renvoie des triangles orientés dans le sens antihoraire, indices dans `points`.
 */
export function delaunay(points: Point[]): Triangle[] {
  const n = points.length;
  if (n < 3) return [];
  const P = points;
  const INF = n;
  let xmin = Infinity, ymin = Infinity, xmax = -Infinity, ymax = -Infinity;
  for (const q of P) {
    xmin = Math.min(xmin, q.x); xmax = Math.max(xmax, q.x);
    ymin = Math.min(ymin, q.y); ymax = Math.max(ymax, q.y);
  }
  const tol = 1e-12 * Math.max(1, (xmax - xmin) * (ymax - ymin), (xmax - xmin) ** 2, (ymax - ymin) ** 2);
  const orient = (a: number, b: number, c: number) => (P[b].x - P[a].x) * (P[c].y - P[a].y) - (P[b].y - P[a].y) * (P[c].x - P[a].x);
  type T = { v: [number, number, number]; x: number; y: number; r2: number };
  const faire = (a: number, b: number, c: number): T => {
    // le sommet infini, s’il y en a un, est mis en dernière position (rotation : l’orientation est conservée)
    if (a === INF) [a, b, c] = [b, c, a];
    else if (b === INF) [a, b, c] = [c, a, b];
    if (c === INF) return { v: [a, b, c], x: 0, y: 0, r2: 0 };
    const A = P[a], B = P[b], C = P[c];
    const D = 2 * (A.x * (B.y - C.y) + B.x * (C.y - A.y) + C.x * (A.y - B.y));
    const a2 = A.x * A.x + A.y * A.y, b2 = B.x * B.x + B.y * B.y, c2 = C.x * C.x + C.y * C.y;
    const x = (a2 * (B.y - C.y) + b2 * (C.y - A.y) + c2 * (A.y - B.y)) / D;
    const y = (a2 * (C.x - B.x) + b2 * (A.x - C.x) + c2 * (B.x - A.x)) / D;
    return { v: [a, b, c], x, y, r2: (A.x - x) ** 2 + (A.y - y) ** 2 };
  };
  const conflit = (t: T, p: number) => {
    const [a, b, c] = t.v;
    if (c === INF) {
      // face infinie (a, b, ∞) : p est au-delà de l’arête a→b de l’enveloppe, ou sur le segment ab
      const o = orient(a, b, p);
      if (o > tol) return true;
      if (o < -tol) return false;
      const d = (P[p].x - P[a].x) * (P[b].x - P[a].x) + (P[p].y - P[a].y) * (P[b].y - P[a].y);
      return d > 0 && d < (P[b].x - P[a].x) ** 2 + (P[b].y - P[a].y) ** 2;
    }
    return (P[p].x - t.x) ** 2 + (P[p].y - t.y) ** 2 < t.r2 * (1 - 1e-12);
  };
  // trois premiers points non alignés
  let i2 = -1;
  for (let k = 2; k < n; k++)
    if (Math.abs(orient(0, 1, k)) > tol) {
      i2 = k;
      break;
    }
  if (i2 < 0) return [];
  let [i0, i1] = [0, 1];
  if (orient(i0, i1, i2) < 0) [i0, i1] = [i1, i0];
  let tris: T[] = [faire(i0, i1, i2), faire(i1, i0, INF), faire(i2, i1, INF), faire(i0, i2, INF)];
  for (let p = 0; p < n; p++) {
    if (p === 0 || p === 1 || p === i2) continue;
    const garder: T[] = [];
    const aretes = new Map<string, [number, number]>();
    for (const t of tris) {
      if (!conflit(t, p)) {
        garder.push(t);
        continue;
      }
      const [a, b, c] = t.v;
      for (const [u, v] of [[a, b], [b, c], [c, a]] as [number, number][]) aretes.set(`${u},${v}`, [u, v]);
    }
    for (const [u, v] of aretes.values()) if (!aretes.has(`${v},${u}`)) garder.push(faire(u, v, p));
    tris = garder;
  }
  return tris.filter((t) => t.v[2] !== INF).map((t) => t.v);
}

export interface Point3 {
  x: number;
  y: number;
  z: number;
}
/**
 * Réseau triangulé irrégulier de la surface « sol + couronnes » : on retient d’office les coins
 * de la fenêtre, un semis lâche de points de sol et la cime de chaque arbre, puis les points
 * candidats (grille de 1 m, légèrement perturbée) où la surface change le plus.
 */
export function tinSurface(s: Scene, nbNoeuds: number): { noeuds: Point3[]; triangles: Triangle[] } {
  const f = s.fenetre;
  const rnd = aleatoire(s.graine + 7);
  const surface = (p: Point) => altitudeSol(s, p) + hauteurVegetation(s, p);
  const nx = Math.round(f.xmax - f.xmin), ny = Math.round(f.ymax - f.ymin);
  const cand: { p: Point; z: number; score: number }[] = [];
  const zg: number[] = [];
  for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) zg.push(hauteurVegetation(s, pt(f.xmin + i, f.ymin + j)));
  const Z = (i: number, j: number) => zg[Math.min(ny, Math.max(0, j)) * (nx + 1) + Math.min(nx, Math.max(0, i))];
  for (let j = 1; j < ny; j++)
    for (let i = 1; i < nx; i++) {
      const p = pt(f.xmin + i + (rnd() - 0.5) * 0.5, f.ymin + j + (rnd() - 0.5) * 0.5);
      const score = Math.abs(4 * Z(i, j) - Z(i + 1, j) - Z(i - 1, j) - Z(i, j + 1) - Z(i, j - 1)) + Math.abs(Z(i + 1, j) - Z(i - 1, j)) + Math.abs(Z(i, j + 1) - Z(i, j - 1)) + rnd() * 1e-3;
      cand.push({ p, z: surface(p), score });
    }
  const noeuds: Point3[] = [];
  const pris = new Set<string>();
  const ajouter = (p: Point) => {
    const k = `${p.x.toFixed(3)},${p.y.toFixed(3)}`;
    if (pris.has(k)) return;
    pris.add(k);
    noeuds.push({ x: p.x, y: p.y, z: surface(p) });
  };
  // semis lâche de sol, bords de la fenêtre compris (pas de triangles en lanière le long du cadre)
  const pas = (a: number, b: number) => [...Array.from({ length: Math.floor((b - a) / 8 + EPS) + 1 }, (_, i) => a + 8 * i).filter((v) => v < b - EPS), b];
  for (const y of pas(f.ymin, f.ymax)) for (const x of pas(f.xmin, f.xmax)) ajouter(pt(x, y));
  for (const a of s.arbres) ajouter(a.position);
  cand.sort((a, b) => b.score - a.score);
  for (const c of cand) {
    if (noeuds.length >= nbNoeuds) break;
    ajouter(c.p);
  }
  return { noeuds, triangles: delaunay(noeuds) };
}

// ───────────────────────────────────────────── maillage 3D (couronne et tronc)

export interface Maillage {
  sommets: Point3[];
  /** Faces orientées vers l’extérieur (sommets dans le sens antihoraire vus de l’extérieur). */
  faces: number[][];
}
/**
 * Maillage schématique d’un arbre : couronne ellipsoïdale (rayon horizontal irrégulier, `nLon`
 * méridiens, nLon/2 parallèles) et tronc cylindrique jusqu’au centre de la couronne.
 * `couronne` et `tronc` sont séparés pour calculer le volume de la couronne seule.
 */
export function maillageArbre(a: ArbreModele, altitudeBase: number, nLon: number): { couronne: Maillage; tronc: Maillage } {
  const nLat = Math.max(2, Math.round(nLon / 2));
  const { c, zc } = axesCouronne(a);
  const S: Point3[] = [{ x: a.position.x, y: a.position.y, z: altitudeBase + zc + c }];
  for (let j = 1; j < nLat; j++) {
    const psi = (Math.PI * j) / nLat;
    for (let i = 0; i < nLon; i++) {
      const t = (2 * Math.PI * i) / nLon;
      const r = rayonDans(a, t) * Math.sin(psi);
      S.push({ x: a.position.x + r * Math.cos(t), y: a.position.y + r * Math.sin(t), z: altitudeBase + zc + c * Math.cos(psi) });
    }
  }
  S.push({ x: a.position.x, y: a.position.y, z: altitudeBase + zc - c });
  const bas = S.length - 1;
  const anneau = (j: number, i: number) => 1 + (j - 1) * nLon + (((i % nLon) + nLon) % nLon);
  const F: number[][] = [];
  for (let i = 0; i < nLon; i++) F.push([0, anneau(1, i), anneau(1, i + 1)]);
  for (let j = 1; j < nLat - 1; j++) for (let i = 0; i < nLon; i++) F.push([anneau(j, i), anneau(j + 1, i), anneau(j + 1, i + 1), anneau(j, i + 1)]);
  for (let i = 0; i < nLon; i++) F.push([bas, anneau(nLat - 1, i + 1), anneau(nLat - 1, i)]);
  const nT = Math.max(4, Math.round(nLon / 2));
  const rt = a.dhp / 2;
  const T: Point3[] = [];
  for (let i = 0; i < nT; i++) {
    const t = (2 * Math.PI * i) / nT;
    T.push({ x: a.position.x + rt * Math.cos(t), y: a.position.y + rt * Math.sin(t), z: altitudeBase });
    T.push({ x: a.position.x + rt * Math.cos(t), y: a.position.y + rt * Math.sin(t), z: altitudeBase + zc });
  }
  const FT: number[][] = [];
  for (let i = 0; i < nT; i++) {
    const k = (i + 1) % nT;
    FT.push([2 * i, 2 * k, 2 * k + 1, 2 * i + 1]);
  }
  return { couronne: { sommets: S, faces: F }, tronc: { sommets: T, faces: FT } };
}
/** Volume d’un maillage fermé orienté (théorème de flux : somme des tétraèdres signés). */
export function volumeMaillage(m: Maillage): number {
  let v = 0;
  for (const f of m.faces)
    for (let k = 1; k < f.length - 1; k++) {
      const a = m.sommets[f[0]], b = m.sommets[f[k]], c = m.sommets[f[k + 1]];
      v += a.x * (b.y * c.z - b.z * c.y) - a.y * (b.x * c.z - b.z * c.x) + a.z * (b.x * c.y - b.y * c.x);
    }
  return v / 6;
}

// ───────────────────────────────────────────── vue axonométrique

export interface Vue3D {
  /** Azimut de rotation du plan (rad) et élévation du regard (rad). */
  theta: number;
  phi: number;
}
/** Coordonnées de vue : u vers la droite, v vers le haut de l’écran, p profondeur (plus grand = plus loin). */
export function projeter(v: Vue3D, q: Point3, centre: Point3): { u: number; v: number; p: number } {
  const dx = q.x - centre.x, dy = q.y - centre.y, dz = q.z - centre.z;
  const ct = Math.cos(v.theta), st = Math.sin(v.theta), cp = Math.cos(v.phi), sp = Math.sin(v.phi);
  return {
    u: dx * ct + dy * st,
    v: -dx * st * sp + dy * ct * sp + dz * cp,
    p: -dx * st * cp + dy * ct * cp - dz * sp,
  };
}
/** Une face (sommets antihoraires vus de l’extérieur) est-elle tournée vers l’observateur ? */
export function faceVisible(v: Vue3D, s: Point3[], f: number[]): boolean {
  const a = s[f[0]], b = s[f[1]], c = s[f[2]];
  const ux = b.x - a.x, uy = b.y - a.y, uz = b.z - a.z, wx = c.x - a.x, wy = c.y - a.y, wz = c.z - a.z;
  const nx = uy * wz - uz * wy, ny = uz * wx - ux * wz, nz = ux * wy - uy * wx;
  const ct = Math.cos(v.theta), st = Math.sin(v.theta), cp = Math.cos(v.phi), sp = Math.sin(v.phi);
  return nx * -st * cp + ny * ct * cp + nz * -sp < 0;
}
