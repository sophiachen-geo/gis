# Essai visuel — la ligne d’eau

**Identifiant :** `tpl-essai-visuel` · **Classe racine :** `.d-essai` · **Entrée :** `src/design/index.tsx`

Un essai graphique que l’on fait défiler, sans page ni panneau : le texte et l’image partagent un
seul tableau continu, et c’est le défilement qui le transforme, dans les deux sens. L’idée maîtresse
est la **ligne d’eau**. Le nombre 4,38 apparaît d’abord seul, immense ; on lui donne une unité, puis
l’eau monte dans la page jusqu’à lui, contre l’échelle de marée d’un quai : la valeur devient
littéralement le niveau de remplissage de l’écran. La marée se joue ensuite de minuit à 7 h 30, la
caméra s’élève, l’horizon sort par le haut, la page est pleine d’eau et le plan du port en émerge.
De là, un zoom continu va du quai à la région. Le modèle est propre à la géomatique parce que chaque
transformation du tableau est une opération du métier : décrire, dater et localiser une mesure,
changer d’échelle, lire les mêmes coordonnées dans deux systèmes de référence (NAD83, NAD27, MTM),
superposer des couches qui partagent un même système. Partout, l’encre change à la rive : sombre
sur la terre, claire sur l’eau, la coupure suivant exactement le trait de côte.

## Aperçu

![Les trois chapitres de l’essai](apercu/apercu.jpg)

| Chapitre | Bureau (1440 × 900) | Classe (1920 × 1080) |
| --- | --- | --- |
| I · Une valeur prend son sens | [1-bureau.jpg](apercu/1-bureau.jpg) | [1-classe.jpg](apercu/1-classe.jpg) |
| II · Mêmes coordonnées, deux endroits | [2-bureau.jpg](apercu/2-bureau.jpg) | [2-classe.jpg](apercu/2-classe.jpg) |
| III · Une carte, des couches | [3-bureau.jpg](apercu/3-bureau.jpg) | [3-classe.jpg](apercu/3-classe.jpg) |

Les captures montrent les états posés : chapitre I défilé de 3 hauteurs de scène (la marée vient de
se jouer), chapitre II de 3 (« Pourquoi ? »), chapitre III de 6 (le dernier pas, « à vous »).

## Démarrer

```sh
npm install
npm run dev      # serveur de développement Vite
npm run build    # vérification TypeScript, puis construction dans dist/
```

Dans l’adresse, `#1`, `#2` ou `#3` choisit le chapitre affiché au chargement ; en défilant d’un
chapitre à l’autre, la coquille de démonstration (`src/main.tsx`) met l’adresse à jour.

