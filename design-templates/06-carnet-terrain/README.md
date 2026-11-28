# Carnet de terrain — carnet d’arpentage

**Identifiant :** `tpl-carnet-terrain` · **Classe racine :** `.d-carnet` · **Entrée :** `src/design/index.tsx` · **Textes du scénario :** `src/contenu/textes.ts` · **Version :** 1.0.0

Le carnet de notes de l’arpenteur, ouvert sur sa double page réglementaire : à gauche, une page
réglée à six colonnes et filet de marge rouge où l’on inscrit les mesures ; à droite, une page
quadrillée où l’on fait le croquis. Tout ce qui est observé s’écrit au crayon (Kalam) sur le
papier vert « repos des yeux » ; ce qui est imprimé sur le formulaire (têtes de colonnes,
consignes, cases à cocher) est en Courier Prime vert ; ce qui est saisi au clavier passe en frappe
sur papier blanc. Le design est propre à la géomatique parce qu’il rejoue sa chaîne complète,
**terrain → mesure → donnée → analyse**, avec les gestes et les objets du métier : la valeur
« 4,38 » ne prend son sens qu’à mesure qu’on remplit les en-têtes de la ligne de relevé, et chaque
case notée est aussitôt transcrite sur un bordereau de saisie, où une case vide devient `NULL` ;
deux lignes qui portent les mêmes chiffres dans deux systèmes donnent deux croix sur le croquis,
cotées à la main ; enfin, les couches sont des feuilles de calque fixées au ruban-cache, à caler
sur des croix de repérage de coordonnées connues, puis à « numériser » — le tracé tremblé devient
un tracé à la règle dont chaque sommet est marqué. C’est l’origine historique de la superposition
cartographique, et la raison pour laquelle des couches ne se superposent que dans un même système
de référence.

## Aperçu

![Carnet de terrain : les trois doubles pages](apercu/apercu.jpg)

| Double page | Bureau (1440 × 900) | Classe (1920 × 1080) |
| --- | --- | --- |
| I — Une valeur prend son sens (folios 1-2) | [1-bureau.jpg](apercu/1-bureau.jpg) | [1-classe.jpg](apercu/1-classe.jpg) |
| II — Mêmes coordonnées, deux endroits (folios 3-4) | [2-bureau.jpg](apercu/2-bureau.jpg) | [2-classe.jpg](apercu/2-classe.jpg) |
| III — Une carte, des couches (folios 5-6) | [3-bureau.jpg](apercu/3-bureau.jpg) | [3-classe.jpg](apercu/3-classe.jpg) |

La planche montre I au terme du relevé (7 étapes notées), II au départ et III avec tous les
calques numérisés.

## Démarrer

```bash
npm install        # React 19, Vite, les deux polices (Fontsource)
npm run dev        # serveur de développement
npm run build      # vérification TypeScript (tsc --noEmit) puis construction dans dist/
npm run preview    # sert dist/
npm run typecheck  # TypeScript seul
npm run donnees    # régénère src/contenu/donnees/ (voir « Réutiliser ce modèle »)
```

L’expérience affichée se choisit dans l’adresse : `#1` (la valeur), `#2` (les systèmes), `#3`
(les couches). Les onglets, les coins de page et les touches ← → changent de page et mettent
l’adresse à jour.

## Structure des fichiers

```
06-carnet-terrain/
  README.md            ce document
  template.json        manifeste : identifiant, entrée, polices, contrat de contenu, aperçus
  jetons.json          relevé automatique de carnet.css (propriétés, familles, couleurs)
  apercu/              planche et six écrans
  outils/fabriquer-donnees.mjs   régénère les données géographiques (OSM, Terrarium)
  index.html · vite.config.ts · tsconfig.json · package.json
  src/
    main.tsx           coquille : monte le design dans <main class="scene">, lit #1 / #2 / #3
    scene.css          les deux règles que tout conteneur d’accueil doit fournir
    design/            ── le design (à garder)
      index.tsx        le livre ouvert : la double page de l’expérience, les onglets d’index, les coins cornés, ← →
      commun.tsx       pièces communes : réglures imprimées, double page, Ecrit / Frappe / Tampon, grille des cases
      crayon.ts        le crayon : tremblé déterministe, traits, cercles, cotes, hachures ; et la version « numérisée »
      Exp1.tsx         I — la ligne de relevé, le bordereau de saisie et les trois croquis successifs
      Exp2.tsx         II — le tableau des lectures et le croquis du Vieux-Port, croix à glisser
      Exp3.tsx         III — l’inventaire des calques, la feuille de base, cinq calques au ruban, la loupe
      carnet.css       la feuille de style, entièrement sous .d-carnet
    moteur/            ── la logique (à garder)
      geodesy.ts       Mercator transverse (Krüger), NAD27 → NAD83 (extrait NTv2), distances, azimuts
      geo.ts           accès aux données, vue() plan → page, requêtes spatiales
      hooks.ts         useGlisser, pasClavier, useCouches…
      design.ts        DesignProps
    contenu/           ── le contenu d’exemple (à remplacer)
      content.ts       textes pédagogiques, étapes, mesure, lectures, couches, formats (nb, degres…)
      textes.ts        textes et valeurs du scénario tels que ce design les met en page
      donnees.ts       branchement des données JSON, station principale, lieux repères
      donnees/*.json   région de Québec : region, port, relief, stations, extrait NTv2
```

## Typographie

### Familles

| Famille | Graisses | Rôle | Pile CSS |
| --- | --- | --- | --- |
| **Kalam** | 300, 400, 700 | L’écriture au crayon : tout ce que l’arpenteur observe, note et dessine (valeurs, en-têtes manuscrits, remarques, lettrage des croquis, rubans). 300 pour les en-têtes de colonne, 400 pour le courant, 700 pour les titres, la lecture principale et ce qu’on appuie. | `"Kalam", "Comic Sans MS", cursive` |
| **Courier Prime** | 400, 700 | Trois usages du caractère machine. *Imprimé* sur le formulaire, en vert `--imprime` et en capitales : têtes de page, folios, consignes, boutons, onglets, sources. *Tamponné* : la notion en jeu, en bleu, encadrée. *Frappé* : la donnée saisie, en `--frappe` sur papier `--blanc`. | `"Courier Prime", "Courier New", monospace` |

Les deux familles sont chargées par `src/design/index.tsx` (paquets Fontsource
`@fontsource/kalam/{300,400,700}.css` et `@fontsource/courier-prime/{400,700}.css`) : aucun
appel réseau en classe.

### Échelle (page de gauche et appareil)

Tous les corps sont exprimés en `u` (voir « Espacement et unités ») et multipliés par un facteur
de registre : `--ke` (écriture), `--ki` (imprimé), `--kf` (frappe), `--kt` (lettrage des croquis),
tous à 1 par défaut. À 1440 × 900, `1 u = 12,4 px` ; à 1920 × 1080, `1 u = 14,9 px`.

