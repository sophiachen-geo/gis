/**
 * Outils des tests navigateur (Playwright préinstallé + node:test, sans dépendance ajoutée).
 * Lancer le serveur (npm run dev), puis : npm run test:navigateur
 * BASE=http://127.0.0.1:4173 pour tester la version construite (npm run build && npm run preview).
 */
import { createRequire } from "node:module";
import assert from "node:assert/strict";
const { chromium } = createRequire(import.meta.url)("playwright");

export const BASE = process.env.BASE ?? "http://localhost:5173";
let navigateur = null;
export async function nav() {
  navigateur ??= await chromium.launch();
  return navigateur;
}
export async function fermerNav() {
  await navigateur?.close();
  navigateur = null;
}

/** Ouvre une vue du module (#/<hash>) ; collecte les erreurs de la page. */
export async function ouvrir(hash, { largeur = 1440, hauteur = 900 } = {}) {
  const b = await nav();
  const page = await b.newPage({ viewport: { width: largeur, height: hauteur } });
  const erreurs = [];
  page.on("pageerror", (e) => erreurs.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") erreurs.push(m.text()); });
  await page.goto(`${BASE}/#/${hash}`, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  return { page, erreurs, fermer: () => page.close() };
}

/** Aucune erreur, aucun débordement horizontal du document. */
export async function verifierPropre(page, erreurs) {
  assert.deepEqual(erreurs, [], "erreurs dans la page");
  const d = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  assert.ok(d <= 1, `débordement horizontal de ${d} px`);
}

/** Plus petite taille de texte visible (px), en tenant compte de l’échelle des SVG. */
export async function plusPetitTexte(page, selecteur = "body") {
  return page.evaluate((sel) => {
    const racine = document.querySelector(sel);
    let min = Infinity;
    const w = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) {
      if (n.textContent.trim().length < 2) continue;
      const el = n.parentElement;
      const cs = getComputedStyle(el);
      if (cs.visibility === "hidden" || cs.display === "none") continue;
      if (el.closest("[hidden], [aria-hidden='true'], details:not([open]) > :not(summary)")) continue;
      const r = document.createRange(); r.selectNodeContents(n);
      const b = r.getBoundingClientRect();
      if (b.width < 1 || b.bottom < 0 || b.top > innerHeight) continue;
      let px = parseFloat(cs.fontSize);
      if (el instanceof SVGElement && el.getScreenCTM) { const m = el.getScreenCTM(); if (m) px *= Math.hypot(m.a, m.b); }
      min = Math.min(min, px);
    }
    return min;
  }, selecteur);
}
