# Grammaire de l’espace — point, ligne, zone, cellule

**Identifiant :** `tpl-grammaire-espace` · **Direction :** 8 · **Classe racine :** `.d-registre` · **Entrée :** `src/design/index.tsx`

Une expérience abstraite fondée sur la géométrie : la donnée à référence spatiale y est traitée
comme une langue. Son vocabulaire, ce sont les implantations de la *Sémiologie graphique* de
Jacques Bertin — le point, la ligne, la zone — auxquelles s’ajoute la cellule du mode matriciel ;
sa morphologie, les variables visuelles (position, taille, valeur, grain, orientation, forme) ; sa
syntaxe, les relations spatiales (distance, direction, contenance, proximité, superposition), qui
ne sont jamais listées mais **dessinées comme des lignes de construction** : cotes, rappels,
perpendiculaires, vecteurs décomposés. Les trois chapitres portent le nom d’une implantation :
I *le point* (une valeur devient un point, primitive par primitive), II *la ligne* (le vecteur
qui sépare deux lectures de la même paire de coordonnées), III *la zone et la cellule* (la région
en cinq couches, une implantation et une variable par couche). Le modèle est propre à la
géomatique parce que tout ce qu’il montre est calculé dans un vrai plan de coordonnées
(UTM 19N NAD83, en mètres) : changement de référentiel par la grille NTv2, quadrillages de deux
projections, pied de la plus courte distance, contenance dans une cellule de MNT ou un polygone.
Aucune figuration : la géographie n’existe que par la géométrie et les variables visuelles.

> Noms historiques : le dossier d’origine s’appelle `src/designs/07-registre/`, la feuille de
> style `registre.css` et la classe racine `.d-registre` (une première version typographique,
> « Hors registre », a été abandonnée). Le design est bien la « Grammaire de l’espace » ; les
> noms sont conservés pour que le modèle reste identique, pixel pour pixel, à l’original.

## Aperçu

![Grammaire de l’espace : les trois chapitres](apercu/apercu.jpg)

| Chapitre | Bureau (1440 × 900) | Classe (1920 × 1080) |
| --- | --- | --- |
| I · Le point — *Une valeur prend son sens* | [1-bureau.jpg](apercu/1-bureau.jpg) | [1-classe.jpg](apercu/1-classe.jpg) |
| II · La ligne — *Mêmes coordonnées, deux endroits* | [2-bureau.jpg](apercu/2-bureau.jpg) | [2-classe.jpg](apercu/2-classe.jpg) |
| III · La zone et la cellule — *Une carte, des couches* | [3-bureau.jpg](apercu/3-bureau.jpg) | [3-classe.jpg](apercu/3-classe.jpg) |

## Démarrer

```bash
npm install      # React, Vite, Archivo ; les dépendances optionnelles servent à npm run donnees
npm run dev      # serveur de développement
npm run build    # vérification des types (tsc --noEmit) puis construction dans dist/
```

Le chapitre se choisit dans l’adresse : `#1` (le point), `#2` (la ligne), `#3` (la zone et la
cellule). Les autres scripts : `npm run preview`, `npm run typecheck`, `npm run donnees`.

## Structure des fichiers

```
src/
  design/      le design : composants, feuille de style, géométrie pure
  moteur/      la logique : géodésie, plan de dessin et analyse spatiale, crochets React
  contenu/     le scénario d’exemple : textes, valeurs, données de la région de Québec
  main.tsx     coquille : monte le design dans .scene, lit #1 / #2 / #3
  scene.css    coquille : le conteneur de requêtes « scene » (container-type: size)
```

**Design (`src/design/`)**

| Fichier | Rôle |
| --- | --- |
| `index.tsx` | Composant par défaut `Grammaire({ exp, surExp })` : tête (navigation par les trois glyphes `Primitive`, titre et idée du chapitre), corps (`Exp1` / `Exp2` / `Exp3`), pied (avertissement, attribution) ; flèches ← → globales ; calcule le corps `fs` des étiquettes dessinées. |
| `Exp1.tsx` | I — le point : la figure en huit étapes (plan vide → taille → orientation → position → zone → deux points → un point → cinq points ordonnés), le pas à pas sur un axe gradué, les légendes de marge. |
| `Exp2.tsx` | II — la ligne : deux quadrillages superposés, le point A déplaçable, le vecteur A → B décomposé (ΔE, ΔN, gisement, rotation), le curseur d’échelle, le choix du second repère. |
| `Exp3.tsx` | III — la zone et la cellule : cinq couches (relief, eau, routes, lieux, stations), le curseur de lecture qui dessine contenance, distance et proximité, les interrupteurs de couches. |
| `registre.css` | Toute la feuille de style, préfixée `.d-registre` : jetons, primitives dessinées `gr-*`, mise en page, deux requêtes de conteneur. |
| `util.ts` | Géométrie pure, sans style : corps des étiquettes, pas « ronds », formats de longueur, pied de perpendiculaire, découpage de segment, grain, emprise visible. |

**Moteur (`src/moteur/`)** : `geodesy.ts` (ellipsoïdes, Mercator transverse, systèmes `SCR`,
NAD27 ↔ NAD83 par NTv2, distance et azimut), `geo.ts` (fond géographique typé, vue plan → écran
`vue()`, `cadre()`, chemins SVG, requêtes spatiales, `grilleRelief()`), `hooks.ts` (`useTaille`,
`useCouches`, `pasClavier`), `design.ts` (le contrat `DesignProps`).

**Contenu (`src/contenu/`)** : `content.ts` (textes pédagogiques communs, étapes `ETAPES`,
`MESURE`, `COORD`, `lectures()`, couches, `maree()`, formats), `textes.ts` (les textes et valeurs
du scénario propres à ce design, par chapitre), `donnees.ts` + `donnees/*.json` (région de Québec,
port, relief, stations, extrait NTv2).

**Coquille** : `index.html`, `src/main.tsx`, `src/scene.css`. **Manifeste et relevés** :
`template.json`, `jetons.json` (relevé automatique de la feuille de style). **Outil** :
`outils/fabriquer-donnees.mjs`.

## Typographie

Une seule famille : **Archivo**, variable, servie par `@fontsource-variable/archivo/wdth.css`
(axes `wdth` 62–125 % et `wght` 100–900, importés par `src/design/index.tsx`). Pile de repli :
`"Archivo Variable", "Archivo", "Helvetica Neue", Arial, sans-serif`.

