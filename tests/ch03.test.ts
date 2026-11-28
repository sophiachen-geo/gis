/**
 * Chapitre 3 — logique du laboratoire de coordonnées (Fig. 3.3).   npm test
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { lireLabo, deplacerOrigine, remplir } from "../src/modules/drs/figures/ch03/labo.ts";
import { pt, distance } from "../src/geometrie/plan.ts";

const A = pt(50, 48);
const O1 = pt(0, 0);
const O2 = pt(30, 20);
const proche = (a: number, b: number, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, `${a} ≠ ${b}`);

test("lecture dans le repère d’enregistrement : coordonnées enregistrées, position de l’objet", () => {
  for (const conserver of ["coordonnees", "position"] as const) {
    const l = lireLabo(A, [O1, O2], 0, conserver);
    assert.deepEqual(l.enregistrees, pt(50, 48));
    assert.deepEqual(l.lues, pt(50, 48));
    assert.deepEqual(l.position, A);
    assert.equal(l.recalculees, false);
    assert.equal(l.deplacee, false);
    proche(l.ecart, 0);
  }
});

test("scénario initial, coordonnées conservées : (50 ; 48) lues dans le repère 2 désignent (80 ; 68), à √1300 m", () => {
  const l = lireLabo(A, [O1, O2], 1, "coordonnees");
  assert.deepEqual(l.lues, pt(50, 48));
  assert.deepEqual(l.position, pt(80, 68));
  assert.deepEqual(l.decalage, pt(30, 20));
  assert.equal(l.deplacee, true);
  assert.equal(l.recalculees, false);
  proche(l.ecart, Math.sqrt(1300));
});

test("scénario initial, position conservée : l’érable A a pour coordonnées (20 ; 28) dans le repère 2", () => {
  const l = lireLabo(A, [O1, O2], 1, "position");
  assert.deepEqual(l.lues, pt(20, 28));
  assert.deepEqual(l.position, A);
  assert.equal(l.recalculees, true);
  assert.equal(l.deplacee, false);
});

test("déplacer l’origine du repère de lecture : la position suit (coordonnées conservées) ou les coordonnées changent (position conservée)", () => {
  const O2b = deplacerOrigine(O2, 5, -3, { xmin: -10, xmax: 100, ymin: -8, ymax: 85 });
  assert.deepEqual(O2b, pt(35, 17));
  assert.deepEqual(lireLabo(A, [O1, O2b], 1, "coordonnees").position, pt(85, 65));
  assert.deepEqual(lireLabo(A, [O1, O2b], 1, "position").lues, pt(15, 31));
  // déplacer l’origine du repère 1 change la donnée enregistrée (l’objet ne bouge pas)
  assert.deepEqual(lireLabo(A, [pt(10, 0), O2], 0, "coordonnees").enregistrees, pt(40, 48));
});

test("les deux principes, pour des origines quelconques", () => {
  const cas = [[pt(0, 0), pt(30, 20)], [pt(-7, 12), pt(55, -3)], [pt(12.5, 40), pt(12.5, 41)], [pt(90, 80), pt(-10, -8)]] as const;
  for (const [o1, o2] of cas) {
    // 1. mêmes coordonnées, repères différents → positions différentes, écart = distance entre les origines
    const c = lireLabo(A, [o1, o2], 1, "coordonnees");
    assert.deepEqual(c.lues, c.enregistrees);
    assert.equal(c.deplacee, true);
    proche(c.ecart, distance(o1, o2));
    // 2. même position, repères différents → coordonnées différentes, différence = o1 − o2
    const p = lireLabo(A, [o1, o2], 1, "position");
    assert.deepEqual(p.position, A);
    proche(p.lues.x - p.enregistrees.x, o1.x - o2.x);
    proche(p.lues.y - p.enregistrees.y, o1.y - o2.y);
  }
  // origines confondues : un seul repère, rien ne change
  const z = lireLabo(A, [O2, O2], 1, "coordonnees");
  assert.equal(z.deplacee, false);
  assert.deepEqual(z.position, A);
});

test("déplacerOrigine : arrondi au pas et bornage aux limites", () => {
  const lim = { xmin: -10, xmax: 100, ymin: -8, ymax: 85 };
  assert.deepEqual(deplacerOrigine(pt(0, 0), 0.4, 0.6, lim), pt(0, 1));
  assert.deepEqual(deplacerOrigine(pt(95, 80), 10, 10, lim), pt(100, 85));
  assert.deepEqual(deplacerOrigine(pt(-5, -5), -10, -10, lim), pt(-10, -8));
});

test("remplir : les modèles du contenu reçoivent les valeurs calculées", () => {
  assert.equal(remplir("à {d} de {nom}", { d: "36,1 m", nom: "l’érable A" }), "à 36,1 m de l’érable A");
  assert.equal(remplir("{inconnu} reste", {}), "{inconnu} reste");
});
