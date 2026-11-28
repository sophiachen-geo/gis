/**
 * Géodésie partagée par tous les prototypes.
 *
 * Tout ce qui s’affiche comme chiffre dans l’application sort d’ici : aucune
 * valeur « décorative ». Les calculs sont validés contre PROJ 9.8 (voir
 * scripts/check-geodesy.mjs) :
 *   – Mercator transverse : séries de Krüger (précision millimétrique dans un fuseau) ;
 *   – NAD27 → NAD83 : extrait de la grille NTv2 nationale (RNCan), interpolation
 *     bilinéaire, écart < 2 cm par rapport à la grille complète dans la région.
 *
 * NAD83 d’origine et NAD83 (SCRS) sont confondus ici : leur écart au Québec est
 * inférieur au mètre, donc invisible aux échelles de la démonstration.
 */
import ntv2 from "../contenu/donnees/ntv2-extract.json" with { type: "json" };

export interface Ellipsoid {
  id: string;
  nom: string;
  a: number; // demi-grand axe (m)
  invF: number; // inverse de l’aplatissement
}

export const GRS80: Ellipsoid = { id: "GRS80", nom: "GRS 80", a: 6378137, invF: 298.257222101 };
export const CLARKE1866: Ellipsoid = { id: "CLARKE1866", nom: "Clarke 1866", a: 6378206.4, invF: 294.978698214 };

export const demiPetitAxe = (e: Ellipsoid) => e.a * (1 - 1 / e.invF);

export interface LonLat {
  lon: number; // degrés décimaux, est positif
  lat: number; // degrés décimaux, nord positif
}
export interface EN {
  E: number; // abscisse (m)
  N: number; // ordonnée (m)
}

export interface TMParams {
  lon0: number; // méridien central (°)
  k0: number; // facteur d’échelle au méridien central
  E0: number; // faux est (m)
  N0: number; // faux nord (m)
}

const RAD = Math.PI / 180;

function kruger(ell: Ellipsoid) {
  const f = 1 / ell.invF;
  const n = f / (2 - f);
  const n2 = n * n;
  const n3 = n2 * n;
  const n4 = n3 * n;
  return {
    n,
    A: (ell.a / (1 + n)) * (1 + n2 / 4 + n4 / 64),
    alpha: [n / 2 - (2 * n2) / 3 + (5 * n3) / 16, (13 * n2) / 48 - (3 * n3) / 5, (61 * n3) / 240],
    beta: [n / 2 - (2 * n2) / 3 + (37 * n3) / 96, n2 / 48 + n3 / 15, (17 * n3) / 480],
    delta: [2 * n - (2 * n2) / 3 - 2 * n3, (7 * n2) / 3 - (8 * n3) / 5, (56 * n3) / 15],
  };
}

/** Mercator transverse directe : (λ, φ) → (E, N). */
export function tmDirect(p: LonLat, tm: TMParams, ell: Ellipsoid): EN {
  const { n, A, alpha } = kruger(ell);
  const phi = p.lat * RAD;
  const dl = (p.lon - tm.lon0) * RAD;
  const c = (2 * Math.sqrt(n)) / (1 + n);
  const t = Math.sinh(Math.atanh(Math.sin(phi)) - c * Math.atanh(c * Math.sin(phi)));
  const xi = Math.atan2(t, Math.cos(dl));
  const eta = Math.atanh(Math.sin(dl) / Math.sqrt(1 + t * t));
  let E = eta;
  let N = xi;
  for (let j = 1; j <= 3; j++) {
    E += alpha[j - 1] * Math.cos(2 * j * xi) * Math.sinh(2 * j * eta);
    N += alpha[j - 1] * Math.sin(2 * j * xi) * Math.cosh(2 * j * eta);
  }
  return { E: tm.E0 + tm.k0 * A * E, N: tm.N0 + tm.k0 * A * N };
}

/** Mercator transverse inverse : (E, N) → (λ, φ). */
export function tmInverse(p: EN, tm: TMParams, ell: Ellipsoid): LonLat {
  const { A, beta, delta } = kruger(ell);
  const xi = (p.N - tm.N0) / (tm.k0 * A);
  const eta = (p.E - tm.E0) / (tm.k0 * A);
  let xi1 = xi;
  let eta1 = eta;
  for (let j = 1; j <= 3; j++) {
    xi1 -= beta[j - 1] * Math.sin(2 * j * xi) * Math.cosh(2 * j * eta);
    eta1 -= beta[j - 1] * Math.cos(2 * j * xi) * Math.sinh(2 * j * eta);
  }
  const chi = Math.asin(Math.sin(xi1) / Math.cosh(eta1));
  let phi = chi;
  for (let j = 1; j <= 3; j++) phi += delta[j - 1] * Math.sin(2 * j * chi);
  const lam = Math.atan2(Math.sinh(eta1), Math.cos(xi1));
  return { lon: tm.lon0 + lam / RAD, lat: phi / RAD };
}

// ───────────────────────────────────────────── changement de référentiel