| Élément | Classe | Famille, graisse | Corps | Interligne, approche |
| --- | --- | --- | --- | --- |
| Texte courant de la page de gauche | `.d-carnet__corps` | Kalam 400 | 1,62 u × ke (20,1 px à 1440) | 2,6 u (une ligne de réglure) |
| Titre de la double page | `__titre` | Kalam 700 | 1,95 u | 2,6 u |
| Lecture principale (« 4,38 ») | `__valeur--lecture` | Kalam 700 | 2,15 u | — |
| En-tête de case, en-tête de tableau | `__entete`, `__rang--tete` | Kalam 300, `#3d3d43` | 1,48 u | — |
| Marge (n°, compteur) | `__marge` | Kalam | 1,48 u (1,3 u en en-tête de tableau) | aligné à droite |
| Coordonnées d’un tableau | `__num` | Kalam | 1,55 u | −0,015 em |
| Invite, champs | `__invite`, `__champs` | Kalam 300, `#4a4a50` | 1,48 u | — |
| Case à remplir « ? » | `__vide` | Kalam 700, rouge | 1,5 u (en-tête 1,2 u, case 2 u) | — |
| Ruban de calque | `__ruban` | Kalam | 1,42 u | 3,2 u |
| Tête de page | `__tete` | Courier Prime 400, `--imprime` | 1,1 u × ki | 0,12 em |
| Folio | `__folio` | Courier Prime 700 | 1,3 u × ki | 0 |
| Mention imprimée (« QUESTION SUIVANTE ») | `__imprime` | Courier Prime 700, capitales | 1,1 u × ki | 0,08 em |
| Consigne | `__consigne` | Courier Prime 400, capitales | 1,1 u × ki | 0,05 em |
| Bouton (case imprimée) | `__bouton` | Courier Prime 700, capitales | 1,12 u × ki | 0,04 em |
| Tampon de notion | `__tampon` | Courier Prime 700, capitales, bleu | 1,18 u × ki | 0,07 em |
| Onglet d’index | `__onglet` | Courier Prime 400 (700 actif), capitales | 1,18 u (chiffre 1,45 u) | 0,08 em |
| Sources | `__sources` | Courier Prime 400 | 1,1 u × ki | 0,04 em |
| Frappe (bordereau, ligne saisie) | `__saisie`, `__rang--saisi` | Courier Prime 400 / 700 | 1,12 u × kf | 2,6 u |

### Lettrage des croquis (texte SVG)

Exprimé en unités du viewBox d’une page (500 × 667 ; 10 unités = 1 u), donc proportionnel à la
page comme l’écriture.

| Classe | Famille | Corps (unités de page) |
| --- | --- | --- |
| `__lettre` | Kalam 400, graphite | 15 × kt |
| `__lettre--petite` | Kalam | 13 × kt |
| `__lettre--fort` | Kalam 700 | 16 × kt |
| `__lettre--grand` | Kalam 700 | 20 × kt |
| `__lettre--nombre` | Kalam 700 | 92 (le nombre seul, étape 0) |
| `__lettre--frappe` | Courier Prime, `--frappe` | 12 × kt (13,5 avec `--fort`) |
| `__lettre--imprime` | Courier Prime, `--imprime`, 0,06 em | 11 × kt |
| `__lettre--halo` | contour `--papier` de 3,5 px sous le texte | — |

Quelques corps sont fixés dans les composants : cotes de courbes de niveau 11,2 ; numéros de
routes 11,5 ; nom du fleuve en III 12,5 ; niveaux des stations 16 (station principale) et 13,5 ;
lieux habités 16 / 14,5 / 12 selon le rang ; matrice 14 (12 en frappe) ; distance cotée en II 19 ;
numéros de croix 18 ; « ? » rouge 56.

### Règles

- Un registre par nature de l’information, jamais mélangés dans un même élément : **crayon**
  (Kalam) = observé ; **imprimé** (Courier Prime vert, capitales) = le formulaire et ses
  commandes ; **frappe** (Courier Prime sur blanc) = la donnée saisie ou calculée ; **tampon** =
  la notion.
- L’écriture s’aligne sur la réglure : interligne de 2,6 u, une ligne de texte par ligne imprimée.
  Un bloc manuscrit ne dépasse pas cinq lignes.
- Ponctuation française dans l’écriture : espace insécable avant « : », espace fine insécable
  avant « ? », apostrophe typographique ; la frappe garde des espaces ordinaires (machine).
- Les corps passent par `--ke`, `--ki`, `--kf`, `--kt` : pour agrandir un registre, on change le
  facteur, pas les corps.
- Plus petit corps autorisé : 1,1 u (13,7 px à 1440 × 900, 16,4 px à 1920 × 1080).

## Palette

Toutes les couleurs de rôle sont des propriétés de `.d-carnet` ; contrastes calculés selon WCAG
2.x sur le fond indiqué.

| Jeton | Valeur | Rôle | Contraste |
| --- | --- | --- | --- |
| `--papier` | `#e3ecd3` | Papier vert « repos des yeux » des deux pages ; onglet actif ; halo du lettrage | fond |
| `--papier-ombre` | `#cfdcbb` | Le pli (0,9 u à 55 %) et le coin corné | fond |
| `--regle` | `#8fb089` | Réglure et quadrillage imprimés (opacités 0,42 à 0,9 selon le trait) | 2,0:1, décor |
| `--filet` | `#c96a5a` | Filet de marge rouge de la page de gauche ; trait sous l’onglet actif | 3,0:1, décor |
| `--graphite` | `#2f2f33` | Mine de plomb : écriture, cadres, croquis, terre, focus | 10,9:1 sur papier |
| `--bleu` | `#2a5fa8` | Crayon bleu : l’eau (rives, hachures, niveau) ; encre du tampon de notion ; lecture n° 3 | 5,2:1 sur papier |
| `--rouge` | `#b23226` | Crayon rouge : remarques, doute (« ? »), second système (NAD27), décalage ; routes en III | 5,1:1 sur papier |
| `--imprime` | `#35603f` | Encre d’imprimerie verte du formulaire : têtes, consignes, boutons, sources, flèches des coins | 5,9:1 sur papier |
| `--ruban` | `#ece0b4` | Ruban-cache des calques (opacité 0,95 ; 0,5 si soulevé) | graphite 10,1:1 |
| `--blanc` | `#f9f9f3` | Papier de saisie : bordereau, lignes frappées | fond |
| `--frappe` | `#1b1b1e` | Encre de la frappe | 16,3:1 sur blanc |
| `--frappe-pale` | `#5f5f66` | Noms de champs, `NULL`, chevrons | 6,0:1 sur blanc |
| `--couverture` | `#c78a2c` | Plat de couverture qui dépasse à peine (anneau de 0,45 cqmin) | 4,4:1 sur bureau |
| `--bureau` | `#2b332f` | Le bureau sous le livre ; fond des onglets empilés | papier 10,6:1 |

Valeurs littérales hors jetons : `#8a5f1c` (tranche de la couverture, anneau de 0,6 cqmin) ;
`#3d3d43` (en-têtes, 8,8:1) et `#4a4a50` (invites, 7,2:1) ; onglets `#b7c7a3` (survol `#cbd8b8`)
avec texte `#22382a` (7,0:1) ; coin survolé `#b9c8a3` ; ruban survolé `#f6ecc6` ; ligne saisie
choisie `#fff`. Transparences : `rgba(255,255,255,0.14 à 0.7)` pour les cases et zones de prise ;
`rgba(47,47,51,…)` (graphite) pour les filets dessinés et les pointillés ; `rgba(27,27,30,…)`
(frappe) pour les filets du bordereau ; `rgba(53,96,63,0.14)` survol des boutons ;
`rgba(253,253,246,0.17)` (0,72 soulevé) pour le papier calque. Hachures : bleu à 0,5 (0,34 léger),
graphite à 0,38. Aplat de l’eau numérisée : bleu à 0,16. Grille du relief numérisé : graphite
`rgb(47,47,51)` en six opacités (0, 26, 58, 96, 138, 180 sur 255).

