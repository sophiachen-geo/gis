# SIG déconstruit — écorché d’un logiciel

**Identifiant :** `tpl-sig-deconstruit` · **Classe racine :** `.d-anatomie` · **Entrée :** `src/design/index.tsx` · **Contenu à remplacer :** `src/contenu/`

« SIG déconstruit » montre l’interface d’un logiciel de SIG comme une planche d’anatomie : un écorché
dont chaque organe est numéroté et nommé — **1** liste des couches, **2** table d’attributs,
**3** canevas, **4** chaîne de rendu, **5** barre d’état — et reste au même endroit dans les trois
fichiers du projet (`mesure.geojson`, `systeme.prj`, `carte.qgz`). L’interface devient l’objet
d’étude : une entité existe à la fois dans sa source, dans sa ligne de table et dans son symbole sur
le canevas, un fil relie ces trois incarnations, et la chaîne de rendu donne les chiffres réels du
trajet entre une coordonnée stockée et un pixel. Quand il manque une clé ou un système de référence,
elle montre à quel étage la donnée s’arrête. La couleur ne décore rien : elle code la nature de
l’information (**D** descriptif, **T** temporel, **G** géométrie, **S** système de référence). Le
modèle est propre à la géomatique : ses quatre natures sont les composantes d’une donnée à référence
spatiale, ses étages (SCR de la couche, projection, canevas) sont ceux d’un moteur de rendu
cartographique, et ses opérations (assigner ou reprojeter, ordre d’affichage, vectoriel ou
matriciel) n’ont de sens que dans un SIG.

## Aperçu

![SIG déconstruit : les trois fichiers](apercu/apercu.jpg)

| Fichier | Bureau (1440 × 900) | Classe (1920 × 1080) |
| --- | --- | --- |
| I · `mesure.geojson` — Une valeur prend son sens | [1-bureau.jpg](apercu/1-bureau.jpg) | [1-classe.jpg](apercu/1-classe.jpg) |
| II · `systeme.prj` — Mêmes coordonnées, deux endroits | [2-bureau.jpg](apercu/2-bureau.jpg) | [2-classe.jpg](apercu/2-classe.jpg) |
| III · `carte.qgz` — Une carte, des couches | [3-bureau.jpg](apercu/3-bureau.jpg) | [3-classe.jpg](apercu/3-classe.jpg) |

## Démarrer

```sh
npm install
npm run dev        # serveur de développement Vite
npm run build      # vérification TypeScript (tsc --noEmit) puis construction dans dist/
npm run preview    # sert la construction
npm run typecheck  # TypeScript seul
npm run donnees    # régénère les données de la région (voir « Réutiliser ce modèle »)
```

L’expérience affichée se choisit dans l’adresse : `#1` (la valeur), `#2` (les systèmes), `#3` (les
couches). Les trois fichiers de l’en-tête changent aussi d’expérience ; la coquille (`src/main.tsx`)
écrit alors le nouveau numéro dans l’adresse.

## Structure des fichiers

```
05-sig-deconstruit/
  README.md, template.json (manifeste), jetons.json (relevé de la feuille de style)
  apercu/                planche et six écrans
  outils/fabriquer-donnees.mjs   régénère src/contenu/donnees/*.json
  index.html, package.json, vite.config.ts, tsconfig.json
  src/
    design/              le design (ne contient aucun texte du scénario)
    moteur/              la logique, sans style
    contenu/             le contenu d’exemple — la partie à remplacer
    main.tsx, scene.css  la coquille
```

**Design — `src/design/`**

| Fichier | Rôle |
| --- | --- |
| `index.tsx` | Composant racine `Anatomie` (export par défaut) : importe les polices et la feuille de style, monte l’en-tête (nom, trois fichiers, légende D/T/G/S), l’expérience courante et le calque du fil. |
| `commun.tsx` | Pièces communes aux trois fichiers : `Marque`, `Partie`, `Enonce`, `Chaine` et ses `Etage`, `etagesEcran`, `BarreEtat` et le magasin `curseur`, `BarreEchelle`, `Hachure`, `Carre`, `usePolice`, `useIdSvg`, `NOM_NATURE`. |
| `fil.tsx` | Le fil : contexte `FilProvider`, crochet `useFil` (lier un élément à une clé, épingler une clé) et calque SVG `Fil` qui trace le lien d’une colonne à l’autre et jusqu’à la chaîne de rendu. |
| `Exp1.tsx` | I · `mesure.geojson` : la source cochée clé par clé, la table qui en résulte, le canevas (`Rendu1`, `Etiquette`) et la chaîne qui dit où la donnée s’arrête. |
| `Exp2.tsx` | II · `systeme.prj` : une paire de coordonnées, son `.prj` en WKT abrégé, les opérations assigner / reprojeter, le journal des états, le canevas (`Rendu2`, `Quadrillage`). |
| `Exp3.tsx` | III · `carte.qgz` : cinq couches (ordre, visibilité, radiographie), table d’attributs ou extrait de matrice (`TableAttributs`, `Matrice`), canevas (`Rendu3`, `Couches`) et sonde d’identification (`Sonde`). |
| `anatomie.css` | Toute la feuille de style, préfixée par `.d-anatomie` : jetons, parties, chaîne, barre, tables, cartes au trait, fil, requêtes de conteneur. |

**Moteur — `src/moteur/`** : `geodesy.ts` (ellipsoïdes, Mercator transverse, définitions des SCR,
NAD27 ↔ NAD83 par grille NTv2, distances), `geo.ts` (fond de carte, emprises, `vue()` plan → écran,
requêtes spatiales), `hooks.ts` (`useTaille`, `useCouches`, `pasClavier`…), `design.ts` (le type
`DesignProps`).

