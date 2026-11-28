# Atlas vivant — planche topographique

**Identifiant :** `tpl-atlas-vivant` · **Classe racine :** `.d-atlas` · **Entrée :** `src/design/index.tsx` · **Version :** 1.0.0

Une planche d’atlas topographique imprimée qu’on peut manipuler. Chaque expérience est une
planche (I, II, III) composée comme une feuille de carte : un champ cartographique entouré d’un
double filet gradué, un pied (échelle, légende, cartouche) et une marge de notes. Il n’y a pas
d’interface au sens habituel : **l’appareil de la carte est l’interface**. Les amorces du cadre
graduent les coordonnées, le réticule se lit dans la bande du cadre comme sur une carte papier,
la légende commande l’impression des couches, les cartons de situation choisissent l’échelle et
le tableau d’assemblage (une carte-index) sert de navigation. La valeur de la planche I
s’imprime « passe d’encre après passe d’encre », jusqu’à devenir une donnée à référence
spatiale ; d’une planche à l’autre, la caméra glisse sans quitter le territoire : les trois
planches sont trois cadrages d’une même carte. Le design est propre à la géomatique parce que
chacun de ses gestes est une convention cartographique réelle — carroyage UTM au noir et second
système en surimpression magenta, amorces en degrés-minutes avec chiffres principaux en grand,
échelle nominale et échelle graphique, une encre par classe d’objets, hydronymes en italique
espacé le long de l’axe du cours d’eau, table d’attributs sous le réticule.

## Aperçu

![Les trois planches de l’Atlas vivant](apercu/apercu.jpg)

| Planche | Bureau (1440 × 900) | Classe (1920 × 1080) |
| --- | --- | --- |
| I — Une valeur prend son sens | [1-bureau.jpg](apercu/1-bureau.jpg) | [1-classe.jpg](apercu/1-classe.jpg) |
| II — Mêmes coordonnées, deux endroits | [2-bureau.jpg](apercu/2-bureau.jpg) | [2-classe.jpg](apercu/2-classe.jpg) |
| III — Une carte, des couches | [3-bureau.jpg](apercu/3-bureau.jpg) | [3-classe.jpg](apercu/3-classe.jpg) |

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

`npm run dev` sert la coquille de démonstration ; ajouter `#1`, `#2` ou `#3` à l’adresse pour
ouvrir la planche I, II ou III (`#1` par défaut). La navigation propre au design (flèches ← →,
tableau d’assemblage) réécrit ce fragment. `npm run build` vérifie les types (`tsc --noEmit`)
puis construit dans `dist/` (chemins relatifs : `base: "./"`). Autres scripts : `npm run preview`,
`npm run typecheck`, `npm run donnees` (voir « Réutiliser ce modèle »). Aucun réseau n’est
nécessaire à l’exécution : polices, fond de carte et relief sont dans le dossier.

## Structure des fichiers

```
src/
├─ design/            le design (ne contient plus aucun texte du scénario)
├─ moteur/            la logique partagée, sans style
├─ contenu/           le scénario d’exemple — la partie à remplacer
├─ main.tsx           coquille : monte le design dans .scene, lit #1 / #2 / #3
└─ scene.css          coquille : conteneur de requêtes « scene » plein écran
```

**Design — `src/design/`**

| Fichier | Rôle |
| --- | --- |
| `index.tsx` | Composant racine `Atlas` : calcule l’unité `--u` et le mode étroit à partir de la taille mesurée, garde l’état des planches (caméra, passe, échelle, seconde lecture, coordonnées) dans un contexte, gère ← / → et importe les polices. |
| `commun.tsx` | L’appareil commun : contexte `useAtlas`, cadre gradué (`Cadre`, `useCadre` et sa caméra), carroyages et amorces (UTM, second système, degrés-minutes), échelle graphique, cartons emboîtés, tableau d’assemblage, mise en page de la feuille (`Planche`). |
| `fond.tsx` | Fond de carte « dans le plan » : tracés calculés une seule fois en mètres (`TRACES`), placés par une transformation (`Plan`), hydrographie, levé détaillé du port, rampes de niveau de détail. |
| `hydro.ts` | Axe du fleuve calculé sur le polygone réel (ligne de base des hydronymes), courbe lissée Catmull-Rom, test « le nom tient-il sur l’axe ». |
| `Exp1.tsx` | Planche I : la valeur imprimée en huit passes, la notice de levé (cartouche), le doute NAD83 / NAD27, le recul vers la région. |
| `Exp2.tsx` | Planche II : double carroyage noir / magenta, point A déplaçable, lectures B et C, cartons d’échelle, carton de situation des méridiens centraux. |
| `Exp3.tsx` | Planche III : cinq couches imprimées dans l’ordre, teintes hypsométriques, placement des écritures, légende-commande, index « Sous le réticule ». |
| `atlas.css` | Toute la feuille de style, préfixée par `.d-atlas` (jetons, encres, feuille, cadre, pieds, marge, format étroit, mouvement réduit). |

**Moteur — `src/moteur/`** : `geodesy.ts` (Mercator transverse par séries de Krüger, NAD27 → NAD83
par grille NTv2, systèmes `SCR`, distances et azimuts) ; `geo.ts` (accès au fond `region`, `port`,
`relief`, `stations`, transformation plan → écran `vue()`, requêtes spatiales, grilles de relief et
ombrage) ; `hooks.ts` (`useTaille`, `useGlisser`, `pasClavier`, `useMouvementReduit`, `useCouches`) ;
`design.ts` (type `DesignProps`).

**Contenu — `src/contenu/`** : `content.ts` (textes pédagogiques, étapes `ETAPES`, `MESURE`,
`COORD`, lectures, couches, formats français `nb`, `dms`, `degres`, `distanceLisible`) ;
`textes.ts` (tout ce qui appartient au scénario dans le design : toponymes, phrases, positions
d’étiquettes, cadrages — voir « Contrat de contenu ») ; `donnees.ts` et `donnees/*.json` (région
de Québec : `region.json`, `port.json`, `relief.json`, `stations.json`, `ntv2-extract.json`).

