/**
 * Extrait les huit directions de design en huit modèles indépendants dans design-templates/.
 *
 *   node scripts/extraire-modeles.mjs            (crée ou met à jour la structure, sans écraser
 *                                                 README.md ni contenu/textes.ts s'ils existent)
 *
 * Chaque modèle est un mini-projet autonome :
 *   src/design/   le design, copié tel quel (seuls les chemins d'import changent)
 *   src/moteur/   la logique : géodésie, analyse spatiale, outils d'interaction
 *   src/contenu/  le contenu d'exemple : textes, données géographiques — la partie à remplacer
 *   src/main.tsx  une coquille minimale qui monte le design dans un conteneur de scène
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { execSync } from "node:child_process";

const RACINE = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const DEST = path.join(RACINE, "design-templates");
const pkg = JSON.parse(fs.readFileSync(path.join(RACINE, "package.json"), "utf8"));
const COMMIT = execSync("git rev-parse --short HEAD", { cwd: RACINE }).toString().trim();

import { MODELES } from "./extraire-modeles-liste.mjs";
export { MODELES };

const lire = (p) => fs.readFileSync(path.join(RACINE, p), "utf8");
const ecrire = (p, s, garder = false) => {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  if (garder && fs.existsSync(p)) return;
  fs.writeFileSync(p, s);
};
const remplacer = (s, de, vers) => {
  if (!s.includes(de)) throw new Error(`motif introuvable : ${de.slice(0, 60)}`);
  return s.split(de).join(vers);
};

// ───────────────────────────────────────────── le moteur et le contenu, séparés
function moteurEtContenu(dest) {
  // geodesy : la grille NTv2 est une donnée régionale → contenu/donnees
  let geodesy = lire("src/core/geodesy.ts");
  geodesy = remplacer(geodesy, `from "./data/ntv2-extract.json"`, `from "../contenu/donnees/ntv2-extract.json"`);
  ecrire(path.join(dest, "src/moteur/geodesy.ts"), geodesy);

  // geo : les fonctions restent ; les données et les listes propres à l'exemple viennent du contenu
  let geo = lire("src/core/geo.ts");
  geo = remplacer(
    geo,
    `import regionBrut from "./data/region.json" with { type: "json" };
import portBrut from "./data/port.json" with { type: "json" };
import reliefBrut from "./data/relief.json" with { type: "json" };
import stationsBrut from "./data/stations.json" with { type: "json" };`,
    `import { regionBrut, portBrut, reliefBrut, stationsBrut, LIEUX_REPERES, ID_STATION_PRINCIPALE, ATTRIBUTION_DONNEES } from "../contenu/donnees.ts";`,
  );
  const debut = geo.indexOf("const RANG3 = new Set([");
  const fin = geo.indexOf("]);", debut) + 3;
  const listeRang3 = geo.slice(geo.indexOf("[", debut) + 1, fin - 3).trim();
  geo = geo.slice(0, debut) + "/** Lieux de rang 3 (repères régionaux) : liste fournie par le contenu. */\nconst RANG3 = LIEUX_REPERES;" + geo.slice(fin);
  geo = remplacer(geo, `s.id === "vieux-quebec"`, `s.id === ID_STATION_PRINCIPALE`);
  geo = geo.replace(/export const ATTRIBUTION = "[^"]*";/, "export const ATTRIBUTION = ATTRIBUTION_DONNEES;");
  geo = remplacer(geo, " * Voir scripts/build-geodata.mjs.", " * Données : src/contenu/donnees.ts (voir outils/fabriquer-donnees.mjs).");
  ecrire(path.join(dest, "src/moteur/geo.ts"), geo);

  ecrire(path.join(dest, "src/moteur/hooks.ts"), remplacer(lire("src/core/hooks.ts"), `from "./content"`, `from "../contenu/content"`));
  ecrire(path.join(dest, "src/moteur/design.ts"), remplacer(lire("src/core/design.ts"), `from "./content"`, `from "../contenu/content"`));

  let contenu = lire("src/core/content.ts");
  contenu = remplacer(contenu, `from "./geodesy.ts"`, `from "../moteur/geodesy.ts"`);
  contenu = remplacer(contenu, `from "./geo.ts"`, `from "../moteur/geo.ts"`);
  ecrire(path.join(dest, "src/contenu/content.ts"), contenu);

  for (const f of fs.readdirSync(path.join(RACINE, "src/core/data")))
    fs.copyFileSync(path.join(RACINE, "src/core/data", f), path.join(fs.mkdirSync(path.join(dest, "src/contenu/donnees"), { recursive: true }) ?? path.join(dest, "src/contenu/donnees"), f));

  ecrire(
    path.join(dest, "src/contenu/donnees.ts"),
    `/**
 * Données d’exemple : région de Québec (fond OpenStreetMap, relief Terrarium, cinq stations
 * de niveau d’eau). Pour une autre région, régénérer les fichiers de ./donnees avec
 * outils/fabriquer-donnees.mjs, puis ajuster les trois constantes ci-dessous.
 * Les niveaux d’eau sont des VALEURS D’EXEMPLE (plausibles, non mesurées).
 */
import regionBrut from "./donnees/region.json" with { type: "json" };
import portBrut from "./donnees/port.json" with { type: "json" };
import reliefBrut from "./donnees/relief.json" with { type: "json" };
import stationsBrut from "./donnees/stations.json" with { type: "json" };

export { regionBrut, portBrut, reliefBrut, stationsBrut };

/** Lieux habités promus au rang 3 (repères régionaux, étiquetés à petite échelle). */
export const LIEUX_REPERES = new Set<string>([
  ${listeRang3}
]);

/** Identifiant de la station mise en scène (voir donnees/stations.json). */
export const ID_STATION_PRINCIPALE = "vieux-quebec";

export const ATTRIBUTION_DONNEES = "Fond de carte : © les contributeurs d’OpenStreetMap (ODbL). Relief : tuiles Terrarium (RNCan, SRTM).";
`,
  );
}

