/**
 * Fabrique le fond géographique commun aux huit prototypes.
 *
 *   node outils/fabriquer-donnees.mjs
 *
 * Sources (téléchargées une fois, mises en cache dans scripts/.cache/) :
 *   – géométries : tuiles vectorielles OpenStreetMap, schéma Shortbread
 *     (© les contributeurs d'OpenStreetMap, ODbL) ;
 *   – altitudes  : tuiles « Terrarium » (Mapzen / AWS Open Data ; MNT du Canada
 *     de RNCan et SRTM).
 *
 * Tout est reprojeté dans le plan de dessin commun, UTM 19N NAD83 (mètres),
 * simplifié, puis écrit dans src/core/data/. L'application n'a donc besoin
 * d'aucun réseau en classe.
 */
import { VectorTile } from "@mapbox/vector-tile";
import { PbfReader } from "pbf";
import { PNG } from "pngjs";
import mapshaper from "mapshaper";
import { contours as d3contours } from "d3-contour";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { versPlan, depuisPlan } from "../src/moteur/geodesy.ts";

const ICI = path.dirname(fileURLToPath(import.meta.url));
const CACHE = path.join(ICI, ".cache");
const SORTIE = path.join(ICI, "..", "src", "contenu", "donnees");
fs.mkdirSync(CACHE, { recursive: true });
fs.mkdirSync(SORTIE, { recursive: true });
const DEBUG = process.argv.includes("--debug");

// ───────────────────────────────────────────── emprises (plan UTM 19N NAD83, m)
export const REGION = { xmin: 296000, ymin: 5166000, xmax: 368000, ymax: 5214000 };
export const PORT = { xmin: 331000, ymin: 5185800, xmax: 333200, ymax: 5187500 };

// ───────────────────────────────────────────── tuiles
const lon2x = (lon, z) => ((lon + 180) / 360) * 2 ** z;
const lat2y = (lat, z) => ((1 - Math.log(Math.tan((lat * Math.PI) / 180) + 1 / Math.cos((lat * Math.PI) / 180)) / Math.PI) / 2) * 2 ** z;
const x2lon = (x, z) => (x / 2 ** z) * 360 - 180;
const y2lat = (y, z) => (Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / 2 ** z))) * 180) / Math.PI;

function tuilesPour(bbox, z, marge = 0) {
  const coins = [
    depuisPlan({ E: bbox.xmin - marge, N: bbox.ymin - marge }),
    depuisPlan({ E: bbox.xmax + marge, N: bbox.ymin - marge }),
    depuisPlan({ E: bbox.xmin - marge, N: bbox.ymax + marge }),
    depuisPlan({ E: bbox.xmax + marge, N: bbox.ymax + marge }),
  ];
  const xs = coins.map((c) => lon2x(c.lon, z));
  const ys = coins.map((c) => lat2y(c.lat, z));
  const out = [];
  for (let x = Math.floor(Math.min(...xs)); x <= Math.floor(Math.max(...xs)); x++)
    for (let y = Math.floor(Math.min(...ys)); y <= Math.floor(Math.max(...ys)); y++) out.push([z, x, y]);
  return out;
}

async function telecharger(url, fichier) {
  const f = path.join(CACHE, fichier);
  if (fs.existsSync(f)) return fs.readFileSync(f);
  for (let essai = 0; essai < 4; essai++) {
    try {
      const r = await fetch(url, { headers: { "User-Agent": "prototype-pedagogique-sig/0.1" } });
      if (!r.ok) throw new Error(`${r.status}`);
      const b = Buffer.from(await r.arrayBuffer());
      fs.writeFileSync(f, b);
      return b;
    } catch (e) {
      if (essai === 3) throw new Error(`échec ${url}: ${e.message}`);
      await new Promise((ok) => setTimeout(ok, 800 * 2 ** essai));
    }
  }
}

const tuileVecteur = async ([z, x, y]) =>
  new VectorTile(new PbfReader(new Uint8Array(await telecharger(`https://vector.openstreetmap.org/shortbread_v1/${z}/${x}/${y}.mvt`, `v-${z}-${x}-${y}.mvt`))));

