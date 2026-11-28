/**
 * Chapitre 7 — tests navigateur : chaque interaction des quatre figures, avec des assertions sur
 * les résultats calculés affichés (sélections, jointures, relations), et la présentation.
 * Lancer le serveur (npm run dev), puis : node --test tests/navigateur/ch07.test.mjs
 */
import { test, after } from "node:test";
import assert from "node:assert/strict";
import { ouvrir, verifierPropre, fermerNav, plusPetitTexte } from "./outils.mjs";

after(fermerNav);

/** Texte sans espaces insécables ni fines, espaces multiples réduits. */
const norm = (t) => (t ?? "").replace(/[   ]/g, " ").replace(/\s+/g, " ").trim();
const texte = async (loc) => norm(await loc.innerText());
const attendre = (page, ms = 120) => page.waitForTimeout(ms);

async function lignesSelectionnees(fig, table) {
  return fig.locator(`table[data-table="${table}"] tbody tr[aria-selected="true"] th`).allTextContents().then((l) => l.map(norm));
}
async function cellule(fig, table, id, colonne) {
  return texte(fig.locator(`table[data-table="${table}"] tbody tr[data-id="${id}"] td[data-colonne="${colonne}"]`));
}
const choisir = (fig, valeur) => fig.locator(`label:has(input[value="${valeur}"])`).first().click();

test("chapitre 7 : quatre figures, sans erreur ni débordement, à 1440, 1024 et 390 px", async () => {
  for (const [largeur, hauteur] of [[1440, 900], [1024, 768], [390, 844]]) {
    const { page, erreurs, fermer } = await ouvrir("chapitre/7", { largeur, hauteur });
    for (const c of [".ch07-sig", ".ch07-jointure", ".ch07-couches", ".ch07-relations"]) assert.equal(await page.locator(c).count(), 1, `${c} à ${largeur} px`);
    assert.equal(await page.locator(".pl-manquant").count(), 0, "figure manquante");
    await verifierPropre(page, erreurs).catch((e) => { throw new Error(`${largeur} px : ${e.message}`); });
    await fermer();
  }
});

test("textes des figures : au moins 13,5 px à 1440 × 900", async () => {
  const { page, erreurs, fermer } = await ouvrir("chapitre/7");
  for (const c of [".ch07-sig", ".ch07-jointure", ".ch07-couches", ".ch07-relations"]) {
    await page.locator(c).scrollIntoViewIfNeeded();
    await attendre(page, 200);
    const min = await plusPetitTexte(page, c);
    assert.ok(min >= 13.4, `${c} : texte de ${min} px`);
  }
  assert.deepEqual(erreurs, []);
  await fermer();
});

test("fig. 7.1 : chaque composante relie ses instances aux données ; la sélection met ses liens en évidence", async () => {
  const { page, erreurs, fermer } = await ouvrir("chapitre/7");
  const fig = page.locator(".ch07-sig");
  await fig.scrollIntoViewIfNeeded();
  await attendre(page, 300);
  // quatre composantes autour des données, deux instances concrètes chacune
  assert.equal(await fig.locator(".ch07-sig__groupe").count(), 4);
  assert.equal(await fig.locator(".ch07-sig__groupe li").count(), 8);
  for (const nom of ["Récepteur GNSS", "QGIS", "Arboriste", "Protocole d’inventaire", "Analyse de proximité", "Technicienne en géomatique"]) assert.ok((await texte(fig)).includes(nom), nom);
  // huit lignes de rappel, toutes faibles au départ
  assert.equal(await fig.locator(".ch07-rappels path").count(), 8);
  // la colonne calculée (distance à l’école) : A 8, B 25, C 10
  assert.deepEqual((await fig.locator("tbody td.pl-derive-cellule").allTextContents()).map(norm), ["8,0", "25,0", "10,0"]);
  await choisir(fig, "materiel");
  await attendre(page);
  assert.equal(await fig.locator(".ch07-sig__groupe[data-actif]").count(), 1);
  assert.equal(await fig.locator('.ch07-sig__groupe[data-actif]').getAttribute("data-composante"), "materiel");
  assert.equal(await fig.locator(".ch07-rappels path.pl-trait").count(), 2, "deux liens forts : récepteur GNSS et serveur");
  assert.ok((await fig.locator("[data-cible-active]").count()) >= 2, "les cibles du matériel sont marquées");
  await choisir(fig, "donnees");
  await attendre(page);
  assert.equal(await fig.locator(".ch07-sig__groupe[data-actif]").count(), 0);
  assert.equal(await fig.locator(".ch07-sig__centre[data-cible-active]").count(), 1);
  assert.deepEqual(erreurs, []);
  await fermer();
});

