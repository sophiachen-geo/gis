# Refonte « Rosemont » du Cours 1

Ce dossier contient deux livrables faits dans une conversation Claude (pas dans ce dépôt) le 29 et le 30 novembre 2026. Ils remplacent les artefacts publiés à partir de ce dépôt (le module `src/modules/drs` et la galerie) :

| Dossier | Contenu | Artefact publié |
| --- | --- | --- |
| `cours/` | Le cours complet, une seule page autonome (`index.html` + `assets/`) | « Cours 1 : Les données à référence spatiale dans un contexte de SIG » (slug `bd18a916-1b29-4c74-95bd-79f2e78da551`) |
| `schema/` | Le grand schéma interactif seul | « Données à référence spatiale » (slug `7b7c7c1c-5279-4d3d-ab19-8e2667b8fae9`, qui contenait la galerie des 8 directions ; copie identique : `c8702dff-608c-453e-88bf-d1c4b0297446`) |
| `source/` | Les fichiers qui génèrent `cours/index.html` | — |
| `analyse/` | Les scripts du calcul des distances (référence ; ils lisaient des données brutes absentes du dépôt) | — |

Ouvrir `cours/index.html` dans un navigateur suffit : aucun service externe n'est appelé (la page `schema/` charge la police Overpass depuis Google Fonts).

## Ce qui change par rapport au module