**Autres :** `outils/fabriquer-donnees.mjs` (régénère les données de région), `jetons.json`
(relevé automatique de la feuille de style), `template.json` (manifeste), `apercu/` (captures).

## Typographie

Deux familles variables, livrées par Fontsource et importées par `src/design/index.tsx` :

| Famille | Paquet et fichiers | Axes | Graisses employées | Rôle |
| --- | --- | --- | --- | --- |
| **Bodoni Moda** (didone) — `var(--didone)` | `@fontsource-variable/bodoni-moda` : `opsz.css`, `opsz-italic.css` | `opsz` 6–96, `wght` 400–900, romain et italique | 400 (unités en italique), 500, 550, 600, 650, 700 | Titres de planche, accroches, questions, valeurs et grands nombres, cotes, lectures « S’écrit », hydronymes et oronyme, échelle nominale, notice de levé. |
| **Libre Franklin** (grotesque) — `var(--franklin)` | `@fontsource-variable/libre-franklin` : `index.css`, `wght-italic.css` | `wght` 100–900, romain et italique | 400, 500, 600, 650, 700, 750 | Texte courant, rubriques et petites capitales espacées, étiquettes d’amorces et onglets, noms de lieux, attributs, boutons. |

Repli : `"Bodoni MT", Didot, "Times New Roman", serif` et `"Libre Franklin", "Franklin Gothic Medium", Arial, sans-serif`.
La racine active `font-optical-sizing: auto`, mais chaque emploi de la didone fixe son
`font-variation-settings: "opsz" N` (de 8 pour les petits hydronymes à 24 pour le grand nombre) :
la taille optique est un choix de dessin, pas une conséquence du corps.

**Échelle typographique.** Tout est exprimé en multiples de l’unité `u` (voir « Espacement et
unités ») ; valeurs en px à 1440 × 900 (u = 13,05 px) et à 1920 × 1080 (u = 16,74 px).

| Emploi (classe) | Famille, réglages | Corps | 1440 | 1920 |
| --- | --- | --- | --- | --- |
| Grand nombre de la planche I (`.at-heros__nombre`) | didone opsz 24, 500, interlettre −0,012em | `--grand` = min(0,34 × hauteur, 0,19 × largeur du champ) ; 1,6u une fois devenu étiquette | 162 | 217 |
| Valeur de la notice (`.at-leve__valeur`) | didone opsz 20, 500 | 3,4u | 44 | 57 |
| Écart (`.at-ecart span`) | didone opsz 12, 700 | 2,3u | 30 | 39 |
| Titre de planche (`.at-titre`) | didone opsz 20, 500, capitales, 0,115em | 2,05u (étroit : 1,75u, 0,09em) | 27 | 34 |
| Coordonnées (`.at-coord span`) | didone 500, chiffres tabulaires | 2,05u | 27 | 34 |
| Question (`.at-question`) | didone italique opsz 15, 500 | 1,95u | 25 | 33 |
| Cote sur la carte (`.at-cote text`) | didone opsz 10, 700 | 1,9u | 25 | 32 |
| Nom sous le réticule (`.at-index__nom`) | didone opsz 12, 650 | 1,8u | 23 | 30 |
| Sujet et date du héros | didone opsz 16 (capitales 0,34em) / italique opsz 14 | 1,75u | 23 | 29 |
| Valeur de station, échelle nominale | didone opsz 10 / 11, 700 / 500 | 1,6u | 21 | 27 |
| Hydronyme du fleuve | didone italique opsz 11, 550, 0,34em (serré : 0,26em) | 1,4u (I) · 1,55u (II) · 1,5u (III) | 18–20 | 23–26 |
| Accroche (`.at-accroche`) | didone italique opsz 13 | 1,5u | 20 | 25 |
| Lecture « S’écrit » (`.at-lecture`) | didone opsz 11 | 1,42u | 19 | 24 |
| **Texte de lecture** (`.at-texte`, `--lecture`) | franklin 400, interligne 1,36 | 1,385u | 18 | 23 |
| Note de fin (`.at-texte--fin`) | didone italique opsz 10 | 1,3u | 17 | 22 |
| Lieu de rang 1 / 2 / 3 (planche III) | franklin 650 capitales 0,16em / 650 / 500 | 1,5u / 1,3u / 1,05u | 20 / 17 / 14 | 25 / 22 / 18 |
| Nom de couche (`.at-legende__nom`) | franklin 600 | 1,22u | 16 | 20 |
| Note encadrée, passes, lectures | franklin | 1,2u · 1,12u · 1,12u | 15–16 | 19–20 |
| **Corps de base** : rubriques, amorces, onglets, échelle graphique, attributs secondaires | franklin | 1u | 13 | 17 |

**Interlettrage et capitales.** Les capitales sont toujours espacées : numéro de planche 0,24em,
rubriques 0,16em, notions 0,13em, genres d’entités 0,12em, champs de la notice 0,08em, titre
0,115em, sujet du héros 0,34em. Le bas-de-casse n’est jamais espacé, sauf les écritures
cartographiques en italique : hydronymes 0,34em (0,26em quand l’axe est court), oronyme 0,38em,
petits hydronymes 0,03em. Les chiffres qui sont des données sont en `lining-nums` ; ils sont
aussi `tabular-nums` partout où ils s’alignent (amorces, onglets, coordonnées, numéros de passe,
attributs). Dans les amorces UTM, les deux « chiffres principaux » sont plus grands (1,28em, 600)
que les autres, comme sur les cartes topographiques ; l’hémisphère (« O ») est en italique gras
pour ne pas se lire comme un zéro. Typographie française : `typo()` pose une espace insécable
devant « ? ! ; : » et après « « » ; `nb()` groupe les milliers par une espace fine insécable
(U+202F) ; l’unité suit une espace insécable (U+00A0).

## Palette

Sept jetons, définis sur `.d-atlas`. La règle : **une encre par classe d’objets**, comme sur une
carte imprimée en tons directs.

