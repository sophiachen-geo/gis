# Cabinet de géomatique — exposition en trois salles

**Identifiant :** `tpl-cabinet-geomatique` · **Classe racine :** `.d-musee` · **Entrée :** `src/design/index.tsx` · **Version :** 1.0.0

La scénographie d’un musée de sciences, appliquée aux objets de la géomatique. Trois salles
alignées sur un ruban horizontal, une par expérience : chacune pose au mur une question lisible
du fond de la classe et expose dans sa vitrine des objets du métier — une échelle limnimétrique
et les documents de sa station, une feuille de carte et un récepteur GNSS, une pile de plaques —
que l’on manipule depuis un pupitre noir (poussoirs, touches, levier, sélecteur, poignées,
interrupteur, sonde). La salle prédit d’abord ; l’objet tranche ensuite. Le design est propre à
la géomatique de deux façons : chaque notion est une **pièce d’un instrument réel** de la
discipline (graduations et zéro des cartes, table des marées, repère géodésique, note de marge
d’une carte, réglage de système d’un récepteur, couches superposées), et la seule convention de
couleur est celle des **cartes marines canadiennes** — chamois pour la terre, vert pour l’estran,
bleu pour l’eau — portée par les murs comme par toutes les cartes. On se déplace le long d’une
ligne incrustée dans le sol : le méridien de la station.

## Aperçu

![Les trois salles du Cabinet de géomatique](apercu/apercu.jpg)

| Salle | Bureau (1440 × 900) | Classe (1920 × 1080) |
| --- | --- | --- |
| 1 — Mesures : « 4,38 quoi ? » | [1-bureau.jpg](apercu/1-bureau.jpg) | [1-classe.jpg](apercu/1-classe.jpg) |
| 2 — Documents : « Mêmes coordonnées. Même endroit ? » | [2-bureau.jpg](apercu/2-bureau.jpg) | [2-classe.jpg](apercu/2-classe.jpg) |
| 3 — Représentations : « De quoi est faite une carte ? » | [3-bureau.jpg](apercu/3-bureau.jpg) | [3-classe.jpg](apercu/3-classe.jpg) |

## Démarrer

```bash
npm install
npm run dev      # serveur de développement Vite
npm run build    # tsc --noEmit, puis vite build → dist/
```

Ouvrir l’adresse affichée, puis ajouter `#1`, `#2` ou `#3` pour ouvrir la salle 1, 2 ou 3
(la coquille réécrit l’adresse quand on change de salle). Autres scripts : `npm run typecheck`,
`npm run preview`, `npm run donnees` (régénère les données de la région, voir plus bas).

## Structure des fichiers

```
src/
  design/      le design : composants et feuille de style (ne lit que contenu/ et moteur/)
  moteur/      la logique, sans style : géodésie, fond géographique, outils d’interaction
  contenu/     le contenu d’exemple — la partie à remplacer
  main.tsx     coquille : lit #1 / #2 / #3 et monte le design dans <main class="scene">
  scene.css    le conteneur de requêtes « scene » et quelques règles de base
```

**Design** (`src/design/`)

| Fichier | Rôle |
| --- | --- |
| `index.tsx` | Composant racine `Musee` (export par défaut) : caméra, ruban des trois salles, sol (méridien, médaillons, flèche), touches ← →. |
| `Salle1.tsx` | Salle 1, vitrine « Mesures » : échelle limnimétrique, documents de la station, carte murale, phrase à trous, verdicts, sept poussoirs. |
| `Salle2.tsx` | Salle 2, vitrine « Documents » : feuille de carte avec sa marge, récepteur GNSS, vote OUI / NON, sélecteur de réglage, levier de recul. |
| `Salle3.tsx` | Salle 3, vitrine « Représentations » : pile de cinq plaques en projection oblique, poignées, interrupteur de vue, sonde. |
| `commun.tsx` | Pièces communes aux trois salles : `Cartel`, `Objet`, `Repere`, `Verdict`, `Teintes`. |
| `plan.ts` | Outils de dessin : `cheminLocal`, `mesureDuCorps`, `lerp`, `typo`, `TEINTES_RELIEF`, `classeRelief`. |
| `musee.css` | Toute la feuille de style, préfixée `.d-musee` (jetons, gabarit, objets, pupitre, sol, formats étroits). |

**Moteur** (`src/moteur/`) — `geodesy.ts` (Mercator transverse par séries de Krüger, systèmes de
référence `SCR`, NAD27 ↔ NAD83 par grille NTv2, distances et azimuts) ; `geo.ts` (fond de carte
`region` / `port` / `relief` / `stations`, emprises, transformation plan → écran `vue()`, chemins
SVG, requêtes spatiales de la sonde) ; `hooks.ts` (`useGlisser`, `pasClavier`, `useAnime`,
`useCouches`, `useMouvementReduit`, `useTaille`) ; `design.ts` (type `DesignProps`).

**Contenu** (`src/contenu/`) — `content.ts` (textes pédagogiques communs et calculs du scénario :
étapes, mesure, marée, lectures, notions, couches, formats de nombres) ; `textes.ts` (les textes et
réglages du scénario que le design affichait en dur, groupés par salle) ; `donnees.ts` et
`donnees/*.json` (région de Québec : `region.json`, `port.json`, `relief.json`, `stations.json`,
`ntv2-extract.json`).

**À la racine** — `template.json` (manifeste et contrat de contenu), `jetons.json` (relevé
automatique de la feuille de style), `apercu/` (planche et six écrans), `outils/fabriquer-donnees.mjs`
(régénère les données de la région), `index.html`, `vite.config.ts`, `tsconfig.json`.

## Typographie

