// Capture rapide : node scripts/shot.mjs <chemin-hash> <fichier.png> [largeur] [hauteur] [attente-ms]
// ex. : node scripts/shot.mjs "d/atlas/2" /tmp/a.png 1440 900
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)("playwright");
const [route = "", out = "shot.png", w = "1440", h = "900", wait = "900"] = process.argv.slice(2);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: +w, height: +h }, deviceScaleFactor: 1 });
const erreurs = [];
p.on("pageerror", (e) => erreurs.push("pageerror: " + e.message));
p.on("console", (m) => { if (m.type() === "error") erreurs.push("console: " + m.text()); });
await p.goto(`http://localhost:5173/galerie.html?nu#/${route}`, { waitUntil: "networkidle" });
await p.evaluate(() => document.fonts.ready);
await p.waitForTimeout(+wait);
await p.screenshot({ path: out });
// Débordement horizontal ou vertical de la scène ?
const deb = await p.evaluate(() => { const s = document.querySelector(".g-scene"); if (!s) return null; const r = s.firstElementChild; return r ? { sw: r.scrollWidth, cw: r.clientWidth, sh: r.scrollHeight, ch: r.clientHeight } : null; });
console.log(JSON.stringify({ out, deb, erreurs: erreurs.slice(0, 6) }));
await b.close();