Son rôle est **restreint** : Archivo légende et cote. Elle nomme les axes, chiffre les
graduations, étiquette les points, donne la mesure ; elle ne décore jamais. Les seuls grands
corps sont des *valeurs* (le signe écrit « 4,38 », les coordonnées E et N, la longueur du
vecteur), dessinées serrées et grasses comme des cotes, et le titre du chapitre, en graisse 300.

**Axes réellement utilisés**

- `wdth` (via `font-stretch`) : 100 % (texte courant, capitales, titres), 92 % (question h2),
  88 % (toutes les étiquettes SVG), 86 % (le signe écrit), 84 % (grande mesure), 80 %
  (coordonnées E/N), 72 % (chiffres de la matrice 3 × 3 du relief).
- `wght` : 200 (unité du signe écrit), 250 (lettres E / N), 300 (titre, flèches ‹ ›), 400
  (courant), 430 (étiquettes SVG), 560 (capitales espacées), 600 (lecture, mesures), 700
  (concept), 720 (étiquettes fortes `gr-fort`, noms de couches), 760 (question, étape courante),
  800 (grands chiffres, mot et numéro courants).

**Échelle** — toutes les tailles HTML sont en `clamp(min, cqw, max)` sur la largeur de la scène ;
les étiquettes dessinées suivent `fs`, calculé en JavaScript (`corps()` dans `util.ts`).

| Rôle | Règle | Valeur | à 1440 | à 1920 | Graisse · chasse |
| --- | --- | --- | --- | --- | --- |
| Corps courant (`--fs`) | racine, `.gr-gram`, `.gr-expl--court`, `.gr-lecture--note` | `clamp(14px, 1.146cqw, 24px)` | 16,5 px | 22 px | 400 · 100 % |
| Petit corps (`--fs-p`) | capitales, légendes, pas à pas, navigation, tableaux | `clamp(13px, 0.92cqw, 19.5px)` | 13,2 px | 17,7 px | 430–560 · 100 % |
| Titre du chapitre | `.gr-titre h1` | `clamp(20px, 2.1cqw, 44px)`, interligne 1 | 30,2 px | 40,3 px | 300 · 100 % |
| Question | `.gr-marge h2` | `clamp(22px, 2.15cqw, 44px)`, interligne 1,04 | 31 px | 41,3 px | 760 · 92 % |
| Le signe écrit | `.gr-ecrit b` | `clamp(44px, 6.3cqw, 128px)`, interligne 0,9 | 90,7 px | 121 px | 800 · 86 % |
| son unité | `.gr-ecrit span` | `clamp(30px, 3.6cqw, 74px)` | 51,8 px | 69,1 px | 200 · 100 % |
| Coordonnées E / N | `.gr-coord` | `clamp(26px, 3.05cqw, 64px)` | 43,9 px | 58,6 px | 800 (lettres 250) · 80 % |
| Grande mesure | `.gr-grand` | `clamp(30px, 3.6cqw, 76px)` | 51,8 px | 69,1 px | 800 · 84 % |
| Explication, lecture | `.gr-expl`, `.gr-lecture` | `clamp(15px, 1.25cqw, 26px)` | 18 px | 24 px | 400 / 600 |
| Pied | `.gr-pied` | `clamp(13px, 0.86cqw, 17px)` | 13 px | 16,5 px | 400, gris |
| Étiquette dessinée, corps `fs` | `corps(largeur)` = largeur × 0,01146, borné [13,5 ; 24] | — | 16,5 px | 22 px | — |
| Étiquette SVG de base | `fsP` = 0,82 `fs` (`font-size` du SVG) | — | 13,5 px | 18 px | 430 · 88 % |
| Étiquettes de mesure SVG | `fs`, 1,08 `fs` (heure), 1,1 `fs` (niveaux), 1,15 `fs`, 1,25 `fs` (« 4,38 m »), 1,5 `fs` (longueur du vecteur) | — | — | — | 720 · 88 % |

Interligne de la racine : 1,32 ; légendes 1,2 à 1,3.

**Chiffres** : `font-variant-numeric: tabular-nums lining-nums` sur la racine — tous les
chiffres sont tabulaires et alignés, y compris dans le SVG, pour que les graduations, les
coordonnées et les mesures ne « dansent » pas quand elles changent. Séparateur de milliers :
espace fine insécable ; virgule décimale ; signe moins « − » (voir `nb()` dans `content.ts`).

**Approche (interlettrage)**

- Capitales toujours espacées : 0,11 em (`gr-capitales` dans le SVG, `.gr-fig`, rôles de
  grammaire, « S’écrit », libellé de l’échelle, modes vectoriel / matriciel) ou 0,09 em (mots de
  la navigation, `dt` des mesures et des relations, état des couches) ; graisse 560.
- Chiffres romains de la navigation : 0,04 em.
- Grands corps resserrés : −0,02 em (signe écrit), −0,01 em (titre, coordonnées, grande
  mesure), −0,005 em (question).
- Aucun interlettrage sur le texte courant en bas de casse.

## Palette

Noir, blanc, valeurs de gris et **une seule encre d’accent**. Les surfaces ne sont jamais des
aplats de couleur : l’eau est un **grain** de lignes horizontales, la zone d’un toponyme un grain
de points, le relief une **valeur** de gris par classe.

| Jeton / usage | Valeur | Rôle sémantique | Contraste sur blanc |
| --- | --- | --- | --- |
| `--encre` | `#0c0c0c` | Toute la géométrie (axes, traits, points, rivages, routes, quadrillage du repère A, vecteur, constructions), tout le texte, le contour de focus. | 19,6:1 |
| fond | `#fff` | Le plan ; réserve sous le grain (`gr-reserve`) ; intérieur des points creux ; halo des étiquettes (`gr-masque`, contour blanc de 5 px, 9 px en `--large`) ; détourage des points pleins (`gr-detoure`, 2 px). | — |
| `--gris` | `#5b5b5b` | Le secondaire : mots de navigation inactifs, étapes à venir, pied, bornes du curseur d’échelle, couches retirées, titres d’axes (`gr-gris`) ; rivage fin (`gr-rive--fine`) et limite de la région (`gr-limite`). | 6,8:1 |
| `--pale` | `#c9c9c9` | L’inactif non textuel : flèches désactivées du pas à pas, bord des boutons radio non choisis, filets du tableau des mesures. | 1,7:1 (états désactivés, filets) |
| `--accent` | `#c9321d` | L’encre d’accent, « l’objet de la phrase » — voir ci-dessous. | 5,3:1 |
| `.gr-valeur` | `#bcbcbc` | Les vingt-quatre barres horaires de l’étape I.3 : une valeur moyenne, pour que seule la mesure (7 h 30) soit en accent. | 1,9:1 |
| `GRIS` (`Exp3.tsx`) | `#ffffff` `#f0f0f0` `#e0e0e0` `#cecece` `#bababa` `#a3a3a3` | Six classes de valeur du relief (bornes dans `RELIEF_III.seuils` : < 25, 25–75, 75–150, 150–250, 250–400, ≥ 400 m). La classe blanche n’est pas dessinée. | texte noir sur la plus foncée : 7,8:1 |

