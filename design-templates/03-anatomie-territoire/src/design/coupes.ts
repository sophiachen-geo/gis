/**
 * Couper le territoire : tout ce qu’un trait de coupe ouest–est (ordonnée N constante
 * dans le plan UTM 19N NAD83) rencontre dans les données communes.
 *
 * Rien n’est inventé : le sol vient du modèle numérique de terrain (mailles de 300 m),
 * les rives sont les intersections exactes du trait avec les polygones d’eau, les routes
 * leurs croisements avec les polylignes. Seul le fond du fleuve n’existe dans aucune
 * couche — le dessin le dit.
 */
import { REGION, altitude, grilleRelief, region, stations, type ClasseRoute, type Lieu, type Station } from "../moteur/geo";
import { CLASSES_RELIEF } from "../contenu/textes";

export interface Traversee {
  /** Abscisses E des deux rives (m). */
  a: number;
  b: number;
}

/** Intersections exactes de la droite y = N avec tous les plans d’eau, appariées (règle pair-impair). */
export function traverseesEau(N: number, E0 = REGION.xmin, E1 = REGION.xmax, largeurMin = 12): Traversee[] {
  const xs: number[] = [];
  for (const p of region.eau)
    for (const r of p.anneaux)
      for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
        const y1 = r[j + 1], y2 = r[i + 1];
        if (y1 > N !== y2 > N) xs.push(r[j] + ((N - y1) / (y2 - y1)) * (r[i] - r[j]));
      }
  xs.sort((u, v) => u - v);
  const out: Traversee[] = [];
  for (let i = 0; i + 1 < xs.length; i += 2) {
    const a = Math.max(xs[i], E0), b = Math.min(xs[i + 1], E1);
    if (b - a >= largeurMin) out.push({ a, b });
  }
  return out;
}

export interface PointSol {
  E: number;
  /** Altitude (m). */
  z: number;
}
export interface Profil {
  N: number;
  E0: number;
  E1: number;
  eaux: Traversee[];
  /** Tronçons de terre ferme, d’ouest en est ; les extrémités sont des rives ou les bords du dessin. */
  terres: PointSol[][];
  /** Traversée la plus large (le fleuve, sur les traits qui le coupent). */
  principale: Traversee | null;
  /** Points hauts de part et d’autre de la traversée principale. */
  hautOuest: PointSol | null;
  hautEst: PointSol | null;
}

/**
 * Profil du terrain le long du trait. `niveau` : niveau de l’eau (m) — à la rive, le sol
 * rejoint par définition la surface de l’eau, et le modèle (qui moyenne terre et eau dans
 * ses mailles riveraines) ne peut pas passer dessous.
 */
export function profilTerrain(N: number, E0: number, E1: number, niveau: number, pas = 30): Profil {
  const eaux = traverseesEau(N, E0, E1);
  const terres: PointSol[][] = [];
  let debut = E0;
  const troncon = (a: number, b: number, rivA: boolean, rivB: boolean) => {
    if (b - a < 1) return;
    const pts: PointSol[] = [{ E: a, z: rivA ? niveau : Math.max(altitude(a, N) ?? niveau, niveau) }];
    for (let E = Math.ceil((a + 1) / pas) * pas; E < b - 1; E += pas) pts.push({ E, z: Math.max(altitude(E, N) ?? niveau, niveau) });
    pts.push({ E: b, z: rivB ? niveau : Math.max(altitude(b, N) ?? niveau, niveau) });
    terres.push(pts);
  };
  eaux.forEach((e, i) => {
    troncon(debut, e.a, i > 0 || debut > E0, true);
    debut = e.b;
  });
  troncon(debut, E1, eaux.length > 0, false);

  const principale = eaux.length ? eaux.reduce((m, e) => (e.b - e.a > m.b - m.a ? e : m)) : null;
  const haut = (filtre: (E: number) => boolean) => {
    let h: PointSol | null = null;
    for (const t of terres) for (const p of t) if (filtre(p.E) && (!h || p.z > h.z)) h = p;
    return h;
  };
  return {
    N, E0, E1, eaux, terres, principale,
    hautOuest: principale ? haut((E) => E < principale.a) : haut(() => true),
    hautEst: principale ? haut((E) => E > principale.b) : null,
  };
}

