# Catalogue des modèles de design

Huit modèles de design indépendants, tirés des huit directions de l’exploration
« Les données à référence spatiale et leur exploitation dans un SIG ». Chacun est un
mini-projet autonome (Vite, React, TypeScript) : on peut copier un seul dossier dans un autre
projet, l’installer et le faire tourner, sans les sept autres.

Les modèles conservent le design tel qu’il a été proposé : chaque modèle s’affiche pixel pour
pixel comme la direction d’origine dans la galerie (vérifié par `scripts/verifier-modeles.mjs`).
Le contenu d’exemple (région de Québec, niveau d’eau de 4,38 m, textes du scénario) est séparé
du design dans `src/contenu/` de chaque modèle.

![Les huit modèles](apercu-catalogue.jpg)

| # | Modèle | Identifiant | Description | Dossier |
| --- | --- | --- | --- | --- |
| 1 | **Atlas vivant**<br>planche topographique | `tpl-atlas-vivant` | Planche d’atlas topographique manipulable : trois cadrages d’un même territoire où le cadre gradué, la légende, les cartons de situation et le tableau d’assemblage servent d’interface pour enseigner les données à référence spatiale. | [`01-atlas-vivant/`](01-atlas-vivant/README.md) |
| 2 | **Laboratoire spatial**<br>coordinatographe | `tpl-laboratoire-spatial` | Un coordinatographe : on règle des coordonnées en tirant des chariots sur des règles de métal gravées en blanc et en jaune, une couleur par système de référence, au-dessus d’une feuille tracée à l’encre, et le déphasage des deux graduations rend visible la transformation NAD27 → NAD83. | [`02-laboratoire-spatial/`](02-laboratoire-spatial/README.md) |
| 3 | **Anatomie du territoire**<br>plan, coupe, axonométrie | `tpl-anatomie-territoire` | Planche de dessin technique sur carton gris : une donnée à référence spatiale dessinée en plan, en coupe et en axonométrie, les trois vues liées par des lignes de rappel, un trait de coupe et un fil à plomb. | [`03-anatomie-territoire/`](03-anatomie-territoire/README.md) |
| 4 | **Cabinet de géomatique**<br>exposition en trois salles | `tpl-cabinet-geomatique` | Une exposition scientifique en trois salles — mesures, documents, représentations — où l’on manipule depuis un pupitre les objets de la géomatique (échelle limnimétrique, carte et récepteur GNSS, pile de couches) pour prédire, puis vérifier, ce qui fait d’une valeur une donnée à référence spatiale. | [`04-cabinet-geomatique/`](04-cabinet-geomatique/README.md) |
| 5 | **SIG déconstruit**<br>écorché d’un logiciel | `tpl-sig-deconstruit` | Écorché d’un logiciel de SIG : liste des couches, table d’attributs, canevas, chaîne de rendu et barre d’état, toujours au même endroit, reliés par un fil, où la couleur ne code que la nature de l’information (descriptif, temporel, géométrie, système de référence). | [`05-sig-deconstruit/`](05-sig-deconstruit/README.md) |
| 6 | **Carnet de terrain**<br>carnet d’arpentage | `tpl-carnet-terrain` | Le carnet de notes de l’arpenteur en double page — relevé manuscrit à gauche, croquis quadrillé à droite — où une observation de terrain devient, case par case, une donnée saisie, rapportée à un système de référence, puis superposée en calques. | [`06-carnet-terrain/`](06-carnet-terrain/README.md) |
| 7 | **Essai visuel**<br>la ligne d’eau | `tpl-essai-visuel` | Un essai que l’on fait défiler : la valeur 4,38 devient un niveau d’eau, l’eau monte dans la page jusqu’à la ligne d’eau, puis la caméra s’élève, sans rupture, de la coupe du quai jusqu’à la carte de la région. | [`07-essai-visuel/`](07-essai-visuel/README.md) |
| 8 | **Grammaire de l’espace**<br>point, ligne, zone, cellule | `tpl-grammaire-espace` | Une expérience abstraite fondée sur la géométrie : la donnée à référence spatiale dite avec les implantations de Jacques Bertin (le point, la ligne, la zone) et la cellule matricielle, ses variables visuelles, et des relations spatiales tracées comme lignes de construction. | [`08-grammaire-espace/`](08-grammaire-espace/README.md) |