Transparences : grain à 0,5, trame des cellules à 0,22, glyphes de navigation inactifs à 0,55,
échantillon d’une couche retirée à 0,25, halo de la poignée à 0,75, cercles des lieux remplis à
0,86 (le relief transparaît à peine).

**L’encre d’accent et son double sens actuel.** L’accent marque l’objet de la phrase. En I et
en III, c’est **la mesure** : la barre de 4,38 m (étapes 1 à 4, 6), les barres des cinq
stations (étape 7, couche « stations »). En II, c’est **le second repère** : le quadrillage, les
graduations, le point B et le nord du quadrillage tourné. L’étape I.5 utilise l’accent dans ce
second sens (la croisée NAD27, tiretée, et son point creux) puis l’étape I.6 revient au premier
(la barre posée sur le point). Ce double sens est assumé ; il ne faut pas en ajouter un troisième.

**Contraste.** L’accent (5,3:1) et le gris (6,8:1) passent le niveau AA pour le texte courant.
Entre l’accent et l’encre, l’écart de luminance n’est que de 3,7:1 : l’accent n’est donc jamais
le seul indice — le second repère est aussi **tireté** (9 5) et **creux**, ses graduations sont en
bas et à droite (celles de A en haut et à gauche), ses étiquettes disent « lu en NAD27 », « B · lu
en … ». `--pale` (1,7:1) ne porte jamais d’information active. Le grain (0,9 px à 0,5) reste
lisible sous les étiquettes grâce au halo blanc de `gr-masque`.

## Variables visuelles

Chaque couche ou attribut est porté par une implantation et **une** variable.

| Chapitre | Objet | Implantation | Variable visuelle | Rendu |
| --- | --- | --- | --- | --- |
| I.0 | la valeur seule | aucune | — | le nombre, hors du plan, dans la marge |
| I.1 | la valeur avec son unité | — (longueur) | **taille** | barre d’accent de 4,38 unités sur un axe gradué de 0 à 6 |
| I.2 | la grandeur (niveau d’eau) | — | **orientation** | la même barre, dressée (rotation −90°) sur la ligne de base |
| I.3 | la date et l’heure | — | **position** | sa place sur l’axe des 24 h, parmi les barres horaires en **valeur** `#bcbcbc` |
| I.4 | le toponyme | zone | **grain** (de points) | ellipse pointillée (2 7) remplie d’un motif de points |
| I.5 | les coordonnées sans repère | deux points | encre et tireté (le second repère) | deux croisées : NAD83 noire continue, NAD27 en accent tiretée ; deux points **creux** ; cote de l’écart |
| I.6 | le repère nommé | point | **forme** : le point devient plein | un point plein détouré, la barre d’accent posée dessus |
| I.7 | le voisinage | cinq points | **taille** (hauteur) + **ordre** | barres d’accent ∝ niveau ; pointillé (1 6) d’amont en aval |
| I.4–7 | l’eau | zone | **grain** | lignes horizontales ; rivage en trait |
| II | repère A (UTM 19N NAD83) | ligne (quadrillage) | encre noire, continu 0,9 px | graduations en haut et à gauche |
| II | repère B (NAD27 ou MTM 7) | ligne (quadrillage) | encre d’accent, **tireté** 9 5, 1,2 px | graduations en bas et à droite |
| II | l’écart A → B | ligne (vecteur) | **épaisseur** 3,2 px + pointe | décomposé en ΔE, ΔN (cotes 1 px, équerre), gisement (arc), rotation (deux nords) |
| III | relief | cellule | **valeur** | six gris ; trame 0,5 px à 0,22 |
| III | hydrographie | zone | **grain** | lignes horizontales sur réserve blanche ; rive 0,7 px |
| III | réseau routier | ligne | **taille** (épaisseur) | autoroutes numérotées 3,2 px ; routes principales et bretelles 1,5 px |
| III | lieux habités | point | **taille** | surface du cercle ∝ population ; sans population, petit point plein |
| III | stations | point | **forme**, **encre** et **taille** | socle carré + barre d’accent ∝ niveau, valeur en gras |
| III | relations au curseur | ligne / zone | trait de construction | contenance : contour 3 px de la cellule et du plan d’eau ; distance : perpendiculaire 1,8 px avec équerre ; proximité : tireté 7 5 (station), pointillé 1,5 5 (lieu) |

## Espacement et unités

Trois unités, chacune à sa place :

1. **`cqw` / `cqh` de la scène** pour la mise en page HTML, toujours bornées par `clamp()` :
   marges latérales `--pad` = `clamp(12px, 1.9cqw, 44px)` ; haut `clamp(10px, 2.2cqh, 30px)` ;
   bas `clamp(8px, 1.3cqh, 18px)` ; écart entre tête, corps et pied `clamp(8px, 1.5cqh, 22px)` ;
   tête `0 clamp(20px, 4cqw, 90px)` ; titre `clamp(16px, 2.6cqw, 56px)` ; corps (planche / marge)
   `clamp(14px, 2.2cqw, 48px)` ; marge : largeur `clamp(250px, 27.5cqw, 560px)`, écart vertical
   `clamp(6px, 1.1cqh, 14px)`, retrait `clamp(12px, 1.5cqw, 32px)` après un filet de 1,5 px.
2. **`em`** pour les composants (navigation, pas à pas, glyphes : 3,4 × 1,8 em ; échantillons de
   couche : 3,3 × 1,85 em ; boutons radio : colonne de 2,6 em).
3. **`fs`, le corps des étiquettes dessinées** (px, calculé par `corps()`), pour tout ce qui est
   dans le SVG : marges du plan, longueurs de graduation, rayons, décalages d’étiquettes. Les
   **épaisseurs de trait**, elles, sont fixes en px (elles ne grossissent pas avec la scène).

**Le plan de coordonnées**

- Plan de dessin : UTM 19N NAD83, en mètres ; x = abscisse E, y = ordonnée N, **vers le nord**.
  `vue(emprise, w, h, "cover" | "contain")` donne une échelle `k` (px par mètre) **identique sur
  les deux axes** ; `cadre(centre, largeur, ratio)` taille une emprise au rapport de la figure.