// ───────────────────────────────────────────── MVT → plan
/** Découpe une polyligne (coordonnées tuile) sur le carré [0, extent] pour éviter les doublons du tampon. */
function decouperLigne(pts, ext) {
  const dedans = (p) => p.x >= 0 && p.x <= ext && p.y >= 0 && p.y <= ext;
  const out = [];
  let courant = [];
  for (let i = 0; i < pts.length - 1; i++) {
    let a = pts[i], b = pts[i + 1];
    // Liang–Barsky
    let t0 = 0, t1 = 1;
    const dx = b.x - a.x, dy = b.y - a.y;
    const tests = [[-dx, a.x], [dx, ext - a.x], [-dy, a.y], [dy, ext - a.y]];
    let visible = true;
    for (const [p, q] of tests) {
      if (p === 0) { if (q < 0) { visible = false; break; } }
      else { const r = q / p; if (p < 0) { if (r > t1) { visible = false; break; } if (r > t0) t0 = r; } else { if (r < t0) { visible = false; break; } if (r < t1) t1 = r; } }
    }
    if (!visible) { if (courant.length > 1) out.push(courant); courant = []; continue; }
    const p0 = { x: a.x + t0 * dx, y: a.y + t0 * dy };
    const p1 = { x: a.x + t1 * dx, y: a.y + t1 * dy };
    if (courant.length === 0 || t0 > 0) { if (courant.length > 1) out.push(courant); courant = [p0]; }
    courant.push(p1);
    if (t1 < 1 || !dedans(b)) { if (courant.length > 1) out.push(courant); courant = []; }
  }
  if (courant.length > 1) out.push(courant);
  return out;
}

const versPlanTuile = (p, ext, z, x, y) => {
  const lon = x2lon(x + p.x / ext, z);
  const lat = y2lat(y + p.y / ext, z);
  const q = versPlan({ lon, lat });
  return [Math.round(q.E * 10) / 10, Math.round(q.N * 10) / 10];
};

/** Renvoie des entités GeoJSON (coordonnées plan) pour une couche MVT filtrée. */
function extraire(vt, [z, x, y], couche, filtre) {
  const l = vt.layers[couche];
  if (!l) return [];
  const out = [];
  for (let i = 0; i < l.length; i++) {
    const f = l.feature(i);
    const props = Object.fromEntries(Object.entries(f.properties).filter(([k]) => !k.startsWith("name_")));
    if (filtre && !filtre(props)) continue;
    const geom = f.loadGeometry();
    if (f.type === 1) {
      for (const ring of geom) for (const p of ring) if (p.x >= 0 && p.x < l.extent && p.y >= 0 && p.y < l.extent)
        out.push({ type: "Feature", properties: props, geometry: { type: "Point", coordinates: versPlanTuile(p, l.extent, z, x, y) } });
    } else if (f.type === 2) {
      const lignes = geom.flatMap((g) => decouperLigne(g, l.extent)).map((g) => g.map((p) => versPlanTuile(p, l.extent, z, x, y)));
      if (lignes.length) out.push({ type: "Feature", properties: props, geometry: { type: "MultiLineString", coordinates: lignes } });
    } else if (f.type === 3) {
      // Chaque anneau devient un polygone ; la fusion (dissolve2) rétablit trous et unions.
      const g = f.toGeoJSON(x, y, z).geometry;
      const polys = g.type === "Polygon" ? [g.coordinates] : g.coordinates;
      const plan = polys.map((poly) => poly.map((ring) => ring.map(([lon, lat]) => { const q = versPlan({ lon, lat }); return [Math.round(q.E * 10) / 10, Math.round(q.N * 10) / 10]; })));
      out.push({ type: "Feature", properties: props, geometry: { type: "MultiPolygon", coordinates: plan } });
    }
  }
  return out;
}

const fc = (features) => JSON.stringify({ type: "FeatureCollection", features });
async function ms(entrees, commandes) {
  const out = await mapshaper.applyCommands(commandes, entrees);
  // mapshaper écrit une GeometryCollection quand les entités n'ont pas d'attributs : on normalise.
  const norm = (j) => (j.type === "GeometryCollection" ? { features: j.geometries.map((geometry) => ({ properties: {}, geometry })) } : { features: (j.features ?? []).filter((f) => f.geometry).map((f) => ({ properties: f.properties ?? {}, geometry: f.geometry })) });
  return Object.fromEntries(Object.entries(out).map(([k, v]) => [k, norm(JSON.parse(v.toString()))]));
}
const bboxStr = (b, m = 0) => `${b.xmin - m},${b.ymin - m},${b.xmax + m},${b.ymax + m}`;

