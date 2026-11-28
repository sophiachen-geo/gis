/** Chapitre 2 — Fig. 2.1 « Une valeur prend son sens », exercice, présentation. */
import { test, after } from "node:test";
import assert from "node:assert/strict";
import { ouvrir, verifierPropre, fermerNav, plusPetitTexte } from "./outils.mjs";

after(fermerNav);
const norm = (s) => (s ?? "").replace(/[  ]/g, " ").replace(/\s+/g, " ").trim();

/** Indice (1…n) de l’étape de présentation dont le titre commence par `titre`. */
async function indiceEtape(page, titre) {
  const etiquettes = await page.locator(".pl-pres__axe button").evaluateAll((bs) => bs.map((b) => b.getAttribute("aria-label")));
  const i = etiquettes.findIndex((e) => norm(e).replace(/^Étape \d+ : /, "").startsWith(titre));
  assert.ok(i >= 0, `étape « ${titre} » introuvable`);
  return i + 1;
}

test("exploration : les sept états de la valeur 12, l’enregistrement et l’information", async () => {
  const { page, erreurs, fermer } = await ouvrir("chapitre/2");
  const fig = page.locator(".ch02-valeur");
  const phrase = () => fig.locator(".ch02-valeur__phrase").textContent().then(norm);
  const champs = () => fig.locator(".ch02-champs > div").count();
  const suivant = fig.locator(".pl-etapes button[aria-label='Étape suivante']");

  assert.equal(await fig.getAttribute("data-etat"), "0");
  assert.equal(await phrase(), "12");
  assert.equal(await champs(), 1);
  assert.equal(await fig.locator(".ch02-valeur__information[data-visible]").count(), 0);

  const attendu = [
    [1, /^12 mètres$/, 2],
    [2, /^Hauteur : 12 mètres$/, 3],
    [3, /^Hauteur d’un érable : 12 mètres$/, 4],
    [4, /^Hauteur de l’érable A, mesurée le 17 septembre 2024 : 12 mètres$/, 6],
    [5, /\(50 ; 48\) dans le repère local/, 9],
  ];
  for (const [etat, re, n] of attendu) {
    await suivant.click();
    assert.equal(await fig.getAttribute("data-etat"), String(etat));
    assert.match(await phrase(), re);
    assert.equal(await champs(), n, `état ${etat} : ${n} champs attendus`);
    assert.equal(await fig.locator(".ch02-champs > div[data-nouveau]").count() > 0, true);
  }
  // état 5 : les coordonnées de l’érable apparaissent dans le plan
  assert.ok((await fig.locator("svg text").allTextContents()).map(norm).includes("(50 ; 48)"));

  // état 6 : la question, et l’information calculée (encre d’accent)
  await suivant.click();
  assert.equal(await fig.getAttribute("data-etat"), "6");
  assert.match(await phrase(), /pourrait-il l’atteindre/);
  const info = fig.locator(".ch02-valeur__information[data-visible]");
  assert.equal(await info.count(), 1);
  assert.match(norm(await info.textContent()), /8 m séparent l’érable du bâtiment, et il mesure 12 m/);
  assert.equal(await info.evaluate((el) => getComputedStyle(el).color), "rgb(201, 50, 29)");
  assert.equal(norm(await fig.locator("svg .pl-derive text").textContent()), "8 m");
  assert.equal(await suivant.isDisabled(), true);

  // retour direct au premier état
  await fig.locator(".pl-etapes li:first-child button").click();
  assert.equal(await phrase(), "12");
  assert.ok((await plusPetitTexte(page, ".ch02-valeur")) >= 13.5, "texte de moins de 13,5 px");
  await verifierPropre(page, erreurs);
  await fermer();
});

test("exercice : une rétroaction par option", async () => {
  const { page, erreurs, fermer } = await ouvrir("chapitre/2");
  const ex = page.locator(".pl-exercice");
  await ex.locator(".pl-exercice__options li").nth(2).locator("button").click();
  await ex.getByRole("button", { name: "Vérifier" }).click();
  assert.match(norm(await ex.locator(".pl-exercice__bilan").textContent()), /Relisez/);
  assert.match(norm(await ex.locator(".pl-exercice__options li").nth(2).textContent()), /donnée traitée/);
  await ex.getByRole("button", { name: "Recommencer" }).click();
  await ex.locator(".pl-exercice__options li").nth(3).locator("button").click();
  await ex.getByRole("button", { name: "Vérifier" }).click();
  assert.equal(norm(await ex.locator(".pl-exercice__bilan").textContent()), "Réponse juste.");
  assert.match(norm(await ex.locator(".pl-exercice__explication").textContent()), /interprétation/);
  await verifierPropre(page, erreurs);
  await fermer();
});

test("exploration : tablette et téléphone, sans débordement", async () => {
  for (const [largeur, hauteur] of [[1024, 768], [390, 844]]) {
    const { page, erreurs, fermer } = await ouvrir("chapitre/2", { largeur, hauteur });
    const fig = page.locator(".ch02-valeur");
    for (let i = 0; i < 6; i++) await fig.locator(".pl-etapes button[aria-label='Étape suivante']").click();
    assert.equal(await fig.getAttribute("data-etat"), "6");
    await verifierPropre(page, erreurs);
    await fermer();
  }
});

test("présentation : six révélations pilotées par l’enseignant, puis la distinction", async () => {
  const { page, erreurs, fermer } = await ouvrir("presenter/1", { largeur: 1920, hauteur: 1080 });
  const k = await indiceEtape(page, "Une valeur prend son sens");
  for (let r = 0; r <= 6; r++) {
    await page.evaluate(([k, r]) => (location.hash = `#/presenter/${k}/${r}`), [k, r]);
    await page.waitForTimeout(250);
    assert.equal(await page.locator(".ch02-valeur").getAttribute("data-etat"), String(r));
    assert.ok((await plusPetitTexte(page, ".pl-pres")) >= 16, `révélation ${r} : texte de moins de 16 px`);
  }
  assert.equal(await page.locator(".ch02-valeur__information[data-visible]").count(), 1);
  // la télécommande avance d’une révélation à la fois, puis passe à l’étape suivante
  await page.evaluate((k) => (location.hash = `#/presenter/${k}`), k);
  await page.waitForTimeout(200);
  await page.keyboard.press("PageDown");
  await page.waitForTimeout(200);
  assert.equal(await page.evaluate(() => location.hash), `#/presenter/${k}/1`);
  assert.equal(await page.locator(".ch02-valeur").getAttribute("data-etat"), "1");
  await page.evaluate((k) => (location.hash = `#/presenter/${k}/6`), k);
  await page.waitForTimeout(200);
  await page.keyboard.press("PageDown");
  await page.waitForTimeout(200);
  assert.equal(await page.evaluate(() => location.hash), `#/presenter/${k + 1}`);
  assert.match(norm(await page.textContent(".pl-pres__marge h1")), /Donnée ou information/);
  assert.equal(await page.locator(".pl-pres__elements li").count(), 4);
  assert.equal(await page.locator(".pl-pres__elements li[data-visible]").count(), 0);
  for (let r = 1; r <= 4; r++) await page.keyboard.press("PageDown");
  await page.waitForTimeout(200);
  assert.equal(await page.locator(".pl-pres__elements li[data-visible]").count(), 4);
  await verifierPropre(page, erreurs);
  await fermer();

  const petit = await ouvrir(`presenter/${k}/6`, { largeur: 1280, hauteur: 720 });
  await petit.page.waitForTimeout(200);
  await verifierPropre(petit.page, petit.erreurs);
  await petit.fermer();
});