- Marges du plan dans la figure :

  | | gauche | droite | haut | bas |
  | --- | --- | --- | --- | --- |
  | I | 3,6 fs | 0,9 fs | 0,9 fs | 3,5 fs |
  | II | 4,9 fs | 4,9 fs | 1,8 fs | 1,9 fs |
  | III | 3,3 fs | 0,4 fs | 0,4 fs | 2,5 fs |

- **I** : origine en bas à gauche, marquée d’un point de 0,2 fs ; deux axes en équerre (1,5 px).
  Unité `u` = min(0,86 h / 6 ; 0,62 w / 6) px — la même sur les deux axes, pour que la barre
  garde sa longueur en se dressant. Axe des longueurs gradué de 0 à 6 (graduation entière
  0,55 fs, demi-unité 0,3 fs, chiffres à 1,55 fs sous l’axe) ; axe des hauteurs à gauche (0,55 fs,
  chiffres à 0,9 fs). Axe du temps : 24 h sur la largeur moins 4,5 % de chaque côté ; graduation
  toutes les heures (0,3 fs), étiquetée toutes les 3 h (0,55 fs) ; l’heure de la mesure a un trait
  fort de 1,95 fs. Épaisseur des barres `tb` = max(8 px ; largeur d’une heure × 0,36). Aux
  étapes géographiques, « distances au sol » : graduations de 0,5 fs au pas rond 1-2-5 (environ
  cinq), étiquetées en m ou km.
- **II** : pas de graduations saillantes — les lignes des quadrillages vont jusqu’au cadre
  (1,5 px). Pas rond 1-2-5 × 10ⁿ donnant environ six carreaux sur la largeur. Chiffres de A en
  haut (−0,5 fs) et à gauche (−0,45 fs), chiffres de B là où ses lignes sortent, en bas
  (+1,25 fs) et à droite (+0,45 fs) ; les chiffres des abscisses s’arrêtent à 1,6 fs des bords.
- **III** : cadre de 1,5 px autour de la partie visible de la région ; graduation de 0,5 fs tous
  les 10 km, chiffres en kilomètres à 1,5 fs (bas) et 0,75 fs (gauche) ; titre des axes à 2,4 fs.

**Épaisseurs (px)** : 0,5 trame · 0,7 rive de zone · 0,8 trait fin · 0,9 grain, quadrillage A,
rive fine · 1 cote, rappel · 1,2 quadrillage B · 1,25 trait · 1,3 rive · 1,4 ordre · 1,5 cadre,
zone, route principale · 1,6 axe, cercle de lieu · 1,8 distance, proximité · 2 point creux ·
2,2 proximité d’un lieu · 2,4 curseur · 2,6 trait fort · 3 contenance · 3,2 vecteur, autoroute.

**Tiretés** : zone `2 7` (bouts ronds) · second repère `9 5` · rappel `3 4` · ordre `1 6`
(ronds) · limite `2 5` · halo de poignée `2 4` · proximité `7 5` · proximité d’un lieu `1,5 5`
(ronds).

**Rayons** (× fs) : point creux ou plein 0,42 · station en I.7 0,26 · origine 0,2 · pied de
perpendiculaire 0,17 · poignée A : zone de saisie 1,4, halo 0,95 · curseur III : zone 1,3, halo
0,8, anneau 0,34, centre 0,1. Grain : un trait tous les max(5 ; 0,42 fs) px (I, II), max(4 ;
0,3 fs) px (III) ; motif de points de la zone : maille 0,62 fs, point de max(0,9 ; 0,062 fs).

## Mise en page

```
┌──────────────────────────────────────────────────────────────────────────┐
│ [•  I LE POINT][⟋ II LA LIGNE][▦ III LA ZONE…]   Titre (h1)   idée        │ .gr-tete
├──────────────────────────────────────────────────┬───────────────────────┤
│                                                  │ ┃ marge : légendes    │
│              planche : la figure (SVG)           │ ┃ de figure           │ .gr-corps
│                                                  │ ┃ (.gr-marge)         │
│ ─── bande de contrôle (pas / échelle / relations)│ ┃                     │
├──────────────────────────────────────────────────┴───────────────────────┤
│ avertissement · attribution                                               │ .gr-pied
└──────────────────────────────────────────────────────────────────────────┘
```

La racine est une grille de trois rangées (`auto / minmax(0, 1fr) / auto`) qui remplit la scène
(`position: absolute; inset: 0`) sans défiler. La **tête** aligne les trois mots — trois boutons
posés sur un axe (filet de 1,5 px, une graduation à gauche de chacun), le mot courant souligné de
5 px — puis le titre du chapitre et son idée. Le **corps** est une planche (la figure et sa bande
de contrôle) suivie d’une **marge de légendes** séparée par un filet vertical.

- **I — le point** : sous la figure, le **pas à pas à huit positions** est lui-même un axe
  gradué : ‹, huit positions (numéro 0–7 et ce que l’étape ajoute), › ; la position courante est
  un trait de 5 px, les étapes faites passent en noir. Marge : le signe écrit (« 4,38 », puis
  « m »), « Fig. I.n — … », la question (h2), le concept, l’explication, la phrase de grammaire
  (rôle en capitales), et en pied de marge « S’écrit » : la valeur telle qu’on peut l’écrire.
- **II — la ligne** : sous la figure, le **curseur d’échelle** (« Échelle du plan », quai —
  région, largeur du plan et taille d’un carreau). Marge : « Fig. II — … », la paire E / N en
  grand, la légende des deux repères (A fixe, B au choix entre deux boutons radio), le vecteur
  (longueur en grand et où tombe B, puis gisement, translation, rotation, échelle), une notion,
  la leçon et, si A a bougé, « Replacer A sur la station ».
- **III — la zone et la cellule** : sous la figure, les **trois relations dessinées**
  (contenance, distance, proximité), chacune avec son glyphe et sa phrase. Marge : « Fig. III —
  … », les cinq couches (échantillon, nom, « implantation · variable », état tracée / retirée),
  les modes vectoriel et matriciel, la note sur la superposition.

**Requêtes de conteneur (`@container scene`)**

| Largeur de la scène | Ce qui change |
| --- | --- |
| > 1280 px | Composition ci-dessus ; titre sur une ligne (`white-space: nowrap`) à côté de l’idée. |
| ≤ 1280 px | Le titre passe au-dessus de l’idée et peut revenir à la ligne ; navigation plus serrée (glyphes 2,6 em) ; la lecture de l’échelle (II) passe sous le curseur, alignée à gauche. |
| ≤ 980 px | La racine devient un bloc qui **défile** verticalement ; tête sur une colonne, mots de navigation sans glyphes et repliables ; corps sur une colonne : la figure (hauteur max(72 cqw ; 300 px)) puis sa marge, qui perd son filet vertical pour un filet horizontal ; pas à pas sur 4 × 2 positions ; échelle sur trois colonnes, libellé au-dessus ; relations en une colonne ; coordonnées E / N repliables. |