**Une seule famille : Bricolage Grotesque**, variable, du paquet
`@fontsource-variable/bricolage-grotesque` (5.3, fichier `standard.css`, importé par
`src/design/index.tsx`). Axes du fichier : `opsz` 12–96, `wdth` 75–100, `wght` 200–800 ;
sous-ensembles latin, latin étendu et vietnamien. Pile déclarée sur `.d-musee` :
`"Bricolage Grotesque Variable", "Arial Narrow", sans-serif`, avec `font-optical-sizing: auto`
(l’axe `opsz` suit la taille : le titre mural est plus serré, les petits textes plus ouverts).
La même famille sert au titre mural, aux chiffres, au texte courant, aux gravures des objets et à
l’écran du récepteur.

- **Graisses : deux seulement.** 500 pour le texte courant (graisse de la racine) et 700 pour les
  titres, les chiffres, les libellés et l’état « posé » (41 déclarations à 700, 20 à 500, aucune
  autre).
- **Chasse :** 100 % par défaut ; **88 %** (`font-stretch`) pour l’affichage : titre mural, chiffre
  d’écart, valeur 4,38, gravures et cotes des objets SVG, noms des poussoirs, boutons OUI / NON.

**Échelle — cinq tailles**, toutes dérivées de `--u` (voir Espacement) :

| Jeton | Formule (> 999 px) | 1440 × 900 | 1920 × 1080 | Formule (≤ 999 px) | 390 × 844 | Rôle |
| --- | --- | --- | --- | --- | --- | --- |
| `--t-titre` | `--u × 4.6` | 66,2 px | 79,5 px | `9.4cqw` | 36,7 px | titre mural (la question) ; 700, 88 %, interligne 0,98 |
| `--t-chiffre` | `--u × 5.6` | 80,6 px | 96,8 px | `15cqw` | 58,5 px | le chiffre « Entre A et B » (salle 2) ; 700, 88 %, interligne 0,86 |
| `--t-moyen` | `--u × 1.75` | 25,2 px | 30,2 px | `max(19px, --u × 1.75)` | 19 px | phrase à trous, mesure du corps, phrase d’avant le vote |
| `--t-lecture` | `max(16px, --u × 1.3)` | 18,7 px | 22,5 px | idem | 16 px | cartels, étiquettes d’objets, annonces, poignées, nom des vitrines au sol |
| `--t-petit` | `max(13px, --u × 1.02)` | 14,7 px | 17,6 px | `13px` | 13 px | numéro de cartel, notes, titres du pupitre, noms des poussoirs, OUI / NON des verdicts |

Hors de l’échelle, quelques commandes ont leur propre taille en `--u` : le relevé de coordonnées
(`× 2.3`, au moins 22 px en format étroit), le chiffre des capuchons (`× 2.1`), le numéro des
médaillons (`× 3.8`, `× 3.6` en étroit), OUI / NON du vote (`× 3.6`, au moins 30 px en étroit), le
référentiel du sélecteur (`× 1.6`). Dans les objets SVG, les tailles sont en unités du `viewBox` et
suivent la planche : gravures 21, valeur 42, cotes 27 (36 pour la station, 24 sans contour),
point d’interrogation 40, pastilles 21, marge de carte 21, lettres d’épingle 44, écran du
récepteur 20 / 17 / 26, texte en arc 18.

**Interlettrage.** Négatif pour l’affichage : titre mural et chiffre d’écart −0,02 em, valeur
4,38 −0,01 em. Positif seulement pour les petites capitales : OUI / NON des verdicts 0,03 em,
écran du récepteur 0,04 em, « REPÈRE GÉODÉSIQUE » en arc 2 (unités SVG). Partout ailleurs : 0.
Tous les chiffres sont en `tabular-nums`. `text-wrap: balance` pour les titres et les annonces,
`pretty` pour les étiquettes.

**Conventions françaises.** Espace fine insécable (U+202F) pour les milliers et devant « ? » dans
`content.ts` ; espace insécable (U+00A0) devant « : » et devant les unités. La fonction `typo()`
(`plan.ts`) ajoute l’insécable devant `: ; ? ! »` et après `«` dans les cartels et l’annonce de la
salle 2. Apostrophe typographique (’) partout.

## Palette

**Une seule convention : les teintes des cartes marines canadiennes.** Chamois = la terre ;
vert = l’estran (ce que la marée couvre et découvre) ; bleu = l’eau. Les trois murs prennent ces
trois teintes, et toutes les cartes de toutes les salles aussi. Le reste est noir (l’encre, le
pupitre) et blanc (les planches, les cartels). Il n’y a pas de couleur d’accent.

**Murs par salle.** Chaque salle peint trois bandes franches (pas de dégradé) : le mur jusqu’à
`100 % − --sol-h`, une plinthe de `--u × 0.3`, puis le sol. Le sol commun (`.d-musee__sol`) lit
`--sol-c` selon `data-salle` sur la racine : méridien, médaillons et flèche changent de teinte avec
la salle (transition de 0,5 s).

| Salle | Mur (`--mur`) | Sol (`--sol`, `--sol-c`) | Plinthe (`--plinthe`) |
| --- | --- | --- | --- |
| 1 — Mesures | `--terre` `#f2dc8a` | `--terre-sol` `#dcc46e` | `#b39a45` |
| 2 — Documents | `--estran` `#b6d08a` | `--estran-sol` `#9fbb73` | `#7c9a52` |
| 3 — Représentations | `--eau` `#a9d4ea` | `--eau-sol` `#8fc0d9` | `#679db8` |

**Toutes les couleurs** (feuille de style, puis valeurs écrites dans les composants) :

