# Guide de rédaction et de développement — module « Données à référence spatiale »

Ce guide est le contrat commun de tous les chapitres. Le brief complet est dans
`docs/brief-module-complet.md` : la section de votre chapitre y est **obligatoire**, point par point.

## 1. Architecture et propriété des fichiers

```
src/plateforme/            réutilisable, NE PAS MODIFIER (signaler un besoin dans votre rapport)
  types.ts                 Chapitre, Bloc, EtapePresentation, FigureProps, Terme, Reference
  ui.tsx                   Figure, Bouton, Bascule, Choix, Curseur, Lecture, Etapes, Prediction,
                           ExerciceChoix, Composante, GlypheComposante, COMPOSANTES
  plan.tsx                 repere(), pasRond(), graduations(), <Axes>, <Quadrillage>, <Cote>,
                           <Echelle>, <Motifs>
  interactions.ts          useTaille, useGlisser, pasClavier, useMouvementReduit, corps(largeur, mode)
  format.ts                nb, nbSouple, m, metres, couple, degres, duree, INSEC, FINE
  texte.tsx                <Txt texte> (balisage minimal), sansBalises
  style/*.css              jetons et classes pl-* (à utiliser, ne pas modifier)
src/geometrie/             calcul pur, testé : plan.ts (distances, rectangles, polygones, segments,
                           azimut, repères, réseau, distribution), exposition.ts (chapitres 8–9)
src/core/geodesy.ts        géodésie réelle (Mercator transverse, NAD27↔NAD83) — lecture seule
src/modules/drs/
  module.ts                assemblage — NE PAS MODIFIER
  contenu/site.ts          le site fictif commun (école, arbres A B C, érable, identifiants, allée,
                           carroyage, repère local → MTM 7 → géographique → UTM 19N) — lecture seule
  contenu/glossaire.ts     glossaire commun — lecture seule ; ajoutez vos termes dans `termes`
  contenu/references.ts    références VÉRIFIÉES — lecture seule ; ne citez que ces identifiants
  contenu/chNN.ts          VOTRE chapitre : `chapitre` (Chapitre) et `termes` (Terme[])
  figures/chNN/            VOS figures ; index.ts exporte FIGURES_CHNN (identifiants « chNN-… »)
tests/navigateur/chNN.test.mjs   VOS tests navigateur (voir outils.mjs et plateforme.test.mjs)
tests/chNN.test.ts               VOS tests de calcul s’il y a lieu (node --test)
```

Vous ne modifiez que vos fichiers. Pas de nouvelle dépendance, pas de git, pas de second serveur
(Vite tourne sur :5173 avec rechargement à chaud).

## 2. Contenu séparé du code

- Tout le texte pédagogique (explications, consignes, questions, rétroactions, notes de
  l’enseignant, légendes) vit dans `contenu/chNN.ts`. Une figure reçoit son scénario et ses textes
  par `donnees` (propriété du bloc `figure` ou de l’étape de présentation). Les seuls textes
  permis dans une figure sont les libellés d’interface génériques (« Réinitialiser », « x (m) »).
- Les calculs vivent dans `src/geometrie/` (déjà fournis) ou dans un module pur de votre dossier
  de figures, testé. Aucun résultat d’analyse n’est écrit en dur : tout est calculé.
- Blocs disponibles : `texte`, `intertitre`, `liste`, `definition`, `retenir`, `note` (marge),
  `figure`, `plusLoin` (matière avancée repliée), `exercice` (choix avec rétroaction par option),
  `tableau`. Balisage du texte : `**gras**`, `*italique*`, `[[id-terme]]` ou `[[id|texte]]`,
  `[ref:id]`.
- `resume` : 3 à 6 points pour le résumé imprimable.

## 3. Identité visuelle — « Grammaire de l’espace »

