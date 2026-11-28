/** Axe du fleuve, calculé sur le polygone réel : sert de ligne de base aux hydronymes. */
import { REGION, planEau, region, type Vue } from "../moteur/geo";
import { COMMUN } from "../contenu/textes";

const cache = new Map<string, [number, number][]>();

/**
 * Pour chaque abscisse, milieu du bras d’eau du fleuve (le plus long, ou le plus au sud :
 * le chenal principal passe au sud de l’île d’Orléans).
 */
export function axeFleuve(xs: number[], bras: "long" | "sud" = "long"): [number, number][] {
  const cle = xs.join(",") + bras;
  const c = cache.get(cle);
  if (c) return c;
  const fleuve = region.eau[0];
  const pas = 150;
  const out: [number, number][] = [];
  for (const x of xs) {
    const runs: [number, number][] = [];
    let debut: number | null = null;
    for (let y = REGION.ymin; y <= REGION.ymax + pas; y += pas) {
      const dedans = y <= REGION.ymax && planEau(x, y) === fleuve;
      if (dedans && debut === null) debut = y;
      if (!dedans && debut !== null) {
        runs.push([debut, y - pas]);
        debut = null;
      }
    }
    if (!runs.length) continue;
    const r = bras === "sud" ? runs.filter((q) => q[1] - q[0] > 900).sort((a, b) => a[0] - b[0])[0] ?? runs[0] : runs.sort((a, b) => b[1] - b[0] - (a[1] - a[0]))[0];
    out.push([x, (r[0] + r[1]) / 2]);
  }
  cache.set(cle, out);
  return out;
}

/** Courbe lissée (Catmull-Rom → Bézier) passant par des points du plan. */
export function courbe(pts: [number, number][], v: Vue): string {
  const p = pts.map(([x, y]) => v.pt(x, y));
  if (p.length < 2) return "";
  let d = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
  for (let i = 0; i < p.length - 1; i++) {
    const p0 = p[Math.max(0, i - 1)], p1 = p[i], p2 = p[i + 1], p3 = p[Math.min(p.length - 1, i + 2)];
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += `C${c1[0].toFixed(1)} ${c1[1].toFixed(1)} ${c2[0].toFixed(1)} ${c2[1].toFixed(1)} ${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}

const suite = (a: number, b: number, pas: number) => {
  const o: number[] = [];
  for (let x = a; x <= b; x += pas) o.push(x);
  return o;
};
/** Tronçon amont (de Neuville aux ponts) et chenal sud de l’île d’Orléans — emprises : contenu/textes.ts. */
export const AXE_AMONT = (de = COMMUN.axesFleuve.amont.de, a = COMMUN.axesFleuve.amont.a) => axeFleuve(suite(de, a, 2500));
export const AXE_AVAL = (de = COMMUN.axesFleuve.aval.de, a = COMMUN.axesFleuve.aval.a) => axeFleuve(suite(de, a, 2500), "sud");

/** Vrai si un texte de `n` signes, au corps et à l’interlettrage donnés, tient sur la ligne de base. */
export function tient(pts: [number, number][], v: Vue, n: number, corps: number, interlettre: number): boolean {
  let l = 0;
  for (let i = 0; i < pts.length - 1; i++) l += Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]) * v.k;
  return l > n * corps * (0.45 + interlettre);
}
