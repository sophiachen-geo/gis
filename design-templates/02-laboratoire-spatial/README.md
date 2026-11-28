# Laboratoire spatial — coordinatographe

**Identifiant :** `tpl-laboratoire-spatial` · **Classe racine :** `.d-instrument` · **Entrée :** `src/design/index.tsx`

Le module devient un instrument de mesure : un **coordinatographe**, la table à tracer de la
cartographie de précision. Une feuille de papier est posée sur un lit. Deux règles de métal noir
graduées, l’une en haut (abscisses), l’autre à gauche (ordonnées), portent chacune un chariot.
Leurs fils se croisent sur la feuille : c’est l’aiguille. On règle des coordonnées, on ne clique
pas sur une carte. Le nombre est la conséquence d’une position, et l’inverse : on tire un chariot
et la coordonnée change, on tire l’heure et le niveau d’eau suit la marée. Les règles peuvent
porter deux graduations, gravées en blanc et en jaune comme les pieds et les mètres sur la bague
d’un objectif : une couleur par système de référence. Le déphasage entre la graduation blanche et
la graduation jaune **est** la transformation NAD27 → NAD83. Lire l’aiguille blanche sur la
graduation jaune, c’est reprojeter. Ce modèle est propre à la géomatique parce que chaque
graduation est juste : tout est dessiné en pixels réels, à partir d’une vraie projection (UTM,
MTM) et d’une vraie grille de transformation (NTv2). Aucune graduation n’est décorative.

## Aperçu

![Laboratoire spatial : les trois expériences](apercu/apercu.jpg)

| Expérience | Bureau (1440 × 900) | Classe (1920 × 1080) |
| --- | --- | --- |
| 1 · Une valeur prend son sens | [1-bureau.jpg](apercu/1-bureau.jpg) | [1-classe.jpg](apercu/1-classe.jpg) |
| 2 · Mêmes coordonnées, deux endroits | [2-bureau.jpg](apercu/2-bureau.jpg) | [2-classe.jpg](apercu/2-classe.jpg) |
| 3 · Une carte, des couches | [3-bureau.jpg](apercu/3-bureau.jpg) | [3-classe.jpg](apercu/3-classe.jpg) |

## Démarrer

```bash
npm install
```

```bash
npm run dev
```

```bash
npm run build
```

`npm run build` vérifie les types (`tsc --noEmit`) puis construit `dist/` (chemins relatifs,
`base: "./"` : le dossier se sert depuis n’importe quel sous-dossier). Autres commandes :
`npm run preview`, `npm run typecheck`, `npm run donnees` (voir « Réutiliser ce modèle »).

Dans l’adresse, `#1`, `#2` ou `#3` choisit l’expérience. Aucun réseau n’est nécessaire :
polices, fond de carte et relief sont dans le dossier.

## Structure des fichiers

```
02-laboratoire-spatial/
  README.md, template.json, jetons.json, apercu/, outils/fabriquer-donnees.mjs
  src/
    design/      le design (ce modèle)
    moteur/      la logique, indépendante du design
    contenu/     le contenu d’exemple, la partie à remplacer
    main.tsx     coquille de démonstration
    scene.css    les règles que tout conteneur d’accueil doit fournir
```

**Design — `src/design/`**

| Fichier | Rôle |
| --- | --- |
| `index.tsx` | Composant racine `Instrument` (`.d-instrument`) : calcule le facteur de gravure `--e`, monte la bague de navigation et l’expérience choisie. |
| `Table.tsx` | La table à tracer : lit, feuille, règles graduées (une ou deux graduations), chariots, fils, aiguilles, plaquettes, cote ; pointeur et clavier. Exporte `Table`, `useLit` et les types `Echelle`, `Curseur`, `Rail`, `Geometrie`, `Lit`, `Ton`. |
| `Pieces.tsx` | Pièces communes : bague à crans (`Crans`), plaque de lecture (`Lecture`), échelle graphique (`EchelleGraphique`). |
| `Cartes.tsx` | Fonds tracés à l’encre sur la feuille : région (`FondRegion`), port (`FondPort`), toponymes (`Lieux`, `etiquettesLieux`), repères de stations (`Station`, `boitesStations`). |
| `Exp1.tsx` | Expérience 1 : la valeur, la coupe du quai (échelle limnimétrique, marée), puis le plan (latitude, longitude, référentiel). |
| `Exp2.tsx` | Expérience 2 : deux graduations sur les mêmes règles, deux aiguilles, l’écart. |
| `Exp3.tsx` | Expérience 3 : cinq plaques (couches), le râtelier, la sonde, la loupe sur la grille du relief. |
| `outils.ts` | Calculs propres au coordinatographe : pas de graduation ronds (mètres, minutes et secondes d’arc), étiquettes d’arc, emprises au rapport de la table. |
| `instrument.css` | Feuille de style, entièrement préfixée par `.d-instrument` (classes internes `i-*`). |

**Moteur — `src/moteur/`** : `geodesy.ts` (ellipsoïdes, Mercator transverse, NAD27 ↔ NAD83 par
grille NTv2, table `SCR` des systèmes), `geo.ts` (accès au fond de carte, transformation de vue
`vue()`, chemins SVG, requêtes spatiales de la sonde), `hooks.ts` (`useTaille`, `useCouches`…),
`design.ts` (contrat `DesignProps`).

**Contenu — `src/contenu/`** : `content.ts` (textes pédagogiques communs, étapes, mesure, marée,
lectures, couches, formats français), `textes.ts` (textes et réglages du scénario lus par ce
design), `donnees.ts` et `donnees/*.json` (région de Québec).

**Coquille** : `index.html`, `src/main.tsx` (lit `#1`/`#2`/`#3`, monte le design dans
`<main class="scene">`), `src/scene.css` (le conteneur de requêtes `scene`).

## Typographie