**Contenu — `src/contenu/`** : `content.ts` (étapes, mesure, lectures, couches, notions, formats
français), `textes.ts` (tout ce que le design affiche du scénario d’exemple : clés, systèmes, noms
de fichiers, libellés, positions placées à la main), `donnees.ts` et `donnees/*.json` (région de
Québec, port, relief, stations, extrait de grille NTv2).

**Coquille** : `src/main.tsx` monte le design dans `<main class="scene">` et lit `#1/#2/#3` ;
`src/scene.css` fournit le conteneur de requêtes `scene`.

## Typographie

Deux familles d’IBM, chargées par `@fontsource` dans `src/design/index.tsx`.

| Famille | Graisses chargées | Rôle |
| --- | --- | --- |
| **IBM Plex Mono** | 400, 400 italique, 500, 600 | La voix du logiciel : tout ce qu’un SIG affiche. Corps de base, titres de partie, source GeoJSON et WKT, tables, chaîne de rendu, barre d’état, boutons, étiquettes du canevas. 400 pour le texte, 500 pour les valeurs (`.an-v`, nom de couche, étiquettes `.an-txt`, ligne suivie), 600 pour la structure (numéros `1`–`5`, titres, lettres D/T/G/S, fichier courant, valeurs de la barre). Italique : types de champ, indication d’une clé absente, couche masquée, nom de l’eau sur la carte. |
| **IBM Plex Sans** | 400, 400 italique, 600 | La voix humaine, réservée aux rares phrases : nom de l’application (600), titre de l’expérience (600), énoncé (400 ; 600 en corps « géant »), notes (400, titre 600, « où ça tombe » en italique), message du canevas vide. |

Repli : `ui-monospace, "SFMono-Regular", Menlo, monospace` et `system-ui, sans-serif`.
Réglages globaux : `font-variant-ligatures: none`, `font-feature-settings: "zero" 0` (zéro sans
barre), `-webkit-font-smoothing: antialiased`, `font-variant-numeric: tabular-nums` dans les tables,
la barre d’état, les numéros de partie et d’étage. L’élément `i` est remis en romain : il ne sert
qu’aux numéros I, II, III.

**Échelle.** Quatre jetons, en `cqw` du conteneur `scene`, bornés par `clamp()`. Deux varient selon
l’expérience (`.d-anatomie[data-exp="1|2|3"]`) : les fichiers I et II portent peu de texte, leur
corps grandit pour tenir en projection.

| Jeton | I | II | III | À 1440 px (I / II / III) | À 1920 px (I / II / III) | Usage |
| --- | --- | --- | --- | --- | --- | --- |
| `--an-fs` | `clamp(13px, 0.972cqw, 19px)` | idem | idem | 14,0 | 18,7 | Corps de base (interligne 1,6), titres de partie. |
| `--an-fs-p` | `clamp(13px, 1.1cqw, 21px)` | `clamp(13px, 0.95cqw, 18px)` | `clamp(13px, 0.905cqw, 17px)` | 15,8 / 13,7 / 13,0 | 21 / 18 / 17 | Petit corps : tables (II, III), boutons, lettres-marques, WKT, lignes de couche, légendes et étiquettes du canevas, sonde. |
| `--an-fs-l` | `clamp(17px, 1.55cqw, 30px)` | `clamp(17px, 1.42cqw, 27px)` | `clamp(17px, 1.3cqw, 25px)` | 22,3 / 20,4 / 18,7 | 29,8 / 27 / 25 | Lecture (Plex Sans) : nom de l’application, notes, message du canevas vide ; base de l’énoncé. |
| `--an-fs-c` | `clamp(13px, 0.9cqw, 17.5px)` | idem | idem | 13,0 | 17,3 | Chaîne de rendu et barre d’état (même corps dans les trois fichiers), en-tête (rangs, rôles, légende), table d’attributs du fichier I. |

Tailles dérivées de `--an-fs-l` : titre de l’expérience × 1,08 (Sans 600, interligne 1,2) ; énoncé
× 1,16 (Sans 400, 1,3), × 1,7 en corps « grand » (lecture de moins de 40 caractères, fichier I) et
× 2,6 en corps « géant » (la valeur seule : Sans 600, chiffres tabulaires) ; titre de note × 1,18 ;
note secondaire × 0,88 ; signe ∅ du canevas vide × 2,6. Interlignes : source 1,48, WKT 1,36,
tables 1,42, notes 1,42, chaîne 1,38, barre 1,32.

Règles :

- Mono pour l’interface et les données, Sans pour les phrases. Pas de troisième famille, pas de Sans
  dans une table, une source ou la chaîne.
- Aucune taille hors des quatre jetons et de leurs multiples ; rien sous 13 px.
- 600 marque la structure ou ce qui vient de changer (cellules `data-change` du journal) ; 500
  marque une valeur.
- Nombres : virgule décimale et espace fine insécable entre les milliers dans les phrases et les
  étiquettes (`nb()` de `content.ts`) ; point décimal dans les données brutes (source JSON, tables) ;
  espace insécable entre un nombre et son unité.

## Palette

Fond blanc, encre noire, filets fins. Quatre couleurs **sémantiques**, toujours doublées de leur lettre :

| Jeton | Valeur | Lettre | Nature de l’information | Contraste sur blanc |
| --- | --- | --- | --- | --- |
| `--an-d` | `#8a5a00` | D | descriptif : valeur, unité, grandeur, nom, genre, altitude d’une cellule | 5,93 : 1 |
| `--an-t` | `#15703d` | T | temporel : date, heure | 6,15 : 1 |
| `--an-g` | `#1a4fd0` | G | géométrie : coordonnées, symbole, sommet, pixel | 6,83 : 1 |
| `--an-s` | `#b0116b` | S | système de référence : `crs`, `.prj`, EPSG, ellipsoïde | 6,69 : 1 |

Une couleur de nature ne peut apparaître qu’à ces endroits :

