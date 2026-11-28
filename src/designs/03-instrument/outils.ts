/** Petits calculs propres au coordinatographe : graduations « rondes », emprises au rapport de la table. */
import type { Emprise } from "../../core/geo";
import { nb } from "../../core/content";

export const borne = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

export interface Pas {
  /** Valeur d’une petite division. */
  mineur: number;
  /** Une division moyenne toutes les n petites (facultatif). */
  parMoyen?: number;
  /** Une grande division, chiffrée, toutes les n petites. */
  parMajeur: number;
}

/** Graduation en mètres pour k px/m : grandes divisions espacées d’au moins `cible` px. */
export function pasMetres(k: number, cible: number): Pas {
  for (let p = 1; p < 1e7; p *= 10)
    for (const m of [1, 2, 5]) {
      const maj = m * p;
      if (maj * k >= cible) return m === 5 ? { mineur: maj / 5, parMajeur: 5 } : { mineur: maj / 10, parMoyen: 5, parMajeur: 10 };
    }
  return { mineur: 1e6, parMajeur: 10 };
}

/** Graduation en minutes d’arc (valeurs en degrés). */
export function pasMinutes(pxParMinute: number, cible: number): Pas {
  for (const m of [1, 2, 5, 10, 15, 30, 60])
    if (m * pxParMinute >= cible) return pxParMinute >= 4 ? { mineur: 1 / 60, parMoyen: m >= 10 ? 5 : undefined, parMajeur: m } : { mineur: m / 60, parMajeur: 1 };
  return { mineur: 1, parMajeur: 1 };
}

/**
 * Graduation en secondes d’arc (valeurs en degrés) : grandes divisions espacées d’au moins
 * `cible` px. `secondes` dit si les étiquettes doivent aller jusqu’à la seconde.
 */
export function pasArc(pxParSeconde: number, cible: number): Pas & { secondes: boolean } {
  // [grande division, petite division, petites par moyenne] en secondes d’arc
  const table: [number, number, number?][] = [[1, 1], [2, 1], [5, 1], [10, 1, 5], [15, 5], [30, 5, 3], [60, 10, 3], [120, 60], [300, 60], [600, 60, 5], [900, 300], [1800, 300, 3], [3600, 600, 3]];
  for (const [maj, min, moy] of table)
    if (maj * pxParSeconde >= cible) {
      const fin = min * pxParSeconde >= 4;
      return { mineur: (fin ? min : maj) / 3600, parMoyen: fin ? moy : undefined, parMajeur: fin ? maj / min : 1, secondes: maj < 60 };
    }
  return { mineur: 1, parMajeur: 1, secondes: false };
}

/** 46.81117 → « 46° 48′ 40″ » ou « 46° 49′ » (étiquette de graduation) ; `court` : sans les degrés. */
export function arcTexte(v: number, secondes: boolean, court = false): string {
  const t = Math.round(Math.abs(v) * 3600);
  const d = Math.floor(t / 3600), m = String(Math.floor((t % 3600) / 60)).padStart(2, "0"), sec = String(t % 60).padStart(2, "0");
  return (court ? "" : `${d}° `) + (secondes ? `${m}′ ${sec}″` : `${m}′`);
}

/** 46.8333 → « 46° 50′ » (étiquette de graduation). */
export function degMin(v: number): string {
  const t = Math.round(Math.abs(v) * 60);
  return `${Math.floor(t / 60)}° ${String(t % 60).padStart(2, "0")}′`;
}

/** 7.5 → « 7 h 30 » */
export function heureTexte(h: number): string {
  let hh = Math.floor(h + 1e-9);
  let mm = Math.round((h - hh) * 60);
  if (mm === 60) { hh += 1; mm = 0; }
  return `${hh} h ${String(mm).padStart(2, "0")}`;
}

/** 200 → « 200 m » ; 10000 → « 10 km » */
export const longueurRonde = (m: number) => (m < 1000 ? `${nb(m)} m` : `${nb(m / 1000, m % 1000 ? 1 : 0)} km`);

/** Plus grande emprise au rapport l/h contenue dans `b`, centrée (on recadre). */
export function couvrir(b: Emprise, l: number, h: number): Emprise {
  const L = b.xmax - b.xmin, H = b.ymax - b.ymin, cx = (b.xmin + b.xmax) / 2, cy = (b.ymin + b.ymax) / 2;
  const r = l / h;
  const w = Math.min(L, H * r), hh = w / r;
  return { xmin: cx - w / 2, xmax: cx + w / 2, ymin: cy - hh / 2, ymax: cy + hh / 2 };
}
/** Plus petite emprise au rapport l/h qui contient `b`. */
export function contenir(b: Emprise, l: number, h: number): Emprise {
  const L = b.xmax - b.xmin, H = b.ymax - b.ymin, cx = (b.xmin + b.xmax) / 2, cy = (b.ymin + b.ymax) / 2;
  const r = l / h;
  const w = Math.max(L, H * r), hh = w / r;
  return { xmin: cx - w / 2, xmax: cx + w / 2, ymin: cy - hh / 2, ymax: cy + hh / 2 };
}
/** Fenêtre large de `largeurM` mètres, au rapport l/h, centrée ; ramenée dans `dans` si fourni. */
export function fenetre(cx: number, cy: number, largeurM: number, l: number, h: number, dans?: Emprise): Emprise {
  const hh = (largeurM * h) / l;
  if (dans) {
    cx = borne(cx, dans.xmin + largeurM / 2, Math.max(dans.xmin + largeurM / 2, dans.xmax - largeurM / 2));
    cy = borne(cy, dans.ymin + hh / 2, Math.max(dans.ymin + hh / 2, dans.ymax - hh / 2));
  }
  return { xmin: cx - largeurM / 2, xmax: cx + largeurM / 2, ymin: cy - hh / 2, ymax: cy + hh / 2 };
}

/** Pixels CSS par mètre pour une échelle nominale 1:den (pixel de référence : 1/96 po). */
export const pxParMetre = (den: number) => 96 / (0.0254 * den);