## 1 · Atlas vivant — planche topographique

<img src="01-atlas-vivant/apercu/apercu.jpg" alt="Atlas vivant : trois écrans" width="960">

- **Identifiant :** `tpl-atlas-vivant`
- **Expérience :** Un atlas cartographique qui se transforme sous nos yeux
- **Signature :** Le filet d’encadrement gradué qui lit les coordonnées
- **Typographie :** Didone (Bodoni Moda) : capitales espacées, italique bleu pour l’hydrographie ; Libre Franklin en marge
- **Couleur :** Encres d’imprimerie par classe d’objets : noir, bleu, bistre ; magenta de surimpression pour le second système
- **Documentation :** [`01-atlas-vivant/README.md`](01-atlas-vivant/README.md)
- **Manifeste :** [`01-atlas-vivant/template.json`](01-atlas-vivant/template.json) · **Entrée :** `01-atlas-vivant/src/design/index.tsx` · **Contenu à remplacer :** `01-atlas-vivant/src/contenu/`
- **Écrans :** [1-bureau](01-atlas-vivant/apercu/1-bureau.jpg) · [1-classe](01-atlas-vivant/apercu/1-classe.jpg) · [2-bureau](01-atlas-vivant/apercu/2-bureau.jpg) · [2-classe](01-atlas-vivant/apercu/2-classe.jpg) · [3-bureau](01-atlas-vivant/apercu/3-bureau.jpg) · [3-classe](01-atlas-vivant/apercu/3-classe.jpg)

## 2 · Laboratoire spatial — coordinatographe

<img src="02-laboratoire-spatial/apercu/apercu.jpg" alt="Laboratoire spatial : trois écrans" width="960">

- **Identifiant :** `tpl-laboratoire-spatial`
- **Expérience :** Des instruments scientifiques interactifs
- **Signature :** Les règles à double graduation et leurs chariots
- **Typographie :** B612 et B612 Mono — dessinés pour les afficheurs de cockpit ; petites capitales gravées
- **Couleur :** Métal noir gravé blanc et jaune (un système par couleur), index rouge ; feuille claire sur la table
- **Documentation :** [`02-laboratoire-spatial/README.md`](02-laboratoire-spatial/README.md)
- **Manifeste :** [`02-laboratoire-spatial/template.json`](02-laboratoire-spatial/template.json) · **Entrée :** `02-laboratoire-spatial/src/design/index.tsx` · **Contenu à remplacer :** `02-laboratoire-spatial/src/contenu/`
- **Écrans :** [1-bureau](02-laboratoire-spatial/apercu/1-bureau.jpg) · [1-classe](02-laboratoire-spatial/apercu/1-classe.jpg) · [2-bureau](02-laboratoire-spatial/apercu/2-bureau.jpg) · [2-classe](02-laboratoire-spatial/apercu/2-classe.jpg) · [3-bureau](02-laboratoire-spatial/apercu/3-bureau.jpg) · [3-classe](02-laboratoire-spatial/apercu/3-classe.jpg)

## 3 · Anatomie du territoire — plan, coupe, axonométrie

<img src="03-anatomie-territoire/apercu/apercu.jpg" alt="Anatomie du territoire : trois écrans" width="960">

- **Identifiant :** `tpl-anatomie-territoire`
- **Expérience :** Une dissection progressive de la réalité géographique
- **Signature :** Les lignes de rappel entre le plan et la coupe
- **Typographie :** Jost en capitales espacées, à la manière des cartouches de plans
- **Couleur :** Carton gris teinté ; encre noire, gouache blanche, bleu d’eau, rouge du trait de coupe
- **Documentation :** [`03-anatomie-territoire/README.md`](03-anatomie-territoire/README.md)
- **Manifeste :** [`03-anatomie-territoire/template.json`](03-anatomie-territoire/template.json) · **Entrée :** `03-anatomie-territoire/src/design/index.tsx` · **Contenu à remplacer :** `03-anatomie-territoire/src/contenu/`
- **Écrans :** [1-bureau](03-anatomie-territoire/apercu/1-bureau.jpg) · [1-classe](03-anatomie-territoire/apercu/1-classe.jpg) · [2-bureau](03-anatomie-territoire/apercu/2-bureau.jpg) · [2-classe](03-anatomie-territoire/apercu/2-classe.jpg) · [3-bureau](03-anatomie-territoire/apercu/3-bureau.jpg) · [3-classe](03-anatomie-territoire/apercu/3-classe.jpg)

