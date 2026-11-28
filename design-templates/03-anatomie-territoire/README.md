# Anatomie du territoire — plan, coupe, axonométrie

**Identifiant :** `tpl-anatomie-territoire` · **Direction :** 3 · **Classe racine :** `.d-geometral` · **Entrée :** `src/design/index.tsx`

Une donnée à référence spatiale dessinée comme on dessine un bâtiment ou un paysage : en
**plan**, en **coupe** et en **axonométrie**, sur une feuille de carton gris avec son cartouche.
Les trois vues sont des projections de la même réalité et le prouvent par des **lignes de
rappel** : le plan et la coupe partagent la même échelle des longueurs et le même axe, si bien
qu’un trait vertical relie le même point dans les deux. L’étudiant ne clique pas sur des
boutons, il manipule l’appareil du dessin : il déplace un **trait de coupe** et le profil du
terrain se redessine ; il promène un **fil à plomb** qui perce les cinq couches de la région ;
il règle l’**exagération** d’une coupe à travers la Terre. Le modèle est propre à la géomatique
parce qu’il fait exister ce que les cartes cachent : la **verticale** (un niveau d’eau n’a de
sens que mesuré depuis un zéro, le zéro des cartes), la **géométrie des référentiels** (deux
ellipsoïdes, deux centres, un même arc de méridien qui ne s’arrête pas au même endroit) et la
**superposition des couches** dans un même système de référence. Tout ce qui est position,
distance ou altitude est calculé dans un vrai plan de coordonnées (UTM 19N NAD83, en mètres) ;
ce que les données ne connaissent pas — le fond du fleuve — est dessiné en tirets et dit « non
levé ».

> Noms historiques : le dossier d’origine est `src/designs/08-geometral/`, la feuille de style
> `geometral.css` et la classe racine `.d-geometral` (« géométral » : le dessin en vraie
> grandeur). L’en-tête de `Exp2.tsx` parle encore de « feuille G-02 ». Ces noms sont conservés
> pour que le modèle reste identique, pixel pour pixel, à l’original.

## Aperçu

![Les trois feuilles : AT-01 coupe A–A′, AT-02 coupe terrestre et plan, AT-03 axonométrie éclatée](apercu/apercu.jpg)

| Feuille | Bureau (1440 × 900) | Classe (1920 × 1080) |
| --- | --- | --- |
| AT-01 · Coupe A–A′ — *Une valeur prend son sens* | [1-bureau](apercu/1-bureau.jpg) | [1-classe](apercu/1-classe.jpg) |
| AT-02 · Coupe terrestre et plan — *Mêmes coordonnées, deux endroits* | [2-bureau](apercu/2-bureau.jpg) | [2-classe](apercu/2-classe.jpg) |
| AT-03 · Axonométrie éclatée — *Une carte, des couches* | [3-bureau](apercu/3-bureau.jpg) | [3-classe](apercu/3-classe.jpg) |

## Démarrer

```bash
npm install
npm run dev      # serveur de développement Vite
npm run build    # vérification TypeScript (tsc --noEmit) puis construction dans dist/
```

Ouvrir l’adresse indiquée, puis ajouter `#1`, `#2` ou `#3` pour choisir la feuille (la coquille
`src/main.tsx` lit et réécrit ce fragment). Autres scripts : `npm run typecheck`, `npm run preview`,
`npm run donnees` (régénère les données de la région, voir « Réutiliser ce modèle »).

## Structure des fichiers

```
src/
  design/                 le design (ne contient plus de texte du scénario)
    index.tsx             la feuille : cadre, corps, cartouche, trièdre des vues, navigation ← → ; composant par défaut
    Exp1.tsx              feuille AT-01 : détail du quai, plan, coupe A–A′ du territoire, axonométrie des stations, huit étapes
    Exp2.tsx              feuille AT-02 : coupe méridienne aux deux ellipsoïdes ou coupe le long du parallèle, plan du port
    Exp3.tsx              feuille AT-03 : axonométrie éclatée des cinq couches, fil à plomb, coupe B–B′ éclatée, petit plan
    outils.tsx            vocabulaire du dessin : tailles, cotes, repères, titres de vue, échelles, nord, notes, matrice axonométrique
    coupes.ts             couper les données le long d’une droite N = constante : rives, profil, routes, lieux, rangée de relief, teintes
    geometral.css         jetons, feuille, notes, cartouche, commandes ; tout est préfixé par .d-geometral
  moteur/                 la logique, sans style ni texte du scénario
    geodesy.ts            ellipsoïdes (GRS 80, Clarke 1866), Mercator transverse, systèmes (UTM 19, MTM 7), NAD27 ↔ NAD83 (NTv2)
    geo.ts                fond régional (eau, routes, lieux, relief, stations), vues plan → écran, requêtes spatiales, altitude()
    hooks.ts              useTaille, useGlisser, pasClavier, useCouches (et useAnime, non utilisé ici)
    design.ts             DesignProps : { exp, surExp }
  contenu/                le contenu d’exemple — la partie à remplacer
    content.ts            textes du module (MODULE, EXPERIENCES, ETAPES, LECTURES, NOTIONS_*, COUCHES), VALEUR, marée, formats
    textes.ts             textes et réglages du scénario tels que le design les affiche, groupés par feuille
    donnees.ts            branchement des données ; LIEUX_REPERES, ID_STATION_PRINCIPALE, ATTRIBUTION_DONNEES
    donnees/*.json        region, port, relief, stations (générés), ntv2-extract (extrait de grille NTv2)
  main.tsx                coquille minimale : monte le design dans .scene, choix de la feuille par #1 #2 #3
  scene.css               les deux règles que tout conteneur d’accueil doit fournir
outils/fabriquer-donnees.mjs   régénère donnees/region|port|relief|stations.json pour une autre région
template.json · jetons.json · apercu/
```

## Typographie

Une seule famille : **Jost**, une géométrique inspirée de Futura, en capitales espacées à la
manière des cartouches de plans. Paquet `@fontsource-variable/jost` (version 5.3), importé par
`src/design/index.tsx` : axe `wght` 100–900, style droit seulement (l’italique n’est pas chargé ;
`em` et `i` sont remis en romain). Pile déclarée : `"Jost Variable", "Jost", "Futura",
"Century Gothic", sans-serif`. Graisses employées : **300** (lecture d’une couche retirée de la
pile), **400** (texte, question, champs du cartouche), **500** (étiquettes `Cap` par défaut,
lecture, titres du cartouche), **600** (titres de vue, boutons, emphase, chiffres des repères).
Rien au-dessus de 600.