Deux familles de la même souche, dessinées pour les afficheurs de cockpit (lisibles de loin,
chiffres sans ambiguïté). Polices statiques : pas d’axes variables.

| Famille | Paquet (Fontsource) | Styles chargés | Rôle |
| --- | --- | --- | --- |
| B612 | `@fontsource/b612` | 400, 400 italique, 700 | Texte courant, titres, petites capitales gravées, plaquettes, toponymes, notes de la coupe. Italique : hydronymes, note « courbe d’exemple », « plaque retirée ». Pile : `"B612", "Segoe UI", sans-serif`. |
| B612 Mono | `@fontsource/b612-mono` | 400, 700 | Tout ce qui est gravé sur une règle : chiffres des graduations (police par défaut du SVG `.i-svg`), chiffres de la mire, valeurs réglées à la main (`.i-reglage__val`), lecture « mono », numéros des crans d’étape et de la bague, numéros des lames, densité, loupe du relief. |

**Échelle typographique.** Toutes les tailles sont des px CSS multipliés par le facteur de
gravure `--e` (voir « Espacement et unités ») : `calc(Npx * var(--e))` dans la feuille de style,
`N * e` dans le SVG. Valeurs à `--e = 1` (1440 × 900) ; × 1,3 en 1920 × 1080.

| Rôle | Sélecteur | Taille | Graisse, interligne | Casse, approche |
| --- | --- | --- | --- | --- |
| Texte de base | `.d-instrument` | 18 px | 400, 1,32 | — |
| Titre d’expérience | `.i-tete h1` | 20 px | 700, 1,18 | capitales, 0,07 em |
| Consigne de geste | `.i-tete__geste` | 15 px | 400, 1,25 | — (`--gris`) |
| Petites capitales | `.i-cap` | 13 px | 400, 1,25 | capitales, 0,09 em (`--gris`) |
| Valeur seule (afficheur) | `.i-afficheur--xl` / `--l` | 84 / 62 px | 700, 1 | — |
| Valeur en phrase | `.i-afficheur--m` / `--s` / `--xs` | 28 / 22 / 18 px | 700, 1,2 (xs : 400, 1,26) | — |
| Paire E / N réglée | `.i-reglage__val--paire` | 27 px | Mono 700, 1,12 | lettre E / N en `--gris` 400 |
| Latitude, longitude de l’aiguille | `.i-reglage__geo` | 22 px | 700, 1,16 | chiffres tabulaires |
| Lecture | `.i-lecture__val` | 22 px (`--petit` 18, `--grand` 42, pile 20) | 400 (`--grand` 700) | — |
| Note de lecture, `small` | `.i-lecture__note` | 15 px | 400, 1,25 | — (`--gris`) |
| Notice | `.i-notice` | 18 px | 400, 1,28 ; question et leçon 700 | — |
| Crans | `.i-crans__regle button` | 15 px (étapes : Mono 18 px) | 400 ; choisi 700 | — |
| Bague | `.i-nav … b` / `span` | Mono 19 px / 13 px | 700 / 400 | span : capitales, 0,09 em |
| Bouton | `.i-bouton` | 14 px | 400 (plein 700) | capitales, 0,08 em |
| Lame du râtelier | `.i-lame__n` / `__nom` | Mono 18 px / 14 px | 700 | nom : capitales, 0,08 em |
| Densité, loupe | `.i-densite output` / `.i-loupe__grille` | Mono 13 / 14 px | 400 | 0,04 em / — |
| Graduations, titres de règle, plaquettes, toponymes, notes (SVG) | `fs = 13 * e` | 13 px | titres : capitales 0,09 em | — |
| Niveau d’une station (SVG) | `.i-station__val` | 17 px (plan du quai : 24 px) | 700 | — |
| Hydronyme (SVG) | `.i-hydronyme` | 14 px | 400 italique | capitales, 0,22 em, `#46606f` |
| Drapeau de la valeur (SVG) | `.i-drapeau` | 30 px ; seule : `min(15 % de la largeur, 25 % de la hauteur, 150 px)` | 700 | — |

L’afficheur choisit sa taille d’après la longueur de la phrase : ≤ 6 caractères `xl`, ≤ 9 `l`,
≤ 26 `m`, ≤ 70 `s`, au-delà `xs`. Sous 520 px de conteneur, `xl` et `l` passent à 68 et 52 px
fixes. En colonne unique (≤ 860 px), la base est de 17 px fixes et `--e` vaut 1.

**Capitales et approche.** Les capitales sont toujours obtenues par `text-transform: uppercase`
(jamais saisies), sauf les notes de la coupe, saisies en capitales dans `textes.ts`. Approche :
0,09 em pour les petites capitales gravées (légendes, titres de règle, noms de la bague) ;
0,08 em pour les boutons, les lames, les noms de grandes villes, les notes et la plaque de la
coupe ; 0,07 em pour le titre et la plaque du référentiel ; 0,22 em pour les hydronymes
(italique) ; 0,04 em pour les chiffres de densité et la nature des couches (sans capitales).

## Palette

Deux matières, parce que l’objet en a deux : le **métal** noir des règles, des chariots, des
plaques et de la colonne ; le **papier** de la feuille, où la carte est tracée à l’encre.

