/**
 * Répartition équilibrée d’éléments en grille : jamais de ligne orpheline.
 *
 * Règle permanente du module : dès qu’il y a plusieurs éléments (cartes, objectifs, chapitres),
 * on choisit le nombre de colonnes qui remplit le mieux les lignes (10 → 5 × 2, 6 → 3 × 2,
 * 4 → 4 ou 2 × 2, 7 → 4 + 3 centrés). La largeur disponible fixe un maximum ; ce module calcule,
 * pour chaque maximum (5, 4, 3, 2), le meilleur nombre de colonnes, et la feuille de style choisit
 * le bon selon la largeur du conteneur (requêtes de conteneur, classe .pl-grille).
 */
import type { CSSProperties } from "react";

/** Meilleur nombre de colonnes pour n éléments, au plus `max` colonnes. */
export function colonnesEquilibrees(n: number, max: number): number {
  if (n <= 1 || max <= 1) return 1;
  if (n <= max) return n;
  // trois éléments sur deux colonnes laisseraient un orphelin : on empile
  if (n === 3 && max === 2) return 1;
  // 1) un diviseur exact, assez large (au moins la moitié du maximum)
  for (let c = max; c >= Math.max(2, Math.ceil(max / 2)); c--) if (n % c === 0) return c;
  // 2) une dernière ligne presque pleine (il ne manque qu’un élément), centrée
  for (let c = max; c >= 2; c--) if (n % c >= c - 1) return c;
  // 3) n’importe quel diviseur exact
  for (let c = max; c >= 2; c--) if (n % c === 0) return c;
  // 4) une dernière ligne au moins à moitié pleine
  for (let c = max; c >= 2; c--) if (n % c >= Math.ceil(c / 2)) return c;
  return max;
}

/** Variables CSS d’une grille de n éléments (--c5 … --c2), plafonnées à `plafond` colonnes. */
export function styleGrille(n: number, plafond = 5): CSSProperties {
  const v: Record<string, number> = {};
  for (const m of [5, 4, 3, 2]) v[`--c${m}`] = colonnesEquilibrees(n, Math.min(m, plafond));
  return v as CSSProperties;
}