Deux échelles parallèles, calculées sur la même largeur de scène `W` : les jetons CSS en `cqw`
(texte HTML) et `tailles(W)` dans `outils.tsx` (texte SVG). Elles coïncident (0,86 cqw = W × 0,0086).

| Rôle | Jeton | Valeur | 1440 px | 1920 px |
| --- | --- | --- | --- | --- |
| Plus petit texte : notes de dessin, graduations, champs du cartouche, sources | `--t-min` · `t.min` | `clamp(13px, 0.86cqw, 17.5px)` | 13 | 16,5 |
| Étiquettes en capitales : rang, concept, boutons, plaques, règles | `--t-lab` · `t.lab` | `clamp(13px, 0.92cqw, 18.5px)` | 13,2 | 17,7 |
| Texte courant (taille de base de la racine), renvois | `--t-txt` | `clamp(15px, 1.08cqw, 21px)` | 15,6 | 20,7 |
| Lecture de la donnée, explication, sorties des règles, nomenclature | `--t-lect` | `clamp(18px, 1.26cqw, 25px)` | 18,1 | 24,2 |
| Question, coordonnées E / N | `--t-quest` | `clamp(22px, 1.9cqw, 38px)` | 27,4 | 36,5 |
| Titre du dessin (h1) et numéro de feuille | — | `clamp(20px, 1.75cqw, 34px)` (15 px sous 520 px) | 25,2 | 33,6 |
| Cotes et titres de vue (SVG) | `t.cote` | `borne(15, W × 0,0115, 23)` | 16,6 | 22,1 |
| Cote principale (la valeur) | `t.hero` | `borne(30, W × 0,03, 60)` | 43,2 | 57,6 |

La cote principale du détail vaut `t.hero × 0,86` en grand format (× 0,74 si le dessin est serré),
agrandie × 1,6 en graisse 400 aux étapes 1 et 2, puis ramenée en graisse 500 quand elle devient
une cote. Sur AT-02, l’écart (224 m) est écrit à `t.cote × 1,6` (600), la cote C à `t.cote × 1,5`.
Interlignes : 1,35 (base), 1,06 (question), 1,28 (lecture), 1,32 (explication), 1,05 (h1).

**Capitales et espacement.** Toute capitale est espacée, et d’autant moins qu’elle est grande :
0,16 em pour les champs du cartouche (les plus petites), 0,13 em pour les étiquettes du dessin
(`.geo-cap`), le rang, les légendes de tableau ; 0,12 em pour les boutons et les règles ; 0,11 em
pour le concept ; 0,10 em pour les vues du cartouche ; 0,08 em pour le h1 ; 0,07 em pour le jeu de
dessins et les en-têtes de colonnes ; 0,04 em pour le numéro de feuille. Le bas de casse n’est pas
espacé (la question est même resserrée à −0,005 em).

**Chiffres.** `.geo-chiffres` = `tabular-nums lining-nums` partout où des nombres s’alignent ou
changent (cotes, graduations, tableaux, sorties). Typographie française : virgule décimale, signe
moins U+2212, espace fine insécable (U+202F) pour les milliers, espace insécable (U+00A0) entre le
nombre et l’unité, primes ′ ″ pour les angles — produits par `nb()`, `metres()`, `dms()`, `degres()`.

## Palette

Un dessin sur carton gris : encre noire, gouache blanche, un seul bleu pour l’eau, le rouge
réservé à l’appareil de coupe. La hiérarchie des épaisseurs fait le reste.

| Jeton | Valeur | Rôle |
| --- | --- | --- |
| `--carton` | `#b9b7af` | Le fond, une valeur moyenne : les blancs sont posés dessus, les noirs aussi. Halo sous le texte posé sur le dessin, fond des notes, plaques et repères inactifs. Le relief de 50 à 100 m est le carton nu. |
| `--encre` | `#111110` | Tout le trait et tout le texte. Poché (mur de quai, bâti du port), cases noires de l’échelle graphique, bouton plein, vue courante du cartouche. Relief bas : encre à 50 % (< 10 m) et 20 % (10–50 m). |
| `--gouache` | `#f6f4ec` | Rehaut blanc : âme du double trait de Clarke 1866, intérieur des points (stations, B, C), cases blanches de l’échelle, texte sur encre. Relief haut : gouache à 36 %, 68 % et 100 % (100–200, 200–350, > 350 m). |
| `--eau` | `#6a9bbb` | L’eau, seule couleur de données (plan, coupe, axonométrie) ; halo sous le texte posé sur l’eau. |
| `--coupe` | `#b3261a` | Le rouge du trait de coupe A–A′ et de ses repères, des traces du plan B–B′, du plomb, des méridiens centraux (AT-02, mode projection) et de l’index des règles. Jamais pour une donnée ni pour une alerte. |

Le fond blanc `#fff` de `scene.css` appartient à la coquille, pas au design. Les gris
intermédiaires sont de l’encre en opacité : 0,8 (courbes de niveau), 0,75 (autoroutes), 0,55 et
0,5 (rues, routes principales), 0,3 (grille du relief), 0,38 (bouton désactivé).

**Contrastes (WCAG).** Encre sur carton 9,4 : 1 ; encre sur eau 6,3 : 1 ; gouache sur encre
17,2 : 1. Rouge sur carton 3,3 : 1 — suffisant pour un objet graphique, jamais employé pour du
texte. L’eau (1,5 : 1) et la gouache (1,8 : 1) se distinguent mal du carton par la seule couleur :
elles sont toujours cernées d’un trait d’encre, et le design ne doit jamais compter sur leur aplat
seul.

> Attention : dans le SVG, les couleurs sont écrites en clair (`#111110` 137 fois, `#f6f4ec`,
> `#b9b7af`, `#b3261a`, `#6a9bbb`, et la table de `teinteRelief()` dans `coupes.ts`). Les
> propriétés `--carton`… ne recolorent que la partie HTML. Changer de palette = remplacer ces
> valeurs dans `src/design/*.tsx` et `coupes.ts` en même temps que dans `geometral.css`.