- Plan blanc, encre noire `--encre`, gris `--gris` (contexte, secondaire), `--pale` (filets,
  inactif). **Une seule encre d’accent, `--info` (#c9321d), qui signifie toujours « information
  produite »** : résultat d’une analyse ou d’une interprétation (distance calculée, zone tampon,
  intersection détectée, conclusion, coordonnées recalculées). Les **données** (observations,
  mesures, entités enregistrées) sont noires. N’utilisez jamais l’accent pour décorer, signaler
  un état d’interface ou une erreur. L’accent est toujours doublé d’un autre indice (tireté,
  forme, texte).
- Pas d’aplat de couleur : le **grain** remplace l’aplat (motifs de `<Motifs>` : `grain-h` pour
  l’eau ou une zone, `hachures` pour une emprise construite, `points` pour une zone nommée).
- Implantations et variables visuelles de Bertin : point, ligne, zone, cellule ; taille, valeur,
  grain, orientation, forme. Chaque marque signifie quelque chose. Rien de décoratif.
- Typographie : Archivo seule. Capitales espacées `.pl-capitales` (0,11 em, graisse 560) pour les
  étiquettes ; chiffres tabulaires partout ; titres en graisse 300 ; questions en 760, chasse 92 %.
  Dans le SVG : `font-size` explicite calculé avec `corps(largeur, mode)` ; classes `pl-fort`,
  `pl-gris`, `pl-masque` (halo blanc sous les étiquettes), `pl-capitales-svg`.
- Primitives SVG : `pl-plein`, `pl-creux`, `pl-trait`, `pl-trait--fin`, `pl-trait--fort`,
  `pl-axe`, `pl-quadrillage`, `pl-grain`, `pl-rappel` (ligne de rappel tiretée 3 4),
  `pl-contexte`, et pour l’information : `pl-derive-trait`, `pl-derive-plein`, `pl-derive-zone`,
  `pl-derive-texte`, `<Cote derivee>`.
- Interdits : cartes arrondies, ombres, dégradés, pastilles, icônes génériques, emoji,
  sur-titres décoratifs, animations d’apparition, fond sombre, couleur autre que l’accent.
  Les seules icônes permises sont des glyphes qui dessinent ce qu’ils désignent
  (`GlypheComposante`).
- **Outils d’inspection** (hérités de « SIG déconstruit », redessinés) : texte, table et géométrie
  d’une même entité, reliés par une ligne de rappel (`pl-rappel`) au survol ou à la sélection ;
  composantes codées par la forme (`<Composante type="reference|geometrie|attributs|temps|metadonnees|qualite">`) ;
  table d’attributs `table.pl-tableau` (ligne choisie : `aria-selected="true"`, colonne calculée :
  `td.pl-derive-cellule`). Sélection synchronisée table ↔ géométrie.

## 4. Figures

```tsx
import type { FigureProps } from "../../../../plateforme/types";
export function MaFigure({ donnees, mode, revelation }: FigureProps<MesDonnees>) { … }
```

- Enregistrez-la dans `figures/chNN/index.ts` : `FIGURES_CHNN = { "chNN-ma-figure": MaFigure }`.
- **Exploration** : la figure fixe sa propre hauteur (par ex. `height: clamp(420px, 52vw, 680px)`)
  et peut proposer tous ses contrôles. **Présentation** : sa racine remplit `height: 100%` du
  conteneur ; contrôles réduits à l’essentiel ; corps plus grand (`corps(l, "presentation")`) ;
  l’état suit `revelation` (0, 1, 2…) piloté par l’enseignant — la figure n’avance jamais seule.
- Dimensionnement : `useTaille()` sur la racine, puis `repere(emprise, largeur, hauteur, marges)`.
  Même échelle sur les deux axes. Une figure de plan affiche ses axes ou une échelle graphique.
- Clavier : tout glisser-déposer a un équivalent (flèches, `pasClavier`) ; éléments
  focalisables avec `aria-label` ; `role="slider"` + `aria-valuetext` pour les poignées.
- CSS d’une figure : un fichier par dossier `figures/chNN/chNN.css`, sélecteurs préfixés
  `.chNN-` ; utilisez les variables `--encre`, `--gris`, `--pale`, `--info`, `--fs`, `--fs-p`.
- Données fictives, simulations et illustrations conceptuelles sont **signalées** : propriété
  `nature` du bloc figure (`"donnees-fictives"`, `"simulation"`, `"illustration"`), et mention
  dans le texte quand c’est utile.

## 5. Présentation guidée (5 à 7 minutes au total)

Chaque chapitre fournit ses étapes dans `chapitre.presentation`. Budget (secondes) :
ch1 30 (fait) · ch2 55 · ch3 70 · ch4 20 · ch5 0 · ch6 30 · ch7 45 · ch8 90 · ch9 35 · ch10 30
(total 6 min 45). Texte essentiel seulement : un titre, une ligne au plus, ou des `elements`
révélés un à un. Les détails restent dans l’exploration. `notes` : ce que l’enseignant dit et
fait (question à poser à la classe, ce qu’il faut faire apparaître). Aucune interaction exigée
des appareils des élèves ; la prédiction se fait à voix haute, la révélation suit.

## 6. Langue et typographie

Français québécois, registre scientifique accessible, vouvoiement. Terminologie : donnée,
information, référence spatiale, système de référence de coordonnées (SRC), référentiel
géodésique, coordonnées géographiques / projetées, référencement direct / indirect, identifiant
géographique, géométrie, attribut, métadonnées, qualité des données, adéquation à l’usage, mode
vectoriel / matriciel, requête attributaire / spatiale, jointure attributaire / spatiale, zone
tampon. Apostrophe typographique ’ ; guillemets « » avec espaces insécables ; espace insécable
U+00A0 avant « : » et devant les unités ; espace fine insécable U+202F avant « ; ? ! » ; virgule
décimale ; coordonnées entre parenthèses séparées par un point-virgule : (50 ; 48). Utilisez
`nb`, `m`, `couple` de `format.ts` pour tout nombre calculé.

## 7. Rigueur

- Pas de citation inventée : uniquement `[ref:id]` de `references.ts`. Une source manquante se
  signale dans votre rapport, elle ne s’invente pas.
- Ne présentez pas une classification pédagogique comme une norme internationale.
- Distinguez toujours observation (donnée) et résultat dérivé (information).

## 8. Accessibilité et projection

Vrais boutons, `aria-pressed`, `aria-current`, `aria-selected`, étiquettes en français, focus
visible, rien porté par la seule couleur, `prefers-reduced-motion` respecté. En présentation à
1920 × 1080 : aucun texte sous 16 px. Exploration à 1440 × 900 : aucun texte sous 13,5 px.
Pas de débordement horizontal à 1920, 1440, 1280 × 720, 1024 × 768 (tablette) et 390 × 844.

## 9. Vérification

```bash
node scripts/vue.mjs "chapitre/N" scripts/tmp/chN.png 1440 900 700 --pleine
node scripts/vue.mjs "presenter/K" scripts/tmp/presK.png 1920 1080
npx tsc --noEmit
npm test
node --test tests/navigateur/chNN.test.mjs
```

Lisez vos captures et critiquez-les : spécificité géomatique (ce design servirait-il tel quel à
un cours d’économie ? alors il faut le refaire), lisibilité projetée, justesse scientifique,
collisions d’étiquettes, cohérence avec l’identité.
