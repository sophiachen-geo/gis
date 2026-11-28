/**
 * Le crayon : tout ce qui est « dessiné à la main » dans le carnet passe par ici.
 * Le tremblé est déterministe (graine) : le même croquis se redessine à l’identique.
 * Unités : celles du viewBox de la page (10 unités = 1 u de mise en page).
 */
import type { Trace, Vue } from "../../core/geo";

export type P = [number, number];

/** Générateur pseudo-aléatoire à graine (mulberry32). */
export function alea(graine: number): () => number {
  let a = graine >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const r1 = (n: number) => Math.round(n * 10) / 10;

/** Simplification de Douglas–Peucker. */
export function simplifier(pts: P[], tol: number): P[] {
  if (pts.length < 3) return pts;
  const garde = new Uint8Array(pts.length);
  garde[0] = garde[pts.length - 1] = 1;
  const pile: [number, number][] = [[0, pts.length - 1]];
  while (pile.length) {
    const [a, b] = pile.pop()!;
    const [ax, ay] = pts[a], [bx, by] = pts[b];
    const dx = bx - ax, dy = by - ay, l2 = dx * dx + dy * dy || 1;
    let imax = -1, dmax = tol;
    for (let i = a + 1; i < b; i++) {
      const t = Math.max(0, Math.min(1, ((pts[i][0] - ax) * dx + (pts[i][1] - ay) * dy) / l2));
      const d = Math.hypot(pts[i][0] - ax - t * dx, pts[i][1] - ay - t * dy);
      if (d > dmax) { dmax = d; imax = i; }
    }
    if (imax > 0) { garde[imax] = 1; pile.push([a, imax], [imax, b]); }
  }
  return pts.filter((_, i) => garde[i]);
}

/** Ajoute des points intermédiaires pour qu’aucun segment ne dépasse `pas`. */
function densifier(pts: P[], pas: number): P[] {
  const out: P[] = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i];
    const n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / pas));
    for (let k = 1; k <= n; k++) out.push([ax + ((bx - ax) * k) / n, ay + ((by - ay) * k) / n]);
  }
  return out;
}

export interface OptionsMain {
  graine: number;
  /** Amplitude du tremblé (unités de page). */
  amp?: number;
  /** Distance entre deux hésitations de la main. */
  pas?: number;
  ferme?: boolean;
}

/** Points d’une polyligne tracée « à main levée ». */
export function tremble(pts: P[], { graine, amp = 0.9, pas = 9, ferme = false }: OptionsMain): P[] {
  if (pts.length < 2) return pts;
  const rnd = alea(graine);
  const d = densifier(pts, pas);
  // bruit lisse : une dérive lente + un petit tremblement
  let dx = 0, dy = 0;
  const out: P[] = d.map(([x, y], i) => {
    dx = dx * 0.55 + (rnd() - 0.5) * amp * 1.5;
    dy = dy * 0.55 + (rnd() - 0.5) * amp * 1.5;
    const bord = ferme ? 1 : Math.min(1, i / 2, (d.length - 1 - i) / 2 + 0.35);
    return [x + dx * bord, y + dy * bord];
  });
  if (ferme) out[out.length - 1] = out[0];
  return out;
}

/** Chemin SVG lissé (Catmull-Rom → Bézier) passant par les points. */
export function lisse(pts: P[], ferme = false): string {
  if (pts.length < 2) return "";
  if (pts.length === 2) return `M${r1(pts[0][0])} ${r1(pts[0][1])}L${r1(pts[1][0])} ${r1(pts[1][1])}`;
  const n = pts.length;
  const p = (i: number): P => (ferme ? pts[((i % (n - 1)) + (n - 1)) % (n - 1)] : pts[Math.max(0, Math.min(n - 1, i))]);
  let d = `M${r1(pts[0][0])} ${r1(pts[0][1])}`;
  const k = 1 / 6;
  for (let i = 0; i < n - 1; i++) {
    const p0 = p(i - 1), p1 = p(i), p2 = p(i + 1), p3 = p(i + 2);
    d += `C${r1(p1[0] + (p2[0] - p0[0]) * k)} ${r1(p1[1] + (p2[1] - p0[1]) * k)} ${r1(p2[0] - (p3[0] - p1[0]) * k)} ${r1(p2[1] - (p3[1] - p1[1]) * k)} ${r1(p2[0])} ${r1(p2[1])}`;
  }
  return d + (ferme ? "Z" : "");
}

/** Polyligne à main levée → chemin SVG. */
export const mainLevee = (pts: P[], o: OptionsMain): string => lisse(tremble(pts, o), o.ferme);

/** Un trait droit tiré à la main (légèrement arqué, jamais parfait). */
export function trait(a: P, b: P, graine: number, amp = 0.7): string {
  const rnd = alea(graine);
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
  const nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
  const arc = (rnd() - 0.5) * Math.min(2.2, l * 0.012) * (amp / 0.7);
  const m: P = [(a[0] + b[0]) / 2 + nx * arc, (a[1] + b[1]) / 2 + ny * arc];
  return mainLevee([a, m, b], { graine: graine + 7, amp, pas: Math.max(10, l / 6) });
}