interface Shift {
  dlat: number; // secondes d’arc
  dlon: number;
}

function ntv2Shift(p: LonLat): Shift {
  const g = ntv2 as {
    lon0: number;
    lat0: number;
    step: number;
    nx: number;
    ny: number;
    dlatArcsec: number[];
    dlonArcsec: number[];
  };
  const fx = Math.min(Math.max((p.lon - g.lon0) / g.step, 0), g.nx - 1.000001);
  const fy = Math.min(Math.max((p.lat - g.lat0) / g.step, 0), g.ny - 1.000001);
  const i = Math.floor(fx);
  const j = Math.floor(fy);
  const u = fx - i;
  const v = fy - j;
  const at = (arr: number[], ii: number, jj: number) => arr[jj * g.nx + ii];
  const bil = (arr: number[]) =>
    at(arr, i, j) * (1 - u) * (1 - v) + at(arr, i + 1, j) * u * (1 - v) + at(arr, i, j + 1) * (1 - u) * v + at(arr, i + 1, j + 1) * u * v;
  return { dlat: bil(g.dlatArcsec), dlon: bil(g.dlonArcsec) };
}

/** NAD27 → NAD83 (coordonnées géographiques), par la grille NTv2. */
export function nad27VersNad83(p: LonLat): LonLat {
  const s = ntv2Shift(p);
  return { lon: p.lon + s.dlon / 3600, lat: p.lat + s.dlat / 3600 };
}

/** NAD83 → NAD27 (itératif : la grille est indexée en NAD27). */
export function nad83VersNad27(p: LonLat): LonLat {
  let q = { ...p };
  for (let k = 0; k < 4; k++) {
    const s = ntv2Shift(q);
    q = { lon: p.lon - s.dlon / 3600, lat: p.lat - s.dlat / 3600 };
  }
  return q;
}

// ───────────────────────────────────────────── systèmes de référence

export type DatumId = "NAD83" | "NAD27";
export type ScrId = "UTM19_NAD83" | "UTM19_NAD27" | "MTM7_NAD83" | "GEO_NAD83" | "GEO_NAD27";

export interface Scr {
  id: ScrId;
  /** Nom complet, tel qu’on le lirait dans un logiciel de SIG. */
  nom: string;
  /** Nom court pour les étiquettes. */
  court: string;
  epsg: number;
  datum: DatumId;
  datumNom: string;
  ellipsoide: Ellipsoid;
  /** Absent pour un système géographique (latitude, longitude). */
  projection?: TMParams & { nom: string; fuseau: string };
  /** Une phrase qui dit ce qui distingue ce système. */
  note: string;
}

export const SCR: Record<ScrId, Scr> = {
  UTM19_NAD83: {
    id: "UTM19_NAD83",
    nom: "NAD83 (SCRS) / UTM fuseau 19N",
    court: "UTM 19N · NAD83",
    epsg: 2960,
    datum: "NAD83",
    datumNom: "NAD83 (SCRS)",
    ellipsoide: GRS80,
    projection: { nom: "Mercator transverse universelle", fuseau: "19N", lon0: -69, k0: 0.9996, E0: 500000, N0: 0 },
    note: "Référentiel géocentrique actuel du Canada ; ellipsoïde GRS 80 centré sur le centre de masse de la Terre.",
  },
  UTM19_NAD27: {
    id: "UTM19_NAD27",
    nom: "NAD27 / UTM fuseau 19N",
    court: "UTM 19N · NAD27",
    epsg: 26719,
    datum: "NAD27",
    datumNom: "NAD27",
    ellipsoide: CLARKE1866,
    projection: { nom: "Mercator transverse universelle", fuseau: "19N", lon0: -69, k0: 0.9996, E0: 500000, N0: 0 },
    note: "Référentiel de 1927 ; ellipsoïde de Clarke 1866 ajusté à l’Amérique du Nord depuis Meades Ranch (Kansas). Encore présent sur les cartes et levés anciens.",
  },
  MTM7_NAD83: {
    id: "MTM7_NAD83",
    nom: "NAD83 (SCRS) / MTM fuseau 7",
    court: "MTM 7 · NAD83",
    epsg: 2949,
    datum: "NAD83",
    datumNom: "NAD83 (SCRS)",
    ellipsoide: GRS80,
    projection: { nom: "Mercator transverse modifiée (SCOPQ)", fuseau: "7", lon0: -70.5, k0: 0.9999, E0: 304800, N0: 0 },
    note: "Système de coordonnées planes du Québec : fuseaux de 3°, méridien central 70° 30′ O, faux est de 304 800 m.",
  },
  GEO_NAD83: {
    id: "GEO_NAD83",
    nom: "NAD83 (SCRS), géographique",
    court: "Lat/long · NAD83",
    epsg: 4617,
    datum: "NAD83",
    datumNom: "NAD83 (SCRS)",
    ellipsoide: GRS80,
    note: "Latitude et longitude sur l’ellipsoïde GRS 80.",
  },
  GEO_NAD27: {
    id: "GEO_NAD27",
    nom: "NAD27, géographique",
    court: "Lat/long · NAD27",
    epsg: 4267,
    datum: "NAD27",
    datumNom: "NAD27",
    ellipsoide: CLARKE1866,
    note: "Latitude et longitude sur l’ellipsoïde de Clarke 1866.",
  },
};

