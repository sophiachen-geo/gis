/**
 * Chapitre 9 — défi de qualité des données et chaîne des notions.   npm test
 * Chaque problème de qualité, seul puis combiné, et son effet sur les conclusions A, B, C (D).
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { evaluer, reconstruire, expositionMulti, decouperParRect, partieAPortee, PROBLEMES, type ParametresProblemes, type Actifs, type JeuDeDonnees } from "../src/modules/drs/figures/ch09/qualite.ts";
import { airePolygone, sommetsRect } from "../src/geometrie/plan.ts";

const JEU: JeuDeDonnees = {
  arbres: [
    { id: "A", essence: "érable", hauteur: 12, position: { x: 50, y: 48 } },
    { id: "B", essence: "érable", hauteur: 12, position: { x: 50, y: 65 } },
    { id: "C", essence: "chêne", hauteur: 6, position: { x: 70, y: 30 } },
  ],
  batiment: { xmin: 40, xmax: 60, ymin: 30, ymax: 40 },
};
/** Mêmes valeurs fictives que le contenu du chapitre 9. */
const P: ParametresProblemes = {
  annees: 10,
  croissance: { érable: 0.3, chêne: 0.4 },
  arbreManquant: { id: "D", essence: "frêne", hauteur: 14, position: { x: 28, y: 34 } },
  decalage: { x: 2, y: 6 },
  annexe: { xmin: 60, xmax: 65, ymin: 31, ymax: 37 },
  ep: 5,
  eh: 2,
};
const proche = (a: number, b: number, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol, `${a} ≠ ${b}`);
const conclusions = (actifs: Actifs, p = P) => Object.fromEntries(evaluer(JEU, actifs, p).lignes.map((l) => [l.id, l.scenario.conclusion]));
const origines = (actifs: Actifs) => Object.fromEntries(evaluer(JEU, actifs, P).lignes.map((l) => [l.id, l.original?.conclusion ?? null]));

test("sans problème : le résultat du chapitre 8 (A possible, B et C exclus), identique des deux côtés", () => {
  const { lignes } = evaluer(JEU, {}, P);
  assert.deepEqual(conclusions({}), { A: "certaine", B: "exclue", C: "exclue" });
  assert.deepEqual(origines({}), { A: "certaine", B: "exclue", C: "exclue" });
  assert.ok(lignes.every((l) => !l.change));
  proche(lignes[0].scenario.resultat.distance, 8);
  proche(lignes[1].scenario.resultat.distance, 25);
  proche(lignes[2].scenario.resultat.distance, 10);
});

test("le résultat d’origine ne dépend jamais des problèmes activés", () => {
  const tous = Object.fromEntries(PROBLEMES.map((p) => [p, true])) as Actifs;
  assert.deepEqual(origines(tous), { A: "certaine", B: "exclue", C: "exclue", D: null });
});

test("hauteurs périmées (10 ans) : les arbres ont grandi, C atteint l’école par contact", () => {
  const s = reconstruire(JEU, { hauteursPerimees: true }, P);
  proche(s.arbres[0].hauteur, 15);
  proche(s.arbres[2].hauteur, 10);
  assert.deepEqual(conclusions({ hauteursPerimees: true }), { A: "certaine", B: "exclue", C: "certaine" });
  // 9 ans ne suffisent pas : 9,6 m < 10 m
  assert.equal(conclusions({ hauteursPerimees: true }, { ...P, annees: 9 }).C, "exclue");
});

test("arbre manquant : D, absent de l’inventaire, pourrait atteindre l’école", () => {
  const { lignes } = evaluer(JEU, { arbreManquant: true }, P);
  const d = lignes.find((l) => l.id === "D")!;
  assert.equal(d.original, null);
  assert.equal(d.scenario.conclusion, "certaine");
  proche(d.scenario.resultat.distance, 12);
  assert.ok(d.change);
  assert.deepEqual(conclusions({ arbreManquant: true }), { A: "certaine", B: "exclue", C: "exclue", D: "certaine" });
});

test("repère erroné : décalage systématique de (2 ; 6) m, A passe de possible à exclu", () => {
  const s = reconstruire(JEU, { repereErrone: true }, P);
  assert.deepEqual(s.arbres[0].position, { x: 52, y: 54 });
  assert.deepEqual(s.arbres[0].enregistre!.position, { x: 50, y: 48 });
  assert.deepEqual(conclusions({ repereErrone: true }), { A: "exclue", B: "exclue", C: "exclue" });
  proche(evaluer(JEU, { repereErrone: true }, P).lignes[0].scenario.resultat.distance, 14);
});

