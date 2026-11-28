/**
 * Tests des calculs des chapitres 4 et 5 (src/modules/drs/figures/ch05/calculs.ts).   npm test
 * Les valeurs attendues viennent de la géométrie du site (contenu/site.ts : origine MTM 7 de la
 * borne B-0, érable A en (50 ; 48), allée, carroyage de 10 m) et des définitions des projections.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  localVersGeo, geoVersLocal, localVersMTM7, mtm7VersLocal, localVersUTM, utmVersLocal, celluleArrondi, versDMS, arrondi,
  azimutMeridien, graticuleLocale, quadrillageUTM, pointDepuisMesure, identifiantMailleTaille, lettresColonne, interpolerAdresse,
} from "../src/modules/drs/figures/ch05/calculs.ts";
import { abscisseCurviligne, distance, pt } from "../src/geometrie/plan.ts";

const O = { E: 246300, N: 5183900 };
const A = pt(50, 48);
const ALLEE = [pt(0, 52), pt(30, 52), pt(44, 56), pt(100, 56)];
const proche = (a: number, b: number, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol, `${a} ≠ ${b} (tolérance ${tol})`);

test("repère local ↔ MTM 7 : translation par l’origine de la borne B-0", () => {
  assert.deepEqual(localVersMTM7(A, O), { E: 246350, N: 5183948 });
  assert.deepEqual(mtm7VersLocal({ E: 246350, N: 5183948 }, O), A);
});

test("repère local → géographique → repère local : aller-retour au millimètre", () => {
  const g = localVersGeo(A, O);
  // l’érable A est dans la ville de Québec (≈ 46,79° N ; 71,27° O)
  proche(g.lat, 46.79252, 1e-5);
  proche(g.lon, -71.26563, 1e-5);
  const p = geoVersLocal(g, O);
  proche(p.x, A.x, 1e-3);
  proche(p.y, A.y, 1e-3);
});

test("UTM 19N : même position, autre couple de nombres ; aller-retour exact", () => {
  const u = localVersUTM(A, O);
  // la zone UTM 19 a son méridien central à 69° O : l’érable, à 71,27° O, a une abscisse bien inférieure à 500 000 m
  assert.ok(u.E > 300000 && u.E < 400000, `E = ${u.E}`);
  assert.ok(Math.abs(u.E - 246350) > 50000, "les couples MTM 7 et UTM 19N diffèrent");
  const p = utmVersLocal(u, O);
  proche(p.x, A.x, 1e-3);
  proche(p.y, A.y, 1e-3);
});

test("arrondi des degrés : la cellule des positions compatibles rétrécit d’un facteur 10 par décimale", () => {
  const g = localVersGeo(A, O);
  const c5 = celluleArrondi(g, 5, O), c4 = celluleArrondi(g, 4, O), c3 = celluleArrondi(g, 3, O);
  // 10⁻⁵ ° de latitude ≈ 1,11 m ; de longitude ≈ 0,76 m à 46,8° N
  proche(c5.nordSud, 1.112, 0.002);
  proche(c5.estOuest, 0.763, 0.002);
  proche(c4.nordSud / c5.nordSud, 10, 1e-3);
  proche(c3.estOuest / c4.estOuest, 10, 1e-3);
  // la position vraie est toujours dans la cellule de la valeur écrite
  for (const c of [c3, c4, c5]) {
    const xs = c.coins.map((p) => p.x), ys = c.coins.map((p) => p.y);
    assert.ok(A.x >= Math.min(...xs) - 0.05 && A.x <= Math.max(...xs) + 0.05 && A.y >= Math.min(...ys) - 0.05 && A.y <= Math.max(...ys) + 0.05);
  }
  // avec 3 décimales, la valeur écrite tombe à des dizaines de mètres de l’arbre
  assert.ok(distance(c3.ecrit_local, A) > 30);
  assert.equal(c5.ecrit.lat, arrondi(g.lat, 5));
});

test("degrés, minutes, secondes", () => {
  assert.deepEqual(versDMS(46.5), { d: 46, m: 30, s: 0 });
  assert.deepEqual(versDMS(-71.25), { d: 71, m: 15, s: 0 });
  const r = versDMS(46.79252053320661);
  assert.equal(r.d, 46);
  assert.equal(r.m, 47);
  proche(r.s, 33.07, 1e-9);
  // pas de « 60 secondes » après arrondi
  assert.deepEqual(versDMS(46.9999999), { d: 47, m: 0, s: 0 });
});

test("convergence des méridiens en MTM 7 : à l’ouest du méridien central, le nord géographique penche vers l’est", () => {
  const c = azimutMeridien(A, O);
  // γ ≈ (λ − λ0) · sin φ = (−71,266 + 70,5) × sin 46,79° ≈ −0,558° : le méridien fait +0,558° avec le nord du quadrillage
  proche(c, 0.558, 0.002);
  const g = localVersGeo(A, O);
  const { meridien, parallele } = graticuleLocale(g, 0.001, O);
  // le méridien passe par l’arbre
  proche(meridien[4].x, A.x, 1e-3);
  proche(meridien[4].y, A.y, 1e-3);
  proche(parallele[4].x, A.x, 1e-3);
});

test("quadrillage UTM : lignes légèrement tournées par rapport aux axes du site", () => {
  const q = quadrillageUTM({ xmin: 0, xmax: 100, ymin: 0, ymax: 80 }, 20, O);
  assert.ok(q.E.length >= 4 && q.N.length >= 3);
  for (const l of q.E) {
    assert.equal(l.valeur % 20, 0);
    const [a, b] = l.ligne;
    const angle = (Math.atan2(b.x - a.x, b.y - a.y) * 180) / Math.PI;
    // écart de convergence entre UTM 19 (69° O) et MTM 7 (70,5° O) : environ 1,1°
    assert.ok(Math.abs(angle) > 0.9 && Math.abs(angle) < 1.3, `angle ${angle}`);
  }
});

test("référencement linéaire : la mesure et le décalage enregistrés redonnent l’érable A", () => {
  const { abscisse, decalage } = abscisseCurviligne(ALLEE, A);
  proche(abscisse, 30 + Math.hypot(14, 4) + 6, 1e-9);
  assert.equal(decalage, -8); // à droite dans le sens de la mesure
  const { pied, position } = pointDepuisMesure(ALLEE, abscisse, decalage);
  proche(pied.x, 50, 1e-9);
  proche(pied.y, 56, 1e-9);
  proche(position.x, A.x, 1e-9);
  proche(position.y, A.y, 1e-9);
  // à gauche, sur le premier tronçon
  const g = pointDepuisMesure(ALLEE, 10, 3).position;
  proche(g.x, 10, 1e-9);
  proche(g.y, 55, 1e-9);
});

test("identifiants de maille : convention de site.ts (10 m), limites semi-ouvertes, autres tailles", () => {
  assert.equal(identifiantMailleTaille(A, 10).id, "F5");
  assert.equal(identifiantMailleTaille(A, 5).id, "K10");
  assert.equal(identifiantMailleTaille(A, 20).id, "C3");
  // un point sur une limite appartient à la maille de l’est et du nord
  assert.equal(identifiantMailleTaille(pt(40, 40), 10).id, "E5");
  assert.equal(identifiantMailleTaille(pt(39.999, 39.999), 10).id, "D4");
  assert.equal(identifiantMailleTaille(pt(0, 0), 10).id, "A1");
  assert.deepEqual([lettresColonne(0), lettresColonne(25), lettresColonne(26), lettresColonne(27)], ["A", "Z", "AA", "AB"]);
});

test("géocodage par interpolation : le numéro est placé au prorata de la plage du tronçon", () => {
  const p = interpolerAdresse(pt(-85, -9), pt(185, -9), 1100, 1298, 1200);
  proche(p.x, -85 + (270 * 100) / 198, 1e-9);
  proche(p.y, -9, 1e-9);
  const debut = interpolerAdresse(pt(0, 0), pt(100, 0), 1100, 1300, 1100);
  assert.deepEqual(debut, pt(0, 0));
});