**Notes de contraste.** Les quatre encres de texte dépassent 4,5:1 sur le papier vert et sur le
blanc. La réglure (2,0:1) et le filet (3,0:1) sont décoratifs et ne portent aucune information.
Les boutons désactivés sont à 50 % (environ 2,2:1), exemptés mais lisibles. Un calque atténué au
survol d’un autre descend à 22 % d’opacité : c’est voulu (on regarde l’autre). Le sens ne repose
jamais sur la couleur seule : la ligne n° 2 est rouge **et** numérotée, le calque soulevé est barré
sur son ruban **et** décoché, la donnée saisie change de papier **et** de police.

## Rendu à main levée (`crayon.ts`)

Tout ce que l’arpenteur dessine passe par `crayon.ts`. Le tremblé est **déterministe** : chaque
appel reçoit une graine, et le générateur pseudo-aléatoire `alea(graine)` (mulberry32) redonne la
même suite de nombres, donc le même trait, à chaque rendu et sur chaque poste. Les unités sont
celles du viewBox de la page (10 unités = 1 u).

**Le principe.** `tremble(pts, { graine, amp = 0.9, pas = 9, ferme = false })` densifie la
polyligne (aucun segment plus long que `pas`), puis déplace chaque point d’un bruit lissé : une
dérive lente et un petit tremblement (`d = d × 0,55 + (aléa − 0,5) × amp × 1,5`, en x et en y).
Une ligne ouverte part exactement de son point de départ et s’en écarte progressivement (poids
`min(1, i/2, (n − 1 − i)/2 + 0,35)`) ; un anneau se referme sur lui-même. `lisse()` convertit les
points en courbes de Bézier (Catmull-Rom, tension 1/6), coordonnées arrondies au dixième.
`mainLevee = lisse ∘ tremble`.

| Primitive | Ce qu’elle dessine | Paramètres par défaut |
| --- | --- | --- |
| `trait(a, b, graine, amp = 0.7)` | Un trait « droit » tiré à la main : légèrement arqué (flèche ≤ min(2,2 ; 1,2 % de la longueur)), puis tremblé | `pas = max(10, l/6)` |
| `croix(c, r, graine)` | Croix en X (une position) | amp 0,5 |
| `croixDroite(c, r, graine)` | Croix + (repère de calage) | amp 0,35 |
| `cercle(c, r, graine, tours = 1.06)` | Cercle qui ne se referme jamais : départ au hasard, rayon qui dérive (≤ 7 %, max 1,3) et s’élargit, 6 % de recouvrement | `n = max(10, r × 0,55)` points |
| `triangle(c, r, graine)` | Station (trois traits) | amp 0,4 |
| `cadreMain(x, y, w, h, graine, depasse = 2.5)` | Cadre tiré à la règle… presque : les coins dépassent | amp 0,45 |
| `fleche(a, b, graine, taille = 7)` | Hampe + deux barbes à ±0,42 rad | amp 0,6 / 0,3 |
| `cote(a, b, graine, tique = 5)` | Ligne de cote à barres obliques (convention du croquis coté) | amp 0,5 / 0,3 |
| `hachures(x, y, w, h, { angle = −35, espacement = 7, graine, amp = 0.8 })` | Hachures parallèles couvrant un rectangle, espacement × (0,82 à 1,18) ; chaque hachure en deux ou trois coups (la main lève le crayon) ; coups < 8 omis | à découper par un `clipPath` |
| `croquis(traces, vue, { graine, ox, oy, tol = 1.2, amp = 0.8, pas = 10, ferme })` | Des géométries du plan, simplifiées (Douglas–Peucker) puis tremblées ; graine + 31 par trace | — |
| `sansBras(trace, gorge = 450, detourMax = 45000)` | Généralisation : coupe les bras étroits (affluents, darses) | m |
| `net(traces, vue, { ox, oy, tol = 1.2, ferme, marque = 2 })` | La même géométrie **numérisée** : segments droits, un carré par sommet ; renvoie `{ d, sommets, n }` | — |
| `carre(c, cote = 4)`, `triangleNet(c, r)` | Point et station numérisés | — |

**Main levée ou règle.** Trois natures de traits, jamais confondues :

1. **Imprimé** (exact, épaisseur constante `vector-effect: non-scaling-stroke`) : la réglure, le
   quadrillage, le filet de marge — l’œuvre du papetier (`ReglureGauche`, `ReglureDroite`).
2. **À main levée** (`crayon.ts`) : tout ce que l’arpenteur trace sur le terrain — cadres, échelle
   limnimétrique, courbe de marée, rives, rues, bâtiments, flèches, cotes, croix, cercles, nord,
   échelles graphiques, matrice, loupe, et chaque calque à l’état « croquis ».
3. **À la règle** (`net`, `carre`, `triangleNet`, croix de calage en `h12`/`v12`) : un calque à
   l’état « numérisé », c’est-à-dire ce qu’une couche vectorielle contient réellement. Le relief
   numérisé est une image matricielle (`image-rendering: pixelated`, une cellule de 300 m par
   pixel, six classes d’altitude).

**Épaisseurs.** `Tr` vaut 1,3 par défaut. Cadres 1,2 à 1,5 ; trait principal de l’eau 1,8 à 2 en
bleu ; croix de la position 2,2 à 2,4 ; tracés secondaires 0,8 à 1,2 ; rues et bâtiments 0,8 à 1,3
à 42-62 % d’opacité ; rappels tiretés 1 (`stroke-dasharray: 5 4`) ; tracés numérisés 0,7 à 1,4.

**Hachures.** L’eau est hachurée au crayon bleu, la terre (le quai) au graphite (48°, espacement
9). Angle et espacement changent d’un croquis à l’autre pour qu’on ne confonde pas deux dessins :
−8° (échelle), −28° et 11,5 (port, I), 58° et 7,5 (fleuve, I), −30° et 12 (port, II), 60° et 5,2
(région, III). Les hachures couvrent toujours un rectangle et sont **découpées** par la géométrie
(`clipPath`, règle `evenodd` pour les îles) ; elles ne sont jamais remplacées par un aplat, sauf à
l’état numérisé (aplat bleu à 16 %).

**Graines.** Chaque élément a sa graine, en plages par double page (I : 11 à 400 ; II : 500 à 640 ;
III : 1000 à 6510). Changer une graine change le trait ; ajouter un élément demande une graine
nouvelle, hors des plages existantes, pour ne pas reproduire un trait voisin.

## Espacement et unités