| Valeur | Jeton | Rôle |
| --- | --- | --- |
| `#f2dc8a` | `--terre` | la terre dans toutes les cartes (quai, plan du port, région) ; mur de la salle 1 ; case « terre » de la légende |
| `#dcc46e` | `--terre-sol` | sol de la salle 1 |
| `#d0b45a` | `--bati` | emprises de bâtiments sur les plans du port |
| `#b6d08a` | `--estran` | zone de marnage sur l’échelle limnimétrique ; mur de la salle 2 ; case « estran » |
| `#9fbb73` | `--estran-sol` | sol de la salle 2 |
| `#a9d4ea` | `--eau` | l’eau dans toutes les cartes et sur la plaque Hydrographie ; mur de la salle 3 ; case « eau » |
| `#8fc0d9` | `--eau-sol` | sol de la salle 3 |
| `#2a7399` | `--eau-trait` | rives et rivières sur la plaque Hydrographie (salle 3 seulement) |
| `#111` | `--encre`, `--focus` | texte, traits des objets, fond du pupitre et de la racine, poignées, médaillon courant ; anneau de focus sur les murs |
| `#fff` | — | planches, cartels, feuilles de carte, relevé ; texte et commandes du pupitre ; anneau de focus dans le pupitre ; halos et contours de lisibilité |
| `#555` | — | pièce absente : contours en tirets et gravures « ? » sur la planche blanche |
| `#666` | — | filets qui séparent les blocs du pupitre |
| `#7a7a7a` | — | épaisseur (ombre franche, sans flou) des touches relevées : capuchons, touche « Suivant », OUI / NON |
| `#bbb` | — | touche désactivée (texte et bordure en tirets) |
| `#b5b5b5` | — | libellé inactif de l’interrupteur ; lecture d’une plaque retirée |
| `#fff6` | — | intérieur de la sonde (blanc à 40 %) |
| `#b39a45`, `#7c9a52`, `#679db8` | `--plinthe` | plinthes des salles 1, 2, 3 |
| `#111`, `#fff` | (Salle2.tsx, Salle3.tsx) | épingles A / B, tracé pointillé A–B, flèche et bandeau « B est hors de la carte » ; fond blanc des plaques de la pile (opacité 0,94 en vue éclatée) |

**Hypsométrie** (plaque Relief, salle 3 ; seule teinte calculée en JS, `TEINTES_RELIEF` dans
`plan.ts`), dans la gamme du chamois. Les paliers sont dans `contenu/textes.ts`
(`SALLE3.paliersRelief`) :

| Altitude | < 10 m | 10–75 m | 75–150 m | 150–300 m | 300–450 m | ≥ 450 m |
| --- | --- | --- | --- | --- | --- | --- |
| Teinte | `#fbf4d8` | `#f4e6ad` | `#ebd487` | `#dcbd6b` | `#c59f55` | `#a67f43` |

**Contrastes** (WCAG, rapport calculé) : encre sur les murs 13,8 : 1 (chamois), 11,1 : 1 (estran),
12,0 : 1 (eau) ; encre sur les sols 10,9 / 8,8 / 9,6 : 1, et les mêmes rapports pour la teinte du sol
sur le noir (médaillon courant, flèche) ; blanc sur le pupitre 18,9 : 1 ; gris inactif `#b5b5b5` et
touche désactivée `#bbb` sur noir 9,2 et 9,8 : 1 ; gravure absente `#555` sur blanc 7,5 : 1. Les
couleurs non textuelles plus faibles sont doublées : filets `#666` sur noir (3,3 : 1) et ombre
`#7a7a7a` (4,4 : 1) sont décoratifs ; le trait `#2a7399` sur l’eau (3,3 : 1) borde un aplat déjà
distinct de la terre. Aucun état n’est porté par la couleur seule (voir Règles).

## Espacement et unités

Toutes les mesures dérivent d’une unité, **`--u: min(1cqw, 1.6cqh)`** : 1 % de la largeur de la
scène, limité par la hauteur pour que chaque salle tienne sans défilement. En 16 : 10 les deux
limites coïncident (1440 × 900 → 14,4 px) ; plus large que 16 : 10, la hauteur commande
(1920 × 1080 → 17,28 px) et le contenu occupe une bande de `100 × --u` centrée.

| Jeton | Formule | 1440 × 900 | 1920 × 1080 | Rôle |
| --- | --- | --- | --- | --- |
| `--u` | `min(1cqw, 1.6cqh)` | 14,4 px | 17,28 px | l’unité |
| `--marge` | `max(--u × 4, (100cqw − --u × 100) / 2 + --u × 4)` | 57,6 px | 165,1 px | marges latérales des salles et du sol : bande de 100 u centrée, 4 u de retrait |
| `--col-g` | `--u × 29` | 417,6 px | 501,1 px | colonne de gauche (titre, cartel, légende) |
| `--sol-h` | `--u × 9` | 129,6 px | 155,5 px | hauteur du sol (bande du méridien) |

Rythme : marge haute des salles `2.5u`, gouttière entre colonnes `3u` ; colonne de gauche,
intervalle `1.7u` ; mur, intervalle `1u` ; vitrine, intervalle `1.5u` ; cartel, rembourrage
`1.1u 1.4u 1.4u` ; pupitre, rembourrage `1.15u 1.5u 1.2u`, intervalle `1.5u`, hauteur minimale
`9.6u`, marge basse `−1.5u` (il descend sur le sol). Les épaisseurs sont aussi en `--u` : bord de
planche `0.24u`, filet du cartel `0.2u`, anneau de focus `0.32u`, bord des médaillons `0.42u`, ligne
du méridien `0.5u`. Dans les SVG, les traits sont en unités du `viewBox` (2 à 5) ou en pixels
constants (`vector-effect: non-scaling-stroke`) sur les cartes qui se zooment.

En format étroit (≤ 999 px), `--u: clamp(8.6px, 2.15cqw, 16px)`, `--marge: --u × 2.4`,
`--sol-h: --u × 8` (à 390 × 844 : 8,6 px, 20,6 px, 68,8 px), et les cibles tactiles ont un minimum
en pixels : 52 px (capuchons, touches), 56 px (poignées, levier), 60 px (sélecteur), 64 px (vote),
48 px (sonde).

## Mise en page

**Le ruban de 300 %.** `.d-musee__camera` (absolue, `overflow: hidden`) contient
`.d-musee__ruban`, large de `300cqw`, où les trois salles (`100cqw` chacune) sont posées côte à
côte. Changer de salle translate le ruban de `−(exp − 1) × 100cqw` en 0,9 s
(`cubic-bezier(0.7, 0, 0.2, 1)`). La transition n’est active qu’après deux images
(`.d-musee--pret`) : pas de travelling à l’ouverture. Les deux salles hors champ sont `inert`.

