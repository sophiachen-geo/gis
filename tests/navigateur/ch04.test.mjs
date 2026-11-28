/** Chapitre 4 — classement : chaque cas, chaque type de réponse, l’hypothèse, le clavier, la présentation. */
import { test, after } from "node:test";
import assert from "node:assert/strict";
import { ouvrir, verifierPropre, fermerNav } from "./outils.mjs";

after(fermerNav);

/** Meilleure réponse et type de chaîne attendus pour chaque cas (contenu/ch04.ts). */
const ATTENDU = {
  "temperature-seule": ["aucune", "rompue"],
  "temperature-coordonnees": ["directe", "directe"],
  adresse: ["indirecte", "indirecte"],
  lot: ["indirecte", "indirecte"],
  population: ["indirecte", "indirecte"],
  "photo-sans": ["aucune", "rompue"],
  "photo-gps": ["directe", "directe"],
  "image-georeferencee": ["directe", "directe"],
  "plan-numerise": ["aucune", "rompue"],
  hauteurs: ["depend", "conditionnelle"],
  "coordonnees-sans-systeme": ["depend", "conditionnelle"],
  toponyme: ["depend", "conditionnelle"],
};

/** Plus petit texte visible d’un conteneur (px), SVG compris ; les appels de référence de la plateforme sont exclus. */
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

const repondre = async (page, cas, reponse) => {
  await page.locator(`[data-cas="${cas}"]`).click();
  await page.locator(`.ch04-question label:has(input[value="${reponse}"])`).click();
  await page.locator(".ch04-question").getByRole("button", { name: "Vérifier" }).click();
};

test("la figure 4.1 se charge, avec ses douze cas, sans erreur ni débordement", async () => {
  for (const [largeur, hauteur] of [[1440, 900], [1024, 768], [390, 844]]) {
    const { page, erreurs, fermer } = await ouvrir("chapitre/4", { largeur, hauteur });
    assert.equal(await page.locator("[data-cas]").count(), 12);
    assert.match(await page.textContent(".pl-definition"), /associée à une localisation dans un espace défini, directement par des coordonnées ou indirectement par une référence géographique exploitable/);
    assert.match(await page.textContent(".pl-figure"), /Données fictives/);
    // avant la réponse : la structure de la chaîne, sans contenu
    assert.equal(await page.locator(".ch04-chaine-vide").count(), 1);
    await verifierPropre(page, erreurs).catch((e) => { throw new Error(`${largeur} px : ${e.message}`); });
    await fermer();
  }
});

test("chaque cas : la meilleure réponse est jugée juste et trace la bonne chaîne de référence", async () => {
  const { page, erreurs, fermer } = await ouvrir("chapitre/4");
  let n = 0;
  for (const [cas, [reponse, type]] of Object.entries(ATTENDU)) {
    await repondre(page, cas, reponse);
    const retro = page.locator(".ch04-retro");
    assert.equal(await retro.getAttribute("data-verdict"), "juste", cas);
    assert.match(await retro.textContent(), /^Juste\./, cas);
    assert.match(await retro.textContent(), /Pourquoi/, cas);
    assert.equal(await page.locator(`.ch04-cas .ch04-chaine[data-type="${type}"]`).count(), 1, `${cas} : chaîne ${type}`);
    // un lieu dessiné pour les chaînes complètes, « aucun lieu » sinon
    const plan = await page.locator(".ch04-cas .ch04-plan svg").count();
    assert.equal(plan > 0, type === "directe" || type === "indirecte", `${cas} : plan`);
    // le lieu retrouvé par une source externe est une information dérivée (encre d’accent)
    if (type === "indirecte") assert.ok(await page.locator(".ch04-cas .ch04-legende-lieu--derive").count(), `${cas} : légende dérivée`);
    // le registre marque le cas examiné
    assert.match(await page.textContent(`[data-cas="${cas}"]`), /Juste/i);
    n++;
    assert.match(await page.textContent(".ch04-registre__bilan"), new RegExp(`^${n} cas examinés sur 12`));
  }
  await verifierPropre(page, erreurs);
  assert.ok((await plusPetit(page, ".ch04")) >= 13.5, "texte de moins de 13,5 px dans la figure");
  await fermer();
});

