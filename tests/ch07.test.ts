/**
 * Chapitre 7 : requêtes, jointures et relations spatiales sur le site élargi.   npm test
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ARBRES_7, BATIMENTS, ESSENCES, SECTEURS, RESEAU, COLONNES, TERRAIN_7, ORIGINE_RESEAU, CENTRE_ECOLE } from "../src/modules/drs/figures/ch07/donnees.ts";
import {
  colonnesCommunes, requeteEssence, requeteProximite, jointureEssences, jointurePlusProche, jointureDenombrement, direction, secteursContenant,
  secteursIntersectes, voisinage, pointDeContact, limiteCommune, itineraire, composantesReseau, plusProchesVoisins, indicePlusProcheVoisin, intersectionRects,
} from "../src/modules/drs/figures/ch07/analyse.ts";
import { aireRect, dansRect } from "../src/geometrie/plan.ts";

const proche = (a: number, b: number, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol, `${a} ≠ ${b}`);
const arbre = (id: string) => ARBRES_7.find((a) => a.id === id)!;
const secteur = (id: string) => SECTEURS.find((s) => s.id === id)!;
const batiment = (id: string) => BATIMENTS.find((b) => b.id === id)!;
const ids = <T extends { id: string }>(l: T[]) => l.map((x) => x.id);

test("cohérence avec le site commun : école B-1 et arbres A, B, C inchangés", () => {
  const site = readFileSync(new URL("../src/modules/drs/contenu/site.ts", import.meta.url), "utf8");
  assert.match(site, /ECOLE: Rect = \{ xmin: 40, xmax: 60, ymin: 30, ymax: 40 \}/);
  assert.match(site, /TERRAIN: Rect = \{ xmin: 0, xmax: 100, ymin: 0, ymax: 80 \}/);
  assert.deepEqual(batiment("B-1").emprise, { xmin: 40, xmax: 60, ymin: 30, ymax: 40 });
  assert.deepEqual(TERRAIN_7, { xmin: 0, xmax: 100, ymin: 0, ymax: 80 });
  for (const [id, ess, h, x, y] of [["A", "érable", 12, 50, 48], ["B", "érable", 12, 50, 65], ["C", "chêne", 6, 70, 30]] as const) {
    assert.match(site, new RegExp(`id: "${id}", essence: "${ess}", hauteur: ${h}, position: \\{ x: ${x}, y: ${y} \\}`));
    assert.deepEqual([arbre(id).essence, arbre(id).hauteur, arbre(id).position], [ess, h, { x, y }]);
  }
  assert.equal(arbre("A").date, "2024-09-17");
});

test("données du site élargi : arbres dans le terrain, hors des bâtiments ; bâtiments disjoints", () => {
  for (const a of ARBRES_7) {
    assert.ok(dansRect(a.position, TERRAIN_7), a.id);
    for (const b of BATIMENTS) assert.ok(!dansRect(a.position, b.emprise), `${a.id} dans ${b.id}`);
  }
  for (const b of BATIMENTS) for (const c of BATIMENTS) if (b !== c) assert.equal(intersectionRects(b.emprise, c.emprise), null, `${b.id} × ${c.id}`);
  // les secteurs pavent le terrain sans se chevaucher
  proche(SECTEURS.reduce((s, x) => s + aireRect(x.emprise), 0), aireRect(TERRAIN_7));
});

test("aucune colonne commune entre arbres et bâtiments ; « essence » relie arbres et catalogue", () => {
  assert.deepEqual(colonnesCommunes(COLONNES.arbres, COLONNES.batiments), []);
  assert.deepEqual(colonnesCommunes(COLONNES.arbres, COLONNES.essences), ["essence"]);
  assert.deepEqual(colonnesCommunes(COLONNES.batiments, COLONNES.essences), []);
});

test("requête attributaire : essence = érable", () => {
  assert.deepEqual(requeteEssence(ARBRES_7, "érable"), ["A", "B", "F", "J"]);
  assert.deepEqual(requeteEssence(ARBRES_7, "chêne"), ["C", "H"]);
  assert.deepEqual(requeteEssence(ARBRES_7, "pin"), ["D", "E"]);
  assert.deepEqual(requeteEssence(ARBRES_7, "bouleau"), []);
});

test("requête spatiale : arbres à N m ou moins d’un bâtiment (limite comprise)", () => {
  assert.deepEqual(requeteProximite(ARBRES_7, BATIMENTS, 10), ["A", "C", "H", "I", "J"]);
  assert.deepEqual(requeteProximite(ARBRES_7, BATIMENTS, 0), []);
  assert.deepEqual(requeteProximite(ARBRES_7, BATIMENTS, 5), []);
  assert.deepEqual(requeteProximite(ARBRES_7, BATIMENTS, 6), ["H"]);
  assert.deepEqual(requeteProximite(ARBRES_7, BATIMENTS, 8), ["A", "C", "H", "I", "J"]); // A exactement à 8 m
  assert.deepEqual(requeteProximite(ARBRES_7, BATIMENTS, 7.9), ["C", "H", "I", "J"]);
  assert.equal(requeteProximite(ARBRES_7, BATIMENTS, 50).length, 10);
});

test("jointure attributaire : chaque arbre reçoit le nom latin et le feuillage de son essence", () => {
  const j = jointureEssences(ARBRES_7, ESSENCES);
  assert.equal(j.length, 10);
  assert.ok(j.every((x) => x.ligne));
  assert.equal(j.find((x) => x.id === "A")!.ligne!.nomLatin, "Acer saccharum");
  assert.equal(j.find((x) => x.id === "D")!.ligne!.feuillage, "conifère");
  assert.equal(jointureEssences([{ ...arbre("A"), essence: "orme" }], ESSENCES)[0].ligne, null);
});

test("jointure spatiale : chaque arbre reçoit le bâtiment le plus proche et la distance", () => {
  const j = jointurePlusProche(ARBRES_7, BATIMENTS);
  const par = Object.fromEntries(j.map((x) => [x.id, x]));
  assert.equal(par.A.batiment.id, "B-1");
  proche(par.A.distance, 8);
  assert.deepEqual(par.A.point, { x: 50, y: 40 });
  assert.equal(par.B.batiment.id, "B-1");
  proche(par.B.distance, 25);
  // C est à 10 m de l’école (chapitre 8) mais plus proche de la garderie
  assert.equal(par.C.batiment.id, "B-4");
  proche(par.C.distance, Math.hypot(4, 6));
  proche(par.C.marge, 10 - Math.hypot(4, 6));
  assert.equal(par.H.batiment.id, "B-3");
  proche(par.H.distance, Math.hypot(4, 4));
  assert.equal(par.I.batiment.id, "B-3");
  assert.equal(par.J.batiment.id, "B-2");
  proche(par.J.distance, Math.hypot(5, 6));
  for (const id of ["D", "E", "F", "G"]) assert.equal(par[id].batiment.id, "B-1", id);
  // aucune égalité ambiguë dans le jeu de données
  assert.ok(j.every((x) => x.marge > 0.5));
});

test("jointure spatiale par dénombrement : un arbre peut compter pour plusieurs bâtiments", () => {
  const d = Object.fromEntries(jointureDenombrement(BATIMENTS, ARBRES_7, 10).map((x) => [x.id, x.arbres]));
  assert.deepEqual(d, { "B-1": ["A", "C"], "B-2": ["J"], "B-3": ["H", "I"], "B-4": ["C"] });
  const d5 = jointureDenombrement(BATIMENTS, ARBRES_7, 5);
  assert.ok(d5.every((x) => x.arbres.length === 0));
});

test("direction depuis le centre de l’école", () => {
  assert.deepEqual(CENTRE_ECOLE, { x: 50, y: 35 });
  const a = direction(CENTRE_ECOLE, arbre("A").position);
  proche(a.azimut, 0);
  assert.equal(a.secteur, "nord");
  const c = direction(CENTRE_ECOLE, arbre("C").position);
  proche(c.azimut, (Math.atan2(20, -5) * 180) / Math.PI);
  assert.equal(c.secteur, "est");
  assert.equal(direction(CENTRE_ECOLE, arbre("D").position).secteur, "nord-ouest");
  assert.equal(direction(CENTRE_ECOLE, arbre("H").position).secteur, "nord-est");
  assert.equal(direction(CENTRE_ECOLE, arbre("J").position).secteur, "ouest");
});

test("inclusion : chaque arbre est dans exactement un secteur", () => {
  const de = (id: string) => ids(secteursContenant(arbre(id).position, SECTEURS));
  assert.deepEqual(de("A"), ["S2"]);
  assert.deepEqual(de("B"), ["S4"]);
  assert.deepEqual(de("C"), ["S5"]);
  assert.deepEqual(de("J"), ["S1"]);
  for (const id of ["D", "E", "F", "G"]) assert.deepEqual(de(id), ["S3"]);
  for (const a of ARBRES_7) assert.equal(secteursContenant(a.position, SECTEURS).length, 1, a.id);
});

test("intersection : le gymnase chevauche deux secteurs, l’école un seul", () => {
  const g = secteursIntersectes(batiment("B-2").emprise, SECTEURS);
  assert.deepEqual(g.map((x) => x.secteur.id), ["S1", "S2"]);
  proche(g[0].aire, 15 * 14);
  proche(g[1].aire, 3 * 14);
  assert.deepEqual(secteursIntersectes(batiment("B-1").emprise, SECTEURS).map((x) => [x.secteur.id, x.aire]), [["S2", 200]]);
  assert.deepEqual(secteursIntersectes(batiment("B-3").emprise, SECTEURS).map((x) => x.secteur.id), ["S4"]);
  assert.deepEqual(secteursIntersectes(batiment("B-4").emprise, SECTEURS).map((x) => x.secteur.id), ["S5"]);
});

test("adjacence : partager une limite, pas seulement un coin", () => {
  const v2 = voisinage(secteur("S2"), SECTEURS);
  assert.deepEqual(ids(v2.adjacents), ["S1", "S4", "S5"]);
  assert.deepEqual(ids(v2.coins), ["S3"]);
  const v3 = voisinage(secteur("S3"), SECTEURS);
  assert.deepEqual(ids(v3.adjacents), ["S1", "S4"]);
  assert.deepEqual(ids(v3.coins), ["S2"]);
  const v5 = voisinage(secteur("S5"), SECTEURS);
  assert.deepEqual(ids(v5.adjacents), ["S2", "S4"]);
  assert.deepEqual(ids(v5.coins), []);
  assert.deepEqual(pointDeContact(secteur("S2").emprise, secteur("S3").emprise), { x: 35, y: 50 });
  assert.equal(pointDeContact(secteur("S1").emprise, secteur("S2").emprise), null);
  assert.deepEqual(limiteCommune(secteur("S2").emprise, secteur("S4").emprise), [{ x: 35, y: 50 }, { x: 66, y: 50 }]);
  assert.equal(limiteCommune(secteur("S2").emprise, secteur("S3").emprise), null);
});

test("connectivité : itinéraires par les sentiers depuis la porte de l’école", () => {
  const nom = (i: number) => RESEAU.noeuds[i].nom;
  assert.equal(nom(ORIGINE_RESEAU), "Porte de l’école");
  const gym = itineraire(RESEAU, ORIGINE_RESEAU, 9);
  proche(gym.chemin!.longueur, 16 + 12 + Math.hypot(14, 4) + 1 + 28);
  proche(gym.volOiseau, Math.hypot(27, 16));
  const remise = itineraire(RESEAU, ORIGINE_RESEAU, 11);
  proche(remise.chemin!.longueur, 16 + 32 + 10);
  // la boucle du boisé : le chemin le plus court passe par la jonction est (n2), pas par n1
  const placette = itineraire(RESEAU, ORIGINE_RESEAU, 12);
  assert.deepEqual(placette.chemin!.sommets, [10, 6, 5, 4, 3, 2, 12]);
  proche(placette.chemin!.longueur, 16 + 12 + Math.hypot(14, 4) + 1 + 5 + Math.hypot(8, 16));
  // la garderie n’est pas reliée aux sentiers de la cour
  const garderie = itineraire(RESEAU, ORIGINE_RESEAU, 13);
  assert.equal(garderie.chemin, null);
  proche(garderie.volOiseau, Math.hypot(27, 30));
  const comp = composantesReseau(RESEAU);
  assert.equal(comp.length, 2);
  assert.ok(comp.some((c) => c.length === 2 && c.includes(13) && c.includes(14)));
});

test("distribution : plus proche voisin, boisé regroupé, reste de la cour dispersé", () => {
  const boise = ARBRES_7.filter((a) => secteursContenant(a.position, SECTEURS)[0].id === "S3");
  const cour = ARBRES_7.filter((a) => !boise.includes(a));
  assert.deepEqual(ids(boise), ["D", "E", "F", "G"]);
  const surf = aireRect(TERRAIN_7);
  const ib = indicePlusProcheVoisin(boise.map((a) => a.position), surf);
  proche(ib.observee, (2 * Math.hypot(6, 5) + 2 * Math.hypot(7, 4)) / 4);
  proche(ib.attendue, 0.5 / Math.sqrt(4 / 8000));
  assert.ok(ib.rapport < 0.5);
  const ic = indicePlusProcheVoisin(cour.map((a) => a.position), surf);
  assert.ok(ic.rapport > 1);
  const v = plusProchesVoisins(ARBRES_7.map((a) => a.position));
  assert.equal(ARBRES_7[v[0].j].id, "B");
  proche(v[0].d, 17);
  const tous = indicePlusProcheVoisin(ARBRES_7.map((a) => a.position), surf);
  proche(tous.attendue, 0.5 / Math.sqrt(10 / 8000));
  assert.ok(tous.rapport > 1, "l’indice global masque le regroupement du boisé");
});