| Jeton | Valeur | Rôle |
| --- | --- | --- |
| `--papier` | `#fdfdfb` | Le papier : fond de la feuille, intérieur des symboles, halos des écritures (`paint-order: stroke`), cache sous le levé du port, texte des onglets pleins. |
| `--noir` | `#1b1b19` | Encre principale : filets, texte, amorces et carroyage du plan (NAD83), routes, lieux, stations, réticule, point A. |
| `--gris` | `#66665f` | Texte secondaire (aide, notes nues, genres, états « imprimée / retirée »), graduations d’un système inconnu, lecture « NAD83 ? » du doute. |
| `--bleu` | `#1a6798` | Hydrographie : contours de l’eau, rivières, hydronymes. |
| `--bleu-teinte` | `#d2e5f1` | Aplat de l’eau. |
| `--bistre` | `#9a6a3a` | Relief : courbes de niveau (maîtresses tous les 200 m), échantillon de la couche relief. |
| `--magenta` | `#b4106c` | La surimpression et rien d’autre : second système de coordonnées (planche II), doute NAD27 (planche I), entité désignée par le réticule (planche III) ; et les états d’interaction (focus, survol). |

Gris codés en dur dans la feuille (planimétrie « en grisé » et états éteints) : `#e2e1db` bâti du
port ; `#8b8a84`, `#a5a49d`, `#74736d` rues (défaut, locales, principales) ; `#77766f` routes en
grisé de la planche II ; `#8d8d86` champs de notice pas encore portés et lien désactivé ;
`#c9c9c2` séparateurs de la notice ; `#a3a39c` pointillé des champs vides. Rampe hypsométrique
(`RAMPE_HYPSO`, `Exp3.tsx`), du bas vers le haut : `#d6e6c9`, `#e2edd0`, `#eef2d6`, `#f6f1d2`,
`#f6e7c0`, `#efd8aa`, `#e4c696`, `#d6b284`, modulée par un ombrage nord-ouest (facteur 0,8 à 1,06).
La coquille ajoute `#fff` derrière la scène.

**Contrastes** (sur `--papier`) : noir 16,9:1 ; magenta 6,4:1 (et 6,4:1 pour le papier sur un
onglet magenta plein) ; bleu 6,0:1 (4,7:1 sur l’aplat d’eau) ; gris 5,7:1 ; bistre 4,6:1 (traits
seulement) ; `#77766f` 4,5:1. Volontairement sous le seuil AA pour du texte : `#8d8d86` (3,3:1),
réservé à ce qui n’est « pas encore imprimé » ou désactivé, et `#a5a49d` (2,5:1), des traits
décoratifs. Sur les teintes hypsométriques, le noir reste au-dessus de 8,7:1 et les écritures
portent un halo papier.

## Espacement et unités

Le design ne s’appuie pas sur `cqw` / `cqh` : `index.tsx` mesure la scène (`ResizeObserver`) et
pose en ligne `--u`, le **corps de base en px**, dont tout le reste découle.

- **Mode large** : `u = min(17,4 ; max(13 ; min(0,00906 × largeur ; 0,0155 × hauteur)))` →
  13,05 px à 1440 × 900, 16,74 px à 1920 × 1080, plafond 17,4 px.
- **Mode étroit** (largeur < 1180 px ou hauteur < 640 px) : `u = min(14,5 ; max(13 ; 0,018 × largeur))`
  → 13 px à 390 px de large, 14,5 px dès 806 px.
- `--lecture = 1,385u` (texte de lecture) ; `--t = u / 13` (épaisseur d’un trait de 1 px au corps de
  13 px : tous les traits sont des multiples de `--t` et grossissent avec la planche).

| Mesure | Valeur |
| --- | --- |
| Marges de la feuille | 1,7u (haut) · 2,2u (côtés) · 1,5u (bas) ; étroit : 1,1u · 1,1u · 2u |
| Colonnes | carte 68fr / marge 32fr, gouttière 2,4u |
| Carte / pied | gouttière 1u ; pied de 9,4u de haut (auto en étroit) |
| Bande du cadre (entre les deux filets) | `b = round(2,55u)` (33 px à 1440, 43 px à 1920) ; étroit `round(2,1u)` (27 px à 390) |
| Filets du cadre | extérieur 2,5t, intérieur 0,9t ; au focus : extérieur magenta 3,5t |
| Amorces | 0,42u (étiquetée) ou 0,23u ; aucune étiquette à moins de 1,6u d’un coin |
| Blocs de la marge | espacement 0,9u ; en-tête : 0,9u + filet 2,5 px + 0,95u |
| Rubrique | filet 1 px au-dessus, 0,45u puis 0,5u |
| Pieds | I : 15,5u · 1fr ; II : 20,5u · 1fr · 1,2fr ; III : 15,5u · 1fr · 1,2fr — gouttière 1,8u |
| Cartons | gouttière `round(1,9u)`, légende 1,7u ; assemblage 11,8u + 8,6u (8,6u + 6,4u sous 520 px de scène) ; échelles 3 × 5,7u |
| Échelle graphique | longueur visée 13u, 4 cases de 0,5u de haut, pas 50 m à 40 km |
| Poignée du point A | cible tactile de 44 × 44 px |

Filets : 0,5 px pour séparer (lignes de légende, de lecture, de notice), 1 px pour une rubrique ou
un encadré, 2 à 2,5 px pour fermer un bloc (en-tête de marge, haut de la notice de levé).

## Mise en page

**La feuille (mode large).** Grille à deux colonnes. À gauche (68 %) : le champ cartographique
encadré (`.at-carte`, il prend toute la hauteur disponible) et, dessous, le pied de planche
(9,4u). À droite (32 %) : l’en-tête (« PLANCHE I », titre en capitales didone, accroche en
italique), un corps qui défile seul si nécessaire, puis le tableau d’assemblage toujours en bas.

