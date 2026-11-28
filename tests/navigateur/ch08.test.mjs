/**
 * Chapitre 8 — laboratoire SIG : chaque interaction, avec les nombres affichés.
 * Serveur de développement requis (npm run dev) ; puis node --test tests/navigateur/ch08.test.mjs
 */
import { test, after } from "node:test";
import assert from "node:assert/strict";
import { ouvrir, verifierPropre, fermerNav, plusPetitTexte } from "./outils.mjs";

after(fermerNav);

const FIG = ".ch08-labo";
/** Espaces insécables (U+00A0, U+202F) → espace ordinaire, pour comparer les textes. */
const norm = (t) => (t ?? "").replace(/[\u00a0\u202f]/g, " ").trim();
const texte = (page, sel) => page.textContent(sel).then(norm);
const textes = (page, sel) => page.locator(sel).allTextContents().then((l) => l.map(norm));
/** Valeur d’un curseur (input range) : passe par le setter natif, comme un geste de l’utilisateur. */
const curseur = (page, sel, v) => page.$eval(sel, (el, v) => {
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set.call(el, v);
  el.dispatchEvent(new Event("input", { bubbles: true }));
}, String(v));
const cellule = (page, id, champ) => texte(page, `${FIG} .ch08-tableau tr[data-arbre="${id}"] [data-champ="${champ}"]`);
const ligne = async (page, id) => [await cellule(page, id, "distance"), await cellule(page, id, "marge"), await cellule(page, id, "atteinte")];
const suivant = (page) => page.click(`${FIG} .ch08-etapes__sens[aria-label="Étape suivante"]`);
const etapeCourante = (page) => page.textContent(`${FIG} .ch08-etapes__pas[aria-current] i`);

/** Va jusqu’à la prédiction, prédit (A oui, B non, C oui), enregistre, lance les deux traitements. */
async function analyser(page) {
  for (let i = 0; i < 3; i++) await suivant(page);
  await page.click(`${FIG} .ch08-prediction fieldset:nth-child(1) label:nth-child(1)`);
  await page.click(`${FIG} .ch08-prediction fieldset:nth-child(2) label:nth-child(2)`);
  await page.click(`${FIG} .ch08-prediction fieldset:nth-child(3) label:nth-child(1)`);
  await page.click(`${FIG} .ch08-prediction .pl-bouton`);
  await page.click(`${FIG} .ch08-panneau [data-traitement="tampon"]`);
  await page.click(`${FIG} .ch08-panneau [data-traitement="intersection"]`);
}
/** Amène le canevas sous l’en-tête collant, pour les gestes au pointeur. */
async function montrerCarte(page) {
  await page.evaluate(() => {
    const c = document.querySelector(".ch08-carte__canevas");
    if (c && !c.closest(".pl-pres")) window.scrollTo(0, c.getBoundingClientRect().top + scrollY - 170);
  });
  await page.waitForTimeout(60);
}
/** Centre écran d’un arbre et échelle (px par mètre), lue sur la carte elle-même. */
async function centre(page, id) {
  const b = await page.locator(`${FIG} .ch08-arbre[data-arbre="${id}"] circle.pl-plein`).boundingBox();
  return { x: b.x + b.width / 2, y: b.y + b.height / 2 };
}
async function echelle(page) {
  // A (50 ; 48) et B (50 ; 65) dans le scénario initial : 17 m
  const a = await centre(page, "A"), b = await centre(page, "B");
  return (a.y - b.y) / 17;
}