test("fig. 7.2 : requête attributaire (essence = valeur)", async () => {
  const { page, erreurs, fermer } = await ouvrir("chapitre/7");
  const fig = page.locator(".ch07-jointure");
  await fig.scrollIntoViewIfNeeded();
  assert.equal(await fig.getAttribute("data-operation"), "requete-attributaire");
  assert.deepEqual(await lignesSelectionnees(fig, "arbres"), ["A", "B", "F", "J"]);
  assert.match(await texte(fig.locator('[data-role="resultat"]')), /4 sur 10 arbres sélectionnés : A, B, F, J/);
  assert.equal(await fig.locator("svg .ch07-anneau").count(), 4, "quatre anneaux de sélection sur le plan");
  await choisir(fig, "chêne");
  await attendre(page);
  assert.deepEqual(await lignesSelectionnees(fig, "arbres"), ["C", "H"]);
  assert.match(await texte(fig.locator('[data-role="expression"]')), /essence » = 'chêne'/);
  await choisir(fig, "pin");
  await attendre(page);
  assert.deepEqual(await lignesSelectionnees(fig, "arbres"), ["D", "E"]);
  // colonnes communes : calculées
  assert.equal(await texte(fig.locator('[data-role="communes-ab"]')), "aucune");
  assert.equal(await texte(fig.locator('[data-role="communes-ae"]')), "essence");
  assert.deepEqual(erreurs, []);
  await fermer();
});

test("fig. 7.2 : requête spatiale (N m ou moins d’un bâtiment), curseur au clavier", async () => {
  const { page, erreurs, fermer } = await ouvrir("chapitre/7");
  const fig = page.locator(".ch07-jointure");
  await fig.scrollIntoViewIfNeeded();
  await choisir(fig, "requete-spatiale");
  await attendre(page);
  assert.deepEqual(await lignesSelectionnees(fig, "arbres"), ["A", "C", "H", "I", "J"]);
  assert.equal(await fig.locator("svg.ch07-plan path.pl-derive-zone").count(), 4, "une zone tampon par bâtiment");
  const curseur = fig.locator('input[type="range"]');
  await curseur.focus();
  for (let k = 0; k < 4; k++) await page.keyboard.press("ArrowLeft");
  await attendre(page);
  assert.equal(norm(await curseur.getAttribute("aria-valuetext")), "6 m");
  assert.deepEqual(await lignesSelectionnees(fig, "arbres"), ["H"]);
  await page.keyboard.press("ArrowRight");
  await page.keyboard.press("ArrowRight");
  await attendre(page);
  assert.deepEqual(await lignesSelectionnees(fig, "arbres"), ["A", "C", "H", "I", "J"], "A exactement à 8 m : limite comprise");
  await page.keyboard.press("Home");
  await attendre(page);
  assert.deepEqual(await lignesSelectionnees(fig, "arbres"), []);
  assert.match(await texte(fig.locator('[data-role="resultat"]')), /^0 sur 10/);
  assert.deepEqual(erreurs, []);
  await fermer();
});