1. la **lettre-marque** (`Marque` : carré plein, lettre blanche ; contour seul quand la clé est absente) ;
2. les **valeurs de l’entité désignée** : valeurs de la source (`.an-v`), chiffres en gras de la chaîne
   (`b[data-n]`), ligne suivie d’une table, coordonnées de la barre d’état, SCR d’une couche, `.prj` ;
3. le **fil** et ses surbrillances : teinte à 13 % (`color-mix`), 11 % pour une ligne d’attributs,
   7 % pour le bloc WKT ; le trait du fil prend la couleur de la clé active ;
4. le **canevas**, pour l’entité désignée seulement : symbole en G, son étiquette en D, sommets et
   croix de la radiographie en G, cellule centrale de la matrice en D.

Neutres :

| Jeton ou valeur | Usage | Contraste sur blanc |
| --- | --- | --- |
| `--an-encre` `#111` | texte, filets majeurs de 1 px, boutons, symboles, carte au trait | 18,9 : 1 |
| `--an-gris` `#666` | texte secondaire : sous-titres, notes d’étage, types, unités, états en attente | 5,74 : 1 |
| `--an-pale` `#c8c8c8` | filets internes (lignes, cellules, étages) — jamais du texte | 1,67 : 1 |
| `#fff` | fond, cases, boutons, halo des étiquettes | — |
| `#333` | note secondaire (`.an-notes__suite`) | 12,6 : 1 |
| `#444` | route principale (fichier III) | 9,7 : 1 |
| `#8a8a8a` | hachure de l’eau, signe ∅ (décoratif, masqué aux lecteurs d’écran) | 3,45 : 1 |
| `#8f8f8f`, `#b9b9b9`, `#d4d4d4` | bâti, rues, quadrillage (traits seulement) | — |
| `#f3f3f3` | survol d’une ligne de table d’attributs | — |
| `#ffffffd9` | halo des valeurs de la radiographie du relief | — |
| gris de 252 à 160 | image du MNT, calculée (`imageRelief`, racine de l’altitude ÷ 760 m) | — |

Contraste : les quatre couleurs dépassent 5,9 : 1 sur blanc (WCAG AA en texte courant), lettre
blanche comprise. Sur une teinte à 13 %, l’encre reste au-dessus de 15 : 1, la couleur de nature
au-dessus de 4,9 : 1 et le gris au-dessus de 4,5 : 1. La couleur n’est jamais seule à porter
l’information : la lettre D/T/G/S la double partout (avec son nom en texte masqué), ce qui tient
pour les daltoniens et en impression noir et blanc. Les états ne passent pas par la couleur mais
par des signes en noir : ✓ passe, ✗ bloqué, … en attente, ! alerte, ≠ changé, = inchangé.

## Espacement et unités

Tout se rapporte au conteneur `scene` : `cqw` pour le corps et la marge, `em` pour l’espacement
interne (il suit le corps), `px` seulement pour les traits et les symboles SVG.

| Jeton ou règle | Valeur | Rôle |
| --- | --- | --- |
| `--an-pad` | `clamp(12px, 1.1cqw, 22px)` — 15,8 px à 1440, 21,1 px à 1920 | Marge latérale de chaque partie, de l’en-tête, de l’énoncé, de la chaîne et de la barre. |
| espace vertical d’une colonne | `--an-pad × 0,7` (fichier I : × 0,55) ; marges `× 0,7` en haut, `× 0,8` en bas | Entre les blocs d’une partie. |
| `--an-c1`, `--an-c2` | I : 32 % / 41,5 % · II : 34 % / 34 % · III : 25 % / 34 % (défaut 34 % / 34 %) | Largeur des parties 1 et 2 ; le canevas prend le reste (`minmax(0, 1fr)` : 26,5 %, 32 %, 41 %). L’énoncé reprend `--an-c1` : son titre s’aligne sur la partie 1. |
| tête de la chaîne, titre de la barre | `minmax(9.5em, 11.5%)` et `max(9.5em, 11.5%)` | Même largeur : les cinq étages et les éléments de la barre partent du même filet. |
| ligne de source | grille `1.75em 1.75em 1fr` (case, marque, code) | Les clés s’alignent quelle que soit leur nature. |
| lettre-marque | carré de `1.28em` | — |
| coordonnées de la barre | `min-width: 20.5em` | La barre ne bouge pas quand le curseur se déplace. |
| fil | décalage `max(8, min(15, 0,8 % de la largeur))` px ; trait 1,7 px sur halo blanc de 5,5 px ; bouts carrés de 6 px | — |
| symboles | carrés de 6 à 15 px ; étiquettes SVG placées en multiples du corps mesuré (`usePolice`) | — |

Filets : 1 px d’encre entre les grandes parties, 1 px de `--an-pale` à l’intérieur. Aucun arrondi,
aucune ombre portée : `box-shadow` ne sert qu’à tracer un filet (soulignement de 4 px du fichier
courant, 3 px au-dessus d’un étage bloqué, 4 px à gauche de l’état courant du journal, 2 px autour
de la cellule centrale de la matrice).

## Mise en page

```
┌───────────────────┬──────────────────────────────────────────────────┬───────────────────┐
│ SIG déconstruit   │ projet  I mesure.geojson  II systeme.prj  III …  │  D  T  G  S       │  en-tête
├───────────────────┼──────────────────────────────────────────────────┴───────────────────┤
│ titre             │ nom = énoncé                                                         │  énoncé
├───────────────────┼─────────────────────────┬────────────────────────────────────────────┤
│ 1 liste des       │ 2 table d’attributs     │ 3 canevas                                  │
│   couches         │                         │                                            │
│   (--an-c1)       │   (--an-c2)             │   (reste)                                  │
├───────────────────┼───────────┬─────────────┼─────────────┬─────────────┬────────────────┤
│ 4 chaîne de rendu │ 4.1       │→ 4.2 SCR de │→ 4.3        │→ 4.4        │→ 4.5 pixel     │
│   de la donnée au │ données   │  la couche  │  projection │  canevas    │                │
│   pixel, pour …   │           │             │             │             │                │
├───────────────────┼───────────┴─┬─────────┬─┴─────────────┴─────────────┴────────────────┤
│ 5 barre d’état    │ coordonnées │ échelle │ S SCR du projet │                    message │
└───────────────────┴─────────────┴─────────┴─────────────────┴────────────────────────────┘
```