export function croix(c: P, r: number, graine: number): string {
  return trait([c[0] - r, c[1] - r], [c[0] + r, c[1] + r], graine, 0.5) + trait([c[0] - r, c[1] + r], [c[0] + r, c[1] - r], graine + 1, 0.5);
}
/** Croix droite (repère de calage). */
export function croixDroite(c: P, r: number, graine: number): string {
  return trait([c[0] - r, c[1]], [c[0] + r, c[1]], graine, 0.35) + trait([c[0], c[1] - r], [c[0], c[1] + r], graine + 1, 0.35);
}

/** Cercle à main levée : il ne se referme jamais tout à fait. */
export function cercle(c: P, r: number, graine: number, tours = 1.06): string {
  const rnd = alea(graine);
  const n = Math.max(10, Math.round(r * 0.55));
  const a0 = rnd() * Math.PI * 2;
  const jeu = Math.min(r * 0.07, 1.3);
  const pts: P[] = [];
  let d = 0;
  for (let i = 0; i <= n * tours; i++) {
    const a = a0 + (i / n) * Math.PI * 2;
    d = d * 0.6 + (rnd() - 0.5) * jeu;
    const rr = r + d + (i / n) * Math.min(r * 0.03, 1.5);
    pts.push([c[0] + Math.cos(a) * rr, c[1] + Math.sin(a) * rr]);
  }
  return lisse(pts);
}

export function triangle(c: P, r: number, graine: number): string {
  const s: P[] = [[c[0], c[1] - r], [c[0] + r * 0.9, c[1] + r * 0.7], [c[0] - r * 0.9, c[1] + r * 0.7]];
  return trait(s[0], s[1], graine, 0.4) + trait(s[1], s[2], graine + 1, 0.4) + trait(s[2], s[0], graine + 2, 0.4);
}

/** Rectangle tiré à la règle… presque : les coins dépassent un peu. */
export function cadreMain(x: number, y: number, w: number, h: number, graine: number, depasse = 2.5): string {
  const o = depasse;
  return (
    trait([x - o, y], [x + w + o, y], graine, 0.45) +
    trait([x + w, y - o], [x + w, y + h + o], graine + 1, 0.45) +
    trait([x + w + o, y + h], [x - o, y + h], graine + 2, 0.45) +
    trait([x, y + h + o], [x, y - o], graine + 3, 0.45)
  );
}

/** Flèche : un trait et deux barbes. */
export function fleche(a: P, b: P, graine: number, taille = 7): string {
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const barbe = (da: number): P => [b[0] - Math.cos(ang + da) * taille, b[1] - Math.sin(ang + da) * taille];
  return trait(a, b, graine, 0.6) + trait(barbe(0.42), b, graine + 1, 0.3) + trait(barbe(-0.42), b, graine + 2, 0.3);
}

/** Ligne de cote : un trait, et une barre oblique à chaque bout (convention du croquis coté). */
export function cote(a: P, b: P, graine: number, tique = 5): string {
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) + Math.PI / 4;
  const t = (p: P, g: number) => trait([p[0] - Math.cos(ang) * tique, p[1] - Math.sin(ang) * tique], [p[0] + Math.cos(ang) * tique, p[1] + Math.sin(ang) * tique], g, 0.3);
  return trait(a, b, graine, 0.5) + t(a, graine + 1) + t(b, graine + 2);
}

/** Hachures à la main couvrant un rectangle (à découper ensuite par un clipPath). */
export function hachures(x: number, y: number, w: number, h: number, o: { angle?: number; espacement?: number; graine: number; amp?: number }): string {
  const { angle = -35, espacement = 7, graine, amp = 0.8 } = o;
  const rnd = alea(graine);
  const a = (angle * Math.PI) / 180;
  const dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx;
  const cx = x + w / 2, cy = y + h / 2;
  const L = Math.hypot(w, h) / 2;
  let d = "";
  let i = 0;
  for (let t = -L; t <= L; t += espacement * (0.82 + rnd() * 0.36)) {
    const ox = cx + nx * t, oy = cy + ny * t;
    // la main lève le crayon : chaque hachure est faite de deux ou trois coups
    const coupes = [-L, -L * 0.3 + (rnd() - 0.5) * L * 0.5, L * 0.35 + (rnd() - 0.5) * L * 0.5, L];
    for (let k = 0; k < coupes.length - 1; k++) {
      const s0 = coupes[k] + (k ? 3 : 0), s1 = coupes[k + 1] - 3;
      if (s1 - s0 < 8) continue;
      d += mainLevee([[ox + dx * s0, oy + dy * s0], [ox + dx * s1, oy + dy * s1]], { graine: graine + i++ * 13, amp, pas: 34 });
    }
  }
  return d;
}