/**
 * Interprète une paire de coordonnées planes dans un système donné et renvoie
 * la position physique correspondante (exprimée en NAD83 géographique, qui
 * sert de repère commun au fond de carte).
 */
export function lire(coord: EN, scr: ScrId): LonLat {
  const s = SCR[scr];
  if (!s.projection) throw new Error(`${scr} n’est pas un système projeté`);
  const geo = tmInverse(coord, s.projection, s.ellipsoide);
  return s.datum === "NAD27" ? nad27VersNad83(geo) : geo;
}

/** Exprime une position physique (NAD83 géographique) dans un système projeté. */
export function exprimer(pos: LonLat, scr: ScrId): EN {
  const s = SCR[scr];
  if (!s.projection) throw new Error(`${scr} n’est pas un système projeté`);
  const geo = s.datum === "NAD27" ? nad83VersNad27(pos) : pos;
  return tmDirect(geo, s.projection, s.ellipsoide);
}

/** Interprète une paire latitude/longitude dans un référentiel donné → NAD83. */
export function lireGeo(p: LonLat, datum: DatumId): LonLat {
  return datum === "NAD27" ? nad27VersNad83(p) : p;
}

// Le plan de dessin commun à toutes les cartes : UTM 19N NAD83, en mètres.
export const versPlan = (p: LonLat): EN => tmDirect(p, SCR.UTM19_NAD83.projection!, GRS80);
export const depuisPlan = (p: EN): LonLat => tmInverse(p, SCR.UTM19_NAD83.projection!, GRS80);

/** Distance géodésique (Vincenty, ellipsoïde GRS 80), en mètres. */
export function distance(p1: LonLat, p2: LonLat): number {
  const a = GRS80.a;
  const f = 1 / GRS80.invF;
  const b = a * (1 - f);
  const L = (p2.lon - p1.lon) * RAD;
  const U1 = Math.atan((1 - f) * Math.tan(p1.lat * RAD));
  const U2 = Math.atan((1 - f) * Math.tan(p2.lat * RAD));
  const sU1 = Math.sin(U1), cU1 = Math.cos(U1), sU2 = Math.sin(U2), cU2 = Math.cos(U2);
  let lam = L;
  let sS = 0, cS = 1, sig = 0, cSqA = 1, c2SM = 0;
  for (let i = 0; i < 50; i++) {
    const sL = Math.sin(lam), cL = Math.cos(lam);
    sS = Math.hypot(cU2 * sL, cU1 * sU2 - sU1 * cU2 * cL);
    if (sS === 0) return 0;
    cS = sU1 * sU2 + cU1 * cU2 * cL;
    sig = Math.atan2(sS, cS);
    const sA = (cU1 * cU2 * sL) / sS;
    cSqA = 1 - sA * sA;
    c2SM = cSqA === 0 ? 0 : cS - (2 * sU1 * sU2) / cSqA;
    const C = (f / 16) * cSqA * (4 + f * (4 - 3 * cSqA));
    const prev = lam;
    lam = L + (1 - C) * f * sA * (sig + C * sS * (c2SM + C * cS * (-1 + 2 * c2SM * c2SM)));
    if (Math.abs(lam - prev) < 1e-12) break;
  }
  const uSq = (cSqA * (a * a - b * b)) / (b * b);
  const A = 1 + (uSq / 16384) * (4096 + uSq * (-768 + uSq * (320 - 175 * uSq)));
  const B = (uSq / 1024) * (256 + uSq * (-128 + uSq * (74 - 47 * uSq)));
  const dS = B * sS * (c2SM + (B / 4) * (cS * (-1 + 2 * c2SM * c2SM) - (B / 6) * c2SM * (-3 + 4 * sS * sS) * (-3 + 4 * c2SM * c2SM)));
  return b * A * (sig - dS);
}

/** Azimut géographique (0° = nord, sens horaire) de p1 vers p2, approximation locale. */
export function azimut(p1: LonLat, p2: LonLat): number {
  const dE = (p2.lon - p1.lon) * Math.cos(((p1.lat + p2.lat) / 2) * RAD);
  const dN = p2.lat - p1.lat;
  return (Math.atan2(dE, dN) / RAD + 360) % 360;
}

const ROSE = ["nord", "nord-nord-est", "nord-est", "est-nord-est", "est", "est-sud-est", "sud-est", "sud-sud-est", "sud", "sud-sud-ouest", "sud-ouest", "ouest-sud-ouest", "ouest", "ouest-nord-ouest", "nord-ouest", "nord-nord-ouest"];
export const pointCardinal = (az: number) => ROSE[Math.round(az / 22.5) % 16];
