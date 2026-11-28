/** Chapitre 3 — séquence 25 → référence spatiale, six notions, laboratoire de coordonnées, présentation. */
import { test, after } from "node:test";
import assert from "node:assert/strict";
import { ouvrir, verifierPropre, fermerNav, plusPetitTexte } from "./outils.mjs";

after(fermerNav);
const norm = (s) => (s ?? "").replace(/[  ]/g, " ").replace(/\s+/g, " ").trim();
/** « (30 ; 20) » → [30, 20] (virgule décimale, signe moins typographique). */
/** Attend qu’une valeur lue dans la page atteigne la valeur attendue (rendu React asynchrone). */
async function egal(lire, attendu, message) {
  const fin = Date.now() + 2000;
  let v;
  while (Date.now() < fin) {
    v = await lire();
    if (v === attendu) return;
    await new Promise((r) => setTimeout(r, 50));
  }
  assert.equal(v, attendu, message);
}
const nombres = (s) => norm(s).match(/−?\d+(?:,\d+)?/g).map((v) => Number(v.replace("−", "-").replace(",", ".")));

async function indiceEtape(page, titre) {
  const etiquettes = await page.locator(".pl-pres__axe button").evaluateAll((bs) => bs.map((b) => b.getAttribute("aria-label")));
  const i = etiquettes.findIndex((e) => norm(e).replace(/^Étape \d+ : /, "").startsWith(titre));
  assert.ok(i >= 0, `étape « ${titre} » introuvable`);
  return i + 1;
}

test("séquence : valeur, mesure, relation (copies fantômes), référence (une seule position), donnée", async () => {
  const { page, erreurs, fermer } = await ouvrir("chapitre/3");
  const fig = page.locator(".ch03-sequence");
  const phrase = () => fig.locator(".ch03-sequence__phrase").textContent().then(norm);
  const fantomes = () => fig.locator(".ch03-fantome").first().evaluate((g) => g.parentElement.getAttribute("opacity"));
  const suivant = fig.locator(".pl-etapes button[aria-label='Étape suivante']");
  assert.equal(await phrase(), "25");
  assert.equal(await fantomes(), "0");
  await suivant.click();
  assert.equal(await phrase(), "25 mètres");
  await suivant.click();
  assert.equal(await phrase(), "25 mètres au nord");
  assert.equal(await fantomes(), "1", "la relation seule se dessine n’importe où");
  assert.ok((await fig.locator(".ch03-fantome").count()) >= 5);
  await suivant.click();
  assert.equal(await phrase(), "25 mètres au nord de la borne B-0");
  assert.equal(await fantomes(), "0", "rattachée à un point identifiable, il ne reste qu’une position");
  await suivant.click();
  assert.match(await phrase(), /Lampadaire L-1.*\(0 ; 25\) dans le repère local/);
  const coord = fig.locator(".ch03-seq-coord");
  assert.equal(norm(await coord.textContent()), "(0 ; 25)");
  assert.equal(await coord.evaluate((t) => t.parentElement.getAttribute("opacity")), "1");
  assert.equal(await coord.evaluate((t) => getComputedStyle(t).fill), "rgb(201, 50, 29)");
  await verifierPropre(page, erreurs);
  await fermer();
});

test("six notions : choisir une notion la fait ressortir dans le plan", async () => {
  const { page, erreurs, fermer } = await ouvrir("chapitre/3");
  const fig = page.locator(".ch03-notions");
  assert.equal(await fig.locator(".ch03-notions__liste li").count(), 6);
  const src = fig.locator("button[data-notion='src']");
  await src.click();
  await page.mouse.move(0, 0);
  assert.equal(await src.getAttribute("aria-pressed"), "true");
  assert.ok((await fig.locator("svg g[data-notion='src'][data-allume]").count()) > 0);
  assert.ok((await fig.locator("svg g[data-notion='position'][data-eteint]").count()) > 0);
  assert.match(norm(await fig.locator("svg").textContent()), /246 3\d0/);
  await src.click();
  await src.blur();
  assert.equal(await src.getAttribute("aria-pressed"), "false");
  assert.equal(await fig.locator("svg g[data-eteint]").count(), 0);
  // la relation est calculée : encre d’accent
  assert.match(norm(await fig.locator("svg .pl-derive text").textContent()), /17 m · nord/);
  await verifierPropre(page, erreurs);
  await fermer();
});