// ───────────────────────────────────────────── le design, copié tel quel
const IMPORTS = [
  [`"../../core/content"`, `"../contenu/content"`],
  [`"../../core/geo"`, `"../moteur/geo"`],
  [`"../../core/geodesy"`, `"../moteur/geodesy"`],
  [`"../../core/hooks"`, `"../moteur/hooks"`],
  [`"../../core/design"`, `"../moteur/design"`],
];
function design(m, dest) {
  const src = path.join(RACINE, "src/designs", m.source);
  const contrat = {};
  for (const f of fs.readdirSync(src)) {
    const cible = path.join(dest, "src/design", f);
    let s = fs.readFileSync(path.join(src, f), "utf8");
    for (const [de, vers] of IMPORTS) s = s.split(de).join(vers);
    if (/\.\.\/\.\.\//.test(s)) throw new Error(`${m.source}/${f} : import non réécrit`);
    // ne pas écraser un design déjà modifié dans le modèle (extraction des textes)
    if (!fs.existsSync(cible)) ecrire(cible, s);
    // le contrat se lit dans le fichier du modèle, tel qu'il est
    s = fs.readFileSync(cible, "utf8");
    // contrat de contenu : ce que le design lit dans contenu/ et moteur/
    for (const im of s.matchAll(/import\s+(?:type\s+)?\{([^}]*)\}\s+from\s+"\.\.\/(contenu|moteur)\/([a-z]+)(?:\.ts)?"/g)) {
      const cle = `${im[2]}/${im[3]}`;
      contrat[cle] ??= new Set();
      for (const nom of im[1].split(",").map((x) => x.trim().replace(/^type\s+/, "").split(/\s+as\s+/)[0]).filter(Boolean)) contrat[cle].add(nom);
    }
  }
  return Object.fromEntries(Object.entries(contrat).sort().map(([k, v]) => [k, [...v].sort()]));
}