test("état initial : deux couches de données, rien de calculé, traitements verrouillés", async () => {
  const { page, erreurs, fermer } = await ouvrir("chapitre/8");
  await page.waitForSelector(FIG);
  assert.equal(await etapeCourante(page), "1");
  assert.equal(await page.locator(`${FIG} .ch08-tableau tbody tr`).count(), 3);
  assert.deepEqual(await Promise.all(["A", "B", "C"].map((id) => cellule(page, id, "hauteur"))), ["12", "12", "6"]);
  assert.deepEqual(await Promise.all(["A", "B", "C"].map((id) => cellule(page, id, "position"))), ["(50 ; 48)", "(50 ; 65)", "(70 ; 30)"]);
  assert.equal(await page.locator(`${FIG} .ch08-tableau [data-champ="distance"]`).count(), 0, "étape 1 : pas de colonne calculée");
  assert.equal(await page.locator(`${FIG} .ch08-tampon`).count(), 0);
  assert.ok(await page.locator(`${FIG} [data-traitement="tampon"]`).isDisabled(), "zones tampons verrouillées avant la prédiction");
  assert.equal(await page.getAttribute(`${FIG} .ch08-etapes__pas:has-text("Analyse")`, "aria-disabled"), "true");
  for (const c of ["tampons", "resultats", "mesures"]) assert.ok(await page.locator(`${FIG} .ch08-couche[data-couche="${c}"] button`).isDisabled(), `couche ${c} pas encore produite`);
  await verifierPropre(page, erreurs);
  await fermer();
});

test("séquence : ce qui manque (?), démarche, prédiction exigée, puis 8 / 25 / 10 m et les conclusions", async () => {
  const { page, erreurs, fermer } = await ouvrir("chapitre/8");
  await suivant(page);
  assert.equal(await etapeCourante(page), "2");
  assert.deepEqual(await ligne(page, "A"), ["?", "?", "?"], "la distance n’est enregistrée nulle part");
  assert.equal(await page.locator(`${FIG} .ch08-inconnues text`).count(), 3, "la carte pose la question d = ?");
  await page.click(`${FIG} .ch08-consigne__voir`);
  assert.match(await texte(page, `${FIG} .ch08-consigne__reponse`), /enregistrée nulle part/);
  await suivant(page);
  await page.click(`${FIG} .ch08-consigne__voir`);
  assert.match(await texte(page, `${FIG} .ch08-consigne__reponse`), /zone tampon/);
  await suivant(page);
  assert.equal(await etapeCourante(page), "4");
  assert.ok(await page.locator(`${FIG} .ch08-etapes__sens[aria-label="Étape suivante"]`).isDisabled(), "pas d’analyse avant la prédiction");
  assert.ok(await page.locator(`${FIG} .ch08-prediction .pl-bouton`).isDisabled(), "prédiction incomplète");
  await page.click(`${FIG} .ch08-prediction fieldset:nth-child(1) label:nth-child(1)`);
  await page.click(`${FIG} .ch08-prediction fieldset:nth-child(2) label:nth-child(2)`);
  await page.click(`${FIG} .ch08-prediction fieldset:nth-child(3) label:nth-child(1)`);
  await page.click(`${FIG} .ch08-prediction .pl-bouton`);
  assert.equal(await etapeCourante(page), "5");
  assert.ok(await page.locator(`${FIG} .ch08-panneau [data-traitement="intersection"]`).isDisabled(), "l’intersection exige les zones tampons");
  await page.click(`${FIG} .ch08-panneau [data-traitement="tampon"]`);
  assert.equal(await page.locator(`${FIG} .ch08-tampon`).count(), 3, "zones tampons générées");
  const r = await Promise.all(["A", "B", "C"].map((id) => page.getAttribute(`${FIG} .ch08-tampon[data-arbre="${id}"]`, "r").then(Number)));
  assert.ok(Math.abs(r[0] - r[1]) < 0.01 && Math.abs(r[0] / r[2] - 2) < 0.01, "rayon = hauteur (12, 12, 6)");
  assert.deepEqual(await ligne(page, "A"), ["?", "?", "?"], "zones tampons seules : pas encore de conclusion");
  await page.click(`${FIG} .ch08-panneau [data-traitement="intersection"]`);
  assert.deepEqual(await ligne(page, "A"), ["8", "+4", "oui"]);
  assert.deepEqual(await ligne(page, "B"), ["25", "−13", "non"]);
  assert.deepEqual(await ligne(page, "C"), ["10", "−4", "non"]);
  assert.match(await texte(page, `${FIG} .ch08-bilan__phrase`), /: A\.$/);
  assert.deepEqual(await textes(page, `${FIG} .ch08-comparaison tbody td:nth-child(4)`), ["conforme", "conforme", "différent"]);
  assert.equal(await page.locator(`${FIG} .ch08-intersection`).count(), 1, "une intersection dessinée (A)");
  assert.equal(await page.locator(`${FIG} .ch08-contact`).count(), 1);
  assert.equal(await texte(page, `${FIG} .ch08-arbre[data-arbre="A"] .pl-derive-texte`), "atteinte possible");
  await verifierPropre(page, erreurs);
  await fermer();
});