**Le méridien au sol.** `nav.d-musee__sol` est posé au-dessus du ruban, en bas, haut de `--sol-h`,
et ne glisse pas avec les salles. Une ligne noire de `0.5u` le traverse (`::before`). À gauche,
« Méridien de la station » et sa valeur (71° 12′ 07″ O pour Vieux-Québec), sur une pièce de la
teinte du sol ; au centre, trois médaillons — des ellipses de `9.4u × 4.5u` dont le chiffre est
écrasé (`scaleY(0.62)`), un disque vu en perspective — avec le nom de la vitrine ; à droite, une
flèche découpée (`clip-path`) « Salle suivante », qui pointe vers la gauche en salle 3
(« Revenir à la salle 1 »). Le sol laisse passer le pointeur sauf sur les médaillons et la flèche.

**Le même gabarit dans les trois salles.** Grille de deux colonnes (`--col-g` | `1fr`) et deux
rangées (`1fr` | `auto`) :

- **à gauche** (sur les deux rangées) : le titre mural, le cartel, puis la légende des teintes,
  poussée au pied de la colonne ;
- **à droite, rangée 1 (le mur)** : la vitrine, puis l’annonce, poussée en bas ;
- **à droite, rangée 2** : le pupitre, bloc noir posé sur le sol.

| Salle | Colonne de gauche | Vitrine (colonnes) | Pupitre |
| --- | --- | --- | --- |
| 1 — Mesures | question ; cartel `1.n` ; phrase à trous ; trois verdicts ; légende | `22.5u` échelle limnimétrique \| `1fr` carte murale au-dessus des documents | sept poussoirs numérotés \| touches « Suivant » et « Tout retirer » |
| 2 — Documents | question ; relevé E / N ; cartel `2.0` (avant le vote) ou `2.1`–`2.3` ; légende | `1fr` feuille de carte \| `13u` récepteur GNSS ; sous la vitrine : écart A–B, mesure du corps, où l’on arrive | avant le vote : question et OUI / NON ; après : sélecteur de réglage \| levier « Reculer » \| « Recommencer » |
| 3 — Représentations | question ; cartel `3.n` de la plaque choisie ; légende | `37.5u` pile de cinq plaques et sonde \| `19u` poignées alignées sur les plaques | interrupteur « Vue éclatée / Vue de dessus » \| lecture « Sous la sonde » |

**Points de rupture** (requêtes de conteneur `@container scene`, aucune requête sur la fenêtre) :

- **≤ 1180 px** — la flèche du sol affiche son libellé court (« Suite », « Salle 1 ») ; le libellé
  long reste lu par les lecteurs d’écran. Médaillons plus rapprochés (`0.8u`).
- **≤ 999 px** — format étroit : nouvelle `--u` (voir plus haut), titres en `cqw`. Chaque salle
  défile verticalement, sur un fond uni `--mur`. Ordre de lecture : titre, relevé (salle 2),
  vitrine, pupitre, cartel, phrase, verdicts, légende. Vitrine 1 en deux colonnes `0.62fr | 1fr` ;
  vitrine 2 en une colonne, récepteur limité à 220 px ; vitrine 3 en une colonne, poignées en
  liste et tiges masquées ; résultat de la salle 2 en une colonne. Poussoirs sur deux rangs (quatre
  par rang), touches côte à côte ; sélecteur, levier, interrupteur et lecture sur toute la largeur ;
  lecture de la sonde sur plusieurs lignes. Sol à fond plein : seule la valeur du méridien reste
  (13 px), médaillons `7.6u × 4.4u` sans nom de vitrine.
- **≤ 560 px** — vitrine 1 en une seule colonne ; le méridien disparaît du sol ; la note de marge de
  la carte de la salle 2 (illisible à cette taille) est répétée dans son étiquette.

## Règles de design

**À faire**

- **Prédire, puis vérifier.** La question est au mur avant toute explication. En salle 2, la
  réponse (le point B, l’écart, le verdict) n’apparaît qu’après le vote OUI / NON, et le verdict
  rappelle la réponse donnée (« Vous aviez répondu NON. Bien vu… »).
- **Des objets, pas des widgets de questionnaire.** Chaque notion est une pièce dessinée d’un
  instrument (graduations, eau et zéro des cartes, plaque de station, table des marées, médaille du
  repère, note de marge, réglage du récepteur, plaque de couche). On ne coche pas une réponse : on
  pose une pièce et l’objet change.
- **Un numéro, trois endroits.** Le même numéro est sur le poussoir, dans le blanc de la phrase et
  sur la pastille de la pièce (`Repere`). Une pièce absente est en tirets gris (`#555`) avec un
  « ? » ; posée, elle est en trait noir plein.
- **Une seule convention de couleur, partout identique.** Chamois = terre, vert = estran,
  bleu = eau, sur les murs comme dans chaque carte et sur la légende `Teintes`. Ces teintes ne
  servent à rien d’autre : pas de vert « bonne réponse », pas de bleu « lien ».
- **Jamais la couleur seule.** Verdict : un carré plein ou vide **et** le mot OUI ou NON. Poussoir
  enfoncé : à plat, à la teinte du mur, cerclé, et nom souligné. Plaque : barre pleine ou en tirets
  **et** « posée » / « retirée ». Interrupteur : libellé actif en blanc, gras et souligné.
- **Le même gabarit dans chaque salle** : question et cartel à gauche, vitrine au centre, pupitre au
  même endroit, annonce sous la vitrine. Le cartel est numéroté `salle.objet` et tient en quarante
  mots au plus.
- **Aplats et trait noir.** Objets dessinés au trait noir sur planche blanche, cartes en aplats ;
  la seule ombre est l’épaisseur franche des touches relevées. Arrondis réservés aux objets
  physiques (récepteur, capuchons, médaillons, interrupteur, sonde).
- **Lisible de loin.** Titre mural à `4.6u` au moins, deux graisses, chiffres tabulaires ; sur
  bureau, rien ne défile : tout est dimensionné en `--u`.