// ───────────────────────────────────────────── géométrie utilitaire
const aireAnneau = (r) => { let s = 0; for (let i = 0; i < r.length - 1; i++) s += r[i][0] * r[i + 1][1] - r[i + 1][0] * r[i][1]; return s / 2; };
const longueur = (l) => { let s = 0; for (let i = 0; i < l.length - 1; i++) s += Math.hypot(l[i + 1][0] - l[i][0], l[i + 1][1] - l[i][1]); return s; };
const dansAnneau = (p, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if (r[i][1] > p[1] !== r[j][1] > p[1] && p[0] < ((r[j][0] - r[i][0]) * (p[1] - r[i][1])) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
const dansPolygone = (p, poly) => dansAnneau(p, poly[0]) && !poly.slice(1).some((h) => dansAnneau(p, h));
function distSegment(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1];
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1)));
  return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
}
const distLigne = (p, l) => { let d = Infinity; for (let i = 0; i < l.length - 1; i++) d = Math.min(d, distSegment(p, l[i], l[i + 1])); return d; };
const aplatir = (ligne, pas = 1) => ligne.flatMap(([x, y]) => [Math.round(x / pas) * pas, Math.round(y / pas) * pas]);
const polys = (g) => (g.type === "Polygon" ? [g.coordinates] : g.type === "MultiPolygon" ? g.coordinates : []);
const lignes = (g) => (g.type === "LineString" ? [g.coordinates] : g.type === "MultiLineString" ? g.coordinates : []);