## Hiérarchie des traits

C’est le métier de ce modèle : comme sur un dessin d’architecte, ce qui est coupé est plus fort
que ce qui est vu, ce qui est vu plus fort que ce qui est construit. Toutes les épaisseurs du SVG
sont multipliées par `ep = borne(1, W / 1440, 1,45)` (1 à 1440 px, 1,33 à 1920 px) ; les cadres
CSS l’utilisent aussi par `--ep`. Valeurs en px à `ep = 1` :

| Rôle | Épaisseur | Trait | Où |
| --- | --- | --- | --- |
| **Coupé** | 2,8 | continu, joints arrondis | profil du sol sur A–A′, dessus du quai, sol le long du parallèle (AT-02) |
| Poché | aplat | — | mur de quai, bâti du port |
| Soulignement des titres de vue | 2,2 | continu | `TitreVue` |
| Mise en évidence d’une cellule | 2,4 | continu | cellule lue par le fil (plan du relief et bande B–B′) |
| Cadre de la feuille, filet du cartouche | 1,6 (CSS) | continu | `.geo-feuille`, `.geo-cartouche` |
| Cadre d’une vue | 1,3 | continu | plan, détail, petit plan |
| Contour vu | 1,2 · 1,1 | continu | contour de l’eau en plan (1,2), surface de l’eau en coupe (1,1), plans de la pile (1,2) |
| Objets ponctuels | 1,8 · 2,2 | continu | cercle des stations (1,8), points B et C (2,2) |
| Ellipsoïdes | 1,7 (arc 4,6) ; 3,6 + âme 1,5 (arc 7 + 3,4) | continu ; double trait à âme blanche | GRS 80 ; Clarke 1866 |
| **Non levé, caché** | 1,1 · 1,2 | tirets `5 4` | fond du fleuve (coupe, détail) ; fil caché sous un plan : 1,1 `3 4` |
| **Trait de coupe** | 1,5 rouge | mixte `14 4 2 4` | A–A′ ; traces de B–B′ : 1,3 `12 4 2 4` ; repère de coupe : hampe 3, cercle 1,6 |
| Fil à plomb | 1,7 | continu | dans l’axonométrie ; 1,5 dans la coupe éclatée |
| Axes et zéros | 1 · 0,9 · 0,8 | mixte `16 4 2 4` / `14 4 2 4` | zéro des cartes (1), zéro de la coupe (0,9), axes des ellipsoïdes (0,8–0,9), équateur (1) |
| Au-delà, fond de plan | 0,55 – 1,1 | continu, en opacité | courbes 0,75, rivières 0,8, routes 0,55, autoroutes 1,1, rues du port 0,6 ; traversier 0,8 `1 4` |
| Cotes | ligne 0,9 (lourde 1,5), barres obliques 1,9, attaches 0,6 | continu | `Cote` ; la cote « sans bouts » de l’étape 1 : 1,5 prolongée en `2 6` |
| **Lignes de rappel** | 0,8 · 0,6 | tirets `6 4` · `2 4` | axe de la station à travers détail, plan et coupe ; rives du plan vers la coupe ; reports de la coupe méridienne vers le plan |
| Niveaux de marée | 0,8 | tirets `7 4` | pleine mer, basse mer |
| Hachures du terrain coupé | 0,7 | 45°, pas 7 (6 sur AT-02) | `Hachures` |
| Construction, renvois | 0,7 – 0,8 | continu | parallèle de la station (0,7 `5 4`), lignes de renvoi vers la coupe éclatée (0,7), normales (0,8, pointillé `1 3` pour Clarke) |
| Graduations secondaires | 0,5, opacité 0,7 | `2 5` | 50 m et 100 m sur la coupe |
| Vue à venir, plan retiré | 0,7 · 0,8 | `2 6` · `5 5` | cadres réservés ; plan retiré de la pile |
| Grille du relief | 0,5, opacité 0,3 | continu, `non-scaling-stroke` | cellules de 1,2 km |

Quelques traits restent fixes, hors `ep` : traits de graduation (1), cadre des notes (1), plaques
et échelle graphique (0,9), échelle limnimétrique (1). Code des tirets : **continu** = ce qui existe
et se voit ; **tirets moyens** (`5 4`, `3 4`) = ce qui est caché ou non levé ; **mixte** (`14 4 2 4`)
= axes et plans de coupe ; **tirets courts** (`6 4`, `2 4`) = projection ; **points espacés**
(`2 6`) = ce qui viendra ou n’est pas encore déterminé.

## Espacement et unités

Trois systèmes d’unités, et aucun `rem` ni `vw` :

1. **CSS, en `cqw` de la scène**, toujours bornés par `clamp()` :
   `--marge` `clamp(8px, 1.1cqw, 22px)` (rembourrage de la racine et retrait de la feuille) ;
   marge du dessin `clamp(6px, 0.8cqw, 16px)` ; colonne des notes `clamp(300px, 27.5cqw, 540px)`,
   rembourrage `clamp(12px, 1.25cqw, 26px)`, intervalle `clamp(8px, 0.72cqw, 12px)` ; bloc poussé en
   bas `clamp(8px, 0.8cqw, 14px)` ; cases du cartouche `clamp(6px, 0.6cqw, 12px)` (haut),
   `clamp(10px, 1cqw, 20px)` (côtés), `clamp(7px, 0.65cqw, 13px)` (bas) ; boutons
   `min-height: clamp(42px, 3.2cqw, 60px)` ; règles `height: clamp(34px, 2.6cqw, 46px)`, index rouge
   12 px × `clamp(30px, 2.4cqw, 42px)` ; boutons de vue `min-width: clamp(84px, 7.4cqw, 140px)`,
   trièdre `clamp(30px, 2.7cqw, 50px)`, rose du cartouche `clamp(30px, 2.5cqw, 46px)`.
2. **SVG, en px écran** dérivés de `tailles(W)` : `t.min`, `t.lab`, `t.cote`, `t.hero`, `t.ep`.
   La bande d’un titre de vue vaut `hTitre = t.cote + t.min × 1,3 + 22` ; le titre est posé à
   `t.cote + 12` sous la vue, souligné à +6 px, sous-titre à `8 + t.min × 1,25` ; l’échelle graphique
   à `t.min + 16` sous la vue, barre de `5 × ep`. Les repères numérotés ont un rayon de `t.min × 0,86`.
