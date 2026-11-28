/**
 * Génère le catalogue maître des modèles : design-templates/README.md et catalogue.json.
 *   node scripts/catalogue-modeles.mjs
 * Lit chaque template.json et la fiche de la direction dans la galerie (src/app/registry.ts).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { MODELES } from "./extraire-modeles-liste.mjs";
import { FICHES } from "../src/app/registry.ts";

const RACINE = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const DEST = path.join(RACINE, "design-templates");

const entrees = MODELES.map((m) => {
  const t = JSON.parse(fs.readFileSync(path.join(DEST, m.dossier, "template.json"), "utf8"));
  const f = FICHES.find((x) => x.id === m.galerie);
  return {
    numero: m.n,
    id: t.id,
    nom: t.nom,
    sousTitre: t.sousTitre,
    description: t.description ?? f.phrase,
    experience: f.genre,
    signature: f.matrice.signature,
    typographie: f.matrice.typographie,
    couleur: f.matrice.couleur,
    dossier: `design-templates/${m.dossier}`,
    documentation: `design-templates/${m.dossier}/README.md`,
    manifeste: `design-templates/${m.dossier}/template.json`,
    entree: `design-templates/${m.dossier}/${t.entree}`,
    contenu: `design-templates/${m.dossier}/src/contenu`,
    apercu: `design-templates/${m.dossier}/${t.apercus.planche}`,
    ecrans: t.apercus.ecrans.map((e) => `design-templates/${m.dossier}/${e}`),
    classeRacine: t.classeRacine,
    polices: t.polices,
  };
});

fs.writeFileSync(path.join(DEST, "catalogue.json"), JSON.stringify({ titre: "Catalogue des modèles de design", version: "1.0.0", modeles: entrees }, null, 2) + "\n");

const rel = (p) => p.replace(/^design-templates\//, "");
let md = `# Catalogue des modèles de design

Huit modèles de design indépendants, tirés des huit directions de l’exploration
« Les données à référence spatiale et leur exploitation dans un SIG ». Chacun est un
mini-projet autonome (Vite, React, TypeScript) : on peut copier un seul dossier dans un autre
projet, l’installer et le faire tourner, sans les sept autres.

Les modèles conservent le design tel qu’il a été proposé : chaque modèle s’affiche pixel pour
pixel comme la direction d’origine dans la galerie (vérifié par \`scripts/verifier-modeles.mjs\`).
Le contenu d’exemple (région de Québec, niveau d’eau de 4,38 m, textes du scénario) est séparé
du design dans \`src/contenu/\` de chaque modèle.

![Les huit modèles](apercu-catalogue.jpg)

| # | Modèle | Identifiant | Description | Dossier |
| --- | --- | --- | --- | --- |
${entrees.map((e) => `| ${e.numero} | **${e.nom}**<br>${e.sousTitre} | \`${e.id}\` | ${e.description} | [\`${rel(e.dossier)}/\`](${rel(e.dossier)}/README.md) |`).join("\n")}

`;
for (const e of entrees) {
  md += `## ${e.numero} · ${e.nom} — ${e.sousTitre}

<img src="${rel(e.apercu)}" alt="${e.nom} : trois écrans" width="960">

- **Identifiant :** \`${e.id}\`
- **Expérience :** ${e.experience}
- **Signature :** ${e.signature}
- **Typographie :** ${e.typographie}
- **Couleur :** ${e.couleur}
- **Documentation :** [\`${rel(e.documentation)}\`](${rel(e.documentation)})
- **Manifeste :** [\`${rel(e.manifeste)}\`](${rel(e.manifeste)}) · **Entrée :** \`${rel(e.entree)}\` · **Contenu à remplacer :** \`${rel(e.contenu)}/\`
- **Écrans :** ${e.ecrans.map((x) => `[${path.basename(x, ".jpg")}](${rel(x)})`).join(" · ")}

`;
}
md += `## Structure commune

Chaque modèle a la même organisation :

\`\`\`
NN-nom/
  README.md          identité, typographie, palette, espacement, mise en page, règles, réutilisation
  template.json      manifeste : identifiant, entrée, polices, contrat de contenu, aperçus
  jetons.json        relevé automatique de la feuille de style (propriétés, familles, couleurs)
  apercu/            planche (apercu.jpg) et six écrans : {1,2,3}-bureau (1440 × 900), {1,2,3}-classe (1920 × 1080)
  package.json       dépendances propres au modèle (React, Vite, ses polices)
  index.html, vite.config.ts, tsconfig.json
  outils/
    fabriquer-donnees.mjs   régénère les données géographiques pour une autre région
  src/
    design/          le design : composants et feuille de style (classe racine préfixée)
    moteur/          la logique : géodésie, analyse spatiale, outils d’interaction
    contenu/         le contenu d’exemple : textes, scénario, données — la partie à remplacer
    main.tsx         coquille minimale : monte le design dans un conteneur « scene »
    scene.css        les deux règles que tout conteneur d’accueil doit fournir
\`\`\`

## Utiliser un modèle

\`\`\`bash
cp -r design-templates/01-atlas-vivant mon-projet
\`\`\`

\`\`\`bash
cd mon-projet && npm install && npm run dev
\`\`\`

Ouvrir l’adresse indiquée, puis \`#1\`, \`#2\` ou \`#3\` pour choisir l’expérience. Le README du
modèle explique comment remplacer le contenu, l’intégrer dans une autre application React ou
l’adapter à un autre sujet.

## Entretien

| Commande | Rôle |
| --- | --- |
| \`node scripts/extraire-modeles.mjs\` | Recrée la structure des modèles à partir de \`src/designs/\`. Ne réécrit pas les fichiers de \`src/design/\` déjà présents ni les README. |
| \`node scripts/verifier-modeles.mjs\` | Compare chaque modèle construit à la galerie, pixel pour pixel, dans plusieurs états. |
| \`node scripts/catalogue-modeles.mjs\` | Régénère ce catalogue et \`catalogue.json\`. |

Données : © les contributeurs d’OpenStreetMap (ODbL) ; relief Terrarium (RNCan, SRTM).
Polices : SIL Open Font License, via Fontsource. Les niveaux d’eau sont des valeurs d’exemple.
`;
fs.writeFileSync(path.join(DEST, "README.md"), md);
console.log(`catalogue : ${entrees.length} modèles`);
