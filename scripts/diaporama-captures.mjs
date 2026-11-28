// Captures du diaporama : node scripts/diaporama-captures.mjs <dossier> [formats] [diapos]
//   formats : liste séparée par des virgules parmi projecteur, ordinateur, ipad, ipad-portrait, telephone
//   diapos  : « 1:4,2:0 » (numéro de diapo : révélation) ; par défaut chaque diapo à sa dernière révélation
import { createRequire } from "node:module";
import { mkdirSync } from "node:fs";
const { chromium, devices } = createRequire(import.meta.url)("playwright");
const [dossier = "captures-diaporama", f = "projecteur,ordinateur,ipad,ipad-portrait,telephone", d = ""] = process.argv.slice(2);
const BASE = process.env.BASE ?? "http://localhost:5173/";
const FORMATS = {
  projecteur: { viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 },
  ordinateur: { viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 },
  ipad: { ...devices["iPad Pro 11 landscape"], deviceScaleFactor: 1 },
  "ipad-portrait": { ...devices["iPad Pro 11"], deviceScaleFactor: 1 },
  telephone: { ...devices["iPhone 13"], deviceScaleFactor: 1 },
};
mkdirSync(dossier, { recursive: true });
const b = await chromium.launch();
for (const nom of f.split(",")) {
  const ctx = await b.newContext(FORMATS[nom]);
  const p = await ctx.newPage();
  const erreurs = [];
  p.on("pageerror", (e) => erreurs.push(e.message));
  p.on("console", (m) => m.type() === "error" && erreurs.push(m.text().slice(0, 160)));
  await p.goto(`${BASE}#/presenter/1`, { waitUntil: "networkidle" });
  await p.evaluate(() => document.fonts.ready);
  const n = await p.evaluate(() => document.querySelectorAll(".dp__progres li").length);
  const liste = d
    ? d.split(",").map((x) => x.split(":").map(Number))
    : await (async () => {
        const out = [];
        for (let i = 1; i <= n; i++) out.push([i, 99]);
        return out;
      })();
  for (const [i, r] of liste) {
    await p.evaluate(([i, r]) => (location.hash = `#/presenter/${i}/${r}`), [i, r]);
    await p.waitForTimeout(1500);
    const rr = await p.evaluate(() => document.querySelector(".dp__diapo")?.getAttribute("data-revelation"));
    const deb = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
    const fichier = `${dossier}/${nom}-${String(i).padStart(2, "0")}-${rr}.png`;
    await p.screenshot({ path: fichier });
    if (deb.sw > deb.cw) console.log("débordement", fichier, deb);
  }
  if (erreurs.length) console.log(nom, "erreurs :", erreurs.slice(0, 5));
  await ctx.close();
}
await b.close();
console.log("ok");