| Jeton | Valeur | Matière | Rôle |
| --- | --- | --- | --- |
| `--noir` | `#131316` | métal | Fond de l’instrument, plaquettes et plaques posées sur la feuille, texte d’une lame montée |
| `--rail` | `#1d1d21` | métal | Corps des règles |
| `--blanc` | `#f1ede4` | métal | Gravure blanche : premier système, texte principal, cadres de chariot, lame montée, bouton plein |
| `--gris` | `#bcb7ad` | métal | Gravure secondaire : petites capitales, notes, crans non choisis |
| `--sourd` | `#8f8b83` | métal | Règle non montée, nature des couches, « plaque retirée », barre de défilement |
| `--jaune` | `#f0c02c` | métal | Gravure jaune : second système (graduation, index suiveur, plaquettes, aiguille carrée, crans « graduation jaune ») |
| `--rouge` | `#e23b2e` | métal | Index : trait du chariot, triangle du cran choisi, repère de la plaque courante, cadre des plaques d’alerte |
| `--rouge-t` | `#ff7a6b` | métal | Texte d’alerte sur le métal (« système ? », mise en garde de l’étape 5) |
| `--filet` | `rgba(241, 237, 228, 0.3)` | métal | Filets de séparation, bord des règles |
| `--papier` | `#f2efe6` | papier | Feuille ; halo des étiquettes posées sur le dessin |
| `--encre` | `#17171a` | papier | Trait fort, fils, aiguilles, autoroutes, texte sur la feuille |
| `--encre-2` | `#4f4c46` | papier | Routes principales, traverse, zéro des cartes, notes de la coupe |
| `--encre-3` | `#8a857b` | papier | Routes secondaires, courbes de niveau, hachures du quai |
| `--eau` | `#cfdae0` | papier | Aplat de l’eau |
| `--rive` | `#5f7887` | papier | Rives et rivières |
| `--rouge-p` | `#b8261b` | papier | Cote rouge entre les deux aiguilles |
| `--tic` | `var(--blanc)` / `var(--jaune)` | métal | Couleur des traits d’une bague à crans (jaune pour `.i-crans--jaune`) |

Valeurs écrites en dur (feuille seulement) : `#6a665e` courbes maîtresses (100 m), `#dad5c9`
bâti, `#a8a398` / `#6f6b63` / `#2d2c2a` rues locales / collectrices / principales du port,
`#46606f` hydronymes, `#fff` mire de l’échelle limnimétrique. Teintes du relief (canevas,
`Exp3.tsx`) : 16 classes de 50 m, de `rgb(242, 239, 231)` à `rgb(167, 164, 156)`
(gris = 242 − 5 × classe ; vert − 3 ; bleu − 11).

**Contrastes (WCAG).** Texte sur le métal : blanc 15,9:1, gris 9,3:1, sourd 5,5:1, jaune 10,9:1,
rouge-t 7,3:1. Texte sur le papier : encre 15,6:1, encre-2 7,4:1, hydronyme 5,8:1 sur papier et
4,7:1 sur l’eau. `--rouge` (4,3:1 sur noir) ne sert qu’aux traits et repères, jamais au texte : le
texte d’alerte est en `--rouge-t`. `--encre-3` (3,2:1) et `--rive` (3,3:1 sur l’eau) ne portent
que des traits. `--filet` (≈ 2,5:1) ne sépare que des zones déjà distinctes. Le jaune ne se pose
jamais seul sur le papier (1,5:1) : l’aiguille carrée a un contour d’encre de 2 px (10,5:1).
L’eau (1,24:1 sur le papier) est toujours bordée par la rive. Les commandes désactivées passent à
35 % d’opacité.

## Espacement et unités

**Le facteur de gravure `--e`.** Toutes les mesures du design sont des px CSS multipliés par
`--e`, posé en ligne sur `.d-instrument` par `index.tsx` d’après la taille mesurée du conteneur
(largeur `w`, hauteur `h`) :

```
--e = w > 860 ? borne(0,9 ; 1,3 ; min(max(1, w / 1440), h / 800)) : 1
```

Soit 1 en 1440 × 900, 1,3 en 1920 × 1080 et au-delà, 0,96 en 1366 × 768 et 1024 × 768, 0,9 en
1280 × 720. Le texte n’emploie pas d’unités de conteneur (cqw) : deux mesures seulement en
dépendent, la largeur de la colonne, `clamp(300px, 28cqw, 540px)`, et, en colonne unique, la
hauteur de la zone de la table, `min(70cqh, 118cqw)`.

| Élément | Mesure (× `--e`) |
| --- | --- |
| Table dans sa zone | retrait 14 (haut) · 18 (droite) · 14 (bas) · 10 (gauche) |
| Règle du haut | bandeau de titre 20 + 32 par graduation (`TITRE`, `BANDE` dans `Table.tsx`) |
| Règle de gauche | bandeau de titre 20 + une bande par graduation : 40 (coupe), 116 (plan du quai), 78 (plan régional), 96 (expériences 2 et 3) ; au plus 58 sur une table étroite (< 560 px) |
| Traits de graduation | grand 13, moyen 9, petit 5,5 ; chiffres à 5 du trait ; écart visé entre grands traits : 96 (mètres), 124 et 64 (secondes d’arc), 86 et 64 (minutes), 90 (échelle graphique) |
| Chariot | cadre 46 de large, prise 48, poignée 4, halo de focus + 4 |
| Aiguilles | ronde : rayon 7,5 ; carrée : 14 de côté ; point central 1,8 |
| Plaquette de lecture | hauteur 13 + 9 ; marge latérale 6 ; à 5–6 du fil |
| Colonne de droite | marge 0 · 20 · 12 ; écart entre blocs 8 ; filet gauche 1 px |
| En-tête, bague | 12 · 20 · 10 ; bague 22 · 20 · 0 |
| Plaque « Réglé » | 6 · 12 · 8, bordure 1 px `--blanc` |
| Plaque de lecture | 4 · 12 · 5, filets 1 px ; pile : colonne de noms 126, écart 8 |
| Barre des réglages | 9 · 18 · 8, écart 26, filet haut 1 px |
| Crans | titre à 11 de la règle ; bouton 14 · 13 · 4 ; traits 5 (petits) et 11 (central) ; index rouge 11 × 9 |
| Râtelier | 5 colonnes, écart 10 ; bordure haute 2 px `--blanc` ; lame 0 · 11, retirée descend de 7 |
| Cibles tactiles | 44 px au moins (non multipliés) : crans, boutons, lames (`max(44px, 40 × e)`), réglettes |