- **`u`** = 1 % de la largeur de la double page. Défini sur le livre (`--u: 1cqw`) et résolu chez
  ses descendants, le livre étant leur conteneur (`container-type: inline-size`,
  `container-name: carnet`). Une page mesure **50 u × 66,7 u** : c’est le viewBox `500 × 667` de
  chaque SVG de page (10 unités = 1 u). Quand les pages s’empilent, `--u: 2cqw` garde la page à
  50 u de large.
- **Livre** : `width: min(88cqw, 92cqh × 1,5)`, `aspect-ratio: 3 / 2`, centré sur le bureau
  (1242 × 828 px à 1440 × 900 ; 1490 × 994 px à 1920 × 1080).
- **Page de gauche** (réglée) : lignes tous les **2,6 u** (26 unités) de y = 64 à 640 ; double
  filet de tête (y = 61 et 64, le second plus fort) ; **filet de marge** rouge à x = 4,6 u ; cinq
  filets de colonne à 4,6 + 7,3 k u → une marge de 4 u et **six colonnes de 7,3 u**. La grille CSS
  `.d-carnet__corps` reproduit exactement cette réglure : origine (0,6 u ; 6,4 u), colonnes
  `4u + 6 × 7,3u`, rangées de 2,6 u, 22 rangées utiles.
- **Page de droite** (quadrillée) : carreaux de **1,15 u** (11,5 unités, `CARREAU`), origine
  (20, 60), 40 × 51 carreaux ; une ligne sur cinq plus marquée. `gx(i)` et `gy(j)` donnent les
  coordonnées du carreau ; les croquis s’y alignent et leur échelle s’écrit en tête de page.
- **Tête de page** : à 2,5 u du haut, de 5,4 u à 1,6 u des bords (2 u à droite) ; le folio de
  gauche se place dans la marge (−3,9 u).
- **Pli** : 0,9 u de `--papier-ombre` à 55 % de part et d’autre de la couture.
- **Gouttières** : 0,55 u de part et d’autre du texte dans une case, 0,5 u dans un tableau, 0,6 u
  dans le bordereau ; 0,7 u entre deux boutons.
- **Commandes** : bouton 2,2 u de haut ; coche 2 u ; zone de prise de la croix 4,6 u ; station
  touchable 3,6 u ; ruban 3 u de haut ; coin corné 4,4 u ; onglet 3,3 × 14 u (4,1 u actif).

## Mise en page

### Le livre

Le livre ouvert est posé sur le bureau (`--bureau`) ; la couverture ne se voit que par un liseré
(deux anneaux pleins en `box-shadow`). Les **onglets d’index** (I, II, III et leur titre court en
vertical) dépassent sur la tranche droite, à 5 u du haut ; l’onglet actif prend la couleur du
papier, s’élargit à 4,1 u et porte un trait rouge. Les **coins cornés** en bas de page (triangles
peints, sans découpe) tournent la page : ← en bas à gauche dès la page II, → en bas à droite
jusqu’à la page II. La double page (`Double`) numérote ses folios (1-2, 3-4, 5-6) et imprime en tête
« STATION · DATE · LECTURE · REMARQUES » à gauche et l’échelle du croquis à droite.

### I — Une valeur prend son sens (folios 1-2)

*Page de gauche.* Rangée 1 : titre. Rangées 2 à 7 : la ligne de relevé, trois bandes de trois
cases (chaque case = un en-tête sur une ligne, une valeur sur la suivante, deux colonnes de
large) ; seule la lecture « 4,38 » est écrite au départ, la prochaine case à remplir est un cadre
pointillé marqué d’un « ? » rouge. Marge : « n° 1 », puis le compteur « n/7 ». Rangée 8 : tampon de
la notion. Rangées 9-11 : remarque au crayon rouge. Rangées 12-14 : la lecture complète, entre
guillemets. Rangées 15-19 : **bordereau de saisie** sur papier blanc (`SAISIE → stations.csv`,
six champs en deux colonnes, `NULL` pour chaque case vide, une note de ce que la frappe a changé).
Rangée 20 : « QUESTION SUIVANTE » et la question au crayon rouge. Rangée 21 : rappel clavier.
Rangée 22 : « ▸ NOTER LA SUITE : … » (double filet) et « GOMMER ».

*Page de droite.* Huit étapes, trois croquis : 0 — le nombre seul, énorme, et un « ? » rouge ;
1-3 — l’échelle limnimétrique (4 carreaux = 1 m), le niveau d’eau au-dessus du zéro des cartes
coté à la main, puis la courbe de marée (1 carreau = 1 h) et son point ; 4-6 — le croquis du port
(1 carreau = 25 m), « station : par ici ? », les deux croix NAD83 / NAD27 et la case de référence ;
7 — le fleuve et ses cinq stations (1 carreau = 2 km), une flèche de flot et la liste des niveaux
d’aval en amont. Un croquis dépassé n’est pas effacé : il est **reporté en petit** au pied de la
page (ses traits gardent leur épaisseur, son lettrage s’efface au profit d’une légende à la main).

### II — Mêmes coordonnées, deux endroits (folios 3-4)

*Page de gauche.* Un tableau manuscrit calé sur les colonnes imprimées (`subgrid`) : n°, E (m),
N (m), système (deux colonnes), écart, « tombe ». Ligne 1 au graphite (NAD83), ligne 2 au crayon
rouge (NAD27), ligne 3 au crayon bleu (MTM 7, sur demande) ; la ligne « 1 bis », résultat du
calcul (grille NTv2), passe en frappe sur papier blanc. Rangées 7-12 : une note par ligne.
Rangée 13 : tampon ; 14-17 : remarque rouge ; 18-19 : la leçon, soulignée. Rangées 21-22 :
consigne imprimée et trois cases à cocher.

*Page de droite.* Le croquis du Vieux-Port en pleine page (40 × 42 carreaux, 1 000 m de large) :
rivage bleu et eau hachurée, rues et bâtiments au graphite pâle, repères nommés, nord, échelle
graphique 0-100-200 m. Chaque ligne du tableau devient une croix ; la croix n° 2 est cotée en
rouge jusqu’à la croix n° 1 ; la lecture MTM 7 part hors du croquis, en flèche bleue. La croix
n° 1 se glisse (poignée circulaire pointillée).

### III — Une carte, des couches (folios 5-6)

*Page de gauche.* Rangées 2-7 : l’inventaire des calques, du dessus vers le dessous (coche
« posé », nom, géométrie, mode, nombre, état « croquis » / « numérisé ») ; une ligne numérisée
passe en frappe sur blanc. Rangées 8-11 : le calque choisi, puis soit l’invite à le numériser,
soit son bilan frappé (entités, sommets, EPSG, champs). Rangée 12 : tampon ; 13-17 : remarque ;
18-19 : table d’attributs de la station touchée. Rangées 20-22 : calage du calque des stations
(trois boutons radio) et « TOUT POSER / SOULEVER », « TOUT NUMÉRISER ».

*Page de droite.* La feuille de base : un cadre de 460 × 307 unités, **quatre croix de calage**
aux intersections du quadrillage UTM et leurs coordonnées imprimées dessous ; au pied, à gauche, le
détail matriciel (6 × 4 cellules autour de la station, emprise reportée sur la carte) et l’échelle
graphique 0-10-20 km ; à droite, une **loupe** sur la croix du sud-est. Par-dessus, **cinq calques**
(`.d-carnet__calque`, 95,2 % × 49,8 % de la page) fixés chacun par un **ruban-cache** à bouts
déchirés : relief, hydrographie, routes, lieux habités, stations. Chaque calque reprend les croix
de calage à son encre ; si le calque des stations a été dessiné dans un autre système, il glisse
d’autant, ses croix virent au rouge et la loupe montre l’écart.