**À ne pas faire**

- Pas de score, de minuterie, de rouge / vert de correction, de confettis : le verdict est dit en
  mots.
- Pas d’infobulle ni d’information au seul survol, pas de fenêtre modale.
- Pas de barre de navigation ni d’en-tête : la navigation est le sol.
- Pas de troisième graisse, de seconde famille, d’italique, de jeu d’icônes ou d’émoji.
- Pas de couleur d’accent, de dégradé ou d’ombre floue ; pas de nouvelle teinte de carte hors de la
  convention.
- Pas de fond de carte tuilé, de boutons de zoom ni de boussole : les cartes sont des plans
  pictographiques ; on « recule » avec le levier.
- Pas de paragraphe hors du cartel : l’annonce tient en une ou deux phrases.

## Composants réutilisables

| Composant / fonction | Fichier | Propriétés | Rôle |
| --- | --- | --- | --- |
| `Musee` (défaut) | `index.tsx` | `exp: 1 \| 2 \| 3`, `surExp(n)` (`DesignProps`) | La scène entière : ruban, salles, sol, touches ← →. Contrôlé : l’état de la salle appartient à l’hôte. |
| `Cartel` | `commun.tsx` | `numero`, `titre`, `children`, `note?` | Le cartel de musée : numéro sur un filet, titre gras, texte (passé par `typo()` si c’est une chaîne), note. Région `aria-live="polite"`. |
| `Objet` | `commun.tsx` | `nom`, `etat?`, `children`, `className?` | Un objet de la vitrine : planche blanche bordée de noir, puis étiquette (nom en gras, état en clair). |
| `Repere` | `commun.tsx` | `x`, `y`, `n`, `pose` | Pastille numérotée SVG (rayon 16) : en tirets tant que la pièce manque, pleine une fois posée. |
| `Verdict` | `commun.tsx` | `oui`, `children` | Ligne de verdict : case OUI (pleine) ou NON (vide) et la phrase. |
| `Teintes` | `commun.tsx` | — | Légende des teintes des cartes marines (terre, estran, eau). |
| `Trou` | `Salle1.tsx` | `id`, `plein`, `nom`, `large`, `children` | Un mot de la phrase, ou un blanc souligné de largeur minimale `large` (ch) portant le numéro de sa pièce. |
| `Echelle` | `Salle1.tsx` | `a(id)` (pièce posée ?) | L’échelle limnimétrique en coupe : quai, règle graduée de 0 à 6 m, index, eau, zéro des cartes, marnage, plaque de station. |
| `Documents` | `Salle1.tsx` | `a(id)` | La table des marées et le repère géodésique (médaille et fiche). |
| `CarteMurale` | `Salle1.tsx` | `mode` (`vide`, `nom`, `ambigue`, `point`, `voisinage`) | Ce qu’un SIG peut dessiner : feuille blanche, deux positions possibles, le point sur le plan du port, les stations de la région. |
| `Salle1`, `Salle2`, `Salle3` | `Salle*.tsx` | — | Les trois salles, avec leur état interne. |
| `Epingle` | `Salle2.tsx` | `x`, `y`, `lettre`, `cote`, `pleine` | Épingle A / B : pointe, tige oblique, tête ronde lettrée (pleine pour A). |
| `Recepteur` | `Salle2.tsx` | `choix: LectureId` | Le récepteur GNSS : coordonnées saisies, réglage en négatif, format. |
| `Plaque` | `Salle3.tsx` | `rang`, `t`, `visible`, `fond`, `children` | Une plaque de la pile : se place selon `matrice(rang, t)`, glisse et s’efface quand elle est retirée. |
| `matrice`, `applique`, `inverse`, `svgMat` | `Salle3.tsx` | — | Projection oblique de la pile (`t = 0` éclatée, `t = 1` vue de dessus) et son inverse pour la sonde. |
| `cheminLocal` | `plan.ts` | `traces`, `ox`, `oy`, `fermer`, `decimales` | Chemin SVG en mètres autour d’une origine : on zoome par transformation de groupe sans recalcul. |
| `mesureDuCorps` | `plan.ts` | `m` (mètres) | Traduit un écart en minutes de marche ou de route (libellés et vitesses : `SALLE2.corps`). |
| `typo` | `plan.ts` | `s` | Insécables devant `: ; ? ! »` et après `«`. |
| `TEINTES_RELIEF`, `classeRelief` | `plan.ts` | `h` (m) | Les six teintes hypsométriques et le palier d’une altitude. |
| `lerp` | `plan.ts` | `a`, `b`, `t` | Interpolation linéaire. |

## Interaction et accessibilité

**Clavier**

| Touche | Où | Effet |
| --- | --- | --- |
| ← → | focus sur la page, la racine ou le sol (médaillons, flèche) ; sans Ctrl, Alt, Maj ni Méta | salle précédente / suivante |
| Tab | partout | parcourt les commandes de la salle visible et du sol (les deux autres salles sont `inert`) |
| Entrée, Espace | médaillons, flèche, poussoirs, touches, vote, poignées, interrupteur | activer |
| ← ↑ / → ↓ | sélecteur de réglage (salle 2) | réglage précédent / suivant, en boucle ; le focus suit (tabindex itinérant) |
| flèches, Début, Fin… | levier (salle 2) | curseur natif `input type="range"`, 0 à 100 |
| ← → ↑ ↓ | sonde (salle 3) | déplace la sonde de 600 m ; avec Maj, de 6 km |

- **Boutons à accrochage.** Les sept poussoirs et les cinq poignées sont des `button` à
  `aria-pressed` ; on les pose et on les retire dans n’importe quel ordre. « Voisinage » reste
  focalisable avec `aria-disabled` tant que coordonnées et système manquent : l’appuyer explique
  pourquoi dans l’annonce. « Suivant » pose la prochaine pièce manquante ; « Tout retirer » revient
  à la valeur seule.
