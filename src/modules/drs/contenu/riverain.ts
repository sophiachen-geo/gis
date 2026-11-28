/**
 * Le terrain riverain du diaporama (diapo « rive ») — DONNÉES FICTIVES.
 * Repère local en mètres : x vers l’est, y vers le nord, origine au coin sud-ouest du lot.
 * La limite du littoral est la ligne qui sépare le ruisseau de la rive (RLRQ, c. Q-2, r. 0.1, art. 4).
 */
import type { Point, Rect } from "../../../geometrie/plan.ts";
import { distancePointRect, distancePointPolyligne, polyligneIntersecteRect, sommetsRect } from "../../../geometrie/plan.ts";

export const LOT = { numero: "6 123 456", adresse: "1200, rue des Érables", emprise: { xmin: 0, xmax: 40, ymin: 0, ymax: 62 } satisfies Rect };
export const LOTS_VOISINS: Rect[] = [
  { xmin: -24, xmax: 0, ymin: 0, ymax: 62 },
  { xmin: 40, xmax: 64, ymin: 0, ymax: 62 },
];
export const RUE: Rect = { xmin: -24, xmax: 64, ymin: -12, ymax: -2 };
export const MAISON = { nom: "maison", emprise: { xmin: 8, xmax: 28, ymin: 12, ymax: 24 } satisfies Rect };
export const GARAGE = { nom: "garage", emprise: { xmin: 25, xmax: 36, ymin: 36, ymax: 44 } satisfies Rect };
/** Limite du littoral du ruisseau (d’ouest en est). */
export const LIMITE_LITTORAL: Point[] = [
  { x: -24, y: 52.5 },
  { x: -8, y: 53.5 },
  { x: 4, y: 51.8 },
  { x: 16, y: 52.6 },
  { x: 28, y: 50.6 },
  { x: 40, y: 51.4 },
  { x: 52, y: 50.2 },
  { x: 64, y: 51.2 },
];
/** Pente mesurée du talus (%), qui fixe la largeur de la rive. */
export const PENTE = 12;
/** Largeur de la rive selon la pente (RLRQ, c. Q-2, r. 0.1, art. 4 ; cas simple sans talus de plus de 5 m). */
export const largeurRive = (pente: number) => (pente < 30 ? 10 : 15);

/** Distance minimale d’un bâtiment (rectangle) à la limite du littoral (0 s’ils se touchent). */
export function distanceAuLittoral(r: Rect): number {
  if (polyligneIntersecteRect(LIMITE_LITTORAL, r)) return 0;
  const a = Math.min(...LIMITE_LITTORAL.map((p) => distancePointRect(p, r)));
  const b = Math.min(...sommetsRect(r).map((p) => distancePointPolyligne(p, LIMITE_LITTORAL).distance));
  return Math.min(a, b);
}