- **Planche I — la valeur.** Le champ est d’abord une feuille blanche, sans graduation ; le grand
  nombre « 4,38 » occupe son centre. Chaque passe ajoute une encre : l’unité, la grandeur
  (au-dessus du nombre), la date (au-dessous), puis le nom du lieu — le nombre rétrécit et
  devient l’étiquette d’un triangle de station. À la passe 6, le cadre se gradue en
  degrés-minutes-secondes ; sans système de référence, graduations et épingles sont grises,
  suivies de « ? », et deux positions possibles (NAD83 au gris, NAD27 au magenta pointillé) sont
  cotées. À la passe 7 les graduations passent au noir. À la passe 8, la caméra recule de la
  feuille de la station (620 m de terrain) jusqu’à la région (72 km) ; l’hydrographie et les
  quatre autres stations s’impriment. Pied : échelle (nominale + graphique) et note à gauche,
  **notice de levé** (cartouche) à droite, qui se remplit champ par champ. Marge : liste des
  huit passes en deux colonnes, ligne de tirage (« ‹ précédente · passe n sur 8 · Passe
  suivante › »), puis la notice de l’étape (question, notion, explication, encadré « S’écrit »).
- **Planche II — les systèmes.** Feuille du port à l’échelle du quai (1350 m de terrain) :
  planimétrie en grisé, carroyage UTM NAD83 au noir (amorces en bas et à gauche), second système
  en magenta (amorces en haut et à droite). Le point A, ses rappels pointillés vers le cadre et
  ses épingles ; la lecture B (NAD27) en magenta, cotée ; ou, pour C (MTM 7), une flèche qui sort
  par le bord est et un carton de situation en bas à droite (méridiens centraux 69° O et
  70° 30′ O, calcul des abscisses). Pied : trois cartons emboîtés (région, ville, quai) qui
  choisissent l’échelle, échelle graphique, légende des deux carroyages, note encadrée. Marge :
  la paire de coordonnées, les deux lectures (A, puis B / C à surimprimer), l’écart, la cause.
- **Planche III — les couches.** La région entière (72 km) ; cinq couches imprimées de bas en
  haut (relief matriciel ombré + courbes, hydrographie, réseau routier, lieux habités, stations),
  carroyage UTM léger ; amorces UTM en bas et à gauche, géographiques en haut et à droite.
  Pied : échelle, teintes hypsométriques, colophon. Marge : la légende (une ligne par couche,
  avec son échantillon, du dessus de la pile vers le dessous), l’index « Sous le réticule », une
  note de fin en italique.

**Format étroit** (classe `.d-atlas--etroit`, posée quand la scène fait moins de 1180 px de large
ou moins de 640 px de haut). La feuille devient une seule colonne qui défile : en-tête, carte
(rapport 16/10), pied, notes, tableau d’assemblage (corps et assemblage limités à 44em de large,
l’assemblage défile horizontalement au besoin). Les pieds passent sur une colonne, la notice de
levé aussi, le titre descend à 1,75u. Requêtes de conteneur (toutes limitées au format étroit) :

| Requête | Effet |
| --- | --- |
| `@container scene (min-width: 760px)` | pieds II et III de nouveau en trois colonnes (20,5u · 1fr · 1,2fr) |
| `@container scene (min-width: 700px)` | notice de levé de nouveau en deux colonnes (15u · 1fr ; libellés 14,6u) |
| `@container scene (max-width: 620px)` | carte carrée (rapport 1/1) |

Seuils calculés en JavaScript : tableau d’assemblage resserré sous 520 px de scène (cartons de
8,6u et 6,4u) ; planche III « petite » quand le champ fait moins de 480 px (seulement les lieux de
rang 1–2 et une courte liste de repères, pas d’écus, pas de noms de rivières ni d’oronyme).
Niveaux de détail selon la largeur de terrain montrée : le levé du port apparaît entre 4,5 km et
2,5 km (I) ou 4,6 km et 2,6 km (II) ; rivières au-delà de 3 km, ruisseaux et routes secondaires
en deçà de 30 km (II).

## Règles de design

À faire :

- **Une encre par classe d’objets.** Noir pour le cadre, le texte, le plan et ses objets ; bleu
  pour l’eau ; bistre pour le relief ; magenta réservé à la *surimpression* (un second système, un
  doute, une désignation) et aux états d’interaction. Une nouvelle classe d’objets prend une
  encre existante ou un grisé, pas une nouvelle couleur vive.
- **Toute carte vit dans le cadre** : double filet, bande graduée, amorces étiquetées loin des
  coins. Une coordonnée se lit **dans la bande** (onglet plein pour le réticule, onglet au trait
  pour une épingle), jamais dans une infobulle flottante.
- **L’appareil cartographique sert de commande** : la légende allume et éteint les couches, les
  cartons de situation choisissent l’échelle, le tableau d’assemblage change de planche. Un
  nouveau contrôle doit avoir son équivalent sur une carte imprimée.
- **Une seule carte, plusieurs cadrages** : on passe d’une vue à l’autre par un mouvement de
  caméra continu (`useCadre`), jamais par une coupe ; les écritures (`.at-ecrit`) ne se posent
  qu’une fois la caméra arrivée.
- Didone pour ce qui se lit comme une carte imprimée (titres, valeurs, cotes, hydronymes,
  citations), grotesque pour ce qui se manipule et s’étiquette. Capitales toujours espacées,
  chiffres toujours alignés (`lining-nums`), tabulaires quand ils forment une colonne.
- Écritures sur la carte détourées par un halo couleur papier (`paint-order: stroke`), jamais par
  une boîte ; hydronymes en italique espacé posés sur l’axe réel du cours d’eau.
- Toutes les tailles en multiples de `u`, tous les traits en multiples de `--t`.
- Une valeur affichée est calculée (distances, écarts, échelles, coordonnées) : pas de chiffre
  décoratif.

À ne pas faire :

- Ni ombre, ni arrondi, ni dégradé (hormis le raster hypsométrique), ni carte « tuile » avec
  boutons + / −, ni icônes, ni pastilles, ni cartes à fond coloré dans la marge.
- Pas de troisième police, pas de bas-de-casse espacé hors des écritures cartographiques, pas de
  liens bleus (les liens sont noirs soulignés, magenta au survol).
- Pas de magenta décoratif : s’il apparaît, il signifie « autre système » ou « ce que vous
  désignez ».
- Pas d’animation en dehors de la caméra et des fondus d’encre ; rien qui ne s’éteigne avec
  `prefers-reduced-motion`.