test("couches : masquer et afficher bâtiment, arbres, zones tampons, résultats, mesures", async () => {
  const { page, erreurs, fermer } = await ouvrir("chapitre/8");
  await analyser(page);
  const bascule = (c) => page.click(`${FIG} .ch08-couche[data-couche="${c}"] button`);
  const cas = [["tampons", ".ch08-tampon"], ["resultats", ".ch08-intersection"], ["mesures", ".ch08-mesures .pl-cote"], ["arbres", ".ch08-arbre"], ["batiment", ".ch08-batiment"]];
  for (const [c, sel] of cas) {
    const avant = await page.locator(`${FIG} ${sel}`).count();
    assert.ok(avant > 0, `${c} visible`);
    await bascule(c);
    assert.equal(await page.getAttribute(`${FIG} .ch08-couche[data-couche="${c}"] button`, "aria-pressed"), "false");
    assert.equal(await page.locator(`${FIG} ${sel}`).count(), 0, `${c} masquée`);
    await bascule(c);
    assert.equal(await page.locator(`${FIG} ${sel}`).count(), avant, `${c} affichée de nouveau`);
  }
  await verifierPropre(page, erreurs);
  await fermer();
});

test("sélection synchronisée carte ↔ table, ligne de rappel, inspection de la géométrie et des attributs", async () => {
  const { page, erreurs, fermer } = await ouvrir("chapitre/8");
  await analyser(page);
  // carte → table
  await montrerCarte(page);
  const c = await centre(page, "C");
  await page.mouse.click(c.x, c.y);
  assert.equal(await page.getAttribute(`${FIG} .ch08-tableau tr[data-arbre="C"]`, "aria-selected"), "true");
  assert.equal(await page.getAttribute(`${FIG} .ch08-tableau tr[data-arbre="A"]`, "aria-selected"), "false");
  assert.equal(await texte(page, `${FIG} .ch08-inspecteur__titre b`), "C");
  assert.equal(await page.inputValue(`${FIG} #ch08-x-C`), "70");
  assert.equal(await page.inputValue(`${FIG} #ch08-y-C`), "30");
  assert.match(await texte(page, `${FIG} .ch08-inspecteur [data-champ="distance"]`), /^10 m/);
  assert.match(await texte(page, `${FIG} .ch08-inspecteur [data-champ="distance"]`), /\(60 ; 30\)/, "point le plus proche");
  assert.equal(await texte(page, `${FIG} .ch08-inspecteur [data-champ="marge"]`), "−4 m");
  assert.equal(await texte(page, `${FIG} .ch08-inspecteur [data-champ="test2"]`), "10 > 6 : non");
  assert.equal(await page.locator(`${FIG} .ch08-rappel path`).count(), 1, "ligne de rappel table → entité");
  // table → carte
  await page.click(`${FIG} .ch08-tableau tr[data-arbre="B"] .ch08-id`);
  assert.equal(await page.getAttribute(`${FIG} .ch08-arbre[data-arbre="B"]`, "data-choisi"), "true");
  assert.equal(await page.locator(`${FIG} .ch08-arbre[data-choisi]`).count(), 1);
  assert.equal(await page.getAttribute(`${FIG} .ch08-tableau tr[data-arbre="B"]`, "aria-selected"), "true");
  // la ligne de rappel aboutit à l’arbre choisi
  const d = await page.getAttribute(`${FIG} .ch08-rappel path`, "d");
  const [ex, ey] = d.split("L").pop().split(" ").map(Number);
  const rac = await page.locator(FIG).boundingBox(), b = await centre(page, "B");
  assert.ok(Math.hypot(rac.x + ex - b.x, rac.y + ey - b.y) < 30, "la ligne de rappel aboutit à B");
  // le bâtiment : clic sur la carte → onglet de sa couche, ligne choisie, inspecteur
  await montrerCarte(page);
  const bat = await page.locator(`${FIG} .ch08-batiment__emprise`).boundingBox();
  await page.mouse.click(bat.x + 12, bat.y + bat.height - 12);
  assert.equal(await page.getAttribute(`${FIG} .ch08-tableau`, "data-couche"), "batiment");
  assert.equal(await page.getAttribute(`${FIG} .ch08-tableau tbody tr`, "aria-selected"), "true");
  assert.match(await texte(page, `${FIG} .ch08-inspecteur`), /200 m²/);
  assert.equal(await texte(page, `${FIG} .ch08-tableau tbody .pl-derive-cellule`), "A", "atteint par A (jointure spatiale)");
  await verifierPropre(page, erreurs);
  await fermer();
});

