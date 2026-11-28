/**
 * Chapitre 6 — génération des extraits de fichiers (CSV, GeoJSON, GeoPackage, GeoTIFF, LAS, GPX)
 * à partir des MÊMES données (l’érable A et le site) : les nombres concordent d’un format à
 * l’autre parce qu’ils sortent des mêmes calculs. Chaque morceau de texte porte une clé `cle`
 * que la figure relie à son explication (fournie par le contenu).
 * Fonctions pures, testées dans tests/ch06.test.ts.
 */
import { type Point, type Rect, pt, distance } from "../../../../geometrie/plan.ts";
import { SCR, type EN } from "../../../../core/geodesy.ts";
import { versMTM7, versGeographique, geoVersMTM7, ecartPlan, grilleMHC, celluleDe, centreCellule, nuageLidar, type Scene, type Grille, type RetourLidar } from "./modele.ts";

export interface Jeton {
  t: string;
  cle?: string;
  /** Valeur calculée par le lecteur (et non stockée) : encre de l’information. */
  derive?: boolean;
}
export type LigneJetons = Jeton[];
export type BlocFichier =
  | { type: "texte"; titre?: string; lignes: LigneJetons[] }
  | { type: "table"; titre: string; cle?: string; entetes: Jeton[]; lignes: LigneJetons[]; num?: boolean[] }
  | { type: "octets"; titre: string; groupes: { octets: string[]; cle: string }[] }
  | { type: "grille"; titre: string; cle: string; grille: Grille; marque: { col: number; rang: number } };

export interface ArbreFichier {
  id: string;
  essence: string;
  nomLatin: string;
  hauteur: number;
  dhp: number;
  date: string;
  position: Point;
}
export interface Contexte {
  origine: EN;
  epsg: number;
  arbres: ArbreFichier[];
  /** Emprises des autres couches (repère local), pour gpkg_contents. */
  batiment: Rect;
  allee: Point[];
  adresse: string;
  lot: string;
  /** Emprise désignée par l’adresse et le lot (le terrain). */
  terrain: Rect;
  altitudeSol: number;
  /** Heure (UTC) du point GPX, fictive. */
  heureGPX: string;
  createurGPX: string;
  scene: Scene;
  /** Extrait GeoTIFF : coin nord-ouest (repère local), taille des pixels et dimensions. */
  geotiff: { x0: number; y0: number; taille: number; nx: number; ny: number };
  /** Densité du nuage dont on extrait les enregistrements LAS (impulsions/m²). */
  densiteLAS: number;
}
/** Ce que le fichier permet de dire de la position de l’érable A, ramené en MTM 7. */
export interface Lecture {
  cle: string;
  stocke: string;
  /** Position recalculée en MTM 7 ; null si le fichier ne contient pas de coordonnées. */
  E: number | null;
  N: number | null;
  ecart: number | null;
  /** Aire désignée quand le référencement est indirect (m²). */
  aireDesignee?: number;
  /** Distance au point du lot le plus éloigné de l’arbre (m). */
  incertitude?: number;
}
export interface Fichier {
  id: "csv" | "csv-adresse" | "geojson" | "gpkg" | "geotiff" | "las" | "gpx";
  nomFichier: string;
  blocs: BlocFichier[];
  lecture: Lecture;
}

const f2 = (v: number) => v.toFixed(2);
const f6 = (v: number) => v.toFixed(6);
const J = (t: string, cle?: string, derive?: boolean): Jeton => ({ t, cle, derive });

// ───────────────────────────────────────────── octets

const hex = (b: number) => b.toString(16).toUpperCase().padStart(2, "0");
export function octetsDouble(v: number): string[] {
  const d = new DataView(new ArrayBuffer(8));
  d.setFloat64(0, v, true);
  return Array.from({ length: 8 }, (_, i) => hex(d.getUint8(i)));
}
export function octetsInt32(v: number): string[] {
  const d = new DataView(new ArrayBuffer(4));
  d.setInt32(0, v, true);
  return Array.from({ length: 4 }, (_, i) => hex(d.getUint8(i)));
}
export const lireDouble = (o: string[]) => {
  const d = new DataView(new ArrayBuffer(8));
  o.forEach((h, i) => d.setUint8(i, parseInt(h, 16)));
  return d.getFloat64(0, true);
};
export const lireInt32 = (o: string[]) => {
  const d = new DataView(new ArrayBuffer(4));
  o.forEach((h, i) => d.setUint8(i, parseInt(h, 16)));
  return d.getInt32(0, true);
};
/**
 * Géométrie GeoPackage d’un point : en-tête « GP », version 0, drapeaux 0x01 (petit-boutiste,
 * sans enveloppe), srs_id sur 4 octets, puis le point en WKB (ordre 01, type 1, X, Y).
 */
