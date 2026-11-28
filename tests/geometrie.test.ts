/**
 * Tests des calculs géométriques.   npm test   (node --test, sans dépendance)
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  pt, distance, distancePointRect, pointLePlusProcheRect, dansRect, disqueIntersecteRect, distanceRects, rectsAdjacents, rectsSeTouchent,
  azimut, directionCardinale, coordonneesDans, positionDepuis, airePolygone, dansPolygone, polygoneCercle, segmentsSeCoupent,
  polyligneIntersecteRect, longueurPolyligne, pointLeLong, abscisseCurviligne, composantesConnexes, plusCourtChemin, tamponRect,
} from "../src/geometrie/plan.ts";
import { analyser, exposition, conclusionAvecIncertitude, type Arbre } from "../src/geometrie/exposition.ts";

const ECOLE = { xmin: 40, xmax: 60, ymin: 30, ymax: 40 };
const ARBRES: Arbre[] = [
  { id: "A", essence: "érable", hauteur: 12, position: pt(50, 48) },
  { id: "B", essence: "érable", hauteur: 12, position: pt(50, 65) },
  { id: "C", essence: "chêne", hauteur: 6, position: pt(70, 30) },
];
const proche = (a: number, b: number, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, `${a} ≠ ${b}`);

test("scénario initial du laboratoire : distances et conclusions attendues", () => {
  const [a, b, c] = analyser(ARBRES, ECOLE);
  proche(a.distance, 8);
  proche(b.distance, 25);
  proche(c.distance, 10);
  assert.equal(a.atteintePossible, true);
  assert.equal(b.atteintePossible, false);
  assert.equal(c.atteintePossible, false);
  assert.deepEqual(a.pointProche, pt(50, 40));
  assert.deepEqual(c.pointProche, pt(60, 30));
  proche(a.marge, 4);
});

test("un contact exact sur la limite compte comme une intersection", () => {
  const r = exposition({ id: "X", essence: "érable", hauteur: 8, position: pt(50, 48) }, ECOLE);
  proche(r.distance, 8);
  assert.equal(r.atteintePossible, true);
  assert.equal(disqueIntersecteRect(pt(66, 30), 6, ECOLE), true);
  assert.equal(disqueIntersecteRect(pt(66.0001, 30), 6, ECOLE), false);
});

test("distance à un coin : distance euclidienne, pas la somme des écarts", () => {
  proche(distancePointRect(pt(63, 44), ECOLE), 5);
  assert.deepEqual(pointLePlusProcheRect(pt(63, 44), ECOLE), pt(60, 40));
});

test("un point dans le bâtiment ou sur son contour est à distance nulle", () => {
  proche(distancePointRect(pt(45, 35), ECOLE), 0);
  proche(distancePointRect(pt(40, 33), ECOLE), 0);
  assert.equal(dansRect(pt(60, 40), ECOLE), true);
  assert.equal(dansRect(pt(60.001, 40), ECOLE), false);
});

test("les résultats suivent les modifications des données", () => {
  const deplace = analyser([{ ...ARBRES[1], position: pt(50, 51) }], ECOLE)[0];
  proche(deplace.distance, 11);
  assert.equal(deplace.atteintePossible, true);
  const plusGrand = analyser([{ ...ARBRES[2], hauteur: 10 }], ECOLE)[0];
  assert.equal(plusGrand.atteintePossible, true);
  const plusPetit = analyser([{ ...ARBRES[0], hauteur: 7.9 }], ECOLE)[0];
  assert.equal(plusPetit.atteintePossible, false);
});

test("incertitudes : conclusion certaine, exclue ou incertaine", () => {
  const [a, b, c] = analyser(ARBRES, ECOLE);
  assert.equal(conclusionAvecIncertitude(a, 1, 1), "certaine");
  assert.equal(conclusionAvecIncertitude(b, 2, 2), "exclue");
  assert.equal(conclusionAvecIncertitude(c, 3, 2), "incertaine");
  assert.equal(conclusionAvecIncertitude(a, 3, 2), "incertaine");
});

test("rectangles : distance, contact, adjacence", () => {
  const r1 = { xmin: 0, xmax: 10, ymin: 0, ymax: 10 };
  proche(distanceRects(r1, { xmin: 13, xmax: 20, ymin: 14, ymax: 20 }), 5);
  assert.equal(rectsAdjacents(r1, { xmin: 10, xmax: 20, ymin: 2, ymax: 8 }), true);
  assert.equal(rectsAdjacents(r1, { xmin: 10, xmax: 20, ymin: 10, ymax: 20 }), false, "contact par un coin seulement");
  assert.equal(rectsSeTouchent(r1, { xmin: 10, xmax: 20, ymin: 10, ymax: 20 }), true);
  assert.equal(rectsAdjacents(r1, { xmin: 5, xmax: 15, ymin: 0, ymax: 10 }), false, "chevauchement");
});

test("direction : azimut depuis le nord, sens horaire", () => {
  proche(azimut(pt(0, 0), pt(0, 25)), 0);
  proche(azimut(pt(0, 0), pt(25, 0)), 90);
  proche(azimut(pt(0, 0), pt(-1, -1)), 225);
  assert.equal(directionCardinale(azimut(pt(50, 48), pt(50, 40))), "sud");
  assert.equal(directionCardinale(azimut(pt(0, 0), pt(10, 10))), "nord-est");
});

test("changement de repère : mêmes coordonnées, autre position ; même position, autres coordonnées", () => {
  const O1 = pt(0, 0), O2 = pt(20, 10);
  const c = pt(30, 25);
  assert.deepEqual(positionDepuis(c, O1), pt(30, 25));
  assert.deepEqual(positionDepuis(c, O2), pt(50, 35));
  const P = pt(30, 25);
  assert.deepEqual(coordonneesDans(P, O2), pt(10, 15));
  assert.deepEqual(positionDepuis(coordonneesDans(P, O2), O2), P);
  proche(distance(positionDepuis(c, O1), positionDepuis(c, O2)), Math.hypot(20, 10));
});

test("polygones : aire, appartenance, cercle approché", () => {
  proche(airePolygone([pt(0, 0), pt(4, 0), pt(4, 3), pt(0, 3)]), 12);
  assert.equal(dansPolygone(pt(1, 1), [pt(0, 0), pt(4, 0), pt(4, 3), pt(0, 3)]), true);
  assert.equal(dansPolygone(pt(5, 1), [pt(0, 0), pt(4, 0), pt(4, 3), pt(0, 3)]), false);
  const aire = airePolygone(polygoneCercle(pt(0, 0), 10, 360));
  assert.ok(Math.abs(aire - Math.PI * 100) / (Math.PI * 100) < 0.001);
  const t = airePolygone(tamponRect(ECOLE, 2, 90));
  proche(t, 200 + 2 * 2 * (20 + 10) + Math.PI * 4, 0.05);
});

test("segments et polylignes", () => {
  assert.equal(segmentsSeCoupent(pt(0, 0), pt(10, 10), pt(0, 10), pt(10, 0)), true);
  assert.equal(segmentsSeCoupent(pt(0, 0), pt(10, 0), pt(0, 1), pt(10, 1)), false);
  assert.equal(segmentsSeCoupent(pt(0, 0), pt(10, 0), pt(10, 0), pt(10, 5)), true, "contact à une extrémité");
  assert.equal(polyligneIntersecteRect([pt(30, 35), pt(70, 35)], ECOLE), true);
  assert.equal(polyligneIntersecteRect([pt(30, 45), pt(70, 45)], ECOLE), false);
  const chemin = [pt(0, 0), pt(30, 0), pt(30, 40)];
  proche(longueurPolyligne(chemin), 70);
  assert.deepEqual(pointLeLong(chemin, 50), pt(30, 20));
  const a = abscisseCurviligne(chemin, pt(26, 20));
  proche(a.abscisse, 50);
  proche(a.decalage, 4, 1e-9);
});

test("réseau : composantes connexes et plus court chemin", () => {
  assert.equal(composantesConnexes(5, [[0, 1], [1, 2], [3, 4]]).length, 2);
  const c = plusCourtChemin(4, [[0, 1, 5], [1, 2, 5], [0, 2, 12], [2, 3, 1]], 0, 3)!;
  proche(c.longueur, 11);
  assert.deepEqual(c.sommets, [0, 1, 2, 3]);
  assert.equal(plusCourtChemin(3, [[0, 1, 1]], 0, 2), null);
});