test("déplacer B en (50 ; 51) au pointeur : 11 m ≤ 12 m, atteinte possible ; puis réinitialiser", async () => {
  const { page, erreurs, fermer } = await ouvrir("chapitre/8");
  await analyser(page);
  await montrerCarte(page);
  const k = await echelle(page);
  const b = await centre(page, "B");
  await page.mouse.move(b.x, b.y);
  await page.mouse.down();
  for (let i = 1; i <= 6; i++) await page.mouse.move(b.x, b.y + (14 * k * i) / 6);
  await page.mouse.up();
  assert.equal(await cellule(page, "B", "position"), "(50 ; 51)*");
  assert.deepEqual(await ligne(page, "B"), ["11", "+1", "oui"]);
  assert.equal(await page.locator(`${FIG} .ch08-intersection`).count(), 2, "la carte suit la table");
  assert.equal(await page.locator(`${FIG} .ch08-fantome`).count(), 1, "position initiale de B rappelée");
  assert.match(await texte(page, `${FIG} .ch08-bilan__phrase`), /A et B/);
  await page.click(`${FIG} .ch08-carte__reinit`);
  assert.deepEqual(await ligne(page, "A"), ["8", "+4", "oui"]);
  assert.deepEqual(await ligne(page, "B"), ["25", "−13", "non"]);
  assert.deepEqual(await ligne(page, "C"), ["10", "−4", "non"]);
  assert.equal(await cellule(page, "B", "position"), "(50 ; 65)");
  await verifierPropre(page, erreurs);
  await fermer();
});

test("déplacer au clavier : Maj + flèche = 10 m, flèche = 1 m", async () => {
  const { page, erreurs, fermer } = await ouvrir("chapitre/8");
  await analyser(page);
  await page.focus(`${FIG} .ch08-arbre[data-arbre="B"]`);
  assert.equal(await page.getAttribute(`${FIG} .ch08-tableau tr[data-arbre="B"]`, "aria-selected"), "true", "le focus sélectionne");
  await page.keyboard.press("Shift+ArrowDown");
  assert.equal(norm(await page.getAttribute(`${FIG} .ch08-arbre[data-arbre="B"]`, "aria-valuetext")), "(50 ; 55)");
  for (let i = 0; i < 4; i++) await page.keyboard.press("ArrowDown");
  assert.deepEqual(await ligne(page, "B"), ["11", "+1", "oui"]);
  await page.keyboard.press("ArrowRight");
  assert.equal(await cellule(page, "B", "position"), "(51 ; 51)*");
  await verifierPropre(page, erreurs);
  await fermer();
});

test("hauteurs : C à 10 m (contact) puis 9,9 m ; curseur ; coordonnées saisies", async () => {
  const { page, erreurs, fermer } = await ouvrir("chapitre/8");
  await analyser(page);
  await page.click(`${FIG} .ch08-tableau tr[data-arbre="C"] .ch08-id`);
  await page.fill(`${FIG} #ch08-hn-C`, "10");
  assert.equal(await cellule(page, "C", "hauteur"), "10*");
  assert.deepEqual(await ligne(page, "C"), ["10", "0", "oui · contact"]);
  assert.equal(await page.locator(`${FIG} .ch08-tampon[data-arbre="C"]`).getAttribute("r").then(Number) > 0, true);
  await page.fill(`${FIG} #ch08-hn-C`, "9.9");
  assert.deepEqual(await ligne(page, "C"), ["10", "−0,1", "non"]);
  // curseur (input range) : la valeur suit
  await curseur(page, `${FIG} #ch08-h-C`, 12);
  assert.deepEqual(await ligne(page, "C"), ["10", "+2", "oui"]);
  // coordonnées saisies dans l’inspecteur
  await page.fill(`${FIG} #ch08-x-C`, "66");
  await page.fill(`${FIG} #ch08-hn-C`, "6");
  assert.deepEqual(await ligne(page, "C"), ["6", "0", "oui · contact"], "cas limite : distance = hauteur");
  await verifierPropre(page, erreurs);
  await fermer();
});