// ═════════════════════════════════════════════ 1. RÉGION (zoom 11)
async function region() {
  const Z = 11;
  const tuiles = tuilesPour(REGION, Z, 500);
  console.log(`région : ${tuiles.length} tuiles vectorielles z${Z}`);
  const eau = [], cours = [], coursNoms = [], eauNoms = [], rues = [], ruesNoms = [], lieux = [], bois = [], traverses = [];
  for (const t of tuiles) {
    const vt = await tuileVecteur(t);
    eau.push(...extraire(vt, t, "ocean"), ...extraire(vt, t, "water_polygons", (p) => ["water", "river", "dock", "basin"].includes(p.kind)));
    cours.push(...extraire(vt, t, "water_lines", (p) => p.kind === "river" && !p.tunnel));
    coursNoms.push(...extraire(vt, t, "water_lines_labels", (p) => p.kind === "river" && p.name));
    eauNoms.push(...extraire(vt, t, "water_polygons_labels", (p) => p.name));
    rues.push(...extraire(vt, t, "streets", (p) => ["motorway", "trunk", "primary", "secondary"].includes(p.kind) && !p.rail));
    ruesNoms.push(...extraire(vt, t, "street_labels", (p) => p.kind === "motorway" && (p.ref || p.name)));
    lieux.push(...extraire(vt, t, "place_labels", (p) => ["state_capital", "city", "town", "village", "suburb"].includes(p.kind)));
    bois.push(...extraire(vt, t, "land", (p) => p.kind === "forest"));
    traverses.push(...extraire(vt, t, "ferries"));
  }

  // — eau : fusion, découpe, simplification
  const rEau = await ms({ "eau.json": fc(eau) }, `-i eau.json -dissolve2 -clip bbox=${bboxStr(REGION)} -simplify interval=45 keep-shapes -explode -o out.json`);
  let surfaces = rEau["out.json"].features.flatMap((f) => polys(f.geometry));
  surfaces = surfaces
    .map((poly) => [poly[0], ...poly.slice(1).filter((h) => Math.abs(aireAnneau(h)) > 60000)])
    .filter((poly) => Math.abs(aireAnneau(poly[0])) > 250000)
    .sort((a, b) => Math.abs(aireAnneau(b[0])) - Math.abs(aireAnneau(a[0])));
  const nomsSurfaces = surfaces.map((poly, i) => {
    if (i === 0) return "Fleuve Saint-Laurent";
    const c = eauNoms.filter((n) => dansPolygone(n.geometry.coordinates, poly)).sort((a, b) => (b.properties.way_area || 0) - (a.properties.way_area || 0))[0];
    return c && /^(Lac|Rivière|Fleuve|Bassin|Réservoir|Étang)/.test(c.properties.name) ? c.properties.name : null;
  });

  // — cours d'eau : les tuiles ne portent pas les noms à ce zoom. On reconstitue les
  //   réseaux connexes, puis on nomme chacun d'après un point connu de son cours.
  const REPERES = [
    ["Rivière Chaudière", -71.2700, 46.7050], ["Rivière Etchemin", -71.2050, 46.7300], ["Rivière Etchemin", -71.0850, 46.7050], ["Rivière Etchemin", -71.1500, 46.7250], ["Rivière Montmorency", -71.1490, 46.9300],
    ["Rivière Saint-Charles", -71.3200, 46.8520], ["Rivière Jacques-Cartier", -71.6200, 46.8600], ["Rivière du Cap Rouge", -71.3700, 46.7750],
    ["Rivière Beauport", -71.2050, 46.8800], ["Rivière Sainte-Anne", -70.9000, 47.0700], ["Rivière Boyer", -70.9000, 46.8300],
    ["Rivière Beaurivage", -71.3000, 46.6600], ["Rivière du Sud", -70.7800, 46.8700],
  ].map(([nom, lon, lat]) => { const q = versPlan({ lon, lat }); return { nom, p: [q.E, q.N] }; });
  const rC0 = await ms({ "c.json": fc(cours) }, `-i c.json -clip bbox=${bboxStr(REGION)} -o out.json`);
  const segs = rC0["out.json"].features.flatMap((f) => lignes(f.geometry));
  const parent = segs.map((_, i) => i);
  const trouve = (i) => (parent[i] === i ? i : (parent[i] = trouve(parent[i])));
  const cle = (p) => `${Math.round(p[0] / 8)}:${Math.round(p[1] / 8)}`;
  const noeuds = new Map();
  segs.forEach((l, i) => { for (const p of [l[0], l[l.length - 1]]) { const k = cle(p); if (noeuds.has(k)) parent[trouve(i)] = trouve(noeuds.get(k)); else noeuds.set(k, i); } });
  const groupes = new Map();
  segs.forEach((l, i) => { const r = trouve(i); if (!groupes.has(r)) groupes.set(r, []); groupes.get(r).push(l); });
  const nommes = new Map();
  for (const ls of groupes.values()) {
    const km = ls.reduce((s2, l) => s2 + longueur(l), 0) / 1000;
    if (km < 5) continue;
    let nom = null, bd = 900;
    for (const r of REPERES) for (const l of ls) { const d = distLigne(r.p, l); if (d < bd) { bd = d; nom = r.nom; } }
    if (!nom) { if (km < 9) continue; nom = ""; }
    if (!nommes.has(nom)) nommes.set(nom, []);
    nommes.get(nom).push(...ls);
  }
  const featsCours = [...nommes.entries()].map(([nom, ls]) => ({ type: "Feature", properties: { nom }, geometry: { type: "MultiLineString", coordinates: ls } }));
  const rCours = await ms({ "c.json": fc(featsCours) }, `-i c.json -dissolve fields=nom -simplify interval=40 -o out.json`);
  const rivieres = rCours["out.json"].features
    .map((f) => ({ nom: f.properties.nom, lignes: lignes(f.geometry) }))
    .map((r) => ({ ...r, km: r.lignes.reduce((s2, l) => s2 + longueur(l), 0) / 1000 }))
    .sort((x, y) => y.km - x.km);

  // — routes : classe + (pour les autoroutes) numéro par proximité d'une étiquette, puis une entité par numéro
  const NOMS = { 20: "Autoroute Jean-Lesage", 40: "Autoroute Félix-Leclerc", 73: "Autoroute Henri-IV – Robert-Cliche", 440: "Autoroutes Charest et Dufferin-Montmorency", 540: "Autoroute Duplessis", 573: "Autoroute Henri-IV (nord)", 740: "Autoroute Robert-Bourassa", 973: "Autoroute Laurentienne", 175: "Route 175 (Antonio-Talbot)", 138: "Route 138 (boulevard Sainte-Anne)" };
  const etiquettesRues = ruesNoms.flatMap((f) => lignes(f.geometry).map((l) => ({ ref: (f.properties.ref ?? "").split("\n")[0], l }))).filter((e) => e.ref);
  for (const f of rues) {
    const k = f.properties.kind;
    let ref = "";
    if (k === "motorway") {
      const l = lignes(f.geometry)[0];
      const m = l[Math.floor(l.length / 2)];
      let bd = f.properties.link ? 0 : 320;
      for (const e of etiquettesRues) { const d = distLigne(m, e.l); if (d < bd) { bd = d; ref = e.ref; } }
    }
    f.properties = { classe: k === "motorway" ? "autoroute" : k === "trunk" || k === "primary" ? "principale" : "secondaire", ref };
  }
  const rRues = await ms({ "r.json": fc(rues) }, `-i r.json -clip bbox=${bboxStr(REGION)} -dissolve fields=classe,ref -simplify interval=30 -o out.json`);
  const routes = rRues["out.json"].features
    .map((f) => ({ ...f.properties, lignes: lignes(f.geometry) }))
    .map((r) => ({ ...r, nom: r.classe === "autoroute" ? (NOMS[r.ref] ?? "Bretelles et raccords autoroutiers") : r.classe === "principale" ? "Routes principales" : "Routes secondaires", km: r.lignes.reduce((s2, l) => s2 + longueur(l), 0) / 1000 }))
    .sort((x, y) => (x.classe === y.classe ? y.km - x.km : x.classe.localeCompare(y.classe)));

  // — boisés (pour une teinte de végétation) : très simplifiés
  const rBois = await ms({ "b.json": fc(bois) }, `-i b.json -dissolve2 -clip bbox=${bboxStr(REGION)} -simplify interval=160 -explode -o out.json`);
  const boises = rBois["out.json"].features.flatMap((f) => polys(f.geometry))
    .map((poly) => [poly[0], ...poly.slice(1).filter((h) => Math.abs(aireAnneau(h)) > 600000)])
    .filter((poly) => Math.abs(aireAnneau(poly[0])) > 1500000);

  // — lieux habités (dédoublonnés)
  const vus = new Map();
  for (const f of lieux) {
    const [x, y] = f.geometry.coordinates;
    if (x < REGION.xmin || x > REGION.xmax || y < REGION.ymin || y > REGION.ymax) continue;
    const cle = f.properties.name;
    if (!vus.has(cle)) vus.set(cle, { nom: cle, genre: f.properties.kind, population: f.properties.population ?? null, x: Math.round(x), y: Math.round(y) });
  }

  // — traverse Québec–Lévis
  const rTrav = await ms({ "t.json": fc(traverses) }, `-i t.json -clip bbox=${bboxStr(REGION)} -dissolve fields=name -o out.json`);
  const traverse = rTrav["out.json"].features.map((f) => ({ nom: f.properties.name, lignes: lignes(f.geometry) }));

  return { surfaces, nomsSurfaces, rivieres, routes, boises, lieux: [...vus.values()], traverse };
}