- **Levier.** `input type="range"` avec `aria-valuetext` (« carte large de 980 m » … « 72 km ») ; le
  libellé visible donne la même largeur.
- **Sélecteur.** `role="radiogroup"` de trois `role="radio"` avec `aria-checked`.
- **Interrupteur de vue.** `role="switch"`, `aria-checked`, nom « Vue de dessus ».
- **Sonde.** Bouton glissable au pointeur (capture, `touch-action: none`) ou aux flèches ; un clic
  sur la pile la pose sur la plaque la plus haute sous le pointeur. Sa lecture est une région
  `aria-live` reliée par `aria-describedby`.
- **Régions vivantes.** Cartels, phrase à trous, résultat de la salle 2 et lecture de la sonde sont
  `aria-live="polite"` ; l’annonce des salles 1 et 2 est `role="status"`.
- **Images.** Chaque objet SVG est `role="img"` avec un `aria-label` qui décrit son état courant
  (pièces présentes, valeurs, positions). Pastilles, numéros et noms de vitrine au sol sont
  `aria-hidden` ; les blancs de la phrase se lisent « [nom : inconnu] ».
- **Navigation.** Le sol est un `nav` nommé d’après le méridien ; le médaillon de la salle courante
  porte `aria-current="step"` ; chaque salle est une `section` nommée « Salle n, vitrine « … » —
  titre ». La racine est focalisable par programme (`tabIndex={-1}`).
- **Mouvement réduit.** Sous `prefers-reduced-motion: reduce`, le ruban ne glisse plus et toutes les
  transitions sont coupées ; `useAnime` saute directement à la cible (plaques, vue de dessus).
- **Focus.** `:focus-visible` : contour plein de `0.32u`, décalé de `0.26u`, en `--focus` — noir
  sur les murs et le sol, blanc dans le pupitre. La flèche du sol a un contour intérieur de la
  teinte du sol (décalage `−0.7u`) ; le sélecteur, un décalage de `0.5u`.

## Contrat de contenu

Le design lit uniquement les noms ci-dessous (relevés dans `template.json`, clé
`contratDeContenu`). Un autre contenu doit les fournir avec les mêmes formes.

**`contenu/textes.ts`** — les textes et réglages du scénario, groupés par salle :

| Export | Contenu |
| --- | --- |
| `VITRINES` | `Record<1 \| 2 \| 3, string>` : nom de la vitrine de chaque salle (« Mesures », « Documents », « Représentations »). |
| `SOL` | `meridien` (valeur affichée, calculée par `dms(MESURE.lon)`), `libelle`, `navigation(meridien)` (nom du `nav`). |
| `SALLE1` | `question` (fragments), `boutons` (`Record<EtapeId, string>`), `voisinageImpossible`, `enonce` (blancs : nom et largeur ; mots de remplissage ; liaisons), `verdicts`, `annonce`, `poussoirs`, `objets`, `echelle` (états, description, gravures), `documents` (états, description, heures de la table des marées, heure surlignée, gravures), `carte` (états, descriptions, `decalages` des étiquettes par identifiant de station, `stationIci`, cadrages du plan du port et de la loupe). |
| `SALLE2` | `question`, `releve`, `cartelDepart`, `cartelMemeSysteme`, `objets`, `carte` (états, note de marge, descriptions, `cadrageQuai`), `recepteur`, `reglages` (`ReglageRecepteur[]`, trois touches A / B / C), `commeLaCarte`, `ecart`, `avantVote`, `verdicts`, `annonce`, `vote`, `reglage`, `levier`, `corps` (mesure du corps : libellés et vitesses). |
| `SALLE3` | `question`, `geometries`, `pileEclatee`, `poignees`, `pasSonde` (m), `paliersRelief` (cinq bornes, m), `lecture` (phrases de la sonde). |

Les chaînes sont reprises telles que le design les affichait. Certaines phrases sont des tableaux
(`Fragments`) : chaque morceau devient un nœud de texte distinct, comme dans l’original ; les
fusionner déplace quelques glyphes (crénage). Les gabarits sont des fonctions qui reçoivent les
valeurs déjà formatées.

**`contenu/content.ts`** — textes communs et calculs (types dans ce même fichier) :

| Nom | Forme | Ce que le design en lit |
| --- | --- | --- |
| `NumExperience` | `1 \| 2 \| 3` | — |
| `EXPERIENCES` | `Record<NumExperience, { titre, accroche, idee }>` | `titre` (noms des salles et des médaillons) |
| `EtapeId` | `"valeur" \| "unite" \| "grandeur" \| "temps" \| "lieu" \| "coordonnees" \| "scr" \| "contexte"` | les huit identifiants (sept poussoirs + la valeur) |
| `ETAPES` | `Etape[]` | `id`, `concept`, `explication` ; le rang donne le numéro de cartel `1.n` |
| `capacites(posees)` | `(Set<EtapeId>) → { mesurable, interpretable, datee, situable, cartographiable, ambigue, complete }` | `mesurable`, `datee`, `cartographiable`, `ambigue`, `complete` |
| `MESURE` | objet | `valeurTexte`, `unite`, `grandeur`, `date`, `heure`, `station`, `lat`, `lon`, `scr.datumNom` |
| `VALEUR` | `number` (m) | hauteur de l’index sur l’échelle |
| `MAREE`, `maree(h)` | `{ pleineMer, basseMer }` (m) ; hauteur à l’heure décimale `h` | zone de marnage ; lignes de la table des marées |
| `AMBIGUITE_GEO` | `{ nad83: { x, y }, nad27: { x, y }, ecart }` (m, plan) | les deux positions de la loupe et leur écart |
| `COORD` | `EN` = `{ E, N }` (m) | le relevé et l’écran du récepteur |
| `LectureId`, `LECTURES`, `lectures()` | `"A" \| "B" \| "C"` ; `LectureDef[]` (`id`, `scr`, `titre`, `ou`) ; `Record<LectureId, Lecture>` (`x`, `y`, `ecart`…) | positions A / B, écart, titres de cartel, phrase « où » |
| `NOTIONS_SCR` | `{ referentiel, projection, sig, echelle, lecon }` | les quatre premiers |
| `CoucheId`, `COUCHES` | `Couche[]` — **cinq** couches, du bas vers le haut : `relief`, `eau`, `routes`, `lieux`, `stations` | `id`, `nom`, `modele`, `geometrie`, `nb`, `unite`, `description` |
| `NOTIONS_COUCHES` | `{ vectoriel, matriciel, superposition }` | `superposition` |
| `nb`, `metres`, `distanceLisible`, `degres` | formats français | nombres, mètres, distances, degrés décimaux |