export function blobPointGPKG(srsId: number, x: number, y: number): { octets: string[]; cle: string }[] {
  return [
    { octets: ["47", "50"], cle: "gpkg-magie" },
    { octets: ["00", "01"], cle: "gpkg-drapeaux" },
    { octets: octetsInt32(srsId), cle: "gpkg-srs-id" },
    { octets: ["01", ...octetsInt32(1)], cle: "gpkg-wkb-type" },
    { octets: octetsDouble(x), cle: "gpkg-x" },
    { octets: octetsDouble(y), cle: "gpkg-y" },
  ];
}

/** Jour de l’année (1 à 366) d’une date AAAA-MM-JJ. */
export function jourDeLAnnee(date: string): number {
  const a = +date.slice(0, 4);
  return Math.round((Date.UTC(a, +date.slice(5, 7) - 1, +date.slice(8, 10)) - Date.UTC(a, 0, 1)) / 86400000) + 1;
}

// ───────────────────────────────────────────── les fichiers

const arbreA = (c: Contexte) => c.arbres[0];
const reference = (c: Contexte) => versMTM7(c.origine, arbreA(c).position);
const lectureEN = (cle: string, stocke: string, e: EN, c: Contexte): Lecture => ({ cle, stocke, E: e.E, N: e.N, ecart: ecartPlan(e, reference(c)) });

export function fichierCSV(c: Contexte): Fichier {
  const sep = J(",", "csv-sep");
  const entete = [J("id", "csv-id"), sep, J("essence", "csv-attr"), sep, J("nom_latin", "csv-attr"), sep, J("hauteur_m", "csv-attr"), sep, J("dhp_m", "csv-attr"), sep, J("date_mesure", "csv-date"), sep, J("x", "csv-xy"), sep, J("y", "csv-xy")];
  const lignes = c.arbres.map((a) => {
    const e = versMTM7(c.origine, a.position);
    return [J(a.id, "csv-id"), sep, J(a.essence, "csv-attr"), sep, J(a.nomLatin, "csv-attr"), sep, J(String(a.hauteur), "csv-attr"), sep, J(String(a.dhp), "csv-attr"), sep, J(a.date, "csv-date"), sep, J(f2(e.E), "csv-xy"), sep, J(f2(e.N), "csv-xy")];
  });
  const premiere = lignes[0];
  const x = Number(premiere[premiere.length - 3].t), y = Number(premiere[premiere.length - 1].t);
  return { id: "csv", nomFichier: "arbres.csv", blocs: [{ type: "texte", lignes: [entete, ...lignes] }], lecture: lectureEN("csv-xy", `${premiere[premiere.length - 3].t}, ${premiere[premiere.length - 1].t}`, { E: x, N: y }, c) };
}

export function fichierCSVAdresse(c: Contexte): Fichier {
  const sep = J(",", "csv-sep");
  const entete = [J("id", "csv-id"), sep, J("essence", "csv-attr"), sep, J("hauteur_m", "csv-attr"), sep, J("date_mesure", "csv-date"), sep, J("adresse", "csv-adresse"), sep, J("lot", "csv-lot")];
  const lignes = c.arbres.map((a) => [J(a.id, "csv-id"), sep, J(a.essence, "csv-attr"), sep, J(String(a.hauteur), "csv-attr"), sep, J(a.date, "csv-date"), sep, J(`"${c.adresse}"`, "csv-adresse"), sep, J(c.lot, "csv-lot")]);
  const t = c.terrain;
  const p = arbreA(c).position;
  const coins = [pt(t.xmin, t.ymin), pt(t.xmax, t.ymin), pt(t.xmax, t.ymax), pt(t.xmin, t.ymax)];
  return {
    id: "csv-adresse",
    nomFichier: "arbres_adresse.csv",
    blocs: [{ type: "texte", lignes: [entete, ...lignes] }],
    lecture: { cle: "csv-lot", stocke: `${c.adresse} · lot ${c.lot}`, E: null, N: null, ecart: null, aireDesignee: (t.xmax - t.xmin) * (t.ymax - t.ymin), incertitude: Math.max(...coins.map((q) => distance(p, q))) },
  };
}