test("fig. 7.2 : jointure attributaire par la clé « essence », reliée de table à table", async () => {
  const { page, erreurs, fermer } = await ouvrir("chapitre/7");
  const fig = page.locator(".ch07-jointure");
  await fig.scrollIntoViewIfNeeded();
  await choisir(fig, "jointure-attributaire");
  await attendre(page, 250);
  assert.equal(await cellule(fig, "arbres", "A", "nom_latin"), "Acer saccharum");
  assert.equal(await cellule(fig, "arbres", "C", "nom_latin"), "Quercus rubra");
  assert.equal(await cellule(fig, "arbres", "D", "feuillage"), "conifère");
  assert.equal(await fig.locator('table[data-table="arbres"] td.pl-derive-cellule').count(), 20);
  assert.equal(await fig.locator('table[data-table="arbres"] tr[aria-selected="true"]').count(), 0, "une jointure ne sélectionne pas");
  // l’arbre inspecté (C) est relié à la ligne « chêne » du catalogue, sans passer par le plan
  assert.equal(await fig.locator('table[data-table="essences"] tr[data-inspecte] th').textContent(), "chêne");
  assert.equal(await fig.locator(".ch07-rappels .ch07-rappel-table").count(), 1);
  await fig.getByRole("button", { name: "Inspecter l’arbre D" }).click();
  await attendre(page, 200);
  assert.equal(await fig.locator('table[data-table="essences"] tr[data-inspecte] th').textContent(), "pin");
  assert.match(await texte(fig.locator('[data-role="resultat"]')), /10 arbres reçoivent nom_latin et feuillage/);
  assert.deepEqual(erreurs, []);
  await fermer();
});

test("fig. 7.2 : jointure spatiale (bâtiment le plus proche), inspection par la table, le plan et le clavier", async () => {
  const { page, erreurs, fermer } = await ouvrir("chapitre/7");
  const fig = page.locator(".ch07-jointure");
  await fig.scrollIntoViewIfNeeded();
  await choisir(fig, "jointure-spatiale");
  await attendre(page, 250);
  const attendu = { A: ["B-1", "8,0"], B: ["B-1", "25,0"], C: ["B-4", "7,2"], D: ["B-1", "43,9"], H: ["B-3", "5,7"], I: ["B-3", "6,3"], J: ["B-2", "7,8"] };
  for (const [id, [bat, dist]] of Object.entries(attendu)) {
    assert.equal(await cellule(fig, "arbres", id, "id_bat"), bat, `${id} : bâtiment`);
    assert.equal(await cellule(fig, "arbres", id, "distance"), dist, `${id} : distance`);
  }
  // C inspecté : sa ligne, son point, la garderie et sa ligne sont reliés (table → plan → table)
  assert.equal(await texte(fig.locator('table[data-table="batiments"] tr[data-inspecte] th')), "B-4");
  assert.equal(await fig.locator(".ch07-rappels path.pl-rappel").count(), 2);
  assert.equal(norm(await fig.locator('[data-role="distance-plan"]').textContent()), "7,2 m");
  // un clic sur un point du plan change l’arbre inspecté
  await fig.locator('svg [aria-label="Arbre J, érable"]').click();
  await attendre(page, 200);
  assert.equal(await texte(fig.locator('table[data-table="arbres"] tr[data-inspecte] th')), "J");
  assert.equal(await texte(fig.locator('table[data-table="batiments"] tr[data-inspecte] th')), "B-2");
  assert.equal(norm(await fig.locator('[data-role="distance-plan"]').textContent()), "7,8 m");
  // au clavier : Entrée sur le point H
  await fig.locator('svg [aria-label="Arbre H, chêne"]').focus();
  await page.keyboard.press("Enter");
  await attendre(page, 200);
  assert.equal(await texte(fig.locator('table[data-table="batiments"] tr[data-inspecte] th')), "B-3");
  assert.equal(await fig.locator('svg [aria-label="Arbre H, chêne"]').getAttribute("aria-pressed"), "true");
  assert.deepEqual(erreurs, []);
  await fermer();
});