test("étape 6 : essais proposés, dont le cas limite C en (66 ; 30)", async () => {
  const { page, erreurs, fermer } = await ouvrir("chapitre/8");
  await analyser(page);
  await suivant(page);
  assert.equal(await etapeCourante(page), "6");
  await page.click(`${FIG} .ch08-essais button:has-text("(66 ; 30)")`);
  assert.deepEqual(await ligne(page, "C"), ["6", "0", "oui · contact"]);
  assert.equal(await page.locator(`${FIG} .ch08-contact`).count(), 2);
  assert.match(await texte(page, `${FIG} .ch08-contact text`), /contact/);
  await page.click(`${FIG} .ch08-essais button:has-text("10 m")`);
  assert.deepEqual(await ligne(page, "C"), ["6", "+4", "oui"]);
  await page.click(`${FIG} .ch08-essais button:has-text("(50 ; 51)")`);
  assert.deepEqual(await ligne(page, "B"), ["11", "+1", "oui"]);
  await page.click(`${FIG} .ch08-carte__reinit`);
  assert.deepEqual(await ligne(page, "C"), ["10", "−4", "non"]);
  await verifierPropre(page, erreurs);
  await fermer();
});

test("mesurer : arbre → bâtiment, deux points au pointeur, réticule au clavier", async () => {
  const { page, erreurs, fermer } = await ouvrir("chapitre/8");
  await page.click(`${FIG} .ch08-carte__outils button:has-text("Mesurer")`);
  await page.click(`${FIG} .ch08-carte__mesure button:has-text("A → bâtiment")`);
  assert.deepEqual(await textes(page, `${FIG} .ch08-mesure text`), ["8 m"]);
  // deux points : A puis C, accrochés aux arbres
  await montrerCarte(page);
  const a = await centre(page, "A"), c = await centre(page, "C");
  await page.mouse.click(a.x + 3, a.y + 2);
  await page.mouse.click(c.x - 2, c.y + 3);
  const lus = await textes(page, `${FIG} .ch08-mesure text`);
  assert.ok(lus.includes("26,91 m"), `A–C = √(20² + 18²) : ${lus}`);
  // réticule : clavier seulement
  await page.click(`${FIG} .ch08-carte__mesure button:has-text("Effacer")`);
  await page.focus(`${FIG} .ch08-reticule`);
  const v0 = await page.getAttribute(`${FIG} .ch08-reticule`, "aria-valuetext");
  await page.keyboard.press("Enter");
  await page.keyboard.press("Shift+ArrowUp");
  await page.keyboard.press("Enter");
  assert.deepEqual(await textes(page, `${FIG} .ch08-mesure text`), ["10 m"], `réticule depuis ${v0}`);
  // la mesure arbre → bâtiment suit l’arbre
  await page.click(`${FIG} .ch08-carte__mesure button:has-text("C → bâtiment")`);
  await page.click(`${FIG} .ch08-carte__outils button:has-text("Sélectionner")`);
  await page.focus(`${FIG} .ch08-arbre[data-arbre="C"]`);
  for (let i = 0; i < 4; i++) await page.keyboard.press("ArrowLeft");
  assert.ok((await textes(page, `${FIG} .ch08-mesure text`)).includes("6 m"));
  await verifierPropre(page, erreurs);
  await fermer();
});

// ───────────────────────────────────────────── présentation

