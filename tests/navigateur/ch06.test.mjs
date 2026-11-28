/**
 * Chapitre 6 — inspecteur (fig. 6.1), laboratoire de représentation (fig. 6.2), explorateur de
 * formats (fig. 6.3) et étape de présentation. Lancer le serveur (npm run dev), puis :
 *   node --test tests/navigateur/ch06.test.mjs
 */
import { test, after } from "node:test";
import assert from "node:assert/strict";
import { ouvrir, verifierPropre, fermerNav } from "./outils.mjs";

after(fermerNav);

/** Nombre français (espaces fines, virgule décimale) → nombre. */
const lireNombre = (t) => Number(t.replace(/[\s  ]/g, "").replace(",", ".").replace("−", "-"));
/** Plus petit corps de texte visible dans les figures du chapitre (px écran). */
const plusPetitDansFigures = (page) =>
  page.evaluate(() => {
    let min = Infinity;
    for (const fig of document.querySelectorAll("figure.pl-figure")) {
      const w = document.createTreeWalker(fig, NodeFilter.SHOW_TEXT);
      for (let n = w.nextNode(); n; n = w.nextNode()) {
        if (n.textContent.trim().length < 2) continue;
        const el = n.parentElement;
        const cs = getComputedStyle(el);
        if (cs.visibility === "hidden" || cs.display === "none" || el.closest("[aria-hidden='true']")) continue;
        let px = parseFloat(cs.fontSize);
        if (el instanceof SVGElement && el.getScreenCTM) { const m = el.getScreenCTM(); if (m) px *= Math.hypot(m.a, m.b); }
        min = Math.min(min, px);
      }
    }
    return min;
  });

test("6.1 : choisir une entité met à jour fiche, table et géométrie ; les métadonnées restent au niveau du jeu", async () => {
  const { page, erreurs, fermer } = await ouvrir("chapitre/6");
  const fig = page.locator(".ch06-anat");
  const nom = fig.locator(".ch06-fiche__nom");
  const meta = fig.locator(".ch06-jeu__tete");
  assert.equal(await nom.textContent(), "Érable A");
  const metaAvant = await meta.textContent();
  assert.match(metaAvant, /EPSG:2949/);
  assert.match(metaAvant, /Producteur/);
  assert.match(await fig.locator('[data-composante="geometrie"]').textContent(), /Point .*dimension 0/);
  assert.match(await fig.locator(".ch06-table tr[aria-selected='true']").textContent(), /érable à sucre/);

  // l’école : un polygone, une année de construction, une autre table
  await fig.locator(".ch06-choix-texte", { hasText: "École" }).click();
  assert.equal(await nom.textContent(), "École");
  assert.match(await fig.locator(".ch06-table__titre").textContent(), /batiments/);
  assert.match(await fig.locator('[data-composante="temps"]').textContent(), /1967/);
  const geom = await fig.locator('[data-composante="geometrie"]').textContent();
  assert.match(geom, /Polygone/);
  assert.match(geom, /aire 200\s?m²/);
  assert.equal(await fig.locator('[data-composante="geometrie"] .pl-info').count() > 0, true, "l’aire calculée porte l’encre de l’information");

  // l’allée, choisie sur le plan au clavier : une ligne, aucune information temporelle propre
  await fig.locator('svg [role="button"][aria-label="Allée des Érables"]').focus();
  await page.keyboard.press("Enter");
  assert.equal(await nom.textContent(), "Allée des Érables");
  assert.match(await fig.locator('[data-composante="geometrie"]').textContent(), /Ligne .*longueur/);
  assert.equal(await fig.locator('[data-composante="temps"] [data-sans-temps]').count(), 1);

  // depuis la table : le chêne C (sélection synchronisée avec le plan)
  await fig.locator(".ch06-choix-texte", { hasText: "Érable A" }).click();
  await fig.locator('.ch06-table button[aria-label="Choisir Chêne C"]').click();
  assert.equal(await nom.textContent(), "Chêne C");
  assert.equal(await fig.locator('svg [data-cle="arbre-C"]').getAttribute("aria-pressed"), "true");
  assert.equal(await fig.locator('svg [data-cle="arbre-A"]').getAttribute("aria-pressed"), "false");

  // les métadonnées n’ont pas bougé et ne sont jamais dans la table d’attributs
  assert.equal(await meta.textContent(), metaAvant);
  assert.equal(await fig.locator(".ch06-table .ch06-meta, .ch06-table .ch06-jeu__tete").count(), 0);
  const entetes = (await fig.locator(".ch06-table thead").textContent()).toLowerCase();
  for (const mot of ["producteur", "licence", "méthode", "epsg", "généalogie"]) assert.ok(!entetes.includes(mot), `« ${mot} » dans la table`);
  await verifierPropre(page, erreurs);
  await fermer();
});

