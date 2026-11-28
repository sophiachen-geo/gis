/** Chapitre 9 — chaîne des notions, défi de qualité (chaque problème, seul et combiné), présentation. */
import { test, after } from "node:test";
import assert from "node:assert/strict";
import { ouvrir, verifierPropre, fermerNav, plusPetitTexte } from "./outils.mjs";

after(fermerNav);

const norm = (s) => (s ?? "").replace(/[  ]/g, " ").replace(/\s+/g, " ").trim();

/** Conclusion « compte tenu des problèmes » de chaque arbre, lue dans la table. */
async function conclusions(page) {
  return page.$$eval(".ch09-q__table tbody tr", (lignes) =>
    Object.fromEntries(lignes.map((l) => [l.querySelector("th").textContent.trim(), l.querySelectorAll("td")[5].textContent.replace(/[  ]/g, " ").trim()])),
  );
}
const ORIGINE = { A: "atteinte possible", B: "atteinte exclue", C: "atteinte exclue" };
const probleme = (page, i) => page.locator(".ch09-q__controles .pl-bascule").nth(i);

test("chapitre 9 : sans erreur ni débordement à 1440, 1024 et 390 px", async () => {
  for (const [largeur, hauteur] of [[1440, 900], [1024, 768], [390, 844]]) {
    const { page, erreurs, fermer } = await ouvrir("chapitre/9", { largeur, hauteur });
    assert.equal(await page.locator(".ch09-c").count(), 1, "fig. 9.1 absente");
    assert.equal(await page.locator(".ch09-q").count(), 1, "fig. 9.2 absente");
    await verifierPropre(page, erreurs).catch((e) => { throw new Error(`${largeur} px : ${e.message}`); });
    if (largeur === 1440) assert.ok((await plusPetitTexte(page, ".pl-article")) >= 13.5, "texte de moins de 13,5 px");
    await fermer();
  }
});

test("fig. 9.1 : chaque notion se choisit ; champs requis et statuts calculés", async () => {
  const { page, erreurs, fermer } = await ouvrir("chapitre/9");
  const notions = page.locator(".ch09-c__notion button");
  assert.equal(await notions.count(), 6);
  assert.equal(await notions.nth(0).getAttribute("aria-pressed"), "true");
  const statuts = await page.$$eval(".ch09-c__statut", (s) => s.map((x) => x.dataset.statut));
  assert.deepEqual(statuts, ["etablie", "hypothese", "non", "non", "non", "non"]);
  // la limite se place juste avant la première notion non établie
  const ordre = await page.$$eval(".ch09-c__notions > li", (l) => l.map((x) => x.className));
  assert.equal(ordre[2], "ch09-c__limite");
  // possibilité : distance et contact calculés
  let plan = norm(await page.locator(".ch09-c__plan svg").textContent());
  assert.match(plan, /8 m ≤ 12 m/);
  // exposition : secteur et partie de l’emprise à portée, calculés
  await notions.nth(1).click();
  assert.equal(await notions.nth(1).getAttribute("aria-pressed"), "true");
  plan = norm(await page.locator(".ch09-c__plan svg").textContent());
  assert.match(plan, /96°/);
  assert.match(plan, /50 m²/);
  assert.match(norm(await page.textContent(".ch09-c__requis")), /Hypothèse/);
  // probabilité de rupture : trois champs requis absents de la couche Arbres
  await notions.nth(2).click();
  assert.equal(await page.locator(".ch09-c__couche thead th[data-requis][data-absent]").count(), 3);
  assert.match(norm(await page.textContent(".ch09-c__requis")), /2 présents dans nos couches, 3 absents/);
  assert.match(norm(await page.locator(".ch09-c__plan svg").textContent()), /non relevés/);
  for (const i of [3, 4, 5]) {
    await notions.nth(i).click();
    assert.equal(await notions.nth(i).getAttribute("aria-pressed"), "true");
    assert.ok((await page.locator(".ch09-c__couche thead th[data-requis][data-absent]").count()) >= 1);
  }
  await verifierPropre(page, erreurs);
  await fermer();
});

