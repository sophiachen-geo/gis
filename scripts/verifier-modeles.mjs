/**
 * Vérifie qu’un modèle autonome (design-templates/) s’affiche pixel pour pixel comme la direction
 * d’origine dans la galerie, dans plusieurs états de chaque expérience.
 *
 *   node scripts/verifier-modeles.mjs --galerie=http://127.0.0.1:4174 --modeles=http://127.0.0.1:4180 [--seulement=01-atlas-vivant]
 *
 * --galerie : la galerie construite (npm run build && npx vite preview)
 * --modeles : un serveur statique dont la racine contient un dossier construit par modèle
 *             (npx vite build design-templates/<dossier> --outDir <racine>/<dossier>)
 * --apercu  : écrit aussi les captures du modèle dans --sortie (PNG) pour inspection
 */
import { createRequire } from "node:module";
import fs from "node:fs";
import path from "node:path";
import { PNG } from "pngjs";
import { MODELES } from "./extraire-modeles-liste.mjs";
import { POSES } from "./poses.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require("playwright");
const arg = (n, d) => (process.argv.find((a) => a.startsWith(`--${n}=`)) ?? `--${n}=${d}`).split("=").slice(1).join("=");
const GAL = arg("galerie", "http://127.0.0.1:4174");
const MOD = arg("modeles", "http://127.0.0.1:4180");
const SEUL = arg("seulement", "");
const SORTIE = arg("sortie", "");
const [W, H] = arg("taille", "1440x900").split("x").map(Number);

function ecart(a, b) {
  const A = PNG.sync.read(a), B = PNG.sync.read(b);
  if (A.width !== B.width || A.height !== B.height) return { px: Infinity, part: 1 };
  let px = 0;
  for (let i = 0; i < A.data.length; i += 4)
    if (Math.abs(A.data[i] - B.data[i]) + Math.abs(A.data[i + 1] - B.data[i + 1]) + Math.abs(A.data[i + 2] - B.data[i + 2]) > 24) px++;
  return { px, part: px / (A.width * A.height) };
}

async function capturer(nav, url, pose) {
  const p = await nav.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1, reducedMotion: "reduce" });
  const erreurs = [];
  p.on("pageerror", (e) => erreurs.push(e.message));
  await p.goto(url, { waitUntil: "networkidle" });
  await p.evaluate(() => document.fonts.ready);
  await p.waitForTimeout(500);
  if (pose) await pose(p).catch((e) => erreurs.push("pose : " + e.message));
  await p.mouse.move(1, 1);
  await p.waitForTimeout(700);
  const png = await p.screenshot();
  await p.close();
  return { png, erreurs };
}

const nav = await chromium.launch();
let echecs = 0;
for (const m of MODELES.filter((x) => !SEUL || SEUL.split(",").includes(x.dossier))) {
  const lignes = [];
  for (const exp of [1, 2, 3]) {
    for (const avecPose of [false, true]) {
      const pose = avecPose ? POSES[m.galerie]?.[exp] : null;
      if (avecPose && !pose) continue;
      const g = await capturer(nav, `${GAL}/galerie.html?nu#/d/${m.galerie}/${exp}`, pose);
      const t = await capturer(nav, `${MOD}/${m.dossier}/index.html#${exp}`, pose);
      const e = ecart(g.png, t.png);
      const ok = e.px === 0 && !t.erreurs.length;
      if (!ok) echecs++;
      if (SORTIE) fs.writeFileSync(path.join(SORTIE, `${m.dossier}-${exp}${avecPose ? "-pose" : ""}.png`), t.png);
      lignes.push(`${exp}${avecPose ? "+pose" : "     "} ${ok ? "identique" : `ÉCART ${e.px} px (${(e.part * 100).toFixed(3)} %)`}${t.erreurs.length ? " ⚠ " + t.erreurs[0] : ""}`);
    }
  }
  console.log(`${m.dossier.padEnd(26)} ${lignes.join(" · ")}`);
}
await nav.close();
process.exit(echecs ? 1 : 0);