// ───────────────────────────────────────────── jetons : relevés automatiquement dans la feuille de style
const COULEUR = /#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|hsla?\([^)]*\)/g;
function jetons(m, dest) {
  const fichierCss = fs.readdirSync(path.join(dest, "src/design")).find((f) => f.endsWith(".css"));
  const css = fs.readFileSync(path.join(dest, "src/design", fichierCss), "utf8").replace(/\/\*[\s\S]*?\*\//g, "");
  const proprietes = [];
  for (const b of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const sel = b[1].trim().replace(/\s+/g, " ");
    for (const d of b[2].matchAll(/(--[\w-]+)\s*:\s*([^;]+);?/g)) proprietes.push({ selecteur: sel, nom: d[1], valeur: d[2].trim() });
  }
  const polices = [...new Set([...css.matchAll(/font-family\s*:\s*([^;]+);/g)].map((x) => x[1].trim()).concat(proprietes.filter((p) => /["'][A-Z]/.test(p.valeur)).map((p) => p.valeur)))];
  const compte = new Map();
  for (const c of css.match(COULEUR) ?? []) compte.set(c.toLowerCase(), (compte.get(c.toLowerCase()) ?? 0) + 1);
  const index = fs.readFileSync(path.join(dest, "src/design/index.tsx"), "utf8");
  return {
    modele: m.id,
    classeRacine: `.${m.racine}`,
    feuilleDeStyle: `src/design/${fichierCss}`,
    note: "Relevé automatique (scripts/extraire-modeles.mjs). Les rôles et les règles d’usage sont décrits dans README.md.",
    paquetsDePolices: [...index.matchAll(/import "(@fontsource[^"]+)"/g)].map((x) => x[1]),
    famillesDePolices: polices,
    proprietesPersonnalisees: proprietes,
    couleurs: [...compte.entries()].sort((a, b) => b[1] - a[1]).map(([valeur, occurrences]) => ({ valeur, occurrences })),
  };
}

// ───────────────────────────────────────────── coquille autonome
const SCENE_CSS = `/* Coquille minimale du modèle : elle reproduit exactement le cadre dans lequel le design a été
   conçu. Le design remplit un conteneur de requêtes nommé « scene » (container-type: size) et se
   dimensionne en cqw / cqh / cqmin. Tout conteneur qui l’accueille doit fournir ces deux règles. */
*, *::before, *::after { box-sizing: border-box; }
html, body, #racine { height: 100%; }
html { -webkit-text-size-adjust: 100%; }
body { margin: 0; background: #fff; color: #111; font: 16px/1.5 system-ui, -apple-system, "Segoe UI", Roboto, sans-serif; }
button, select, input { font: inherit; color: inherit; }
.scene { position: fixed; inset: 0; overflow: hidden; container-type: size; container-name: scene; background: #fff; }
`;
const MAIN = (m) => `import { StrictMode, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import Design from "./design/index";
import type { NumExperience } from "./contenu/content";
import "./scene.css";

/** Expérience affichée : #1, #2 ou #3 dans l’adresse. */
const lireExp = (): NumExperience => {
  const n = Number(location.hash.replace(/\\D/g, ""));
  return n === 2 || n === 3 ? n : 1;
};

function Demo() {
  const [exp, setExp] = useState<NumExperience>(lireExp);
  useEffect(() => {
    const f = () => setExp(lireExp());
    window.addEventListener("hashchange", f);
    return () => window.removeEventListener("hashchange", f);
  }, []);
  const surExp = (e: NumExperience) => {
    history.replaceState(null, "", \`#\${e}\`);
    setExp(e);
  };
  return (
    <main className="scene">
      <Design exp={exp} surExp={surExp} />
    </main>
  );
}

createRoot(document.getElementById("racine")!).render(
  <StrictMode>
    <Demo />
  </StrictMode>,
);
`;
const INDEX = (m) => `<!doctype html>
<html lang="fr-CA">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${m.nom} — ${m.sousTitre}</title>
  </head>
  <body>
    <div id="racine"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
`;
const VITE = `import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  base: "./",
  build: { chunkSizeWarningLimit: 1200 },
});
`;
const TSCONFIG = {
  compilerOptions: {
    target: "ES2022",
    lib: ["ES2023", "DOM", "DOM.Iterable"],
    module: "ESNext",
    moduleResolution: "bundler",
    jsx: "react-jsx",
    strict: true,
    noFallthroughCasesInSwitch: true,
    resolveJsonModule: true,
    isolatedModules: true,
    allowImportingTsExtensions: true,
    noEmit: true,
    skipLibCheck: true,
    types: ["vite/client"],
  },
  include: ["src"],
};
function paquet(m, polices) {
  const familles = [...new Set(polices.map((p) => p.split("/").slice(0, 2).join("/")))];
  const dep = (n) => [n, pkg.dependencies[n] ?? pkg.devDependencies[n]];
  return {
    name: m.id,
    private: true,
    version: "1.0.0",
    type: "module",
    description: `Modèle de design « ${m.nom} » (${m.sousTitre}) — module de géomatique sur les données à référence spatiale.`,
    scripts: {
      dev: "vite",
      build: "tsc --noEmit && vite build",
      preview: "vite preview",
      typecheck: "tsc --noEmit",
      donnees: "node outils/fabriquer-donnees.mjs",
    },
    dependencies: Object.fromEntries(["react", "react-dom", ...familles].sort().map(dep)),
    devDependencies: Object.fromEntries(["@types/react", "@types/react-dom", "@vitejs/plugin-react", "typescript", "vite"].map(dep)),
    optionalDependencies: Object.fromEntries(["@mapbox/vector-tile", "d3-contour", "mapshaper", "pbf", "pngjs"].map(dep)),
  };
}

// outil de fabrication des données, adapté aux chemins du modèle
function outil(dest) {
  let s = lire("scripts/build-geodata.mjs");
  s = remplacer(s, `from "../src/core/geodesy.ts"`, `from "../src/moteur/geodesy.ts"`);
  s = remplacer(s, `path.join(ICI, "..", "src", "core", "data")`, `path.join(ICI, "..", "src", "contenu", "donnees")`);
  s = remplacer(s, " *   node scripts/build-geodata.mjs", " *   node outils/fabriquer-donnees.mjs");
  ecrire(path.join(dest, "outils/fabriquer-donnees.mjs"), s);
}

function apercus(m, dest) {
  const a = path.join(dest, "apercu");
  fs.mkdirSync(a, { recursive: true });
  fs.copyFileSync(path.join(RACINE, "docs/livraison", `${m.galerie}.jpg`), path.join(a, "apercu.jpg"));
  for (const e of [1, 2, 3]) for (const f of ["bureau", "classe"]) fs.copyFileSync(path.join(RACINE, "public/captures", `${m.galerie}-${e}-${f}.jpg`), path.join(a, `${e}-${f}.jpg`));
}

// ───────────────────────────────────────────── assemblage
fs.mkdirSync(DEST, { recursive: true });
for (const m of MODELES) {
  const dest = path.join(DEST, m.dossier);
  moteurEtContenu(dest);
  const contrat = design(m, dest);
  ecrire(path.join(dest, "src/scene.css"), SCENE_CSS);
  ecrire(path.join(dest, "src/main.tsx"), MAIN(m));
  ecrire(path.join(dest, "index.html"), INDEX(m));
  ecrire(path.join(dest, "vite.config.ts"), VITE);
  ecrire(path.join(dest, "tsconfig.json"), JSON.stringify(TSCONFIG, null, 2) + "\n");
  ecrire(path.join(dest, ".gitignore"), "node_modules\ndist\noutils/.cache\n");
  outil(dest);
  apercus(m, dest);
  const j = jetons(m, dest);
  ecrire(path.join(dest, "jetons.json"), JSON.stringify(j, null, 2) + "\n");
  ecrire(path.join(dest, "package.json"), JSON.stringify(paquet(m, j.paquetsDePolices), null, 2) + "\n");
  const manifeste = {
    id: m.id,
    nom: m.nom,
    sousTitre: m.sousTitre,
    version: "1.0.0",
    direction: m.n,
    classeRacine: `.${m.racine}`,
    entree: "src/design/index.tsx",
    proprietes: "DesignProps : { exp: 1 | 2 | 3 ; surExp(n) } — voir src/moteur/design.ts",
    conteneur: "élément avec container-type: size et container-name: scene (voir src/scene.css)",
    polices: j.paquetsDePolices,
    contratDeContenu: contrat,
    apercus: { planche: "apercu/apercu.jpg", ecrans: [1, 2, 3].flatMap((e) => [`apercu/${e}-bureau.jpg`, `apercu/${e}-classe.jpg`]) },
    origine: { depot: "src/designs/" + m.source, galerie: `#/d/${m.galerie}/1`, commit: COMMIT },
  };
  // les clés ajoutées à la main (description, textes…) sont conservées d'une extraction à l'autre
  const fManifeste = path.join(dest, "template.json");
  const existant = fs.existsSync(fManifeste) ? JSON.parse(fs.readFileSync(fManifeste, "utf8")) : {};
  const auto = new Set(Object.keys(manifeste));
  for (const [k, v] of Object.entries(existant)) if (!auto.has(k)) manifeste[k] = v;
  ecrire(fManifeste, JSON.stringify(manifeste, null, 2) + "\n");
  console.log(`${m.dossier.padEnd(26)} ${Object.values(contrat).flat().length} éléments de contrat · ${j.proprietesPersonnalisees.length} propriétés · ${j.couleurs.length} couleurs`);
}
