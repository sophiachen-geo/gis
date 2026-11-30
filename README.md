# Cours 1 : Les données à référence spatiale dans un contexte de SIG

> **Nouvelle version de référence (30 novembre 2026) :** voir [`refonte-rosemont/`](refonte-rosemont/README.md). Le cours a été refait autour d'un exemple réel à Rosemont (SQDC, art. 33 de la *Loi encadrant le cannabis*), en six sections, avec le grand schéma intégré. Les artefacts publiés ont été remplacés par cette version.

Module interactif de géomatique pour le collégial (Québec), en français. Il suit une seule
progression, de la **donnée** à l’**information** : un nombre isolé (12) devient une donnée
à référence spatiale, un SIG la relie à d’autres données par l’espace, une analyse produit une
information nouvelle, et l’on juge cette information.

Identité visuelle : « Grammaire de l’espace » (implantations et variables visuelles de
Jacques Bertin), avec les outils d’inspection de « SIG déconstruit » redessinés dans ce langage.
Une convention ne change jamais : **encre noire = données**, **encre rouge = information
produite** par l’interprétation ou l’analyse.

## Démarrer

```bash
npm install
```

```bash
npm run dev
```

Ouvrir <http://localhost:5173/>. Aucun service externe n’est appelé : polices, données, photos,
imagerie et figures sont dans le dépôt.

| Adresse | Contenu |
| --- | --- |
| `#/` | Accueil : objectifs, choix du mode |
| `#/presenter/1` | La présentation : 13 diapositives imagées, environ 6 min 40 s |
| `#/page/quebec` | Québec et Canada : les références spatiales officielles (coordonnées, lot, adresse, nom de lieu) et leurs règles, extraits exacts |
| `#/notes` | Vue des notes de l’enseignant (dans une autre fenêtre, synchronisée) |
| `#/chapitre/1` … `#/chapitre/10` | Mode exploration |
| `#/glossaire`, `#/references`, `#/resume` | Ressources ; `#/resume` est le résumé imprimable |
| `galerie.html` | La galerie des huit directions de design (exploration préalable) |

### La présentation (6 min 40 s, 13 diapositives)

Une présentation simple et imagée, ancrée dans le travail d’un technologue en géomatique au
Québec. Elle s’adapte au projecteur, à l’ordinateur, à la tablette et au téléphone. Elle ne
défile jamais seule : chaque clic révèle l’étape suivante. Les notions clés portent leur
**définition officielle**, citée mot pour mot avec sa source (norme ISO et article, ou loi).

| Diapo | Idée | Visuel · définition officielle |
| --- | --- | --- |
| 1 | Titre et trois objectifs | photo aérienne de Québec |
| 2 | **Le schéma à retenir** : les *données* contiennent les *données à référence spatiale* ; la *référence spatiale* (coordonnées ou identifiant) les rattache à un lieu ; un *SIG* en tire de l’*information*, qui redevient une donnée | diagramme des ensembles, 5 clics · donnée (ISO/IEC 2382-1), donnée géographique (ISO 19109), référence spatiale (ISO 19111), SIG (ISO 19101-1), information |
| 3 | « 3 800 » → L/min → débit d’une borne d’incendie → date → position MTM 7 | photo d’une borne, image satellite |
| 4 | Dire « où » : coordonnées (NAD83 (SCRS), MTM) ou identifiant (adresse, numéro de lot) | récepteur GNSS, plaque de rue de Québec · coordonnée (ISO 19111), identifiant géographique (ISO 19112) |
| 5 | Mêmes chiffres, autre lieu : NAD83 / NAD27, 224 m (calcul réel, grille NTv2) | plan du Vieux-Port (OpenStreetMap) · référentiel géodésique (ISO 19111) |
| 6 | Où, quoi, quand + métadonnées d’un relevé GNSS | la borne et sa fiche · métadonnées (ISO 19115) |
| 7 | Représenter : point, ligne, polygone, raster, nuage de points | cinq photos et leurs symboles |
| 8 | Un SIG superpose des couches ; au même lieu, chaque couche répond | pile de 5 couches réelles de la région de Québec · couche (ISO 19128) |
| 9 | **Ce que la loi encadre** (Québec et Canada) : arpenteur-géomètre, numéro de lot, rive, toponymie, adresse et localisation des personnes, licences | 7 règles, chacune avec sa loi et son article |
| 10 | À vous : le garage empiète-t-il sur la rive de 10 m ? | plan d’un terrain riverain fictif, zone tampon · rive (RLRQ, c. Q-2, r. 0.1, art. 4) |
| 11 | Garder l’esprit critique : exactitude (chiffres du MRNF), date, système, compétence légale | photo « Your GPS is wrong » · précision de position (ISO 19116) |
| 12 | Retour au schéma ; liens vers le module détaillé, la page Québec et Canada, le glossaire | diagramme complet |
| 13 | **Les définitions officielles** : 14 notions, citées avec leur source | liste de référence |

