/** Chapitre 5 — explorateur des modes de référencement : chaque mécanisme, chaque réglage, le clavier. */
import { test, after } from "node:test";
import assert from "node:assert/strict";
import { ouvrir, verifierPropre, fermerNav } from "./outils.mjs";

after(fermerNav);

const MECANISMES = ["geographiques", "projetees", "tridimensionnelles", "locales", "adresse", "code-postal", "cadastre", "administratif", "toponyme", "relative", "lineaire", "maille"];
const RUBRIQUES = ["Ce qui est enregistré", "Position ou étendue désignée", "Comment retrouver la localisation", "Données ou conventions nécessaires", "Analyses possibles", "Limites"];
const sp = (t) => t.replace(/[  ]/g, " ");

const plusPetit = (page, sel) =>
  page.evaluate((sel) => {
    let min = Infinity;
    const w = document.createTreeWalker(document.querySelector(sel), NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      if (n.textContent.trim().length < 2) continue;
      const el = n.parentElement;
      const cs = getComputedStyle(el);
      if (cs.visibility === "hidden" || cs.display === "none" || el.closest("[hidden], [aria-hidden='true'], .pl-ref")) continue;
      const r = document.createRange();
      r.selectNodeContents(n);
      if (r.getBoundingClientRect().width < 1) continue;
      let px = parseFloat(cs.fontSize);
      if (el instanceof SVGElement && el.getScreenCTM) { const m = el.getScreenCTM(); if (m) px *= Math.hypot(m.a, m.b); }
      min = Math.min(min, px);
    }
    return min;
  }, sel);

const valeur = async (page) => sp(await page.textContent("[data-testid=ch05-valeur]"));
const choisir = (page, n) => page.locator(".ch05-reglages__choix label").nth(n).click();

test("l’explorateur se charge : deux familles, trois mécanismes particuliers, sans erreur ni débordement", async () => {
  for (const [largeur, hauteur] of [[1440, 900], [1024, 768], [390, 844]]) {
    const { page, erreurs, fermer } = await ouvrir("chapitre/5", { largeur, hauteur });
    assert.equal(await page.locator("[data-mecanisme]").count(), 12);
    assert.equal(await page.locator('[data-famille="directe"] [data-mecanisme]').count(), 4);
    assert.equal(await page.locator('[data-famille="indirecte"] [data-mecanisme]').count(), 5);
    assert.equal(await page.locator('[data-famille="particulier"] [data-mecanisme]').count(), 3);
    assert.match(sp(await page.textContent(".ch05-avertissement")), /pédagogique, pas une classification normalisée/);
    await verifierPropre(page, erreurs).catch((e) => { throw new Error(`${largeur} px : ${e.message}`); });
    await fermer();
  }
});

test("chaque mécanisme : la valeur enregistrée, les six rubriques et le dessin du lieu désigné", async () => {
  const { page, erreurs, fermer } = await ouvrir("chapitre/5");
  for (const id of MECANISMES) {
    const b = page.locator(`[data-mecanisme="${id}"]`);
    await b.click();
    assert.equal(await b.getAttribute("aria-pressed"), "true", id);
    assert.equal(await page.locator('[data-mecanisme][aria-pressed="true"]').count(), 1);
    const nom = (await b.locator(".ch05-meca__nom").textContent()).trim();
    assert.match(await page.textContent(".ch05-fiche__titre"), new RegExp(nom), id);
    assert.ok((await valeur(page)).trim().length > 1, `${id} : valeur enregistrée`);
    assert.ok(!/\{\w+\}/.test(await page.textContent(".ch05")), `${id} : gabarit non rempli`);
    const titres = await page.locator(".ch05-rubrique > p.pl-capitales, .ch05-enregistre > p.pl-capitales").allTextContents();
    for (const r of RUBRIQUES) assert.ok(titres.some((t) => t.trim() === r), `${id} : rubrique « ${r} »`);
    assert.equal(await page.locator(".ch05-dessin svg").count(), 1, `${id} : dessin`);
    // le lieu retrouvé par un identifiant, une convention ou un calcul est dessiné à l’encre d’accent
    if (!["projetees", "locales"].includes(id)) assert.ok(await page.locator(".ch05-dessin :is(.pl-derive-zone, .pl-derive-plein, [fill*='points-derive'])").count(), `${id} : information dérivée`);
    assert.ok((await plusPetit(page, ".ch05")) >= 13.5, `${id} : texte de moins de 13,5 px`);
  }
  // valeurs calculées à partir du site : MTM 7, repère local, lot, maille
  await page.locator('[data-mecanisme="projetees"]').click();
  assert.match(await valeur(page), /E 246 350 m ; N 5 183 948 m/);
  await page.locator('[data-mecanisme="locales"]').click();
  assert.match(await valeur(page), /\(50 ; 48\)/);
  await page.locator('[data-mecanisme="cadastre"]').click();
  assert.match(sp(await page.textContent(".ch05-fiche")), /pas la position de l’arbre/);
  await page.locator('[data-mecanisme="adresse"]').click();
  assert.match(sp(await page.textContent(".ch05")), /ne localise pas l’érable A/);
  await verifierPropre(page, erreurs);
  await fermer();
});

