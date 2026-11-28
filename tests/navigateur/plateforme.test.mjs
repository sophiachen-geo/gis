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

const hash = (page) => page.evaluate(() => location.hash);
const attendre = (page, ms = 200) => page.waitForTimeout(ms);

test("diaporama : 13 diapositives ; le schéma se construit révélation par révélation (Page↓ / Page↑)", async () => {
  const { page, erreurs, fermer } = await ouvrir("presenter/2", { largeur: 1920, hauteur: 1080 });
  assert.equal(await page.locator(".dp__progres li").count(), 13);
  assert.equal(await page.getAttribute(".dp__diapo", "data-gabarit"), "ensembles");
  // révélation 0 : les données mêlées, rien n’est trié
  assert.equal(await page.locator(".dpm-pastille[data-triee]").count(), 0);
  assert.equal(await page.getAttribute(".dpm-ens__g-int", "data-montre"), "false");
  await page.keyboard.press("PageDown");
  await attendre(page);
  assert.equal(await hash(page), "#/presenter/2/1");
  // révélation 1 : les trois références spatiales rejoignent le sous-ensemble
  assert.equal(await page.locator(".dpm-pastille[data-triee]").count(), 3);
  assert.equal(await page.getAttribute(".dpm-ens__g-int", "data-montre"), "true");
  for (let k = 2; k <= 4; k++) {
    await page.keyboard.press("ArrowRight");
    await attendre(page);
    assert.equal(await hash(page), `#/presenter/2/${k}`);
  }
  assert.equal(await page.getAttribute(".dpm-ens__info-texte", "data-montre"), "true");
  await page.keyboard.press(" ");
  await attendre(page);
  assert.equal(await hash(page), "#/presenter/3");
  await page.keyboard.press("PageUp");
  await attendre(page);
  assert.equal(await hash(page), "#/presenter/2/4");
  await verifierPropre(page, erreurs);
  await fermer();
});

test("diaporama : toucher à droite avance, à gauche recule ; balayer change de diapo", async () => {
  const { page, erreurs, fermer } = await ouvrir("presenter/1", { largeur: 390, hauteur: 844 });
  await page.mouse.click(320, 420);
  await attendre(page);
  assert.equal(await hash(page), "#/presenter/2");
  await page.mouse.click(40, 420);
  await attendre(page);
  assert.equal(await hash(page), "#/presenter/1");
  // balayage vers la gauche : diapo suivante (la diapo 1 n’a pas de révélation)
  await page.mouse.move(330, 420);
  await page.mouse.down();
  await page.mouse.move(200, 425, { steps: 4 });
  await page.mouse.move(80, 430, { steps: 4 });
  await page.mouse.up();
  await attendre(page);
  assert.equal(await hash(page), "#/presenter/2");
  // un lien ou un bouton ne fait pas avancer
  await page.click(".dp__fleche:not(.dp__fleche--suivant)");
  await attendre(page);
  assert.equal(await hash(page), "#/presenter/1");
  await verifierPropre(page, erreurs);
  await fermer();
});

test("diaporama : chaque diapo, à chaque révélation, sans erreur ni débordement (projecteur, ordinateur, iPad, téléphone)", async () => {
  for (const [largeur, hauteur] of [[1920, 1080], [1280, 720], [1180, 820], [820, 1180], [390, 844]]) {
    const { page, erreurs, fermer } = await ouvrir("presenter/1", { largeur, hauteur });
    const n = await page.locator(".dp__progres li").count();
    for (let i = 1; i <= n; i++) {
      await page.evaluate((k) => (location.hash = `#/presenter/${k}/9`), i);
      await attendre(page, 120);
      const r = Number(await page.getAttribute(".dp__diapo", "data-revelation"));
      for (let k = 0; k <= r; k++) {
        await page.evaluate(([i, k]) => (location.hash = `#/presenter/${i}/${k}`), [i, k]);
        await attendre(page, 90);
        const d = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        assert.ok(d <= 1, `diapo ${i}/${k} : débordement horizontal à ${largeur} px`);
      }
    }
    assert.deepEqual(erreurs, [], `erreurs à ${largeur} × ${hauteur}`);
    await fermer();
  }
});

