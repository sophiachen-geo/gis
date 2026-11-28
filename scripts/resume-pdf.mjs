/**
 * Exporte le résumé d’apprentissage imprimable (#/resume) en PDF : dist/resume-apprentissage.pdf
 *   npm run dev   (ou npm run preview, avec BASE=http://localhost:4173)
 *   npm run resume
 */
import { createRequire } from "node:module";
import fs from "node:fs";
const { chromium } = createRequire(import.meta.url)("playwright");
const BASE = process.env.BASE ?? "http://localhost:5173";
fs.mkdirSync("dist", { recursive: true });
const b = await chromium.launch();
const p = await b.newPage();
await p.goto(`${BASE}/#/resume`, { waitUntil: "networkidle" });
await p.evaluate(() => document.fonts.ready);
await p.emulateMedia({ media: "print" });
await p.pdf({ path: "dist/resume-apprentissage.pdf", format: "Letter", printBackground: false, margin: { top: "16mm", bottom: "18mm", left: "16mm", right: "16mm" }, displayHeaderFooter: true, headerTemplate: "<span></span>", footerTemplate: '<div style="font:8pt Arial;width:100%;text-align:center;color:#555"><span class="pageNumber"></span> / <span class="totalPages"></span></div>' });
await b.close();
console.log(`→ dist/resume-apprentissage.pdf (${(fs.statSync("dist/resume-apprentissage.pdf").size / 1024).toFixed(0)} ko)`);