## Règles de design

**À faire**

- Chaque marque signifie quelque chose : une implantation porte une variable, une ligne est un
  axe, une cote, un rappel ou un tracé de donnée. Si une marque ne se lit pas comme une donnée
  ou une construction, elle n’a pas sa place.
- Dessiner les relations, ne pas les énumérer : la distance est un segment coté, la
  perpendiculaire a son équerre, la contenance est un contour, la direction un arc depuis le nord.
- Une couche, une implantation, une variable. Garder la correspondance du tableau des variables
  visuelles ; la légende de marge la dit en toutes lettres (« ligne · taille : l’épaisseur suit la
  classe »).
- Remplacer les aplats par des grains (eau, zone d’un toponyme) et les teintes par des valeurs
  (relief). Le noir et le blanc d’abord ; le gris pour le secondaire ; l’accent pour l’objet de la
  phrase seulement.
- Tout mesurer dans le plan : mêmes unités sur les deux axes, échelle uniforme, graduations à pas
  rond, origine et axes visibles. Les étiquettes se posent en multiples de `fs` et passent sous
  un halo blanc (`gr-masque`) plutôt que dans une boîte.
- Légender comme une planche : « Fig. I.n — … » dans la marge, en capitales espacées, et un
  texte alternatif « Figure … — » pour chaque figure.
- Doubler l’accent d’un second indice (tireté, creux, position, mot).

**À ne pas faire**

- Pas de décor figuratif : ni fond de carte en image, ni ombrage, ni pictogramme, ni texture, ni
  photo, ni dégradé, ni ombre portée, ni coin arrondi, ni carte en relief « réaliste ».
- Pas de typographie comme texture : pas de texte en filigrane, de très grand mot décoratif, de
  citation en exergue ; les seuls grands corps sont des valeurs.
- Pas de seconde couleur d’accent, pas de palette catégorielle pour distinguer les couches : la
  différence passe par l’implantation et la variable, pas par la teinte.
- Pas de liste de résultats à la place d’une construction (pas de tableau « relations » sans
  le tracé correspondant), pas d’infobulle qui remplace la figure.
- Ne pas ajouter de fond de carte de tuiles, de rose des vents, de barre d’échelle décorative, de
  logo ni de carte de localisation : les graduations et les « distances au sol » en tiennent lieu.
- Ne pas animer pour animer : seules la barre (qui se dresse puis prend sa place) et les fondus
  entre étapes bougent, et tout s’arrête si l’utilisateur demande moins de mouvement.

## Composants réutilisables

| Élément | Où | Rôle et propriétés |
| --- | --- | --- |
| `Grammaire` (défaut) | `index.tsx` | `{ exp: 1 \| 2 \| 3 ; surExp(n) }` (`DesignProps`). Remplit son conteneur ; calcule `fs = corps(largeur)` et le passe aux chapitres. |
| `Primitive` | `index.tsx` | `{ n: NumExperience }`. Glyphe de navigation, viewBox 64 × 34 : I un point plein ; II une ligne forte entre un point plein et un point creux ; III une zone hachurée et une grille 2 × 2 dont une cellule pleine. `aria-hidden`. |
| `Exp1`, `Exp2`, `Exp3` | `Exp*.tsx` | `{ fs: number }`. Un chapitre chacun : figure SVG dimensionnée par `useTaille`, bande de contrôle, marge. |
| `quadrillage(scr, emprise, pas, vue, w, h)` | `Exp2.tsx` | Lignes d’un quadrillage de n’importe quel système `ScrId` visibles dans la vue, découpées au cadre : `{ seg, val, axe: "E" \| "N" }[]`. |
| `similitude(scr, coord)` | `Exp2.tsx` | Rotation (degrés, sens horaire) et facteur d’échelle qui font passer localement du quadrillage `scr` au plan. |
| Décomposition du vecteur | `Exp2.tsx` | Vecteur A → B (3,2 px, pointe pleine), composantes ΔE / ΔN en cotes avec équerre, gisement (arc depuis le nord), deux nords si les quadrillages tournent ; repli « un seul point à cette échelle » ou « B est hors du plan » (vecteur découpé au bord). |
| `signe(m)` | `Exp2.tsx` | « +41 m », « −1,2 km » (tiret moins, espace insécable). |
| `Echantillon` | `Exp3.tsx` | `{ id: CoucheId }`. Échantillon de légende, viewBox 54 × 30, dessiné avec les mêmes classes que la carte. |
| `classe(alt)`, `rayon(pop, fs)` | `Exp3.tsx` | Classe de valeur d’une altitude ; rayon d’un lieu (surface ∝ population : max(0,2 fs ; √pop × fs × 0,00125), sans population 0,16 fs). |
| `etiquette`, `longueurSur` | `Exp3.tsx` | Étiquette masquée ; longueur posée le long d’un segment curseur → cible, au premier endroit libre hors de la matrice 3 × 3 des cellules voisines. |
| `corps(largeur)` | `util.ts` | Corps `fs` des étiquettes : largeur × 0,01146, borné à [13,5 ; 24] px. |
| `pasRond(etendue, cible)` | `util.ts` | Pas 1-2-5 × 10ⁿ donnant environ `cible` graduations. |
| `longueur(m)` | `util.ts` | « 500 m », « 2 km », « 2,5 km ». |
| `pied(x, y, traces)` | `util.ts` | Pied de la plus courte distance d’un point à des polylignes : position, distance, `perpendiculaire` (le pied tombe dans un segment), direction du segment. |
| `decouper(...)` | `util.ts` | Découpe d’un segment sur un rectangle (Liang–Barsky) ; `null` s’il est dehors. |
| `grain(x0, y0, x1, y1, pas)` | `util.ts` | Chemin SVG des lignes horizontales du grain, à découper par un `clipPath` de la zone. |
| `borne`, `r1`, `dedans`, `emprisVisible`, `estFleche`, `ENCRE`, `ACCENT` | `util.ts` | Outils. Les quatre derniers ne sont pas utilisés par le design actuel (`ENCRE` et `ACCENT` doublent `--encre` et `--accent`). |