3. **Le dessin, en mètres.** Le plan est en UTM 19N NAD83 ; `k` px/m est **le même** dans le plan et
   dans la coupe A–A′, dont les hauteurs sont multipliées par un facteur annoncé (choisi parmi
   15, 12, 10, 8, 6, 5, 4, 3 pour tenir dans la place). Le détail du quai compte en mètres au-dessus du
   zéro des cartes (`s` px/m). Les axonométries tournent le plan de 30° (`θ = −π/6`) et l’aplatissent
   de 0,45 (AT-01) ou 0,37 (AT-03) ; la coupe B–B′ exagère le relief × 20 et l’agrège en cellules de
   1,2 km (`FACTEUR = 4`).

## Mise en page

**La feuille.** La racine `.d-geometral` remplit la scène (`position: absolute; inset: 0`) sur le
carton. Dedans, `.geo-feuille` est un cadre d’encre de 1,6 px × `--ep`, en retrait de `--marge`,
découpé en grille : le **corps** (`minmax(0, 1fr)`) au-dessus du **cartouche** (`auto`). Le corps est
à deux colonnes : le **dessin** (`minmax(0, 1fr)`, le SVG en position absolue, dimensionné par
`ResizeObserver`) et la colonne des **notes** (`clamp(300px, 27.5cqw, 540px)`, filet à gauche,
défilement vertical). Le cartouche a cinq cases séparées par des filets de 1 px :
`1.25fr | 1.35fr | 1fr | auto | auto` = **Jeu de dessins** (titre du jeu, titre du module),
**Dessin** (h1 : titre de la feuille, titre de l’expérience), **Échelles · orientation** (rose
du nord, tournée de −30° sur AT-03), **Feuille** (numéro AT-0n, « n / 3 »), **Vues ← →** (trois
boutons trièdre : Coupe Z, Plan XY, Axonométrie XYZ ; la vue courante en négatif).

**AT-01 — Coupe A–A′.** En haut (43 % de la hauteur) : à gauche le **détail du quai** (60 % de la
largeur) avec l’échelle limnimétrique, la silhouette de 1,75 m, la cote de la valeur ; à droite
l’**axonométrie** des cinq stations (38 %). En bas, sur toute la largeur moins la marge des
graduations (`t.min × 4,4`) : le **plan** en bande, puis la **coupe A–A′**, alignés sur l’abscisse
de la station ; l’axe de la station traverse détail, plan et coupe. Les vues pas encore « levées »
occupent déjà leur place, en cadres pointillés. Notes : rang et étape, question, lecture (filet de
2,2 en haut), concept, explication, règle des heures (à partir de l’étape 4), position du trait
déplacé ; en bas, les huit étapes sur deux colonnes et les boutons Retirer / Ajouter, collants.

**AT-02 — Coupe terrestre et plan.** En haut (53,5 %) : la **coupe méridienne** (rayon
`min(0,6 W / 2,2, …)`, centre de la Terre à droite, Québec à gauche de l’axe) ou, en mode
projection, la **coupe le long du parallèle** vers les deux méridiens centraux. Le tableau et ses
renvois sont posés sur le dessin, en haut à gauche (34,5 % de la largeur). En bas (41 %) : le
**plan du port** à l’échelle (400 m de haut), le point A placé à l’aplomb du point de la coupe, de
sorte que la ligne de rappel descend presque verticalement. Notes : la paire E / N en grand, le
choix du second système (deux boutons radio), le résultat, la règle d’exagération, les notions.

**AT-03 — Axonométrie éclatée.** À gauche (55 %) : la pile des cinq plans, traversée par le fil à
plomb et par le plan B–B′. À droite : la **coupe B–B′ éclatée**, une bande par couche, à la hauteur
de son plan, reliée à son point de percement ; le nom de chaque plan, posé au-dessus de sa bande,
est le bouton qui le retire de la pile ; la lecture du fil est écrite sous la bande. Notes : petit
plan orienté au nord (où le fil est un point et la coupe un trait), clef des six teintes du relief,
règle d’éclatement, notion de superposition.

**Seuils.**

| Seuil | Mesuré sur | Ce qui change |
| --- | --- | --- |
| `W < 860 px` → `.d-geometral--compact` | largeur de la racine (JS, `tailles()`) | Une colonne : notes sous le dessin, la feuille défile (`overflow-y: auto`) ; le cartouche devient collant en bas et ne garde que **Dessin** et **Vues** (axes masqués, boutons de 62 px) ; les vues s’empilent (AT-01 : détail, plan, coupe, axonométrie, la feuille s’allonge au fil des étapes ; AT-02 : tableau dans le flux, coupe, plan ; AT-03 : la pile seule, sans coupe éclatée, les couches deviennent une nomenclature dans les notes avec leur lecture). Libellés courts (« PM », « Station », « Réf. verticale »). |
| largeur du dessin `< 820 px` (`serre`, AT-01) | `.geo-dessin` | Libellés courts, repères numérotés 1–8 masqués. |
| bande B–B′ `< 390 px` (`etroite`, AT-03) | largeur de la coupe éclatée | Lectures en `t.min`, modèle de la couche (« vectoriel · lignes ») masqué, sous-titres courts. |
| `@container scene (max-width: 520px)` | conteneur `scene` | Champ « Vues ← → » masqué, h1 à 15 px (espacement 0,05 em), case Dessin resserrée. |
| bornes des `clamp()` | `W` | La plupart des tailles de texte sont à leur plancher sous ~1 400–1 500 px (13 px pour `t.min`) et à leur plafond vers 2 000 px ; `ep` croît de 1 (1440 px) à 1,45 (2 088 px). |

## Règles de design

**À faire**

- **Toute exagération s’écrit sur le dessin**, dans le sous-titre de la vue : « hauteurs × 8 »,
  « écarts de forme et de centre exagérés × 3 000 », « relief : hauteurs × 20 », « hauteurs d’eau
  exagérées ». À × 1, le dire aussi (« à l’échelle (× 1) : les deux tracés se confondent… »).
- **Ce qu’aucune couche ne connaît se dessine en tirets et se nomme** : « fond non levé » ; le
  détail du quai est annoncé « coupe de principe… quai et fond non relevés ».