La racine occupe tout le conteneur (`position: absolute; inset: 0`) : une grille `auto / 1fr`
(en-tête, corps), puis le corps en `auto / minmax(0, 1fr) / auto / auto` (énoncé, parties 1 à 3,
chaîne, barre). Au-dessus de 1180 px, la page ne défile jamais : seules les parties défilent à
l’intérieur, et le fil peut relier ce qui est visible.

Requêtes de conteneur (`@container scene`) :

| Largeur du conteneur | Ce qui change |
| --- | --- |
| > 1180 px | Anatomie complète : trois parties côte à côte, cinq étages en ligne, fil tracé. |
| ≤ 1180 px | La racine défile verticalement. **Le fil disparaît** (CSS, et `Fil` ne calcule plus rien sous 1180 px). L’en-tête passe à la ligne, la légende prend sa propre rangée. Deux colonnes : liste des couches en haut à gauche, table dessous, canevas à droite sur les deux rangées (hauteur `min(70cqh, 90cqw)`, carte régionale en 3 : 2). Table pleine limitée à `60cqh`. Tête de la chaîne au-dessus des étages, valeurs d’étage à la ligne ; barre d’état sur plusieurs rangées, message pleine largeur aligné à gauche. |
| ≤ 760 px | Une seule colonne. Nom de l’application sur sa propre rangée ; navigation pleine largeur, défilement horizontal, sans l’étiquette « projet » ni les rôles. Énoncé empilé. Étages empilés, reliés par ↓. Un élément de barre par ligne. |

## Règles de design

À faire :

- **Chaque partie a son numéro, son nom et sa place**, identiques dans les trois fichiers. Le nom est
  celui du logiciel (« table d’attributs », pas « vos données »).
- **La couleur dit la nature de l’information, et rien d’autre.** Une valeur est D, T, G ou S ; un
  état (erreur, succès, sélection) passe par un signe et par le noir.
- **Tout chiffre affiché est calculé** : géodésie (`moteur/geodesy.ts`), vue du canevas (`vue()`),
  données. La chaîne de rendu montre, étage par étage, les valeurs réelles de l’entité suivie ; le
  canevas et la barre d’état lui disent quelle vue ils affichent.
- **Le fil relie tout ce qui représente la même chose** (ligne de source, colonne ou ligne de table,
  symbole, étage, élément de la barre). Une clé est toujours épinglée — au départ (`valeur`, `op-0`,
  la station Vieux-Québec) et après chaque action — pour que le lien se lise sans rien toucher.
- **Quand rien ne se dessine, le dire** : l’étage qui bloque (✗, filet de 3 px), les suivants en
  attente (…, gris), la raison dans la barre d’état et sur le canevas vide.
- **Dessin au trait** : encre sur blanc, eau hachurée, symboles carrés, échelle graphique juste
  (`BarreEchelle`), quadrillage gradué en mètres du SCR du projet.
- **Même corps pour la chaîne et la barre** (`--an-fs-c`) dans les trois fichiers.

À ne pas faire (et à ne pas ajouter) :

- une sixième partie, un panneau flottant, une infobulle riche, une modale, une icône décorative ;
- une cinquième couleur, un dégradé, un fond coloré de partie, une ombre, un arrondi ;
- une animation ou une transition : chaque changement est instantané ;
- une carte en couleur (aplats, choroplèthe, fond satellite) : le canevas reste un dessin au trait,
  le relief est le seul raster et il est gris ;
- un nombre écrit à la main dans le design, ou une valeur « d’ambiance » ;
- du Plex Sans dans l’interface du logiciel, ou une troisième famille ;
- une couleur sans sa lettre.

## Composants réutilisables

Le calque du fil, la chaîne de rendu et la barre d’état se réutilisent tels quels ; les trois
expériences assemblent ces pièces.

