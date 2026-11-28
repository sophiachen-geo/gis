/**
 * Audit de lisibilité en projection : pour chaque direction × expérience, à 1920 × 1080,
 * relève la taille réelle (px écran) des textes visibles et compte ceux sous 16 px.
 *   node scripts/audit.mjs [--base=http://localhost:5173]
 */
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const BASE = (process.argv.find((a) => a.startsWith("--base=")) ?? "--base=http://localhost:5173").slice(7);
const IDS = (process.argv.find((a) => a.startsWith("--seulement=")) ?? "--seulement=atlas,laboratoire,territoire,cabinet,sig,carnet,essai,grammaire").slice(12).split(",");
let POSES = {};
try { POSES = (await import("./poses.mjs")).POSES; } catch {}
const nav = await chromium.launch();
const lignes = [];
for (const id of IDS) for (const exp of [1, 2, 3]) {
  const page = await nav.newPage({ viewport: { width: 1920, height: 1080 } });
  await page.goto(`${BASE}/galerie.html?nu#/d/${id}/${exp}`, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(600);
  if (POSES[id]?.[exp]) await POSES[id][exp](page).catch(() => {});
  await page.waitForTimeout(500);
  const r = await page.evaluate(() => {
    const racine = document.querySelector(".g-scene").firstElementChild;
    const vus = [];
    const marche = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT);
    for (let n = marche.nextNode(); n; n = marche.nextNode()) {
      const t = n.textContent.trim();
      if (t.length < 2) continue;
      const el = n.parentElement;
      const cs = getComputedStyle(el);
      if (cs.visibility === "hidden" || cs.display === "none" || +cs.opacity < 0.05) continue;
      if (el.closest("[inert], [aria-hidden='true'], [hidden]")) continue;
      const range = document.createRange(); range.selectNodeContents(n);
      const b = range.getBoundingClientRect();
      if (b.width < 1 || b.height < 1 || b.bottom < 0 || b.top > innerHeight || b.right < 0 || b.left > innerWidth) continue;
      let px = parseFloat(cs.fontSize);
      const svg = el.closest("svg");
      if (svg && el instanceof SVGElement && el.getScreenCTM) { const m = el.getScreenCTM(); if (m) px *= Math.hypot(m.a, m.b); }
      // texte tourné ou transformé en HTML : on se fie à la taille de police calculée
      vus.push({ px: Math.round(px * 10) / 10, t: t.slice(0, 28) });
    }
    vus.sort((a, b) => a.px - b.px);
    return { n: vus.length, min: vus[0], sous16: vus.filter((v) => v.px < 15.95).length, sous14: vus.filter((v) => v.px < 13.95).length, ex: vus.filter((v) => v.px < 15.95).slice(0, 4).map((v) => `${v.px}:${v.t}`) };
  });
  lignes.push({ id, exp, ...r });
  await page.close();
}
await nav.close();
for (const l of lignes) console.log(`${l.id.padEnd(11)} ${l.exp}  textes ${String(l.n).padStart(4)}  min ${String(l.min?.px).padStart(5)} px  <16 px : ${String(l.sous16).padStart(3)}  <14 px : ${String(l.sous14).padStart(3)}   ${l.ex.join(" | ")}`);