### Requêtes de conteneur

Le design se dimensionne sur le conteneur `scene` (cqw, cqh, cqmin), jamais sur la fenêtre.

| Condition | Ce qui change |
| --- | --- |
| `@container scene (max-width: 1100px)` | Les deux pages **s’empilent** : la racine défile (`overflow-y: auto`), livre de `min(94cqw, 740px)` de large, `--u: 2cqw`, chaque page en 3:4 ; le pli disparaît ; les onglets deviennent une barre horizontale **collante** en haut (fond `--bureau`, onglets de 3,4 u de haut, texte horizontal) ; les coins cornés disparaissent. |
| `@container scene (max-width: 520px)` | Facteurs de corps : `--ki: 1.42`, `--kt: 1.15`, `--kf: 1.2` (l’écriture reste à 1). Les consignes vont à la ligne ; le rappel clavier est masqué ; le bordereau de I gagne une ligne (rangées 15 à 20) pour que sa note tienne sur deux ; colonnes du bordereau 66 % / 34 % ; la question suivante passe en rangée 21. |
| `prefers-reduced-motion: reduce` | Aucune animation, aucune transition : tout est écrit d’emblée. |

## Règles de design

**À faire**

- Garder la double page réglementaire : mesures à gauche sur la réglure, croquis à droite sur le
  quadrillage. Tout se place sur la grille (`case_`, `marge`, `gx`, `gy`) ; rien ne flotte.
- Écrire l’échelle du croquis dominant dans la tête de la page de droite (« CROQUIS · 1 CARREAU =
  25 m ») et la garder vraie : si le cadre change de largeur, la tête change aussi.
- Donner à chaque couleur de crayon un seul sens : graphite pour l’observation, les cadres et la
  terre ; bleu pour l’eau ; rouge pour ce qui doute, corrige ou diverge (remarques, second système,
  écart). Le bleu du tampon est une encre, pas un crayon.
- Faire passer tout tracé de terrain par `crayon.ts`, avec une graine fixe ; et tout ce qui est
  numérisé par `net()` — à la règle, sommets marqués.
- Respecter les conventions de l’arpentage et de l’hydrographie : niveau rapporté au zéro des
  cartes, lignes de cote à barres obliques, flèche du nord « N », échelles graphiques tracées,
  système de référence écrit en toutes lettres et par son code EPSG, croix de calage de
  coordonnées connues, calques au ruban.
- Lettrer les croquis avec un halo de papier (`__lettre--halo`) dès qu’un mot croise un tracé.
- Faire de chaque commande une case imprimée du formulaire : filet de 1,5 px `--imprime`, fond
  transparent, capitales Courier Prime ; bascule `[ ]` / `[x]`, radio `( )` / `(•)`, état `☐` / `☑` ;
  l’action principale a un double filet, jamais un aplat.
- Montrer le passage à la donnée par un changement de support : la frappe sur papier blanc,
  `NULL` écrit en toutes lettres pour une case vide.

**À ne pas faire**

- Pas de cuir, de couture, de spirale, d’élastique, de signet, de trombone ou de punaise ; pas de
  taches (café, boue, pluie), de pages jaunies ou cornées au hasard ; **pas d’image de texture de
  papier** ni de grain. Le papier est un aplat ; le pli, un simple assombrissement à plat.
- Pas de dégradé, pas d’ombre portée, pas de coins arrondis, pas d’effet 3D de page qui tourne. Le
  seul relief est le liseré plein de la couverture.
- Pas de fond de carte en tuiles, d’imagerie ou d’ombrage : la carte est toujours un croquis ou un
  calque. Pas d’icônes, pas d’emoji, pas de quatrième crayon (vert, orange…), pas d’autre police
  manuscrite.
- Ne pas tracer à la main ce qui est imprimé (la réglure) ni ce qui est numérisé ; ne pas
  « numériser » au crayon.
- Ne pas écrire de longs paragraphes à la main (cinq lignes au plus), ni descendre sous 1,1 u.
- Ne pas animer autre chose que les gestes du carnet : écrire (0,55 s), frapper (0,5 s, 14 pas),
  tamponner (0,22 s), tracer (0,7 s), poser ou soulever un calque (0,5 s), reporter un croquis
  (0,7 s).
- Ne pas ajouter de légende, de panneau ou de fenêtre flottante hors des pages : tout ce qui se dit
  s’écrit dans le carnet.

## Composants réutilisables

| Fichier | Export | Rôle et propriétés |
| --- | --- | --- |
| `index.tsx` | `default Carnet({ exp, surExp })` | Le livre : double page de l’expérience `exp`, onglets (`aria-current="page"`), coins cornés, ← → au clavier. `DesignProps` (`moteur/design.ts`). |
| `commun.tsx` | `CARREAU` (11,5), `gx(i)`, `gy(j)`, `PAGE` (`{ l: 500, h: 667 }`) | Grille de la page de droite. |
| | `Ecrit({ children, couleur = "graphite" \| "rouge" \| "bleu", bloc = false, className, style })` | Texte au crayon, qui apparaît de gauche à droite. Changer sa `key` le réécrit. |
| | `Frappe({ children, className })` | Texte frappé (animation en 14 pas). |
| | `Tampon({ children, style })` | Tampon encreur bleu, encadré, incliné de −0,6°. |
| | `ReglureGauche()`, `ReglureDroite()` | Réglure imprimée (marge, six colonnes, lignes) et quadrillage. |
| | `Double({ folio, gauche, droite, teteDroite = "CROQUIS" })` | La double page : réglures, têtes, folios `folio` et `folio + 1`. |
| | `case_(ligne, col, etendue = 1, lignes = 1)`, `marge(ligne, lignes = 1)` | Placement sur la grille de la page de gauche (colonne 0 = marge). |
| `crayon.ts` | voir « Rendu à main levée » | `alea`, `simplifier`, `tremble`, `lisse`, `mainLevee`, `trait`, `croix`, `croixDroite`, `cercle`, `triangle`, `cadreMain`, `fleche`, `cote`, `hachures`, `versPage`, `touche`, `aire`, `croquis`, `sansBras`, `net`, `carre`, `triangleNet`. |
| `Exp1.tsx` | `Exp1()` | État : étape `n` de 0 à 7. Interne : `Croquis({ n })`, `construire()` (toute la géométrie, mémorisée), `Tr({ d, c, e = 1.3, tirets, o })` — un coup de crayon qui se trace (`pathLength = 1`), `teteCroquis(n)`, `reduire(boite, case)`. |
| `Exp2.tsx` | `Exp2()` | État : coordonnées de la croix n° 1, MTM, converti, dernière notion. Interne : `fond()` (croquis du port), `Tr` (sans tracé animé). |
| `Exp3.tsx` | `Exp3()` | État : calques posés (`useCouches`), calque choisi, survolé, calage A/B/C, station touchée, calques numérisés. Interne : `construire()`, `imageRelief()` (grille en canevas), `Tr`, `Net({ d, sommets, c, e = 0.9 })`. |
| `carnet.css` | — | Toutes les classes `.d-carnet__*`, images clés `d-carnet-*`. |