| Composant | Rôle | Propriétés |
| --- | --- | --- |
| `Anatomie` (`index.tsx`, défaut) | Racine : en-tête, expérience, fil. | `exp: 1 \| 2 \| 3`, `surExp(n)` (`DesignProps`). |
| `FilProvider` (`fil.tsx`) | Contexte du fil : clé survolée, clé épinglée. | `children`. |
| `useFil()` | Renvoie `{ actif, lier, lierPrefixe, epingler, survoler }`. `lier(cle, { ancre?, nature?, xy?, sortie? })` donne les attributs `data-fil*` et les gestionnaires survol/focus à étaler sur un élément. `lierPrefixe(prefixe, nature?)` lie un élément à toute une famille de clés (la ligne d’une couche pour toutes ses entités). | `ancre` : `"ligne"` (sort à droite), `"colonne"` (sort en bas), `"centre"` ; `xy` : point dans le SVG du canevas ; `sortie` : `"bas"` ou `"droite"`. |
| `Fil` | Calque SVG (`aria-hidden`) : trace le lien entre les éléments de la clé active, dans l’ordre des colonnes (`data-col`), puis vers les étages (`data-fil-etage` : `gauche`, `droite`, `bas`). Recalcule au redimensionnement, à chaque mutation (sauf `.an-vivant`), au défilement et au chargement des polices ; ignore ce qui sort d’un `.an-defile`. | `racine` (réf. de `.d-anatomie`), `corps` (réf. du sous-arbre observé). |
| `Marque` (`commun.tsx`) | Lettre D/T/G/S, nom en texte masqué. | `n: Nature`. |
| `Partie` | Partie 1, 2 ou 3 : `section.an-col[data-col]`, titre numéroté, sous-titre. | `i: 0 \| 1 \| 2`, `titre`, `sous?`, `children`. |
| `Enonce` | Titre de l’expérience et `nom = valeur` (région vivante). | `titre`, `nom`, `corps?: "geant" \| "grand"`, `children`. |
| `Chaine` | Partie 4 : cinq étages numérotés 4.1 à 4.5, flèche entre deux étages, ✓ ✗ …, effet ≠ / =. | `entite` (ReactNode), `etages: Etage[]`, `legende?`. `Etage` : `{ nom, etat: "passe" \| "bloque" \| "attente", lignes, note?, cle?, nature?, vers?, effet?: "change" \| "egal", dit }`. |
| `etagesEcran(v, p, o)` | Fabrique les étages 4.4 (canevas : taille du pixel, coin E₀ N₀) et 4.5 (pixel x, y), ou leur état d’attente. | `v: Vue \| null`, `p: {E, N} \| null`, `o: { bloque?, symbole?, alt?, cle? }`. |
| `BarreEtat` | Partie 5 : coordonnées (curseur ou entité désignée), échelle arrondie, SCR du projet, message. | `v`, `repli` (position affichée sans curseur), `niveau?: "info" \| "ok" \| "alerte"`, `children` (le message). |
| `curseur.poser(p)` | Petit magasin de la position du curseur : seule la case des coordonnées se redessine. | `{ E, N } \| null`. |
| `echelleRonde(d)` | Dénominateur arrondi comme dans un SIG (deux chiffres significatifs). | `d: number`. |
| `BarreEchelle` | Échelle graphique : la plus grande longueur ronde qui tient dans 28 % de la largeur. | `v`, `x`, `y`. |
| `Hachure` | Motif SVG de l’eau (traits à −35°). | `id`, `pas = 6`. |
| `Carre` | Symbole ponctuel carré centré. | `x`, `y`, `c` + attributs SVG. |
| `usePolice(ref, dep)` | Corps réel (px) d’un élément, pour placer les étiquettes SVG. | — |
| `useIdSvg(prefixe)` | Identifiant sûr pour `url(#…)`. | — |
| `NOM_NATURE` | Nom des quatre natures (légende, texte masqué). | — |

Pièces internes aux expériences : `Rendu1` et `Etiquette` (I) ; `Rendu2`, `Quadrillage` et `wkt()`
(II) ; `TableAttributs`, `Matrice`, `Sonde`, `Rendu3`, `Couches`, `suivre()` (l’entité que la
chaîne suit) et `sommets()` (marques de radiographie) (III).

## Interaction et accessibilité

| Où | Geste ou touche | Effet |
| --- | --- | --- |
| Partout | Tab, Maj + Tab | Parcourt fichiers, cases, lignes, cellules, étages de la chaîne, échelle et SCR de la barre. |
| Partout | Survol ou focus d’un élément lié | Active sa clé : surbrillance dans sa couleur, fil, et la chaîne suit l’entité désignée. Sans survol, la clé épinglée reste tracée. |
| En-tête | Entrée ou Espace sur un fichier | Change d’expérience (`surExp`) ; `aria-current="page"` sur le fichier courant. |
| I · source | Espace sur une case | Ajoute ou retire une clé (`valeur` est toujours présente ; « voisines » exige `geometry` et `crs`, et part avec elles). La note de la partie 2 explique la clé regardée. |
| I | « pas à pas : + "clé" », « tout retirer » | Ajoute la clé suivante dans l’ordre des étapes ; revient à la valeur seule. |
| II | « assigner un SCR » (trois boutons) | Mêmes chiffres, autre système : le point se déplace (4.1 =, 4.2 ≠, 4.3 ≠). Le bouton du système courant est plein et inactif. |
| II | « reprojeter vers » (trois boutons) | Chiffres recalculés, même endroit (4.1 ≠, 4.3 =). « réinitialiser » revient à l’état initial. |
| II · journal | Tab sur une ligne | La chaîne suit cet état. Neuf états au plus : l’état initial reste, les plus anciens sortent. |
| III · liste | Case, nom de couche, ↑ ↓, « radiographie » | Afficher ou masquer ; ouvrir la table (`aria-pressed`) ; monter ou descendre d’un cran dans l’ordre d’affichage (le haut de la liste est dessiné au-dessus) ; montrer la structure (grille agrégée du relief, sommets, croix et coordonnées des points). |
| III · table | ↑ ↓ Début Fin | Ligne précédente, suivante, première, dernière (une seule ligne dans l’ordre de tabulation) ; le focus ou le clic épingle l’entité. |
| III · canevas | Flèches ; Maj + flèches ; pointeur | Déplace la sonde d’une cellule (300 m), de dix cellules ; la sonde suit le pointeur. Un clic sur une entité ouvre sa couche et l’épingle. |
| III · matrice | Flèches | Déplace la sonde (même effet). |

- **Mouvement réduit** : le design n’a ni animation ni transition ; tout changement est instantané,
  `prefers-reduced-motion` est donc respecté d’office. Pour ajouter du mouvement, passer par
  `useMouvementReduit` ou `useAnime` de `moteur/hooks.ts`.
- **Focus** : `:focus-visible { outline: 2px solid var(--an-encre); outline-offset: 2px }`, ramené à
  l’intérieur (−2 à −4 px) dans les tables, la chaîne, la barre et l’en-tête, et à +3 px autour du
  canevas. Les boutons passent en vidéo inverse au survol comme au focus.
- **Lecteurs d’écran** : énoncé, notes du fichier I et entité de la chaîne en `aria-live="polite"` ;
  message de la barre en `role="status"` ; chaque étage porte un `aria-label` complet (« Étage 2,
  SCR de la couche : bloqué ici. … ») ; cartes I et II en `role="img"` avec une description ; canevas
  et matrice du fichier III en `role="application"`, décrits par la liste de la sonde (`#an-sonde`) ;
  différences du WKT doublées d’un texte masqué (« à l’origine : … ») ; le fil est `aria-hidden` :
  ce qu’il montre est aussi écrit (notes « ← clé … de la source », sous-titres, chaîne).
