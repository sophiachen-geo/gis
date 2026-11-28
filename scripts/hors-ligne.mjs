/**
 * Construit la version hors ligne : dist-hors-ligne/module-hors-ligne.html, un fichier unique
 * qui s’ouvre par double-clic (file://), sans serveur ni connexion — pour la classe.
 *   npm run hors-ligne
 */
import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const RACINE = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const SORTIE = path.join(RACINE, "dist-hors-ligne");
execSync("npx vite build --config vite.hors-ligne.config.ts --logLevel warn", { cwd: RACINE, stdio: "inherit" });

let html = fs.readFileSync(path.join(SORTIE, "index.html"), "utf8");
html = html.replace(/<script type="module" crossorigin src="\.\/(assets\/[^"]+\.js)"><\/script>/g, (_, f) => {
  const js = fs.readFileSync(path.join(SORTIE, f), "utf8").replace(/<\/script/gi, "<\\/script");
  return `<script type="module">${js}</script>`;
});
html = html.replace(/<link rel="stylesheet" crossorigin href="\.\/(assets\/[^"]+\.css)">/g, (_, f) => `<style>${fs.readFileSync(path.join(SORTIE, f), "utf8")}</style>`);
if (/src="\.\/assets|href="\.\/assets/.test(html)) throw new Error("des ressources externes subsistent");
const cible = path.join(SORTIE, "module-hors-ligne.html");
fs.writeFileSync(cible, html);
fs.rmSync(path.join(SORTIE, "assets"), { recursive: true, force: true });
fs.rmSync(path.join(SORTIE, "index.html"));
console.log(`→ ${path.relative(RACINE, cible)} (${(fs.statSync(cible).size / 1024 / 1024).toFixed(2)} Mo) — s’ouvre directement dans un navigateur, sans réseau.`);