test("fig. 7.2 : jointure spatiale par dénombrement (bâtiment ← arbres à N m ou moins)", async () => {
  const { page, erreurs, fermer } = await ouvrir("chapitre/7");
  const fig = page.locator(".ch07-jointure");
  await fig.scrollIntoViewIfNeeded();
  await choisir(fig, "jointure-spatiale");
  await choisir(fig, "denombrement");
  await attendre(page, 250);
  const compte = async () => Object.fromEntries(await Promise.all(["B-1", "B-2", "B-3", "B-4"].map(async (b) => [b, [await cellule(fig, "batiments", b, "nb_arbres"), await cellule(fig, "batiments", b, "arbres")]])));
  assert.deepEqual(await compte(), { "B-1": ["2", "A, C"], "B-2": ["1", "J"], "B-3": ["2", "H, I"], "B-4": ["1", "C"] });
  assert.match(await texte(fig.locator('[data-role="resultat"]')), /rattachements : 6/);
  // inspecter la garderie relie sa ligne, son emprise et l’arbre C
  await fig.getByRole("button", { name: "Inspecter le bâtiment B-4" }).click();
  await attendre(page, 200);
  assert.deepEqual((await fig.locator('table[data-table="arbres"] tr[data-inspecte] th').allTextContents()).map(norm), ["C"]);
  const curseur = fig.locator('input[type="range"]');
  await curseur.focus();
  for (let k = 0; k < 5; k++) await page.keyboard.press("ArrowLeft");
  await attendre(page);
  assert.deepEqual(await compte(), { "B-1": ["0", "—"], "B-2": ["0", "—"], "B-3": ["0", "—"], "B-4": ["0", "—"] });
  assert.deepEqual(erreurs, []);
  await fermer();
});

test("fig. 7.3 : couches et tables — trois couches sur une table, une table sans couche, une jointure devenue couche", async () => {
  const { page, erreurs, fermer } = await ouvrir("chapitre/7");
  const fig = page.locator(".ch07-couches");
  await fig.scrollIntoViewIfNeeded();
  await attendre(page, 200);
  assert.match(await texte(fig.locator('[data-table="arbres"]')), /^arbres 10 lignes/);
  assert.match(await texte(fig.locator('[data-table="jointure"]')), /^arbres_bat 10 lignes/);
  assert.match(await texte(fig.locator('[data-table="essences"]')), /aucune couche/);
  const plan = fig.locator("svg.ch07-plan");
  assert.equal(await plan.getAttribute("data-couches"), "arbres batiments");
  assert.equal(await plan.locator('[data-couche="batiments"]').count(), 4);
  assert.equal(await plan.locator('[data-couche="points"]').count(), 10);
  // six liens table → couche, dont trois depuis « arbres » ; deux liens vers la table de jointure
  assert.equal(await fig.locator(".ch07-rappels path").count(), 7);
  const bascule = (nom) => fig.locator(`[data-couche="${nom}"] button.pl-bascule`);
  await bascule("erables").click();
  await bascule("arbres").click();
  await attendre(page);
  assert.equal(await bascule("arbres").getAttribute("aria-pressed"), "false");
  assert.equal(await plan.locator('circle[data-couche="erables"]').count(), 4, "4 érables");
  assert.equal(await plan.locator('[data-couche="points"]').count(), 4, "seuls les érables restent affichés");
  await bascule("liens").click();
  await bascule("hauteur").click();
  await attendre(page);
  assert.equal(await plan.locator('path[data-couche="liens"]').count(), 10);
  assert.equal(await plan.locator('circle[data-couche="hauteur"]').count(), 10);
  await bascule("batiments").click();
  await attendre(page);
  assert.equal(await plan.locator('[data-couche="batiments"]').count(), 0);
  assert.deepEqual(erreurs, []);
  await fermer();
});