test("laboratoire : prédiction, deux modes, origines (glisser et clavier), sélection d’un point, réinitialisation", async () => {
  const { page, erreurs, fermer } = await ouvrir("chapitre/3");
  const lab = page.locator(".ch03-labo");
  await lab.scrollIntoViewIfNeeded();
  const lues = () => lab.locator(".ch03-releve__lues").textContent().then(norm);
  const enregistrees = () => lab.locator(".ch03-releve__enregistrees").textContent().then(norm);
  const position = () => lab.locator(".ch03-releve__position").textContent().then(norm);
  const origine = (k) => lab.locator(`.ch03-poignee[data-repere='${k}']`);
  const choisir = (valeur) => lab.locator(`label:has(input[value='${valeur}'])`).first().click();

  // avant la prédiction : lecture dans le repère 1, changement de repère verrouillé
  assert.equal(await lab.getAttribute("data-lecture"), "0");
  assert.equal(await lues(), "(50 ; 48)");
  assert.equal(await lab.locator(".ch03-labo__panneau input[value='1']").isDisabled(), true);
  assert.equal(await lab.getByRole("button", { name: "Vérifier" }).isDisabled(), true);

  // prédiction, puis révélation : mêmes coordonnées lues dans le repère 2
  await choisir("decale");
  await lab.getByRole("button", { name: "Vérifier" }).click();
  assert.match(norm(await lab.locator(".pl-retroaction").textContent()), /^Juste/);
  await egal(() => lab.getAttribute("data-lecture"), "1", "la révélation lit dans le repère 2");
  assert.equal(await lab.getAttribute("data-conserver"), "coordonnees");
  assert.equal(await lues(), "(50 ; 48)");
  assert.match(await position(), /à 36,1 m de l’érable A \(Δx \+30 m ; Δy \+20 m\)/);
  assert.equal(await lab.locator(".ch03-releve__position[data-derive]").count(), 1);
  assert.equal(await lab.locator("svg .ch03-designee").count(), 1);
  assert.match(norm(await lab.locator(".ch03-labo__resultat").textContent()), /Mêmes coordonnées, autre repère : autre position/);

  // conserver la position physique : coordonnées recalculées (accent)
  await choisir("position");
  assert.equal(await lues(), "(20 ; 28)");
  assert.match(norm(await lab.locator(".ch03-releve dd[data-derive]").first().textContent()), /recalculées/);
  assert.equal(await lab.locator("svg text.ch03-coord").evaluate((t) => getComputedStyle(t).fill), "rgb(201, 50, 29)");
  assert.match(await position(), /celle de l’érable A/);
  assert.match(norm(await lab.locator(".ch03-labo__resultat").textContent()), /Position de l’érable A : \(50 ; 48\) dans le repère 1, \(20 ; 28\) dans le repère 2/);

  // origine du repère 2 au clavier : → (+1 m en x), Maj+↑ (+10 m en y)
  await origine(2).focus();
  await page.keyboard.press("ArrowRight");
  assert.equal(norm(await origine(2).getAttribute("aria-valuetext")), "(31 ; 20)");
  assert.equal(await lues(), "(19 ; 28)");
  await page.keyboard.press("Shift+ArrowUp");
  assert.equal(norm(await origine(2).getAttribute("aria-valuetext")), "(31 ; 30)");
  assert.equal(await lues(), "(19 ; 18)");

  // origine du repère 2 au glisser : coordonnées = position − origine
  const b = await origine(2).boundingBox();
  await page.mouse.move(b.x + b.width / 2, b.y + b.height / 2);
  await page.mouse.down();
  await page.mouse.move(b.x + b.width / 2 + 60, b.y + b.height / 2 + 40, { steps: 6 });
  await page.mouse.up();
  const [o2x, o2y] = nombres(await origine(2).getAttribute("aria-valuetext"));
  assert.ok(o2x > 31 && o2y < 30, `l’origine a suivi le pointeur : (${o2x} ; ${o2y})`);
  assert.deepEqual(nombres(await lues()), [50 - o2x, 48 - o2y]);

  // coordonnées conservées : la position désignée suit l’origine ; écart = distance entre les origines
  await choisir("coordonnees");
  assert.equal(await lues(), "(50 ; 48)");
  const ecart = Number(norm(await position()).match(/à (\d+(?:,\d+)?) m/)[1].replace(",", "."));
  assert.ok(Math.abs(ecart - Math.hypot(o2x, o2y)) < 0.051, `écart ${ecart} ≠ |O2 − O1|`);

  // sélection d’un point : clic sur l’érable B, clavier sur le chêne C
  await lab.locator(".ch03-objet[data-id='B']").click();
  assert.equal(await enregistrees(), "(50 ; 65)");
  assert.equal(await lab.locator(".ch03-objet[data-id='B']").getAttribute("aria-checked"), "true");
  await lab.locator(".ch03-objet[data-id='C']").focus();
  await page.keyboard.press("Enter");
  assert.equal(await enregistrees(), "(70 ; 30)");
  assert.match(await position(), /du chêne C/);

  // repère 1 au glisser, lecture dans le repère 1 : la donnée enregistrée change, l’arbre ne bouge pas
  await choisir("0");
  const b1 = await origine(1).boundingBox();
  await page.mouse.move(b1.x + b1.width / 2, b1.y + b1.height / 2);
  await page.mouse.down();
  await page.mouse.move(b1.x + b1.width / 2 + 50, b1.y + b1.height / 2, { steps: 5 });
  await page.mouse.up();
  const [o1x] = nombres(await origine(1).getAttribute("aria-valuetext"));
  assert.ok(o1x > 0);
  assert.deepEqual(nombres(await enregistrees()), [70 - o1x, 30]);

  // réinitialiser
  await lab.getByRole("button", { name: "Réinitialiser" }).click();
  assert.equal(norm(await origine(1).getAttribute("aria-valuetext")), "(0 ; 0)");
  assert.equal(norm(await origine(2).getAttribute("aria-valuetext")), "(30 ; 20)");
  assert.equal(await enregistrees(), "(50 ; 48)");
  assert.equal(await lab.getAttribute("data-lecture"), "1");
  assert.match(await position(), /36,1 m/);

  // recommencer la prédiction : le laboratoire se verrouille de nouveau
  await lab.getByRole("button", { name: "Recommencer" }).click();
  await egal(() => lab.getAttribute("data-lecture"), "0", "verrouillé de nouveau");
  assert.equal(await lab.locator(".ch03-labo__panneau input[value='1']").isDisabled(), true);
  assert.ok((await plusPetitTexte(page, ".ch03-labo")) >= 13.5);
  await verifierPropre(page, erreurs);
  await fermer();
});