/** Trace du plan (mètres) → points de la page, simplifiés à la tolérance donnée. */
export function versPage(t: Trace, v: Vue, ox = 0, oy = 0, tol = 0): P[] {
  const pts: P[] = [];
  for (let i = 0; i < t.length; i += 2) pts.push([ox + v.x(t[i]), oy + v.y(t[i + 1])]);
  return tol > 0 ? simplifier(pts, tol) : pts;
}

/** Vrai si la trace touche le rectangle (plan). */
export function touche(t: Trace, e: { xmin: number; ymin: number; xmax: number; ymax: number }): boolean {
  let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
  for (let i = 0; i < t.length; i += 2) {
    if (t[i] < x0) x0 = t[i];
    if (t[i] > x1) x1 = t[i];
    if (t[i + 1] < y0) y0 = t[i + 1];
    if (t[i + 1] > y1) y1 = t[i + 1];
  }
  return x1 >= e.xmin && x0 <= e.xmax && y1 >= e.ymin && y0 <= e.ymax;
}

export function aire(t: Trace): number {
  let s = 0;
  for (let i = 0; i < t.length - 2; i += 2) s += t[i] * t[i + 3] - t[i + 2] * t[i + 1];
  return Math.abs(s / 2);
}

/** Dessine une liste de traces à main levée (un seul attribut `d`). */
export function croquis(traces: Trace[], v: Vue, o: { graine: number; ox?: number; oy?: number; tol?: number; amp?: number; pas?: number; ferme?: boolean }): string {
  let d = "";
  traces.forEach((t, i) => {
    const pts = versPage(t, v, o.ox ?? 0, o.oy ?? 0, o.tol ?? 1.2);
    if (pts.length < 2) return;
    d += mainLevee(pts, { graine: o.graine + i * 31, amp: o.amp ?? 0.8, pas: o.pas ?? 10, ferme: o.ferme });
  });
  return d;
}

// ───────────────────────────────────────────── du croquis à la donnée

/**
 * Retire d’un anneau les bras étroits (affluents, darses) : quand deux sommets proches
 * (moins de `gorge` mètres) encadrent un long détour, le détour est coupé. Sert au croquis
 * à petite échelle, où seul le fleuve compte.
 */
export function sansBras(t: Trace, gorge = 450, detourMax = 45000): Trace {
  const n = t.length / 2;
  const cumul = new Float64Array(n);
  for (let i = 1; i < n; i++) cumul[i] = cumul[i - 1] + Math.hypot(t[2 * i] - t[2 * i - 2], t[2 * i + 1] - t[2 * i - 1]);
  const out: number[] = [];
  let i = 0;
  while (i < n) {
    out.push(t[2 * i], t[2 * i + 1]);
    let saut = -1;
    for (let j = i + 2; j < n && cumul[j] - cumul[i] < detourMax; j++) {
      if (cumul[j] - cumul[i] > 4 * gorge && Math.hypot(t[2 * j] - t[2 * i], t[2 * j + 1] - t[2 * i + 1]) < gorge) saut = j;
    }
    i = saut > 0 ? saut : i + 1;
  }
  return out;
}

export interface Net {
  /** Tracé à la règle : des segments droits entre les sommets. */
  d: string;
  /** Une petite marque carrée par sommet. */
  sommets: string;
  /** Nombre de sommets. */
  n: number;
}

/**
 * La même géométrie, « numérisée » : plus de tremblé, des segments droits, et chaque
 * sommet marqué — ce qu’une couche vectorielle contient réellement.
 */
export function net(traces: Trace[], v: Vue, o: { ox?: number; oy?: number; tol?: number; ferme?: boolean; marque?: number } = {}): Net {
  const m = o.marque ?? 1.7;
  let d = "", sommets = "", n = 0;
  for (const t of traces) {
    const pts = versPage(t, v, o.ox ?? 0, o.oy ?? 0, o.tol ?? 1.2);
    if (pts.length < 2) continue;
    const dernier = o.ferme ? pts.length - 1 : pts.length; // l’anneau répète son premier sommet
    pts.forEach(([x, y], i) => {
      d += (i ? "L" : "M") + r1(x) + " " + r1(y);
      if (i < dernier) { sommets += `M${r1(x - m / 2)} ${r1(y - m / 2)}h${m}v${m}h${-m}z`; n++; }
    });
    if (o.ferme) d += "Z";
  }
  return { d, sommets, n };
}

/** Marque carrée d’un point numérisé. */
export const carre = (c: P, cote_ = 4): string => `M${r1(c[0] - cote_ / 2)} ${r1(c[1] - cote_ / 2)}h${cote_}v${cote_}h${-cote_}z`;
/** Triangle tracé à la règle. */
export const triangleNet = (c: P, r: number): string => `M${r1(c[0])} ${r1(c[1] - r)}L${r1(c[0] + r * 0.9)} ${r1(c[1] + r * 0.7)}L${r1(c[0] - r * 0.9)} ${r1(c[1] + r * 0.7)}Z`;
