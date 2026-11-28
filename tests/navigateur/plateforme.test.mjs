/** Plateforme : toutes les vues se chargent, la présentation se pilote au clavier. */
import { test, after } from "node:test";
import assert from "node:assert/strict";
import { ouvrir, verifierPropre, fermerNav, plusPetitTexte } from "./outils.mjs";

after(fermerNav);

test("accueil, chapitres, glossaire, références, résumé : sans erreur ni débordement", async () => {
  for (const h of ["", ...Array.from({ length: 10 }, (_, i) => `chapitre/${i + 1}`), "glossaire", "references", "resume"]) {
    for (const [largeur, hauteur] of [[1440, 900], [1024, 768], [390, 844]]) {
      const { page, erreurs, fermer } = await ouvrir(h, { largeur, hauteur });
      await verifierPropre(page, erreurs).catch((e) => { throw new Error(`#/${h} à ${largeur} px : ${e.message}`); });
      await fermer();
    }
  }
});

test("présentation : la première étape montre les objectifs, Page↓ avance, Page↑ recule", async () => {
  const { page, erreurs, fermer } = await ouvrir("presenter/1", { largeur: 1920, hauteur: 1080 });
  assert.match(await page.textContent(".pl-pres__marge h1"), /À la fin de cette leçon/);
  assert.equal(await page.locator(".pl-pres__elements li[data-visible]").count(), 3);
  const n = await page.locator(".pl-pres__axe li").count();
  assert.ok(n >= 1);
  if (n > 1) {
    await page.keyboard.press("PageDown");
    await page.waitForTimeout(150);
    assert.notEqual(await page.evaluate(() => location.hash), "#/presenter/1");
    await page.keyboard.press("PageUp");
    await page.waitForTimeout(150);
    assert.equal(await page.evaluate(() => location.hash), "#/presenter/1");
  }
  assert.ok((await plusPetitTexte(page, ".pl-pres")) >= 16, "texte de moins de 16 px en projection");
  await verifierPropre(page, erreurs);
  await fermer();
});

test("présentation : chaque étape se charge sans erreur, à 1920 × 1080 et 1280 × 720", async () => {
  for (const [largeur, hauteur] of [[1920, 1080], [1280, 720]]) {
    const { page, erreurs, fermer } = await ouvrir("presenter/1", { largeur, hauteur });
    const n = await page.locator(".pl-pres__axe li").count();
    for (let i = 1; i <= n; i++) {
      await page.evaluate((k) => (location.hash = `#/presenter/${k}`), i);
      await page.waitForTimeout(250);
      const d = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      assert.ok(d <= 1, `étape ${i} : débordement horizontal à ${largeur} px`);
    }
    assert.deepEqual(erreurs, []);
    await fermer();
  }
});

test("vue des notes : se charge", async () => {
  const { page, erreurs, fermer } = await ouvrir("notes");
  await page.waitForTimeout(300);
  assert.deepEqual(erreurs, []);
  await fermer();
});