## Interaction et accessibilité

**Clavier**

| Touche | Où | Effet |
| --- | --- | --- |
| ← → | partout, sauf dans un contrôle à flèches (`[data-fleches]`, champ, `[role=slider]`, `[role=radio]`) | Page précédente, page suivante |
| ↓ / ↑ | I, pages côte à côte | Noter la suite / gommer. Quand les pages sont empilées (le carnet défile), ↑ ↓ font défiler. |
| Tab | partout | Cases « ? », boutons, onglets, coins, poignée, coches, noms et états des calques, rubans, stations |
| flèches | II, poignée de la croix n° 1 | Déplace la croix de 5 m ; avec Maj, de 50 m |
| flèches | III, groupe radio du calage | Système précédent / suivant (en boucle), focus itinérant |

**Remplir et gommer (I).** « Noter la suite » écrit l’en-tête puis la valeur de la case suivante,
change le croquis et frappe la case dans le bordereau ; la case à remplir est elle-même un bouton
« ? ». « Gommer » revient d’une étape. Les changements sont annoncés (`aria-live`) : tampon,
lecture, note de saisie.

**Glisser la croix (II).** La poignée est un `<button>` : glisser au pointeur (souris, doigt,
stylet ; capture du pointeur, `touch-action: none`) ou flèches du clavier ; la croix reste dans le
cadre. « Replacer » la remet sur la station. Son nom accessible donne E et N en mètres.

**Calques (III).** Le ruban ou la coche **pose** ou **soulève** un calque (le calque se replie
vers son ruban, le nom du ruban est barré) ; survoler un ruban ou une ligne de l’inventaire
atténue les autres calques. L’état « croquis » / « numérisé » se bascule par ligne ou d’un coup ;
numériser change le tracé, la ligne d’inventaire et le bilan. Les triangles des stations sont des
boutons (inactifs au clavier quand leur calque est soulevé) qui remplissent la table d’attributs.

**Accessibilité.** Les croquis sont des `role="img"` avec une description qui suit l’état ; les
tableaux manuscrits sont des `role="table"` ; bascules en `aria-pressed`, calage en `radiogroup`,
onglet courant en `aria-current`. Focus visible : **contour tireté de 2,5 px au graphite**, décalé
de 3 px (« entouré au crayon ») ; −4 px dans les coins cornés. Mouvement réduit : toutes les
animations et transitions sont coupées, les textes sont écrits d’emblée.

## Contrat de contenu

Le design lit dans `src/contenu/` et `src/moteur/` exactement les noms listés dans
`template.json` → `contratDeContenu`. Pour le faire fonctionner avec un autre contenu, il faut
fournir les mêmes noms avec les mêmes formes.

### `contenu/content.ts`

| Nom | Forme (types dans `content.ts`) | Ce que le design en lit |
| --- | --- | --- |
| `NumExperience` | `1 \| 2 \| 3` | — |
| `EXPERIENCES` | `Record<NumExperience, { titre, accroche, idee }>` | `titre` (titres, onglets, coins) |
| `ETAPES` | `Etape[]`, **exactement 8** (I est chorégraphiée étape par étape) | `id`, `question`, `ajout`, `concept`, `explication`, `lecture` |
| `MESURE` | objet | `valeur`, `valeurTexte`, `unite`, `date`, `dateISO`, `heure`, `fuseau`, `station`, `lat`, `lon`, `scr.epsg` |
| `maree(h)` | `(heures) => mètres` | la courbe de marée de 0 à 24 h |
| `AMBIGUITE_GEO` | `{ nad83, nad27: { lon, lat, x, y }, ecart, dE, dN, direction }` | `nad27.x/y`, `ecart` |
| `COORD` | `EN` (`moteur/geodesy.ts`) | position de départ de la croix n° 1 |
| `lectures(coord?)`, `Lecture`, `LectureId` | `Record<"A" \| "B" \| "C", Lecture>` | `position`, `x`, `y`, `ecart`, `direction`, `dE`, `dN`, `milieu`, `ou` |
| `NOTIONS_SCR` | `{ referentiel, projection, lecon, sig, echelle }` | remarques et leçon de II, remarque de III |
| `COUCHES`, `COUCHE`, `CoucheId` | `Couche[]` (5, du bas vers le haut), index par `id` ; ids **`relief`, `eau`, `routes`, `lieux`, `stations`** | `id`, `nom`, `modele`, `geometrie`, `nb`, `description`, `champs[].nom` |
| `NOTIONS_COUCHES` | `{ vectoriel, matriciel, superposition }` | remarques de III |
| `ligneStation(s)` | `(Station) => { station, niveau_m, date_heure, rive }` | table d’attributs |
| `nb`, `degres`, `distanceLisible` | formats français (espace fine en milliers, virgule décimale) | partout |

### `contenu/textes.ts`

Les textes et valeurs du scénario, tels que ce design les met en page, groupés par double page
(chaque export est commenté dans le fichier). Les légendes SVG faites de plusieurs morceaux sont
des tableaux (`Morceaux`) : chaque morceau devient un nœud de texte, comme dans le design d’origine
— les fusionner en une seule chaîne déplace quelques pixels.

| Double page | Exports |
| --- | --- |
| commun | `ONGLETS` (`{ n, chiffre, court }[]`), `NOM_FLEUVE`, `nomCourt(nom)` |
| I, page de droite | `TETES_1` (`{ echelle, port, fleuve }`), `HEURE_LECTURE` (7,5), `ECHELLE_1` (`{ unite, lecture, zero, niveau, heures[3], titreMaree }`), `PORT_1` (`{ centre: { dx, dy }, largeur, lieu, fleuve, parIci, ouIci, quelSysteme, reference }`), `FLEUVE_1` (`{ gorge, aireIleMin, flot: { de, vers }, legende, maree }`), `ETIQ_FLEUVE_1` (`Record<idStation, [dx, dy, ancre]>`), `REPORTS_1` (`{ echelle, port }`) |
| I, page de gauche | `CASES_RELEVE` (`CaseReleve[]`, 9 cases : `cle`, `bande`, `col`, `entete`, `valeur`, `eEntete`, `eValeur`), `SAISI`, `SAISIE_1` (`{ tete, etiquette, complet, nuls(k) }`), `enregistrement(n)` (2 colonnes × 3 champs `{ nom, valeur \| null }`), `noteSaisie(n)` (8 notes), `CONCLUSION_1` |
| II | `TETE_2`, `CADRE_2` (`{ centre, largeur, aireBatimentMin }`), `REPERES_2` (`Repere[]`), `CROQUIS_2` (`{ fleuve, cap, titre, echelle: { pas, etiquettes, unite }, etiquette(ecart), horsCroquis(ecart) }`), `TABLE_2` (`{ etiquette, entetes, scr: Record<LectureId, string>, scrCalcul(epsg), milieu, horsPage, memeLieu }`), `NOTES_2`, `TAMPONS_2`, `BOUTONS_2` |
| III | `CROIX_CALAGE` (`{ E: [ouest, est], N: [nord, sud] }`), `LEGENDE_CROIX`, `RUBANS` (`Record<CoucheId, { nom, x, angle }>`), `ETIQ_STATIONS_3` (**une entrée par station**, sans valeur de repli), `NUMEROS_ROUTES` (chaque numéro doit exister dans `region.routes[].ref`), `RELIEF_3` (`{ equidistance, cotees, classes[5] }`), `FLEUVE_3` (`{ texte, E, N, angle }`), `detailMatrice(pas)`, `LOUPE_3`, `ECHELLE_3`, `SOURCES_3`, `etiquetteStation(nom, niveau)`, `NOMS_INVENTAIRE`, `NOMS_CALAGE` (`A`, `B`, `C`), `CONSIGNE_CALAGE_3`, `TAMPONS_3`, `REMARQUE_CROQUIS_3`, `ATTRIBUTS_3` |

