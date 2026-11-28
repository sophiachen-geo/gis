/** Outils propres à « Hors registre » : tracés adoucis pour le texte curviligne, mesures, animation 2D. */
import { useEffect, useRef, useState } from "react";
import { REGION, region, type Trace, type Vue } from "../../core/geo";

/** Chasses mesurées (en em) de la police Archivo Variable — voir la note en tête de Exp1.tsx. */
export const CHASSE = {
  /** « 4,38 » en 900 / 100 %. */
  nombre: 2.334,
  /** « m » en 100 / 100 %. */
  m: 0.858,
  /** « NIVEAU D’EAU » en 700 / 125 %, sans interlettrage. */
  tete: 9.192,
  /** Un chiffre tabulaire, selon graisse et chasse. */
  chiffre: (graisse: number, largeur: number) => {
    const a = largeur <= 62 ? [0.395, 0.407, 0.44] : largeur <= 100 ? [0.556, 0.568, 0.667] : [0.669, 0.708, 0.815];
    return graisse <= 400 ? a[0] + ((a[1] - a[0]) * (graisse - 100)) / 300 : a[1] + ((a[2] - a[1]) * (graisse - 400)) / 500;
  },
};

export const longueur = (t: Trace): number => {
  let s = 0;
  for (let i = 0; i < t.length - 2; i += 2) s += Math.hypot(t[i + 2] - t[i], t[i + 3] - t[i + 1]);
  return s;
};

/** Rééchantillonne à pas constant puis adoucit (Chaikin) : une ligne de base sur laquelle un texte peut courir. */
export function adoucir(t: Trace, pas: number, passes = 2): Trace {
  if (t.length < 4) return t;
  let pts: number[] = [t[0], t[1]];
  let reste = pas;
  for (let i = 0; i < t.length - 2; i += 2) {
    let ax = t[i], ay = t[i + 1];
    const bx = t[i + 2], by = t[i + 3];
    let d = Math.hypot(bx - ax, by - ay);
    while (d >= reste) {
      const u = reste / d;
      ax += (bx - ax) * u;
      ay += (by - ay) * u;
      pts.push(ax, ay);
      d -= reste;
      reste = pas;
    }
    reste -= d;
  }
  pts.push(t[t.length - 2], t[t.length - 1]);
  for (let k = 0; k < passes; k++) {
    const o: number[] = [pts[0], pts[1]];
    for (let i = 0; i < pts.length - 2; i += 2) {
      const ax = pts[i], ay = pts[i + 1], bx = pts[i + 2], by = pts[i + 3];
      o.push(ax * 0.75 + bx * 0.25, ay * 0.75 + by * 0.25, ax * 0.25 + bx * 0.75, ay * 0.25 + by * 0.75);
    }
    o.push(pts[pts.length - 2], pts[pts.length - 1]);
    pts = o;
  }
  return pts;
}

/** Oriente une ligne dans le sens de la lecture : vers l’est, ou vers le nord si elle est surtout verticale. */
export function sensLecture(t: Trace): Trace {
  const dx = t[t.length - 2] - t[0], dy = t[t.length - 1] - t[1];
  const inverser = Math.abs(dx) >= Math.abs(dy) * 0.6 ? dx < 0 : dy < 0;
  if (!inverser) return t;
  const o: number[] = [];
  for (let i = t.length - 2; i >= 0; i -= 2) o.push(t[i], t[i + 1]);
  return o;
}

/** Chemin SVG lissé (courbes quadratiques par les milieux) : évite les angles sous le texte. */
export function cheminDoux(t: Trace, v: Vue, dx = 0, dy = 0): string {
  const X = (i: number) => Math.round((v.x(t[i]) + dx) * 10) / 10;
  const Y = (i: number) => Math.round((v.y(t[i + 1]) + dy) * 10) / 10;
  if (t.length < 6) return `M${X(0)} ${Y(0)}L${X(t.length - 2)} ${Y(t.length - 2)}`;
  let d = `M${X(0)} ${Y(0)}`;
  for (let i = 2; i < t.length - 2; i += 2) {
    const mx = (X(i) + X(i + 2)) / 2, my = (Y(i) + Y(i + 2)) / 2;
    d += `Q${X(i)} ${Y(i)} ${Math.round(mx * 10) / 10} ${Math.round(my * 10) / 10}`;
  }
  return d + `L${X(t.length - 2)} ${Y(t.length - 2)}`;
}

