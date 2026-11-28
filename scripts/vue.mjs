// Capture du module : node scripts/vue.mjs "<hash sans #>" <fichier.png> [largeur] [hauteur] [attente] [--pleine]
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const args = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const pleine = process.argv.includes("--pleine");
const [route = "", out = "vue.png", w = "1440", h = "900", wait = "700"] = args;
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
const erreurs = [];
p.on("pageerror", (e) => erreurs.push("pageerror: " + e.message));
p.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") erreurs.push(m.type() + ": " + m.text().slice(0, 200)); });
await p.goto(`http://localhost:5173/#/${route}`, { waitUntil: "networkidle" });
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(+wait);
await p.screenshot({ path: out, fullPage: pleine });
const deb = await p.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }));
console.log(JSON.stringify({ out, debordementH: deb.sw > deb.cw ? deb : null, erreurs: erreurs.slice(0, 6) }));
await b.close();