## 4 · Cabinet de géomatique — exposition en trois salles

<img src="04-cabinet-geomatique/apercu/apercu.jpg" alt="Cabinet de géomatique : trois écrans" width="960">

- **Identifiant :** `tpl-cabinet-geomatique`
- **Expérience :** Une exposition scientifique numérique
- **Signature :** La question au mur et le méridien au sol
- **Typographie :** Bricolage Grotesque : titre mural très gras, cartels en texte courant
- **Couleur :** Teintes des cartes marines : chamois (terre), vert (estran), bleu (eau), partout les mêmes
- **Documentation :** [`04-cabinet-geomatique/README.md`](04-cabinet-geomatique/README.md)
- **Manifeste :** [`04-cabinet-geomatique/template.json`](04-cabinet-geomatique/template.json) · **Entrée :** `04-cabinet-geomatique/src/design/index.tsx` · **Contenu à remplacer :** `04-cabinet-geomatique/src/contenu/`
- **Écrans :** [1-bureau](04-cabinet-geomatique/apercu/1-bureau.jpg) · [1-classe](04-cabinet-geomatique/apercu/1-classe.jpg) · [2-bureau](04-cabinet-geomatique/apercu/2-bureau.jpg) · [2-classe](04-cabinet-geomatique/apercu/2-classe.jpg) · [3-bureau](04-cabinet-geomatique/apercu/3-bureau.jpg) · [3-classe](04-cabinet-geomatique/apercu/3-classe.jpg)

## 5 · SIG déconstruit — écorché d’un logiciel

<img src="05-sig-deconstruit/apercu/apercu.jpg" alt="SIG déconstruit : trois écrans" width="960">

- **Identifiant :** `tpl-sig-deconstruit`
- **Expérience :** Un système dont on découvre progressivement les mécanismes
- **Signature :** Le fil qui relie une ligne de texte, une ligne de table et une entité
- **Typographie :** IBM Plex Mono partout ; IBM Plex Sans pour les rares phrases
- **Couleur :** Blanc ; quatre couleurs sémantiques (D, T, G, S), une par composante de la donnée
- **Documentation :** [`05-sig-deconstruit/README.md`](05-sig-deconstruit/README.md)
- **Manifeste :** [`05-sig-deconstruit/template.json`](05-sig-deconstruit/template.json) · **Entrée :** `05-sig-deconstruit/src/design/index.tsx` · **Contenu à remplacer :** `05-sig-deconstruit/src/contenu/`
- **Écrans :** [1-bureau](05-sig-deconstruit/apercu/1-bureau.jpg) · [1-classe](05-sig-deconstruit/apercu/1-classe.jpg) · [2-bureau](05-sig-deconstruit/apercu/2-bureau.jpg) · [2-classe](05-sig-deconstruit/apercu/2-classe.jpg) · [3-bureau](05-sig-deconstruit/apercu/3-bureau.jpg) · [3-classe](05-sig-deconstruit/apercu/3-classe.jpg)

## 6 · Carnet de terrain — carnet d’arpentage

<img src="06-carnet-terrain/apercu/apercu.jpg" alt="Carnet de terrain : trois écrans" width="960">

- **Identifiant :** `tpl-carnet-terrain`
- **Expérience :** Des observations qui deviennent des données numériques
- **Signature :** La double page : tableau de mesures et croquis
- **Typographie :** Kalam pour l’écriture au crayon, Courier Prime pour ce qui est imprimé, tamponné ou saisi
- **Couleur :** Papier vert « repos des yeux », mine de plomb, crayons bleu et rouge
- **Documentation :** [`06-carnet-terrain/README.md`](06-carnet-terrain/README.md)
- **Manifeste :** [`06-carnet-terrain/template.json`](06-carnet-terrain/template.json) · **Entrée :** `06-carnet-terrain/src/design/index.tsx` · **Contenu à remplacer :** `06-carnet-terrain/src/contenu/`
- **Écrans :** [1-bureau](06-carnet-terrain/apercu/1-bureau.jpg) · [1-classe](06-carnet-terrain/apercu/1-classe.jpg) · [2-bureau](06-carnet-terrain/apercu/2-bureau.jpg) · [2-classe](06-carnet-terrain/apercu/2-classe.jpg) · [3-bureau](06-carnet-terrain/apercu/3-bureau.jpg) · [3-classe](06-carnet-terrain/apercu/3-classe.jpg)