test("réponses en partie justes et fausses : verdict et explication propres à la réponse", async () => {
  const { page, erreurs, fermer } = await ouvrir("chapitre/4");
  await repondre(page, "population", "depend");
  assert.equal(await page.locator(".ch04-retro").getAttribute("data-verdict"), "nuance");
  assert.match(await page.textContent(".ch04-retro"), /En partie\..*limites municipales/s);
  await repondre(page, "photo-sans", "depend");
  assert.equal(await page.locator(".ch04-retro").getAttribute("data-verdict"), "non");
  assert.match(await page.textContent(".ch04-retro"), /reconnaissance est une interprétation humaine/);
  // les autres options sont verrouillées après la vérification, puis « Recommencer » libère le cas
  assert.ok(await page.locator('.ch04-question input[value="directe"]').isDisabled());
  await page.locator(".ch04-question").getByRole("button", { name: "Recommencer" }).click();
  assert.equal(await page.locator(".ch04-retro").count(), 0);
  assert.equal(await page.locator(".ch04-chaine-vide").count(), 1);
  assert.equal(await page.locator(".ch04-question input:checked").count(), 0);
  await verifierPropre(page, erreurs);
  await fermer();
});

test("cas conditionnels : l’hypothèse complète la chaîne (supposée, en tireté)", async () => {
  const { page, erreurs, fermer } = await ouvrir("chapitre/4");
  for (const [cas, type] of [["hauteurs", "indirecte"], ["coordonnees-sans-systeme", "directe"], ["toponyme", "indirecte"]]) {
    await repondre(page, cas, "depend");
    const bascule = page.locator(".ch04-hypothese .pl-bascule");
    assert.equal(await bascule.getAttribute("aria-pressed"), "false");
    assert.equal(await page.locator(".ch04-cas .ch04-plan svg").count(), 0, `${cas} : pas de lieu sans hypothèse`);
    await bascule.click();
    assert.equal(await bascule.getAttribute("aria-pressed"), "true");
    assert.equal(await page.locator(`.ch04-cas .ch04-chaine[data-type="${type}"]`).count(), 1, `${cas} : chaîne ${type}`);
    assert.equal(await page.locator('.ch04-cas .ch04-station[data-etat="hypothese"]').count() >= 1, true, `${cas} : maillon supposé`);
    assert.equal(await page.locator(".ch04-cas .ch04-plan svg").count(), 1, `${cas} : lieu dessiné`);
    assert.ok((await page.textContent(".ch04-hypothese__texte")).length > 40);
    await bascule.click();
    assert.equal(await page.locator(".ch04-cas .ch04-plan svg").count(), 0);
  }
  await verifierPropre(page, erreurs);
  await fermer();
});

test("au clavier : choisir un cas, répondre, vérifier, passer au cas suivant", async () => {
  const { page, erreurs, fermer } = await ouvrir("chapitre/4");
  await page.locator('[data-cas="lot"]').focus();
  await page.keyboard.press("Enter");
  assert.equal(await page.locator('[data-cas="lot"]').getAttribute("aria-current"), "true");
  assert.match(await page.textContent(".ch04-cas__tete h4"), /lot cadastral/);
  // première option, puis flèche vers le bas : « indirectement »
  await page.locator('.ch04-question input[value="directe"]').focus();
  await page.keyboard.press("Space");
  await page.keyboard.press("ArrowDown");
  assert.ok(await page.locator('.ch04-question input[value="indirecte"]').isChecked());
  await page.keyboard.press("Tab");
  assert.equal(await page.evaluate(() => document.activeElement?.textContent), "Vérifier");
  await page.keyboard.press("Enter");
  assert.equal(await page.locator(".ch04-retro").getAttribute("data-verdict"), "juste");
  await page.locator(".ch04-question").getByRole("button", { name: "Cas suivant" }).click();
  assert.equal(await page.locator('[data-cas="population"]').getAttribute("aria-current"), "true");
  await verifierPropre(page, erreurs);
  await fermer();
});