- **Tactile** : `touch-action: none` sur le canevas du fichier III ; toucher une entité l’active.

## Contrat de contenu

Ce que `src/design/` importe (relevé dans `template.json`, clé `contratDeContenu`). Pour un autre
contenu, ces noms doivent exister avec la même forme.

**`contenu/content.ts`** (types dans ce fichier) :

| Nom | Forme | Sert à |
| --- | --- | --- |
| `NumExperience`, `EXPERIENCES` | `1 \| 2 \| 3` ; `Record<NumExperience, { titre, accroche, idee }>` | Titre de l’énoncé, infobulle des fichiers. |
| `EtapeId`, `Etape`, `ETAPES` | huit étapes, dans l’ordre `valeur, unite, grandeur, temps, lieu, coordonnees, scr, contexte` ; `{ question, ajout, concept, explication, lecture, … }` | Fichier I : note, étiquettes des cases, énoncé quand les clés suivent l’ordre. |
| `MESURE` | `{ valeurTexte, dateISO, date, heure, station, lat, lon, … }` | Fichier I : source, étiquette, lecture libre. |
| `capacites(cles)` | `{ cartographiable, ambigue, complete, … }` | Fichier I : ce que le SIG peut faire de l’entité. |
| `AMBIGUITE_GEO` | `{ nad83, nad27: { x, y, lon, lat }, ecart, dE, dN, direction }` | Fichier I : coordonnées sans SCR. |
| `COORD`, `lectures()` | `EN` ; `Record<"A" \| "B" \| "C", Lecture>` (`scr`, `ou`) | Fichier II : la paire de départ et la phrase « où ça tombe ». |
| `NOTIONS_SCR` | `{ referentiel, projection, lecon, sig, echelle }` | Fichier II : notes. |
| `CoucheId`, `COUCHE` | `"relief" \| "eau" \| "routes" \| "lieux" \| "stations"` ; `Record<CoucheId, Couche>` (`nom`, `modele`, `geometrie`, `description`, `nb`) | Fichier III. `COUCHES` (ordre de dessin initial, du bas vers le haut) est lu par `useCouches`. |
| `NOTIONS_COUCHES` | `{ vectoriel, matriciel, superposition }` | Fichier III : notes. |
| `ligneStation(s)` | `{ station, niveau_m, date_heure, rive }` | Fichier III : table des stations. |
| `nb`, `degres`, `dms`, `distanceLisible` | formats français | Partout. |

**`contenu/textes.ts`** — tous les textes et valeurs du scénario que le design affiche (chaque
export est commenté dans le fichier) :

| Groupe | Exports |
| --- | --- |
| Commun | `PROJET` (`epsg`, `nom`, `meridien`, `zone`), `SCR_MESURE`, `NOM_FICHIER`, `FICHIERS`, `NOM_ENONCE`, `TYPE_ENTITE`, `ETIQUETTES_STATIONS` (`auDessus`, `aGauche`), type `NatureInfo` |
| Fichier I | `CLES_I` (clé de l’enregistrement par étape), `CHAMPS_I`, `ENTITE_I` (valeurs de source, de table et d’étiquette), `VOISINAGE_I`, `lectureLibreI(cles)`, `AMBIGU_I`, `DIT_SCR_I`, `VIDE_LIEU_I`, `ARIA_CARTE_I`, `CADRAGES_I` |
| Fichier II | type `Projete`, `CIBLES_II`, `COURT_II`, `ORIGINE_II`, `AUTRE_PROJECTION_II`, `WKT_DATUM`, `WKT_PROJECTION_II`, `TEXTES_II` (phrases qui nomment la station, le fleuve, le port), `CADRAGES_II` |
| Fichier III | `COURT_III`, `SCR_COUCHE_III`, `GENRE_III`, `typeEau()`, `TYPE_RIVIERE_III`, `CHAMPS_III`, `ETIQUETTE_III`, `VALEUR_RASTER_III`, `ALTITUDE_MAX_III`, `RX_RELIEF_III`, `INITIAL_III` (couche ouverte, entité épinglée, position de la sonde), `ARIA_CARTE_III` |

`textes.ts` et `content.ts` doivent concorder : les clés de `CLES_I` sont celles de la source, les
champs de `CHAMPS_III` ceux de `COUCHES[].champs` et de `ligneStation`, `SCR_MESURE` le système de
`MESURE`.

**`moteur/`** : `geo.ts` — `REGION`, `PORT` (`Emprise`), `region` (`PlanEau[]`, `Riviere[]`,
`Route[]`, `Lieu[]`), `port`, `relief` (`pas`, `nx`, `ny`, `altitudes`), `stations` (`Station[]`),
`stationVQ`, `vue()` (`Vue`), `cadre()`, `chemin()`, `cheminPolygones()`, `dansEauPort()`,
`graduations()`, `grilleRelief()`, `cellule()`, `planEau()`, `lieuProche()`, `routeProche()`,
`stationProche()`, type `Trace` ; `geodesy.ts` — `SCR` (`Scr`), `ScrId`, `EN`, `GRS80`, `distance`,
`exprimer`, `lire`, `lireGeo`, `versPlan` ; `hooks.ts` — `useTaille`, `useCouches` (`EtatCouche`),
`pasClavier` ; `design.ts` — `DesignProps`. Le moteur lit lui-même `contenu/donnees.ts`
(`regionBrut`, `portBrut`, `reliefBrut`, `stationsBrut`, `LIEUX_REPERES`, `ID_STATION_PRINCIPALE`,
`ATTRIBUTION_DONNEES`) et `contenu/donnees/ntv2-extract.json`.