**Primitives dessinées (classes SVG de `registre.css`)** : `gr-plein`, `gr-creux`
(`--accent`, `--lieu`, `--curseur`), `gr-detoure`, `gr-accent`, `gr-trait` (`--fin`, `--fort`,
`--axe`), `gr-grain`, `gr-rive` (`--fine`, `--zone`), `gr-valeur`, `gr-reserve`, `gr-zone`,
`gr-axe` (`--accent`), `gr-cote`, `gr-rappel` (`--accent`), `gr-ordre`, `gr-quadri` (`--accent`,
`--legende`), `gr-limite`, `gr-vecteur`, `gr-poignee` (`__zone`, `__halo`), `gr-trame`,
`gr-route` (`--a`, `--p`), `gr-contient` (`--zone`), `gr-distance`, `gr-proche` (`--lieu`) ;
texte : `gr-fort`, `gr-normal`, `gr-gris`, `gr-encre-accent`, `gr-capitales`, `gr-masque`
(`--large`), `gr-chiffre` ; mouvement : `gr-fondu`, `gr-barre`. Composants HTML : `gr-nav`,
`gr-pas`, `gr-echelle`, `gr-choix`, `gr-couches`, `gr-relations`, `gr-mesures`, et les légendes
de marge `gr-ecrit`, `gr-fig`, `gr-concept`, `gr-expl`, `gr-gram`, `gr-lecture`, `gr-coord`,
`gr-grand`, `gr-modes`.

## Interaction et accessibilité

| Où | Geste | Effet |
| --- | --- | --- |
| Partout | ← → (sans modificateur, focus hors de tout contrôle) | Chapitre précédent / suivant (écouteur sur `window`). |
| Navigation | ← → sur un mot | Change de chapitre et garde le focus sur le nouveau mot (`aria-current="page"`). |
| I · pas à pas | ← → · Début · Fin | Étape précédente / suivante / première / dernière ; tabulation itinérante (seule l’étape courante est dans l’ordre de tabulation, `aria-current="step"`). Boutons ‹ › désactivés aux bouts. |
| II · point A | glisser (souris, doigt, stylet) | Déplace la paire de coordonnées ; capture du pointeur ; A reste à au moins `fs` du cadre. |
| II · point A | flèches · Maj + flèches | Déplace A de max(1 ; largeur du plan / 240) m, × 10 avec Maj. `role="slider"`, `aria-valuetext` : « E … m, N … m. Écart avec B : … ». |
| II · échelle | curseur natif 0–1000 (pas 5) | Largeur du plan en progression géométrique, du quai à la région ; `aria-valuetext` : largeur du plan et taille d’un carreau. |
| II · second repère | boutons `role="radio"` | B lu en NAD27 / UTM 19N ou en NAD83 / MTM 7 (chaque bouton est un arrêt de tabulation). |
| III · curseur de lecture | survol de la souris ; doigt ou stylet appuyé | Le curseur suit le pointeur dans le cadre (une mise à jour par image). |
| III · curseur de lecture | flèches · Maj + flèches | 300 m par pas (`CURSEUR_III.pas`), × 10 avec Maj ; `aria-valuetext` : toute la lecture (« cellule … ; dans … ; … »). |
| III · couches | bouton par couche (`aria-pressed`) | Trace / retire la couche ; l’état est écrit (« tracée » / « retirée »), le nom barré, l’échantillon pâli ; `title` = description de la couche. |

- **Annonces** : la marge de I, les mesures de II et les relations de III sont `aria-live="polite"`.
- **Figures** : I est une image (`role="img"`) dont le texte alternatif change à chaque étape
  (« Figure I.n — … ») ; II et III sont des groupes (`role="group"`) étiquetés, qui contiennent la
  poignée ; les marques purement graphiques sont `aria-hidden`.
- **Mouvement réduit** : `prefers-reduced-motion: reduce` supprime les fondus (`gr-fondu`, 0,45 s)
  et la rotation-translation de la barre (`gr-barre`, 0,7 s `cubic-bezier(0.5, 0, 0.2, 1)`).
- **Focus** : `:focus-visible` = contour de 3 px en `--encre`, décalé de 3 px ; dans le SVG, le
  contour est remplacé par le halo de la poignée, qui passe de pointillé à plein 3 px ; le curseur
  d’échelle garde un contour de 3 px décalé de 2 px.
- **Cibles** : 44 px de haut au moins (navigation, étapes, flèches, radios, curseur d’échelle),
  48 px pour les couches, 32 px pour « Replacer A sur la station » ; la poignée A a une zone de
  saisie de 1,4 fs de rayon, le curseur de III de 1,3 fs.

## Contrat de contenu

Le design ne lit que les noms ci-dessous (relevés dans `template.json`, `contratDeContenu`).
Les formes de données sont typées dans `src/contenu/content.ts`, `src/moteur/geo.ts` et
`src/moteur/geodesy.ts`.

**`contenu/content`**

| Nom | Forme (type) | Ce que le design en lit |
| --- | --- | --- |
| `NumExperience`, `EXPERIENCES` | `1 \| 2 \| 3` ; `Record<NumExperience, { titre, accroche, idee }>` | `titre` (h1, `title` des mots), `idee`. |
| `MODULE` | `{ titre, sousTitre, public, avertissement }` | `avertissement` (pied). |
| `ETAPES` | `Etape[]` — **huit** éléments | `id`, `ajout` (pas à pas, légende), `question`, `concept`, `explication`, `lecture`. |
| `MESURE` | objet | `valeurTexte`, `unite`, `grandeur`, `cours`, `heure`, `date`, `lat`, `lon`. |
| `VALEUR` | `number` | longueur de la barre (I) ; échelle des barres de station (III). |
| `AMBIGUITE_GEO` | `{ nad83: {x, y, …}, nad27: {x, y, …}, ecart, … }` | les deux lectures de l’étape I.5. |
| `maree(h)` | `(h: number) => number` | hauteur à chaque heure (I.3). |
| `degres`, `distanceLisible`, `nb` | formats | étiquettes. |
| `COORD` | `EN` (`geodesy.ts`) | la paire de départ de II. |
| `LectureId`, `lectures(coord)` | `"A" \| "B" \| "C"` ; `Record<LectureId, Lecture>` | `x`, `y`, `ecart`, `dE`, `dN`, `ou`, `milieu`, `scr`, `titre`. |
| `NOTIONS_SCR` | `{ referentiel, projection, lecon, sig, echelle }` | `referentiel`, `projection`, `echelle`, `lecon`. |
| `CoucheId`, `COUCHES`, `COUCHE` | `"relief" \| "eau" \| "routes" \| "lieux" \| "stations"` ; `Couche[]` ; `Record<CoucheId, Couche>` | `id`, `nom`, `description`. |
| `NOTIONS_COUCHES` | `{ vectoriel, matriciel, superposition }` | les trois. |