- Ne pas ajouter de texte du scénario dans `src/design/` : il va dans `src/contenu/textes.ts`.

## Composants réutilisables

Tous lisent le contexte `useAtlas()` (unité `u`, mode étroit, caméra) et doivent donc être rendus
sous `Atlas` (ou sous un `AtlasCtx.Provider`).

| Élément (fichier) | Rôle et propriétés |
| --- | --- |
| `Atlas` (`index.tsx`, export par défaut) | `{ exp: 1 \| 2 \| 3 ; surExp(n) }` (`DesignProps`). Racine `.d-atlas`, calcule `u` et `etroit`, fournit le contexte, écoute ← / →. |
| `useAtlas()`, `AtlasCtx`, `Ctx` (`commun.tsx`) | Contexte : `u`, `etroit`, `largeur`, `exp`, `surExp`, `camera` (dernière emprise montrée), état conservé des planches (`etape`, `ech`, `second`, `coord` et leurs mutateurs). |
| `typo(s)`, `ROMAIN` | Espaces insécables de ponctuation haute ; chiffres romains des planches. |
| `fenetre(centre, largeurM, ratio, limites?)` | Emprise centrée de `largeurM` m au rapport donné, réduite et recentrée pour tenir dans `limites`. |
| `echelleNominale(emprise)` | Échelle qu’aurait la planche imprimée sur 18 cm, arrondie à deux chiffres significatifs. |
| `useCadre(calc, deps)` → `EtatCadre` | Mesure le cadre (`ref`, `W`, `H`, bande `b`, champ `w` × `h`) et pilote la caméra : quand l’emprise demandée par `calc(ratio)` change, la vue `v` glisse de l’ancienne à la nouvelle (520 ms + 70 ms par facteur 2 de zoom, accélération cubique) ; `vCible`, `mouvement`. |
| `Cadre` | Le cadre gradué. Props : `c` (état de `useCadre`), `etiquette` (description accessible), `graduations` (par côté : `{ amorces, encre?, indefini? }`), `epingles` (`{ cote, pos, texte, encre }`), `reticule` (px du champ ou `null`), `lecture` (`{ bas?, gauche?, haut?, droite?, encreSecond? }`), `surReticule`, `children` (SVG découpé au filet), `dessus` (SVG non découpé), `html` (HTML posé sur le champ), `className`. |
| `carroyagePlan(v, pas, pasLab?)`, `carroyageScr(v, scr, pas, pasLab?)`, `droiteScr(v, scr, axe, valeur)`, `pasRond(k, minPx)` | Lignes et amorces du carroyage du plan (UTM 19N NAD83) et d’un second système projeté ; pas « rond » lisible. |
| `amorcesGeo(v, minPx?)`, `croiseMeridien`, `croiseParallele` | Amorces géographiques (de la seconde au degré) sur les quatre bords. |
| `EchelleGraphique({ v, nominal? })` | Barre à quatre cases, longueur ronde proche de 13u, en m ou km ; fraction « 1 : n » si `nominal`. |
| `Cartons({ niveaux, largeurs, actif, surChoix, point?, mode, etiquette })` | Suite de cartons de situation emboîtés reliés par des rappels ; chaque carton est un bouton (`mode` `"page"` → `aria-current`, `"choix"` → `aria-pressed`) ; `point` ajoute un symbole cliquable et sa légende. |
| `Assemblage()`, `rendreFocusAuTableau()` | Tableau d’assemblage (région → port → station) qui change de planche et rend le focus après un changement au clavier. |
| `Planche({ carte, pied, marge })` | Mise en page de la feuille : en-tête de marge (numéro, titre, accroche tirés de `EXPERIENCES`), corps, assemblage. |
| `surTrace(t, f, v)` | Point et angle à la fraction `f` d’un tracé (pose d’écritures le long d’une ligne). |
| `TRACES`, `Plan({ v, children, opacite?, className? })`, `matricePlan(v)`, `BOITE_REGION` (`fond.tsx`) | Tracés du fond en coordonnées locales, calculés une fois ; groupe SVG placé par transformation, traits à épaisseur d’écran (`vector-effect: non-scaling-stroke`). |
| `Hydro({ v, ruisseaux? })`, `PortDetail({ v, opacite?, planimetrie? })` | Hydrographie (lignes sous les surfaces) ; levé détaillé du port, découpé en retrait de son emprise. |
| `largeurTerrain(v)`, `rampe(v, loin, pres)` | Largeur de terrain montrée ; rampe 0 → 1 pour les niveaux de détail. |
| `axeFleuve(xs, bras)`, `AXE_AMONT(de?, a?)`, `AXE_AVAL(de?, a?)`, `courbe(pts, v)`, `tient(pts, v, n, corps, interlettre)` (`hydro.ts`) | Ligne de base d’un hydronyme le long du bras principal, lissée ; vérifie qu’un nom de `n` signes y tient. |
| `NoticeLeve` (`Exp1.tsx`, interne) | Cartouche qui se remplit champ par champ (`data-on`, `data-courant`). |
| `Symbole` (`Exp2.tsx`, interne) | Point de lecture : cercle et croisée, à l’encre donnée. |
| `Echantillon`, `placer`, `imageHypso` (`Exp3.tsx`, internes) | Échantillon de légende par couche ; placement glouton des écritures (six positions candidates) ; raster hypsométrique ombré, une cellule par pixel. |

## Interaction et accessibilité

**Clavier**

| Touche | Où | Effet |
| --- | --- | --- |
| ← / → | partout, sauf si le focus est dans un contrôle (bouton, lien, champ, élément à `tabindex`) | planche précédente / suivante ; depuis le tableau d’assemblage, le focus revient au carton de la nouvelle planche |
| Flèches (Maj : × 10) | cadre de la carte (focusable quand un réticule existe) | déplacer le réticule de 4 px (40 px) |
| ↑ / ↓ | liste des passes (planche I) | passe précédente / suivante |
| Flèches (Maj : × 10) | poignée du point A (planche II) | déplacer A d’un pas d’environ un quart de pixel, jamais moins d’un mètre |
| Tab, Entrée, Espace | partout | boutons natifs : passes, tirage, cartons, lectures B / C, couches, « Replacer le point » |

