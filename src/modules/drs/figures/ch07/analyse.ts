/**
 * Chapitre 7 — requêtes, jointures et relations spatiales, en calcul pur.
 * Toutes les valeurs affichées par les figures du chapitre viennent d’ici (ou de
 * src/geometrie/plan.ts) ; rien n’est écrit en dur. Testé dans tests/ch07.test.ts.
 */
import {
  type Point, type Rect, EPS, distance, distancePointRect, pointLePlusProcheRect, dansRect, rectsAdjacents, rectsSeTouchent,
  azimut, directionCardinale, plusCourtChemin, composantesConnexes, aireRect,
} from "../../../../geometrie/plan.ts";
import type { ArbreInventaire, Batiment, Essence, Secteur, Reseau } from "./donnees.ts";

// ───────────────────────────────────────────── schémas

/** Colonnes portant le même nom dans deux tables (candidates à une jointure attributaire). */
export const colonnesCommunes = (a: string[], b: string[]): string[] => a.filter((c) => b.includes(c));

// ───────────────────────────────────────────── requêtes (sélectionnent des lignes)

/** Requête attributaire : identifiants des arbres dont l’essence vaut `valeur`. */
export const requeteEssence = (arbres: ArbreInventaire[], valeur: string): string[] => arbres.filter((a) => a.essence === valeur).map((a) => a.id);

/** Distance minimale d’un arbre à l’emprise d’un bâtiment (0 si dedans ou sur la limite). */
export const distanceArbreBatiment = (a: ArbreInventaire, b: Batiment): number => distancePointRect(a.position, b.emprise);

/** Requête spatiale : identifiants des arbres situés à `n` m ou moins (limite comprise) d’au moins un bâtiment. */
export const requeteProximite = (arbres: ArbreInventaire[], batiments: Batiment[], n: number): string[] =>
  arbres.filter((a) => batiments.some((b) => distanceArbreBatiment(a, b) <= n + EPS)).map((a) => a.id);

// ───────────────────────────────────────────── jointures (ajoutent des colonnes)

/** Jointure attributaire : chaque arbre reçoit la ligne du catalogue dont la clé `essence` est égale à la sienne (null si aucune). */
export function jointureEssences(arbres: ArbreInventaire[], essences: Essence[]): { id: string; ligne: Essence | null }[] {
  return arbres.map((a) => ({ id: a.id, ligne: essences.find((e) => e.essence === a.essence) ?? null }));
}

export interface LienPlusProche {
  id: string;
  /** Bâtiment le plus proche (en cas d’égalité : le premier de la table). */
  batiment: Batiment;
  distance: number;
  /** Point de l’emprise le plus proche de l’arbre. */
  point: Point;
  /** Écart avec le deuxième bâtiment le plus proche (m). */
  marge: number;
}
/** Jointure spatiale « plus proche » : chaque arbre reçoit l’identifiant du bâtiment le plus proche et la distance. */
export function jointurePlusProche(arbres: ArbreInventaire[], batiments: Batiment[]): LienPlusProche[] {
  return arbres.map((a) => {
    const d = batiments.map((b) => ({ b, d: distanceArbreBatiment(a, b) }));
    const tri = [...d].sort((u, v) => u.d - v.d);
    const best = d.reduce((m, x) => (x.d < m.d - EPS ? x : m), d[0]);
    const second = tri.find((x) => x.b !== best.b);
    return { id: a.id, batiment: best.b, distance: best.d, point: pointLePlusProcheRect(a.position, best.b.emprise), marge: second ? second.d - best.d : Infinity };
  });
}

/** Jointure spatiale « dénombrement » : chaque bâtiment reçoit les arbres situés à `n` m ou moins de son emprise. */
export function jointureDenombrement(batiments: Batiment[], arbres: ArbreInventaire[], n: number): { id: string; arbres: string[] }[] {
  return batiments.map((b) => ({ id: b.id, arbres: arbres.filter((a) => distanceArbreBatiment(a, b) <= n + EPS).map((a) => a.id) }));
}

// ───────────────────────────────────────────── relations spatiales (chapitre 7, figure des relations)

/** Direction d’un point vu depuis un autre : azimut (degrés depuis le nord, sens horaire) et secteur cardinal. */
export function direction(depuis: Point, vers: Point): { azimut: number; secteur: string } {
  const az = azimut(depuis, vers);
  return { azimut: az, secteur: directionCardinale(az) };
}

/** Inclusion : secteurs qui contiennent le point (limite comprise). */
export const secteursContenant = (p: Point, secteurs: Secteur[]): Secteur[] => secteurs.filter((s) => dansRect(p, s.emprise));