Les traits : 1 px pour les règles et les filets, 1,2 pour les fils, 1,5 pour le cadre d’un
chariot, 2 pour l’index rouge, 2,5 pour la cote et le parement du quai.

## Mise en page

**Grille (au-delà de 860 px de conteneur).** `.d-instrument` occupe tout son conteneur :

```
grid-template-columns: minmax(0, 1fr) clamp(300px, 28cqw, 540px);
grid-template-rows:    auto auto minmax(0, 1fr) auto;
grid-template-areas:   "zone nav"
                       "zone tete"
                       "zone lect"
                       "regl lect";
```

À gauche, la table remplit la hauteur ; sous elle, la barre des réglages (`regl`). À droite, la
bague (`nav`), le titre et la consigne (`tete`), puis la pile des lectures (`lect`), qui défile si
elle déborde. La colonne garde toujours le même ordre : **1. Réglé** (ce que la main règle),
**2. les lectures** (une plaque par grandeur), **3. la notice**.

- **Expérience 1 — la valeur.** Étapes 0 à 4, montage « coupe » : la règle de gauche devient
  l’échelle des niveaux (nue, puis en mètres), la règle du haut l’échelle des heures (à partir de
  l’étape 3). Seule, la valeur s’écrit en grand sur le fil ; puis paraissent la coupe du quai
  (massif hachuré, mire de 0 à 6 m, eau, zéro des cartes), la courbe de marée, la plaque de la
  station. Étapes 5 à 7, montage « plan » : règles en longitude et latitude, à la seconde d’arc
  au quai ; à l’étape 5, sans système, fils en pointillé, seconde aiguille (lecture NAD27), cote
  et plaque du référentiel en rouge ; à l’étape 6, le système se grave sur les règles et sur la
  plaque ; à l’étape 7, plan régional et cinq stations. Barre :
  bague des étapes 0 à 7, « Revenir à… », « Étape suivante ». Colonne : afficheur, plaques des
  étapes montées (la dernière marquée en rouge), notice.
- **Expérience 2 — les systèmes.** Chaque règle porte deux graduations : la blanche à
  l’extérieur (NAD83 / UTM 19N), la jaune contre la feuille (NAD27 / UTM 19N ou NAD83 / MTM 7),
  avec un index jaune suiveur et une flèche de fuite si la valeur sort de la règle. Sur la feuille,
  port (1:5 000), région détaillée (1:25 000) ou région entière (échelle calculée). Barre : bague
  « Échelle de la table », bague « Graduation jaune », « Revenir à la station ». Colonne : paire E,
  N ; aiguille ronde, aiguille carrée, écart (grand, rouge), l’aiguille ronde lue sur la jaune ;
  notice.
- **Expérience 3 — les couches.** Une graduation par règle ; la région entière, teintes du relief
  sur un canevas sous le dessin, cellule sondée encadrée (et ses 5 × 5 voisines en tireté). La
  barre devient le râtelier : cinq lames poussées contre la table, chacune avec sa réglette de
  densité. Colonne : paire E, N de la sonde ; cinq lectures, du dessus (5) vers le fond (1) ;
  loupe 5 × 5 sur la grille du relief ; notice.

**Requêtes de conteneur** (`@container scene`) :

| Seuil | Ce qui change |
| --- | --- |
| ≤ 1240 px | La barre des réglages passe à la ligne (écart 8 × 18) ; râtelier et lames resserrés (8 px, 7 px) ; la densité perd sa largeur minimale. |
| ≤ 860 px | Une colonne, défilement interne de `.d-instrument` ; texte de base 17 px, `--e` = 1. Ordre : bague, titre, table (hauteur `min(70cqh, 118cqw)`, retrait 8 · 10 · 8 · 4), réglages (râtelier sur 2 colonnes), lectures. Filets gauches retirés. |
| ≤ 520 px | Crans resserrés (8 px de côté) ; afficheur `xl` 68 px, `l` 52 px. |

Seuils calculés en JavaScript : table de moins de 560 px de large → titres et chiffres abrégés
(`court`, `texteCourt`), bandes de gauche d’au plus 58 px ; au 1:5 000, le nom de la station ne
s’écrit que si la feuille dépasse 520 px ; la plaque de la station se couche le long du quai quand
le quai est trop étroit pour elle.

## Règles de design

À faire :

- Garder les deux matières : métal noir autour, papier clair sur le lit. Le noir n’est pas un
  thème : pas de mode clair, pas d’inversion de la feuille.
- Une couleur par système de référence : blanc pour le premier, jaune pour le second. Le rouge
  est l’index (ce que la main a réglé, l’étape courante, l’alerte) ; sur la feuille, la cote.
- Ne jamais distinguer le second système par la seule couleur : fil tireté et aiguille carrée,
  nom du système gravé sur la règle et sur la plaque de lecture.
- Des graduations vraies : tout se dessine en pixels réels (pas de `viewBox`), chaque trait vaut
  une valeur calculée par le moteur ; l’échelle graphique se recalcule à chaque taille.
- Régler plutôt que saisir : une grandeur se commande par un chariot sur une règle, un choix par
  une bague à crans ; le nombre affiché est la conséquence de la position.
- Garder l’ordre de la colonne (réglé, lectures, notice) dans toutes les expériences.
- Chiffres droits sur la règle de gauche ; seul le titre de l’axe court le long du bord.
- Petites capitales gravées pour les légendes (13 px × `--e`, capitales, 0,09 em, `--gris`) ;
  B612 Mono pour tout chiffre gravé ou réglé ; formats français de `content.ts` (`nb`, `dms`,
  `metres`, `distanceLisible` : espace fine insécable des milliers, virgule décimale, « − »).
- Sur la feuille, une étiquette se détache par un halo de papier (`paint-order: stroke`), pas
  par une boîte ; seules les plaquettes de lecture et les plaques sont des pièces de métal noir.
