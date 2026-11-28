/**
 * Géométrie plane dans un repère cartésien local (mètres, x vers l’est, y vers le nord).
 * Fonctions pures, sans dépendance : elles calculent tous les résultats affichés par les
 * figures (distances, zones tampons, intersections, relations spatiales). Testées dans
 * tests/geometrie.test.ts.
 *
 * Convention : un contact sur une limite compte comme une intersection (comparaisons
 * inclusives, avec une tolérance EPS pour les erreurs d’arrondi en virgule flottante).
 */

export const EPS = 1e-9;

export interface Point {
  x: number;
  y: number;
}
/** Rectangle aligné sur les axes. */
export interface Rect {
  xmin: number;
  xmax: number;
  ymin: number;
  ymax: number;
}
/** Polygone simple : liste de sommets, sans répéter le premier. */
export type Polygone = Point[];

export const pt = (x: number, y: number): Point => ({ x, y });
export const distance = (a: Point, b: Point): number => Math.hypot(b.x - a.x, b.y - a.y);

// ───────────────────────────────────────────── rectangles

export const largeurRect = (r: Rect) => r.xmax - r.xmin;
export const hauteurRect = (r: Rect) => r.ymax - r.ymin;
export const aireRect = (r: Rect) => largeurRect(r) * hauteurRect(r);
export const centreRect = (r: Rect): Point => ({ x: (r.xmin + r.xmax) / 2, y: (r.ymin + r.ymax) / 2 });
export const sommetsRect = (r: Rect): Polygone => [pt(r.xmin, r.ymin), pt(r.xmax, r.ymin), pt(r.xmax, r.ymax), pt(r.xmin, r.ymax)];

/** Le point contient-il le rectangle (limite comprise) ? */
export const dansRect = (p: Point, r: Rect): boolean => p.x >= r.xmin - EPS && p.x <= r.xmax + EPS && p.y >= r.ymin - EPS && p.y <= r.ymax + EPS;

/** Point du rectangle (contour ou intérieur) le plus proche de p. Si p est à l’intérieur : p lui-même. */
export function pointLePlusProcheRect(p: Point, r: Rect): Point {
  return { x: Math.min(Math.max(p.x, r.xmin), r.xmax), y: Math.min(Math.max(p.y, r.ymin), r.ymax) };
}

/** Distance minimale d’un point à l’emprise d’un rectangle ; 0 si le point est dedans ou sur la limite. */
export function distancePointRect(p: Point, r: Rect): number {
  return distance(p, pointLePlusProcheRect(p, r));
}

/** Distance minimale entre deux rectangles (0 s’ils se touchent ou se chevauchent). */
export function distanceRects(a: Rect, b: Rect): number {
  const dx = Math.max(0, a.xmin - b.xmax, b.xmin - a.xmax);
  const dy = Math.max(0, a.ymin - b.ymax, b.ymin - a.ymax);
  return Math.hypot(dx, dy);
}

/** Les deux rectangles se recouvrent-ils ou se touchent-ils ? */
export const rectsSeTouchent = (a: Rect, b: Rect): boolean => distanceRects(a, b) <= EPS;

/**
 * Adjacence (contiguïté) : les rectangles partagent une portion de limite de longueur non nulle,
 * sans chevauchement d’intérieurs. Un simple contact par un coin n’est pas une adjacence.
 */
export function rectsAdjacents(a: Rect, b: Rect): boolean {
  const chevX = Math.min(a.xmax, b.xmax) - Math.max(a.xmin, b.xmin);
  const chevY = Math.min(a.ymax, b.ymax) - Math.max(a.ymin, b.ymin);
  const bordVertical = (Math.abs(a.xmax - b.xmin) <= EPS || Math.abs(b.xmax - a.xmin) <= EPS) && chevY > EPS;
  const bordHorizontal = (Math.abs(a.ymax - b.ymin) <= EPS || Math.abs(b.ymax - a.ymin) <= EPS) && chevX > EPS;
  const interieursDisjoints = chevX <= EPS || chevY <= EPS;
  return interieursDisjoints && (bordVertical || bordHorizontal);
}

// ───────────────────────────────────────────── cercles et zones tampons

/**
 * Un disque (centre, rayon) intersecte-t-il le rectangle ? Contact compris.
 * C’est exactement : distance minimale du centre au rectangle ≤ rayon.
 */
export const disqueIntersecteRect = (c: Point, rayon: number, r: Rect): boolean => distancePointRect(c, r) <= rayon + EPS;

/** Polygone qui approche un cercle (pour le dessin d’une zone tampon autour d’un point). */
export function polygoneCercle(c: Point, rayon: number, n = 72): Polygone {
  const out: Polygone = [];
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n;
    out.push(pt(c.x + rayon * Math.cos(a), c.y + rayon * Math.sin(a)));
  }
  return out;
}

