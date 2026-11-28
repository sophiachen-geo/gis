/**
 * Analyse du laboratoire SIG (chapitre 8) et du défi de qualité (chapitre 9).
 *
 * Question : quels arbres pourraient géométriquement atteindre le bâtiment s’ils tombaient
 * dans sa direction ? Critère simplifié : distance minimale (arbre → emprise du bâtiment)
 * ≤ hauteur de l’arbre. Un contact exact compte comme une atteinte.
 *
 * Ce calcul est un tri géométrique (« pourrait atteindre »), pas une évaluation du risque.
 */
import { type Point, type Rect, distancePointRect, pointLePlusProcheRect, disqueIntersecteRect, EPS } from "./plan.ts";

export interface Arbre {
  id: string;
  essence: string;
  /** Hauteur mesurée (m). */
  hauteur: number;
  /** Position dans le repère local (m). */
  position: Point;
}

export interface ResultatExposition {
  id: string;
  /** Distance minimale du tronc (point) à l’emprise du bâtiment (m). */
  distance: number;
  /** Point de l’emprise le plus proche (pour dessiner la mesure). */
  pointProche: Point;
  hauteur: number;
  /** Marge = hauteur − distance (m). Positive ou nulle : atteinte possible. */
  marge: number;
  /** La zone tampon de rayon = hauteur intersecte-t-elle l’emprise ? (contact compris) */
  atteintePossible: boolean;
}

export function exposition(arbre: Arbre, batiment: Rect): ResultatExposition {
  const d = distancePointRect(arbre.position, batiment);
  return {
    id: arbre.id,
    distance: d,
    pointProche: pointLePlusProcheRect(arbre.position, batiment),
    hauteur: arbre.hauteur,
    marge: arbre.hauteur - d,
    atteintePossible: disqueIntersecteRect(arbre.position, arbre.hauteur, batiment),
  };
}

export const analyser = (arbres: Arbre[], batiment: Rect): ResultatExposition[] => arbres.map((a) => exposition(a, batiment));

/**
 * Avec des incertitudes : position connue à ± ep (m) et hauteur à ± eh (m), la conclusion
 * est-elle robuste ? « certaine » si atteinte même dans le cas le plus défavorable,
 * « exclue » si impossible même dans le cas le plus favorable, « incertaine » sinon.
 */
export function conclusionAvecIncertitude(r: ResultatExposition, ep: number, eh: number): "certaine" | "exclue" | "incertaine" {
  const margeMin = r.hauteur - eh - (r.distance + ep);
  const margeMax = r.hauteur + eh - Math.max(0, r.distance - ep);
  if (margeMin >= -EPS) return "certaine";
  if (margeMax < -EPS) return "exclue";
  return "incertaine";
}