test("diaporama : texte d’au moins 16 px en projection (hors crédits et commandes)", async () => {
  const { page, erreurs, fermer } = await ouvrir("presenter/1", { largeur: 1920, hauteur: 1080 });
  const n = await page.locator(".dp__progres li").count();
  for (let i = 1; i <= n; i++) {
    await page.evaluate((k) => (location.hash = `#/presenter/${k}/9`), i);
    await attendre(page, 700);
    await page.evaluate(() => document.querySelectorAll(".dp-credit, .dp__pied, .dp__tete").forEach((e) => e.setAttribute("aria-hidden", "true")));
    const min = await plusPetitTexte(page, ".dp__diapo");
    assert.ok(min >= 15.9, `diapo ${i} : texte de ${min.toFixed(1)} px`);
  }
  assert.deepEqual(erreurs, []);
  await fermer();
});

test("diaporama : chaque photo est créditée (auteur et licence)", async () => {
  const { page, erreurs, fermer } = await ouvrir("presenter/1", { largeur: 1280, hauteur: 720 });
  const n = await page.locator(".dp__progres li").count();
  for (let i = 1; i <= n; i++) {
    await page.evaluate((k) => (location.hash = `#/presenter/${k}/9`), i);
    await attendre(page, 150);
    const sans = await page.evaluate(() => [...document.querySelectorAll(".dpm-photo")].filter((f) => !/CC|domaine|Public/i.test(f.querySelector(".dp-credit")?.textContent ?? "")).length);
    assert.equal(sans, 0, `diapo ${i} : photo sans crédit`);
  }
  assert.deepEqual(erreurs, []);
  await fermer();
});

test("définitions officielles : citées avec leur source dans le schéma, le glossaire et la diapo finale", async () => {
  const { page, erreurs, fermer } = await ouvrir("presenter/2", { largeur: 1920, hauteur: 1080 });
  // une définition officielle par révélation du schéma, avec un lien vers sa source
  const vues = [];
  for (let k = 0; k <= 4; k++) {
    await page.evaluate((k) => (location.hash = `#/presenter/2/${k}`), k);
    await attendre(page, 250);
    vues.push(await page.textContent(".dpm-ens__def figcaption b"));
    assert.match(await page.getAttribute(".dpm-ens__def .dpm-def__source a", "href"), /^https:\/\//);
  }
  assert.deepEqual(vues, ["donnée", "donnée géographique", "référence spatiale", "système d'information géographique", "information"]);
  assert.match(await page.textContent(".dpm-ens__def .dpm-def__source"), /ISO\/IEC 2382-1:1993/);
  // diapo finale : au moins douze définitions, chacune avec sa source
  await page.evaluate(() => (location.hash = "#/presenter/13"));
  await attendre(page, 300);
  const n = await page.locator(".dpm-defs__liste > div").count();
  assert.ok(n >= 12, `${n} définitions`);
  assert.equal(await page.locator(".dpm-defs__liste > div a[href^='https://']").count(), n);
  await verifierPropre(page, erreurs);
  await fermer();
  // glossaire : la rive, citée depuis le règlement, avec l'article
  const g = await ouvrir("glossaire/rive");
  assert.match(await g.page.textContent("#terme-rive .pl-officielle__source"), /RLRQ, c\. Q-2, r\. 0\.1, art\. 4/);
  assert.match(await g.page.textContent("#terme-donnee-reference-spatiale .pl-officielle"), /ISO 19109:2015, art\. 4\.13/);
  await verifierPropre(g.page, g.erreurs);
  await g.fermer();
  // Québec et Canada : références officielles et extraits de loi, avec leur source
  const q = await ouvrir("page/quebec", { largeur: 390, hauteur: 844 });
  assert.ok((await q.page.locator(".pl-citation").count()) >= 10);
  assert.match(await q.page.textContent("main"), /Loi sur les arpenteurs-géomètres, RLRQ, c\. A-23, art\. 34/);
  const texteQ = await q.page.textContent("main");
  assert.match(texteQ, /L\.R\.C\. \(1985\), ch\. P-21, art\. 3/);
  assert.match(texteQ, /Base de données toponymiques du Canada/);
  assert.match(texteQ, /NAD83 \(SCRS\) \/ MTM fuseau 7/);
  assert.doesNotMatch(texteQ, /drone|aéronef/i);
  await verifierPropre(q.page, q.erreurs);
  await q.fermer();
});

test("vue des notes : se charge", async () => {
  const { page, erreurs, fermer } = await ouvrir("notes");
  await page.waitForTimeout(300);
  assert.deepEqual(erreurs, []);
  await fermer();
});