`content.ts` doit aussi exporter `GENRE_LIEU` (lu par `textes.ts`) ; ses autres exports
(`capacites`, `AUTRES_SENS`, `MAREE`, `dms`, `ligneStation`…) servent d’autres prototypes.

**`contenu/textes`** — le scénario propre à ce design (`src/contenu/textes.ts`) :

| Nom | Type | Rôle |
| --- | --- | --- |
| `GRAMMAIRE_I` | `PhraseGrammaire[]` (8) | rôle grammatical et phrase de chaque étape. |
| `DESCRIPTION_I` | `string[]` (8) | texte alternatif de la figure I à chaque étape. |
| `CADRES_I` | `{ toponyme, reperes }` | emprises des fonds des étapes 4 et 5-6 (plan, m). |
| `ZONE_I` | `{ nom, E, N, rx, ry }` | l’ellipse posée à la main du toponyme (étape 4). |
| `AXES_I` | `{ max, heureMesure }` | haut des axes (6), heure de la mesure (7,5). |
| `LIBELLES_I` | objet de chaînes | unité de l’axe, ligne de base, question de la zone, lectures NAD27 / NAD83, repère nommé, amont / aval. |
| `STATIONS_I` | `{ cote, nomCourt }` | côté des étiquettes et noms raccourcis des stations (clés : `Station.id`). |
| `ETENDUE_II` | objet | largeurs mini, maxi et initiale du plan, décalage du centre, seuil du rivage détaillé. |
| `REPERE_A_II`, `REPERES_B_II` | `{ scr, … }` | systèmes et étiquettes du repère A et des deux repères possibles pour B. |
| `LIBELLES_II`, `descriptionII()` | chaînes ; fonction | légende, nord tourné, bornes de l’échelle, « Replacer A… », milieux de B ; texte alternatif. |
| `RELIEF_III` | `{ facteur, seuils }` | agrégation du MNT, cinq bornes pour six classes. |
| `VARIABLES_III` | `Record<CoucheId, { impl, variable }>` | implantation et variable dites dans la marge. |
| `CURSEUR_III` | `{ depart, pas, pasGraduation }` | départ du curseur, pas du clavier, graduations. |
| `LIBELLES_III`, `LECTURE_III` | chaînes ; fonctions | légende, texte alternatif, titres d’axes, note ; phrases de lecture au curseur. |

**`moteur/geo`** (alimenté par `contenu/donnees.ts`) : `REGION`, `PORT` (`Emprise`), `region`
(`eau: PlanEau[]`, `routes: Route[]`, `lieux: Lieu[]`), `port.eau` (`Trace[][]`), `stations`
(`Station[]`), `stationVQ`, `ATTRIBUTION`, et les fonctions `vue`, `cadre`, `chemin`,
`cheminEau`, `grilleRelief`, `planEau`, `stationProche`, `lieuProche`. `donnees.ts` doit exporter
`regionBrut`, `portBrut`, `reliefBrut`, `stationsBrut` (JSON produits par
`outils/fabriquer-donnees.mjs`), `LIEUX_REPERES`, `ID_STATION_PRINCIPALE`, `ATTRIBUTION_DONNEES`.
**`moteur/geodesy`** : `SCR`, `ScrId`, `EN`, `lire`, `exprimer`, `versPlan`, `depuisPlan`,
`nad27VersNad83`. **`moteur/hooks`** : `useTaille`, `useCouches` (lit `COUCHES`), `pasClavier`.
**`moteur/design`** : `DesignProps`.

Attention aux caractères : les textes emploient l’apostrophe typographique ’, l’espace
insécable U+00A0 devant « : » et l’espace fine insécable U+202F devant « ; ? ! ».

### Libellés propres au design

Ces mots appartiennent à l’appareil de la grammaire et restent dans `src/design/` :

- **Les trois mots** : « I · Le point », « II · La ligne », « III · La zone et la cellule » ;
  « Les trois mots de la grammaire (flèches gauche et droite) ».
- **Numérotation des figures** : « Fig. I.n — », « Fig. II — », « Fig. III — » et, pour les
  textes alternatifs, « Figure I.n — », « Figure II — », « Figure III — ».
- **I** : « plan vide — aucun signe n’y a de place », « origine », « axe sans grandeur »,
  « distances au sol », « le signe écrit, hors du plan » / « le signe écrit », « S’écrit »,
  « n h » (axe du temps), « Étapes de la figure », « Étape précédente », « Étape suivante », ‹ ›.
- **II** : « ΔE », « ΔN », « gisement », « rotation », « translation », « échelle », « — un seul
  point à cette échelle », « B est hors du plan », « B · lu en … », « A — … : … », « Le vecteur
  de A vers B », « Échelle du plan », « largeur du plan », « un carreau », « Second repère, pour le
  point B », « Point A : déplacer la paire de coordonnées (flèches ; Maj = dix fois plus vite) ».
- **III** : les relations « contenance », « distance », « proximité » ; « Au curseur, trois
  relations dessinées » ; « tracée » / « retirée » ; « Point, ligne, zone », « Cellule » ;
  « Aucune couche tracée. » ; « Curseur de lecture : le déplacer avec les flèches (Maj = dix fois
  plus vite) ».
- **Variables** (dans les commentaires et dans `VARIABLES_III`, qui reprend leurs noms) :
  position, taille, valeur, grain, orientation, forme.
- **Formats** : `signe()`, `longueur()`, kilomètres des graduations de III.

## Réutiliser ce modèle

**a) Même scénario, autres données.** Remplacer `src/contenu/` :

1. Dans `outils/fabriquer-donnees.mjs`, modifier les emprises `REGION` et `PORT` (plan UTM 19N
   NAD83, en mètres) et le tableau `STATIONS` (`id`, `nom`, `lon`, `lat`, `niveau`, `rive`, et
   `port: true` pour la station mise en scène, accrochée au rivage détaillé).
2. `npm run donnees` : télécharge les tuiles vectorielles OpenStreetMap (Shortbread,
   `vector.openstreetmap.org`) et les tuiles d’altitude Terrarium, les met en cache dans
   `outils/.cache/` et réécrit `src/contenu/donnees/{region,port,relief,stations}.json`. Il faut
   les dépendances optionnelles (`npm install` les installe) et le réseau. Le commentaire d’en-tête
   du script parle encore de `src/core/data/` et `scripts/.cache/` : les chemins réels sont ceux-ci.