async function etapesCh08(page) {
  const l = await page.$$eval(".pl-pres__axe button", (bs) => bs.map((x) => x.getAttribute("aria-label")));
  const i = l.findIndex((x) => /Quels arbres pourraient géométriquement/.test(x));
  assert.ok(i >= 0, "étapes du chapitre 8 présentes");
  return i + 1;
}

test("présentation : l’enseignant pilote la séquence ; 8 / 25 / 10 ; B rapproché → 11 m", async () => {
  for (const [largeur, hauteur] of [[1920, 1080], [1280, 720]]) {
    const { page, erreurs, fermer } = await ouvrir("presenter/1", { largeur, hauteur });
    const k = await etapesCh08(page);
    await page.evaluate((k) => (location.hash = `#/presenter/${k}`), k);
    await page.waitForSelector(FIG);
    const attendu = ["1", "2", "3", "3", "3", "4", "5", "5", "6"];
    for (let i = 0; i < attendu.length; i++) {
      assert.equal(await etapeCourante(page), attendu[i], `révélation ${i} à ${largeur} px`);
      const d = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      assert.ok(d <= 1, `débordement horizontal à ${largeur} px`);
      assert.ok((await plusPetitTexte(page, ".pl-pres")) >= 16, `texte de moins de 16 px (révélation ${i}, ${largeur} px)`);
      if (i === 6) assert.equal(await page.locator(`${FIG} .ch08-tampon`).count(), 3);
      if (i === 7) {
        assert.deepEqual(await ligne(page, "A"), ["8", "+4", "oui"]);
        assert.deepEqual(await ligne(page, "B"), ["25", "−13", "non"]);
        assert.deepEqual(await ligne(page, "C"), ["10", "−4", "non"]);
      }
      if (i === 8) assert.deepEqual(await ligne(page, "B"), ["11", "+1", "oui"]);
      if (i < attendu.length - 1) {
        await page.keyboard.press("PageDown");
        await page.waitForTimeout(120);
      }
    }
    // retour en arrière : la modification est annulée
    await page.keyboard.press("PageUp");
    await page.waitForTimeout(120);
    assert.deepEqual(await ligne(page, "B"), ["25", "−13", "non"]);
    // l’enseignant glisse B en direct
    const kk = await echelle(page);
    const b = await centre(page, "B");
    await page.mouse.move(b.x, b.y);
    await page.mouse.down();
    for (let i = 1; i <= 5; i++) await page.mouse.move(b.x, b.y + (14 * kk * i) / 5);
    await page.mouse.up();
    assert.deepEqual(await ligne(page, "B"), ["11", "+1", "oui"]);
    // et change la hauteur de C (boutons − et +)
    await page.click(`${FIG} .ch08-tableau tr[data-arbre="C"] .ch08-id`);
    for (let i = 0; i < 4; i++) await page.click(`${FIG} .ch08-commandes__hauteur button[aria-label$="plus 1 m"]`);
    assert.deepEqual(await ligne(page, "C"), ["10", "0", "oui · contact"]);
    await page.click(`${FIG} .ch08-commandes .pl-bouton--discret`);
    assert.deepEqual(await ligne(page, "C"), ["10", "−4", "non"]);
    // les flèches sur un arbre déplacent l’arbre, pas la présentation
    const avant = await page.evaluate(() => location.hash);
    await page.focus(`${FIG} .ch08-arbre[data-arbre="C"]`);
    await page.keyboard.press("ArrowRight");
    assert.equal(await page.evaluate(() => location.hash), avant);
    assert.equal(await cellule(page, "C", "distance"), "11");
    assert.deepEqual(erreurs, []);
    await fermer();
  }
});

test("exploration : pas de débordement à 1280, 1024 et 390 px ; analyse possible sur téléphone", async () => {
  for (const [largeur, hauteur] of [[1280, 720], [1024, 768], [390, 844]]) {
    const { page, erreurs, fermer } = await ouvrir("chapitre/8", { largeur, hauteur });
    await analyser(page);
    assert.deepEqual(await ligne(page, "A"), ["8", "+4", "oui"], `à ${largeur} px`);
    await verifierPropre(page, erreurs).catch((e) => { throw new Error(`${largeur} px : ${e.message}`); });
    await fermer();
  }
});