- Tout dimensionner par `--e` et garder des cibles de 44 px.

À ne pas faire :

- Aplats seulement : ni dégradé visible, ni halo lumineux, ni ombre, ni arrondi (le pouce de la
  réglette a `border-radius: 0`).
- Ne pas ajouter de fond de carte en ligne, de zoom à la molette, de glisser pour déplacer la
  carte : la feuille ne bouge que par les bagues d’échelle et les étapes.
- Ne pas ajouter de champs de formulaire, de listes déroulantes, d’interrupteurs ou d’icônes
  d’interface standard ; ni de légende flottante, de cartes à coins arrondis, de couleurs hors
  palette.
- Ne pas animer : seule la lame du râtelier glisse (0,12 s, et seulement sans préférence de
  mouvement réduit).
- Ne pas mettre de texte en `--rouge` ni de jaune sur le papier sans contour d’encre.
- Ne pas mettre à l’échelle le SVG de la table ni changer de police sans revoir les largeurs :
  plaquettes et étiquettes estiment la largeur du texte d’après B612 (`longueur × 13 × e × 0,6`
  à `0,78`).

## Composants réutilisables

| Composant | Fichier | Rôle | Propriétés |
| --- | --- | --- | --- |
| `Instrument` (défaut) | `index.tsx` | Racine du design | `DesignProps` : `exp: 1 \| 2 \| 3`, `surExp(n)` |
| `Bague` | `index.tsx` | Navigation à trois crans (I, II, III) | `DesignProps` |
| `Table` | `Table.tsx` | Table à tracer complète | `refTable`, `lit` (de `useLit`), `e`, `axeX`, `axeY` (intervalles en coordonnées du lit), `haut`, `gauche` (`Rail`), `second?` (`{ ux, uy, hors }` : seconde aiguille), `marques?` (`{ premier?, second? }`), `cote?` (texte de la cote rouge), `pointille?`, `surLit?(ux, uy)`, `fond?` (calque HTML sous le dessin), `etiquette` (texte accessible), `children(g)` et `dessus?(g)` (dessin, reçoivent une `Geometrie`) |
| `useLit(e, nHaut, nGauche, bandeGauche = 96)` | `Table.tsx` | Mesure la table et donne la taille du lit | renvoie `[ref, Lit]` (`l`, `h`, `ht`, `wl`, `bg`, `compact`) |
| `Rail`, `Echelle`, `Curseur` | `Table.tsx` | Description d’une règle | `Rail` : `echelles`, `curseur?`, `suiveur?` (index jaune), `fuite?` ; `Echelle` : `ton`, `titre`, `court?`, `alerte?`, `sourd?`, `de(u)`, `vers(v)`, `texte(v)`, `texteCourt?`, `domaine?`, `muette?`, + `Pas` ; `Curseur` : `u`, `lecture`, `nom`, `valeurTexte`, `min`, `max`, `pas`, `grandPas?`, `surChange?` (absent : chariot calé, cadre tireté) |
| `Crans<T>` | `Pieces.tsx` | Bague à crans (groupe de boutons radio) | `titre`, `options` (`{ cle, label, aria? }[]`), `valeur`, `surChange`, `ton?: "jaune"`, `large?` |
| `Lecture` | `Pieces.tsx` | Plaque de lecture, dans un `<dl className="i-lectures">` | `nom`, `ton?` (`blanc` \| `jaune` \| `rouge`), `grand?`, `mono?`, `petit?`, `courant?`, `note?`, `children` |
| `EchelleGraphique` | `Pieces.tsx` | Échelle graphique dans l’angle de la feuille | `v` (`Vue`), `e` |
| `FondRegion` | `Cartes.tsx` | Eau, rivières, routes, traverse, toponymes de la région | `v`, `e`, `fin?` (routes secondaires), `noms?: 0 \| 2 \| 3` (rang maximal des noms), `eviter?` (boîtes déjà prises) |
| `FondPort` | `Cartes.tsx` | Port à grande échelle : eau, bâti, rues, hydronyme | `v`, `e` |
| `Station` | `Cartes.tsx` | Repère losange, nom, niveau | `v`, `e`, `id`, `valeur?`, `ancre?` (`debut` \| `fin`), `nom?`, `bas?` |
| `Lieux`, `etiquettesLieux`, `boitesStations` | `Cartes.tsx` | Toponymes placés sans chevauchement (glouton, quatre positions par nom) | `etiquettesLieux(v, e, rangMax, eviter?)` ; `boitesStations(v, e, { valeur?, nom?, ancres? })` ; `Lieux({ lieux, e, opacite? })` |
| `Exp1`, `Exp2`, `Exp3` | `Exp*.tsx` | Les trois expériences | `{ e }` (facteur de gravure) |
| `Coupe`, `Drapeau`, `Plan` | `Exp1.tsx` | Coupe du quai ; valeur portée par le fil ; plan et plaque du référentiel | internes |
| `Plaques`, `Teintes` | `Exp3.tsx` | Couches vectorielles mémorisées (seule l’opacité change) ; relief en teintes plates sur canevas | internes |
| `pasMetres`, `pasMinutes`, `pasArc`, `arcTexte`, `heureTexte`, `longueurRonde`, `couvrir`, `contenir`, `fenetre`, `pxParMetre`, `borne` | `outils.ts` | Graduations rondes, étiquettes, emprises au rapport de la table, échelle nominale (pixel de 1/96 po) | voir les commentaires ; `degMin` n’est pas utilisée |

## Interaction et accessibilité