- **Plan et coupe partagent l’échelle des longueurs et l’axe** : ne jamais recadrer l’un sans
  l’autre, sinon les lignes de rappel cessent d’être verticales et le dessin ment.
- Chaque vue porte un **titre en capitales souligné**, un **sous-titre** qui dit la source, l’échelle
  et ce qui est schématique, une **échelle graphique** (jamais un rapport 1 : n, faux à l’écran) et,
  pour un plan, une **flèche du nord**.
- Hiérarchiser par l’**épaisseur** et le **code des tirets** (tableau ci-dessus), pas par la couleur.
- Poser le texte sur le dessin avec un **halo** de 5 px de la couleur du fond (`fond`, `fond="eau"`).
- Écrire les nombres à la française, chiffres tabulaires, unité séparée par une espace insécable.
- Vérifier les étiquettes placées à la main à 1440 × 900, 1920 × 1080 et 390 × 844.

**À ne pas faire**

- Pas de deuxième couleur d’accent, pas de dégradé, pas d’ombre portée, pas de coin arrondi (seuls
  les repères et les points sont ronds), pas d’icônes : l’appareil du dessin suffit.
- Pas de rouge pour une donnée, une erreur ou une mise en valeur : le rouge, c’est la coupe.
- Pas de rampe de couleurs pour le relief : encre pour les bas, carton nu, gouache pour les hauts.
- Pas de fond de carte tuilé, pas de zoom ni de panoramique libres, pas d’infobulles, pas de
  fenêtres modales, pas de barre d’outils flottante : les commandes sont des objets du dessin (le
  trait de coupe, le fil, le nom d’un plan, une règle graduée).
- Pas d’animation (seule une transition de 0,12 s sur les boutons, désactivée si l’utilisateur
  réduit les animations) : un dessin se redessine, il ne bouge pas.
- Pas de précision inventée : les positions, distances et altitudes sont calculées ; un élément
  schématique est déclaré comme tel.

## Composants réutilisables

`src/design/outils.tsx` — le vocabulaire du dessin, en SVG, en px écran :

| Nom | Rôle | Propriétés |
| --- | --- | --- |
| `tailles(W, H)` → `Tailles` | Échelle typographique et épaisseur déduites de la largeur | `{ W, H, compact, min, lab, cote, hero, ep }` |
| `borne(a, x, b)` | Bornage | — |
| `dansControle(e)` | Vrai si la touche vient d’un champ, bouton, lien ou curseur | `KeyboardEvent` |
| `vueLibre(k, E0, N0, x0, y0, largeur, hauteur, xg?, yh?)` → `Vue` | Vue plan → écran ancrée sur un point, échelle `k` px/m | voir `Vue` (`moteur/geo.ts`) |
| `Hachures` | Motif de hachures à 45° (terrain coupé) | `id`, `pas = 7`, `ep = 0.7` |
| `Cap` | Étiquette en capitales espacées | `x, y, taille, ancre = "start", gras = 500, fond?: boolean \| "eau", rot?` |
| `Txt` | Texte courant | `x, y, taille, ancre, gras = 400, fond?, chiffres?` |
| `Cote` | Cote d’architecte : barres obliques, attaches, texte | `x1, y1, x2, y2, texte?, t, taille?, gras = 500, cote = ±1, ecartTexte = 8, sansBouts, attache = 0, lourd, halo = "carton" \| "eau" \| false` |
| `Bulle` | Repère numéroté (renvoi aux notes) | `x, y, n, t, actif?` |
| `TitreVue` | Titre de vue souligné et sous-titre | `x, y, titre, sous?, t, largeur?` |
| `EchelleGraphique` | Barre alternée noir / blanc, 0 et longueur | `x, y, pxParUnite, pas, n, unite, t, droite = false` |
| `Nord` | Flèche du nord demi-pleine | `x, y, r, angle = 0, t` |
| `RepereCoupe` | Repère de coupe rouge, cercle lettré | `x, y, lettre, t, vers = −1` |
| `Plaque` | Étiquette courte sur fond carton | `x, y, texte, t, ancre, gras = 600` |
| `Note` | Note encadrée, première ligne en capitales, repère facultatif | `x, y, lignes, t, ancre, gras?, n?, actif?` |
| `matriceAxo(θ, q, cx, cy, u0, v0, z)` | Matrice d’axonométrie (rotation, aplatissement, élévation) | → `{ a…f, css, pt(u, v), inv(x, y) }` |

`src/design/coupes.ts` — couper les données le long d’une droite ouest–est (N constante) :
`traverseesEau(N, E0?, E1?, largeurMin = 12)` (rives, règle pair-impair), `profilTerrain(N, E0, E1,
niveau, pas = 30)` → `Profil` (terres, eaux, traversée principale, points hauts),
`fondConventionnel(traversee, niveau, n = 14)` (cuvette de principe), `croisementsRoutes(N)`,
`lieuxDuCouloir(N, demiLargeur)`, `stationsDuCouloir(N, demiLargeur)`, `rangeeRelief(N, facteur)`,
`teinteRelief(z)` → `{ fill, opacite, classe }`, `SEUILS_RELIEF`, `LIBELLES_RELIEF`.

`src/design/index.tsx` — `Geometral` (export par défaut, `DesignProps`) : la feuille, le cartouche
et la navigation ; `Triedre({ vue })` : l’icône de vue (le plan de projection en aplat).
`Exp1`, `Exp2`, `Exp3` reçoivent `{ t: Tailles }`. Fonctions internes notables : `arc()` et
`latitudeApresArc()` (arc de méridien par Simpson, AT-02), `dessinCouche()`, `useCoupe()` et
`bande()` (AT-03).

## Interaction et accessibilité