### Les données, par `moteur/geo.ts`

| Nom | Forme (types dans `geo.ts`) | Exigences du design |
| --- | --- | --- |
| `REGION` | `Emprise` (plan UTM 19N NAD83, m) | emprise du croquis du fleuve (I) et de la feuille de base (III), en 3:2 |
| `region` | `{ eau: PlanEau[], rivieres: Riviere[], routes: Route[], lieux: Lieu[] }` | `eau[0]` est **le fleuve** ; rivières nommées ; routes de classe `autoroute` et `principale` ; lieux de rang 1 à 3 |
| `relief` | `{ pas, nx, ny, altitudes, courbes: { h, lignes }[] }` | courbes multiples de `RELIEF_3.equidistance` ; grille autour de la station (6 × 4 cellules) |
| `port` | `{ eau: Trace[][], rues: { principale, collectrice, locale }, batiments: Trace[] }` | grande échelle autour de la station (I et II) |
| `stations`, `stationVQ` | `Station[]` (`id`, `nom`, `rive`, `niveau`, `lon`, `lat`, `x`, `y`) ; la station mise en scène (`ID_STATION_PRINCIPALE`, `donnees.ts`) | cinq stations (légende en deux colonnes de trois) |
| `vue`, `cadre`, `chemin`, `cellule`, `Trace`, `Vue` | outils plan → page | — |

Et de `moteur/geodesy.ts` : `SCR` (ids `UTM19_NAD83`, `UTM19_NAD27`, `MTM7_NAD83`), `lire`,
`exprimer`, `versPlan`, `distance`, `EN` ; de `moteur/hooks.ts` : `useGlisser`, `pasClavier`,
`useCouches`.

## Libellés propres au design

Ces libellés appartiennent à l’appareil du carnet ; ils restent dans `src/design/` et valent pour
n’importe quel relevé.

- **Imprimé sur le carnet** : « STATION · DATE · LECTURE · REMARQUES », « CROQUIS » (tête par
  défaut), « CROQUIS · CALQUES SUPERPOSÉS », « QUESTION SUIVANTE », « RELEVÉ COMPLET »,
  « ↓ noter · ↑ gommer · ← → pages », « Glissez la croix n° 1 · clavier : flèches (Maj × 10) ».
- **Commandes** : « Noter la suite » (suivi de « : » et de l’ajout de l’étape), « Gommer »,
  « Replacer », « Tout poser », « Tout soulever », « Tout numériser » ; états « croquis » /
  « numérisé » ; « ✓ » / « – » des coches ; préfixes CSS « ▸ », « [ ] » / « [x] », « ( ) » / « (•) »,
  « ☐ » / « ☑ », « › ».
- **Écrit au crayon** : « ? » (case à remplir, et le point d’interrogation du croquis 0), « n° 1 »,
  le compteur « n/7 », « Rem. : », « → », les guillemets de la lecture, « N » (nord), les numéros
  de ligne « 1 », « 2 », « 3 », « 1 bis », « = 1 bis », « — », le préfixe de note « 1 — », « ○ ».
- **Inventaire des calques (III)** : « posé », « Calque », « Géométrie », « Mode », « Nombre »,
  « État » ; « champs : … » ; le bilan « cellules · nx × ny = … · pas … m · EPSG:… » et
  « … · n entités · n sommets · EPSG:… » ; « Tracé à main levée : ni sommets relevés, ni table
  d’attributs. Cochez sa case « croquis » pour le numériser. » ; « croix de calage, à la loupe ».
- **Noms accessibles** : « Pages du carnet », « Page précédente : … », « Page suivante : … »,
  « Page de gauche : mesures », « Page de droite : croquis », « Noter : … », « Noter l’en-tête de la
  colonne : … », « Croquis de terrain, étape n sur 7 : … », « Croix n° 1, E … m, N … m. Glisser pour
  déplacer ; flèches du clavier : 5 m, avec Maj : 50 m. », « Inventaire des calques, du dessus vers
  le dessous », « Calques : poser ou soulever », « Calque n, … : posé — le soulever » (et variantes),
  « Couche numérisée : … », « Feuille de base et n calques posés sur 5 : … », `NULL`.

## Réutiliser ce modèle

### a) Même scénario, autres données

Le scénario (une valeur, une station, deux systèmes, cinq couches) reste ; la région change.

1. Dans `outils/fabriquer-donnees.mjs`, modifier les emprises `REGION` (3:2, pour le croquis du
   fleuve et la feuille de base) et `PORT` (grande échelle autour de la station), en mètres
   UTM 19N NAD83, puis la liste `STATIONS` (identifiant, nom, position approximative, niveau
   d’exemple, rive ; les positions sont accrochées au rivage, celle marquée `port: true` au rivage
   détaillé du port) et, au besoin, les noms d’autoroutes (`NOMS`).
2. `npm run donnees` : télécharge les tuiles OpenStreetMap (Shortbread) et Terrarium (mises en
   cache dans `outils/.cache/`), reprojette, simplifie et réécrit `src/contenu/donnees/*.json`. Il
   faut les dépendances facultatives du `package.json`, le réseau, et une version de Node qui
   exécute directement le TypeScript (22.18 ou plus récente) : l’outil importe `geodesy.ts`.
3. Dans `src/contenu/donnees.ts` : `ID_STATION_PRINCIPALE`, `LIEUX_REPERES` (lieux promus au
   rang 3), `ATTRIBUTION_DONNEES`.
4. Dans `src/contenu/content.ts` : `MESURE` (date, heure, fuseau), les textes d’`ETAPES` et de
   `LECTURES` qui nomment des lieux, `maree()` (elle doit passer par la valeur à l’heure de la
   lecture, `HEURE_LECTURE` dans `textes.ts`), les exemples de `COUCHES`.
5. Dans `src/contenu/textes.ts` : noms de lieux, repères et leurs positions, décalages
   d’étiquettes par identifiant de station, flèche du flot, croix de calage (des intersections
   rondes du quadrillage dans `REGION`), numéros de routes, cadres (`PORT_1`, `CADRE_2`) et têtes
   d’échelle si la largeur change, classes d’altitude et équidistance, sources.
6. `npm run build`, puis vérifier les trois pages et les huit étapes de I.