test("6.1 : composantes reliées par des lignes de rappel ; qualité du jeu et adéquation à l’usage", async () => {
  const { page, erreurs, fermer } = await ouvrir("chapitre/6");
  const fig = page.locator(".ch06-anat");
  const R = fig.locator(".ch06-composante-bouton", { hasText: "Référence spatiale" });
  await R.click();
  assert.equal(await R.getAttribute("aria-pressed"), "true");
  await page.mouse.move(0, 0);
  await page.waitForTimeout(150);
  assert.ok((await fig.locator(".ch06-fils path.pl-rappel").count()) >= 2, "lignes de rappel R");
  assert.equal(await fig.locator('.ch06-meta [data-aussi="reference"][data-allume]').count(), 1, "le SRC du jeu s’allume");
  await fig.locator(".ch06-composante-bouton", { hasText: "Géométrie" }).click();
  await page.mouse.move(0, 0);
  await page.waitForTimeout(150);
  assert.ok((await fig.locator(".ch06-fils path.pl-rappel").count()) >= 2, "lignes de rappel G");
  assert.equal(await fig.locator('[data-composante="attributs"][data-attenue]').count(), 1, "les autres composantes s’estompent");

  const bilan = fig.locator(".ch06-bilan");
  assert.match(await bilan.textContent(), /^Adéquat/);
  await fig.locator(".ch06-usages label", { hasText: "clôture" }).click();
  assert.match(await bilan.textContent(), /Pas adéquat/);
  assert.equal(await fig.locator('tr[data-cle="position"] [data-verdict]').getAttribute("data-verdict"), "non");
  assert.equal(await fig.locator('tr[data-cle="hauteur"] [data-verdict]').getAttribute("data-verdict"), "sans");
  await fig.locator(".ch06-usages label", { hasText: "Inventaire" }).click();
  assert.match(await bilan.textContent(), /^Adéquat/);
  // la portée : l’exactitude des hauteurs ne porte pas sur l’école
  await fig.locator(".ch06-choix-texte", { hasText: "École" }).click();
  assert.equal(await fig.locator('tr[data-cle="hauteur"][data-hors]').count(), 1);
  assert.equal(await fig.locator('tr[data-cle="position"][data-hors]').count(), 0);
  await verifierPropre(page, erreurs);
  await fermer();
});

test("6.2 : changer de représentation, de résolution, comparer côte à côte", async () => {
  const { page, erreurs, fermer } = await ouvrir("chapitre/6");
  const fig = page.locator(".ch06-repr");
  const p1 = fig.locator(".ch06-panneau").nth(0), p2 = fig.locator(".ch06-panneau").nth(1);
  assert.equal(await p1.getAttribute("data-representation"), "polygone");
  assert.equal(await p2.getAttribute("data-representation"), "matrice");
  const mesure = async (p, libelle) => (await p.locator(".ch06-mesures dl > div").filter({ has: page.locator("dt", { hasText: new RegExp("^" + libelle) }) }).locator("dd").textContent()).trim();

  // grille : 2 m → 4 m → 0,5 m ; l’aire des cellules diminue quand la grille s’affine
  assert.match(await mesure(p2, "Cellules"), /22 × 24 = 528/);
  const aire2 = lireNombre((await mesure(p2, "Aire des cellules")).split("m²")[0]);
  const curseur = p2.locator('input[type="range"]');
  await curseur.focus();
  await page.keyboard.press("Home");
  assert.match(await mesure(p2, "Cellules"), /11 × 12 = 132/);
  assert.equal(await curseur.getAttribute("aria-valuetext"), "4 m");
  const aire4 = lireNombre((await mesure(p2, "Aire des cellules")).split("m²")[0]);
  await page.keyboard.press("End");
  assert.match(await mesure(p2, "Cellules"), /88 × 96/);
  const aire05 = lireNombre((await mesure(p2, "Aire des cellules")).split("m²")[0]);
  assert.ok(aire4 > aire2 && aire2 > aire05, `aires ${aire4} > ${aire2} > ${aire05}`);
  assert.match(await mesure(p2, "Hauteur maximale"), /12,0/);

  // polygone : plus de sommets, aire plus proche de la référence
  const aireP = async () => lireNombre((await mesure(p1, "Aire de canopée")).split("m²")[0]);
  const a24 = await aireP();
  await p1.locator('input[type="range"]').focus();
  await page.keyboard.press("Home");
  assert.ok((await aireP()) < a24, "6 sommets : aire plus petite");

  // les autres modèles dans le panneau 1 ; le panneau 2 ne bouge pas
  const choisir = async (p, nom) => {
    const b = p.getByRole("radio", { name: nom, exact: true });
    await b.click();
    assert.equal(await b.getAttribute("aria-checked"), "true");
  };
  await choisir(p1, "Point");
  assert.equal(await p1.locator('input[type="range"]').count(), 0, "un point n’a pas de résolution");
  assert.equal(lireNombre(await mesure(p1, "Entités")), 3);
  await choisir(p1, "Ligne");
  assert.match(await mesure(p1, "Longueur"), /m$/);
  await choisir(p1, "Nuage de points");
  assert.ok((await p1.locator(".ch06-dessin path.ch06-retour--veg").getAttribute("d")).length > 100);
  const retours = lireNombre(await mesure(p1, "Retours"));
  await p1.locator('input[type="range"]').focus();
  await page.keyboard.press("End");
  assert.ok(lireNombre(await mesure(p1, "Retours")) > retours, "densité plus forte, plus de retours");
  await choisir(p1, "Surface triangulée");
  assert.ok((await p1.locator(".ch06-faces path").count()) > 300);
  assert.equal(lireNombre(await mesure(p1, "Sommets")), 320);
  await choisir(p1, "Maillage 3D");
  assert.match(await mesure(p1, "Volume"), /m³/);
  assert.equal(await p2.getAttribute("data-representation"), "matrice");

  // comparer : un ou deux panneaux
  const bascule = fig.locator(".pl-bascule");
  await bascule.click();
  assert.equal(await fig.locator(".ch06-panneau").count(), 1);
  await bascule.click();
  assert.equal(await fig.locator(".ch06-panneau").count(), 2);
  await verifierPropre(page, erreurs);
  await fermer();
});