| Commande | Clavier | Pointeur |
| --- | --- | --- |
| Changer de feuille | ← → (sans modificateur, hors champ, curseur et bouton radio) | boutons du cartouche (`aria-current`) |
| Étapes (AT-01) | Page suivante → étape suivante, Page précédente → précédente (sauf dans un champ) ; Espace, Entrée → suivante et Retour arrière → précédente, hors contrôles | liste des étapes, Retirer / Ajouter |
| Trait de coupe A–A′ | `role="slider"` vertical : ↑ ↓ 25 m (Maj : 250 m), Origine : retour à la station | glisser verticalement (zone de 30 px) ; course jusqu’à ±700 m, réduite si le plan est bas |
| Heure du relevé | curseur natif, pas de 15 min | glisser l’index rouge |
| Point A (AT-02) | `role="slider"` : flèches 5 m (Maj : 50 m) | glisser (cible de 22 px de rayon) |
| Second système (AT-02) | groupe radio, une seule tabulation, flèches pour basculer | clic |
| Exagération (AT-02) | curseur natif, 9 crans de × 1 à × 5 000 | glisser |
| Fil à plomb et plan B–B′ (AT-03) | `role="slider"` sur la pile et sur le petit plan : flèches 300 m (Maj : 3 km) | glisser le fil (zone de 34 px) ou cliquer-glisser dans le petit plan |
| Couches (AT-03) | boutons `aria-pressed` | clic sur le nom du plan |
| Éclatement (AT-03) | curseur natif, 9 crans | glisser |

- **Focus** : `outline` de 2,5 px d’encre décalé de 3 px (5 px sur les curseurs). Dans le SVG, le
  contour du navigateur est supprimé et remplacé par un cadre propre à la poignée
  (`.geo-poignee-focus`, trait d’encre de 3 px) ; l’étape courante a un double anneau.
- **Lecteurs d’écran** : la racine est une `region` nommée (« Anatomie du territoire — feuille AT-01 :
  Coupe A–A′ ») ; chaque dessin est un `group` doté d’un résumé ; les curseurs ont un `aria-valuetext`
  qui dit la position et ce qu’elle rencontre ; les ornements sont `aria-hidden`. La colonne des
  notes d’AT-01, le résultat et les coordonnées d’AT-02 sont `aria-live="polite"`.
- **Mouvement réduit** : il n’y a aucune animation ; la seule transition (fond des boutons, 0,12 s)
  n’existe que sous `prefers-reduced-motion: no-preference`.
- **Tactile** : `touch-action: none` sur les poignées ; glisser par `pointer capture` (`useGlisser`).

## Contrat de contenu

Le design lit `src/contenu/` et `src/moteur/` ; la liste exacte des noms importés est dans
`template.json` (`contratDeContenu`).

**`contenu/content.ts`** (types dans ce même fichier)

| Nom | Forme | Emploi |
| --- | --- | --- |
| `MODULE` | `{ titre, sousTitre }` | case Jeu de dessins |
| `EXPERIENCES`, `NumExperience` | `Record<1\|2\|3, { titre, accroche, idee }>` | case Dessin, titre des boutons de vue |
| `ETAPES` | `Etape[]` — **exactement huit, dans cet ordre** : valeur, unité, grandeur, temps, lieu, coordonnées, système, contexte | AT-01 (`id`, `ajout`, `question`, `lecture`, `concept`, `explication`) ; le design fait apparaître eau et quai à l’étape 3, marée et règle à 4, plan et coupe à 5, coordonnées à 6, notes de référence à 7, axonométrie à 8 |
| `VALEUR`, `maree(h)`, `MAREE` | `number` ; `(h) => number` ; `{ pleineMer, basseMer, … }` | niveau, courbe de marée, niveaux tracés |
| `COORD` | `EN` (`moteur/geodesy.ts`) | la paire de coordonnées d’AT-02 |
| `lectures(coord)`, `LECTURES` | `Record<"A"\|"B"\|"C", Lecture>` ; `LectureDef[]` | positions, écarts, `dE`, `dN`, `direction`, `milieu` ; `LECTURES[1].ou`, `[2].ou` |
| `NOTIONS_SCR` | `{ referentiel, projection, lecon, … }` | notes d’AT-02 |
| `COUCHES`, `CoucheId` | `Couche[]` du bas vers le haut ; `"relief" \| "eau" \| "routes" \| "lieux" \| "stations"` | AT-03 (`id`, `nom`) — le design sait dessiner ces cinq sortes de couches |
| `NOTIONS_COUCHES` | `{ superposition, … }` | note d’AT-03 |
| `nb`, `metres`, `distanceLisible`, `degres`, `dms` | formats | partout |

**`contenu/textes.ts`** — les textes et réglages du scénario, groupés par feuille (chaque export
est commenté dans le fichier) :

| Nom | Forme | Emploi |
| --- | --- | --- |
| `JEU_DE_DESSINS`, `FEUILLES` | `string` ; `Record<NumExperience, { dessin, numero }>` | cartouche |
| `HEURE_RELEVE` | `number` (heures décimales) | AT-01 : départ de la règle des heures ; `maree()` doit y valoir `VALEUR` |
| `DETAIL_QUAI` | `{ zMin, zMax, couronnement, mur, base, fond: [m, z][] }` | AT-01 : géométrie schématique du quai |
| `TRAIT_AA` | `{ longueur, longueurCompact, station, stationCompact, zHaut, graduationsZ, course }` | AT-01 : trait et coupe du territoire |
| `GRADUATIONS_PLAN`, `TOPONYMES_PLAN` | bornes et pas en degrés ; `{ nord, sud }` avec `nom`, `x`, `xCompact` | AT-01 : amorces et toponymes du plan |
| `NOMS_COURTS_STATIONS`, `ETIQUETTES_AXO` | `Record<Station.id, string>` ; `{ aDroite, descendues }` | AT-01 : étiquettes de l’axonométrie |
| `TEXTES_EXP1` | objet de chaînes, de paires `{ long, court }` et de fonctions | AT-01 : titres, sous-titres, notes, marée, règle |
| `TRANSLATION_NAD27` | `[dX, dY, dZ]` (m) | AT-02 : centre de Clarke 1866 |
| `TEXTES_EXP2` | idem | AT-02 : tableaux, renvois, plaques, cotes, choix, sources |
| `CLASSES_RELIEF`, `COUPE_BB` | cinq `seuils` et leurs libellés ; `{ zHaut, couloir }` | AT-03 : teintes, bande du relief, couloir de projection |
| `TEXTES_EXP3` | idem | AT-03 : sous-titres |

Les fonctions de `textes.ts` reçoivent des nombres **déjà formatés**. Certaines renvoient des
`Segments` (`string[]`) : le design en fait autant de nœuds de texte, comme dans l’original, parce
que Chromium ne crène pas d’un nœud à l’autre ; fusionner les segments change le rendu de quelques
pixels.

