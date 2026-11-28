/**
 * Calculs des chapitres 4 et 5 (fonctions pures, testées dans tests/ch05.test.ts).
 *
 * Le repère local du site est rattaché à MTM fuseau 7 (NAD83 (SCRS)) par une translation : ses
 * axes sont parallèles au quadrillage MTM. Les fonctions reçoivent l’origine MTM du repère en
 * paramètre (contenu/site.ts la fournit) pour rester indépendantes du contenu.
 *
 * Imports avec extension .ts : le module est importé tel quel par node --test.
 */
import { type Point, type Polygone, pt, distance, pointLeLong, longueurPolyligne } from "../../../../geometrie/plan.ts";
import { tmInverse, tmDirect, SCR, GRS80, distance as distanceGeodesique, type LonLat, type EN } from "../../../../core/geodesy.ts";

const MTM7 = SCR.MTM7_NAD83.projection!;
const UTM19 = SCR.UTM19_NAD83.projection!;

// ───────────────────────────────────────────── changements de système

/** Repère local → MTM 7 (translation). */
export const localVersMTM7 = (p: Point, origine: EN): EN => ({ E: origine.E + p.x, N: origine.N + p.y });
/** MTM 7 → repère local. */
export const mtm7VersLocal = (en: EN, origine: EN): Point => pt(en.E - origine.E, en.N - origine.N);
/** Repère local → géographique NAD83 (SCRS). */
export const localVersGeo = (p: Point, origine: EN): LonLat => tmInverse(localVersMTM7(p, origine), MTM7, GRS80);
/** Géographique NAD83 (SCRS) → repère local. */
export const geoVersLocal = (g: LonLat, origine: EN): Point => mtm7VersLocal(tmDirect(g, MTM7, GRS80), origine);
/** Repère local → UTM 19N. */
export const localVersUTM = (p: Point, origine: EN): EN => tmDirect(localVersGeo(p, origine), UTM19, GRS80);
/** UTM 19N → repère local. */
export const utmVersLocal = (en: EN, origine: EN): Point => geoVersLocal(tmInverse(en, UTM19, GRS80), origine);

// ───────────────────────────────────────────── degrés

/** Arrondi d’une valeur en degrés décimaux à n décimales. */
export const arrondi = (v: number, n: number) => Math.round(v * 10 ** n) / 10 ** n;

/** Degrés décimaux → degrés, minutes, secondes (secondes arrondies à `dec` décimales). */
export function versDMS(v: number, dec = 2): { d: number; m: number; s: number } {
  const a = Math.abs(v);
  let d = Math.floor(a);
  let m = Math.floor((a - d) * 60);
  let s = arrondi((a - d - m / 60) * 3600, dec);
  if (s >= 60) { s -= 60; m += 1; }
  if (m >= 60) { m -= 60; d += 1; }
  return { d, m, s };
}

/**
 * Cellule des positions compatibles avec une latitude et une longitude arrondies à n décimales :
 * la vraie valeur est à ± ½ × 10⁻ⁿ degré de la valeur écrite. Renvoie la valeur écrite, les
 * quatre coins (repère local) et les dimensions de la cellule au sol (m, distances géodésiques).
 */
export function celluleArrondi(g: LonLat, n: number, origine: EN): { ecrit: LonLat; coins: Polygone; nordSud: number; estOuest: number; ecrit_local: Point } {
  const ecrit = { lon: arrondi(g.lon, n), lat: arrondi(g.lat, n) };
  const h = 0.5 * 10 ** -n;
  const sud = ecrit.lat - h, nord = ecrit.lat + h, ouest = ecrit.lon - h, est = ecrit.lon + h;
  const coins = [
    { lon: ouest, lat: sud },
    { lon: est, lat: sud },
    { lon: est, lat: nord },
    { lon: ouest, lat: nord },
  ].map((c) => geoVersLocal(c, origine));
  return {
    ecrit,
    coins,
    nordSud: distanceGeodesique({ lon: ecrit.lon, lat: sud }, { lon: ecrit.lon, lat: nord }),
    estOuest: distanceGeodesique({ lon: ouest, lat: ecrit.lat }, { lon: est, lat: ecrit.lat }),
    ecrit_local: geoVersLocal(ecrit, origine),
  };
}

/**
 * Azimut (degrés, depuis le nord du quadrillage, sens horaire) du méridien qui passe par p :
 * c’est la convergence des méridiens dans la projection MTM 7, au point p.
 */
export function azimutMeridien(p: Point, origine: EN): number {
  const g = localVersGeo(p, origine);
  const a = geoVersLocal({ lon: g.lon, lat: g.lat - 0.001 }, origine);
  const b = geoVersLocal({ lon: g.lon, lat: g.lat + 0.001 }, origine);
  return (Math.atan2(b.x - a.x, b.y - a.y) * 180) / Math.PI;
}