test("exploration : tablette et téléphone, sans débordement", async () => {
  for (const [largeur, hauteur] of [[1024, 768], [390, 844]]) {
    const { page, erreurs, fermer } = await ouvrir("chapitre/3", { largeur, hauteur });
    await page.locator(".ch03-objet[data-id='B']").click();
    assert.equal(norm(await page.locator(".ch03-releve__enregistrees").textContent()), "(50 ; 65)");
    await verifierPropre(page, erreurs);
    await fermer();
  }
});

test("présentation : la séquence et le laboratoire suivent les révélations de l’enseignant", async () => {
  const { page, erreurs, fermer } = await ouvrir("presenter/1", { largeur: 1920, hauteur: 1080 });
  const ks = await indiceEtape(page, "Qu’est-ce qu’une référence spatiale");
  for (let r = 0; r <= 4; r++) {
    await page.evaluate(([k, r]) => (location.hash = `#/presenter/${k}/${r}`), [ks, r]);
    await page.waitForTimeout(250);
    assert.equal(await page.locator(".ch03-sequence").getAttribute("data-etat"), String(r));
    assert.ok((await plusPetitTexte(page, ".pl-pres")) >= 16, `séquence, révélation ${r} : texte de moins de 16 px`);
  }
  const kl = await indiceEtape(page, "Changer de repère");
  const lab = page.locator(".ch03-labo");
  const aller = async (r) => {
    await page.evaluate(([k, r]) => (location.hash = `#/presenter/${k}${r ? "/" + r : ""}`), [kl, r]);
    await page.waitForTimeout(250);
  };
  await aller(0);
  assert.equal(await lab.getAttribute("data-lecture"), "0");
  assert.equal(await lab.locator(".pl-prediction__options--orales li").count(), 3);
  assert.equal(await lab.locator(".ch03-labo__resultat").count(), 0);
  assert.equal(await lab.locator(".ch03-poignee").count(), 0, "aucune manipulation exigée en présentation");
  assert.ok((await plusPetitTexte(page, ".pl-pres")) >= 16);
  await aller(1);
  assert.equal(await lab.getAttribute("data-conserver"), "coordonnees");
  assert.match(norm(await lab.locator(".ch03-releve__position").textContent()), /36,1 m/);
  assert.equal(await page.locator(".pl-pres__elements li[data-visible]").count(), 1);
  assert.ok((await plusPetitTexte(page, ".pl-pres")) >= 16);
  await aller(2);
  assert.equal(await lab.getAttribute("data-conserver"), "position");
  assert.equal(norm(await lab.locator(".ch03-releve__lues").textContent()), "(20 ; 28)");
  assert.equal(await page.locator(".pl-pres__elements li[data-visible]").count(), 2);
  assert.ok((await plusPetitTexte(page, ".pl-pres")) >= 16);
  await verifierPropre(page, erreurs);
  await fermer();

  for (const [k, r] of [[ks, 4], [kl, 2]]) {
    const petit = await ouvrir(`presenter/${k}/${r}`, { largeur: 1280, hauteur: 720 });
    await petit.page.waitForTimeout(200);
    await verifierPropre(petit.page, petit.erreurs);
    await petit.fermer();
  }
});