// ═════════════════════════════════════════════ 2. PORT (zoom 14)
async function port() {
  const Z = 14;
  const tuiles = tuilesPour(PORT, Z, 100);
  console.log(`port : ${tuiles.length} tuiles vectorielles z${Z}`);
  const eau = [], rues = [], bati = [], quais = [], noms = [];
  for (const t of tuiles) {
    const vt = await tuileVecteur(t);
    eau.push(...extraire(vt, t, "ocean"), ...extraire(vt, t, "water_polygons"));
    rues.push(...extraire(vt, t, "streets", (p) => !p.rail && !["path", "footway", "steps", "cycleway", "pedestrian", "track", "service", "bridleway", "platform"].includes(p.kind) && !p.tunnel));
    bati.push(...extraire(vt, t, "buildings"));
    quais.push(...extraire(vt, t, "pier_polygons"), ...extraire(vt, t, "pier_lines"));
    noms.push(...extraire(vt, t, "street_labels", (p) => p.name), ...extraire(vt, t, "water_polygons_labels", (p) => p.name), ...extraire(vt, t, "place_labels"), ...extraire(vt, t, "pois", (p) => p.name));
    if (DEBUG && t === tuiles[0]) console.log("couches z14 :", Object.entries(vt.layers).map(([k, l]) => `${k}:${l.length}`).join(" "));
  }
  const rEau = await ms({ "eau.json": fc(eau) }, `-i eau.json -dissolve2 -clip bbox=${bboxStr(PORT)} -simplify interval=2.5 keep-shapes -explode -o out.json`);
  const surfaces = rEau["out.json"].features.flatMap((f) => polys(f.geometry)).filter((p) => Math.abs(aireAnneau(p[0])) > 1500);
  for (const f of rues) f.properties = { classe: ["motorway", "trunk", "primary"].includes(f.properties.kind) ? "principale" : ["secondary", "tertiary"].includes(f.properties.kind) ? "collectrice" : "locale" };
  const rRues = await ms({ "r.json": fc(rues) }, `-i r.json -clip bbox=${bboxStr(PORT)} -dissolve fields=classe -simplify interval=3 -o out.json`);
  const ruesOut = Object.fromEntries(rRues["out.json"].features.map((f) => [f.properties.classe, lignes(f.geometry)]));
  const rBati = await ms({ "b.json": fc(bati) }, `-i b.json -dissolve2 -clip bbox=${bboxStr(PORT)} -simplify interval=2 keep-shapes -explode -o out.json`);
  const batiments = rBati["out.json"].features.flatMap((f) => polys(f.geometry)).map((p) => [p[0]]).filter((p) => Math.abs(aireAnneau(p[0])) > 180);
  return { surfaces, rues: ruesOut, batiments, noms, quais };
}