/** Zone tampon d’un rectangle (Minkowski avec un disque) : rectangle aux coins arrondis, en polygone. */
export function tamponRect(r: Rect, rayon: number, nCoin = 18): Polygone {
  const coins: [Point, number][] = [
    [pt(r.xmax, r.ymin), -Math.PI / 2],
    [pt(r.xmax, r.ymax), 0],
    [pt(r.xmin, r.ymax), Math.PI / 2],
    [pt(r.xmin, r.ymin), Math.PI],
  ];
  const out: Polygone = [];
  for (const [c, a0] of coins) for (let i = 0; i <= nCoin; i++) {
    const a = a0 + (i / nCoin) * (Math.PI / 2);
    out.push(pt(c.x + rayon * Math.cos(a), c.y + rayon * Math.sin(a)));
  }
  return out;
}

// ───────────────────────────────────────────── segments, polylignes, polygones

/** Point du segment [a, b] le plus proche de p. */
export function pointLePlusProcheSegment(p: Point, a: Point, b: Point): Point {
  const dx = b.x - a.x, dy = b.y - a.y;
  const l2 = dx * dx + dy * dy;
  const t = l2 === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / l2));
  return pt(a.x + t * dx, a.y + t * dy);
}
export const distancePointSegment = (p: Point, a: Point, b: Point) => distance(p, pointLePlusProcheSegment(p, a, b));

/** Distance d’un point à une polyligne, et point le plus proche. */
export function distancePointPolyligne(p: Point, l: Point[]): { distance: number; point: Point } {
  let best = { distance: Infinity, point: l[0] };
  for (let i = 0; i < l.length - 1; i++) {
    const q = pointLePlusProcheSegment(p, l[i], l[i + 1]);
    const d = distance(p, q);
    if (d < best.distance) best = { distance: d, point: q };
  }
  return best;
}
export function longueurPolyligne(l: Point[]): number {
  let s = 0;
  for (let i = 0; i < l.length - 1; i++) s += distance(l[i], l[i + 1]);
  return s;
}

/** Position le long d’une polyligne à une distance donnée depuis son début (référencement linéaire). */
export function pointLeLong(l: Point[], abscisse: number): Point {
  let reste = Math.max(0, abscisse);
  for (let i = 0; i < l.length - 1; i++) {
    const d = distance(l[i], l[i + 1]);
    if (reste <= d) return pt(l[i].x + ((l[i + 1].x - l[i].x) * reste) / d, l[i].y + ((l[i + 1].y - l[i].y) * reste) / d);
    reste -= d;
  }
  return l[l.length - 1];
}
/** Abscisse curviligne du point de la polyligne le plus proche de p, et décalage latéral signé (+ à gauche). */
export function abscisseCurviligne(l: Point[], p: Point): { abscisse: number; decalage: number } {
  let best = { d: Infinity, abscisse: 0, decalage: 0 };
  let cumul = 0;
  for (let i = 0; i < l.length - 1; i++) {
    const a = l[i], b = l[i + 1];
    const q = pointLePlusProcheSegment(p, a, b);
    const d = distance(p, q);
    if (d < best.d) {
      const cote = (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x);
      best = { d, abscisse: cumul + distance(a, q), decalage: Math.sign(cote) * d };
    }
    cumul += distance(a, b);
  }
  return { abscisse: best.abscisse, decalage: best.decalage };
}

/** Le point est-il dans le polygone (règle pair-impair) ? */
export function dansPolygone(p: Point, poly: Polygone): boolean {
  let c = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++)
    if (poly[i].y > p.y !== poly[j].y > p.y && p.x < ((poly[j].x - poly[i].x) * (p.y - poly[i].y)) / (poly[j].y - poly[i].y) + poly[i].x) c = !c;
  return c;
}
/** Aire d’un polygone simple (formule du lacet), en m². */
export function airePolygone(poly: Polygone): number {
  let s = 0;
  for (let i = 0; i < poly.length; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    s += a.x * b.y - b.x * a.y;
  }
  return Math.abs(s) / 2;
}
export function centroide(points: Point[]): Point {
  const n = points.length || 1;
  return pt(points.reduce((s, p) => s + p.x, 0) / n, points.reduce((s, p) => s + p.y, 0) / n);
}