test("fig. 9.2 : chaque problème, seul, change (ou non) les conclusions comme le calcule la géométrie", async () => {
  const { page, erreurs, fermer } = await ouvrir("chapitre/9");
  await page.locator(".ch09-q").scrollIntoViewIfNeeded();
  assert.deepEqual(await conclusions(page), ORIGINE);
  assert.match(norm(await page.textContent(".ch09-q__bilan")), /Aucune conclusion ne change/);

  const attendus = [
    { i: 0, nom: "hauteurs périmées", c: { ...ORIGINE, C: "atteinte possible" } },
    { i: 1, nom: "arbre manquant", c: { ...ORIGINE, D: "atteinte possible" } },
    { i: 2, nom: "repère erroné", c: { ...ORIGINE, A: "atteinte exclue" } },
    { i: 3, nom: "position incertaine", c: { A: "incertaine", B: "atteinte exclue", C: "incertaine" } },
    { i: 4, nom: "emprise périmée", c: { ...ORIGINE, C: "atteinte possible" } },
    { i: 5, nom: "hauteur incertaine", c: ORIGINE },
  ];
  for (const { i, nom, c } of attendus) {
    await probleme(page, i).click();
    assert.equal(await probleme(page, i).getAttribute("aria-pressed"), "true");
    assert.deepEqual(await conclusions(page), c, nom);
    const changes = Object.keys(c).filter((k) => c[k] !== ORIGINE[k]).length;
    const bilan = norm(await page.textContent(".ch09-q__bilan"));
    if (changes) assert.match(bilan, new RegExp(`^${changes} conclusion`), nom);
    else assert.match(bilan, /Aucune conclusion ne change/, nom);
    // résultat d’origine inchangé, côte à côte
    const origine = await page.$$eval(".ch09-q__table tbody tr", (l) => l.map((x) => x.querySelectorAll("td")[2].textContent.replace(/[  ]/g, " ").trim()));
    assert.deepEqual(origine.slice(0, 3), [ORIGINE.A, ORIGINE.B, ORIGINE.C], nom);
    await probleme(page, i).click();
    assert.deepEqual(await conclusions(page), ORIGINE, `${nom} retiré`);
  }

  // marques graphiques propres à chaque problème
  await probleme(page, 2).click();
  assert.equal(await page.locator(".ch09-fantome").count(), 3, "positions enregistrées");
  assert.match(norm(await page.locator(".ch09-q__plan svg").textContent()), /B-1/);
  await probleme(page, 2).click();
  await probleme(page, 4).click();
  assert.equal(await page.locator(".ch09-q__plan .ch09-annexe").count(), 1);
  await probleme(page, 4).click();
  await probleme(page, 3).click();
  assert.equal(await page.locator(".ch09-q__plan .ch09-incertitude").count(), 3);
  assert.ok((await page.locator(".ch09-q__plan .ch09-bande").count()) >= 3);
  await probleme(page, 3).click();
  await verifierPropre(page, erreurs);
  await fermer();
});

test("fig. 9.2 : curseurs au clavier (années, ± position, ± hauteur) et seuils", async () => {
  const { page, erreurs, fermer } = await ouvrir("chapitre/9");
  await page.locator(".ch09-q").scrollIntoViewIfNeeded();
  // 10 ans → C atteint par contact ; 9 ans → plus d’atteinte
  await probleme(page, 0).click();
  const annees = page.locator(".ch09-q__controles input[type=range]").first();
  await annees.focus();
  await page.keyboard.press("ArrowLeft");
  assert.equal(await annees.inputValue(), "9");
  assert.equal((await conclusions(page)).C, "atteinte exclue");
  await page.keyboard.press("ArrowRight");
  assert.equal((await conclusions(page)).C, "atteinte possible");
  await probleme(page, 0).click();
  // ± 5 m → incertain ; ± 3 m → rien ne change
  await probleme(page, 3).click();
  const ep = page.locator(".ch09-q__controles input[type=range]").first();
  await ep.focus();
  for (let k = 0; k < 4; k++) await page.keyboard.press("ArrowLeft");
  assert.equal(await ep.inputValue(), "3");
  assert.deepEqual(await conclusions(page), ORIGINE);
  await probleme(page, 3).click();
  // ± 2 m → rien ; ± 4,5 m → A et C incertains
  await probleme(page, 5).click();
  const eh = page.locator(".ch09-q__controles input[type=range]").first();
  await eh.focus();
  for (let k = 0; k < 5; k++) await page.keyboard.press("ArrowRight");
  assert.equal(await eh.inputValue(), "4.5");
  assert.deepEqual(await conclusions(page), { A: "incertaine", B: "atteinte exclue", C: "incertaine" });
  assert.match(norm(await page.textContent(".ch09-q__table")), /12 m ± 4,5/);
  await verifierPropre(page, erreurs);
  await fermer();
});