**`contenu/donnees.ts`** (lu par `moteur/`, pas par le design) : `regionBrut`, `portBrut`,
`reliefBrut`, `stationsBrut`, `LIEUX_REPERES`, `ID_STATION_PRINCIPALE`, `ATTRIBUTION_DONNEES` ;
`donnees/ntv2-extract.json` est lu par `moteur/geodesy.ts`. Formes : `Emprise`, `PlanEau`,
`Riviere`, `Route`, `Lieu`, `Station`, `Vue`, `Grille` dans `moteur/geo.ts` — géométries en tableaux
plats `[x0, y0, x1, y1, …]`, en mètres, plan UTM 19N NAD83.

**`moteur/`** : `REGION`, `PORT`, `region`, `port`, `relief`, `stations`, `stationVQ` (la station
mise en scène), `vue()`, `chemin()`, `cheminEau()`, `cheminPolygones()`, `graduations()`,
`grilleRelief()`, `altitude()`, `planEau()`, `routeProche()`, `lieuProche()`, `stationProche()` ;
`GRS80`, `CLARKE1866`, `SCR`, `versPlan()`, `depuisPlan()`, `tmInverse()`, `lireGeo()`,
`distance()` ; `useTaille`, `useGlisser`, `pasClavier`, `useCouches` ; `DesignProps`.

### Libellés propres au design

Restent dans `src/design/`, parce qu’ils appartiennent à l’appareil du dessin et non au récit :

- **Cartouche** : « Jeu de dessins », « Dessin », « Échelles · orientation », « Échelles
  graphiques sur les dessins. », « Feuille », « n / 3 », « Vues ← → » (et « Vues (flèches gauche et
  droite) »), les vues « Coupe », « Plan », « Axonométrie » et leurs axes « Z », « XY », « XYZ »,
  les notes « Plan orienté au nord. » et « Axonométrie : plan tourné de 30°. ».
- **Titres de vue génériques et repères** : « Plan », « Coupe A–A′ », « Axonométrie », « Coupe
  B–B′ », « Axonométrie éclatée » ; « A », « A′ », « B », « B′ », « N », « O », « O′ »,
  « Équateur », « Pôle Nord », « 0 », « m », « km ».
- **Conventions** : « fond non levé », « ligne de rappel », « ligne de rappel : le détail, le
  plan, la coupe », « lignes de rappel vers le plan », « station projetée : le trait passe … plus au
  nord / sud », « hauteurs × n », « Fil à plomb », « plan retiré de la pile », « Exagération de la
  coupe » (« × 1 », « × 1 000 », « × 5 000 »), « Éclatement » (« superposées », « n % »), la
  graduation « 0 h … 24 h », l’échelle limnimétrique 0–7.
- **Légendes de l’appareil** : « Relief — une altitude par cellule de … km, en mètres » ;
  « Plan — les couches de la pile, superposées. Le fil y est un point, la coupe un trait : » ; les
  modèles des couches (« matriciel · cellules », « vectoriel · polygones et lignes »,
  « vectoriel · lignes », « vectoriel · points ») ; les lectures du fil (« altitude … m, cellule
  de … km », « hors de la grille », « plan d’eau sans nom », « hors de l’eau », « —», « …, à … ») ;
  « … · abscisse … ».
- **Commandes et noms accessibles** : « Étapes », « Retirer », « Ajouter : … », « Trait A–A′
  déplacé », « Replacer sur la station », « Replacer A sur la station », « passe par la station »,
  « à … au nord / sud de la station », « Ordonnée … », « Feuille de coupe, étape n sur 8. », « Couches »,
  « E », « N », « vers l’ / le … », et les consignes des poignées (« Trait de coupe A–A′ : le déplacer
  vers le nord ou le sud (…) », « Point A : déplacer la paire de coordonnées (…) », « Fil à plomb et
  plan de coupe : déplacer la position (…) », « Plan : déplacer le fil à plomb et le plan de coupe
  (…) », « Axonométrie éclatée des cinq couches, traversées par un fil à plomb et par un plan de
  coupe B–B′ »).

« La station » y est un mot de l’appareil (la station mise en scène, `stationVQ`) ; son **nom**
(« Vieux-Québec ») appartient au scénario et se trouve dans `textes.ts` ou les données.

## Réutiliser ce modèle

### a) Même scénario, autres données

1. **Région.** Dans `outils/fabriquer-donnees.mjs`, modifier les emprises `REGION` et `PORT`
   (mètres, plan UTM 19N NAD83), la liste `STATIONS` (`id`, `nom`, `lon`, `lat`, `niveau`, `rive` ;
   `port: true` pour la station principale) et, au besoin, la liste des rivières nommées. Lancer
   `npm run donnees` : les tuiles OpenStreetMap (Shortbread) et Terrarium sont téléchargées une fois
   dans `outils/.cache/`, puis `src/contenu/donnees/{region,port,relief,stations}.json` sont réécrits
   (il faut le réseau et les dépendances facultatives de `package.json`).
2. **Branchement.** Dans `src/contenu/donnees.ts` : `LIEUX_REPERES` (lieux promus au rang 3),
   `ID_STATION_PRINCIPALE`, `ATTRIBUTION_DONNEES`. `donnees/ntv2-extract.json` (extrait régional de
   la grille NTv2 de RNCan) **n’est pas** produit par l’outil : le remplacer si la région sort de
   l’extrait.
3. **Textes du module** dans `src/contenu/content.ts` : `MESURE`, `ETAPES`, `VALEUR` et `maree()`,
   `LECTURES[].ou`, les exemples de `COUCHES`. Attention : `lectures()` contient les bornes du port
   en dur (`331000 … 5187500`), à aligner sur `PORT`.
4. **Textes et réglages du scénario** dans `src/contenu/textes.ts` : toponymes et leur place,
   amorces de latitude et de longitude, `TRAIT_AA.zHaut` et `graduationsZ` (au-dessus du point le plus
   haut du trait), `COUPE_BB.zHaut`, `CLASSES_RELIEF` (cinq seuils adaptés au relief), noms courts
   et étiquettes des stations, et les mentions qui doivent rester vraies : « 72 km d’ouest en est »
   (largeur de `REGION`), « mailles de 300 m », « courbes de niveau de 50 m », « cinq stations ».