test("fig. 7.4 : neuf relations, valeurs calculées, sujets choisis sur le plan", async () => {
  const { page, erreurs, fermer } = await ouvrir("chapitre/7");
  const fig = page.locator(".ch07-relations");
  await fig.scrollIntoViewIfNeeded();
  await attendre(page, 400);
  const rel = (i) => fig.locator(".pl-etapes li button").nth(i).click();
  const res = async () => texte(fig.locator('[data-role="resultat"]'));
  const cliquer = async (nom) => { await fig.locator(`svg [aria-label="${nom}"]`).click(); await attendre(page); };
  assert.equal(await fig.locator(".pl-etapes li").count(), 9);
  // 1 localisation : donnée, en noir
  assert.equal(await res(), "(50 ; 48)");
  assert.equal((await texte(fig.locator('[data-role="nature"]'))).toLowerCase(), "donnée enregistrée");
  await cliquer("Arbre C, chêne");
  assert.equal(await res(), "(70 ; 30)");
  // 2 distance (C est toujours le sujet)
  await rel(1); await attendre(page);
  assert.equal((await texte(fig.locator('[data-role="nature"]'))).toLowerCase(), "information produite");
  assert.equal(await res(), "10 m");
  await cliquer("Arbre A, érable");
  assert.equal(await res(), "8 m");
  // 3 direction
  await rel(2); await attendre(page);
  assert.equal(await res(), "azimut 0°, nord");
  await cliquer("Arbre C, chêne");
  assert.equal(await res(), "azimut 104°, est");
  await cliquer("Arbre D, pin");
  assert.equal(await res(), "azimut 310°, nord-ouest");
  // 4 proximité
  await rel(3); await attendre(page);
  await cliquer("Arbre C, chêne");
  assert.equal(await res(), "B-4 (Garderie), 7,2 m");
  // 5 inclusion
  await rel(4); await attendre(page);
  assert.equal(await res(), "S5 (Cour de la garderie)");
  await cliquer("Arbre A, érable");
  assert.equal(await res(), "S2 (Cour de l’école)");
  // 6 intersection : le gymnase chevauche deux secteurs
  await rel(5); await attendre(page);
  assert.equal(await res(), "S1, S2");
  const lecture = await texte(fig.locator(".ch07-relations__valeurs"));
  assert.match(lecture, /aire commune 210 m²/);
  assert.match(lecture, /aire commune 42 m²/);
  await cliquer("Bâtiment B-1, École");
  assert.equal(await res(), "S2");
  // 7 adjacence : S3 ne touche S2 que par un coin
  await rel(6); await attendre(page);
  assert.equal(await res(), "S1, S4, S5");
  assert.match(await texte(fig.locator(".ch07-relations__valeurs")), /contact par un coin seulement S3/i);
  await cliquer("Secteur S3, Boisé");
  assert.equal(await res(), "S1, S4");
  assert.match(await texte(fig.locator(".ch07-relations__valeurs")), /contact par un coin seulement S2/i);
  // 8 connectivité
  await rel(7); await attendre(page);
  assert.equal(await res(), "71,6 m par les sentiers");
  assert.match(await texte(fig.locator(".ch07-relations__valeurs")), /à vol d’oiseau 31,4 m/i);
  await cliquer("Placette du boisé");
  assert.equal(await res(), "66,4 m par les sentiers");
  await cliquer("Porte de la garderie");
  assert.equal(await res(), "non relié au réseau de la cour");
  // 9 distribution
  await rel(8); await attendre(page);
  assert.equal(await res(), "7,9 m (tendance au regroupement)");
  await choisir(fig, "cour");
  await attendre(page);
  assert.match(await res(), /tendance à la dispersion/);
  await choisir(fig, "tous");
  await attendre(page);
  assert.match(await texte(fig.locator(".ch07-relations__valeurs")), /rapport 1,14/i);
  assert.equal(await fig.locator("svg [marker-end]").count(), 10, "un lien vers le plus proche voisin par arbre");
  // flèches de l’axe : relation suivante et précédente
  await fig.getByRole("button", { name: "Étape précédente" }).click();
  await attendre(page);
  assert.equal(await fig.getAttribute("data-relation"), "connectivite");
  assert.deepEqual(erreurs, []);
  await fermer();
});