Code des couleurs, partout : **noir = données**, **bleu = référence spatiale (« où »)**,
**rouge = information produite** par l’analyse ou l’interprétation.

| Commande | Effet |
| --- | --- |
| `→`, `Espace`, `Page↓`, toucher la droite de l’écran, balayer vers la gauche | révélation ou diapo suivante |
| `←`, `Page↑`, toucher le tiers gauche, balayer vers la droite | précédente |
| `Début`, `Fin` | première, dernière diapo |
| `F` | plein écran |
| `N` | notes de l’enseignant (panneau) ; le bouton « Fenêtre des notes » ouvre la vue des notes |
| `T` | chronomètre (temps écoulé, temps prévu) ; `R` le remet à zéro |

Les télécommandes de présentation (Page↑ / Page↓) fonctionnent toujours. La barre du haut montre
l’avancement ; on peut y toucher une diapo pour y aller.

## Ce que contient le module

L’échelle en tête de chaque page suit le code de couleur du cours et groupe les chapitres en
quatre étapes : **Donnée** (1–2, noir) → **Référence spatiale** (3–6, bleu) → **SIG** (7–8, violet)
→ **Information** (9–10, rouge). Les titres courts, lus à la suite, racontent le chemin.

| Étape · chapitre | Notions | Figures interactives |
| --- | --- | --- |
| Donnée · 1 · Le parcours | trois objectifs observables, le fil donnée → information | — |
| Donnée · 2 · La donnée seule | donnée, information, contexte | la valeur 12 qui prend son sens en six états |
| Référence spatiale · 3 · La situer | valeur, mesure, relation spatiale, référence ; position, coordonnées, repère, SRC, géométrie | la séquence 25 → 25 m au nord… ; les notions ; **laboratoire de coordonnées** (deux repères, prédiction, deux principes) ; référentiels réels (224 m, 36 m) en matière avancée |
| Référence spatiale · 4 · La reconnaître | définition, le format ne décide pas | **classement** de 12 cas, avec la chaîne de référence |
| Référence spatiale · 5 · Coordonnées ou identifiant | coordonnées, identifiants, mécanismes particuliers | **explorateur** des 12 mécanismes appliqués à l’érable A |
| Référence spatiale · 6 · Ses composantes | référence, géométrie, attributs, temps, métadonnées, qualité ; modèles ; formats | **inspecteur** ; laboratoire des **représentations** (7 modèles) ; explorateur de **formats** (6 formats) |
| SIG · 7 · La superposer | le SIG comme système, requêtes et jointures, couches et tables, 9 relations | composantes du SIG ; **jointure spatiale** ; couches et tables ; relations |
| SIG · 8 · L’analyser | zone tampon, intersection, distance minimale | **mini-SIG** fonctionnel (couches, carte, table, inspecteur, mesure, déplacement, hauteurs, tampons, intersection, réinitialisation) |
| Information · 9 · Juger | possibilité géométrique → risque réel ; qualité ; adéquation à l’usage | la chaîne des notions ; **défi de qualité des données** (6 problèmes combinables) |
| Information · 10 · Le bilan | retour explicite à donnée / information | la chaîne complète ; évaluation formative de transfert (bornes d’incendie, seuil fictif) |

Le mode exploration garde tout le détail : chaque chapitre a maintenant son image d’en-tête,
et l’accueil mène soit à la présentation, soit au module complet.

## Livrables

| Commande | Résultat |
| --- | --- |
| `npm run dev` | version de développement |
| `npm run build` | version de production dans `dist/` (module et galerie) ; `npm run preview` la sert |
| `npm run hors-ligne` | `dist-hors-ligne/module-hors-ligne.html` : **un seul fichier** (≈ 7 Mo, photos et imagerie comprises), qui s’ouvre par double-clic, sans serveur ni réseau |
| `npm run resume` | `dist/resume-apprentissage.pdf` : le résumé imprimable en PDF (serveur lancé) |
| `#/resume` | résumé d’apprentissage imprimable (bouton « Imprimer ou enregistrer en PDF ») |
| `npm test` | 82 tests des calculs (géométrie, analyses des chapitres ; `node --test`, sans dépendance) |
| `npm run test:navigateur` | 67 tests des composants interactifs, du diaporama et des définitions officielles dans Chromium (serveur de développement lancé ; `BASE=…` pour une autre adresse) |
| `node scripts/diaporama-captures.mjs <dossier>` | captures de toutes les diapos (projecteur, ordinateur, iPad, iPad portrait, téléphone) |