Autres scripts : `npm run typecheck`, `npm run preview`, `npm run donnees` (voir
[Réutiliser ce modèle](#réutiliser-ce-modèle)).

## Structure des fichiers

```
src/
  design/          le design : mise en scène, styles, interactions (à garder)
  moteur/          la logique, indépendante du design et du scénario
  contenu/         le contenu d’exemple : textes, scénario, données (à remplacer)
  main.tsx         coquille de démonstration : monte le design dans .scene, lit #1 #2 #3
  scene.css        le conteneur de requêtes « scene » et la remise à zéro minimale
apercu/            captures (planche et six écrans)
outils/            fabriquer-donnees.mjs : régénère src/contenu/donnees/*.json
jetons.json        relevé automatique de la feuille de style (propriétés, polices, couleurs)
template.json      manifeste : identifiant, entrée, polices, contrat de contenu, aperçus
```

**`src/design/`** — une ligne par fichier :

| Fichier | Rôle |
| --- | --- |
| `index.tsx` | Composant `Essai` (export par défaut) : la racine défilante, la lecture du défilement, le pas à pas au clavier, la synchronisation avec `exp`, le repère de marée, le titre et le pied. |
| `Chapitre1.tsx` | Chapitre I : le nombre, la coupe du quai, la marée, le plan, le doute, la région, la phrase finale. |
| `Chapitre2.tsx` | Chapitre II : le zoom continu, les deux bouées, la troisième lecture hors de la carte, la bouée à déplacer et son relevé. |
| `Chapitre3.tsx` | Chapitre III : la feuille, ses cinq calques, la phrase dont les mots retirent les couches, la sonde. |
| `pieces.tsx` | Pièces communes : `typo`, `Recit`, `Note`, `Bi`, `Bouee`, `StationValeur`, `placeValeur`, `Echelle`. |
| `outils.ts` | Interpolations pilotées par le défilement, teintes pour le dessin SVG, tracés du « monde » mémorisés, caméras, échelle graphique, présence d’un texte. |
| `essai.css` | Toute la feuille de style, préfixée `.d-essai`. |

**`src/moteur/`** — `geodesy.ts` (Mercator transverse, NAD27 → NAD83 par grille NTv2, définitions
des systèmes `SCR`), `geo.ts` (accès au fond régional, transformation de vue `vue()`,
`interpolerEmprise()`, requêtes spatiales de la sonde), `hooks.ts` (taille, glisser, flèches,
mouvement réduit, état des couches), `design.ts` (le contrat `DesignProps`).

**`src/contenu/`** — `content.ts` (le module pédagogique commun : mesure, étapes, lectures,
couches, notions, formats), `textes.ts` (les textes et les réglages propres à ce scénario),
`donnees.ts` et `donnees/*.json` (région de Québec).

## Typographie

Une seule famille : **Literata** variable, chargée par `@fontsource-variable/literata/opsz.css` et
`opsz-italic.css` (axes graisse et taille optique, romain et italique). Pile :
`"Literata Variable", Georgia, "Times New Roman", serif`. `font-optical-sizing: auto` laisse l’axe
`opsz` suivre le corps : le même dessin va du nombre géant (dessin de titrage, serré) aux étiquettes
de 13 px (dessin de texte, plus ouvert). Chiffres alignés partout (`lining-nums`) ; tabulaires
(`tabular-nums`) pour les coordonnées, les marges de la feuille et les valeurs des stations.

**Échelle** (trois jetons sur `.d-essai`, en unités du conteneur, bornés) :

| Jeton | Paysage | Portrait (≤ 19/20) | À 1440 × 900 | À 1920 × 1080 | À 390 × 844 |
| --- | --- | --- | --- | --- | --- |
| `--t-dit` | `clamp(21px, 2.05cqw, 44px)` | `clamp(20px, 5.4cqw, 31px)` | 29,5 px | 39,4 px | 21,1 px |
| `--t-expl` | `clamp(16px, 1.22cqw, 26px)` | `clamp(16px, 4.1cqw, 21px)` | 17,6 px | 23,4 px | 16 px |
| `--t-notion` | `clamp(13.5px, 1.03cqw, 21px)` | `clamp(13px, 3.5cqw, 17px)` | 14,8 px | 19,8 px | 13,7 px |

**Rôles :**

| Style | Classe | Corps et graisse |
| --- | --- | --- |
| Phrase du récit (2ᵉ personne) | `.d-essai__dit` | `--t-dit`, 600, interligne 1,14, approche −0,012em, `text-wrap: balance` |
| Terme de la discipline (portrait) | `.d-essai__notion` | `--t-expl`, 700, interligne 1,3 |
| Explication, définition | `.d-essai__expl` | `--t-expl`, 400, interligne 1,42, `text-wrap: pretty` |
| Note en marge | `.d-essai__note` (+ `b` pour le terme) | `--t-expl`, interligne 1,36 ; terme 700 |
| Numéro et titre de chapitre | `.d-essai__chapitre` | `--t-notion`, italique 500 ; numéro romain droit 700, espacé 0,08em, suivi de « — » |
| Titre du module | `.d-essai__titre` | `--t-notion`, italique 400 ; titre en romain 700 |
| Phrase du dernier pas | `.d-essai__phrase` | `--t-dit` × 0,82, 500 (400 pour la donnée du chapitre I), interligne 1,4 |
| Mots activables, bouton | `.d-essai__mot`, `.d-essai__bouton` | 650, soulignés d’un filet de 0,085em (0,16em au survol) |
| Relevé | `.d-essai__releve` | intitulés `--t-notion` italique ; valeurs `--t-expl` 600 |
| Pied | `.d-essai__pied` | `--t-notion`, italique, `--encre-2` |
| Le nombre | `.d-essai__hero-n` / `-m` | corps 100 px mis à l’échelle : de 28 % de la largeur de scène (403 px à 1440) à 7 % amarré au quai, 4,2 % sur le plan, 2,1 % à l’échelle de la région ; nombre 800 approche −0,025em, unité 300 |
| Étiquettes de la scène | `.d-essai__etq…` | corps calculé : chapitre I `max(13, min(27, 1,25 % W))`, II `max(13, min(26, 1,22 % W))`, III `max(13, min(24, 1,12 % W))` (portrait : 3,7 / 3,6 / 3,4 % W, plafonds 20 / 20 / 19) |

Variantes d’étiquettes : `--it` italique (notes de la scène, noms secondaires), `--lieu` italique
500 espacé 0,09em (noms de lieux), `--large` espacé 0,24em (le fleuve), `--fort` 700, `--valeur`
800 tabulaire (valeurs des stations, écarts « 224 m » à 2,3 × le corps), `--unite` 400.

**Règles :** pas de capitales ni de petites capitales ; l’italique porte ce qui est secondaire ou
toponymique, la graisse ce qui est nommé. Toute phrase du récit et des notes passe par `typo()` :
espace fine insécable devant `? ! ;`, insécable devant `:` et dans les guillemets, apostrophe
typographique, insécable entre un nombre et `m`, `km`, `h`, et autour de `×`.

## Palette

Les tons de l’estuaire, en aplats ; une seule paire de couleurs vives, celle du balisage maritime.
Les valeurs sont définies deux fois, à garder identiques : propriétés `--…` de `.d-essai`
(`essai.css`) et objet `TEINTES` (`outils.ts`) pour ce qui est dessiné en SVG depuis le JavaScript.

| Teinte | Valeur | Rôle |
| --- | --- | --- |
| `--brume` | `#e8ebe7` | Le fond de tout : la page, la terre sur le plan, la bande du récit en portrait, l’échancrure du repère. |
| `--eau` | `#557069` | L’eau : la page qui se remplit, le fleuve, les rivières, le contour de l’hydrographie. |
| `--eau-profonde` | `#48625d` | Dans la coupe, l’eau sous le zéro des cartes. |
| `--vase` | `#b7aa95` | Le fond du fleuve dans la coupe. |
| `--pierre` | `#3b3f3e` | Le quai ; les autoroutes ; l’extrémité sombre de la teinte hypsométrique. |
| `--encre` | `#14201f` | Texte et traits sur la brume et la terre. |
| `--encre-2` | `#45504e` | Texte secondaire (pied), mot d’une couche retirée. |
| `--ecume` | `#fbfdfa` | Texte et traits sur l’eau et la pierre ; intérieur des points. |
| `--vert` | `#1c7a55` | Bouée verte = lecture en **NAD83** (cylindrique : sommet plat). |
| `--rouge` | `#c5362c` | Bouée rouge = lecture en **NAD27** (conique : sommet pointu). |

Teintes complémentaires écrites en dur dans la feuille : `#d2d7d0` (bâti du port), `#c3c9c2` (rues),
`#5b6260` (routes principales). Le relief du chapitre III est une **teinte hypsométrique en sept
classes en aplats** (`CLASSES`, `Chapitre3.tsx`), mélange de la brume vers la pierre : < 10 m
(0 %), < 50 m (7 %), < 100 m (14 %), < 200 m (22 %), < 350 m (31 %), < 500 m (41 %), au-delà
(52 %), affichée sans lissage (`image-rendering: pixelated`). `TEINTES.fond` (`#2e4a4b`) est déclaré
mais inutilisé.

**Règle d’encre à la ligne d’eau.** Ce qui est posé sur l’eau ou la pierre s’écrit en écume ; ce
qui est posé sur la brume ou la terre, en encre. Quand un tracé ou une étiquette chevauche la rive,
`Bi` le dessine deux fois et la coupure suit exactement la rive (ou, dans la coupe, la ligne d’eau
elle-même : le nombre 4,38 change d’encre à la hauteur de l’eau). Les phrases posées sur le fleuve
reçoivent `clair` (écume).

**Contrastes** (WCAG 2) : encre sur brume 13,9:1 ; écume sur eau 5,3:1 ; écume sur eau profonde
6,5:1 ; écume sur pierre 10,4:1 ; brume sur pierre 8,9:1 (chiffres de l’échelle de marée) ; encre
sur vase 7,3:1 ; encre-2 sur brume 7,0:1. L’encre ne se pose jamais sur l’eau (elle n’y atteindrait
que 3,1:1) : c’est la raison d’être de la règle d’encre. Le vert et le rouge ont le **même**
contraste avec l’eau (1,0:1) : les bouées tiennent par leur liseré d’écume (5,2:1) et par leur
**forme**, jamais par la couleur seule.

## Mécanique du défilement

La racine `.d-essai` est elle-même le conteneur de défilement (`overflow-y: auto`, barre masquée).
Chaque chapitre est une section haute de `(N + 0,8) × 100cqh` dont la scène (`100cqh`) reste collée
en haut (`position: sticky`). Rien n’est déclenché : chaque élément est une fonction de la position.

- **Progression.** Au plus une fois par image (`requestAnimationFrame`), `lire()` calcule pour chaque
  chapitre `t = (scrollTop − haut du chapitre) / hauteur de scène`, borné à `[0, N − 1 + 0,8]` : un
  pas par hauteur de scène. Le pas `i` est en place à `t = i`. Le dernier pas reste en place pendant
  un palier de 0,8 hauteur (`PALIER` dans `outils.ts`, repris en CSS par `--palier` : à changer
  ensemble).
- **Pas par chapitre.** I : 9 pas + la phrase finale (N = 10, 10,8 hauteurs) ; II : 6 pas + « à
  vous » (N = 7, 7,8 hauteurs) ; III : 6 pas + « à vous » (N = 7, 7,8 hauteurs). Total :
  **26,4 hauteurs de scène**, plus le pied. Les chapitres commencent à 0, 10,8 et 18,6 hauteurs.
  `N1`, `N2`, `N3` sont dérivés de la longueur des tableaux `pas` de `textes.ts`.
- **Présence d’un texte.** `presence(t, i)` : apparition adoucie entre `i − 0,46` et `i − 0,2`,
  effacement entre `i + 0,2` et `i + 0,46` (opacité seule ; tout reste dans le document). Une dérive
  verticale de ± 3,5 % de la hauteur, proportionnelle à `i − t`, garde la phrase solidaire du geste.
- **Chapitre courant.** Celui dont le haut a dépassé le milieu de la scène ; il est signalé par
  `surExp(n)` à chaque changement. Le point du repère suit `scrollTop / (scrollHeight − hauteur)`.
- **Clavier.** Espace, Page suivante, → : un pas exactement (vers `haut du chapitre + i × hauteur`) ;
  Maj + Espace, Page précédente, ← : un pas en arrière ; ↑ ↓ défilent finement (comportement natif).
  Après le dernier arrêt, on descend jusqu’au pied. Les touches ne sont pas interceptées avec Alt,
  Ctrl ou Cmd, ni quand le focus est hors de l’essai, ni dans un bouton, un lien, un champ ou la
  bouée (sauf Page suivante et précédente).
- **Synchronisation avec `exp`.** Au montage, la racine se place au début du chapitre `exp`. Quand
  `exp` change ensuite, l’essai y défile en douceur ; pendant ce défilement programmé, il ne renvoie
  pas `surExp` (pas de boucle) jusqu’à l’arrivée, une molette, un toucher, une touche ou 2,6 s.
  Si la scène change de taille, l’essai reste au même endroit du récit (chapitre et `t`).
- **Mouvement réduit** (`prefers-reduced-motion: reduce`) : les défilements programmés (clavier,
  repère, fragments de phrase, changement d’`exp`) deviennent instantanés, la dérive des phrases est
  supprimée, et la transition de 0,18 s des calques du chapitre III aussi. La scène reste pilotée par
  le défilement du lecteur, qui n’est pas une animation autonome.

## Espacement et unités

- **Scène :** tout se dimensionne sur le conteneur `scene` : `cqw`, `cqh` en CSS ; fractions de
  `W` et `H` (largeur et hauteur de la scène, en px) dans les composants.
- **Défilement :** en hauteurs de scène (`100cqh`) ; un pas = une hauteur ; palier final 0,8.
- **Marges :** `--marge` 4,6cqw (9cqw en portrait) pour la bande du repère ; titre à 4,2cqh du haut
  et 4cqw de la droite (largeur max 34cqw) ; invitation à défiler à 90cqh, 8,4cqw de la gauche ;
  pied `5cqh 8,4cqw 6cqh`, largeur max 78cqw.
- **Places du récit** (fractions de la scène, coin haut-gauche et largeur) : par défaut
  `x 0,084 · y 0,13 · l 0,32` (dernier pas : `l 0,34`) ; sur le fleuve au chapitre I
  `0,57 · 0,12 · 0,36`, au chapitre II `0,6 · 0,12 · 0,33` (« à vous » : `0,585 · 0,1 · 0,37`) ;
  colonne du chapitre III `0,07 · 0,14 · 0,25` (« à vous » : `0,07 · 0,105 · 0,26`).
- **Rythme vertical** (en em du bloc) : titre de chapitre 1,3em dessous ; phrase 0,5em ; terme
  0,35em ; explication 0,75em ; phrase finale 0,7em ; relevé : 0,5em entre lignes (0,3em en portrait).
- **Notes :** retrait de 0,42em au-dessus et 0,5em à gauche du filet (`pied` : 0,5em au-dessous).
- **Traits** en px CSS, constants au zoom (`vector-effect: non-scaling-stroke`) : filets des notes
  1,2 px, cible 1,4 px (cercle de 3,2 px), autoroutes 2 px, routes principales 0,9 px, rivières
  1,3 px, quadrillage 0,7 px à 60 %, courbe de marée 2,5 px, repère 1,3 px.
- **Carte :** mètres du plan UTM 19N NAD83 ; les caméras sont des largeurs de terrain visible.

## Mise en page

Un seul espace pour le texte et l’image : pas de colonne de texte à côté d’une figure, mais des
phrases posées **dans** la scène, là où le fond est calme.

- **Chapitre I.** La coupe occupe la scène : zéro des cartes à 88 % de la hauteur, ligne d’eau de
  4,38 m à 56 % (62 % en portrait), face du quai à 70 % de la largeur (86 %), axe du temps le long du
  zéro. Le récit se tient en haut à gauche sur la brume ; quand la page est pleine d’eau (pas 4 à 7),
  il passe sur le fleuve, à droite, en écume. Sur le plan, la station se tient à 36 % de la largeur
  et 58 % de la hauteur pour que le fleuve, à droite, porte le texte.
- **Chapitre II.** Les bouées à gauche (ancrées entre 35 et 40 % de la largeur), le fleuve à droite porte
  les phrases et les notes (vers 60–66 % de la largeur) ; l’échelle graphique en bas à droite.
- **Chapitre III.** Le texte dans une colonne à gauche ; la feuille à droite (jusqu’à 63,2 % de la
  largeur, bord droit à 96,5 %, centrée en hauteur), avec sa marge : titre en haut à gauche,
  échelle en haut à droite, abscisses dessous, ordonnées à droite.
- **Notes en marge.** Un terme de la discipline (gras) et sa définition, coiffés d’un **filet** ;
  un fil part du filet vers l’élément qui rend le terme nécessaire (petit cercle de 3,2 px). Elles
  vivent dans la scène en paysage seulement.
- **Point de rupture unique** : `@container scene (max-aspect-ratio: 19/20)` (en JavaScript,
  `W / H < 0,95`). En portrait : le récit occupe une **bande de brume en tête de scène** (au moins
  38cqh, retraits `5,2cqh 6cqw 1,6cqh 12cqw`), la scène se lit dessous ; les notes disparaissent de
  la scène et **se replient sous la phrase** (terme et explication) ; la feuille du chapitre III
  passe sous la bande (84 % de la largeur) ; le sous-titre du module est masqué visuellement ; les
  paragraphes `.d-essai__plus` (mode d’emploi, conclusion) sont retirés ; plusieurs étiquettes de la
  scène se taisent (le quai, la définition du zéro, les noms des stations, l’île) ou raccourcissent
  (les bouées ne portent plus que le nom du référentiel).

## Règles de design

**À faire**

- Un concept n’apparaît qu’au moment où le tableau le rend nécessaire, attaché par un filet à ce
  qui le porte ; le récit, lui, ne contient pas de jargon.
- Tout est fonction du défilement et réversible : remonter défait exactement ce que descendre a fait.
- Aplats uniquement. La couleur dit la matière (brume, eau, vase, pierre) ; seuls le vert et le
  rouge sont signifiants, et uniquement pour les deux référentiels.
- Appliquer la règle d’encre à la rive par `Bi` plutôt que d’ajouter un fond sous le texte.
- Ne jamais coder par la couleur seule : bouées distinguées par la forme ; composantes d’une donnée
  par trois soulignés (plein = descriptive, pointillé = temporelle, double = spatiale) ; couche
  retirée par un mot biffé et plus maigre.
- Les échelles graphiques sont toujours justes (elles suivent le zoom) ; les chiffres affichés sont
  calculés, jamais décoratifs.
- Une phrase par pas, à la deuxième personne, courte ; la dernière de chaque chapitre rend la main.

**À ne pas faire / ne pas ajouter**

- Ni cartes (au sens de panneaux), ni cadres autour du texte, ni ombres, ni halos, ni cernes, ni
  dégradés. Seule exception : le repère de marée, qui flotte sur tout, est détouré de brume (trait de
  5 px et anneau de 3 px autour du point).
- Pas d’animation d’entrée déclenchée au défilement (`IntersectionObserver`, classes « visible »),
  pas de lecture automatique, pas de minuterie : la position pilote, la durée n’existe pas.
- Pas d’aimantation du défilement (`scroll-snap`) : elle se battrait avec le pilotage continu ; le
  pas à pas passe par le clavier.
- Pas de barre de défilement visible ni de barre de progression supplémentaire : la courbe de marée
  en tient lieu.
- Pas d’icônes, de pictogrammes, de légende en boîte, d’infobulle dessinée, de capitales.
- Pas de nouvelle couleur vive, et jamais le vert ou le rouge pour autre chose que NAD83 et NAD27.

## Composants réutilisables

**`index.tsx`**

- `Essai` (défaut) — props `DesignProps` : `exp: 1 | 2 | 3`, `surExp(n)`. Racine défilante, repère,
  titre, pied ; monte `Chapitre1..3` quand la scène a une taille.

**Chapitres** — `Chapitre1`, `Chapitre2`, `Chapitre3` (mémoïsés) et `N1`, `N2`, `N3` (nombre de
pas, dernier compris). Props `PropsChapitre` : `t` (position en pas), `W`, `H` (taille de la scène,
px), `aller(i, doux?)` (fait défiler jusqu’au pas `i` du chapitre), `reduit` (mouvement réduit).
Internes notables : `disposition(W, H)` et `Fragment` (chapitre I), `limiter` et la poignée de la
bouée (II), `imageRelief`, `sonder`, `legende`, `reserves` (III).

**`pieces.tsx`**

| Pièce | Rôle | Props / signature |
| --- | --- | --- |
| `typo(s)` | Typographie française (insécables, apostrophes). | `string → string` |
| `Recit` | Liste ordonnée des phrases, chacune posée dans la scène selon `t` ; le pas final (`fin`) reste en place et ses contrôles ne deviennent actifs qu’une fois posé. | `pas: PasDef[]`, `t`, `W`, `H`, `portrait`, `reduit`, `numero`, `titre`, `idTitre`, `fin?`, `finOu?: Pose`, `surFocusFin?` |
| `PasDef` | Un pas : `dit`, `notion?`, `texte?`, `garder?` (garde l’explication sous la phrase en paysage), `ou?: Pose`. | type |
| `Pose` | Place d’une phrase : `x`, `y`, `l?` (fractions de la scène), `clair?` (encre d’écume). | type |
| `Note` | Terme et définition en marge, filet et fil vers ce qu’ils désignent. | `W`, `H`, `x`, `y`, `l` (px), `vers?: [x, y]`, `terme?`, `children?`, `op?`, `clair?`, `pied?` (s’élève au-dessus de `y`), `clip?` (fil bicolore), `sansCible?` |
| `Bi` | Encre bicolore : le contenu dessiné deux fois, l’écume découpée par un `clipPath` d’eau. | `clip` (id d’un `clipPath`), `children` |
| `Bouee` | Bouée du balisage latéral (région B) ; le petit cercle marque la position exacte. | `x`, `y`, `s` (taille px), `genre: "verte" \| "rouge"` |
| `StationValeur` | Station à petite échelle : mire de 6 m remplie jusqu’au niveau, point, valeur, nom. | `id`, `nom?`, `niveau`, `x`, `y`, `uR` (px par m), `r`, `taille`, `tailleNom`, `vu?`, `sansValeur?`, `place?` |
| `placeValeur` | Position de la valeur d’une station selon sa place (`haut`, `bas`, `cote`). | `(id, x, y, uR, niveau, taille, tailleNom, r, place?)` |
| `Echelle` | Échelle graphique (filet en U et longueur ronde). | `x` (bord droit), `y`, `px`, `texte`, `taille` |

**`outils.ts`** — `borne`, `lerp`, `lerpGeo` (interpolation géométrique pour les tailles), `pl(t, a, b)`
(progression adoucie de `a` à `b`), `presence(t, i, { premier?, dernier? })`, `TEINTES`,
`melange(c1, c2, t)`, `traces()` (tracés du monde calculés une fois en mètres),
`transfoMonde(vue)` (la caméra n’est qu’une transformation SVG), `empriseAncree(p, largeurM, W, H,
ax, ay)` (emprise où `p` apparaît à `ax·W, ay·H`), `largeurVue`, `empriseRegion(W, H)`,
`detailPort(largeurM)`, `echelleGraphique(k, maxPx)`, `coupeX`, `coupeY`, `heure(h)` (« 1 h 56 »),
`PALIER`, `PropsChapitre`, `distanceRive(E, N)`, `milieuLisible(milieu, E, N)`,
`sommetsFleuve(xmin, xmax, ymin, ymax)`.

## Interaction et accessibilité

| Touche, geste | Effet |
| --- | --- |
| Défilement (molette, doigt, barre d’espace…) | Fait avancer ou reculer le récit, continûment. |
| Espace, Page suivante, → | Pas suivant (défilement doux, instantané en mouvement réduit). |
| Maj + Espace, Page précédente, ← | Pas précédent. |
| ↑ ↓ | Défilement fin natif. |
| Tab | La racine, les boutons I, II, III du repère, puis les contrôles des derniers pas (y donner le focus fait défiler jusqu’à ce pas). |
| Flèches sur la bouée verte | Déplacement de 5 m (Maj : 50 m). |

- **Repère de marée** (`nav` « Chapitres ») : une courbe de six ondes (deux marées par chapitre) le
  long du bord gauche ; trois boutons ronds de 30 px au moins (I, II, III, `aria-current` sur le
  chapitre courant) et un point de 13 px pour la position.
- **La bouée verte** (chapitre II, dernier pas) : `role="slider"`, description « bouée déplaçable »,
  `aria-valuetext` qui dit où tombent les deux lectures ; glisser au pointeur avec capture
  (`touch-action: none`), flèches du clavier ; recevoir le focus amène au dernier pas. Le relevé est
  une région `aria-live="polite"`. « Revenir à la station » apparaît dès qu’on l’a déplacée.
- **Mots activables** (chapitre III) : boutons à `aria-pressed` ; retirer un mot retire sa couche
  (mot biffé, plus maigre, `--encre-2`), les autres ne bougent pas. Au chapitre I, chaque fragment
  de la phrase finale ramène au pas qui l’a apporté (infobulle : la question et la composante).
- **Sonde** (chapitre III, dernier pas) : au survol de la feuille (souris ou stylet), une croix
  marque le point et la lecture dit ce que disent ensemble les couches visibles (altitude, eau,
  route la plus proche) ; lieux et stations sont atteignables au clavier (`tabIndex`, `role="img"`)
  et au survol. La lecture est une région `aria-live="polite"`.
- **Focus :** racine `outline 2px` encre, décalée vers l’intérieur ; mots, bouton et repère
  `outline 2.5px currentColor`, décalé de 4 px ; bouée et entités de la feuille : leur zone de prise
  est cerclée (2,5 px) ; au survol, la zone de la bouée est pointillée.
- **Lecteurs d’écran :** toutes les phrases restent dans le document, dans l’ordre (liste ordonnée),
  seule leur opacité change ; la scène du chapitre I porte en `aria-label` la lecture de la valeur à
  l’étape courante ; les doublons de l’encre bicolore sont `aria-hidden`.

## Contrat de contenu

Le design lit `src/contenu/` et `src/moteur/`. `template.json` → `contratDeContenu` liste ce que
`contenu/content` et `moteur/*` doivent exporter (relevé sur le design d’origine ; depuis
l’extraction, une partie de ces noms est lue par `textes.ts` plutôt que par le design, mais
`content.ts` doit toujours les fournir). Formes de données :

| Export (`contenu/content.ts`) | Forme | Usage |
| --- | --- | --- |
| `MODULE` | `{ titre, sousTitre, avertissement }` | titre de l’essai, pied |
| `EXPERIENCES`, `NumExperience` | `Record<1 \| 2 \| 3, { titre, accroche, idee }>` | titres des chapitres |
| `VALEUR`, `MESURE` | nombre ; `{ valeurTexte, unite, grandeur, date, heure, scr: Scr, … }` | le nombre, sa lecture, la phrase finale |
| `ETAPES` | `Etape[]` (8) : `{ id, question, fragment, concept, composante, explication, lecture, … }` | notions du chapitre I (voir `CHAPITRE_I.pas[].etape`) |
| `AMBIGUITE_GEO` | `{ nad83, nad27: { lon, lat, x, y }, ecart, dE, dN, direction }` | le doute (36 m) |
| `maree(h)`, `MAREE` | `number → number` ; `{ pleineMer, basseMer, heurePleineMer, zero }` | la courbe de la coupe |
| `COORD`, `LECTURES`, `lectures(coord)` | `EN` ; `LectureDef[]` (A, B, C, avec `ou`) ; `Record<"A"\|"B"\|"C", Lecture>` | chapitre II |
| `NOTIONS_SCR` | `{ referentiel, projection, lecon, sig, echelle }` | chapitre II |
| `COUCHES`, `COUCHE`, `CoucheId` | `Couche[]` (5) : `{ id, nom, modele, geometrie, description, … }` | chapitre III, `useCouches` |
| `NOTIONS_COUCHES`, `GENRE_LIEU` | `{ vectoriel, matriciel, superposition }` ; `Record<genre OSM, string>` | chapitre III |
| `nb`, `metres`, `distanceLisible`, `degres` | formats français | partout |

Types : `Emprise`, `Vue`, `Lieu`, `Station` dans `src/moteur/geo.ts` ; `EN`, `Scr` dans
`src/moteur/geodesy.ts` ; `Etape`, `Couche`, `Lecture` dans `src/contenu/content.ts`. Le moteur lit
les données par `src/contenu/donnees.ts` : `regionBrut`, `portBrut`, `reliefBrut`, `stationsBrut`,
`LIEUX_REPERES`, `ID_STATION_PRINCIPALE`, `ATTRIBUTION_DONNEES`, et la grille
`donnees/ntv2-extract.json`.

**`src/contenu/textes.ts`** (chemin repris dans `template.json` → `textes`) :

| Export | Contenu |
| --- | --- |
| `PointPlan`, `Etiquette`, `Largeurs`, `Fenetre`, `PasTexte`, `PasEtape`, `PlaceValeur`, `Morceaux2`, `Morceaux3` | types |
| `LIBELLE_COMPOSANTE` | libellé de chaque composante (`aucune` → « valeur », …) |
| `ESSAI.pied` | phrase du pied sur la courbe de marée |
| `TERRITOIRE` | `vueRegion` (centre, largeurs), `detailPort` (seuils en m), `placeValeurs` (où écrire la valeur de chaque station) |
| `CHAPITRE_I` | `pas` (9 × `{ dit, etape }`), `coupe` (heure de la mesure, demi-période, heures graduées, étiquettes), `plan` (largeurs de caméra, noms posés, le doute), `voisines` (flèche, étiquettes), `fin` (titre, mots de liaison de la phrase, clé des soulignés, infobulle) |
| `CHAPITRE_II` | `pas` (6 × `PasTexte`), `notes`, `decalage`, `cameras`, `seuils`, `bouee` (marges), `milieux`, `lieux`, `scene`, `aria`, `fin` (consigne, relevé, conclusion, bouton) |
| `CHAPITRE_III` | `pas` (6 × `PasTexte`), `notes`, `feuille` (pas du quadrillage, titres), `cibles` (ce que désigne chaque note), `lieux` (noms étiquetés, à gauche), `placeValeurs`, `sonde`, `legende`, `fin` (phrase, articles et noms des couches, aide) |

Les phrases qui encadrent une valeur calculée sont données **en morceaux** (`Morceaux2`,
`Morceaux3`) : chaque morceau est rendu comme un nœud de texte distinct, ce dont le rendu dépend au
pixel près. Ne pas les fusionner.

**Libellés propres au design** (restés dans `src/design/`, car ils appartiennent à l’appareil de
l’essai et non au scénario) : « {titre} — essai à faire défiler » (racine), « Chapitres » et
« Chapitre I : {titre} » (repère), les chiffres romains I, II, III, « Faites défiler, ou avancez pas
à pas avec la barre d’espace ↓ » ; le tiret qui suit le numéro de chapitre (CSS) ; les graduations
0 à 6 et le « m » de l’échelle de marée, le « m » des valeurs des stations ; les formats « {E} m E,
{N} m N », « {E} m E » et « {N} m N » de la marge, « 1 h 56 » (`heure`), « 500 m », « 10 km »
(`echelleGraphique`) ; la ponctuation qui lie les fragments de la phrase finale du chapitre I et
les mots du chapitre III ; les gabarits d’accessibilité « {lieu}, {genre} » et l’infobulle
« {couche} : {mode}, {géométrie} ».

## Réutiliser ce modèle

### a) Même scénario, autres données

1. **Données régionales.** Dans `outils/fabriquer-donnees.mjs`, modifier les emprises `REGION` et
   `PORT` (plan UTM 19N NAD83, m) et la liste `STATIONS` (identifiant, nom, longitude, latitude,
   niveau d’exemple, rive), puis `npm run donnees` (réseau requis ; dépendances optionnelles du
   `package.json` ; tuiles mises en cache dans `outils/.cache/`). Les fichiers de
   `src/contenu/donnees/` sont réécrits.
2. **`src/contenu/donnees.ts`** : `LIEUX_REPERES`, `ID_STATION_PRINCIPALE`, `ATTRIBUTION_DONNEES`.
3. **`src/contenu/content.ts`** : `VALEUR`, `MESURE` (date, heure, station), les textes d’`ETAPES`,
   `LECTURES[].ou`, `maree()` et `MAREE`, et l’emprise du port écrite dans `lectures()`.
4. **`src/contenu/textes.ts`** : largeurs des caméras, centre de la vue régionale, étiquettes posées
   en coordonnées (noms de lieux, flèche, cibles des notes), lieux nommés, places des valeurs,
   `coupe.heureMesure` et `demiPeriode`, et les phrases qui nomment le territoire (« Vieux-Québec »,
   « plus à l’est », « Cinq couches », « Et vos cinq stations », « Lues en MTM fuseau 7 »…).
5. Vérifier les systèmes : UTM 19N et MTM 7 sont ceux de Québec (`moteur/geodesy.ts`), et
   l’extrait NTv2 ne couvre que 72° O – 70,4° O, 46,4° N – 47,3° N (voir les limites).

### b) Monter l’essai dans une autre application React

```tsx
import Essai from "./essai/design/index";

<div style={{ position: "relative", height: "100dvh", containerType: "size", containerName: "scene" }}>
  <Essai exp={chapitre} surExp={setChapitre} />
</div>
```

- **Conteneur :** un élément **dimensionné** et positionné, `container-type: size` et
  `container-name: scene` (voir `src/scene.css`). L’essai s’y place en `position: absolute; inset: 0`
  et **défile lui-même** : la page hôte ne doit pas défiler pour lui, ni lui imposer de hauteur
  automatique.
- **`box-sizing: border-box`** sur les descendants (règle globale de `scene.css`) : les notes et la
  bande du récit en dépendent. À reprendre, au besoin limitée à `.d-essai, .d-essai *`.
- **Polices :** installer `@fontsource-variable/literata` ; `index.tsx` importe `opsz.css` et
  `opsz-italic.css`.
- **CSS :** tout est préfixé `.d-essai` ; rien ne fuit hors de la racine. En revanche, les
  identifiants SVG (`essai-ciel`, `essai-eau-1p`…) et de titres (`essai-titre-1`…) sont globaux.
- **Clavier :** l’écoute est sur `window` ; quand le focus est sur `body`, Espace, Page
  suivante/précédente et ← → font avancer l’essai.
- Rendu côté client uniquement (canevas, `matchMedia`, `ResizeObserver`).

### c) Un nouveau sujet

À garder : `essai.css` (jetons, rôles typographiques, règle d’encre), `pieces.tsx`, `outils.ts`, la
mécanique de `index.tsx` (sections collantes, lecture de `t`, pas à pas, repère) et les règles
ci-dessus. À réécrire : `textes.ts`, `content.ts`, les données, et surtout les trois `Chapitre*.tsx`
— chaque scène est une chorégraphie écrite pas par pas (seuils de `t`, caméras, notes). **Le
scénario est la partie coûteuse :** écrire d’abord le découpage, une ligne par pas (la phrase, ce qui
change dans le tableau, le terme qui apparaît et à quoi il s’attache), viser 6 à 10 pas par
chapitre et finir chaque chapitre par un pas « à vous ». Changer le nombre de chapitres demande de
toucher `NUMS`, `ROMAINS`, `NB`, les marques initiales du repère, la détection du chapitre courant
dans `lire()` et le type `NumExperience`.

## Limites connues

- **Linéaire.** Difficile d’y revenir chercher une notion ; l’enseignant suit le rythme du
  défilement ; le récit s’use à la deuxième lecture.
- **Le scénario est cousu dans le design.** Le nombre de pas vient de `textes.ts`, mais chaque
  scène est réglée pas par pas : ajouter ou retirer une phrase décale la chorégraphie.
- **Géodésie régionale.** UTM 19N, MTM 7 et l’extrait NTv2 ne valent que pour la région de Québec ;
  ailleurs, le décalage NAD27 est figé au bord de la grille, donc faux.
- **La coupe est dessinée pour 0 à 6 m** (échelle de 6 m en blocs de 2 dm, quai à 6,3 m, mires des
  stations de 6 m) ; la teinte hypsométrique est réglée pour 0 à environ 900 m.
- **Une seule instance par page** (identifiants SVG globaux).
- **Seuil portrait :** la CSS bascule à `W / H ≤ 0,95`, le JavaScript à `< 0,95` ; à 0,95 exactement,
  les deux modes se mélangent.
- **Téléphone (390 × 844, vérifié).** Tout fonctionne, mais le récit occupe la bande du haut (au
  moins 38 % de la hauteur) et la scène se lit dans le reste : au chapitre I, l’étiquette de la basse
  mer croise la courbe et, à l’échelle de la région, « Vieux-Québec » chevauche la rive et frôle « 4,31 m » ;
  au chapitre III, la feuille ne fait que 328 px de large, « Québec », « 4,38 » et « 4,31 m » se
  chevauchent et les ordonnées sont masquées. Les notes en marge disparaissent : on garde le terme et
  l’explication sous la phrase, mais pas les compléments propres aux notes (la cellule grossie, les
  sommets de la rive) ni leurs cibles. La sonde libre ne répond qu’à la souris ou au stylet ; au
  doigt, on touche un lieu ou une station.
- **Barre de défilement masquée :** seuls le repère et l’invitation initiale signalent qu’il faut
  défiler.

## Licences

- **Données :** © les contributeurs d’OpenStreetMap, sous licence ODbL (fond régional et port).
  Relief : tuiles Terrarium (Mapzen / AWS Open Data), d’après le MNE du Canada (RNCan) et SRTM.
  Grille NAD27 → NAD83 : extrait rééchantillonné de la grille NTv2 nationale de RNCan.
- **Polices :** Literata, SIL Open Font License 1.1, distribuée par Fontsource.
- **Valeurs d’exemple :** les niveaux d’eau des cinq stations et la courbe de marée (onde
  semi-diurne simplifiée) sont inventés à des fins pédagogiques ; ils ne sont pas des mesures.