test("exercices : rétroaction de la prédiction de jointure et de la classification", async () => {
  const { page, erreurs, fermer } = await ouvrir("chapitre/7");
  const ex = page.locator('section[aria-labelledby="ex-ch07-predire-jointure"]');
  await ex.scrollIntoViewIfNeeded();
  await ex.getByRole("radio", { name: /B-4, la garderie/ }).click();
  await ex.getByRole("button", { name: "Vérifier" }).click();
  assert.equal(await texte(ex.getByRole("status")), "Réponse juste.");
  assert.match(await texte(ex), /7,2 m/);
  const cl = page.locator('section[aria-labelledby="ex-ch07-classer-requetes"]');
  await cl.getByRole("checkbox", { name: /secteur d’entretien S3/ }).click();
  await cl.getByRole("checkbox", { name: /ou moins d’un bâtiment/ }).click();
  await cl.getByRole("button", { name: "Vérifier" }).click();
  assert.equal(await texte(cl.getByRole("status")), "Réponse juste.");
  assert.deepEqual(erreurs, []);
  await fermer();
});

test("présentation : deux jeux sans attribut commun, puis la jointure spatiale (révélations pilotées)", async () => {
  const { page, erreurs, fermer } = await ouvrir("presenter/1", { largeur: 1920, hauteur: 1080 });
  const libelles = await page.locator(".pl-pres__axe button").evaluateAll((l) => l.map((x) => x.getAttribute("aria-label")));
  const k = libelles.findIndex((l) => /aucun attribut commun/.test(l)) + 1;
  assert.ok(k > 0, "étape du chapitre 7 présente");
  const aller = async (rev) => { await page.evaluate(([e, r]) => (location.hash = `#/presenter/${e}${r ? "/" + r : ""}`), [k, rev]); await attendre(page, 350); };
  const fig = page.locator(".ch07-jointure");
  await aller(0);
  assert.equal(await fig.getAttribute("data-mode"), "presentation");
  assert.equal(await fig.locator(".ch07-communes[data-visible]").count(), 0);
  assert.ok((await fig.locator("td[data-cache]").count()) > 0, "colonnes de jointure réservées mais cachées");
  assert.equal(await fig.locator(".ch07-matrice").count(), 0, "aucune commande en présentation");
  await aller(1);
  assert.equal(await texte(fig.locator('[data-role="communes-ab"]')), "aucune");
  assert.equal(await fig.locator(".ch07-communes[data-visible]").count(), 1);
  // la révélation suit Page↓ : l’enseignant fait apparaître la jointure
  await page.keyboard.press("PageDown");
  await attendre(page, 350);
  assert.equal(await fig.getAttribute("data-operation"), "jointure-spatiale");
  assert.equal(await fig.locator("td[data-cache]").count(), 0);
  assert.equal(await cellule(fig, "arbres", "C", "id_bat"), "B-4");
  assert.equal(await cellule(fig, "arbres", "C", "distance"), "7,2");
  assert.equal(await page.locator(".pl-pres__elements li[data-visible]").count(), 2);
  assert.ok((await plusPetitTexte(page, ".pl-pres")) >= 16, "texte de moins de 16 px en projection");
  await verifierPropre(page, erreurs);
  await fermer();
  // 1280 × 720 : tout tient, sans débordement
  const p2 = await ouvrir(`presenter/${k}/2`, { largeur: 1280, hauteur: 720 });
  const boite = await p2.page.locator(".ch07-jointure").boundingBox();
  const scene = await p2.page.locator(".pl-pres__figure").boundingBox();
  assert.ok(boite.y + boite.height <= scene.y + scene.height + 1, "la figure tient dans la scène");
  const bas = await p2.page.locator(".ch07-jointure").evaluate((el) => Math.max(...[...el.querySelectorAll("table, svg.ch07-plan")].map((n) => n.getBoundingClientRect().bottom)));
  assert.ok(bas <= scene.y + scene.height + 1, `contenu coupé : ${bas} > ${scene.y + scene.height}`);
  await verifierPropre(p2.page, p2.erreurs);
  await p2.fermer();
});