- **Un seul exemple réel, appliqué à chaque étape.** La SQDC évalue trois adresses près du Collège de Rosemont (6400, 16e Avenue) et de l'École secondaire Rosemont (3737, rue Beaubien Est). Critère : *Loi encadrant le cannabis*, RLRQ, c. C-5.3, art. 33 (150 m par une voie publique, depuis les limites du terrain, à Montréal). La borne d'incendie, le Vieux-Port et le terrain riverain fictif ne sont plus des exemples.
- **Six sections** : introduction (mise en situation, rappel du précours, objectifs), quatre sections qui suivent les quatre étapes du grand schéma, conclusion. Onglets à part : Glossaire, Références, Résumé PDF (une page imprimée), Présenter (14 diapositives, environ 8 min, avec notes).
- **Aucun devoir.** La conclusion montre comment la référence spatiale a résolu le problème et dresse l'inventaire des 13 données du projet (11 à référence spatiale, dont 4 produites par l'analyse).
- **Le grand schéma est dans le cours** : en entier à l'accueil, dans l'introduction et dans la conclusion (bascule « Les concepts / L'exemple de Rosemont »), et en tranche numérotée au début des sections 1 à 4.
- **Terminologie usuelle.** Les étiquettes « données formalisées », « contextualisées », « structurées et harmonisées » sont retirées. On garde : donnée, quatre axes d'une même donnée (contenu, référencement, représentation, documentation), donnée à référence spatiale, donnée géographique, données vectorielles et matricielles, base de données géographiques (OQLF), données dérivées, information dérivée.
- **Deux figures ramenées de la version précédente, réécrites sur l'exemple** :
  - « Une valeur prend son sens » : 70 (distance réelle entre l'intersection Beaubien / 16e Avenue et le local C) gagne une unité, une direction, un repère, un ancrage, une date, un contenu ;
  - « Mêmes nombres, autre système » : X 298 245, Y 5 046 452 lus en NAD83 / MTM 8, NAD27 / MTM 8 (≈ 220 m, calcul approché sans la grille NTv2), MTM 7 (234 km), UTM 18 N (312 km), latitude et longitude (impossible). Suivi des composantes minimales d'une position.
- **Mini-SIG « SIG déconstruit »** (`source/cycle.js`, `source/cycle.css`) : l'écorché d'un logiciel de SIG (liste des couches, table d'attributs, canevas, chaîne de traitement, barre d'état), appliqué à Rosemont sur les données de `map.json`, une vue par étape du schéma, en cycle, avec à côté la lecture de l'étape : ce qu'on fait, le rôle de la référence spatiale, ce que son exploitation permet, ce qui distingue ces données. Intégré et cliquable au début des sections 1 à 4 (ouvert à l'étape de la section), dans la diapositive 13 « Le cycle, dans un SIG » (mise en page compacte) et sur la page du schéma seul. Polices IBM Plex Sans et Mono embarquées dans `cours/assets/` (SIL Open Font License 1.1, `IBM-Plex-OFL.txt`).
- **Design** : la feuille de style de la version précédente (`cours/assets/module.css`, classes `pl-*` et `dp-*`), complétée par `source/extra.css` (pleine largeur, grilles équilibrées calculées en JS, tableaux titrés, pastilles). Les 16 photos et leurs crédits sont conservés.

## Résultats de l'exemple

| Adresse | Vol d'oiseau (école / collège) | Voies publiques (école / collège) | Résultat |
| --- | --- | --- | --- |
| A · 6556-6558, 15e Avenue | 116 / 145 m | 205 / 163 m | Respecte le critère |
| B · 3539-3543, rue Beaubien Est | 143 / 32 m | 158 / 32 m | Trop près du Collège |
| C · 3585, rue Beaubien Est (local vacant, 2024) | 73 / 22 m | 78 / 23 m | Trop près des deux |

Réutilisation : les mêmes grilles classent 17 des 27 locaux commerciaux de la carte à 150 m ou plus des deux terrains (13 à vol d'oiseau).

## Présentation PowerPoint

`presentation/cours1-donnees-reference-spatiale.pptx` : mini-cours « Les données à référence spatiale et leur exploitation dans un SIG », 18 diapositives, 7 min. Les notes de chaque diapositive contiennent le discours oral de l'enseignante, mot pour mot, avec la plage de temps (0:00 – 0:25, etc.) et les consignes de jeu (« laisser quelques secondes… »). Les diapositives donnent les repères : la question posée aux étudiants à chaque étape (bulle grise), mots-clés, schémas, fil conducteur 1 → 4 en haut à droite. Comme le discours, elles utilisent un **scénario fictif** (deux commerces, une école secondaire ; 100 m à vol d'oiseau, 120 et 240 m par les voies publiques ; seul B satisfait au critère) et se terminent par un devoir : elles ne reprennent pas les données réelles de Rosemont du cours en ligne. Générateur : `source/pptx/presentation.cjs` (pptxgenjs, react-icons, sharp ; photos et crédits de `cours/assets/`).

## Données et méthode

Sources : Ville de Montréal (Géobase, voirie : chaussées, trottoirs, intersections, bâtiments 2D 2016, adresses ponctuelles, unités d'évaluation foncière, occupation commerciale 2024) et ministère de l'Éducation (localisation des établissements d'enseignement, mise à jour du 2 juillet 2024). Les données brutes ont été lues depuis le miroir GitHub `5nguy/opendata`.

- **Terrains.** École : l'îlot complet (faces de la Géobase) moins chaussées et trottoirs, 49 000 m² (46 389 m² au rôle). Collège : son îlot découpé selon le bâtiment le plus proche entre les six unités du rôle, 43 122 m² (45 947 m² au rôle). Ce sont des estimations, pas le cadastre.
- **Distance par les voies publiques.** Union des chaussées (rues et ruelles), intersections et trottoirs, rastérisée à 0,5 m ; propagation par marche rapide (`scikit-fmm`) depuis les cellules du terrain ; chaque adresse est rattachée à la cellule de voie publique la plus proche. Voir `analyse/grid.py`.
- **Systèmes.** Tout en NAD83 / MTM 8 (EPSG:32188). Les jeux reçus en NAD83 (SCRS) / MTM 8 ont été superposés sans correction.
- **Autres établissements.** Tous ceux du fichier du ministère à moins de 600 m ont été vérifiés : aucun autre n'a son terrain ou son îlot à moins de 150 m des adresses à vol d'oiseau.

Limites à garder en tête : marges minces (B dépasse 150 m de 8 m pour l'école, A de 13 m pour le collège), ruelles traitées comme voies publiques (sans elles, les résultats ne changent pas), une même adresse à 3,9 m d'elle-même d'un jeu à l'autre.

## Reconstruire la page

```bash
cd refonte-rosemont/source
python3 build.py   # écrit ../cours/index.html et ../schema/index.html
```

Ne jamais modifier `cours/index.html` ni `schema/index.html` à la main : les deux sont réécrits à chaque build. Le schéma seul est assemblé à partir de `source/schema_page.html` avec les mêmes `schema.js` et `schema.css` que le cours, pour que les deux versions ne divergent pas. La page du schéma seul pose l'exemple en problème, puis le résout dans un mini-SIG « SIG déconstruit » (`source/cycle.js`, `source/cycle.css`, données de `map.json`) : une vue par étape du schéma — liste des couches, table d'attributs, canevas, chaîne de traitement, barre d'état — en cycle.

`build.py` assemble les sections (`gen_s0.py` à `gen_s5.py`, `gen_res.py`, gabarits dans `gen_parts.py`), le schéma (`schema.js`, `schema.css`), les cartes et figures (`map.js`, `figs.js`, données `map.json` et `zoomgrid.json` en coordonnées de page : x = X − 297 930, y = 5 046 900 − Y), le glossaire et les références (`content.js`), la présentation (`slides.js`) et la logique (`app.js`).

## Publication

- **GitHub Pages** (une fois activé dans Settings → Pages, source : cette branche, dossier racine) : chaque push republie `refonte-rosemont/cours/` et `refonte-rosemont/schema/`. Le fichier `.nojekyll` à la racine du dépôt fait servir les fichiers tels quels.
- **Artefacts claude.ai** : seulement sur demande. Cours → `bd18a916-1b29-4c74-95bd-79f2e78da551` (`index.html` et `assets/`) ; schéma → `7b7c7c1c-5279-4d3d-ab19-8e2667b8fae9` (`index.html`). Relire la version en ligne avant de republier.

## Suite possible dans ce dépôt

- Porter cette version dans le module Vite (`src/modules/drs`) ou la servir telle quelle, au choix.
- Refaire le cas NAD27 avec la grille officielle NTv2 de Ressources naturelles Canada (le module en a déjà un extrait, `ntv2-extract.json`).
- Remplacer les terrains estimés par les lots du cadastre si on y a accès.