/**
 * Fond conventionnel d’une traversée : AUCUNE couche ne le connaît. On dessine une cuvette
 * de principe, en tirets, pour dire qu’il y a un fond — pas pour dire où il est.
 */
export function fondConventionnel(e: Traversee, niveau: number, n = 14): PointSol[] {
  const prof = Math.min(24, 4 + (e.b - e.a) / 50);
  return Array.from({ length: n + 1 }, (_, i) => ({ E: e.a + ((e.b - e.a) * i) / n, z: niveau - prof * Math.pow(Math.sin((Math.PI * i) / n), 0.7) }));
}

export interface Croisement {
  E: number;
  classe: ClasseRoute;
  nom: string;
  ref: string;
}
/** Croisements du trait avec les autoroutes et les routes principales. */
export function croisementsRoutes(N: number): Croisement[] {
  const out: Croisement[] = [];
  for (const r of region.routes) {
    if (r.classe === "secondaire") continue;
    for (const l of r.lignes)
      for (let i = 0; i < l.length - 2; i += 2) {
        const y1 = l[i + 1], y2 = l[i + 3];
        if (y1 > N !== y2 > N) out.push({ E: l[i] + ((N - y1) / (y2 - y1)) * (l[i + 2] - l[i]), classe: r.classe, nom: r.nom, ref: r.ref });
      }
  }
  // Les deux chaussées d’une autoroute se croisent à quelques dizaines de mètres : un seul trait.
  out.sort((u, v) => u.E - v.E);
  return out.filter((c, i) => i === 0 || c.E - out[i - 1].E > 90 || c.classe !== out[i - 1].classe);
}

/** Lieux et stations situés dans un couloir de part et d’autre du trait, projetés sur lui. */
export function lieuxDuCouloir(N: number, demiLargeur: number): Lieu[] {
  return region.lieux.filter((l) => l.rang <= 3 && Math.abs(l.y - N) <= demiLargeur);
}
export function stationsDuCouloir(N: number, demiLargeur: number): Station[] {
  return stations.filter((s) => Math.abs(s.y - N) <= demiLargeur);
}

/** Rangée de cellules du relief traversée par le trait : la coupe d’un raster est un escalier. */
export function rangeeRelief(N: number, facteur: number): { pas: number; j: number; z: number[] } | null {
  const g = grilleRelief(facteur);
  const j = Math.floor((REGION.ymax - N) / g.pas);
  if (j < 0 || j >= g.ny) return null;
  return { pas: g.pas, j, z: Array.from(g.v.subarray(j * g.nx, (j + 1) * g.nx)) };
}

/** Classes de valeur du relief, communes au plan, à l’axonométrie et à la coupe (seuils en mètres) — contenu/textes.ts. */
export const SEUILS_RELIEF = CLASSES_RELIEF.seuils;
/**
 * Dessin sur papier teinté : sous le ton du carton, l’encre (les bas) ; au-dessus, la gouache
 * (les hauts). Renvoie la couleur et l’opacité d’une cellule.
 */
export function teinteRelief(z: number): { fill: string; opacite: number; classe: number } {
  const c = SEUILS_RELIEF.findIndex((s) => z < s);
  const classe = c === -1 ? SEUILS_RELIEF.length : c;
  const table: [string, number][] = [["#111110", 0.5], ["#111110", 0.2], ["#b9b7af", 0], ["#f6f4ec", 0.36], ["#f6f4ec", 0.68], ["#f6f4ec", 1]];
  return { fill: table[classe][0], opacite: table[classe][1], classe };
}
export const LIBELLES_RELIEF = CLASSES_RELIEF.libelles;