/**
 * Les rives du fleuve : l’anneau extérieur du polygone, privé des tronçons qui
 * longent le bord de l’emprise. Renvoie les deux plus longs tronçons, rive nord d’abord.
 */
export function rives(): { nord: Trace; sud: Trace } {
  const r = region.eau[0].anneaux[0];
  const bord = (x: number, y: number) => x <= REGION.xmin + 12 || x >= REGION.xmax - 12 || y <= REGION.ymin + 12 || y >= REGION.ymax - 12;
  const n = r.length / 2;
  let depart = 0;
  for (let i = 0; i < n; i++) if (bord(r[2 * i], r[2 * i + 1])) { depart = i; break; }
  const troncons: Trace[] = [];
  let courant: number[] = [];
  for (let k = 0; k <= n; k++) {
    const i = (depart + k) % n;
    const x = r[2 * i], y = r[2 * i + 1];
    if (bord(x, y)) { if (courant.length > 4) troncons.push(courant); courant = []; }
    else courant.push(x, y);
  }
  if (courant.length > 4) troncons.push(courant);
  troncons.sort((a, b) => longueur(b) - longueur(a));
  const deux = troncons.slice(0, 2);
  // La rive nord est celle dont le milieu est le plus au nord-ouest de l’axe du fleuve.
  const cote = (t: Trace) => { const m = Math.floor(t.length / 4) * 2; return t[m + 1] * 0.88 - t[m] * 0.47; };
  deux.sort((a, b) => cote(b) - cote(a));
  return { nord: deux[0], sud: deux[1] ?? deux[0] };
}

/** Distance d’un point à une ligne (m). */
export function distanceTrace(x: number, y: number, t: Trace): number {
  let d = Infinity;
  for (let i = 0; i < t.length - 2; i += 2) {
    const ax = t[i], ay = t[i + 1], dx = t[i + 2] - ax, dy = t[i + 3] - ay;
    const u = Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1)));
    const e = Math.hypot(x - ax - u * dx, y - ay - u * dy);
    if (e < d) d = e;
  }
  return d;
}

/** Vecteur animé vers une cible ; `immediat` court-circuite l’animation (glisser, mouvement réduit). */
export function useAnime2(cible: { x: number; y: number }, immediat: boolean, raideur = 0.16): { x: number; y: number } {
  const [v, setV] = useState(cible);
  const ref = useRef(cible);
  useEffect(() => {
    if (immediat) { ref.current = cible; setV(cible); return; }
    let raf = 0;
    const pas = () => {
      const dx = cible.x - ref.current.x, dy = cible.y - ref.current.y;
      if (Math.hypot(dx, dy) < 0.05) { ref.current = cible; setV(cible); return; }
      ref.current = { x: ref.current.x + dx * raideur, y: ref.current.y + dy * raideur };
      setV(ref.current);
      raf = requestAnimationFrame(pas);
    };
    raf = requestAnimationFrame(pas);
    return () => cancelAnimationFrame(raf);
  }, [cible.x, cible.y, immediat, raideur]);
  return v;
}

export interface PageProps {
  /** 1 cqw de la scène, en pixels. */
  u: number;
  /** La page est celle que la fenêtre montre. */
  actif: boolean;
  reduit: boolean;
}

/** Corps minimaux du contrat, calculés depuis la largeur de la scène. */
export const corps = (u: number) => ({ petit: Math.max(13, 0.92 * u), lecture: Math.max(17, 1.25 * u) });
