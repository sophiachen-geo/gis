/**
 * Chapitre 8 — logique du laboratoire SIG (état, réducteur, recalcul).   npm test
 * Les valeurs du scénario sont celles du brief (imposées) ; site.ts les reprend telles quelles.
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  etatInitial, reduire, produire, contraindre, contraindreHauteur, comparer, accrocher, segmentMesure, modifications,
  appliquerRevelation, contactExact, ETAPE_ANALYSE, ETAPE_PREDICTION, MAX_MESURES, type EtatLabo, type Action, type Scenario,
} from "../src/modules/drs/figures/ch08/labo.ts";

const SCENARIO: Scenario = {
  batiment: { xmin: 40, xmax: 60, ymin: 30, ymax: 40 },
  vue: { xmin: 20, xmax: 90, ymin: 15, ymax: 80 },
  arbres: [
    { id: "A", essence: "érable", hauteur: 12, position: { x: 50, y: 48 } },
    { id: "B", essence: "érable", hauteur: 12, position: { x: 50, y: 65 } },
    { id: "C", essence: "chêne", hauteur: 6, position: { x: 70, y: 30 } },
  ],
};
const proche = (a: number, b: number, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, `${a} ≠ ${b}`);
const suite = (e: EtatLabo, ...actions: Action[]) => actions.reduce(reduire, e);
/** Prédiction enregistrée, zones tampons générées, intersection exécutée. */
const analyse = (e = etatInitial(SCENARIO)) =>
  suite(e, { type: "predire", id: "A", valeur: true }, { type: "predire", id: "B", valeur: false }, { type: "predire", id: "C", valeur: true }, { type: "enregistrerPrediction" }, { type: "tampons" }, { type: "analyser" });
const resultat = (e: EtatLabo, id: string) => produire(e).resultats!.find((r) => r.id === id)!;

test("état initial : données du scénario, rien de calculé", () => {
  const e = etatInitial(SCENARIO);
  assert.equal(e.arbres.length, 3);
  assert.notEqual(e.arbres[0], SCENARIO.arbres[0], "copie, pas la donnée d’origine");
  const p = produire(e);
  assert.equal(p.tampons, null);
  assert.equal(p.resultats, null);
  assert.equal(e.selection, "A");
});

test("scénario initial : A 8 m / 12 m possible, B 25 m non, C 10 m / 6 m non", () => {
  const e = analyse();
  const [a, b, c] = produire(e).resultats!;
  proche(a.distance, 8); proche(a.marge, 4); assert.equal(a.atteintePossible, true);
  proche(b.distance, 25); proche(b.marge, -13); assert.equal(b.atteintePossible, false);
  proche(c.distance, 10); proche(c.marge, -4); assert.equal(c.atteintePossible, false);
  const t = produire(e).tampons!;
  assert.deepEqual(t.map((x) => x.rayon), [12, 12, 6], "rayon des zones tampons = hauteur");
});

test("la séquence : pas d’analyse avant une prédiction complète", () => {
  let e = etatInitial(SCENARIO);
  e = reduire(e, { type: "tampons" });
  assert.equal(e.tampons, false, "zones tampons refusées avant la prédiction");
  e = reduire(e, { type: "etape", etape: ETAPE_ANALYSE });
  assert.equal(e.etape, ETAPE_PREDICTION, "l’étape Analyse est verrouillée");
  e = suite(e, { type: "predire", id: "A", valeur: true }, { type: "enregistrerPrediction" });
  assert.equal(e.predictionFaite, false, "prédiction incomplète");
  e = suite(e, { type: "predire", id: "B", valeur: true }, { type: "predire", id: "C", valeur: false }, { type: "enregistrerPrediction" });
  assert.equal(e.predictionFaite, true);
  assert.equal(e.etape, ETAPE_ANALYSE);
  e = reduire(e, { type: "analyser" });
  assert.equal(e.analyse, false, "l’intersection exige la couche des zones tampons");
  e = suite(e, { type: "tampons" }, { type: "analyser" });
  assert.equal(e.analyse, true);
  e = reduire(e, { type: "predire", id: "A", valeur: false });
  assert.equal(e.prediction.A, true, "la prédiction enregistrée ne change plus");
});

test("déplacer B en (50 ; 51) : 11 m ≤ 12 m, atteinte possible (recalcul)", () => {
  const e = reduire(analyse(), { type: "deplacer", id: "B", position: { x: 50.2, y: 50.8 } });
  assert.deepEqual(e.arbres[1].position, { x: 50, y: 51 }, "accrochage au mètre");
  const b = resultat(e, "B");
  proche(b.distance, 11);
  assert.equal(b.atteintePossible, true);
  assert.equal(produire(e).tampons![1].centre.y, 51, "la zone tampon suit l’arbre");
});

test("flèches du clavier : 1 m, Maj = 10 m", () => {
  let e = analyse();
  e = reduire(e, { type: "decaler", id: "B", dx: 0, dy: -10 });
  e = suite(e, ...Array.from({ length: 4 }, () => ({ type: "decaler", id: "B", dx: 0, dy: -1 }) as Action));
  assert.deepEqual(e.arbres[1].position, { x: 50, y: 51 });
  proche(resultat(e, "B").distance, 11);
});