test("6.3 : chaque format donne la même position de l’érable A ; surlignage lié texte ↔ signification", async () => {
  const { page, erreurs, fermer } = await ouvrir("chapitre/6");
  const fig = page.locator(".ch06-formats");
  const fichier = fig.locator(".ch06-fichier");
  const enMTM7 = async () => {
    const t = await fig.locator(".ch06-meme__en").textContent();
    const [, e, n] = t.match(/E ([\d\s ,]+) · N ([\d\s ,]+)/);
    return { E: lireNombre(e), N: lireNombre(n) };
  };
  const attendu = { E: 246350, N: 5183948 };
  const cas = [
    ["CSV", /5183948\.00/, 0.001],
    ["GeoJSON", /-71\.265632/, 0.1],
    ["GeoPackage", /85 0B 00 00/, 0.001],
    ["GeoTIFF", /ProjectedCSTypeGeoKey \(3072\)/, 0.001],
    ["LAS/LAZ", /LASF/, 1],
    ["GPX", /lat="46\.792521"/, 0.1],
  ];
  for (const [onglet, motif, tol] of cas) {
    await fig.locator(".ch06-onglet", { hasText: onglet }).click();
    assert.equal(await fig.locator(".ch06-onglet", { hasText: onglet }).getAttribute("aria-selected"), "true");
    assert.match(await fichier.textContent(), motif, onglet);
    const p = await enMTM7();
    assert.ok(Math.abs(p.E - attendu.E) <= tol && Math.abs(p.N - attendu.N) <= tol, `${onglet} : ${p.E} ; ${p.N}`);
    assert.ok(lireNombre((await fig.locator(".ch06-meme__ecart").textContent()).replace("m", "")) <= tol);
  }
  // le même CSV, avec une adresse : référencement indirect, pas de coordonnées
  await fig.locator(".ch06-onglet", { hasText: "CSV" }).click();
  await fig.locator(".ch06-variantes label", { hasText: "adresse" }).click();
  assert.match(await fichier.textContent(), /1200, rue des Érables/);
  assert.equal(await fig.locator(".ch06-meme__en").count(), 0);
  assert.match(await fig.locator(".ch06-meme").textContent(), /8\s?000\s?m²/);

  // surlignage lié : survoler la clé du SRC dans le GeoTIFF ouvre son explication, avec une ligne de rappel
  await fig.locator(".ch06-onglet", { hasText: "GeoTIFF" }).click();
  await fig.locator(".ch06-jeton", { hasText: "ProjectedCSTypeGeoKey" }).hover();
  await page.waitForTimeout(150);
  assert.match(await fig.locator(".ch06-annotations li[data-actif]").textContent(), /ProjectedCSTypeGeoKey.*2949/s);
  assert.equal(await fig.locator(".ch06-jeton[data-actif]").count(), 2, "nom et valeur de la clé surlignés");
  assert.ok((await fig.locator(".ch06-fils path.pl-rappel").count()) >= 1);
  // et l’inverse : choisir une explication surligne les éléments du fichier
  await page.mouse.move(0, 0);
  await fig.locator(".ch06-annotation", { hasText: "ModelPixelScaleTag" }).click();
  assert.match(await fig.locator(".ch06-jeton[data-actif]").first().textContent(), /ModelPixelScaleTag/);
  // une cellule de la grille : son centre est recalculé à partir de l’ancrage et de la taille du pixel
  await fig.locator('[role="gridcell"]').first().click();
  assert.match(await fig.locator(".ch06-grille + .ch06-paires").textContent(), /E 246\s?344,5 · N 5\s?183\s?954,5|E 246\s?345,0 · N 5\s?183\s?954,0/);

  // les trois axes : choisir un exemple choisit son fichier
  await fig.locator(".ch06-axes__exemples .ch06-choix-texte", { hasText: "cour_ecole.gpkg · mhc" }).click();
  assert.equal(await fig.locator(".ch06-onglet", { hasText: "GeoPackage" }).getAttribute("aria-selected"), "true");
  assert.match(await fig.locator(".ch06-axes svg").getAttribute("aria-label"), /Matriciel\s:\sgrille/);
  await verifierPropre(page, erreurs);
  await fermer();
});