**Pointeur.** Survoler ou toucher le champ pose le réticule (mis à jour à chaque image ; planche I :
à partir de la passe 6) ; sa lecture s’imprime dans la bande du cadre. Le cadre a `cursor: crosshair` et `touch-action: pan-y`
(au doigt, un glissement vertical fait défiler la page). La poignée du point A (44 × 44 px,
`touch-action: none`, capture du pointeur) se glisse ; A reste à 3 % des bords de la vue. Dans
le tableau d’assemblage, le symbole de la station est lui aussi cliquable (le bouton accessible
est sa légende).

**Mouvement réduit.** `prefers-reduced-motion: reduce` supprime le glissement de caméra (la vue
saute à destination), les transitions du grand nombre (1,1 s, `cubic-bezier(0.65, 0, 0.2, 1)`) et
les fondus d’encre `at-tirer` (0,4 à 0,55 s).

**Focus et sémantique.** `:focus-visible` : contour magenta de 2 px, décalé de 2 px (−6 px dans la
poignée, 3 px sur les cartons). Le cadre n’a pas de contour : son filet extérieur passe au
magenta, plus épais. La carte est un `role="group"` avec `aria-roledescription="carte"` et une
description qui suit l’état (le SVG est `aria-hidden`) ; échelle graphique et teintes
hypsométriques sont des `role="img"` étiquetés. États : `aria-current="step"` (passe),
`aria-current="page"` (assemblage), `aria-pressed` (cartons d’échelle, lectures B / C, couches),
`aria-disabled` (tirage aux extrémités : les boutons restent focusables). Régions `aria-live`
polies : état du tirage, notice de l’étape, coordonnées, écart, index sous le réticule.

## Contrat de contenu

Ce que `src/design/` importe (relevé dans `template.json`, clé `contratDeContenu`) :

| Module | Noms |
| --- | --- |
| `contenu/content` | `AMBIGUITE_GEO`, `COORD`, `COUCHE`, `COUCHES`, `CoucheId`, `ETAPES`, `EXPERIENCES`, `GENRE_LIEU`, `LECTURES`, `LectureId`, `MESURE`, `NOTIONS_COUCHES`, `NOTIONS_SCR`, `NumExperience`, `degres`, `distanceLisible`, `dms`, `lectures`, `ligneStation`, `nb` |
| `contenu/textes` | `COMMUN`, `PLANCHE_1`, `PLANCHE_2`, `PLANCHE_3` |
| `moteur/geo` | `ATTRIBUTION`, `Emprise`, `Lieu`, `PORT`, `PlanEau`, `REGION`, `Riviere`, `Route`, `Station`, `Trace`, `Vue`, `altitude`, `cellule`, `chemin`, `grilleRelief`, `interpolerEmprise`, `ombrage`, `planEau`, `port`, `region`, `relief`, `riviereProche`, `routeProche`, `stationVQ`, `stations`, `vue` |
| `moteur/geodesy` | `EN`, `SCR`, `ScrId`, `depuisPlan`, `exprimer`, `lire`, `versPlan` |
| `moteur/hooks` | `pasClavier`, `useCouches`, `useGlisser`, `useMouvementReduit`, `useTaille` |
| `moteur/design` | `DesignProps` |

**Formes attendues de `content.ts`** (types dans `src/contenu/content.ts`) :

- `EXPERIENCES: Record<1 | 2 | 3, { titre; accroche; idee }>` — en-tête de chaque planche.
- `ETAPES: Etape[]` — **huit** passes, dans cet ordre de rôles, car `Exp1.tsx` raisonne par indice :
  0 valeur, 1 unité, 2 grandeur, 3 date, 4 lieu (le nombre devient étiquette), 5 coordonnées sans
  système (doute), 6 système de référence, 7 voisinage (recul vers la région). Champs lus :
  `id`, `ajout`, `question`, `concept`, `explication`, `lecture`.
- `MESURE.valeurTexte` (et, pour `textes.ts`, `date`, `heure`, `fuseau`, `station`, `cours`).
- `AMBIGUITE_GEO` : `{ nad27: { x, y }, ecart, direction }` — la même latitude / longitude lue dans
  l’autre référentiel.
- `COORD: EN` — paire de départ de la planche II ; `LECTURES: LectureDef[]` (ids `"A" | "B" | "C"`,
  `scr`) ; `lectures(coord): Record<LectureId, Lecture>` (`x`, `y`, `ecart`, `direction`, `dE`, `dN`,
  `milieu`, `position`, `ou`).
- `NOTIONS_SCR.{ referentiel, projection, echelle }`, `NOTIONS_COUCHES.superposition`.
- `COUCHES: Couche[]` (ordre d’impression, du bas vers le haut) et `COUCHE` — les cinq `CoucheId`
  `relief`, `eau`, `routes`, `lieux`, `stations` sont câblés dans `Exp3.tsx` ; champs lus : `nom`,
  `modele`, `geometrie`, `nb`, `unite`, `description`.
- `GENRE_LIEU: Record<Lieu["genre"], string>`, `ligneStation(s): Record<string, string>`.
- Formats : `nb`, `dms`, `degres`, `distanceLisible` (typographie française).

**`textes.ts`** — chaque propriété est typée et commentée dans le fichier (interfaces
`TextesCommuns`, `TextesPlanche1`, `TextesPlanche2`, `TextesPlanche3`) :

- `COMMUN` : titres courts et désignations du tableau d’assemblage, largeur du cadrage régional
  (72 000 m), hydronyme du fleuve et tronçons de l’axe où l’écrire.
- `PLANCHE_1` : feuille de la station (620 m, décalages), tronçon amont, poses des étiquettes de
  stations, noms abrégés, unité, sujet, lieu et date du héros, champs de la notice de levé (avec
  l’indice de passe qui les révèle), descriptions accessibles, textes du doute, notes du pied.
