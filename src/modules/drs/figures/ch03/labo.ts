/**
 * Logique pure du laboratoire de coordonnées (Fig. 3.3). Testée dans tests/ch03.test.ts.
 *
 * Deux repères cartésiens de même orientation et de même unité, d’origines différentes. Un
 * objet (un arbre) a une position physique fixe ; ses coordonnées ont été ENREGISTRÉES dans le
 * repère 1. On les LIT dans un repère de lecture, en conservant :
 *   – les coordonnées : les mêmes nombres, lus dans l’autre repère, désignent une autre position ;
 *   – la position physique : la même position s’exprime par d’autres coordonnées (recalculées).
 * Toutes les positions sont exprimées dans un repère commun de dessin (le « monde » de la figure).
 */
import { coordonneesDans, positionDepuis, distance, type Point, type Rect } from "../../../../geometrie/plan.ts";

export type Conserver = "coordonnees" | "position";
export type IndiceRepere = 0 | 1;

export interface LectureLabo {
  /** Coordonnées enregistrées : celles de l’objet dans le repère 1 (la donnée). */
  enregistrees: Point;
  /** Coordonnées affichées dans le repère de lecture. */
  lues: Point;
  /** Position physique désignée par la lecture. */
  position: Point;
  /** Vrai si les coordonnées affichées ont été recalculées (position conservée, autre repère). */
  recalculees: boolean;
  /** Vrai si la position désignée n’est plus celle de l’objet. */
  deplacee: boolean;
  /** Distance entre l’objet et la position désignée (m). */
  ecart: number;
  /** Position désignée − position de l’objet. */
  decalage: Point;
}

/** Lecture des coordonnées d’un objet selon le repère de lecture et ce que l’on conserve. */
export function lireLabo(objet: Point, origines: readonly [Point, Point], lecture: IndiceRepere, conserver: Conserver): LectureLabo {
  const enregistrees = coordonneesDans(objet, origines[0]);
  let lues = enregistrees;
  let position = objet;
  if (lecture === 1) {
    if (conserver === "coordonnees") position = positionDepuis(enregistrees, origines[1]);
    else lues = coordonneesDans(objet, origines[1]);
  }
  const ecart = distance(objet, position);
  return {
    enregistrees,
    lues,
    position,
    recalculees: lecture === 1 && conserver === "position",
    deplacee: ecart > 1e-9,
    ecart,
    decalage: { x: position.x - objet.x, y: position.y - objet.y },
  };
}

/** Déplace une origine de (dx, dy) mètres, arrondie au pas, sans sortir des limites. */
export function deplacerOrigine(o: Point, dx: number, dy: number, limites: Rect, pas = 1): Point {
  const borne = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
  const arrondi = (v: number) => Math.round(v / pas) * pas;
  return { x: borne(arrondi(o.x + dx), limites.xmin, limites.xmax), y: borne(arrondi(o.y + dy), limites.ymin, limites.ymax) };
}

/** Remplace {cle} par sa valeur dans un modèle de texte fourni par le contenu. */
export function remplir(modele: string, valeurs: Record<string, string>): string {
  return modele.replace(/\{(\w+)\}/g, (tout, cle: string) => (cle in valeurs ? valeurs[cle] : tout));
}
