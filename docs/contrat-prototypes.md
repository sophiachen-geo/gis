# Contrat technique commun aux huit prototypes

Chaque direction vit dans `src/designs/NN-id/` et n’écrit nulle part ailleurs.
Le socle (`src/core/`, `src/app/`) est partagé et ne se modifie pas depuis un prototype.

## 1. Forme

- `index.tsx` exporte par défaut un composant `(props: DesignProps)` (`src/core/design.ts`).
- L’élément racine porte la classe `d-<id>` et remplit son conteneur : `position: absolute; inset: 0`.
- Le conteneur (`.g-scene`) est un conteneur de requêtes nommé `scene` (`container-type: size`).
  Dimensionner en `cqw` / `cqh` / `cqmin` et réagir avec `@container scene (max-width: …)`.
  Pas d’unités `vw` / `vh`, pas de `@media` de largeur : la scène n’est pas la fenêtre
  (barre de comparaison, vue en duo).
- `exp` (1, 2, 3) est contrôlé par la coquille : afficher l’expérience demandée ; la navigation
  propre au prototype appelle `surExp(n)`. Les trois expériences doivent être atteignables par
  cette navigation.
- CSS ordinaire, importé depuis `index.tsx` ; **tous** les sélecteurs sont préfixés par `.d-<id>`.
  Aucune bibliothèque d’interface, d’icônes ou de CSS. Uniquement les polices attribuées
  (paquets `@fontsource` déjà installés, importés dans `index.tsx`).
- Touches réservées à la coquille : chiffres `1`–`8`, `Maj`+chiffre, `,` `.` `G` `F` `D`.
  Tout le reste est libre (flèches, Entrée, Espace, Origine/Fin, Page préc./suiv., autres lettres).

## 2. Contenu et calculs

- Textes et données : `src/core/content.ts` (ETAPES, MESURE, COORD, `lectures()`, COUCHES,
  `capacites()`, `maree()`, formats `nb`, `metres`, `degres`, `dms`, `distanceLisible`).
- Géométries et analyse : `src/core/geo.ts` (région, port, relief, stations, `vue()`, `chemin()`,
  `altitude()`, `planEau()`, `routeProche()`, grilles de relief, ombrage).
- Géodésie : `src/core/geodesy.ts` (`lire`, `exprimer`, `versPlan`, `depuisPlan`, `distance`, `SCR`).
- Aucun chiffre décoratif : tout nombre affiché vient du contenu commun ou d’un calcul.
- Micro-textes supplémentaires permis, en français du Québec, au « vous », avec une typographie
  soignée (apostrophe ’, guillemets « », espaces insécables avant `: ; ? !` et les unités).

## 3. Les trois expériences (minimum fonctionnel)

1. **La valeur** — les 8 étapes de `ETAPES` sont atteignables (pas à pas ou dans le désordre) ;
   à chaque état on lit la valeur telle qu’elle s’écrit (`lecture`), la notion (`concept`) et
   l’explication. La transformation visuelle est propre à la direction.
2. **Les systèmes** — la paire `COORD`, au moins les lectures A (NAD83) et B (NAD27) issues de
   `lectures()`, l’écart calculé (≈ 224 m) montré sur le terrain réel (`port`) ou par un schéma
   juste ; la lecture C (MTM 7, ≈ 81 km) quand le brief la prévoit. L’utilisateur agit sur
   quelque chose de significatif (déplacer le point, changer de système, changer d’échelle).
3. **Les couches** — carte de la région, les 5 couches de `COUCHES` commandées indépendamment
   (visibilité au minimum), et une lecture d’entité ou de position (attributs, sonde).

## 4. Accessibilité, projection, formats

- Vrais `<button>`, `aria-pressed` / `aria-checked` / `aria-current`, libellés en français.
- Tout glisser-déposer a un équivalent clavier (flèches ; `Maj` = ×10) — voir `pasClavier`.
- Focus visible, dessiné dans la langue de la direction.
- `prefers-reduced-motion` respecté (`useMouvementReduit`).
- Contraste du texte ≥ 4,5:1. Aucune information portée par la seule couleur.
- Projection 1920 × 1080 : aucun texte sous 16 px, texte de lecture ≥ 22 px.
  Bureau 1440 × 900 : aucun texte sous 13 px, texte de lecture ≥ 18 px.
- Tenir à 1920 × 1080, 1440 × 900, 1024 × 768, 768 × 1024 et 390 × 844.
  À 1440 × 900 et 1920 × 1080, chaque expérience tient sans défilement
  (sauf la direction « essai », défilante par nature). Sur petit écran, le défilement
  interne à la racine est permis.

## 5. Performance

- Mémoriser les chemins SVG des couches statiques (`useMemo`) ; ne pas recalculer `chemin()`
  à chaque mouvement du pointeur.
- Canvas pour toute grille de plus de ~3 000 cellules.

## 6. Ce qu’on ne fait pas

Tableau de bord SaaS, grille de cartes arrondies identiques, « bento », dégradés violets ou bleus,
verre dépoli, éléments flottants décoratifs, futurisme artificiel, halos lumineux, icônes
génériques en décoration, pastilles et badges en excès, sur-titre au-dessus de chaque titre,
animations d’apparition au défilement, fond crème + sérif à la mode + terracotta, fond sombre +
néon, faux appareils de laboratoire aux chiffres sans signification. Toute décoration qui
pourrait être transportée telle quelle dans une application sans rapport est à retirer.

## 7. Vérification

```bash
node scripts/shot.mjs "d/<id>/<n>" scripts/tmp/<id>-<n>.png 1440 900
node scripts/shot.mjs "d/<id>/<n>" scripts/tmp/<id>-<n>-classe.png 1920 1080
node scripts/shot.mjs "d/<id>/<n>" scripts/tmp/<id>-<n>-tel.png 390 844
npx tsc --noEmit
```

La capture signale les erreurs de console et le débordement de la racine (`deb`).