- `PLANCHE_2` : centre de la feuille du port, trois échelles (`{ largeur, limites, nom }`), système
  de chaque lecture, repères du Vieux-Port, axe de l’hydronyme au quai, lieux par échelle, lieux
  « où tombe la lecture », gabarits accessibles, légendes des points, réglages du carton de
  situation, notes de conversion / projection, rubriques de cause, lien « replacer ».
- `PLANCHE_3` : bornes des huit teintes hypsométriques, écus, poses des étiquettes de stations,
  règle d’abréviation des toponymes, rivières nommées et position de leur nom, oronyme posé à la
  main, lieux gardés en petit format, description accessible, valeur de l’échantillon, colophon.

Positions et emprises sont en mètres dans le plan (UTM 19N NAD83) ; décalages d’étiquettes en
unités `u`. Les gabarits (`etiquetteCarte`, `poignee`, `notes.B.texte`…) reçoivent des valeurs déjà
formatées par `nb` / `distanceLisible`.

**Données** (`moteur/geo.ts` lit `contenu/donnees.ts`) : `regionBrut` (`emprise`, `eau` — le
**premier** plan d’eau doit être le cours d’eau principal —, `rivieres`, `routes`, `lieux`, `boises`,
`traverse`), `portBrut` (`emprise`, `eau`, `rues`, `batiments`), `reliefBrut` (`emprise`, `pas`, `nx`,
`ny`, `altitudes`, `courbes`), `stationsBrut` (`Station[]`), `LIEUX_REPERES` (lieux promus au rang 3),
`ID_STATION_PRINCIPALE`, `ATTRIBUTION_DONNEES`. Types : `PlanEau`, `Riviere`, `Route`, `Lieu`, `Station`,
`Trace` dans `src/moteur/geo.ts`.

## Libellés propres au design

Restent dans `src/design/` parce qu’ils nomment l’appareil lui-même, quel que soit le scénario :

- **Feuille et marge** : « Planche I / II / III », « Marge de la planche », « Tableau d’assemblage »,
  « Tableau d’assemblage des planches », « Trois planches, trois cadrages du même territoire ».
- **Cadre** : « carte » (`aria-roledescription`), « Flèches : déplacer le réticule ; Maj : par grands
  pas. », suffixe « ? » (espace fine) des graduations sans système, « m E » / « m N » des amorces UTM.
- **Échelle** : « Échelle graphique : … kilomètres / mètres », « km », « m », « 1 : n ».
- **Planche I** : « Passes d’encre », « précédente », « Passe précédente », « Passe suivante »,
  « passe n sur 8 », « S’écrit », « Notice de levé », « pas encore porté ».
- **Planche II** : « Une seule paire de coordonnées », « Les coordonnées », « m E », « m N », « Le point A
  se déplace : faites-le glisser, ou utilisez les flèches. », « Flèches : déplacer ; Maj : dix fois
  plus vite. », « Deux lectures », « Seconde lecture, en surimpression magenta », « surimprimée »,
  « retirée », « d’écart, vers l’ / le … », « Explication », « A · B », lettres A, B, C, « Carton de
  situation », « Cadrer sur …, à l’échelle de 1 : n », « Cartons de situation : choisir le cadrage de
  la planche », « Carroyage …, au noir », « Carroyage …, en surimpression ».
- **Planche III** : « Légende — une encre par couche », « imprimée », « retirée », « polygones et
  lignes », « Teintes hypsométriques », « (m) », « Teintes hypsométriques, en mètres », « Système de
  référence : … — EPSG: … » (colophon), « Sous le réticule », « Promenez le réticule sur la planche :
  la marge nomme ce qu’il désigne et lit ses attributs. », « Rien d’imprimé ici : aucune couche ne
  couvre ce point. », « aucune ».
- **Table d’attributs** (vocabulaire du modèle de données de `moteur/geo.ts`) : `genre`, `population`,
  `position`, `numero`, `classe`, `longueur_km`, `type`, `superficie_km2`, `altitude`, `côté` ;
  « non renseignée », « (chaussées) », « (dans la planche) », « fleuve », « rivière », « lac »,
  « Plan d’eau sans nom », « Cellule i, j », « une cellule de la grille », « un point », « un
  polygone », « une ligne », « autoroute », « route principale », « route secondaire » ; « Altitude du
  terrain à cet endroit : … m. ».
- **Généralisation des écritures** : « Lac » → « L. », « Rivière » → « R. » (conventions françaises).

## Réutiliser ce modèle

### a) Même scénario, autres données

Garder `src/design/` et `src/moteur/` ; remplacer `src/contenu/`.

1. Dans `outils/fabriquer-donnees.mjs`, modifier les emprises `REGION` et `PORT` (mètres, UTM 19N
   NAD83), la liste `STATIONS` (identifiant, nom, position, niveau d’exemple, rive ; la station du
   port porte `port: true`), et au besoin les repères et noms de routes de la section « région ».
2. Installer les dépendances facultatives (`@mapbox/vector-tile`, `pbf`, `pngjs`, `mapshaper`,
   `d3-contour`, listées dans `optionalDependencies`) puis lancer `npm run donnees`. Le script
   télécharge une fois les tuiles vectorielles OpenStreetMap (Shortbread) et les tuiles de relief
   Terrarium (cache dans `outils/.cache/`) et réécrit `src/contenu/donnees/*.json`.
3. Dans `src/contenu/donnees.ts`, ajuster `LIEUX_REPERES`, `ID_STATION_PRINCIPALE` et
   `ATTRIBUTION_DONNEES`.
4. Dans `src/contenu/content.ts`, réécrire `MESURE`, `ETAPES` (en gardant les huit rôles),
   `LECTURES[].ou` et les bornes du port codées dans `lectures()` (elles reprennent `PORT`).
5. Dans `src/contenu/textes.ts`, reprendre tout ce qui est posé à la main : centres et cadrages,
   tronçons d’axe, poses d’étiquettes, repères, listes de lieux et de rivières, oronyme, écus,
   bornes hypsométriques (adaptées au relief), textes et descriptions accessibles. Vérifier chaque
   planche en 1440 × 900 et en 1920 × 1080 : les positions d’étiquettes n’ont pas de détection
   de collision (sauf lieux et écus de la planche III).