| Élément | Clavier | Pointeur |
| --- | --- | --- |
| Bague (`nav`, « Expériences ») | Tab ; ← → : expérience précédente, suivante (le focus suit) ; Entrée, Espace | clic |
| Bague à crans (`role="radiogroup"`) | un seul cran dans l’ordre de tabulation ; ← ↑ / → ↓ ; Début, Fin | clic |
| Chariot (`role="slider"`, `aria-valuetext`) | ← ↓ : − pas ; → ↑ : + pas ; Maj : × 10 ; Pg préc., Pg suiv. : ± grand pas ; Début, Fin : bornes | tirer le chariot ou n’importe où sur la bande de la règle (curseur `grab`, capture du pointeur) ; le chariot prend le focus |
| Feuille | — (les deux chariots en sont l’équivalent) | cliquer ou tirer (curseur `crosshair`) : place l’aiguille, ou la sonde ; dans la coupe, règle le niveau |
| Lame du râtelier (`role="switch"`) | Entrée, Espace | clic |
| Réglette de densité (`input type="range"`, pas de 5 %) | flèches, Pg préc., Pg suiv., Début, Fin | tirer ; `touch-action: pan-y` laisse défiler la page |
| Boutons | Entrée, Espace | clic |

Pas des chariots : niveau 0,01 m (grand pas 0,5) ; heure 5 min (1 h) ; plan du quai 1 m (50 m),
plan régional 100 m (5 000 m) ; expérience 2 : 1, 5 ou 50 m (100, 500 ou 5 000 m) selon l’échelle ;
sonde 100 m (5 000 m). Seul le bouton principal de la souris agit ; prises et chariots ont
`touch-action: none`.

- **Focus.** Chariot : halo tireté blanc (2 px, 6/4) et cadre épaissi à 3 px. Crans, boutons,
  lames : contour tireté blanc de 2 px, décalé de 2 px. Réglette : contour tireté, sans décalage.
  Le contour par défaut du chariot (`outline: none`) est remplacé par ce halo.
- **Mouvement réduit.** Rien n’est animé, sauf le glissement de la lame (`transform` 0,12 s,
  linéaire), déclaré sous `@media (prefers-reduced-motion: no-preference)` seulement.
- **Lecteurs d’écran.** Le SVG est un groupe « Table à tracer et règles graduées » ; le dessin
  porte `role="img"` et une phrase (`etiquette`) qui dit ce que montre la feuille et où est
  l’aiguille. Les chariots annoncent nom, bornes et valeur en toutes lettres. Les lectures sont
  une liste de définitions (`dl`/`dt`/`dd`) ; l’état d’une lame est aussi écrit en texte masqué ;
  la loupe du relief est une image décrite. Le texte du SVG n’est pas sélectionnable
  (`user-select: none`).

## Contrat de contenu

Le design lit ces noms ; un autre contenu doit les fournir avec les mêmes formes (manifeste :
`template.json`, clé `contratDeContenu`).

**`src/contenu/content.ts`** (formes déclarées dans ce fichier) :

| Nom | Forme | Usage |
| --- | --- | --- |
| `NumExperience`, `EXPERIENCES` | `1 \| 2 \| 3` ; `Record<NumExperience, { titre, accroche, idee }>` | titres (`titre`) |
| `ETAPES`, `EtapeId` | `Etape[]` : `id`, `question`, `ajout`, `fragment`, `concept`, `composante`, `explication`, `lecture` | **huit** étapes, dans l’ordre `valeur`, `unite`, `grandeur`, `temps`, `lieu`, `coordonnees`, `scr`, `contexte` (le design s’appuie sur leurs rangs) |
| `VALEUR`, `MESURE` | `number` ; `{ valeurTexte, date, fuseau, station, cours, scr: Scr, … }` | valeur de départ, titres de la règle des heures, plaques |
| `MAREE`, `maree(h)` | `{ pleineMer, basseMer, heurePleineMer }` (m, h) ; `(h: number) => number` (m) | courbe et repères de la coupe ; le niveau suit l’heure |
| `COORD` | `EN` (`{ E, N }`, `moteur/geodesy.ts`) | paire de départ (exp. 2), position de la sonde (exp. 3) |
| `lectures(coord)`, `Lecture` | `Record<"A" \| "B" \| "C", Lecture>` : `position`, `x`, `y`, `ecart`, `direction`, `dE`, `dN`, `milieu`, `ou`… | A = UTM 19N NAD83, B = UTM 19N NAD27, C = MTM 7 NAD83 |
| `NOTIONS_SCR` | `{ referentiel, projection, echelle, lecon }` (chaînes) | notice de l’expérience 2 |
| `COUCHES`, `CoucheId` | `Couche[]` (`id`, `nom`, …) ; `"relief" \| "eau" \| "routes" \| "lieux" \| "stations"` | **cinq** couches, de bas en haut |
| `GENRE_LIEU`, `NOTIONS_COUCHES` | `Record<string, string>` ; `{ vectoriel, matriciel, superposition }` | lecture « lieux », notice de l’expérience 3 |
| `nb`, `dms`, `metres`, `distanceLisible` | fonctions de mise en forme | tout nombre affiché |

**`src/contenu/textes.ts`** (textes et réglages du scénario, commentés un à un) :

| Export | Contenu |
| --- | --- |
| `NOMS_CRANS` | noms sous les chiffres de la bague (`Valeur`, `Systèmes`, `Couches`) |
| `REVENIR_STATION` | libellé du bouton de retour (exp. 1 et 2) |
| `HYDRONYME_PORT` | nom, position (le long du chenal) et inclinaison de l’hydronyme du plan du port |
| `EXP1` | axes de la coupe (heures, niveaux), heure de la mesure et ses graphies, emprise des stations, ancrages des noms, cadrage et rappel du plan du quai, consignes, titres des règles, unité du niveau, hémisphères (longitude ouest, latitude nord), marques « si NAD83 / si NAD27 », milieux (fleuve, terre), mise en garde de l’étape 5, noms des plaques d’étape, étiquettes accessibles, notes et repères de la coupe (pleine mer, basse mer, demi-période, heure de la note, plaque de la station) |
| `EXP2` | échelles proposées (1:5 000, 1:25 000), centrage de la table, noms des graduations blanche et jaunes, station repérée et son ancrage, étiquette accessible, légendes, note « reprojeter », notions de la notice |
| `EXP3` | noms des lames, titres et natures des couches, système des règles, légende, note des stations, ancrages, étiquette accessible, notion de la notice |
| `Ancre` | `"debut" \| "fin"` |