test("hauteur de C à 10 m : atteinte possible ; bornes et arrondi", () => {
  let e = reduire(analyse(), { type: "hauteur", id: "C", hauteur: 10 });
  const c = resultat(e, "C");
  proche(c.marge, 0);
  assert.equal(c.atteintePossible, true);
  assert.equal(contactExact(c), true);
  e = reduire(e, { type: "hauteur", id: "C", hauteur: 9.9 });
  assert.equal(resultat(e, "C").atteintePossible, false);
  assert.equal(contraindreHauteur(-3), 0.5);
  assert.equal(contraindreHauteur(99), 40);
  assert.equal(contraindreHauteur(7.04), 7);
  assert.equal(reduire(e, { type: "hauteur", id: "C", hauteur: NaN }), e);
});

test("cas limite : distance = hauteur compte comme une intersection", () => {
  const e = reduire(analyse(), { type: "deplacer", id: "C", position: { x: 66, y: 30 } });
  const c = resultat(e, "C");
  proche(c.distance, 6);
  assert.equal(c.atteintePossible, true);
  assert.deepEqual(c.pointProche, { x: 60, y: 30 });
});

test("un arbre ne peut pas entrer dans le bâtiment ni sortir de la vue", () => {
  assert.deepEqual(contraindre({ x: 50, y: 39 }, SCENARIO), { x: 50, y: 40 }, "ramené sur le côté nord");
  assert.deepEqual(contraindre({ x: 41, y: 35 }, SCENARIO), { x: 40, y: 35 }, "ramené sur le côté ouest");
  assert.deepEqual(contraindre({ x: 200, y: -5 }, SCENARIO), { x: 90, y: 15 });
  let e = suite(analyse(), { type: "deplacer", id: "A", position: { x: 50, y: 41 } }, { type: "decaler", id: "A", dx: 0, dy: -1 }, { type: "decaler", id: "A", dx: 0, dy: -1 });
  assert.deepEqual(e.arbres[0].position, { x: 50, y: 40 });
  proche(resultat(e, "A").distance, 0);
});

test("réinitialiser : les données et les résultats initiaux reviennent, l’analyse reste active", () => {
  let e = suite(analyse(), { type: "deplacer", id: "B", position: { x: 50, y: 51 } }, { type: "hauteur", id: "C", hauteur: 10 }, { type: "mesureArbre", id: "A" });
  assert.equal(modifications(e, "B").position, true);
  assert.equal(modifications(e, "C").hauteur, true);
  e = reduire(e, { type: "reinitialiser" });
  assert.deepEqual(e.arbres, SCENARIO.arbres);
  assert.equal(e.mesures.length, 0);
  assert.equal(e.analyse, true);
  assert.deepEqual(produire(e).resultats!.map((r) => [r.distance, r.atteintePossible]), [[8, true], [25, false], [10, false]]);
  assert.equal(modifications(e, "B").position, false);
});

test("comparaison prédiction / résultat", () => {
  const e = analyse();
  const c = comparer(e.prediction, produire(e).resultats!);
  assert.deepEqual(c.map((x) => x.conforme), [true, true, false]);
});

test("mesures : deux points, arbre → bâtiment (suit l’arbre), accrochage", () => {
  let e = etatInitial(SCENARIO);
  e = suite(e, { type: "outil", outil: "mesure" }, { type: "pointMesure", p: { x: 50, y: 48 } }, { type: "pointMesure", p: { x: 70, y: 30 } });
  const libre = segmentMesure(e.mesures[0], e)!;
  proche(libre.longueur, Math.hypot(20, 18));
  e = suite(e, { type: "mesureArbre", id: "C" }, { type: "deplacer", id: "C", position: { x: 66, y: 30 } });
  proche(segmentMesure(e.mesures[1], e)!.longueur, 6);
  for (let i = 0; i < 6; i++) e = suite(e, { type: "pointMesure", p: { x: 20 + i, y: 20 } }, { type: "pointMesure", p: { x: 20 + i, y: 30 } });
  assert.equal(e.mesures.filter((m) => m.type === "libre").length, MAX_MESURES);
  assert.equal(e.mesures.filter((m) => m.type === "arbre").length, 1);
  assert.deepEqual(accrocher({ x: 50.6, y: 47.7 }, e, 1).point, { x: 50, y: 48 });
  assert.equal(accrocher({ x: 60.4, y: 40.3 }, e, 1).cible, "coin");
  assert.deepEqual(accrocher({ x: 52.2, y: 40.6 }, e, 1), { point: { x: 52.2, y: 40 }, cible: "bord" });
  assert.deepEqual(accrocher({ x: 33.3, y: 22.8 }, e, 1).point, { x: 33.5, y: 23 });
});

test("présentation : la révélation impose l’étape, les traitements et la modification", () => {
  let e = reduire(etatInitial(SCENARIO), { type: "deplacer", id: "A", position: { x: 30, y: 70 } });
  e = appliquerRevelation(e, { etape: 4, tampons: true });
  assert.deepEqual(e.arbres, SCENARIO.arbres, "les données reviennent au scénario");
  assert.equal(produire(e).resultats, null);
  e = appliquerRevelation(e, { etape: 5, analyse: true, modification: { id: "B", position: { x: 50, y: 51 } } });
  assert.equal(e.tampons, true);
  proche(resultat(e, "B").distance, 11);
  assert.equal(e.selection, "B");
});