export function fichierGeoJSON(c: Contexte): Fichier {
  const a = arbreA(c);
  const g = versGeographique(c.origine, a.position);
  const lon = f6(g.lon), lat = f6(g.lat);
  const L = (...j: Jeton[]) => j;
  const lignes: LigneJetons[] = [
    L(J("{", "gj-structure")),
    L(J('  "type": "FeatureCollection",', "gj-structure")),
    L(J('  "features": [', "gj-structure")),
    L(J("    {", "gj-structure")),
    L(J('      "type": "Feature",', "gj-structure")),
    L(J('      "id": ', "gj-id"), J(`"${a.id}"`, "gj-id"), J(",")),
    L(J('      "geometry": {', "gj-geom")),
    L(J('        "type": "Point",', "gj-geom")),
    L(J('        "coordinates": [', "gj-coord"), J(lon, "gj-coord"), J(", ", "gj-coord"), J(lat, "gj-coord"), J("]", "gj-coord")),
    L(J("      },", "gj-geom")),
    L(J('      "properties": {', "gj-props")),
    L(J('        "essence": ', "gj-props"), J(`"${a.essence}"`, "gj-props"), J(",")),
    L(J('        "nom_latin": ', "gj-props"), J(`"${a.nomLatin}"`, "gj-props"), J(",")),
    L(J('        "hauteur_m": ', "gj-props"), J(String(a.hauteur), "gj-props"), J(",")),
    L(J('        "dhp_m": ', "gj-props"), J(String(a.dhp), "gj-props"), J(",")),
    L(J('        "date_mesure": ', "gj-date"), J(`"${a.date}"`, "gj-date")),
    L(J("      }", "gj-props")),
    L(J("    }", "gj-structure")),
    L(J("  ]", "gj-structure")),
    L(J("}", "gj-structure")),
  ];
  return { id: "geojson", nomFichier: "arbres.geojson", blocs: [{ type: "texte", lignes }], lecture: lectureEN("gj-coord", `[${lon}, ${lat}]`, geoVersMTM7({ lon: Number(lon), lat: Number(lat) }), c) };
}

/** Définition WKT (abrégée) du SRC MTM 7, avec les paramètres réels de la projection. */
export function wktMTM7(epsg: number): string {
  const p = SCR.MTM7_NAD83.projection!;
  return `PROJCS["NAD83(CSRS) / MTM zone 7",GEOGCS["NAD83(CSRS)",…],PROJECTION["Transverse_Mercator"],PARAMETER["central_meridian",${p.lon0}],PARAMETER["scale_factor",${p.k0}],PARAMETER["false_easting",${p.E0}],PARAMETER["false_northing",${p.N0}],UNIT["metre",1],AUTHORITY["EPSG","${epsg}"]]`;
}