// ═════════════════════════════════════════════ 3. RELIEF (Terrarium, zoom 10)
async function relief() {
  const Z = 10;
  const tuiles = tuilesPour(REGION, Z, 1500);
  console.log(`relief : ${tuiles.length} tuiles d'altitude z${Z}`);
  const cache = new Map();
  for (const [z, x, y] of tuiles) {
    const png = PNG.sync.read(await telecharger(`https://s3.amazonaws.com/elevation-tiles-prod/terrarium/${z}/${x}/${y}.png`, `e-${z}-${x}-${y}.png`));
    cache.set(`${x}/${y}`, png);
  }
  const alt = (lon, lat) => {
    const fx = lon2x(lon, Z) * 256 - 0.5, fy = lat2y(lat, Z) * 256 - 0.5;
    const px = (ix, iy) => {
      const png = cache.get(`${Math.floor(ix / 256)}/${Math.floor(iy / 256)}`);
      if (!png) return 0;
      const o = ((iy % 256) * 256 + (ix % 256)) * 4;
      return png.data[o] * 256 + png.data[o + 1] + png.data[o + 2] / 256 - 32768;
    };
    const x0 = Math.floor(fx), y0 = Math.floor(fy), u = fx - x0, v = fy - y0;
    return px(x0, y0) * (1 - u) * (1 - v) + px(x0 + 1, y0) * u * (1 - v) + px(x0, y0 + 1) * (1 - u) * v + px(x0 + 1, y0 + 1) * u * v;
  };
  const grille = (pas) => {
    const nx = Math.round((REGION.xmax - REGION.xmin) / pas), ny = Math.round((REGION.ymax - REGION.ymin) / pas);
    const v = new Array(nx * ny);
    // rangée 0 = nord (comme une image)
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const p = depuisPlan({ E: REGION.xmin + (i + 0.5) * pas, N: REGION.ymax - (j + 0.5) * pas });
      v[j * nx + i] = alt(p.lon, p.lat);
    }
    return { pas, nx, ny, v };
  };
  const g300 = grille(300);
  // courbes de niveau à partir d'une grille plus fine, lissée
  const g150 = grille(150);
  const lisse = (g) => { const o = g.v.slice(); for (let j = 1; j < g.ny - 1; j++) for (let i = 1; i < g.nx - 1; i++) { let s = 0; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) s += g.v[(j + dj) * g.nx + i + di]; o[j * g.nx + i] = s / 9; } return { ...g, v: o }; };
  const g = lisse(lisse(g150));
  const niveaux = []; for (let h = 50; h <= 900; h += 50) niveaux.push(h);
  const cs = d3contours().size([g.nx, g.ny]).thresholds(niveaux)(g.v);
  // Les anneaux de d3-contour se referment le long du bord de la grille : on ne garde que les tronçons intérieurs.
  const interieur = ([i, j]) => i > 0.8 && i < g.nx - 0.8 && j > 0.8 && j < g.ny - 0.8;
  const feats = [];
  for (const c of cs) for (const poly of c.coordinates) for (const ring of poly) {
    let run = [];
    const flush = () => { if (run.length > 2) feats.push({ type: "Feature", properties: { h: c.value }, geometry: { type: "LineString", coordinates: run.map(([i, j]) => [REGION.xmin + i * g.pas, REGION.ymax - j * g.pas]) } }); run = []; };
    for (const p of ring) { if (interieur(p)) run.push(p); else flush(); }
    flush();
  }
  const r = await ms({ "c.json": fc(feats) }, `-i c.json -simplify interval=70 -o out.json`);
  const parNiveau = new Map();
  for (const f of r["out.json"].features) {
    const h = f.properties.h ?? null;
    if (h == null) continue;
    const ls = lignes(f.geometry).filter((l) => longueur(l) > 1800);
    if (!parNiveau.has(h)) parNiveau.set(h, []);
    parNiveau.get(h).push(...ls);
  }
  return { g300, courbes: [...parNiveau.entries()].sort((a, b) => a[0] - b[0]).map(([h, ls]) => ({ h, lignes: ls })) };
}