test("coordonnées géographiques : le nombre de décimales fixe la cellule des positions compatibles", async () => {
  const { page, erreurs, fermer } = await ouvrir("chapitre/5");
  await page.locator('[data-mecanisme="geographiques"]').click();
  assert.match(await valeur(page), /46,79252° N ; 71,26563° O/);
  assert.equal(await page.locator(".ch05-loupe").count(), 1, "loupe à 5 décimales");
  await choisir(page, 0); // 3 décimales
  assert.match(await valeur(page), /46,793° N ; 71,266° O/);
  assert.match(sp(await page.textContent(".ch05-fiche")), /cellule de 111,2 m du nord au sud sur 76,3 m/);
  assert.equal(await page.locator(".ch05-loupe").count(), 0);
  assert.equal(await page.locator(".ch05-dessin .pl-cote.pl-derive").count(), 1, "écart d’arrondi calculé");
  await choisir(page, 3); // 6 décimales
  assert.match(await valeur(page), /46,792521° N ; 71,265632° O/);
  assert.equal(await page.locator(".ch05-loupe").count(), 1);
  await verifierPropre(page, erreurs);
  await fermer();
});

test("coordonnées projetées : même position, deux couples selon la projection", async () => {
  const { page, erreurs, fermer } = await ouvrir("chapitre/5");
  await page.locator('[data-mecanisme="projetees"]').click();
  assert.match(sp(await page.textContent(".ch05-enregistre")), /EPSG:2949/);
  await choisir(page, 1);
  assert.match(await valeur(page), /E 327 091,1 m ; N 5 184 600,5 m/);
  assert.match(sp(await page.textContent(".ch05-enregistre")), /UTM fuseau 19N, EPSG:2960/);
  assert.ok((await page.locator(".ch05-quadrillage--tirete").count()) > 4, "quadrillage UTM dessiné");
  await verifierPropre(page, erreurs);
  await fermer();
});

test("adresse : la convention de géocodage déplace le point d’adresse", async () => {
  const { page, erreurs, fermer } = await ouvrir("chapitre/5");
  await page.locator('[data-mecanisme="adresse"]').click();
  const distances = [];
  for (let i = 0; i < 3; i++) {
    await choisir(page, i);
    const t = sp(await page.textContent(".ch05-rubrique[data-derive]"));
    distances.push(Number(t.match(/en est à (\d+) m/)[1]));
  }
  assert.deepEqual(distances, [18, 8, 57]);
  assert.match(sp(await page.textContent(".ch05-dessin")), /1100.*1298|1298.*1100/s);
  await verifierPropre(page, erreurs);
  await fermer();
});