**Moteur et données.** Le design lit aussi `moteur/geo.ts` (`REGION`, `PORT`, `region`, `port`,
`relief`, `stations`, `stationVQ`, `vue`, `Vue`, `Emprise`, `chemin`, `cheminEau`,
`cheminPolygones`, `cellule`, `grilleRelief`, `planEau`, `dansEauPort`, `lieuProche`,
`riviereProche`, `routeProche`, `stationProche`), `moteur/geodesy.ts` (`SCR`, `EN`, `depuisPlan`,
`versPlan`, `distance`, `exprimer`, `lireGeo`) et `moteur/hooks.ts` (`useTaille`, `useCouches`).
Ces modules lisent `contenu/donnees.ts` : `regionBrut` (`{ emprise, eau, rivieres, routes,
boises, lieux, traverse }`), `portBrut` (`{ emprise, eau, rues, batiments }`), `reliefBrut`
(`{ emprise, pas, nx, ny, altitudes, courbes }`), `stationsBrut` (`Station[]`), `LIEUX_REPERES`,
`ID_STATION_PRINCIPALE`, `ATTRIBUTION_DONNEES`, et `donnees/ntv2-extract.json` (grille NAD27 →
NAD83). Formes : `Station`, `Lieu`, `Route`, `Riviere`, `PlanEau`, `Trace` dans
`src/moteur/geo.ts` ; `EN`, `LonLat`, `Scr`, `ScrId` dans `src/moteur/geodesy.ts`. Toutes les
géométries sont dans le plan UTM 19N NAD83, en mètres, en tableaux plats `[x0, y0, x1, y1, …]`.

### Libellés propres au design

Ce vocabulaire appartient à l’instrument et reste dans `src/design/` : il vaut pour tout scénario.

- Bague et étapes : chiffres `I`, `II`, `III` ; « Expériences » ; « Étape n sur 7 · on monte : … » ;
  « Étape n : … » ; « Étape suivante » ; « Revenir à {valeur} ».
- Règles et chariots : « Règle nue », « Règle libre », « unité ? », « système ? », « Valeur »,
  « Heure ({fuseau}) · {date} », « Heure · {date} », « Heure de la mesure », « {n} h »,
  « Longitude de l’aiguille », « Latitude de l’aiguille », « Abscisse E », « Ordonnée N »,
  « Abscisse E de la sonde », « Ordonnée N de la sonde », « E {n} », « N {n} », « {n} mètres »,
  « {n} k » (kilomètres abrégés), « Table à tracer et règles graduées ».
- Plaque du référentiel : « {datum} · EPSG:{code} », « Ellipsoïde {nom} »,
  « Référentiel géodésique ? », « Position non garantie ».
- Colonne : « Notice · … », « Lectures et notice », « Lectures de la sonde et notice »,
  « Aiguille · latitude, longitude », « Aiguille ronde · … », « Aiguille carrée · … »,
  « Écart entre les deux aiguilles », « ΔE … m · ΔN … m · vers … », « L’aiguille ronde, lue sur
  la jaune », « Échelle de la table », « Graduation jaune », « Échelle 1 : n » (échelle régionale
  calculée).
- Phrases de position : « Dans l’eau. », « Dans l’eau ({nom}). », « Sur la terre ferme. »,
  « Hors de la carte, à … vers … », « vers l’… / vers le … », « Plan d’eau », « Terre ferme »,
  « cellule colonne i, rangée j », « … hab. », « · à … ».
- Râtelier et sonde : « Tirez un chariot ou l’aiguille ronde. », « Tirez la sonde ; poussez ou
  dosez les plaques. », « Râtelier des plaques, du fond (1) vers le dessus (5) », « Plaque n, … »,
  « montée », « retirée », « plaque retirée », « Densité de la plaque … », « n % », « — »,
  « Plaque 1 de près · altitudes (m) », « Matrice de 5 par 5 cellules autour de la sonde ;
  cellule centrale : … mètres. ».
- Formats d’étiquettes (`outils.ts`) : degrés, minutes et secondes d’arc, « 7 h 30 », « m », « km ».

## Réutiliser ce modèle

**a) Même scénario, autres données.** Remplacer `src/contenu/` et garder le reste.

1. Dans `outils/fabriquer-donnees.mjs`, modifier les emprises `REGION` et `PORT` (plan UTM 19N
   NAD83, en mètres), la liste `STATIONS` (identifiant, nom, longitude, latitude, niveau d’exemple,
   rive ; `port: true` pour la station mise en scène), les repères des rivières (`REPERES`) et les
   noms d’autoroutes (`NOMS`).
2. Installer les dépendances facultatives (`@mapbox/vector-tile`, `pbf`, `pngjs`, `mapshaper`,
   `d3-contour`, déjà dans `package.json`), puis lancer `npm run donnees`. L’outil télécharge une
   fois les tuiles vectorielles OpenStreetMap et les tuiles d’altitude Terrarium (cache dans
   `outils/.cache/`), puis réécrit `src/contenu/donnees/{region,port,relief,stations}.json`.
3. Dans `src/contenu/donnees.ts`, ajuster `LIEUX_REPERES` et `ID_STATION_PRINCIPALE`.
4. Dans `src/contenu/content.ts`, réécrire la mesure (`VALEUR`, `MESURE`, date, heure, fuseau),
   les étapes, la marée d’exemple (`maree`), les lectures (`LECTURES[].ou` ; les bornes du port
   dans `lectures()`), les couches.