test("exercices du chapitre : rétroaction expliquée", async () => {
  const { page, erreurs, fermer } = await ouvrir("chapitre/4");
  const ex = page.locator(".pl-exercice");
  assert.equal(await ex.count(), 3);
  // exercice à réponses multiples : les deux bonnes réponses
  await ex.nth(0).getByRole("checkbox").nth(0).click();
  await ex.nth(0).getByRole("checkbox").nth(1).click();
  await ex.nth(0).getByRole("button", { name: "Vérifier" }).click();
  assert.match(await ex.nth(0).textContent(), /Réponse juste\./);
  await ex.nth(1).getByRole("radio").nth(1).click();
  await ex.nth(1).getByRole("button", { name: "Vérifier" }).click();
  assert.match(await ex.nth(1).textContent(), /Réponse juste\./);
  await ex.nth(2).getByRole("radio").nth(0).click();
  await ex.nth(2).getByRole("button", { name: "Vérifier" }).click();
  assert.match(await ex.nth(2).textContent(), /Relisez les explications/);
  assert.match(await ex.nth(2).textContent(), /repère connu/);
  await verifierPropre(page, erreurs);
  await fermer();
});

test("présentation : la définition, trois données, puis leurs chaînes révélées par l’enseignant", async () => {
  for (const [largeur, hauteur] of [[1920, 1080], [1280, 720]]) {
    const { page, erreurs, fermer } = await ouvrir("presenter/1", { largeur, hauteur });
    const n = await page.locator(".pl-pres__axe li").count();
    let k = 0;
    for (let i = 1; i <= n && !k; i++) {
      await page.evaluate((x) => (location.hash = `#/presenter/${x}`), i);
      await page.waitForTimeout(120);
      if ((await page.locator(".ch04--projete").count()) > 0) k = i;
    }
    assert.ok(k > 0, "étape du chapitre 4 introuvable");
    assert.match(await page.textContent(".pl-pres__texte"), /^Une donnée à référence spatiale est une donnée associée à une localisation dans un espace défini/);
    assert.equal(await page.locator(".ch04-projete__cas > li").count(), 3);
    assert.equal(await page.locator(".ch04--projete .ch04-chaine").count(), 0, "rien n’est révélé d’emblée");
    await page.locator(".pl-pres").focus();
    await page.keyboard.press("ArrowRight");
    await page.waitForTimeout(250);
    assert.match(await page.evaluate(() => location.hash), new RegExp(`#/presenter/${k}/1$`));
    assert.equal(await page.locator(".ch04--projete .ch04-chaine").count(), 3);
    for (const t of ["rompue", "directe", "indirecte"]) assert.equal(await page.locator(`.ch04--projete .ch04-chaine[data-type="${t}"]`).count(), 1, t);
    // la figure tient dans sa zone, sans texte de moins de 16 px
    const deborde = await page.evaluate(() => {
      const z = document.querySelector(".pl-pres__figure").getBoundingClientRect();
      return [...document.querySelectorAll(".ch04--projete *")].some((e) => { const b = e.getBoundingClientRect(); return b.height > 0 && b.bottom > z.bottom + 2; });
    });
    assert.ok(!deborde, `la figure déborde à ${largeur} × ${hauteur}`);
    assert.ok((await plusPetit(page, ".pl-pres")) >= 16, "texte de moins de 16 px en projection");
    await verifierPropre(page, erreurs);
    await fermer();
  }
});