// ═════════════════════════════════════════════ assemblage
const R = await region();
const P = await port();
const H = await relief();

if (DEBUG) {
  console.log("surfaces d'eau :", R.surfaces.length, R.nomsSurfaces.slice(0, 12));
  console.log("rivières :", R.rivieres.map((r) => `${r.nom} ${r.km.toFixed(0)} km`).join(" · "));
  console.log("routes :", R.routes.map((r) => `${r.classe}|${r.ref}|${r.nom}|${r.km.toFixed(0)}km|${r.lignes.length}l`).join(" · "));
  console.log("lieux :", R.lieux.map((l) => `${l.nom}(${l.genre},${l.population})`).join(" · "));
  console.log("boisés :", R.boises.length, "| traverse :", R.traverse.map((t) => t.nom));
  console.log("port : surfaces", P.surfaces.length, "bâtiments", P.batiments.length, "rues", Object.entries(P.rues).map(([k, v]) => `${k}:${v.length}`).join(" "));
  console.log("port, noms :", [...new Set(P.noms.map((n) => n.properties.name))].slice(0, 80).join(" · "));
  console.log("relief : min", Math.min(...H.g300.v).toFixed(0), "max", Math.max(...H.g300.v).toFixed(0), "courbes", H.courbes.map((c) => `${c.h}:${c.lignes.length}`).join(" "));
  fs.writeFileSync(path.join(CACHE, "debug.json"), JSON.stringify({ R, P: { ...P, noms: P.noms.filter((n) => n.geometry.type === "Point").map((n) => ({ nom: n.properties.name, xy: n.geometry.coordinates })) }, courbes: H.courbes }));
}