Au-delà du fuseau UTM 19, il faut aussi toucher au moteur : le plan de dessin (`versPlan`,
`depuisPlan`) et les systèmes de la planche II sont définis dans `src/moteur/geodesy.ts`, et
`contenu/donnees/ntv2-extract.json` ne couvre que la région de Québec (le script ne le régénère pas).

### b) Monter le design dans une autre application React

Copier `src/design/`, `src/moteur/` et `src/contenu/` en gardant leurs positions relatives (le
design importe `../moteur/…` et `../contenu/…`), puis :

```tsx
import Atlas from "./atlas/design/index";

<div style={{ position: "relative", height: "100vh", overflow: "hidden", containerType: "size", containerName: "scene" }}>
  <Atlas exp={exp} surExp={setExp} />
</div>
```

- **Conteneur** : `.d-atlas` est en `position: absolute; inset: 0` ; l’hôte doit donc être
  positionné et avoir une hauteur définie. Il doit aussi déclarer `container-type: size` et
  `container-name: scene` (les règles `@container scene` du format étroit en dépendent). Le
  design se dimensionne d’après la taille mesurée du conteneur, pas de la fenêtre.
- **Navigation** : le design ne change pas lui-même de planche ; il appelle `surExp(n)` et attend
  que l’hôte lui repasse `exp`. Il écoute ← / → sur `window` tant qu’il est monté.
- **Polices** : `index.tsx` importe les quatre feuilles Fontsource ; le bundler doit accepter les
  imports CSS et les fichiers `.woff2` (Vite le fait). Ajouter `@fontsource-variable/bodoni-moda`
  et `@fontsource-variable/libre-franklin` aux dépendances de l’hôte.
- **CSS** : tous les sélecteurs sont préfixés par `.d-atlas` (et `.d-atlas--etroit`) ; seules
  fuites globales : le nom d’animation `@keyframes at-tirer`. À l’inverse, `.d-atlas` remet à zéro
  marges, listes et boutons à l’intérieur, mais une règle globale très spécifique de l’hôte peut
  encore y entrer.
- Données JSON importées avec `with { type: "json" }` (TypeScript `resolveJsonModule`). Rendu
  côté client seulement (mesure, `matchMedia`, `<canvas>`).

### c) Un nouveau sujet

À garder : les jetons (papier, encres par classe, magenta de surimpression), le couple didone /
grotesque et son échelle en `u`, les traits en `--t`, et l’appareil — `Cadre` et `useCadre`
(cadre gradué, réticule, onglets, caméra continue), carroyages et amorces, `EchelleGraphique`,
`Cartons` et `Assemblage`, `Planche`, la technique du fond « dans le plan » (`fond.tsx`), le motif
de la notice qui se remplit champ par champ, la légende-commande et l’index « Sous le réticule ».

À réécrire : les trois planches (`Exp1.tsx`, `Exp2.tsx`, `Exp3.tsx` racontent ce scénario-ci),
`hydro.ts` (propre à un grand fleuve et à son chenal sud), `content.ts`, `textes.ts` et les
données. Le modèle convient à un sujet qui se raconte **sur une carte** et en cadrages
successifs d’un même territoire ; pour un sujet sans territoire, mieux vaut un autre modèle.

## Limites connues

- **Format étroit, téléphone (390 × 844).** Tout passe sur une colonne qui défile : la carte
  (carrée) est en haut, les commandes dessous ; à la planche I, on tourne les passes alors que la
  carte est hors de l’écran. Planche III : les valeurs des stations se chevauchent autour de
  Québec (4,31 / 4,38 / Lévis), le nom du fleuve ne tient plus, rivières, oronyme et écus
  disparaissent. Planche II : les repères proches du bord gauche sont coupés (« Château
  Frontenac »). Le tableau d’assemblage peut défiler horizontalement.
- **Le seuil du format étroit est large** : toute scène de moins de 1180 px de large *ou* de
  moins de 640 px de haut (une tablette 1024 × 768, une fenêtre de portable basse) reçoit la
  colonne unique qui défile.
- **Positions posées à la main** (`textes.ts`) : réglées pour cette région et ces formats ; à
  reprendre avec d’autres données. Seuls les lieux et les écus de la planche III sont placés
  avec détection de collision.
- **Structure câblée** : huit passes à rôles fixes (planche I), paire B / C et carton des
  méridiens UTM 19 / MTM 7 (planche II), cinq couches nommées (planche III) ; `region.eau[0]` doit
  être le fleuve ; le choix du « bras sud » de `axeFleuve` vise l’île d’Orléans. Les niveaux de
  détail (2,5 à 30 km) sont réglés sur la taille du port et de la région.
- **Une seule instance par page** : identifiants SVG fixes (`at-axe1-amont`, `at-axe2`…) et
  drapeau de focus au niveau du module.
- **Moteur** : plan de dessin fixé à UTM 19N NAD83 ; extrait NTv2 limité à la région (au-delà, le
  décalage est celui du bord de la grille).
- **Accessibilité** : la notice `aria-live` de la planche I relit question, notion et explication à
  chaque passe ; le survol se signale surtout par la couleur ; les champs « pas encore portés »
  (#8d8d86) sont volontairement sous le contraste AA.
- **Rendu client seulement** ; rien ne s’affiche avant la première mesure du conteneur.
- Le raster hypsométrique est recalculé dans un `<canvas>` au premier affichage de la planche III
  (une fois par session).

## Licences

- Fond de carte (hydrographie, routes, lieux, bâti, rues) : © les contributeurs d’OpenStreetMap,
  sous licence ODbL ; l’attribution est imprimée sur les planches.
- Relief : tuiles Terrarium (Mapzen / AWS Open Data), dérivées du MNE du Canada de RNCan et de
  SRTM.
- Polices : Bodoni Moda et Libre Franklin, SIL Open Font License 1.1, distribuées par Fontsource.
- Niveaux d’eau, heure de mesure et courbe de marée : **valeurs d’exemple** à des fins
  pédagogiques, plausibles mais non mesurées. Positions, distances et transformations sont
  calculées (grille NTv2 de RNCan).