/** Méridien et parallèle qui passent par une position géographique, en repère local (segments de ± `demi` degré). */
export function graticuleLocale(g: LonLat, demi: number, origine: EN): { meridien: Point[]; parallele: Point[] } {
  const n = 8;
  const meridien: Point[] = [], parallele: Point[] = [];
  for (let i = 0; i <= n; i++) {
    const t = -demi + (2 * demi * i) / n;
    meridien.push(geoVersLocal({ lon: g.lon, lat: g.lat + t }, origine));
    parallele.push(geoVersLocal({ lon: g.lon + t / Math.cos((g.lat * Math.PI) / 180), lat: g.lat }, origine));
  }
  return { meridien, parallele };
}

/**
 * Lignes du quadrillage UTM 19N (pas `pas` mètres) qui traversent un rectangle du repère local,
 * dessinées en repère local : les lignes UTM ne sont pas parallèles aux axes du site (MTM 7).
 */
export function quadrillageUTM(emprise: { xmin: number; xmax: number; ymin: number; ymax: number }, pas: number, origine: EN): { E: { valeur: number; ligne: Point[] }[]; N: { valeur: number; ligne: Point[] }[] } {
  const coins = [pt(emprise.xmin, emprise.ymin), pt(emprise.xmax, emprise.ymin), pt(emprise.xmax, emprise.ymax), pt(emprise.xmin, emprise.ymax)].map((p) => localVersUTM(p, origine));
  const Emin = Math.min(...coins.map((c) => c.E)), Emax = Math.max(...coins.map((c) => c.E));
  const Nmin = Math.min(...coins.map((c) => c.N)), Nmax = Math.max(...coins.map((c) => c.N));
  const marge = pas;
  const E: { valeur: number; ligne: Point[] }[] = [], N: { valeur: number; ligne: Point[] }[] = [];
  for (let v = Math.ceil(Emin / pas) * pas; v <= Emax; v += pas) E.push({ valeur: v, ligne: [utmVersLocal({ E: v, N: Nmin - marge }, origine), utmVersLocal({ E: v, N: Nmax + marge }, origine)] });
  for (let v = Math.ceil(Nmin / pas) * pas; v <= Nmax; v += pas) N.push({ valeur: v, ligne: [utmVersLocal({ E: Emin - marge, N: v }, origine), utmVersLocal({ E: Emax + marge, N: v }, origine)] });
  return { E, N };
}

// ───────────────────────────────────────────── référencement linéaire

/**
 * Position désignée par une mesure le long d’une polyligne et un décalage latéral
 * (positif à gauche dans le sens de la mesure, négatif à droite).
 */
export function pointDepuisMesure(ligne: Point[], abscisse: number, decalage: number): { pied: Point; position: Point } {
  const pied = pointLeLong(ligne, abscisse);
  // direction du tronçon qui porte la mesure
  let reste = Math.max(0, Math.min(abscisse, longueurPolyligne(ligne)));
  let ux = 1, uy = 0;
  for (let i = 0; i < ligne.length - 1; i++) {
    const d = distance(ligne[i], ligne[i + 1]);
    if (reste <= d || i === ligne.length - 2) {
      ux = (ligne[i + 1].x - ligne[i].x) / d;
      uy = (ligne[i + 1].y - ligne[i].y) / d;
      break;
    }
    reste -= d;
  }
  // normale à gauche : rotation de +90°
  return { pied, position: pt(pied.x - uy * decalage, pied.y + ux * decalage) };
}

// ───────────────────────────────────────────── carroyage

/** Lettres de colonne : A…Z, puis AA, AB… */
export function lettresColonne(i: number): string {
  let s = "";
  let n = i;
  do {
    s = String.fromCharCode(65 + (n % 26)) + s;
    n = Math.floor(n / 26) - 1;
  } while (n >= 0);
  return s;
}
/**
 * Identifiant de maille d’un carroyage d’origine (0 ; 0) et de pas `taille` : lettre de colonne
 * (d’ouest en est) + numéro de rangée (du sud au nord). Intervalles semi-ouverts [a ; a + taille[ :
 * un point situé exactement sur une limite appartient à la maille de l’est ou du nord.
 */
export function identifiantMailleTaille(p: Point, taille: number): { id: string; col: number; rang: number; xmin: number; ymin: number } {
  const col = Math.floor(p.x / taille + 1e-9), rang = Math.floor(p.y / taille + 1e-9);
  return { id: `${lettresColonne(col)}${rang + 1}`, col, rang, xmin: col * taille, ymin: rang * taille };
}

// ───────────────────────────────────────────── géocodage par interpolation

/**
 * Géocodage par interpolation le long d’un tronçon de rue : le numéro est placé
 * proportionnellement entre les numéros extrêmes du tronçon (méthode courante, approximative).
 */
export function interpolerAdresse(debut: Point, fin: Point, numDebut: number, numFin: number, numero: number): Point {
  const t = (numero - numDebut) / (numFin - numDebut);
  return pt(debut.x + (fin.x - debut.x) * t, debut.y + (fin.y - debut.y) * t);
}

/** Aire d’un rectangle de repère local (m²) — utilitaire de lecture. */
export const aire = (l: number, h: number) => l * h;