test("incertitude de position ± 5 m : A et C deviennent incertains, B reste exclu", () => {
  assert.deepEqual(conclusions({ incertitudePosition: true }), { A: "incertaine", B: "exclue", C: "incertaine" });
  // ± 4 m : A reste certain (marge de 4 m, contact compris), C devient incertain (10 − 4 = 6)
  assert.deepEqual(conclusions({ incertitudePosition: true }, { ...P, ep: 4 }), { A: "certaine", B: "exclue", C: "incertaine" });
  // ± 3 m : aucune conclusion ne change
  assert.deepEqual(conclusions({ incertitudePosition: true }, { ...P, ep: 3 }), { A: "certaine", B: "exclue", C: "exclue" });
  const a = evaluer(JEU, { incertitudePosition: true }, P).lignes[0].scenario;
  proche(a.rayonMin, 7);
  proche(a.rayonMax, 17);
});

test("emprise périmée : l’annexe non relevée met C à 5,1 m de l’école", () => {
  const { lignes } = evaluer(JEU, { emprisePerimee: true }, P);
  const c = lignes[2].scenario.resultat;
  proche(c.distance, Math.hypot(5, 1));
  assert.equal(c.emprise, 1);
  assert.deepEqual(c.pointProche, { x: 65, y: 31 });
  assert.deepEqual(conclusions({ emprisePerimee: true }), { A: "certaine", B: "exclue", C: "certaine" });
  assert.equal(lignes[0].scenario.resultat.emprise, 0);
});

test("incertitude de hauteur ± 2 m : aucune conclusion ne change ; ± 4,5 m : A et C incertains", () => {
  assert.deepEqual(conclusions({ incertitudeHauteur: true }), { A: "certaine", B: "exclue", C: "exclue" });
  assert.deepEqual(conclusions({ incertitudeHauteur: true }, { ...P, eh: 4.5 }), { A: "incertaine", B: "exclue", C: "incertaine" });
});

test("problèmes combinés : les effets se composent", () => {
  assert.deepEqual(conclusions({ hauteursPerimees: true, repereErrone: true }), { A: "certaine", B: "exclue", C: "exclue" }); // 14 m ≤ 15 m ; C : 12 m > 10 m
  const tous = Object.fromEntries(PROBLEMES.map((p) => [p, true])) as Actifs;
  assert.deepEqual(conclusions(tous), { A: "incertaine", B: "exclue", C: "incertaine", D: "incertaine" });
});

test("distance à une emprise composée : la plus proche des parties", () => {
  const r = expositionMulti(JEU.arbres[2], [JEU.batiment, P.annexe]);
  assert.equal(r.emprise, 1);
  assert.equal(r.atteintePossible, true);
});

test("chaîne des notions : partie de l’emprise à portée de A et secteur de chute", () => {
  const { aire, secteur, polygone } = partieAPortee(JEU.arbres[0], JEU.batiment);
  // segment circulaire de rayon 12 coupé à 8 m du centre : r² acos(d/r) − d √(r² − d²)
  const attendu = 144 * Math.acos(8 / 12) - 8 * Math.sqrt(144 - 64);
  proche(aire, attendu, 0.05);
  const demi = (Math.acos(8 / 12) * 180) / Math.PI;
  proche(secteur!.ouverture, 2 * demi, 0.05);
  proche(secteur!.debut, 180 - demi, 0.05);
  proche(secteur!.fin, 180 + demi, 0.05);
  assert.ok(polygone.every((p) => p.y <= 40 + 1e-9 && p.y >= 36 - 1e-6));
  // B et C : rien à portée
  assert.equal(partieAPortee(JEU.arbres[1], JEU.batiment).secteur, null);
  assert.equal(partieAPortee(JEU.arbres[2], JEU.batiment).aire, 0);
});

test("découpage par un rectangle : un carré englobant donne le rectangle", () => {
  const r = JEU.batiment;
  const grand = sommetsRect({ xmin: 0, xmax: 100, ymin: 0, ymax: 100 });
  proche(airePolygone(decouperParRect(grand, r)), 200);
  assert.deepEqual(decouperParRect(sommetsRect({ xmin: 70, xmax: 80, ymin: 0, ymax: 10 }), r), []);
});