3. Ajuster `src/contenu/donnees.ts` (`LIEUX_REPERES`, `ID_STATION_PRINCIPALE`,
   `ATTRIBUTION_DONNEES`) puis `content.ts` (`MESURE`, `ETAPES`, `LECTURES` et leur `ou`, les bornes
   du port codées dans `lectures()`, les notions) et `textes.ts` (cadres, zone du toponyme,
   étiquettes des stations, étendue du plan de II, seuils du relief, départ du curseur).
4. Rester dans le fuseau UTM 19 et dans l’extrait NTv2 (`donnees/ntv2-extract.json` :
   longitudes −72,0 à −70,4, latitudes 46,4 à 47,3) ; sinon, adapter `SCR` dans `geodesy.ts` et
   produire un autre extrait de la grille NTv2 de RNCan.

**b) Monter le design dans une autre application React.** Copier `src/design/`, `src/moteur/`
et `src/contenu/` ; ajouter `react`, `react-dom` et `@fontsource-variable/archivo` (le design
importe lui-même `@fontsource-variable/archivo/wdth.css` et sa feuille de style). Le conteneur doit
être positionné, avoir une hauteur définie et être un conteneur de requêtes nommé `scene` :

```tsx
import Grammaire from "./grammaire/design/index";
import type { NumExperience } from "./grammaire/contenu/content";

export function Planche() {
  const [exp, setExp] = useState<NumExperience>(1);
  return (
    <div style={{ position: "relative", height: "100vh", overflow: "hidden", containerType: "size", containerName: "scene" }}>
      <Grammaire exp={exp} surExp={setExp} />
    </div>
  );
}
```

Toutes les règles sont préfixées `.d-registre` (aucun sélecteur global ; la racine remet à zéro
marges et listes de ses propres éléments). L’outil de construction doit accepter les imports CSS,
les imports JSON avec `with { type: "json" }` et les imports de fichiers `.ts` (Vite les accepte ;
en TypeScript : `resolveJsonModule`, `allowImportingTsExtensions`). Une seule instance par page :
les identifiants SVG (`gr1-plan`, `gr1-eau-f4`, `gr1-points`, `gr2-plan`, `gr2-eau`, `gr3-plan`,
`gr3-eau`) et celui du curseur `gr2-zoom` sont fixes, et le design écoute ← → sur `window`.

**c) Un nouveau sujet.** À garder : la palette (noir, blanc, gris, une encre d’accent), Archivo
réduite aux légendes et aux cotes avec ses chiffres tabulaires, les primitives `gr-*`, les
conventions du plan (origine, axes en équerre, échelle uniforme, graduations en `fs`, pas
ronds), la navigation par trois glyphes d’implantation, le pas à pas posé sur un axe, la marge de
légendes « Fig. … », les constructions (`pied`, `decouper`, `quadrillage`, `similitude`, la
décomposition du vecteur), le grain pour les zones et la valeur pour les cellules. À réécrire :
la géométrie de chaque étape de `Exp1` (chaque étape est codée à la main), les paires de repères
de `Exp2` (liées à `geodesy.ts`), le rendu des cinq couches de `Exp3` (une branche par
`CoucheId`), et tout `src/contenu/`.

## Limites connues

- **Huit étapes, une valeur, un jour.** Le chapitre I suppose huit étapes (`ETAPES`,
  `GRAMMAIRE_I`, `DESCRIPTION_I`, et `repeat(8, …)` dans la feuille de style), une valeur
  inférieure à `AXES_I.max` et une série horaire sur 24 h (`maree(h)`). Chaque étape est dessinée
  par son propre bloc JSX.
- **Cinq couches figées.** Le chapitre III dessine exactement `relief`, `eau`, `routes`, `lieux`,
  `stations` ; `RELIEF_III.seuils` doit compter une borne de moins que les six gris ; le
  coefficient du rayon des lieux (0,00125) est réglé sur les populations de la région de Québec.
- **Géodésie régionale.** UTM 19N, MTM 7 et l’extrait NTv2 sont propres à la région ; hors de
  l’extrait, le décalage NAD27 est pris au bord de la grille, sans avertissement. Les bornes du
  port sont aussi codées dans `lectures()` (`content.ts`), en double de `PORT`.
- **Double sens de l’accent** (la mesure / le second repère), voir la palette.
- **Nœuds de texte.** Le placement des étiquettes SVG et des capitales espacées dépend du découpage
  en nœuds de texte : les libellés composés (« 4,38 » puis « m », « Fig. II — … ») gardent la
  structure d’origine pour rester identiques au pixel près. En les réécrivant, vérifier avec
  `scripts/verifier-modeles.mjs`.
- **Petits écrans (vérifié à 390 × 844).** La racine défile et la figure mesure 300 px de haut ;
  `fs` tombe à son plancher de 13,5 px, d’où des étiquettes SVG de 11 px (0,82 `fs`). Les trois
  mots de navigation passent sur deux lignes. Dans le pas à pas (4 × 2), les mots longs se
  chevauchent (« Des coordonnées » / « Le système de référence »). En II, les chiffres des deux
  quadrillages se touchent en haut et en bas du cadre (six chiffres à six positions sur 230 px).
  En III, les valeurs des stations voisines, la matrice 3 × 3 et les noms de Québec et Lévis se
  recouvrent, et l’étiquette de la station la plus à l’est est coupée au bord. Le SVG a
  `touch-action: none` : un glissement du doigt sur la figure ne fait pas défiler la page (il
  déplace A en II, le curseur en III) ; il faut défiler par la tête ou la marge. Le modèle est
  fait pour l’écran de bureau et le projecteur de classe.
- **Radios sans flèches.** Les deux boutons du second repère (II) ont `role="radio"` mais ne
  gèrent pas les flèches à l’intérieur du groupe ; chacun est un arrêt de tabulation.
- **Exports inutilisés** dans `util.ts` : `ENCRE`, `ACCENT`, `estFleche`, `emprisVisible`.

## Licences

- Fond de carte : © les contributeurs d’OpenStreetMap, sous licence ODbL (tuiles vectorielles
  Shortbread).
- Relief : tuiles Terrarium (Mapzen / AWS Open Data), à partir du MNT du Canada (RNCan) et de SRTM.
- NAD27 → NAD83 : extrait de la grille NTv2 nationale de Ressources naturelles Canada.
- Police : Archivo, SIL Open Font License 1.1, distribuée par Fontsource
  (`@fontsource-variable/archivo`).
- Les niveaux d’eau (4,38 m et les quatre autres stations, la courbe `maree()`) sont des
  **valeurs d’exemple** à des fins pédagogiques, plausibles mais non mesurées. Positions,
  distances et transformations sont calculées.