test("chapitre 6 : sans erreur ni débordement ; texte des figures ≥ 13,5 px (1440, 1024, 390)", async () => {
  for (const [largeur, hauteur] of [[1440, 900], [1024, 768], [390, 844]]) {
    const { page, erreurs, fermer } = await ouvrir("chapitre/6", { largeur, hauteur });
    assert.equal(await page.locator("figure.pl-figure").count(), 3);
    assert.equal(await page.locator(".pl-manquant").count(), 0, "figure manquante");
    await verifierPropre(page, erreurs).catch((e) => { throw new Error(`${largeur} px : ${e.message}`); });
    const min = await plusPetitDansFigures(page);
    assert.ok(min >= 13.5 - 0.01, `${largeur} px : texte de ${min} px`);
    await fermer();
  }
});

test("présentation, chapitre 6 : l’érable A, puis l’enveloppe du jeu révélée ; texte ≥ 16 px", async () => {
  for (const [largeur, hauteur] of [[1920, 1080], [1280, 720]]) {
    const { page, erreurs, fermer } = await ouvrir("presenter/1", { largeur, hauteur });
    const k = await page.evaluate(() => [...document.querySelectorAll(".pl-pres__axe button")].findIndex((b) => /Anatomie de l’érable A/.test(b.getAttribute("aria-label"))) + 1);
    assert.ok(k > 0, "étape du chapitre 6 dans le parcours");
    await page.evaluate((k) => (location.hash = `#/presenter/${k}`), k);
    await page.waitForTimeout(400);
    assert.equal(await page.locator(".ch06-anat--pres .ch06-fiche__nom").textContent(), "Érable A");
    assert.equal(await page.locator(".ch06-anat--pres .ch06-fiche-pres > div").count(), 4, "quatre composantes de l’entité");
    assert.equal(await page.locator(".ch06-anat--pres .ch06-jeu__tete").getAttribute("aria-hidden"), "true", "l’enveloppe du jeu attend la révélation");
    await page.keyboard.press("PageDown");
    await page.waitForTimeout(300);
    assert.equal(await page.evaluate(() => location.hash), `#/presenter/${k}/1`);
    assert.equal(await page.locator(".ch06-anat--pres .ch06-jeu__tete").getAttribute("aria-hidden"), null);
    assert.match(await page.locator(".ch06-anat--pres .ch06-jeu__tete").textContent(), /cour_ecole\.gpkg/);
    assert.match(await page.locator(".ch06-anat--pres .ch06-jeu__pied").textContent(), /Qualité/);
    const min = await page.evaluate(() => {
      let m = Infinity;
      const w = document.createTreeWalker(document.querySelector(".pl-pres"), NodeFilter.SHOW_TEXT);
      for (let n = w.nextNode(); n; n = w.nextNode()) {
        if (n.textContent.trim().length < 2) continue;
        const el = n.parentElement, cs = getComputedStyle(el);
        if (cs.visibility === "hidden" || cs.display === "none" || el.closest("[aria-hidden='true']")) continue;
        let px = parseFloat(cs.fontSize);
        if (el instanceof SVGElement && el.getScreenCTM) { const mm = el.getScreenCTM(); if (mm) px *= Math.hypot(mm.a, mm.b); }
        m = Math.min(m, px);
      }
      return m;
    });
    assert.ok(min >= 16 - 0.01, `${largeur} px : texte de ${min} px en projection`);
    const deborde = await page.evaluate(() => [...document.querySelectorAll(".ch06-anat--pres .ch06-fiche")].some((e) => e.scrollHeight > e.clientHeight + 2));
    assert.equal(deborde, false, "la fiche tient dans l’écran");
    await verifierPropre(page, erreurs);
    await fermer();
  }
});
