# Les données à référence spatiale — exploration de design

Huit directions créatives pour un module interactif de géomatique (niveau collégial, Québec).
Chaque direction est un prototype fonctionnel qui met en scène le même contenu d’exemple :

1. une valeur — 4,38 — qui prend son sens (unité, grandeur, date, lieu, coordonnées, système de référence) ;
2. une même paire de coordonnées lue dans deux systèmes, qui désigne deux endroits (224 m d’écart) ;
3. une carte de la région de Québec dont les cinq couches se commandent une à une.

Aucune direction n’est retenue : la galerie sert à choisir.

## Lancer la galerie

```bash
npm install
```

```bash
npm run dev
```

Puis ouvrir <http://localhost:5173/>. Aucun réseau n’est nécessaire une fois les dépendances
installées : polices, fond de carte et relief sont dans le dépôt.

| Adresse | Contenu |
| --- | --- |
| `#/` | La galerie : huit directions, captures, fiche critique, tableau comparatif |
| `#/d/<direction>/<1–3>` | Un prototype, sur l’expérience 1, 2 ou 3 |
| `#/duo/<a>/<b>/<1–3>` | Deux prototypes côte à côte |
| `#/revue` | Revue de direction artistique : avant / après, direction par direction |

Directions : `atlas`, `laboratoire`, `territoire`, `cabinet`, `sig`, `carnet`, `essai`, `grammaire`.
Ajouter `?nu` avant le `#` masque la barre de comparaison (projection, captures).

### Comparer rapidement

| Touche | Effet |
| --- | --- |
| `1` – `8` | changer de direction (en gardant l’expérience courante) |
| `Maj` + `1` – `3` | changer d’expérience |
| `,` et `.` | direction précédente, suivante |
| `D` | deux directions côte à côte |
| `F` | masquer ou afficher la barre (projection) |
| `G` | revenir à la galerie |

## Les huit directions

| # | Direction | Dossier | En une phrase |
| --- | --- | --- | --- |
| 1 | Atlas vivant | `src/designs/01-atlas` | Planche d’atlas ; la carte-index est la navigation |
| 2 | Laboratoire spatial | `src/designs/03-instrument` | Coordinatographe : on règle des coordonnées sur des règles gravées |
| 3 | Anatomie du territoire | `src/designs/08-geometral` | Plan, coupe et axonométrie reliés par des lignes de rappel |
| 4 | Cabinet de géomatique | `src/designs/02-musee` | Trois salles, une question au mur, un objet du métier |
| 5 | SIG déconstruit | `src/designs/06-anatomie` | Couches, table, canevas et chaîne de rendu, reliés par un fil |
| 6 | Carnet de terrain | `src/designs/05-carnet` | Carnet d’arpenteur : on note, on saisit, on numérise des calques |
| 7 | Essai visuel | `src/designs/04-essai` | Récit défilant : la valeur est la ligne d’eau de la page |
| 8 | Grammaire de l’espace | `src/designs/07-registre` | Point, ligne, zone, cellule ; relations tracées |

Les noms de dossiers et les préfixes CSS (`d-musee`, `d-registre`…) datent de la première
version ; les intitulés et les adresses suivent le brief.
La version typographique d’origine de la direction 8 (« Hors registre ») est dans
l’historique git, au commit `142791c`.

## Architecture

```
src/core/      logique et contenu partagés (aucun style)
  geodesy.ts   Mercator transverse (Krüger), NAD27 ↔ NAD83 (extrait de la grille NTv2)
  geo.ts       fond géographique, vues plan → écran, analyse spatiale (la « sonde »)
  content.ts   contenu pédagogique en français, formats typographiques
  hooks.ts     glisser-déposer, clavier, couches, mouvement réduit
  data/        géométries et relief cuits (voir scripts/build-geodata.mjs)
src/app/       coquille neutre : galerie, barre de comparaison, duo, revue
src/designs/   un dossier par direction ; chacun ne dépend que de src/core
docs/          contrat des prototypes, brief du module complet, planches
scripts/       fabrication des données, vérifications, captures, audit
```

`docs/contrat-prototypes.md` décrit ce que chaque prototype doit respecter (forme, contenu,
accessibilité, projection).

## Vérifications

```bash
npm run build
```

```bash
node scripts/check-geodesy.mjs
```

```bash
node scripts/check-content.mjs
```

```bash
node scripts/audit.mjs
```

```bash
npm run capture
```

- `check-geodesy` compare la géodésie maison à des valeurs de référence PROJ 9.8 (écart
  millimétrique pour les projections, centimétrique pour le changement de référentiel).
- `audit` mesure la taille réelle des textes à 1920 × 1080 (serveur de développement lancé).
- `capture` refait les 48 captures de la galerie (bureau 1440 × 900, projection 1920 × 1080) ;
  il lui faut Playwright et Chromium, et le serveur de développement lancé.
- `npm run geodata` refabrique le fond de carte à partir des tuiles (réseau nécessaire).

## Données et limites

- **Niveaux d’eau : valeurs d’exemple**, plausibles mais non mesurées. Positions, distances et
  transformations sont calculées.
- Fond de carte : © les contributeurs d’OpenStreetMap (ODbL). Relief : tuiles Terrarium
  (RNCan, SRTM). Changement de référentiel : extrait de la grille NTv2 nationale (RNCan).
- NAD83 d’origine et NAD83 (SCRS) sont confondus (écart inférieur au mètre au Québec).
- Les prototypes sont conçus pour 1440 × 900 et 1920 × 1080 ; ils restent utilisables sur
  tablette et téléphone, avec des compromis notés dans la galerie.

## Étape suivante

Le brief du module complet est consigné dans `docs/brief-module-complet.md`. Il s’exécute une
fois la direction choisie.