## Modifier le contenu pédagogique

Le contenu est séparé de l’affichage et des calculs. Un enseignant peut modifier les textes sans
toucher au code des figures.

```
src/modules/drs/contenu/
  diaporama.ts        la présentation : les 13 diapos, leurs textes et les notes de l’enseignant
  definitions-officielles.ts  les définitions officielles, citées mot pour mot (normes ISO, lois)
  quebec.ts           la page « Québec et Canada » : références officielles et extraits exacts
  riverain.ts         le terrain riverain fictif de la diapo « rive »
  ch01.ts … ch10.ts   un fichier par chapitre : textes, exercices, résumé
  glossaire.ts        les définitions (une entrée par notion)
  references.ts       les références bibliographiques (vérifiées)
  site.ts             le site fictif commun : école, arbres, identifiants, repère local
```

Chaque chapitre exporte un objet `chapitre` :

```ts
export const chapitre: Chapitre = {
  numero: 2,
  titre: "Donnée ou information ?",
  question: "…",               // question directrice
  objectifs: [1],              // objectifs servis
  blocs: [ … ],                // le texte du chapitre, dans l’ordre
  resume: [ … ],               // points du résumé imprimable
  presentation: [ … ],         // étapes du parcours guidé issues de ce chapitre
};
```

**Blocs** : `texte`, `intertitre`, `liste`, `definition`, `retenir`, `note` (dans la marge),
`figure`, `plusLoin` (matière avancée repliée), `exercice` (choix multiples avec une rétroaction
par option), `tableau`.

**Balisage du texte** : `**gras**`, `*italique*`, `[[id-du-terme]]` ou `[[id|texte affiché]]`
(lien vers le glossaire, avec la définition en infobulle), `[ref:id]` (renvoi numéroté à une
référence).

**Diapositive** (`contenu/diaporama.ts`) : `titre`, `gabarit` (le dessin : `titre`, `ensembles`,
`douze`, `deux-facons`, `systeme`, `fiche`, `representations`, `couches`, `loi`, `rive`,
`critique`, `definitions`), `donnees` (les textes affichés), `revelations`, `notes` (ce que dit l’enseignant),
`duree` (secondes), `theme` (`clair`, `papier`, `sombre`). Les espaces insécables de la
typographie française sont ajoutées automatiquement. La somme des durées s’affiche dans la vue
des notes. Un module sans diaporama retombe sur les étapes `presentation` de ses chapitres.

**Figures** : un bloc `figure` désigne une figure par son identifiant (`ch08-labo`…) et lui
passe ses `donnees` (scénario, textes, consignes). Les textes des figures se modifient donc
dans `contenu/`, pas dans le code. La propriété `nature` signale une simulation, une illustration
conceptuelle ou des données fictives.

Typographie française : apostrophe ’, guillemets « », espace insécable avant « : » et devant les
unités, espace fine insécable avant « ; ? ! », virgule décimale.

## Architecture (réutilisable pour d’autres modules)

```
src/plateforme/      le moteur des modules : types, présentation, exploration, ressources,
                     composants d’interface, plan de coordonnées, styles (jetons)
src/geometrie/       calculs purs et testés : distances, zones tampons, intersections,
                     relations spatiales, changement de repère, réseau, distribution
src/core/geodesy.ts  géodésie réelle (Mercator transverse, NAD27 ↔ NAD83 par la grille NTv2)
src/modules/drs/     ce module : contenu/ (textes et données), figures/ (composants des chapitres),
                     diaporama/ (gabarits des diapos), images/ (photos, imagerie, crédits), module.ts
tests/               tests des calculs ; tests/navigateur/ : tests des interactions
docs/                brief du module, guide de rédaction, contrat des prototypes, revue
```

Un nouveau module de géomatique crée `src/modules/<nom>/` avec son `module.ts` (un `ModuleDef`),
son contenu et ses figures, puis le passe à `<AppModule module={…}>` dans `src/main.tsx`.
La plateforme, la géométrie et l’identité visuelle se réutilisent telles quelles. Les règles de
rédaction et de dessin sont dans `docs/guide-module.md`.

