/** Chapitre 10 — chaîne de la donnée à l’information, retour aux objectifs, évaluation formative, présentation. */
import { test, after } from "node:test";
import assert from "node:assert/strict";
import { ouvrir, verifierPropre, fermerNav, plusPetitTexte } from "./outils.mjs";

after(fermerNav);

const norm = (s) => (s ?? "").replace(/[  ]/g, " ").replace(/\s+/g, " ").trim();
const CONCLUSION = "La référence spatiale permet de rattacher les données à l’espace. Le SIG permet notamment d’exploiter cette dimension pour établir des relations, effectuer des analyses et produire de l’information géographique.";
const ACCENT = "rgb(201, 50, 29)";

test("chapitre 10 : sans erreur ni débordement à 1440, 1024 et 390 px", async () => {
  for (const [largeur, hauteur] of [[1440, 900], [1024, 768], [390, 844]]) {
    const { page, erreurs, fermer } = await ouvrir("chapitre/10", { largeur, hauteur });
    assert.equal(await page.locator(".ch10-c").count(), 1, "fig. 10.1 absente");
    await verifierPropre(page, erreurs).catch((e) => { throw new Error(`${largeur} px : ${e.message}`); });
    if (largeur === 1440) assert.ok((await plusPetitTexte(page, ".pl-article")) >= 13.5, "texte de moins de 13,5 px");
    await fermer();
  }
});

test("fig. 10.1 : les six étapes, de l’observation à la nouvelle donnée", async () => {
  const { page, erreurs, fermer } = await ouvrir("chapitre/10");
  const fig = page.locator(".ch10-c");
  await fig.scrollIntoViewIfNeeded();
  const etapes = fig.locator(".ch10-c__axe li button");
  const prec = fig.getByRole("button", { name: "Étape précédente" });
  const suiv = fig.getByRole("button", { name: "Étape suivante" });
  assert.equal(await etapes.count(), 6);
  assert.equal(await etapes.nth(0).getAttribute("aria-current"), "step");
  assert.equal(await prec.isDisabled(), true);
  // 1. observation : 12 m, en coupe, angles calculés
  assert.equal(norm(await fig.locator(".ch10-c__valeur").textContent()), "12 m");
  assert.match(norm(await fig.locator(".ch10-c__fiche").textContent()), /17 septembre 2024/);
  assert.match(norm(await fig.locator(".ch10-c__plan svg").textContent()), /27,5°.*4,6°/);
  assert.equal(await fig.locator(".ch09-rappel").count(), 0);
  // 2. donnée à référence spatiale : géométrie, SRC, coordonnées MTM 7 calculées, rappel table ↔ point
  await suiv.click();
  assert.equal(await etapes.nth(1).getAttribute("aria-current"), "step");
  let fiche = norm(await fig.locator(".ch10-c__fiche").textContent());
  assert.match(fiche, /POINT \(50 ; 48\)/);
  assert.match(fiche, /E 246 350 m\s*N 5 183 948 m/);
  assert.equal(await fig.locator(".ch09-rappel path").count(), 1);
  // 3. intégration : la couche des bâtiments, dans le même repère
  await suiv.click();
  fiche = norm(await fig.locator(".ch10-c__fiche").textContent());
  assert.match(fiche, /B-1/);
  assert.match(fiche, /POLYGONE 20 m × 10 m/);
  // 4. analyse : distance, zone tampon, intersection (encre d’accent)
  await suiv.click();
  fiche = norm(await fig.locator(".ch10-c__analyse").textContent());
  assert.match(fiche, /8 m/);
  assert.match(fiche, /oui \(8 m ≤ 12 m\)/);
  assert.equal(await fig.locator(".ch10-c__analyse dd").first().evaluate((e) => getComputedStyle(e).color), ACCENT);
  assert.equal(await fig.locator(".ch10-c__plan .pl-derive-zone").count(), 1);
  // 5. information : l’énoncé, à l’encre d’accent doublée d’un tireté
  await suiv.click();
  const info = fig.locator(".ch10-c__information");
  assert.equal(norm(await info.textContent()), "L’érable A pourrait géométriquement atteindre l’école.");
  assert.equal(await info.evaluate((e) => getComputedStyle(e).color), ACCENT);
  assert.equal(await info.evaluate((e) => getComputedStyle(e).borderLeftStyle), "dashed");
  assert.equal(await fig.locator(".ch09-rappel path").count(), 1);
  // 6. nouvelle donnée : l’attribut dérivé, à l’encre noire, puis une requête attributaire
  await suiv.click();
  assert.equal(await suiv.isDisabled(), true);
  const nouveau = fig.locator("td.ch10-c__nouveau");
  assert.equal(norm(await nouveau.textContent()), "oui");
  assert.notEqual(await nouveau.evaluate((e) => getComputedStyle(e).color), ACCENT);
  assert.match(norm(await fig.locator(".ch10-c__requete").textContent()), /Atteinte possible = oui/);
  assert.match(norm(await fig.locator(".ch10-c__plan svg").textContent()), /à inspecter/);
  // retour direct par l’axe et par « précédent »
  await etapes.nth(0).click();
  assert.equal(await etapes.nth(0).getAttribute("aria-current"), "step");
  await etapes.nth(3).click();
  await prec.click();
  assert.equal(await etapes.nth(2).getAttribute("aria-current"), "step");
  await verifierPropre(page, erreurs);
  await fermer();
});