5. Vérifier à 1440 × 900, 1920 × 1080 et 390 × 844 : les étiquettes placées à la main
   (`TOPONYMES_PLAN`, `ETIQUETTES_AXO`) ne se recalculent pas.

### b) Monter le design dans une autre application React

- Copier `src/design/`, `src/moteur/` et `src/contenu/` en gardant leurs positions relatives (le
  design importe `../moteur/…` et `../contenu/…`).
- Dépendances : `react` et `react-dom` 19, `@fontsource-variable/jost` (importé par
  `design/index.tsx`, avec `geometral.css`). Le moteur importe du JSON avec
  `with { type: "json" }` et des chemins en `.ts` : un empaqueteur moderne (Vite) et, dans
  `tsconfig.json`, `moduleResolution: "bundler"`, `resolveJsonModule`, `allowImportingTsExtensions`.
- Le conteneur doit avoir une **taille définie** et être un conteneur de requêtes nommé `scene` ;
  la racine du design s’y place en `position: absolute; inset: 0` :

  ```tsx
  import Geometral from "./design/index";

  <div style={{ position: "relative", width: "100%", height: "100vh", containerType: "size", containerName: "scene" }}>
    <Geometral exp={exp} surExp={setExp} />
  </div>
  ```

- Toutes les règles CSS sont préfixées par `.d-geometral` (et `.d-geometral--compact`) : rien ne
  fuit vers l’application hôte. En revanche, le design écoute le clavier sur `window` : ← → changent
  de feuille, et sur AT-01 Espace, Entrée, Page précédente / suivante et Retour arrière changent
  d’étape quand le focus n’est pas dans un contrôle. À prévoir dans l’hôte.

### c) Un nouveau sujet

**À garder** : `geometral.css` (jetons, feuille, notes, cartouche, commandes, règles graduées,
nomenclature, tableaux) ; `index.tsx` (feuille, cartouche, trièdre et navigation — remplacer
`FEUILLES` et `JEU_DE_DESSINS`) ; `outils.tsx` en entier ; `coupes.ts`, qui coupe n’importe quelles
données du moteur le long d’une droite ; la hiérarchie des traits, le code des tirets, les règles
sur l’exagération et le « non levé ». **À réécrire** : le récit de chaque feuille. AT-01 est
construit pour un niveau d’eau (huit étapes, quai, marée) ; AT-02 est une démonstration de
géodésie câblée sur NAD27 / NAD83 et UTM 19 / MTM 7 ; AT-03 se réutilise pour d’autres données tant
que les couches restent de ces cinq sortes (relief, eau, routes, lieux, stations) — une autre
sorte demande une branche de plus dans `dessinCouche()` et `bande()`. Puis `content.ts` et
`textes.ts`.

## Limites connues

- **Téléphone (390 × 844)** : fonctionnel, sans plus. La feuille défile (≈ 1 800 px pour AT-01 à
  la dernière étape, 1 700 pour AT-02, 1 500 pour AT-03) ; le cartouche collant cache le bas de
  la colonne des notes ; sur AT-01, les noms et les valeurs de l’axonométrie se chevauchent
  (« Neuville » sous « Vieux-Québec », « 3,62 » contre « 4,38 ») ; sur AT-02, l’étiquette « GRS 80 »
  touche le bord gauche ; AT-03 perd la coupe B–B′ éclatée (seules les lectures restent, dans la
  nomenclature). Aucun débordement horizontal.
- **Petits textes** : à 1440 px, le plus petit texte fait 13 px ; il faut 1920 px (16,5 px) pour
  une salle de classe.
- **Couleurs en dur** dans le SVG (voir « Palette ») : les propriétés CSS ne suffisent pas à
  changer la palette.
- **Placements à la main** : toponymes, étiquettes des stations, annotations de la coupe
  méridienne (fractions du rayon), largeur des plaques et des notes estimée d’après le nombre de
  caractères (`0,54 × taille` par caractère, `0,78 × t.cote` pour un titre de vue). Un texte plus
  long, une autre langue ou une autre région peuvent déborder.
- **AT-01** suppose huit étapes dans cet ordre ; l’échelle limnimétrique est dessinée de 0 à 7 m ;
  le quai et le fond du détail sont schématiques (annoncés comme tels).
- **AT-02** est câblé sur les systèmes du moteur (`SCR.UTM19_NAD83`, `UTM19_NAD27`, `MTM7_NAD83`,
  `GRS80`, `CLARKE1866`) et sur une translation moyenne pour l’est du Canada ; la flèche « C … vers
  l’est, hors de la feuille » suppose C à l’est de A.
- **Plan de dessin** : le moteur projette tout en UTM 19N NAD83 (`versPlan`) ; une région loin du
  fuseau 19 demande de changer la projection dans `moteur/geodesy.ts`.
- **Valeurs d’exemple non signalées à l’écran** : `MODULE.avertissement` n’est affiché nulle part
  par ce design.
- **Accessibilité** : toute la colonne des notes d’AT-01 est `aria-live`, ce qui rend les annonces
  bavardes ; ← → changent de feuille même quand le focus est sur un bouton de la feuille.
- **Poids** : AT-03 produit environ 680 000 caractères de balisage SVG (une case par cellule de relief, pour
  la pile et le petit plan) ; prévoir un appareil récent.
- Premier rendu à 1440 × 900 par défaut, corrigé dès que `ResizeObserver` a mesuré la scène.

## Licences

- Données géographiques : © les contributeurs d’OpenStreetMap, sous licence ODbL (géométries
  issues des tuiles vectorielles Shortbread).
- Relief : tuiles Terrarium (Mapzen / AWS Open Data), d’après le MNT du Canada de RNCan et SRTM.
- Transformation NAD27 → NAD83 : extrait de la grille NTv2 de RNCan.
- Police : Jost, SIL Open Font License 1.1, distribuée par Fontsource.
- Les niveaux d’eau (4,38 m à 7 h 30 et les quatre autres stations) et la courbe de marée sont des
  **valeurs d’exemple**, plausibles mais non mesurées. Le fond du fleuve n’est pas levé : la coupe
  le dessine en tirets, en cuvette de principe, et le dit.