// ═════════════════════════════════════════════ 4. STATIONS (couche de points thématique)
// Positions accrochées au rivage du fleuve ; niveaux d'eau D'EXEMPLE (valeurs pédagogiques,
// plausibles pour une marée montante vers 7 h 30, mais non mesurées).
const fleuve = R.surfaces[0];
function accrocher(lon, lat) {
  const q = versPlan({ lon, lat });
  let best = null, bd = Infinity;
  for (const ring of fleuve) for (let i = 0; i < ring.length - 1; i++) {
    const a = ring[i], b = ring[i + 1];
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((q.E - a[0]) * dx + (q.N - a[1]) * dy) / (dx * dx + dy * dy || 1)));
    const p = [a[0] + t * dx, a[1] + t * dy];
    const d = Math.hypot(p[0] - q.E, p[1] - q.N);
    if (d < bd) { bd = d; best = p; }
  }
  return best;
}
function accrocherPort(lon, lat) {
  const q = versPlan({ lon, lat });
  let best = null, bd = Infinity;
  for (const poly of P.surfaces) for (const ring of poly) for (let i = 0; i < ring.length - 1; i++) {
    const a = ring[i], b = ring[i + 1];
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const t = Math.max(0, Math.min(1, ((q.E - a[0]) * dx + (q.N - a[1]) * dy) / (dx * dx + dy * dy || 1)));
    const p = [a[0] + t * dx, a[1] + t * dy];
    const d = Math.hypot(p[0] - q.E, p[1] - q.N);
    if (d < bd) { bd = d; best = p; }
  }
  return best;
}
const STATIONS = [
  { id: "neuville", nom: "Neuville", lon: -71.572, lat: 46.698, niveau: 2.94, rive: "nord" },
  { id: "saint-nicolas", nom: "Saint-Nicolas", lon: -71.36, lat: 46.715, niveau: 3.62, rive: "sud" },
  { id: "vieux-quebec", nom: "Vieux-Québec", lon: -71.202, lat: 46.8112, niveau: 4.38, rive: "nord", port: true },
  { id: "lauzon", nom: "Lauzon", lon: -71.16, lat: 46.831, niveau: 4.31, rive: "sud" },
  { id: "saint-francois", nom: "Saint-François (île d'Orléans)", lon: -70.808, lat: 46.999, niveau: 4.05, rive: "île" },
].map((s) => {
  const p = s.port ? accrocherPort(s.lon, s.lat) : accrocher(s.lon, s.lat);
  // On arrondit la position géographique à 5 décimales (≈ 1 m) : c'est elle qui fait foi.
  const g = depuisPlan({ E: p[0], N: p[1] });
  const lon = Math.round(g.lon * 1e5) / 1e5, lat = Math.round(g.lat * 1e5) / 1e5;
  const q = versPlan({ lon, lat });
  return { id: s.id, nom: s.nom, rive: s.rive, niveau: s.niveau, lon, lat, x: Math.round(q.E * 100) / 100, y: Math.round(q.N * 100) / 100 };
});
if (DEBUG) {
  console.log("stations :", STATIONS.map((s) => `${s.nom} ${s.lon},${s.lat} → ${s.x},${s.y}`).join(" | "));
  const vq = STATIONS.find((s) => s.id === "vieux-quebec");
  const cible = [Math.round(vq.x) + 41.2, Math.round(vq.y) + 220];
  const pres = P.noms.filter((n) => n.geometry.type === "Point").map((n) => ({ nom: n.properties.name, d: Math.hypot(n.geometry.coordinates[0] - cible[0], n.geometry.coordinates[1] - cible[1]) })).sort((a, b) => a.d - b.d).slice(0, 14);
  console.log("près de la lecture NAD27 :", pres.map((n) => `${n.nom} (${n.d.toFixed(0)} m)`).join(" · "));
  const presS = P.noms.filter((n) => n.geometry.type === "Point").map((n) => ({ nom: n.properties.name, d: Math.hypot(n.geometry.coordinates[0] - vq.x, n.geometry.coordinates[1] - vq.y) })).sort((a, b) => a.d - b.d).slice(0, 8);
  console.log("près de la station :", presS.map((n) => `${n.nom} (${n.d.toFixed(0)} m)`).join(" · "));
}

const ecrire = (nom, obj) => { const s = JSON.stringify(obj); fs.writeFileSync(path.join(SORTIE, nom), s); console.log(`→ ${nom} ${(s.length / 1024).toFixed(0)} ko`); };

ecrire("region.json", {
  emprise: REGION,
  eau: R.surfaces.map((poly, i) => ({ nom: R.nomsSurfaces[i], km2: Math.round((Math.abs(aireAnneau(poly[0])) - poly.slice(1).reduce((s, h) => s + Math.abs(aireAnneau(h)), 0)) / 1e4) / 100, anneaux: poly.map((r) => aplatir(r, 5)) })),
  rivieres: R.rivieres.map((r) => ({ nom: r.nom, km: Math.round(r.km * 10) / 10, lignes: r.lignes.map((l) => aplatir(l, 5)) })),
  routes: R.routes.map((r) => ({ classe: r.classe, nom: r.nom, ref: r.ref, km: Math.round(r.km * 10) / 10, lignes: r.lignes.map((l) => aplatir(l, 5)) })),
  boises: R.boises.map((poly) => poly.map((r) => aplatir(r, 10))),
  lieux: R.lieux,
  traverse: R.traverse.map((t) => ({ nom: t.nom, lignes: t.lignes.map((l) => aplatir(l, 5)) })),
});
ecrire("port.json", {
  emprise: PORT,
  eau: P.surfaces.map((poly) => poly.map((r) => aplatir(r, 0.5))),
  rues: Object.fromEntries(Object.entries(P.rues).map(([k, ls]) => [k, ls.map((l) => aplatir(l, 0.5))])),
  batiments: P.batiments.map((poly) => aplatir(poly[0], 0.5)),
});
ecrire("relief.json", {
  emprise: REGION,
  pas: H.g300.pas,
  nx: H.g300.nx,
  ny: H.g300.ny,
  altitudes: H.g300.v.map((v) => Math.round(v)),
  courbes: H.courbes.map((c) => ({ h: c.h, lignes: c.lignes.map((l) => aplatir(l, 10)) })),
});
ecrire("stations.json", STATIONS);