## 7 · Essai visuel — la ligne d’eau

<img src="07-essai-visuel/apercu/apercu.jpg" alt="Essai visuel : trois écrans" width="960">

- **Identifiant :** `tpl-essai-visuel`
- **Expérience :** Une narration graphique immersive
- **Signature :** La ligne d’eau qui monte dans la page
- **Typographie :** Literata, du corps de lecture au nombre géant
- **Couleur :** Tons de l’estuaire (brume, vase, eau grise) ; vert et rouge du balisage pour les deux systèmes
- **Documentation :** [`07-essai-visuel/README.md`](07-essai-visuel/README.md)
- **Manifeste :** [`07-essai-visuel/template.json`](07-essai-visuel/template.json) · **Entrée :** `07-essai-visuel/src/design/index.tsx` · **Contenu à remplacer :** `07-essai-visuel/src/contenu/`
- **Écrans :** [1-bureau](07-essai-visuel/apercu/1-bureau.jpg) · [1-classe](07-essai-visuel/apercu/1-classe.jpg) · [2-bureau](07-essai-visuel/apercu/2-bureau.jpg) · [2-classe](07-essai-visuel/apercu/2-classe.jpg) · [3-bureau](07-essai-visuel/apercu/3-bureau.jpg) · [3-classe](07-essai-visuel/apercu/3-classe.jpg)

## 8 · Grammaire de l’espace — point, ligne, zone, cellule

<img src="08-grammaire-espace/apercu/apercu.jpg" alt="Grammaire de l’espace : trois écrans" width="960">

- **Identifiant :** `tpl-grammaire-espace`
- **Expérience :** Une expérience abstraite fondée sur la géométrie
- **Signature :** La relation spatiale tracée comme ligne de construction
- **Typographie :** Archivo, réduit aux légendes et aux cotes ; chiffres tabulaires
- **Couleur :** Noir, blanc et valeurs de gris ; une seule encre d’accent pour le second repère ; des grains plutôt que des aplats
- **Documentation :** [`08-grammaire-espace/README.md`](08-grammaire-espace/README.md)
- **Manifeste :** [`08-grammaire-espace/template.json`](08-grammaire-espace/template.json) · **Entrée :** `08-grammaire-espace/src/design/index.tsx` · **Contenu à remplacer :** `08-grammaire-espace/src/contenu/`
- **Écrans :** [1-bureau](08-grammaire-espace/apercu/1-bureau.jpg) · [1-classe](08-grammaire-espace/apercu/1-classe.jpg) · [2-bureau](08-grammaire-espace/apercu/2-bureau.jpg) · [2-classe](08-grammaire-espace/apercu/2-classe.jpg) · [3-bureau](08-grammaire-espace/apercu/3-bureau.jpg) · [3-classe](08-grammaire-espace/apercu/3-classe.jpg)

## Structure commune

Chaque modèle a la même organisation :

```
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
```

## Utiliser un modèle

```bash
cp -r design-templates/01-atlas-vivant mon-projet
```

```bash
cd mon-projet && npm install && npm run dev
```

Ouvrir l’adresse indiquée, puis `#1`, `#2` ou `#3` pour choisir l’expérience. Le README du
modèle explique comment remplacer le contenu, l’intégrer dans une autre application React ou
l’adapter à un autre sujet.

## Entretien

| Commande | Rôle |
| --- | --- |
| `node scripts/extraire-modeles.mjs` | Recrée la structure des modèles à partir de `src/designs/`. Ne réécrit pas les fichiers de `src/design/` déjà présents ni les README. |
| `node scripts/verifier-modeles.mjs` | Compare chaque modèle construit à la galerie, pixel pour pixel, dans plusieurs états. |
| `node scripts/catalogue-modeles.mjs` | Régénère ce catalogue et `catalogue.json`. |

Données : © les contributeurs d’OpenStreetMap (ODbL) ; relief Terrarium (RNCan, SRTM).
Polices : SIL Open Font License, via Fontsource. Les niveaux d’eau sont des valeurs d’exemple.
