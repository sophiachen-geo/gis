# Les données à référence spatiale et leur exploitation dans un contexte de SIG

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

Ouvrir <http://localhost:5173/>. Aucun service externe n’est appelé : polices, données et figures
sont dans le dépôt.

| Adresse | Contenu |
| --- | --- |
| `#/` | Accueil : objectifs, choix du mode |
| `#/presenter/1` | Mode présentation (parcours guidé, projeté) |
| `#/notes` | Vue des notes de l’enseignant (dans une autre fenêtre, synchronisée) |
| `#/chapitre/1` … `#/chapitre/10` | Mode exploration |
| `#/glossaire`, `#/references`, `#/resume` | Ressources ; `#/resume` est le résumé imprimable |
| `galerie.html` | La galerie des huit directions de design (exploration préalable) |

### Mode présentation (6 à 7 minutes)

Le parcours commence par les objectifs et n’avance jamais seul. L’enseignant contrôle chaque
révélation.

| Touche | Effet |
| --- | --- |
| `→`, `Espace`, `Page↓` | étape ou révélation suivante |
| `←`, `Page↑` | précédente |
| `Début`, `Fin` | première, dernière étape |
| `F` | plein écran |
| `N` | notes de l’enseignant (panneau) ; le bouton « Fenêtre des notes » ouvre la vue des notes |
| `T` | chronomètre (temps écoulé, temps prévu) ; `R` le remet à zéro |
| `Échap` | rend la main au diaporama quand une figure a le focus |

Les télécommandes de présentation (Page↑ / Page↓) fonctionnent même pendant qu’on manipule une
figure.

## Ce que contient le module

| Chapitre | Notions | Figures interactives |
| --- | --- | --- |
| 1 · Objectifs | trois objectifs observables, le fil donnée → information | — |
| 2 · Donnée ou information ? | donnée, information, contexte | la valeur 12 qui prend son sens en six états |
| 3 · Référence spatiale | valeur, mesure, relation spatiale, référence ; position, coordonnées, repère, SRC, géométrie | la séquence 25 → 25 m au nord… ; les notions ; **laboratoire de coordonnées** (deux repères, prédiction, deux principes) ; référentiels réels (224 m, 36 m) en matière avancée |
| 4 · Définition | définition, le format ne décide pas | **classement** de 12 cas, avec la chaîne de référence |
| 5 · Modes de référencement | coordonnées, identifiants, mécanismes particuliers | **explorateur** des 12 mécanismes appliqués à l’érable A |
| 6 · Anatomie | référence, géométrie, attributs, temps, métadonnées, qualité ; modèles ; formats | **inspecteur** ; laboratoire des **représentations** (7 modèles) ; explorateur de **formats** (6 formats) |
| 7 · Dans un SIG | le SIG comme système, requêtes et jointures, couches et tables, 9 relations | composantes du SIG ; **jointure spatiale** ; couches et tables ; relations |
| 8 · Laboratoire SIG | zone tampon, intersection, distance minimale | **mini-SIG** fonctionnel (couches, carte, table, inspecteur, mesure, déplacement, hauteurs, tampons, intersection, réinitialisation) |
| 9 · Jugement critique | possibilité géométrique → risque réel ; qualité ; adéquation à l’usage | la chaîne des notions ; **défi de qualité des données** (6 problèmes combinables) |
| 10 · Retour | retour explicite à donnée / information | la chaîne complète ; évaluation formative de transfert (bornes d’incendie, seuil fictif) |

Le parcours de présentation compte 15 étapes, 6 min 45 s au total.

## Livrables

| Commande | Résultat |
| --- | --- |
| `npm run dev` | version de développement |
| `npm run build` | version de production dans `dist/` (module et galerie) ; `npm run preview` la sert |
| `npm run hors-ligne` | `dist-hors-ligne/module-hors-ligne.html` : **un seul fichier** (≈ 1,2 Mo), qui s’ouvre par double-clic, sans serveur ni réseau |
| `npm run resume` | `dist/resume-apprentissage.pdf` : le résumé imprimable en PDF (serveur lancé) |
| `#/resume` | résumé d’apprentissage imprimable (bouton « Imprimer ou enregistrer en PDF ») |
| `npm test` | 82 tests des calculs (géométrie, analyses des chapitres ; `node --test`, sans dépendance) |
| `npm run test:navigateur` | 71 tests des composants interactifs dans Chromium (serveur de développement lancé ; `BASE=…` pour une autre adresse) |

## Modifier le contenu pédagogique

Le contenu est séparé de l’affichage et des calculs. Un enseignant peut modifier les textes sans
toucher au code des figures.

```
src/modules/drs/contenu/
  ch01.ts … ch10.ts   un fichier par chapitre : textes, exercices, résumé, étapes de présentation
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

**Étape de présentation** : `titre`, `texte` (une ligne au plus) ou `elements` (lignes révélées
une à une), `figure` (identifiant et données), `revelations`, `notes` (ce que dit l’enseignant),
`duree` (secondes). La somme des durées s’affiche dans la vue des notes.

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
src/modules/drs/     ce module : contenu/ (textes et données), figures/ (composants), module.ts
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
- Police Archivo : SIL Open Font License (via Fontsource). Fond de carte de la galerie :
  © les contributeurs d’OpenStreetMap (ODbL) ; relief : tuiles Terrarium (RNCan, SRTM).

## Limites connues

- Conçu pour la projection en 16:9 (1920 × 1080, 1280 × 720) et l’écran d’ordinateur. Sur
  tablette, tout fonctionne ; sur téléphone, les figures les plus denses (chapitres 6, 7, 8) sont
  utilisables mais à l’étroit.
- Dans le laboratoire SIG, quand on rapproche des arbres, leurs étiquettes peuvent se chevaucher.
- La fenêtre des notes se synchronise par le navigateur (BroadcastChannel) ; avec la version
  hors ligne ouverte depuis le disque, utilisez plutôt le panneau des notes (touche `N`).
- Le GeoJSON d’exemple utilise des coordonnées NAD83 (SCRS) comme approximation de WGS 84
  (écart de l’ordre du mètre, signalé dans le module).
- Les données du site sont fictives ; seuls la municipalité, son code géographique et sa
  population au recensement de 2021 sont réels.