test("unités administratives et statistiques ; code postal ; toponyme", async () => {
  const { page, erreurs, fermer } = await ouvrir("chapitre/5");
  await page.locator('[data-mecanisme="administratif"]').click();
  assert.match(await valeur(page), /AD 24230999/);
  await choisir(page, 1);
  assert.match(await valeur(page), /23027/);
  assert.equal(await page.locator(".ch05-prolonge").count(), 4, "le territoire déborde le cadre");
  await page.locator('[data-mecanisme="code-postal"]').click();
  assert.match(await valeur(page), /G1X 0A0/);
  await page.locator('[data-mecanisme="toponyme"]').click();
  assert.match(await valeur(page), /Boisé de la cour de l’école/);
  await verifierPropre(page, erreurs);
  await fermer();
});

test("position relative, référencement linéaire, carroyage : valeurs recalculées", async () => {
  const { page, erreurs, fermer } = await ouvrir("chapitre/5");
  await page.locator('[data-mecanisme="relative"]').click();
  assert.match(await valeur(page), /12,8 m au nord-est du coin nord-ouest/);
  assert.match(sp(await page.textContent(".ch05-fiche")), /s’écarte de 1,\d m/);
  await page.locator('[data-mecanisme="lineaire"]').click();
  assert.match(await valeur(page), /50,6 m ; décalage 8 m à droite/);
  await page.locator('[data-mecanisme="maille"]').click();
  assert.match(await valeur(page), /Maille F5/);
  assert.match(sp(await page.textContent(".ch05-fiche")), /exactement sur une limite/);
  await choisir(page, 0);
  assert.match(await valeur(page), /Maille K10/);
  await choisir(page, 2);
  assert.match(await valeur(page), /Maille C3/);
  assert.doesNotMatch(sp(await page.textContent(".ch05-fiche")), /exactement sur une limite/);
  await verifierPropre(page, erreurs);
  await fermer();
});

test("comparer avec la position mesurée de l’érable A : bascule", async () => {
  const { page, erreurs, fermer } = await ouvrir("chapitre/5");
  await page.locator('[data-mecanisme="cadastre"]').click();
  const bascule = page.locator(".ch05-reglages__comparer .pl-bascule");
  assert.equal(await bascule.getAttribute("aria-pressed"), "true");
  assert.equal(await page.locator(".ch05-comparer").count(), 1);
  await bascule.click();
  assert.equal(await bascule.getAttribute("aria-pressed"), "false");
  assert.equal(await page.locator(".ch05-comparer").count(), 0);
  // la coupe (coordonnées 3D) n’a pas de comparaison : la bascule est masquée
  await page.locator('[data-mecanisme="tridimensionnelles"]').click();
  assert.ok(await page.locator(".ch05-reglages__comparer").isHidden());
  assert.match(sp(await page.textContent(".ch05-dessin")), /sommet : H = 74,4 m \(calculé\)/);
  await verifierPropre(page, erreurs);
  await fermer();
});

test("au clavier : parcourir et choisir les mécanismes", async () => {
  const { page, erreurs, fermer } = await ouvrir("chapitre/5");
  await page.locator('[data-mecanisme="geographiques"]').focus();
  for (let i = 0; i < 4; i++) await page.keyboard.press("Tab");
  assert.equal(await page.evaluate(() => document.activeElement?.dataset.mecanisme), "adresse");
  await page.keyboard.press("Enter");
  assert.equal(await page.locator('[data-mecanisme="adresse"]').getAttribute("aria-pressed"), "true");
  await page.keyboard.press("Space");
  assert.equal(await page.locator('[data-mecanisme="adresse"]').getAttribute("aria-pressed"), "true");
  await verifierPropre(page, erreurs);
  await fermer();
});

test("exercices du chapitre : rétroaction expliquée", async () => {
  const { page, erreurs, fermer } = await ouvrir("chapitre/5");
  const ex = page.locator(".pl-exercice");
  assert.equal(await ex.count(), 3);
  for (const [i, juste] of [[0, 1], [1, 0], [2, 0]]) {
    await ex.nth(i).getByRole("radio").nth(juste).click();
    await ex.nth(i).getByRole("button", { name: "Vérifier" }).click();
    assert.match(await ex.nth(i).textContent(), /Réponse juste\./, `exercice ${i + 1}`);
  }
  await verifierPropre(page, erreurs);
  await fermer();
});