## Exploration de design (étape précédente)

- `galerie.html` : les huit directions proposées, avec la revue avant / après.
- `design-templates/` : les huit directions sous forme de modèles indépendants et réutilisables,
  avec leur catalogue (`design-templates/README.md`).

## Données, sources et licences

- **Données fictives** : le site de l’école, ses arbres, ses mesures, son adresse et son numéro de
  lot. Les systèmes de référence (NAD83 (SCRS), MTM fuseau 7, UTM fuseau 19N) et tous les
  calculs sont réels. Les simulations sont simplifiées et l’indiquent.
- Références : voir `#/references` (vérifiées : Penn State, GIS&T Body of Knowledge,
  Goodchild 1992, ISO 19111, 19112, 19148, 19115-1, 19157-1, spécifications de formats,
  terminologie OQLF et TERMIUM Plus).
- **Photos** : Wikimedia Commons, sous licence libre (domaine public, CC0, CC BY, CC BY-SA). Chaque
  photo porte son crédit (auteur, licence, lien) ; la liste complète est dans `#/references`
  (section « Images ») et `src/modules/drs/images/credits.json`. `node scripts/build-photos.mjs`
  les télécharge à nouveau.
- **Imagerie satellite** : Sentinel-2 cloudless 2016, EOX IT Services GmbH (contient des données
  Copernicus Sentinel 2016 modifiées), CC BY 4.0, reprojetée en UTM fuseau 19N pour se superposer
  aux données OpenStreetMap (`python3 scripts/build-imagerie.py`).
- **Définitions officielles** : glossaire multilingue du comité ISO/TC 211 (*Multi-Lingual
  Glossary of Terms*, consulté par Geolexica), qui donne pour chaque définition la norme et
  l’article (ex. ISO 19109:2015, art. 4.13) ; ISO/IEC 2382-1 pour « donnée » et « information ».
  Quand seule la version anglaise existe, elle est citée telle quelle avec une traduction libre
  signalée comme telle. `python3 scripts/build-definitions.py` relit les fiches.
- **Lois et règlements** : textes consolidés de LégisQuébec (Loi sur les arpenteurs-géomètres,
  Code civil du Québec, Règlement sur les activités dans des milieux humides, hydriques et
  sensibles, Charte de la langue française, Loi sur la protection des renseignements personnels
  dans le secteur privé) et de Lois et règlements du Canada (Loi sur la protection des
  renseignements personnels, art. 3) ; fiches officielles de Données Québec (MRNF : réseau
  géodésique, données GNSS, Référentiel québécois des adresses, Adresses Québec ; Commission de
  toponymie : toponymes officiels) et du Portail du gouvernement ouvert (RNCan : Base de données
  toponymiques du Canada, cadastre de Wendake ; Licence du gouvernement ouvert – Canada).
  Consultés le 28 novembre 2026 ; seule la version en vigueur fait foi. Les pages de RNCan sur
  le SCRS et le CGVD2013 n’ont pas pu être lues : ces faits sont énoncés, sans citation, avec
  un lien. Codes EPSG vérifiés dans la base PROJ.
- Police Archivo : SIL Open Font License (via Fontsource). Fonds de carte : © les contributeurs
  d’OpenStreetMap (ODbL) ; relief : tuiles Terrarium (RNCan, SRTM).

## Limites connues

- La présentation s’adapte à tous les écrans (projecteur, ordinateur, tablette, téléphone, en
  paysage comme en portrait). En exploration, sur téléphone, les figures les plus denses
  (chapitres 6, 7, 8) restent utilisables mais à l’étroit.
- Dans le laboratoire SIG, quand on rapproche des arbres, leurs étiquettes peuvent se chevaucher.
- La fenêtre des notes se synchronise par le navigateur (BroadcastChannel) ; avec la version
  hors ligne ouverte depuis le disque, utilisez plutôt le panneau des notes (touche `N`).
- Le GeoJSON d’exemple utilise des coordonnées NAD83 (SCRS) comme approximation de WGS 84
  (écart de l’ordre du mètre, signalé dans le module).
- Les données du site sont fictives (borne B-0412, adresse, lot, terrain riverain) ; seuls la
  municipalité, son code géographique et sa population au recensement de 2021 sont réels. Les
  règles citées, elles, sont réelles.
- Les chapitres du mode exploration gardent leur scénario d’origine (la cour d’école et ses
  arbres) ; la présentation et la page « Québec et Canada » portent les exemples de pratique
  québécoise.

