/**
 * Captures d'écran de chaque direction × chaque expérience, aux deux formats :
 *   bureau  1440 × 900     classe (projection)  1920 × 1080
 * Écrit dans public/captures/<id>-<exp>-<format>.jpg (utilisées par la galerie).
 *
 *   npm run dev            (dans un autre terminal)
 *   npm run capture        [-- --base=http://localhost:5173] [-- --seulement=atlas]
 *
 * Chaque capture met le prototype dans un état représentatif (voir POSES) :
 * l'état initial de l'expérience 1 — un nombre seul — ne dirait rien de la direction.
 */
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const ICI = path.dirname(fileURLToPath(import.meta.url));
const SORTIE = path.join(ICI, "..", "public", "captures");
fs.mkdirSync(SORTIE, { recursive: true });

const arg = (nom, defaut) => (process.argv.find((a) => a.startsWith(`--${nom}=`)) ?? `--${nom}=${defaut}`).split("=").slice(1).join("=");
const BASE = arg("base", "http://localhost:5173");
const SEUL = arg("seulement", "");
const IDS = ["atlas", "laboratoire", "territoire", "cabinet", "sig", "carnet", "essai", "grammaire"].filter((i) => !SEUL || SEUL.split(",").includes(i));
const FORMATS = { bureau: [1440, 900], classe: [1920, 1080] };

const clic = async (page, selecteur, fois = 1, pause = 140) => {
  for (let i = 0; i < fois; i++) {
    const el = page.locator(selecteur).first();
    if (!(await el.count())) return false;
    await el.click({ timeout: 2000 }).catch(() => {});
    await page.waitForTimeout(pause);
  }
  return true;
};

/** États représentatifs. Sans entrée, la capture montre l'état initial. */
export const POSES = {};
try {
  Object.assign(POSES, (await import("./poses.mjs")).POSES);
} catch {
  /* pas de poses : états initiaux */
}

const nav = await chromium.launch();
const bilan = [];
for (const id of IDS) {
  for (const exp of [1, 2, 3]) {
    for (const [format, [w, h]] of Object.entries(FORMATS)) {
      const page = await nav.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1 });
      const erreurs = [];
      page.on("pageerror", (e) => erreurs.push(e.message));
      await page.goto(`${BASE}/galerie.html?nu#/d/${id}/${exp}`, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      await page.waitForTimeout(700);
      const pose = POSES[id]?.[exp];
      if (pose) await pose(page, { clic }).catch((e) => erreurs.push("pose : " + e.message));
      await page.waitForTimeout(900);
      const fichier = path.join(SORTIE, `${id}-${exp}-${format}.jpg`);
      await page.screenshot({ path: fichier, type: "jpeg", quality: 84 });
      bilan.push(`${id} ${exp} ${format}${erreurs.length ? "  ⚠ " + erreurs[0] : ""}`);
      await page.close();
    }
  }
}
await nav.close();
console.log(bilan.join("\n"));
