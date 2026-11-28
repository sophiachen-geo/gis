/**
 * Chapitre 6 — calculs purs : triangulation, couronnes, grilles, nuage simulé, maillage,
 * extraits de fichiers (octets, géoréférencement), adéquation à l’usage, cohérence avec site.ts.
 *   npm test   (node --test, sans dépendance)
 *
 * Le contenu (contenu/ch06.ts) et le site (site.ts) importent sans extension, comme Vite le
 * permet : un crochet de résolution ajoute « .ts » pour node.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { register } from "node:module";

register(
  "data:text/javascript," +
    encodeURIComponent(
      `export async function resolve(s, c, n) { try { return await n(s, c); } catch (e) { if ((s.startsWith(".") || s.startsWith("/")) && !/\\.[a-z]+$/i.test(s)) return n(s + ".ts", c); throw e; } }`,
    ),
);

const M = await import("../src/modules/drs/figures/ch06/modele.ts");
const F = await import("../src/modules/drs/figures/ch06/formats.ts");
const site = await import("../src/modules/drs/contenu/site.ts");
const ch06 = await import("../src/modules/drs/contenu/ch06.ts");
const { airePolygone, pt } = await import("../src/geometrie/plan.ts");

const proche = (a: number, b: number, tol: number, msg = "") => assert.ok(Math.abs(a - b) <= tol, `${msg} ${a} ≠ ${b} (± ${tol})`);
const SCENE = ch06.REPRESENTATIONS_DONNEES.scene;

// ───────────────────────────────────────────── Delaunay

function enveloppe(p: { x: number; y: number }[]) {
  const s = [...p].sort((a, b) => a.x - b.x || a.y - b.y);
  const cr = (o: any, a: any, b: any) => (a.x - o.x) * (b.y - o.y) - (a.y - o.y) * (b.x - o.x);
  const bas: any[] = [], haut: any[] = [];
  for (const q of s) { while (bas.length >= 2 && cr(bas[bas.length - 2], bas[bas.length - 1], q) <= 0) bas.pop(); bas.push(q); }
  for (const q of [...s].reverse()) { while (haut.length >= 2 && cr(haut[haut.length - 2], haut[haut.length - 1], q) <= 0) haut.pop(); haut.push(q); }
  return [...bas.slice(0, -1), ...haut.slice(0, -1)];
}

test("Delaunay : un carré donne deux triangles d’aire totale 1", () => {
  const p = [pt(0, 0), pt(1, 0), pt(1, 1), pt(0, 1)];
  const t = M.delaunay(p);
  assert.equal(t.length, 2);
  proche(t.reduce((s, [a, b, c]) => s + airePolygone([p[a], p[b], p[c]]), 0), 1, 1e-12);
});

test("Delaunay : cercles circonscrits vides, 2n − h − 2 triangles, aire de l’enveloppe convexe", () => {
  const r = M.aleatoire(42);
  const p = Array.from({ length: 150 }, () => pt(r() * 100, r() * 60));
  const t = M.delaunay(p);
  const h = enveloppe(p).length;
  assert.equal(t.length, 2 * p.length - h - 2);
  proche(t.reduce((s, [a, b, c]) => s + airePolygone([p[a], p[b], p[c]]), 0), airePolygone(enveloppe(p)), 1e-6, "aire");
  for (const [a, b, c] of t) {
    const A = p[a], B = p[b], C = p[c];
    assert.ok((B.x - A.x) * (C.y - A.y) - (B.y - A.y) * (C.x - A.x) > 0, "orientation antihoraire");
    const D = 2 * (A.x * (B.y - C.y) + B.x * (C.y - A.y) + C.x * (A.y - B.y));
    const a2 = A.x ** 2 + A.y ** 2, b2 = B.x ** 2 + B.y ** 2, c2 = C.x ** 2 + C.y ** 2;
    const ux = (a2 * (B.y - C.y) + b2 * (C.y - A.y) + c2 * (A.y - B.y)) / D, uy = (a2 * (C.x - B.x) + b2 * (A.x - C.x) + c2 * (B.x - A.x)) / D;
    const r2 = (A.x - ux) ** 2 + (A.y - uy) ** 2;
    for (let k = 0; k < p.length; k++) if (k !== a && k !== b && k !== c) assert.ok((p[k].x - ux) ** 2 + (p[k].y - uy) ** 2 >= r2 * (1 - 1e-9), "cercle vide");
  }
});

test("Delaunay : semis très allongés et grille régulière (points alignés, cocycliques)", () => {
  for (let graine = 1; graine <= 60; graine++) {
    const r = M.aleatoire(graine);
    const p = Array.from({ length: 20 + Math.floor(r() * 200) }, () => pt(r() * 100, r() * (graine % 3 ? 60 : 2)));
    assert.equal(M.delaunay(p).length, 2 * p.length - enveloppe(p).length - 2, `graine ${graine}`);
  }
  const g = [];
  for (let i = 0; i < 12; i++) for (let j = 0; j < 4; j++) g.push(pt(i * 2, j * 3));
  const t = M.delaunay(g);
  proche(t.reduce((s, [a, b, c]) => s + airePolygone([g[a], g[b], g[c]]), 0), 22 * 9, 1e-9, "aire de la grille");
  assert.ok(t.every(([a, b, c]) => airePolygone([g[a], g[b], g[c]]) > 1e-9), "aucun triangle plat");
});

test("TIN de la cour : le nombre de sommets demandé, une triangulation valide", () => {
  const { noeuds, triangles } = M.tinSurface(SCENE, 320);
  assert.equal(noeuds.length, 320);
  const f = SCENE.fenetre;
  proche(triangles.reduce((s, [a, b, c]) => s + airePolygone([noeuds[a], noeuds[b], noeuds[c]]), 0), (f.xmax - f.xmin) * (f.ymax - f.ymin), 1e-6, "le TIN couvre la fenêtre");
  const cime = Math.max(...noeuds.map((n) => n.z - M.altitudeSol(SCENE, n)));
  proche(cime, 12, 1e-9, "la cime de l’érable A est un sommet");
});

// ───────────────────────────────────────────── couronnes, grilles, maillage

test("couronne : l’aire du polygone converge vers l’aire exacte ; peu de sommets la sous-estiment", () => {
  for (const a of SCENE.arbres) {
    const ex = M.aireCouronneExacte(a);
    proche(airePolygone(M.contourCouronne(a, 2000)), ex, ex * 1e-4, a.id);
    assert.ok(airePolygone(M.contourCouronne(a, 6)) < airePolygone(M.contourCouronne(a, 48)));
    assert.ok(airePolygone(M.contourCouronne(a, 48)) < ex);
  }
  proche(M.aireCouronneExacte(SCENE.arbres[0]), Math.PI * 4.5 ** 2 * (1 + (0.08 ** 2 + 0.05 ** 2) / 2), 1e-9);
});

test("grille du MHC : la cime est conservée à toutes les résolutions ; l’aire est surestimée quand les cellules grossissent", () => {
  const ref = SCENE.arbres.reduce((s, a) => s + M.aireCouronneExacte(a), 0);
  const aires = [4, 2, 1, 0.5].map((c) => {
    const g = M.grilleMHC(SCENE, SCENE.fenetre, c);
    assert.equal(g.nx * c, 44);
    assert.equal(g.ny * c, 48);
    proche(Math.max(...g.valeurs), 12, 0.02, `cime à ${c} m`);
    return M.aireAuDessus(g, 2);
  });
  for (let i = 1; i < aires.length; i++) assert.ok(aires[i] < aires[i - 1], "l’aire diminue quand la grille s’affine");
  assert.ok(aires[0] > 1.5 * ref, "4 m : forte surestimation");
  proche(aires[3], ref, 0.12 * ref, "0,5 m : proche de la référence");
});

test("grille : cellule d’un point, centre de cellule, valeur au tronc de l’érable A", () => {
  const g = M.grilleMHC(SCENE, { xmin: 44.5, xmax: 56.5, ymin: 42.5, ymax: 54.5 }, 1);
  const c = M.celluleDe(g, site.ERABLE.position)!;
  assert.deepEqual(c, { col: 5, rang: 6 });
  assert.deepEqual(M.centreCellule(g, c.col, c.rang), pt(50, 48));
  proche(M.valeurCellule(g, c.col, c.rang), 12, 0.02);
  assert.equal(M.celluleDe(g, pt(0, 0)), null);
});

test("maillage : volume d’un cube unité ; volume de la couronne → ellipsoïde quand le maillage s’affine", () => {
  const cube = { sommets: [[0, 0, 0], [1, 0, 0], [1, 1, 0], [0, 1, 0], [0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]].map(([x, y, z]) => ({ x, y, z })), faces: [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]] };
  proche(M.volumeMaillage(cube), 1, 1e-12);
  const a = SCENE.arbres[0];
  const v = [6, 10, 16, 24, 96].map((n) => M.volumeMaillage(M.maillageArbre(a, 62, n).couronne));
  for (let i = 1; i < v.length; i++) assert.ok(v[i] > v[i - 1], "le volume croît avec la finesse");
  proche(v[4], M.volumeCouronneExact(a), 0.01 * M.volumeCouronneExact(a));
  assert.ok(v.every((x) => x > 0), "faces orientées vers l’extérieur");
});

test("vue axonométrique : faces avant visibles, faces arrière cachées", () => {
  const vue = { theta: 0, phi: Math.PI / 6 };
  const s = [{ x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }, { x: 1, y: 0, z: 1 }, { x: 0, y: 0, z: 1 }];
  assert.equal(M.faceVisible(vue, s, [0, 1, 2, 3]), true, "face sud, normale vers −y : vue depuis le sud");
  assert.equal(M.faceVisible(vue, s, [0, 3, 2, 1]), false);
  const p = M.projeter(vue, { x: 0, y: 10, z: 0 }, { x: 0, y: 0, z: 0 });
  assert.ok(p.p > 0, "le nord est plus loin");
});

// ───────────────────────────────────────────── nuage de points simulé

test("nuage lidar simulé : déterministe, classes 2/5/6, toit dans l’emprise, altitudes plausibles", () => {
  const a = M.nuageLidar(SCENE, 1), b = M.nuageLidar(SCENE, 1);
  assert.deepEqual(a, b);
  const e = SCENE.batiment.emprise;
  for (const r of a) {
    assert.ok([2, 5, 6].includes(r.classe));
    const sol = M.altitudeSol(SCENE, r);
    if (r.classe === 6) assert.ok(r.x >= e.xmin && r.x <= e.xmax && r.y >= e.ymin && r.y <= e.ymax);
    if (r.classe === 2) proche(r.z, sol, 0.05);
    if (r.classe === 5) assert.ok(r.z > sol + 1 && r.z <= sol + 12.01);
    assert.ok(r.retour >= 1 && r.retour <= r.nbRetours);
  }
  const c = M.compterClasses(M.nuageLidar(SCENE, 4));
  assert.ok(c[2] > c[5] && c[5] > 0 && c[6] > 0);
});

// ───────────────────────────────────────────── qualité et adéquation

test("adéquation à l’usage : âge des données, exigences « au plus » et « au moins »", () => {
  const { qualite, usages, dateUsage } = ch06.ANATOMIE.jeu;
  proche(M.ageEnAnnees("2024-09-18", "2026-09-18"), 2, 0.01);
  const u = (cle: string) => M.adequation(qualite, usages.find((x: any) => x.cle === cle)!.exigences, dateUsage);
  assert.equal(u("inventaire").adequat, true);
  assert.equal(u("tri").adequat, true);
  assert.equal(u("cloture").adequat, false);
  assert.equal(u("cloture").details.find((d) => d.cle === "position")!.ok, false);
  assert.equal(u("cloture").details.find((d) => d.cle === "hauteur")!.ok, null, "sans exigence");
  assert.equal(u("croissance").adequat, false);
  assert.equal(M.satisfait({ cle: "c", valeur: 100, sens: "auMoins" }, 100, dateUsage), true);
  assert.equal(M.satisfait({ cle: "c", valeur: 90, sens: "auMoins" }, 100, dateUsage), false);
});

// ───────────────────────────────────────────── formats : octets et cohérence

test("octets : entiers et réels petit-boutistes, en-tête de géométrie GeoPackage", () => {
  assert.deepEqual(F.octetsInt32(2949), ["85", "0B", "00", "00"]);
  assert.deepEqual(F.octetsDouble(1), ["00", "00", "00", "00", "00", "00", "F0", "3F"]);
  const blob = F.blobPointGPKG(2949, 246350, 5183948);
  assert.deepEqual(blob.slice(0, 2).map((g) => g.octets.join(" ")), ["47 50", "00 01"]);
  assert.equal(F.lireInt32(blob[2].octets), 2949);
  assert.deepEqual(blob[3].octets, ["01", "01", "00", "00", "00"]);
  assert.equal(F.lireDouble(blob[4].octets), 246350);
  assert.equal(F.lireDouble(blob[5].octets), 5183948);
  assert.equal(F.jourDeLAnnee("2024-09-17"), 261);
  assert.equal(F.jourDeLAnnee("2023-01-01"), 1);
});

test("les six formats décrivent le même érable A : positions concordantes avec site.ts", () => {
  const fichiers = F.tousLesFichiers(ch06.FORMATS.contexte);
  const ref = site.enMTM7(site.ERABLE.position);
  for (const id of ["csv", "gpkg", "geotiff"] as const) {
    proche(fichiers[id].lecture.E!, ref.E, 1e-6, id);
    proche(fichiers[id].lecture.N!, ref.N, 1e-6, id);
  }
  for (const id of ["geojson", "gpx"] as const) assert.ok(fichiers[id].lecture.ecart! < 0.1, `${id} : six décimales, moins de 10 cm`);
  assert.ok(fichiers.las.lecture.ecart! < 1, "LAS : retour le plus proche du tronc");
  assert.equal(fichiers["csv-adresse"].lecture.E, null, "référencement indirect : pas de coordonnées");
  assert.equal(fichiers["csv-adresse"].lecture.aireDesignee, 8000);
  // GeoJSON : longitude d’abord, et la même conversion que site.ts
  const g = site.enGeographique(site.ERABLE.position);
  const ligne = (fichiers.geojson.blocs[0] as any).lignes.find((l: any) => l.some((j: any) => j.cle === "gj-coord"));
  const nombres = ligne.filter((j: any) => /^-?\d+\.\d+$/.test(j.t)).map((j: any) => Number(j.t));
  assert.deepEqual(nombres, [Number(g.lon.toFixed(6)), Number(g.lat.toFixed(6))]);
  // GeoTIFF : point d’ancrage et SRC
  const tags = (fichiers.geotiff.blocs[0] as any).lignes.map((l: any) => l.map((j: any) => j.t).join(" = "));
  const ancre = site.enMTM7(pt(44.5, 54.5));
  assert.ok(tags.includes(`ModelTiepointTag (33922) = (0, 0, 0, ${ancre.E.toFixed(1)}, ${ancre.N.toFixed(1)}, 0)`));
  const cles = (fichiers.geotiff.blocs[1] as any).lignes.map((l: any) => l.map((j: any) => j.t).join(" = "));
  assert.ok(cles.includes("ProjectedCSTypeGeoKey (3072) = 2949"));
});

test("LAS : X = (E − décalage) / échelle, et le décodage le retrouve", () => {
  const o = site.ORIGINE_MTM7;
  const r = { x: 50.12, y: 47.54, z: 74.36, classe: 5 as const, intensite: 50, retour: 1, nbRetours: 1 };
  const q = F.enregistrementLAS(o, r);
  assert.deepEqual(q, { X: 5012, Y: 4754, Z: 7436 });
  const d = F.decoderLAS(o, q.X, q.Y, q.Z);
  proche(d.E, o.E + 50.12, 1e-6);
  proche(d.N, o.N + 47.54, 1e-6);
  proche(d.z, 74.36, 1e-9);
});

test("contenu : l’entité « érable A » reprend site.ts ; textes sans espace avant les signes doubles", () => {
  const a = ch06.ANATOMIE.jeu.entites.find((e: any) => e.cle === "arbre-A")!;
  assert.deepEqual(a.geometrie.sommets[0], site.ERABLE.position);
  assert.equal(a.valeurs.hauteur_m, site.ERABLE.hauteur);
  assert.equal(a.valeurs.date_mesure, site.ERABLE.dateMesure);
  assert.equal(ch06.ANATOMIE.jeu.epsg, 2949);
  const textes = JSON.stringify([ch06.chapitre, ch06.ANATOMIE, ch06.REPRESENTATIONS_DONNEES.representations, ch06.FORMATS.annotations]);
  assert.doesNotMatch(textes, / [:;?!»]/, "espace ordinaire devant une ponctuation double");
  assert.doesNotMatch(textes, /« /, "espace ordinaire après «");
  assert.ok(ch06.chapitre.presentation!.reduce((s: number, e: any) => s + e.duree, 0) === 30, "budget de présentation : 30 s");
});