/** Rectangle commun à deux rectangles (null s’ils sont disjoints ; d’aire nulle s’ils se touchent seulement). */
export function intersectionRects(a: Rect, b: Rect): Rect | null {
  const r = { xmin: Math.max(a.xmin, b.xmin), xmax: Math.min(a.xmax, b.xmax), ymin: Math.max(a.ymin, b.ymin), ymax: Math.min(a.ymax, b.ymax) };
  return r.xmin <= r.xmax + EPS && r.ymin <= r.ymax + EPS ? r : null;
}
/** Intersection : secteurs dont l’emprise a au moins un point commun avec `r`, et l’aire commune (m²). */
export function secteursIntersectes(r: Rect, secteurs: Secteur[]): { secteur: Secteur; commun: Rect; aire: number }[] {
  return secteurs.flatMap((s) => {
    const c = rectsSeTouchent(r, s.emprise) ? intersectionRects(r, s.emprise) : null;
    return c ? [{ secteur: s, commun: c, aire: aireRect(c) }] : [];
  });
}

/** Adjacence d’un secteur : voisins partageant une portion de limite, et secteurs qui ne le touchent que par un coin. */
export function voisinage(s: Secteur, secteurs: Secteur[]): { adjacents: Secteur[]; coins: Secteur[] } {
  const autres = secteurs.filter((t) => t !== s);
  return {
    adjacents: autres.filter((t) => rectsAdjacents(s.emprise, t.emprise)),
    coins: autres.filter((t) => rectsSeTouchent(s.emprise, t.emprise) && !rectsAdjacents(s.emprise, t.emprise)),
  };
}
/** Point de contact par un coin entre deux rectangles qui ne se touchent qu’en un point (null sinon). */
export function pointDeContact(a: Rect, b: Rect): Point | null {
  const c = intersectionRects(a, b);
  return c && Math.abs(c.xmax - c.xmin) <= EPS && Math.abs(c.ymax - c.ymin) <= EPS ? { x: c.xmin, y: c.ymin } : null;
}
/** Portion de limite partagée par deux rectangles adjacents (segment), null sinon. */
export function limiteCommune(a: Rect, b: Rect): [Point, Point] | null {
  if (!rectsAdjacents(a, b)) return null;
  const c = intersectionRects(a, b)!;
  return [{ x: c.xmin, y: c.ymin }, { x: c.xmax, y: c.ymax }];
}

/** Longueur de chaque tronçon du réseau. */
export const tronconsPonderes = (r: Reseau): [number, number, number][] => r.troncons.map(([a, b]) => [a, b, distance(r.noeuds[a].p, r.noeuds[b].p)]);

/** Connectivité : itinéraire le plus court par le réseau (null si les deux nœuds ne sont pas reliés), et distance à vol d’oiseau. */
export function itineraire(r: Reseau, depart: number, arrivee: number): { chemin: { longueur: number; sommets: number[] } | null; volOiseau: number } {
  return { chemin: plusCourtChemin(r.noeuds.length, tronconsPonderes(r), depart, arrivee), volOiseau: distance(r.noeuds[depart].p, r.noeuds[arrivee].p) };
}
/** Composantes connexes du réseau (listes d’indices de nœuds). */
export const composantesReseau = (r: Reseau): number[][] => composantesConnexes(r.noeuds.length, r.troncons);

/** Distribution : plus proche voisin de chaque point (indice) et distance. */
export function plusProchesVoisins(points: Point[]): { i: number; j: number; d: number }[] {
  return points.map((p, i) => {
    let j = -1, d = Infinity;
    points.forEach((q, k) => {
      if (k === i) return;
      const dk = distance(p, q);
      if (dk < d - EPS) { d = dk; j = k; }
    });
    return { i, j, d };
  });
}
/**
 * Distance moyenne au plus proche voisin observée, et valeur attendue pour un semis aléatoire de
 * même densité sur la surface d’étude (0,5 / √(n / S)). Le rapport < 1 indique une tendance au
 * regroupement, > 1 une tendance à la dispersion. Indicatif : peu de points, effets de bordure.
 */
export function indicePlusProcheVoisin(points: Point[], surface: number): { observee: number; attendue: number; rapport: number } {
  const v = plusProchesVoisins(points);
  const observee = v.reduce((s, x) => s + x.d, 0) / v.length;
  const attendue = 0.5 / Math.sqrt(points.length / surface);
  return { observee, attendue, rapport: observee / attendue };
}