### Libellés propres au design

Restent dans `src/design/` les mots de l’anatomie d’un SIG et les messages qui valent pour
n’importe quelles données :

- **Anatomie** : « SIG déconstruit », « projet », « liste des couches », « table d’attributs »,
  « canevas », « chaîne de rendu », « barre d’état », numéros 1 à 5 ; sous-titres « une couche, et sa
  source », « ce que le SIG peut dessiner », « le haut au-dessus », « dessiné de bas en haut ».
- **Légende** : D descriptif, T temporel, G géométrie, S système de référence (`NOM_NATURE`).
- **Chaîne** : « de la donnée au pixel, pour », étages « données », « SCR de la couche »,
  « projection », « canevas », « pixel » ; « passe », « bloqué ici », « en attente » ; « changé /
  inchangé par la dernière opération » ; « 1 px = … m », « coin E₀ / N₀ », « x = (E − E₀) ÷ … »,
  « symbole : un carré », « longitude, latitude (°) », « abscisse, ordonnée (m) », « ← géométrie de
  l’entité : un point, un sommet », « reprojetée à la volée vers EPSG:… », « déjà dans le SCR du
  projet : rien à calculer », « E = origine + (colonne + ½) × pas », « une nuance de gris sur … px ».
- **Barre** : « coordonnées · curseur / · entité désignée », « échelle 1 : … », « SCR du projet ».
- **I** : « pas à pas », « complet », « tout retirer », « clé « … » présente / absente » ; verdicts
  (« entité valide : une donnée à référence spatiale », « entité dessinée, description incomplète
  (manque : …) », « géométrie sans SCR : la chaîne s’arrête à l’étage 4.2 », « nombre isolé : ni
  table utile, ni géométrie », « entité sans géométrie : la table l’affiche, le canevas non ») ;
  canevas vide générique ; « 0 entité dessinée », « 2 positions possibles », « laquelle dessiner ? »,
  « SCR ? » ; structure GeoJSON (`"type"`, `"Point"`, `"coordinates"`) et type `POINT`.
- **II** : « assigner un SCR · agit sur 4.2 · chiffres inchangés », « reprojeter vers · recalcule 4.1
  pour conserver 4.3 », « réinitialiser » ; journal (« n° », « opération », « écart », `initial`,
  `assigner`, `reprojeter`) ; « Les chiffres changent, l’endroit reste. », « Les chiffres restent,
  l’endroit change. », « Assigner ou reprojeter ? » ; verdicts initial et assigner ; mots-clés WKT
  (`PROJCS`, `GEOGCS`, `DATUM`, `SPHEROID`, `PROJECTION["Transverse_Mercator"]`, `PARAMETER`,
  `AUTHORITY`), « ≠ levé », « celui du levé », « hors du fond de carte → », « état courant », « états
  précédents ».
- **III** : « radiographie », « Monter / Descendre la couche … d’un cran », « une ligne = une
  entité », « Un raster n’a pas de table d’attributs… », « identifier · sous le curseur, couche par
  couche », « couche masquée », « hors de l’eau », « hors de la grille », « plan d’eau sans nom »,
  « (sans nom) » ; énoncé et barre (« N couches, dessinées de bas en haut », « le relief, opaque,
  masque… », « un seul SCR de projet : elles se superposent ») ; « sommets, un par point », « 1 sur
  N marqué » ; symboles « carré plein / creux », « un sommet du contour · remplissage : hachure »,
  « un sommet du tracé · symbole : trait ».

## Réutiliser ce modèle

### a) Même scénario, autres données

1. **Région et stations** : dans `outils/fabriquer-donnees.mjs`, modifier les emprises `REGION` et
   `PORT` (mètres, plan UTM 19N NAD83), la liste `STATIONS` (`id`, `nom`, `lon`, `lat`, `niveau`,
   `rive`), et au besoin les repères de cours d’eau et les noms de routes. Puis :
   ```sh
   npm install        # installe aussi les dépendances facultatives de l’outil (mapshaper, pbf, pngjs…)
   npm run donnees    # télécharge les tuiles une fois (cache : outils/.cache), écrit src/contenu/donnees/*.json
   ```
2. **`src/contenu/donnees.ts`** : `LIEUX_REPERES`, `ID_STATION_PRINCIPALE`, `ATTRIBUTION_DONNEES`.
3. **`src/contenu/content.ts`** : la mesure (`MESURE`, `VALEUR`), les textes des étapes, les lectures
   du fichier II (`LECTURES[].ou`), la description des couches, les notions.
4. **`src/contenu/textes.ts`** : les clés, champs et valeurs de l’enregistrement, les noms de
   fichiers, les systèmes du fichier II, les phrases qui nomment le lieu, et les positions placées à
   la main (`CADRAGES_I`, `CADRAGES_II`, `ETIQUETTES_STATIONS`, `INITIAL_III.sonde`,
   `ALTITUDE_MAX_III`).
5. `npm run typecheck`, puis relire chaque écran : aucun chiffre ne doit contredire la donnée (voir
   les textes fixes dans « Limites connues »).

Hors de la zone UTM 19 (longitudes −72° à −66°), il faut aussi changer le plan de dessin
(`versPlan`, `depuisPlan` et `SCR` dans `moteur/geodesy.ts`, que l’outil de données utilise aussi)
et `PROJET`. Pour lire du NAD27 ailleurs qu’à Québec, il faut un nouvel extrait de la grille NTv2
(`donnees/ntv2-extract.json`) : `npm run donnees` ne le régénère pas.

### b) Monter le design dans une autre application React

Copier `src/design/`, `src/moteur/` et `src/contenu/` (le moteur et le contenu dépendent l’un de
l’autre), installer `react`, `react-dom`, `@fontsource/ibm-plex-mono` et `@fontsource/ibm-plex-sans`.