test("phrase de conclusion verbatim et retour aux trois objectifs", async () => {
  const { page, erreurs, fermer } = await ouvrir("chapitre/10");
  const retenir = await page.$$eval(".pl-retenir p:last-child", (p) => p.map((x) => x.textContent.replace(/[  ]/g, " ")));
  assert.ok(retenir.includes(CONCLUSION), "phrase de conclusion absente ou modifiée");
  const objectifs = await page.$$eval(".pl-tableau tbody th", (t) => t.map((x) => x.textContent));
  for (const verbe of ["Distinguer", "Identifier", "Expliquer"]) assert.ok(objectifs.some((o) => o.startsWith(verbe)), verbe);
  await verifierPropre(page, erreurs);
  await fermer();
});

test("évaluation formative : six questions de transfert, rétroaction par option", async () => {
  const { page, erreurs, fermer } = await ouvrir("chapitre/10");
  const ex = page.locator(".pl-exercice");
  assert.equal(await ex.count(), 6);
  const bonnes = [[0, 1], [1], [0], [0, 1], [2], [0, 1, 2]];
  for (let k = 0; k < 6; k++) {
    const e = ex.nth(k);
    const n = await e.locator(".pl-exercice__options button").count();
    assert.ok(n >= 3, `exercice ${k + 1} : au moins trois options`);
    for (const i of bonnes[k]) await e.locator(".pl-exercice__options button").nth(i).click();
    await e.getByRole("button", { name: "Vérifier" }).click();
    assert.equal(norm(await e.locator(".pl-exercice__bilan").textContent()), "Réponse juste.", `exercice ${k + 1}`);
    assert.equal(await e.locator(".pl-exercice__retro").count(), bonnes[k].length);
    await e.getByRole("button", { name: "Recommencer" }).click();
    // chaque mauvaise option a sa propre rétroaction
    for (let i = 0; i < n; i++) {
      if (bonnes[k].includes(i)) continue;
      await e.locator(".pl-exercice__options button").nth(i).click();
      await e.getByRole("button", { name: "Vérifier" }).click();
      assert.match(norm(await e.locator(".pl-exercice__bilan").textContent()), /Relisez/);
      assert.match(norm(await e.locator(".pl-exercice__retro").first().textContent()), /^(Non\.|À retenir aussi\.)/);
      await e.getByRole("button", { name: "Recommencer" }).click();
    }
  }
  assert.match(norm(await page.textContent(".pl-article")), /seuil de 110 m est fictif/);
  await verifierPropre(page, erreurs);
  await fermer();
});

async function etape(page, texte) {
  const libelles = await page.$$eval(".pl-pres__axe button", (b) => b.map((x) => x.getAttribute("aria-label").replace(/[  ]/g, " ")));
  const i = libelles.findIndex((l) => l.includes(texte));
  assert.ok(i >= 0, `étape « ${texte} » introuvable`);
  return i + 1;
}
const aller = async (page, n, r) => {
  await page.evaluate(([k, v]) => (location.hash = `#/presenter/${k}/${v}`), [n, r]);
  await page.waitForTimeout(300);
};

test("présentation du chapitre 10 : une révélation par étape, puis la phrase de conclusion", async () => {
  const { page, erreurs, fermer } = await ouvrir("presenter/1", { largeur: 1920, hauteur: 1080 });
  const n1 = await etape(page, "De la donnée à l’information");
  for (let r = 0; r <= 5; r++) {
    await aller(page, n1, r);
    assert.equal(await page.locator(".ch10-c--pres .ch10-c__axe [aria-current=step] i").textContent(), String(r + 1));
    assert.ok((await plusPetitTexte(page, ".pl-pres")) >= 16, `étape ${r + 1} : texte de moins de 16 px`);
  }
  assert.equal(await page.locator(".ch10-c--pres .ch10-c__axe button").count(), 0, "aucune commande en présentation");
  const n2 = n1 + 1;
  await aller(page, n2, 0);
  const phrase = norm(await page.textContent(".pl-pres__marge h1")) + " " + norm(await page.textContent(".pl-pres__texte"));
  assert.equal(phrase, CONCLUSION);
  await verifierPropre(page, erreurs);
  await fermer();

  const petit = await ouvrir("presenter/1", { largeur: 1280, hauteur: 720 });
  for (let r = 0; r <= 5; r++) {
    await aller(petit.page, n1, r);
    await verifierPropre(petit.page, petit.erreurs);
  }
  await petit.fermer();
});