/** Les segments [a, b] et [c, d] se coupent-ils (contact compris) ? */
export function segmentsSeCoupent(a: Point, b: Point, c: Point, d: Point): boolean {
  const o = (p: Point, q: Point, r: Point) => {
    const v = (q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x);
    return Math.abs(v) <= EPS ? 0 : Math.sign(v);
  };
  const sur = (p: Point, q: Point, r: Point) => Math.min(p.x, r.x) - EPS <= q.x && q.x <= Math.max(p.x, r.x) + EPS && Math.min(p.y, r.y) - EPS <= q.y && q.y <= Math.max(p.y, r.y) + EPS;
  const o1 = o(a, b, c), o2 = o(a, b, d), o3 = o(c, d, a), o4 = o(c, d, b);
  if (o1 !== o2 && o3 !== o4) return true;
  return (o1 === 0 && sur(a, c, b)) || (o2 === 0 && sur(a, d, b)) || (o3 === 0 && sur(c, a, d)) || (o4 === 0 && sur(c, b, d));
}
/** Une polyligne traverse-t-elle (ou touche-t-elle) un rectangle ? */
export function polyligneIntersecteRect(l: Point[], r: Rect): boolean {
  if (l.some((p) => dansRect(p, r))) return true;
  const s = sommetsRect(r);
  for (let i = 0; i < l.length - 1; i++) for (let j = 0; j < 4; j++) if (segmentsSeCoupent(l[i], l[i + 1], s[j], s[(j + 1) % 4])) return true;
  return false;
}

// ───────────────────────────────────────────── direction

/** Azimut de a vers b, en degrés depuis le nord (y), dans le sens horaire : 0 = nord, 90 = est. */
export function azimut(a: Point, b: Point): number {
  return ((Math.atan2(b.x - a.x, b.y - a.y) * 180) / Math.PI + 360) % 360;
}
const HUIT = ["nord", "nord-est", "est", "sud-est", "sud", "sud-ouest", "ouest", "nord-ouest"];
/** Direction en huit secteurs. */
export const directionCardinale = (az: number): string => HUIT[Math.round(az / 45) % 8];

// ───────────────────────────────────────────── repères

/**
 * Changement de repère par translation (axes de même orientation et de même unité) :
 * les coordonnées d’une position physique P dans un repère d’origine O sont P − O.
 * Les origines sont exprimées dans un repère commun (le « monde » de la figure).
 */
export const coordonneesDans = (position: Point, origine: Point): Point => pt(position.x - origine.x, position.y - origine.y);
/** Position physique désignée par des coordonnées lues dans un repère d’origine O : O + c. */
export const positionDepuis = (coordonnees: Point, origine: Point): Point => pt(origine.x + coordonnees.x, origine.y + coordonnees.y);

// ───────────────────────────────────────────── réseau (connectivité)

/** Composantes connexes d’un graphe non orienté (sommets 0..n−1, arêtes [i, j]). */
export function composantesConnexes(n: number, aretes: [number, number][]): number[][] {
  const parent = Array.from({ length: n }, (_, i) => i);
  const racine = (i: number): number => (parent[i] === i ? i : (parent[i] = racine(parent[i])));
  for (const [a, b] of aretes) parent[racine(a)] = racine(b);
  const groupes = new Map<number, number[]>();
  for (let i = 0; i < n; i++) {
    const r = racine(i);
    if (!groupes.has(r)) groupes.set(r, []);
    groupes.get(r)!.push(i);
  }
  return [...groupes.values()];
}
/** Plus court chemin (Dijkstra) entre deux sommets ; null si non connectés. */
export function plusCourtChemin(n: number, aretes: [number, number, number][], depart: number, arrivee: number): { longueur: number; sommets: number[] } | null {
  const dist = new Array(n).fill(Infinity);
  const prec = new Array(n).fill(-1);
  const vu = new Array(n).fill(false);
  dist[depart] = 0;
  for (let k = 0; k < n; k++) {
    let u = -1;
    for (let i = 0; i < n; i++) if (!vu[i] && (u === -1 || dist[i] < dist[u])) u = i;
    if (u === -1 || dist[u] === Infinity) break;
    vu[u] = true;
    for (const [a, b, w] of aretes) {
      const v = a === u ? b : b === u ? a : -1;
      if (v >= 0 && dist[u] + w < dist[v]) {
        dist[v] = dist[u] + w;
        prec[v] = u;
      }
    }
  }
  if (dist[arrivee] === Infinity) return null;
  const sommets = [];
  for (let v = arrivee; v !== -1; v = prec[v]) sommets.unshift(v);
  return { longueur: dist[arrivee], sommets };
}

// ───────────────────────────────────────────── distribution

/** Distance moyenne au plus proche voisin (indicateur simple de dispersion d’un semis de points). */
export function distanceMoyennePlusProcheVoisin(points: Point[]): number {
  if (points.length < 2) return NaN;
  let s = 0;
  for (let i = 0; i < points.length; i++) {
    let d = Infinity;
    for (let j = 0; j < points.length; j++) if (i !== j) d = Math.min(d, distance(points[i], points[j]));
    s += d;
  }
  return s / points.length;
}