**`moteur/geo.ts`** (types `Emprise`, `Trace`, `PlanEau`, `Route`, `Lieu`, `Station`, `Vue` dans ce
fichier ; données lues dans `contenu/donnees.ts`) : `REGION`, `PORT` (emprises en mètres, plan UTM
19N NAD83) ; `region` (`eau` — le premier plan d’eau est le fleuve —, `rivieres`, `routes`, `lieux`
avec leur rang) ; `port` (`eau`, `batiments`) ; `stations`, `stationVQ` (la station mise en scène,
`ID_STATION_PRINCIPALE`) ; `vue`, `cadre`, `interpolerEmprise`, `chemin`, `cheminEau`,
`grilleRelief`, `altitude`, `cellule`, `planEau`, `routeProche`, `lieuProche`, `stationProche`.
**`moteur/geodesy.ts`** : `SCR` (`Record<ScrId, Scr>` ; le design lit `id`, `datum`, `datumNom`,
`projection.fuseau`). **`moteur/hooks.ts`** : `pasClavier`, `useAnime`, `useCouches`,
`useGlisser`. **`moteur/design.ts`** : `DesignProps`.

## Libellés propres au design

Ces mots appartiennent au dispositif d’exposition, pas au scénario : ils restent dans
`src/design/`.

- **Sol et salles** (`index.tsx`) : « Salle n, vitrine « … » — titre » (nom des salles),
  « Salle n, … : titre » (médaillons), « Salle suivante », « Suite », « Revenir à la salle 1 »,
  « Salle 1 ».
- **Pièces communes** (`commun.tsx`) : « OUI » et « NON » des verdicts ; la légende « Teintes des
  cartes marines », « terre », « estran », « eau » — c’est la convention de couleur du design.
- **Salle 1** : « [nom : inconnu] » (blanc lu par les lecteurs d’écran), « Suivant » et
  « n · nom » sous la touche, « Tout y est », « Tout retirer », le format d’étiquette
  « — a, b. », le format d’heure « 7 h 30 », l’unité « m » de la règle, les « ? » des feuilles
  vides et de la loupe, les numéros 1 à 7.
- **Salle 2** : « Votre réponse », « OUI », « NON », « Reculer », « — carte de … », « carte large
  de … », « Recommencer », les lettres « A », « B », « E », « N », le format « UTM / MTM, fuseau … »
  (composé depuis `SCR`), les unités « m » / « km » de l’échelle graphique, le « ? » de l’écart
  avant le vote.
- **Salle 3** : « Vue éclatée », « Vue de dessus », « Carte vue de dessus », « Plaques posées : … »,
  « aucune », « Sonde. Déplacez-la avec les flèches ; Maj pour aller plus vite. », « posée »,
  « retirée », « plaque retirée », « Sous la sonde », « — E · N », « Mode … · … · … » (note du
  cartel).

## Réutiliser ce modèle

### a) Même scénario, autres données

Remplacer `src/contenu/` en gardant les mêmes exports.

1. Dans `outils/fabriquer-donnees.mjs`, modifier les emprises `REGION` et `PORT` (mètres, plan UTM
   19N NAD83) et la liste `STATIONS` (`id`, `nom`, `lon`, `lat`, `niveau` d’exemple, `rive` ; la
   station principale porte `port: true`), puis lancer `npm run donnees`. Le script télécharge les
   tuiles vectorielles OpenStreetMap (schéma Shortbread) et les tuiles de relief Terrarium (cache
   dans `outils/.cache/`) et réécrit `region.json`, `port.json`, `relief.json` et `stations.json`
   dans `src/contenu/donnees/`. Il lui faut le réseau et les dépendances optionnelles du
   `package.json` (`@mapbox/vector-tile`, `pbf`, `pngjs`, `mapshaper`, `d3-contour`), et une version
   de Node qui retire les types à l’import, puisque l’outil importe `src/moteur/geodesy.ts`
   (vérifié avec Node 22.23).
2. Dans `src/contenu/donnees.ts` : `LIEUX_REPERES` (lieux étiquetés à petite échelle),
   `ID_STATION_PRINCIPALE`, `ATTRIBUTION_DONNEES`.
3. Dans `src/contenu/content.ts` : la valeur, la date et l’heure (`VALEUR`, `MESURE`), les
   constantes de `maree()`, l’emprise du port écrite dans `lectures()` (331 000–333 200 E,
   5 185 800–5 187 500 N), les phrases « où » de `LECTURES` (cap Diamant, place de Paris,
   Appalaches), les exemples de `COUCHES` et les phrases d’`ETAPES` qui nomment Québec.
4. Dans `src/contenu/textes.ts` : les `decalages` des étiquettes (clés = identifiants de station),
   les cadrages (`cadrageQuai`, `largeurLoupe`), `paliersRelief`, les heures de la table des marées,
   la note de marge (« NAD83 (SCRS), projection UTM, fuseau 19N »), « cinq stations », et les
   comptes « (5) », « (6) », « sur 7 ».

Le plan de dessin reste UTM 19N NAD83 (`versPlan` dans `moteur/geodesy.ts`) : une région loin du
fuseau 19 (71° O–66° O ; Québec est à 71,2° O) se dessine déformée. L’extrait NTv2
(`donnees/ntv2-extract.json`, de la grille nationale NTv2_0.gsb de RNCan, pas de 0,1°) ne couvre que
72,0° O–70,4° O et 46,4° N–47,3° N et n’est pas régénéré par l’outil : au-delà, le décalage
NAD27 → NAD83 est celui du bord de la grille.