Hors du fuseau UTM 19 ou loin de Québec, il faut aussi adapter `moteur/geodesy.ts` (le plan de
dessin est UTM 19N NAD83) et remplacer `donnees/ntv2-extract.json`, un extrait de la grille NTv2 de
RNCan qui couvre seulement −72,0° à −70,4° de longitude et 46,4° à 47,3° de latitude ; l’outil de
données ne le régénère pas.

### b) Monter le design dans une autre application React

Copier `src/design/`, `src/moteur/` et `src/contenu/` côte à côte (le design importe
`../moteur/…` et `../contenu/…`), installer `react`, `react-dom`, `@fontsource/kalam` et
`@fontsource/courier-prime`, puis :

```tsx
import Carnet from "./carnet/design/index";

<div style={{ position: "relative", height: "100vh", containerType: "size", containerName: "scene" }}>
  <Carnet exp={exp} surExp={setExp} />
</div>
```

- **Conteneur** : une taille définie dans les deux sens, `container-type: size` et
  `container-name: scene` (le nom est exigé par les requêtes `@container scene`), et un
  positionnement (`relative`, `absolute` ou `fixed`) : la racine `.d-carnet` est en
  `position: absolute; inset: 0`. C’est ce que fournit `src/scene.css`.
- **Polices** : importées par `design/index.tsx` ; le paquet doit traiter les imports CSS et les
  fichiers de police (Vite, webpack et Next le font).
- **TypeScript et paquet** : les données sont importées avec `with { type: "json" }` et certains
  imports portent l’extension `.ts` : `resolveJsonModule` et `allowImportingTsExtensions` (avec
  `noEmit`), et un outil qui comprend les attributs d’import.
- **CSS** : tout est préfixé — classes `.d-carnet` et `.d-carnet__*`, images clés `d-carnet-*`,
  propriétés personnalisées déclarées sur `.d-carnet` ; seule règle à faible spécificité :
  `:where(.d-carnet) button`. Une feuille globale de l’hôte (`button`, `svg`, `p`) peut tout de
  même s’y appliquer : la neutraliser sous `.d-carnet` au besoin.
- **Une seule instance par document** : les SVG portent des identifiants globaux (`carnet1-…`,
  `carnet2-…`, `carnet3-…`) et le design écoute ← → (et ↑ ↓ en I) sur `window` tant qu’il est monté.
- La navigation appartient à l’hôte : `surExp(n)` est appelé par les onglets, les coins et le
  clavier ; à l’hôte de mettre `exp` à jour.

### c) Un nouveau sujet

À garder tel quel : le livre (`index.tsx`), `commun.tsx` (double page, réglures, `Ecrit`, `Frappe`,
`Tampon`, grille `case_` / `marge` / `gx` / `gy`), `crayon.ts` en entier, `carnet.css`, les quatre
registres (crayon, imprimé, frappe, tampon), le sens des trois crayons et la mise en page type de
la page de gauche (titre en rangée 1, tampon de notion, remarque rouge, consigne en rangée 21,
commandes en rangée 22). Trois mécanismes se transposent à d’autres relevés de terrain
(affleurement géologique, placette forestière, station hydrométrique, levé de bâtiment) : la ligne
de relevé qui se remplit case par case, le bordereau de saisie où l’observation devient un
enregistrement (avec ses `NULL`), et la feuille de base à croix de calage sous des calques à
numériser.

À réécrire : la chorégraphie des croquis de `Exp1.tsx` (échelle limnimétrique, marée, port,
fleuve, liée aux huit étapes), la géométrie de `Exp2.tsx` (lectures A, B, C, conversion NAD27) et
le dessin propre à chaque couche dans `Exp3.tsx` (`contenu()` traite les cinq `CoucheId` un par un),
ainsi que `content.ts`, `textes.ts` et les données.

## Limites connues

- **Téléphone (390 × 844).** Les pages s’empilent sur 367 px de large ; il faut faire défiler
  chaque double page (deux pages de 490 px). L’écriture tombe à 11,9 px et la plupart des textes
  sont sous 12 px (8,2 px pour les cotes de courbes de niveau en III, 9,5 à 9,9 px ailleurs). Les
  boutons ne font que 2,2 u, soit 16 px de haut. En II, la troisième case, « Replacer », sort de la
  page et est coupée. En III, la ligne des coordonnées des croix touche les bords de la page.
  Utilisable pour consulter, pas pour enseigner.
- **De 521 à 1100 px.** Pages empilées, livre limité à 740 px : chaque page fait près de 990 px de
  haut. ↑ ↓ font alors défiler au lieu de noter et gommer (← → tournent toujours les pages).
- **Juste au-dessus de 1100 px.** La double page reprend sa place mais petite : à 1101 × 800,
  l’écriture fait 15,7 px et l’imprimé 10,7 px. Le design est pensé pour 1440 × 900 (écriture à
  20 px, plus petit texte à 13,7 px) et 1920 × 1080 (24 px et 16,4 px).
- **Sources tronquées.** La ligne de sources de III est coupée par des points de suspension à
  toutes les tailles : « NIVEAUX : EXEMPLE » n’est jamais visible. Raccourcir `SOURCES_3` au besoin.
- **Couplage au scénario.** I suppose huit étapes et un enregistrement de six champs ; la légende
  du fleuve suppose cinq stations et un aval à l’est (tri par abscisse décroissante) ; `region.eau[0]`
  doit être le fleuve ; III suppose les cinq `CoucheId` et plante si une station n’a pas d’entrée
  dans `ETIQ_STATIONS_3` ou si un numéro de `NUMEROS_ROUTES` n’existe pas. Restent dans le design,
  parce qu’ils sont la géométrie du dessin plutôt que du contenu : l’échelle limnimétrique de 0 à
  6 m et son quai à 5,45 m, l’axe de marée de 0 à 24 h, les amorces de graduation (0,001° et
  0,002° autour de la station), le bloc matriciel de 6 × 4 cellules, la loupe sur la croix sud-est,
  les graines.
- **Écriture manuscrite.** Kalam se lit moins bien de loin et sur de longs textes ; le
  skeuomorphisme est un risque assumé (il peut distraire ou paraître nostalgique).
- **Rendu côté client.** La grille du relief numérisé est dessinée dans un `<canvas>` au moment
  du rendu ; le design n’est pas prévu pour le rendu serveur.
- **Rendu SVG.** Fusionner les morceaux d’une légende (`Morceaux`, `textes.ts`) en une seule
  chaîne change légèrement la mise en forme du texte.

## Licences

- **Données géographiques** : © les contributeurs d’OpenStreetMap, sous licence ODbL (tuiles
  vectorielles Shortbread) — géométries de la région et du port.
- **Relief** : tuiles Terrarium (Mapzen, AWS Open Data), issues du MNT du Canada de RNCan et de
  SRTM.
- **Transformation NAD27 → NAD83** : extrait rééchantillonné à 0,1° de la grille NTv2 nationale
  de Ressources naturelles Canada.
- **Polices** : Kalam (Indian Type Foundry) et Courier Prime (Quote-Unquote Apps), sous SIL Open
  Font License 1.1, distribuées par Fontsource.
- **Niveaux d’eau** : valeurs d’exemple, plausibles mais non mesurées (pédagogie). Positions,
  distances et transformations sont calculées.