5. Dans `src/contenu/textes.ts`, ajuster ce qui dépend du territoire : `EXP1.empriseStations`,
   les ancrages des noms, le cadrage du quai, `EXP1.heure` et `heureEcrite`, les hémisphères,
   les milieux, `HYDRONYME_PORT`, les échelles de `EXP2`, les noms de lieux des étiquettes.

Pour une région hors du fuseau UTM 19 (72° O à 66° O), hors de la portée de MTM 7 ou de
l’extrait de grille NTv2 (72° O à 70,4° O, 46,4° N à 47,3° N), il faut aussi adapter
`src/moteur/geodesy.ts` (plan de dessin, table `SCR`) et remplacer `donnees/ntv2-extract.json`,
que l’outil ne régénère pas.

**b) Monter le design dans une autre application React.** Copier `src/design/`, `src/moteur/`
et `src/contenu/` en gardant leurs positions relatives, ajouter `@fontsource/b612` et
`@fontsource/b612-mono` (React 19), puis :

```tsx
import Laboratoire from "./laboratoire/design/index";

<div style={{ position: "relative", height: "100vh", overflow: "hidden", containerType: "size", containerName: "scene" }}>
  <Laboratoire exp={exp} surExp={setExp} />
</div>
```

- Le conteneur doit avoir une hauteur définie, être positionné (`.d-instrument` est en
  `position: absolute; inset: 0`) et déclarer `container-type: size` et `container-name: scene` :
  les seuils 1240, 860 et 520 px s’y appliquent.
- Les polices sont importées par `design/index.tsx` ; l’application n’a rien à charger.
- Toutes les règles de style sont préfixées par `.d-instrument` ; les classes internes commencent
  par `i-`. Le design ne pose aucun écouteur global (clavier ou fenêtre) : `surExp` est le seul lien
  avec l’application, qui garde l’état de navigation.
- Côté compilation : `resolveJsonModule`, imports de JSON avec `with { type: "json" }` et
  `allowImportingTsExtensions` (voir `tsconfig.json`).

**c) Nouveau sujet.** À garder : les deux matières et leurs jetons, la règle « une couleur par
système, rouge pour l’index », B612 et B612 Mono avec leurs petites capitales gravées, le facteur
`--e`, la grille (table à gauche, colonne réglé / lectures / notice à droite) et les pièces
`Table`, `useLit`, `Crans`, `Lecture`, `EchelleGraphique`, les outils de graduation. `Table`
gradue toute grandeur linéaire (`de` / `vers`) : heure, profondeur, température, distance le
long d’un profil. À réécrire : `Exp1.tsx`, `Exp2.tsx`, `Exp3.tsx` (scénario, étapes, logique des
lectures), `Cartes.tsx` si les données n’ont plus la forme région / port / stations,
`content.ts` et `textes.ts`. À ne pas ajouter : voir « Règles de design ».

## Limites connues

- **Téléphone (390 × 844).** Une colonne, défilement interne (1 400 à 1 600 px de haut), table de
  460 px, sans débordement horizontal. Mais au plan du quai (exp. 1, étape 5), les étiquettes se
  chevauchent : nom de la station coupé, plaquette de latitude sur la marque « si NAD83 », plaque
  du référentiel en partie sous l’échelle graphique, titre de la règle de gauche sur les chiffres.
  Les chariots des règles ne font que 48 × 32 px (toute la bande de la règle reste une prise).
- Il faut une courte démonstration : sans elle, on ne devine pas qu’un chariot se tire.
  L’analogie mécanique montre le décalage entre systèmes sans en dire la cause (les ellipsoïdes).
- Restent écrits dans le design parce qu’ils font partie de sa géométrie ou de sa logique :
  l’échelle limnimétrique de 0 à 6 m (mire, chiffres, bornes du chariot, arête du quai à 6,2 m)
  et la journée de 0 à 24 h ; le rang des huit étapes ; l’association « graduation jaune NAD27 =
  lecture B, notion de référentiel ; MTM 7 = lecture C, notion de projection » ; les pas clavier
  par échelle ; les cinq couches du râtelier et leur dessin ; les classes de 50 m des teintes du
  relief. Changer ces choix demande de modifier `Exp1.tsx`, `Exp2.tsx` ou `Exp3.tsx`.
- Les largeurs de texte sont estimées d’après B612 (placement des toponymes, plaquettes) : avec
  une autre police, chevauchements possibles. Le placement des toponymes est glouton : un nom qui
  gêne est omis.
- En 1280 × 720, `--e` = 0,9 : les petites capitales descendent à 11,7 px. Au-delà de
  1920 × 1080, le texte ne grandit plus (`--e` plafonné à 1,3) et la colonne s’arrête à 540 px.
- Le plan de dessin est UTM 19N et l’extrait NTv2 ne couvre que la région de Québec (voir a).
- La courbe de marée est une onde semi-diurne simplifiée ; les niveaux d’eau sont des valeurs
  d’exemple.

## Licences

- Fond de carte (`region.json`, `port.json`) : © les contributeurs d’OpenStreetMap, sous licence
  ODbL (tuiles vectorielles, schéma Shortbread).
- Relief (`relief.json`) : tuiles Terrarium (Mapzen, AWS Open Data), d’après le MNE du Canada de
  RNCan et SRTM.
- Grille NAD27 → NAD83 (`ntv2-extract.json`) : extrait rééchantillonné à 0,1° de la grille NTv2
  nationale de Ressources naturelles Canada.
- Polices B612 et B612 Mono (Intactile DESIGN pour Airbus) : SIL Open Font License 1.1,
  distribuées par Fontsource.
- Niveaux d’eau, heure de la mesure et courbe de marée : valeurs d’exemple à des fins
  pédagogiques, non mesurées. Positions, distances et transformations : calculées.