test("fig. 9.2 : problèmes combinés, réinitialisation, sélection table ↔ plan et ligne de rappel", async () => {
  const { page, erreurs, fermer } = await ouvrir("chapitre/9");
  await page.locator(".ch09-q").scrollIntoViewIfNeeded();
  for (let i = 0; i < 6; i++) await probleme(page, i).click();
  assert.deepEqual(await conclusions(page), { A: "incertaine", B: "atteinte exclue", C: "incertaine", D: "incertaine" });
  assert.match(norm(await page.textContent(".ch09-q__bilan")), /^3 conclusion\(s\) sur 4/);
  assert.equal(await page.locator(".ch09-q__table tbody tr[data-change]").count(), 3);
  // sélection depuis la table : ligne choisie, arbre choisi, cote et ligne de rappel
  await page.locator(".ch09-q__id", { hasText: "C" }).click();
  assert.equal(await page.locator(".ch09-q__id", { hasText: "C" }).getAttribute("aria-pressed"), "true");
  assert.equal(await page.locator(".ch09-q__table tbody tr[aria-selected=true] th").textContent(), "C");
  assert.equal(await page.locator(".ch09-arbre[data-choisi]").count(), 1);
  assert.match(norm(await page.locator(".ch09-q__plan .pl-cote").textContent()), /^7 m$/);
  assert.equal(await page.locator(".ch09-q .ch09-rappel path").count(), 1);
  // sélection depuis le plan, à la souris puis au clavier
  await page.locator(".ch09-arbre[aria-label$=' B']").click();
  assert.equal(await page.locator(".ch09-q__table tbody tr[aria-selected=true] th").textContent(), "B");
  await page.locator(".ch09-arbre[aria-label$=' D']").focus();
  await page.keyboard.press("Enter");
  assert.equal(await page.locator(".ch09-q__table tbody tr[aria-selected=true] th").textContent(), "D");
  // réinitialiser
  await page.getByRole("button", { name: "Réinitialiser" }).click();
  assert.deepEqual(await conclusions(page), ORIGINE);
  assert.equal(await page.locator(".ch09-q__controles .pl-bascule[aria-pressed=true]").count(), 0);
  assert.equal(await page.locator(".ch09-q__table tbody tr[aria-selected=true] th").textContent(), "A");
  await verifierPropre(page, erreurs);
  await fermer();
});

test("exercices du chapitre 9 : bonnes réponses et rétroactions", async () => {
  const { page, erreurs, fermer } = await ouvrir("chapitre/9");
  const ex = page.locator(".pl-exercice");
  assert.equal(await ex.count(), 3);
  for (const [k, bonnes] of [[0, [0]], [1, [0, 1, 2]], [2, [1]]]) {
    const e = ex.nth(k);
    for (const i of bonnes) await e.locator(".pl-exercice__options button").nth(i).click();
    await e.getByRole("button", { name: "Vérifier" }).click();
    assert.equal(norm(await e.locator(".pl-exercice__bilan").textContent()), "Réponse juste.", `exercice ${k + 1}`);
    assert.equal(await e.locator(".pl-exercice__retro").count(), bonnes.length);
    await e.getByRole("button", { name: "Recommencer" }).click();
    const mauvaise = [0, 1, 2, 3, 4].find((i) => !bonnes.includes(i));
    await e.locator(".pl-exercice__options button").nth(mauvaise).click();
    await e.getByRole("button", { name: "Vérifier" }).click();
    assert.match(norm(await e.locator(".pl-exercice__bilan").textContent()), /Relisez/);
    assert.ok((await e.locator(".pl-exercice__retro").count()) >= 1);
  }
  await verifierPropre(page, erreurs);
  await fermer();
});

/** Numéro (1…) de l’étape de présentation dont le titre contient `texte`. */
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

test("présentation du chapitre 9 : révélations pilotées, projection lisible", async () => {
  const { page, erreurs, fermer } = await ouvrir("presenter/1", { largeur: 1920, hauteur: 1080 });
  const n1 = await etape(page, "suffit-elle à conclure");
  await aller(page, n1, 0);
  assert.equal(await page.locator(".ch09-c--pres .ch09-c__notion:not([data-masquee])").count(), 1);
  assert.equal(await page.locator(".ch09-c__limite[data-masquee]").count(), 1);
  await aller(page, n1, 1);
  assert.equal(await page.locator(".ch09-c--pres .ch09-c__notion:not([data-masquee])").count(), 2);
  assert.match(norm(await page.locator(".ch09-c__plan svg").textContent()), /96°/);
  await aller(page, n1, 2);
  assert.equal(await page.locator(".ch09-c--pres .ch09-c__notion:not([data-masquee])").count(), 6);
  assert.equal(await page.locator(".ch09-c__limite[data-masquee]").count(), 0);
  assert.ok((await plusPetitTexte(page, ".pl-pres")) >= 16, "texte de moins de 16 px en projection");

  const n2 = await etape(page, "Un calcul exact");
  await aller(page, n2, 0);
  const lire = () => page.$$eval(".ch09-q--pres tbody tr", (l) => l.map((x) => x.querySelectorAll("td")[1].firstChild.textContent.replace(/[  ]/g, " ").trim()));
  assert.deepEqual(await lire(), ["atteinte possible", "atteinte exclue", "atteinte exclue"]);
  await aller(page, n2, 1);
  assert.deepEqual(await lire(), ["atteinte possible", "atteinte exclue", "atteinte possible"]);
  assert.equal(await page.locator(".pl-pres__elements li[data-visible]").count(), 1);
  await aller(page, n2, 2);
  assert.deepEqual(await lire(), ["incertaine", "atteinte exclue", "incertaine"]);
  assert.ok((await plusPetitTexte(page, ".pl-pres")) >= 16, "texte de moins de 16 px en projection");
  await verifierPropre(page, erreurs);
  await fermer();

  const petit = await ouvrir("presenter/1", { largeur: 1280, hauteur: 720 });
  for (const n of [n1, n2]) for (const r of [0, 1, 2]) {
    await aller(petit.page, n, r);
    await verifierPropre(petit.page, petit.erreurs);
  }
  await petit.fermer();
});