```tsx
import Anatomie from "./sig-deconstruit/design"; // src/design/index.tsx
import type { NumExperience } from "./sig-deconstruit/contenu/content";

function Module() {
  const [exp, setExp] = useState<NumExperience>(1);
  return (
    <div style={{ position: "relative", height: "100vh", containerType: "size", containerName: "scene" }}>
      <Anatomie exp={exp} surExp={setExp} />
    </div>
  );
}
```

- **Conteneur** : `container-type: size` et `container-name: scene` (toutes les tailles sont en
  `cqw`/`cqh`, les requêtes visent `scene`), une **hauteur définie** (un conteneur `size` n’a pas de
  hauteur propre) et un positionnement (`relative`, `fixed`…), car la racine est en
  `position: absolute; inset: 0`. Voir `src/scene.css`.
- **Polices** : `index.tsx` importe les sept feuilles `@fontsource` ; l’outil de construction doit
  accepter les imports CSS et les fichiers `woff2` (c’est le cas de Vite).
- **CSS** : `anatomie.css` ne contient aucune règle globale ; tout est sous `.d-anatomie` (classes
  internes `an-…`), y compris la remise à zéro des marges et `box-sizing`. Une règle de l’hôte trop
  large (`svg { max-width: 100% }`, styles de `table` ou de `button`) peut encore s’y glisser.
- **État** : l’hôte possède `exp` ; les fichiers de l’en-tête appellent `surExp`.
- **Navigateur seulement** : `useLayoutEffect`, `ResizeObserver`, `<canvas>` (image du relief) ;
  pas de rendu serveur sans chargement différé.
- **Une instance par page** : le magasin `curseur`, le cache de l’image du relief et l’identifiant
  `an-sonde` sont uniques.

### c) Un autre sujet

À garder : l’anatomie numérotée et ses places fixes, les deux voix typographiques et les quatre
jetons de corps, le dessin au trait, la règle « une couleur = une nature, toujours avec sa lettre »
(quitte à redéfinir les quatre natures et `NOM_NATURE`), le fil (`fil.tsx` ne connaît que
`data-fil` et `data-col`), `Partie`, `Enonce`, `Marque`, `Chaine` (des étages génériques) et le
principe d’un message d’état unique.

À réécrire : les trois expériences (`Exp1.tsx`, `Exp2.tsx`, `Exp3.tsx` codent un enregistrement
GeoJSON, un `.prj` et cinq couches), les rendus de canevas, `etagesEcran` (étages propres au rendu
cartographique), le contenu de `BarreEtat` (coordonnées, échelle, SCR), `src/contenu/` et la partie
du moteur qui ne sert plus. L’écorché vaut pour tout logiciel dont on veut montrer les organes ; hors
de la géomatique, les noms des cinq parties changent avec lui.

## Limites connues

- **Textes fixes qui dépendent des données** (dans `textes.ts`, à réécrire avec elles) : « + 4 entités
  voisines » et la clé « 4 voisines » (nombre de stations moins une), « agrégé ×16 : cellules de
  4,8 km » (16 × `relief.pas`), « plus à l’est » (alors que `AMBIGUITE_GEO.direction` est calculé),
  « Les cinq stations… », les cadrages et les placements d’étiquettes réglés pour le port de Québec.
- **Structure figée** : exactement trois expériences ; les huit `EtapeId` et les cinq `CoucheId`
  sont câblés dans `Exp1.tsx` et `Exp3.tsx` (dessin, tables, sonde) ; un seul raster ; les fichiers I
  et II ne dessinent qu’un point.
- **Moteur** : plan de dessin UTM 19N NAD83 ; deux référentiels (NAD83, NAD27) ; Mercator transverse
  seulement (le WKT écrit `Transverse_Mercator`) ; NAD83 d’origine et NAD83 (SCRS) confondus ; extrait
  NTv2 limité à −72° / −70,4° de longitude et 46,4° / 47,3° de latitude.
- **Le fil** n’existe qu’au-dessus de 1180 px de large et ne relie que des éléments visibles.
- **Téléphone (390 × 844, vérifié)** : lisible (rien sous 13 px), mais long et sans vue d’ensemble.
  La page défile sur environ 1 900 px (I), 2 400 px (II) et 2 250 px (III) ; le canevas commence
  après 880 à 1 240 px de défilement. La navigation des trois fichiers déborde et défile à
  l’horizontale (le troisième est coupé), comme les lignes de source et de WKT et les tables du
  journal et des attributs ; les sous-titres de partie sont tronqués. Le modèle est pensé pour le
  bureau (1440 × 900) et la projection en classe (1920 × 1080).
- **Lecteurs d’écran** : le canevas et la matrice du fichier III sont en `role="application"` ; la
  liste de la sonde n’est pas annoncée d’elle-même (`aria-live="off"`) : il faut aller la lire.
- **Navigateurs** : requêtes de conteneur, unités `cq*` et `color-mix()` exigent un navigateur récent
  (Chrome/Edge 111, Safari 16.2, Firefox 113) ; `text-wrap: pretty / balance` est progressif.
- **Langue** : libellés en français seulement, sans couche de traduction.

## Licences

- Fond de carte (`region.json`, `port.json`) : © les contributeurs d’OpenStreetMap, sous licence
  ODbL.
- Relief (`relief.json`) : tuiles Terrarium (Mapzen, AWS Open Data), dérivées du MNE du Canada
  (Ressources naturelles Canada) et de SRTM.
- Transformation NAD27 → NAD83 (`ntv2-extract.json`) : extrait de la grille NTv2 nationale de
  Ressources naturelles Canada.
- Polices : IBM Plex Mono et IBM Plex Sans, SIL Open Font License 1.1, distribuées par Fontsource.
- Niveaux d’eau : **valeurs d’exemple** (plausibles, non mesurées), à des fins pédagogiques.
  Positions, distances et transformations sont calculées.