### b) Monter le design dans une autre application React

```tsx
import Cabinet from "./cabinet/design/index";

<div style={{ position: "relative", width: "100%", height: "100vh", containerType: "size", containerName: "scene" }}>
  <Cabinet exp={salle} surExp={setSalle} />
</div>
```

- **Conteneur.** Un élément positionné, de taille définie, avec `container-type: size` et
  `container-name: scene` : la racine `.d-musee` est `position: absolute; inset: 0`, se dimensionne
  en `cqw` / `cqh` et ses points de rupture sont des `@container scene`. Copier `src/scene.css`
  (`.scene`) donne exactement le cadre d’origine.
- **Polices.** Ajouter `@fontsource-variable/bricolage-grotesque` aux dépendances ; l’import est
  dans `design/index.tsx` (l’outil de construction doit accepter les imports CSS). À défaut, la pile
  retombe sur « Arial Narrow ».
- **Styles.** Toutes les classes sont préfixées `.d-musee` ; la feuille fixe elle-même
  `box-sizing` et la famille des boutons. Les règles de `scene.css` sur `button, select, input`
  (`font: inherit; color: inherit`) font partie du cadre d’origine : les garder pour un rendu
  identique.
- **État.** Le composant est contrôlé : l’hôte garde la salle (`exp`) et la change dans `surExp`.
  Il écoute ← → sur `window` quand le focus est sur `body`, sur la racine ou dans le sol.
- **Environnement.** React 19 (propriété `inert`), rendu côté client seulement (la salle 3 dessine
  le relief dans un `canvas`).
- Copier `design/`, `moteur/` et `contenu/` ensemble : les chemins d’import sont relatifs.

### c) Un nouveau sujet

**Garder** : le dispositif — le ruban de trois salles et le sol (`index.tsx`, sections « caméra »,
« salle » et « sol » de `musee.css`), l’unité `--u` et l’échelle des cinq tailles, les deux
graisses, les bandes mur / plinthe / sol, le gabarit gauche / mur / pupitre, le pupitre et son
vocabulaire de commandes (poussoir à accrochage, touche relevée, vote, sélecteur, levier, poignée,
interrupteur, sonde), `Cartel`, `Objet`, `Repere`, `Verdict`, la séquence prédire-puis-vérifier et
la règle d’une seule convention de couleur.

**Réécrire** : les objets dessinés, qui sont le sujet (`Echelle`, `Documents`, `CarteMurale`,
`Recepteur`, la feuille de carte de la salle 2, la pile de la salle 3) ; `contenu/content.ts` et
`contenu/textes.ts` ; les fonctions du moteur qu’ils appellent. Si le sujet n’est plus
hydrographique, remplacer les trois teintes et la légende `Teintes` par une autre convention réelle
de la discipline (celle des cartes topographiques, par exemple), mais une seule, appliquée aux murs
et à toutes les cartes.

## Limites connues

- **Téléphone (390 × 844, vérifié).** Chaque salle défile (1754, 1591 et 1394 px de haut, soit 1,6
  à 2,1 écrans) ; le pupitre des salles 1 et 2 est sous le pli. En salle 2, **avant le vote**, le
  bloc « Entre A et B / ? » est écrasé dans une colonne étroite : le paragraphe
  `.d-musee__ou--large` garde `grid-column: 2 / 4` alors que la grille étroite n’a qu’une colonne.
  Les textes gravés dans les SVG suivent la planche : la marge de la carte de la salle 2 tombe vers
  8 px (d’où sa répétition dans l’étiquette sous 560 px), les gravures des documents vers 14 px.
- **Structures fixes.** Trois salles exactement (`exp: 1 | 2 | 3`) ; cinq plaques exactement (la
  géométrie de la pile est calculée pour cinq) ; sept poussoirs liés à `EtapeId` ; trois réglages
  A / B / C, B par défaut.
- **Échelle limnimétrique graduée de 0 à 6 m** : une valeur hors de cette plage sort de la règle.
- **Seuils réglés pour la région** dans les composants : détail du port sous 4,2 km de large,
  effacement du trait de rive entre 2,5 et 11,5 km, annonce « hors carte » au-delà de 55 % du
  levier, choix des lacs (nom commençant par « Lac », 3 km² et plus), grille de relief agrégée par 4.
- **Espaces.** Hors des cartels et de l’annonce de la salle 2, les textes portent une espace
  ordinaire devant « : » et « ? » (étiquettes, gravures, noms accessibles) : un « ? » peut passer
  seul à la ligne.
- **Densité.** Peu d’information par écran : fait pour ouvrir un cours, pas comme outil de
  référence. Les grandes commandes consomment l’écran ; la précision cartographique est
  volontairement sacrifiée aux plans pictographiques.
- **Clavier global.** ← → sont écoutés sur `window` ; dans une page hôte, ils ne jouent que si le
  focus est sur `body`, la racine ou le sol.
- **Commentaires de l’outil.** L’en-tête de `outils/fabriquer-donnees.mjs` mentionne
  `scripts/.cache/` et `src/core/data/` ; le script écrit en réalité dans `outils/.cache/` et
  `src/contenu/donnees/`.

## Licences

- Fond de carte : © les contributeurs d’OpenStreetMap, sous licence ODbL (tuiles vectorielles,
  schéma Shortbread).
- Relief : tuiles Terrarium (Mapzen, AWS Open Data), à partir du MNT du Canada de RNCan et de SRTM.
- Décalages NAD27 → NAD83 : extrait de la grille NTv2 nationale de Ressources naturelles Canada.
- Police : Bricolage Grotesque, © The Bricolage Grotesque Project Authors, SIL Open Font License
  1.1, distribuée par Fontsource.
- Les niveaux d’eau des stations et la table des marées sont des **valeurs d’exemple**,
  plausibles mais non mesurées. Positions, distances et transformations sont calculées.
