/**
 * Outils de la « Grammaire de l’espace » : géométrie pure, aucun style.
 */
import type { KeyboardEvent as RKeyboardEvent } from "react";
import type { Emprise, Trace, Vue } from "../../core/geo";
import { nb } from "../../core/content";

export const ENCRE = "#0c0c0c";
/** Encre d’accent : l’objet de la phrase (la mesure, puis le second repère). 4,6:1 sur blanc. */
export const ACCENT = "#c9321d";

export const borne = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const r1 = (n: number) => Math.round(n * 10) / 10;

/** Corps des étiquettes dessinées (px), calé sur la largeur de la scène : 16,5 px à 1440, 22 px à 1920. */
export const corps = (largeurScene: number) => borne(largeurScene * 0.01146, 13.5, 24);

/** Pas « rond » (1, 2, 5 × 10ⁿ) donnant environ `cible` graduations sur `etendue`. */
export function pasRond(etendue: number, cible = 6): number {
  const brut = etendue / cible;
  const p = Math.pow(10, Math.floor(Math.log10(brut)));
  const m = brut / p;
  return (m < 1.5 ? 1 : m < 3.5 ? 2 : m < 7.5 ? 5 : 10) * p;
}

/** « 500 m », « 2 km », « 10 km » */
export const longueur = (m: number) => (m < 1000 ? `${nb(m)} m` : `${nb(m / 1000, m % 1000 === 0 ? 0 : 1)} km`);

export interface Pied {
  /** Point le plus proche sur les tracés (plan). */
  x: number;
  y: number;
  distance: number;
  /** Vrai si le pied tombe à l’intérieur d’un segment : la construction est une perpendiculaire. */
  perpendiculaire: boolean;
  /** Direction unitaire du segment porteur. */
  ux: number;
  uy: number;
}
/** Pied de la plus courte distance d’un point à un ensemble de polylignes. */
export function pied(x: number, y: number, traces: Trace[]): Pied | null {
  let best: Pied | null = null;
  for (const t of traces)
    for (let i = 0; i < t.length - 2; i += 2) {
      const ax = t[i], ay = t[i + 1], dx = t[i + 2] - ax, dy = t[i + 3] - ay;
      const l2 = dx * dx + dy * dy;
      if (l2 === 0) continue;
      const u = ((x - ax) * dx + (y - ay) * dy) / l2;
      const c = borne(u, 0, 1);
      const px = ax + c * dx, py = ay + c * dy;
      const d = Math.hypot(x - px, y - py);
      if (!best || d < best.distance) {
        const l = Math.sqrt(l2);
        best = { x: px, y: py, distance: d, perpendiculaire: u > 0.001 && u < 0.999, ux: dx / l, uy: dy / l };
      }
    }
  return best;
}

/** Découpe le segment [a, b] (écran) sur le rectangle ; renvoie null s’il est entièrement dehors. */
export function decouper(ax: number, ay: number, bx: number, by: number, x0: number, y0: number, x1: number, y1: number): [number, number, number, number] | null {
  let t0 = 0, t1 = 1;
  const dx = bx - ax, dy = by - ay;
  const tests: [number, number][] = [[-dx, ax - x0], [dx, x1 - ax], [-dy, ay - y0], [dy, y1 - ay]];
  for (const [p, q] of tests) {
    if (p === 0) { if (q < 0) return null; continue; }
    const r = q / p;
    if (p < 0) { if (r > t1) return null; if (r > t0) t0 = r; }
    else { if (r < t0) return null; if (r < t1) t1 = r; }
  }
  return [ax + t0 * dx, ay + t0 * dy, ax + t1 * dx, ay + t1 * dy];
}

/** Lignes horizontales du « grain » (écran), tous les `pas` pixels, dans un rectangle. */
export function grain(x0: number, y0: number, x1: number, y1: number, pas: number, decalage = 0): string {
  let d = "";
  for (let y = y0 + ((decalage % pas) + pas) % pas; y <= y1; y += pas) d += `M${r1(x0)} ${r1(y)}H${r1(x1)}`;
  return d;
}

/** Vrai si la touche est une flèche. */
export const estFleche = (e: RKeyboardEvent | KeyboardEvent) => e.key.startsWith("Arrow");

/** Le point (E, N) est-il dans l’emprise ? */
export const dedans = (e: Emprise, x: number, y: number, marge = 0) => x >= e.xmin + marge && x <= e.xmax - marge && y >= e.ymin + marge && y <= e.ymax - marge;

/** Emprise visible d’une vue en mode « cover » (ce que montre réellement la fenêtre). */
export function emprisVisible(v: Vue): Emprise {
  const a = v.inv(0, v.hauteur), b = v.inv(v.largeur, 0);
  return { xmin: a.E, ymin: a.N, xmax: b.E, ymax: b.N };
}