export function fichierGPKG(c: Contexte): Fichier {
  const env = (pts: Point[]) => {
    const es = pts.map((p) => versMTM7(c.origine, p));
    return [Math.min(...es.map((e) => e.E)), Math.min(...es.map((e) => e.N)), Math.max(...es.map((e) => e.E)), Math.max(...es.map((e) => e.N))].map(f2);
  };
  const b = c.batiment;
  const g = c.geotiff;
  const derniere = [...c.arbres.map((a) => a.date)].sort().pop()!;
  const ligneContenu = (nom: string, type: string, ident: string, e: string[]) => [J(nom, "gpkg-table-nom"), J(type, "gpkg-type"), J(ident, "gpkg-contents"), ...e.map((v) => J(v, "gpkg-emprise")), J(String(c.epsg), "gpkg-srs-id-col"), J(`${derniere}T00:00:00.000Z`, "gpkg-last-change")];
  const a = arbreA(c);
  const e = versMTM7(c.origine, a.position);
  const blob = blobPointGPKG(c.epsg, e.E, e.N);
  const tete = (o: string[]) => o.slice(0, 4).join(" ") + " …";
  const X = lireDouble(blob[4].octets), Y = lireDouble(blob[5].octets);
  return {
    id: "gpkg",
    nomFichier: "cour_ecole.gpkg",
    blocs: [
      {
        type: "table",
        titre: "gpkg_spatial_ref_sys",
        cle: "gpkg-srs",
        entetes: [J("srs_name", "gpkg-srs"), J("srs_id", "gpkg-srs"), J("organization", "gpkg-srs"), J("organization_coordsys_id", "gpkg-srs"), J("definition", "gpkg-wkt")],
        lignes: [[J("NAD83(CSRS) / MTM zone 7", "gpkg-srs"), J(String(c.epsg), "gpkg-srs-id-col"), J("EPSG", "gpkg-srs"), J(String(c.epsg), "gpkg-srs"), J('PROJCS["NAD83(CSRS) / MTM zone 7", …]', "gpkg-wkt")]],
      },
      { type: "texte", titre: "gpkg_spatial_ref_sys.definition (srs_id " + c.epsg + ")", lignes: wktMTM7(c.epsg).split(/,(?=[A-Z]+\[)/).map((m, i, t) => [J((i ? "  " : "") + m + (i < t.length - 1 ? "," : ""), "gpkg-wkt")]) },
      {
        type: "table",
        titre: "gpkg_contents",
        cle: "gpkg-contents",
        entetes: [J("table_name", "gpkg-table-nom"), J("data_type", "gpkg-type"), J("identifier", "gpkg-contents"), J("min_x", "gpkg-emprise"), J("min_y", "gpkg-emprise"), J("max_x", "gpkg-emprise"), J("max_y", "gpkg-emprise"), J("srs_id", "gpkg-srs-id-col"), J("last_change", "gpkg-last-change")],
        lignes: [
          ligneContenu("arbres", "features", "Arbres", env(c.arbres.map((x) => x.position))),
          ligneContenu("batiments", "features", "Bâtiments", env([pt(b.xmin, b.ymin), pt(b.xmax, b.ymax)])),
          ligneContenu("allees", "features", "Allées", env(c.allee)),
          ligneContenu("mhc", "2d-gridded-coverage", "Hauteur de la végétation", env([pt(g.x0, g.y0 - g.ny * g.taille), pt(g.x0 + g.nx * g.taille, g.y0)])),
        ],
        num: [false, false, false, true, true, true, true, true, false],
      },
      {
        type: "table",
        titre: "arbres",
        cle: "gpkg-arbres",
        entetes: [J("fid", "gpkg-fid"), J("geom", "gpkg-geom"), J("id", "gpkg-attr"), J("essence", "gpkg-attr"), J("hauteur_m", "gpkg-attr"), J("date_mesure", "gpkg-date")],
        lignes: c.arbres.map((x, i) => {
          const q = versMTM7(c.origine, x.position);
          const bl = blobPointGPKG(c.epsg, q.E, q.N).flatMap((g) => g.octets);
          return [J(String(i + 1), "gpkg-fid"), J(tete(bl), "gpkg-geom"), J(x.id, "gpkg-attr"), J(x.essence, "gpkg-attr"), J(String(x.hauteur), "gpkg-attr"), J(x.date, "gpkg-date")];
        }),
        num: [true, false, false, false, true, false],
      },
      { type: "octets", titre: "arbres.geom · fid 1", groupes: blob },
    ],
    lecture: lectureEN("gpkg-x", `X = ${f2(X)} · Y = ${f2(Y)}`, { E: X, N: Y }, c),
  };
}

export function grilleGeoTIFF(c: Contexte): Grille {
  const g = c.geotiff;
  return grilleMHC(c.scene, { xmin: g.x0, xmax: g.x0 + g.nx * g.taille, ymin: g.y0 - g.ny * g.taille, ymax: g.y0 }, g.taille);
}
export function fichierGeoTIFF(c: Contexte): Fichier {
  const g = c.geotiff;
  const grille = grilleGeoTIFF(c);
  const tie = versMTM7(c.origine, pt(g.x0, g.y0));
  const cel = celluleDe(grille, arbreA(c).position)!;
  const centre = versMTM7(c.origine, centreCellule(grille, cel.col, cel.rang));
  const T = (nom: string, val: string, cle: string) => [J(nom, cle), J(val, cle)];
  return {
    id: "geotiff",
    nomFichier: "mhc_1m.tif",
    blocs: [
      {
        type: "table",
        titre: "Étiquettes TIFF",
        entetes: [J("Étiquette (code)"), J("Valeur")],
        lignes: [
          T("ImageWidth (256)", String(g.nx), "tif-dim"),
          T("ImageLength (257)", String(g.ny), "tif-dim"),
          T("BitsPerSample (258)", "32", "tif-type"),
          T("SampleFormat (339)", "3", "tif-type"),
          T("ModelPixelScaleTag (33550)", `(${g.taille}, ${g.taille}, 0)`, "tif-echelle"),
          T("ModelTiepointTag (33922)", `(0, 0, 0, ${tie.E.toFixed(1)}, ${tie.N.toFixed(1)}, 0)`, "tif-ancrage"),
        ],
      },
      {
        type: "table",
        titre: "GeoKeyDirectoryTag (34735)",
        entetes: [J("Clé (code)"), J("Valeur")],
        lignes: [
          T("GTModelTypeGeoKey (1024)", "1", "tif-modele"),
          T("GTRasterTypeGeoKey (1025)", "1", "tif-pixel"),
          T("ProjectedCSTypeGeoKey (3072)", String(c.epsg), "tif-src"),
          T("ProjLinearUnitsGeoKey (3076)", "9001", "tif-unite"),
        ],
      },
      { type: "grille", titre: "Valeurs (hauteur de la végétation, m)", cle: "tif-valeurs", grille, marque: cel },
    ],
    lecture: lectureEN("tif-ancrage", `pixel (${cel.col}, ${cel.rang})`, centre, c),
  };
}

/** Échelle et décalage LAS (X = (x − décalage) / échelle, entier). */
export const LAS_ECHELLE = 0.01;
export function enregistrementLAS(origine: EN, p: RetourLidar) {
  return { X: Math.round(p.x / LAS_ECHELLE), Y: Math.round(p.y / LAS_ECHELLE), Z: Math.round(p.z / LAS_ECHELLE) };
}
/** Retours retenus pour l’extrait : les plus proches du tronc de l’érable A, de chaque classe. */
export function extraitLAS(c: Contexte, nuage: RetourLidar[]): RetourLidar[] {
  const p = arbreA(c).position;
  const d = (r: RetourLidar) => Math.hypot(r.x - p.x, r.y - p.y);
  const parClasse = (k: number, n: number) => nuage.filter((r) => r.classe === k).sort((a, b) => d(a) - d(b) || b.z - a.z).slice(0, n);
  return [...parClasse(5, 3), ...parClasse(2, 2), ...parClasse(6, 1)];
}
export function fichierLAS(c: Contexte): Fichier {
  const nuage = nuageLidar(c.scene, c.densiteLAS);
  const off = c.origine;
  const es = nuage.map((r) => versMTM7(off, r));
  const zs = nuage.map((r) => r.z);
  const ext = (v: number[]) => [Math.max(...v), Math.min(...v)].map(f2).join(" · ");
  const date = c.arbres.map((a) => a.date).sort().pop()!;
  const ech = String(LAS_ECHELLE);
  const extrait = extraitLAS(c, nuage);
  const H = (nom: string, val: string, cle: string) => [J(nom, cle), J(val, cle)];
  const haut = extrait.reduce((m, r) => (r.classe === 5 && r.z > m.z ? r : m), extrait[0]);
  return {
    id: "las",
    nomFichier: "nuage.las",
    blocs: [
      {
        type: "table",
        titre: "En-tête public (extrait)",
        entetes: [J("Champ"), J("Valeur")],
        lignes: [
          H("File Signature", "LASF", "las-signature"),
          H("Version Major.Minor", "1.4", "las-signature"),
          H("File Creation Day of Year · Year", `${jourDeLAnnee(date)} · ${date.slice(0, 4)}`, "las-date"),
          H("Point Data Record Format", "6", "las-format"),
          H("Number of Point Records", String(nuage.length), "las-nombre"),
          H("X · Y · Z Scale Factor", `${ech} · ${ech} · ${ech}`, "las-echelle"),
          H("X · Y · Z Offset", `${off.E} · ${off.N} · 0`, "las-decalage"),
          H("Max X · Min X", ext(es.map((e) => e.E)), "las-emprise"),
          H("Max Y · Min Y", ext(es.map((e) => e.N)), "las-emprise"),
          H("Max Z · Min Z", ext(zs), "las-emprise"),
          H("Global Encoding (WKT)", "1", "las-src"),
        ],
      },
      {
        type: "texte",
        titre: "VLR LASF_Projection · 2112 (OGC WKT)",
        lignes: [[J(`COMPD_CS["NAD83(CSRS) / MTM zone 7 + CGVD2013 height",PROJCS["NAD83(CSRS) / MTM zone 7",…,AUTHORITY["EPSG","${c.epsg}"]],VERT_CS["CGVD2013 height",…]]`, "las-src")]],
      },
      {
        type: "table",
        titre: "Enregistrements de points (extrait)",
        entetes: [J("X", "las-xyz"), J("Y", "las-xyz"), J("Z", "las-xyz"), J("Intensity", "las-intensite"), J("Return", "las-retour"), J("Class.", "las-classe"), J("→ E", "las-decode", true), J("→ N", "las-decode", true), J("→ z", "las-decode", true)],
        lignes: extrait.map((r) => {
          const q = enregistrementLAS(off, r);
          const dec = decoderLAS(off, q.X, q.Y, q.Z);
          return [J(String(q.X), "las-xyz"), J(String(q.Y), "las-xyz"), J(String(q.Z), "las-xyz"), J(String(r.intensite), "las-intensite"), J(`${r.retour}/${r.nbRetours}`, "las-retour"), J(String(r.classe), "las-classe"), J(f2(dec.E), "las-decode", true), J(f2(dec.N), "las-decode", true), J(f2(dec.z), "las-decode", true)];
        }),
        num: [true, true, true, true, true, true, true, true, true],
      },
    ],
    lecture: lectureEN("las-xyz", `X = ${enregistrementLAS(off, haut).X} · Y = ${enregistrementLAS(off, haut).Y}`, versMTM7(off, haut), c),
  };
}
/** Décodage d’un enregistrement LAS en coordonnées MTM 7 et altitude. */
export const decoderLAS = (origine: EN, X: number, Y: number, Z: number) => ({ E: X * LAS_ECHELLE + origine.E, N: Y * LAS_ECHELLE + origine.N, z: Z * LAS_ECHELLE });

export function fichierGPX(c: Contexte): Fichier {
  const a = arbreA(c);
  const g = versGeographique(c.origine, a.position);
  const lat = f6(g.lat), lon = f6(g.lon);
  const lignes: LigneJetons[] = [
    [J('<?xml version="1.0" encoding="UTF-8"?>', "gpx-xml")],
    [J('<gpx version="1.1" creator="', "gpx-racine"), J(c.createurGPX, "gpx-racine"), J('"', "gpx-racine")],
    [J('     xmlns="http://www.topografix.com/GPX/1/1">', "gpx-racine")],
    [J("  <wpt ", "gpx-wpt"), J(`lat="${lat}"`, "gpx-latlon"), J(" "), J(`lon="${lon}"`, "gpx-latlon"), J(">", "gpx-wpt")],
    [J("    <ele>", "gpx-ele"), J(c.altitudeSol.toFixed(1), "gpx-ele"), J("</ele>", "gpx-ele")],
    [J("    <time>", "gpx-time"), J(`${a.date}T${c.heureGPX}`, "gpx-time"), J("</time>", "gpx-time")],
    [J("    <name>", "gpx-nom"), J(`Érable ${a.id}`, "gpx-nom"), J("</name>", "gpx-nom")],
    [J("    <desc>", "gpx-nom"), J(`${a.essence}, ${a.hauteur} m`, "gpx-nom"), J("</desc>", "gpx-nom")],
    [J("  </wpt>", "gpx-wpt")],
    [J("</gpx>", "gpx-racine")],
  ];
  return { id: "gpx", nomFichier: "erable_a.gpx", blocs: [{ type: "texte", lignes }], lecture: lectureEN("gpx-latlon", `lat ${lat} · lon ${lon}`, geoVersMTM7({ lon: Number(lon), lat: Number(lat) }), c) };
}

export function tousLesFichiers(c: Contexte): Record<Fichier["id"], Fichier> {
  return { csv: fichierCSV(c), "csv-adresse": fichierCSVAdresse(c), geojson: fichierGeoJSON(c), gpkg: fichierGPKG(c), geotiff: fichierGeoTIFF(c), las: fichierLAS(c), gpx: fichierGPX(c) };
}
