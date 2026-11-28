/** Revue de direction artistique : constats tirés des captures réelles, direction par direction. */
export interface PointRevue {
  probleme: string;
  pourquoi: string;
  correction: string;
}
export interface RevueDirection {
  /** Identifiant de la première version (noms des captures « avant »). */
  ancien: string;
  /** Nom de la première version, s’il a changé. */
  avantNom?: string;
  constat: string;
  points: PointRevue[];
  reste?: string;
}

export const METHODE = {
  intro:
    "Chaque direction a été ouverte dans un navigateur et jugée sur ses captures, pas sur son code. Une question a servi de crible : ce design pourrait-il servir tel quel à un cours d’économie, de médecine ou de marketing ? Chaque fois que la réponse était oui, l’élément a été refait à partir de la géomatique, ou retiré.",
  points: [
    "Les 24 écrans de la première version ont été capturés et archivés avant toute modification (1440 × 900), puis recapturés dans les mêmes états après révision.",
    "Un audit mesure la taille réelle de chaque texte visible à 1920 × 1080 : aucun texte sous 16 px, avant comme après ; le texte de lecture a été porté à 20 – 24 px selon les directions.",
    "Chaque interaction a été rejouée dans le navigateur après révision (glisser, clavier, bascules), sans erreur de console.",
    "Aucun problème n’a été résolu par un ajout décoratif : chaque changement se justifie par la géographie, la mesure, la représentation ou l’apprentissage.",
  ],
};

export const TRANSVERSAL: { titre: string; texte: string }[] = [
  {
    titre: "Une erreur scientifique corrigée partout",
    texte:
      "Dans l’expérience 1, une latitude et une longitude lues sans système de référence sont ambiguës de 36 m, pas de 224 m. Les 224 m ne valent que pour les coordonnées projetées de l’expérience 2 : l’ordonnée UTM est une longueur d’arc de méridien, et les deux ellipsoïdes n’ont pas la même taille. Les directions qui montraient 224 m à l’étape « coordonnées » montrent maintenant les deux candidats à 36 m.",
  },
  {
    titre: "Les intitulés du brief",
    texte:
      "Les huit directions portent désormais vos noms et suivent votre ordre. Sept recouvraient des prototypes existants. La huitième, « Grammaire de l’espace », n’existait pas : la publication typographique « Hors registre » a été refondue en direction géométrique.",
  },
  {
    titre: "Typographie française",
    texte: "Apostrophes typographiques, espaces insécables avant « : ; ? ! » et devant les unités dans tous les textes communs : plus de ponctuation orpheline en début de ligne à la projection.",
  },
];

export const REVUE: Record<string, RevueDirection> = {
  atlas: {
    ancien: "atlas",
    avantNom: "Planche",
    constat: "Très spécifique dès la première version, mais sa navigation et plusieurs contrôles étaient des composants web déguisés en cartographie.",
    points: [
      {
        probleme: "Le « tableau d’assemblage » était une rangée de trois onglets.",
        pourquoi: "Un nom cartographique posé sur une barre d’onglets : la navigation aurait servi n’importe quel cours.",
        correction: "Une vraie carte-index : le carton de la région porte l’emprise du port, agrandie par deux traits de rappel, qui porte le point de la station. On choisit une planche en choisissant son emprise.",
      },
      {
        probleme: "Trois planches, trois mises en page sans lien, changées par coupure franche.",
        pourquoi: "L’atlas ne « se transformait » pas : il se remplaçait. L’étudiant ne voyait pas que les trois planches cadrent le même territoire.",
        correction: "Un seul territoire, trois cadrages : le cadre glisse de la station au port puis à la région, et les graduations du filet se recalculent pendant le mouvement.",
      },
      {
        probleme: "Une grille de huit cases identiques sous la planche I.",
        pourquoi: "Le cliché de la grille de cartes ; aucun document cartographique ne ressemble à cela.",
        correction: "Une notice de levé, comme sur une carte marine, qui se remplit champ par champ.",
      },
      {
        probleme: "Boutons segmentés pour les échelles et pour le second système.",
        pourquoi: "Des contrôles de formulaire dans une direction dont la promesse est de n’en inventer aucun.",
        correction: "Les échelles sont trois cartons de situation emboîtés ; le second système est une entrée de légende imprimée à l’encre de surimpression.",
      },
    ],
    reste: "Les affluents larges se dessinent encore en bandes à double rive ; une couture apparaît brièvement en plein zoom, là où le levé du port rejoint le rivage régional ; sur téléphone la carte reste serrée.",
  },
  laboratoire: {
    ancien: "instrument",
    avantNom: "Coordinatographe",
    constat: "L’idée — régler des coordonnées sur des règles gravées — était juste ; son habillage sombre était la décision la plus prévisible de toute la série.",
    points: [
      {
        probleme: "Fond noir partout, carte gris foncé sur noir.",
        pourquoi: "« Scientifique donc sombre ». Pire : la carte, objet de la leçon, se serait effacée sur un projecteur en salle éclairée.",
        correction: "La table porte une feuille claire tracée à l’encre ; seuls les règles, les chariots et les plaques de lecture restent en métal noir gravé. Sur le papier, le second système est un trait tireté et une aiguille carrée, pas seulement du jaune.",
      },
      {
        probleme: "Chariots verrouillés sur la station aux étapes 5 à 7.",
        pourquoi: "Contredisait la promesse « chaque notion est une expérience manipulable ».",
        correction: "L’aiguille se déplace ; à l’étape « coordonnées », les deux positions candidates à 36 m apparaissent, signalées « SYSTÈME ? ».",
      },
      {
        probleme: "Chiffres tournés à 90° sur la règle verticale.",
        pourquoi: "Illisibles depuis le fond d’une classe.",
        correction: "Chiffres droits sur une règle élargie ; toponymes écartés des valeurs des stations.",
      },
      {
        probleme: "Cinq paires « interrupteur + curseur » alignées sous la carte.",
        pourquoi: "Une rangée de réglages comme dans n’importe quelle application.",
        correction: "Un râtelier de plaques : plaque montée pleine, plaque retirée creuse et pendante, réglette de densité graduée.",
      },
    ],
    reste: "Les titres des règles verticales restent tournés ; à 1024 × 768 la colonne des lectures défile ; l’analogie mécanique ne dit toujours rien de la cause (les ellipsoïdes).",
  },
  territoire: {
    ancien: "geometral",
    avantNom: "Plan · Coupe · Axonométrie",
    constat: "La direction la plus originale promettait de disséquer le territoire et dessinait pourtant une coupe inventée, alors qu’un modèle d’altitude réel était disponible.",
    points: [
      {
        probleme: "Coupe « schématique » du quai, entièrement inventée.",
        pourquoi: "Une dissection qui ne coupe rien de réel : le dessin illustrait au lieu de mesurer.",
        correction: "Un profil réel Québec – Lévis de 9 km tiré du modèle d’altitude, exagération verticale indiquée, fond du fleuve en tireté « fond non levé ». La coupe du quai reste comme détail agrandi, où se lit le 4,38 m.",
      },
      {
        probleme: "Le trait de coupe était une marque fixe.",
        pourquoi: "« Couper » n’était pas un geste : rien à déplacer, rien à comparer.",
        correction: "Le trait A–A′ se déplace (souris ou flèches) et le profil se redessine ; détail, plan et profil partagent le même axe, donc les lignes de rappel sont de vraies verticales.",
      },
      {
        probleme: "Le plan du relief était une grille blanche vide.",
        pourquoi: "La seule couche matricielle ne montrait aucune valeur.",
        correction: "Chaque cellule porte son altitude, à la manière d’un dessin sur papier teinté : encre pour les bas, gouache pour les hauts, avec une clé.",
      },
      {
        probleme: "« Couche par couche » restait une vue éclatée à regarder.",
        pourquoi: "L’éclaté montrait la superposition sans rien permettre d’y lire.",
        correction: "Un plan de coupe B–B′ traverse la pile : une bande par couche (relief en escalier de cellules, eau en travées, routes en croisements, points en repères). Les bascules sont sur le dessin : le nom de chaque plan est sa commande.",
      },
    ],
    reste: "Le trait de coupe se translate mais ne pivote pas ; la première feuille est serrée à 1024 × 768 ; sur téléphone la direction n’est que fonctionnelle.",
  },
  cabinet: {
    ancien: "musee",
    avantNom: "Trois salles",
    constat: "Celle qui échouait le plus nettement au crible : question, vote, boutons et voyants auraient servi une exposition sur n’importe quel sujet.",
    points: [
      {
        probleme: "Question murale + OUI / NON + boutons « + » + trois voyants.",
        pourquoi: "Un dispositif de quiz transposable tel quel ; la géomatique tenait dans une petite carte en médaillon.",
        correction: "Trois vitrines — Mesures, Documents, Représentations — bâties sur des objets du métier : échelle limnimétrique, table des marées, plaque de station, repère géodésique ; feuille de carte avec sa note de référentiel et récepteur GNSS dont le réglage est le sélecteur.",
      },
      {
        probleme: "Jaune, vert, vermillon ; l’eau noire dans une salle, rouge dans une autre.",
        pourquoi: "Des couleurs sans signification, et une même chose dessinée de deux façons.",
        correction: "Les teintes des cartes marines, partout les mêmes : chamois pour la terre, vert pour l’estran, bleu pour l’eau. Les murs prennent ces trois teintes ; une légende figure dans chaque salle.",
      },
      {
        probleme: "Ligne de circulation peinte au sol.",
        pourquoi: "De la signalétique générique.",
        correction: "Le méridien de la station incrusté au sol, 71° 12′ 07″ O, comme dans un observatoire ; trois médaillons le long de la ligne.",
      },
      {
        probleme: "Typographie d’affiche très étroite et très grasse à toutes les tailles.",
        pourquoi: "Un tic graphique qui fatigue et n’établit pas de hiérarchie.",
        correction: "Cinq corps, deux graisses ; cartels à 22,5 px en projection ; même disposition dans les trois salles.",
      },
    ],
    reste: "Faute de géométrie d’estran dans les données, le vert n’apparaît que sur l’échelle (le marnage du jour), le mur de la salle 2 et la légende ; sous 1000 px de large les salles s’empilent et défilent.",
  },
  sig: {
    ancien: "anatomie",
    avantNom: "Anatomie d’un SIG",
    constat: "Rigoureuse, mais habillée en éditeur de code : elle disait « outil de développeur », pas « système d’information géographique ».",
    points: [
      {
        probleme: "Onglets de fichiers, chasse fixe, pied de page d’état.",
        pourquoi: "Le décor d’un environnement de programmation, valable pour n’importe quel format de données.",
        correction: "L’anatomie d’un SIG, numérotée et à la même place dans les trois fichiers : liste des couches, table d’attributs, canevas, chaîne de rendu, barre d’état (coordonnées, échelle 1:n, système de référence du projet).",
      },
      {
        probleme: "La chaîne « données → SCR → projection → symbologie → écran » était une ligne de texte fixe.",
        pourquoi: "Le mécanisme était affirmé, jamais montré.",
        correction: "Cinq étapes avec les nombres calculés de l’entité : coordonnées stockées → système de la couche → E / N projetés → échelle et origine du canevas → pixel. Sans système de référence, la chaîne se bloque et montre deux projections candidates à 36 m.",
      },
      {
        probleme: "Tiers inférieur vide dans les expériences I et II ; texte à 13 px.",
        pourquoi: "Trop petit pour être projeté, et de l’espace perdu.",
        correction: "Corps agrandi (17 px au minimum en projection) ; la chaîne de rendu occupe le bas de l’écran avec du contenu, pas du remplissage.",
      },
      {
        probleme: "La radiographie des sommets formait un gros trait bleu.",
        pourquoi: "Le dessin disait le contraire de ce qu’il devait montrer.",
        correction: "Sommets échantillonnés, rapport indiqué ; la couleur est réservée aux quatre marques D, T, G, S et aux valeurs de l’entité désignée.",
      },
    ],
    reste: "Le fil qui relie texte, table et carte disparaît sous 1180 px de large, donc aussi en vue côte à côte ; dans l’expérience 3, le premier volet défile si les cinq radiographies sont actives.",
  },
  carnet: {
    ancien: "carnet",
    constat: "Déjà l’une des plus spécifiques ; le problème n’était pas la banalité mais une promesse non tenue : l’observation ne devenait jamais une donnée numérique.",
    points: [
      {
        probleme: "Le carnet s’arrêtait au carnet.",
        pourquoi: "La continuité terrain → mesure → donnée → analyse, qui définit la direction, n’existait pas.",
        correction: "Un bordereau de saisie tapé à la machine se remplit case par case : 4,38 devient 4.38, la date passe au format ISO, les champs vides affichent NULL, et sans système de référence le bordereau note « position à 36 m près ».",
      },
      {
        probleme: "Les calques restaient des croquis.",
        pourquoi: "Rien ne montrait le passage du dessin à la géométrie.",
        correction: "Chaque calque a un état « croquis » ou « numérisé » : tracé à la règle, sommets marqués, relief en grille de cellules, ligne d’inventaire qui passe de l’écriture à la frappe.",
      },
      {
        probleme: "Trois croquis de même poids sur la page de droite.",
        pourquoi: "Pas d’ordre de lecture à la dernière étape.",
        correction: "Le croquis de l’étape en cours domine ; les précédents sont reportés en petit avec leur légende.",
      },
      {
        probleme: "Bouton plein « Noter la suite ».",
        pourquoi: "Un bouton web sur une page de carnet.",
        correction: "Une case imprimée à filet double, alignée sur la réglure, au même endroit sur les trois pages.",
      },
    ],
    reste: "Sur téléphone la frappe tombe à environ 10 px et certaines cellules sont tronquées ; les libellés numérisés restent serrés autour de Québec.",
  },
  essai: {
    ancien: "essai",
    avantNom: "La marée monte",
    constat: "La plus aboutie visuellement, mais son rythme était celui d’un gabarit : le même bloc de texte à trois niveaux, au même endroit, à chaque étape.",
    points: [
      {
        probleme: "Titre gras, notion en petit italique, paragraphe : le même bloc dans le même coin à chaque étape.",
        pourquoi: "Un gabarit de récit défilant, et le contraire de la promesse : les concepts devaient apparaître là où ils deviennent nécessaires.",
        correction: "Une seule phrase de récit par étape, placée selon la scène. Chaque notion est une note reliée par un filet à ce qui l’appelle : la graduation de la mire, le zéro des cartes, l’axe des heures, le toponyme, le croisement du graticule, le point douteux.",
      },
      {
        probleme: "Texte posé sur des cartes chargées, détouré par un halo de brume.",
        pourquoi: "Un pansement, fragile en projection.",
        correction: "Plus aucun halo : le sujet est décalé, le texte repose sur le fleuve et son encre change exactement à la ligne d’eau ou au rivage. Au chapitre III, la carte est une feuille encadrée à côté du texte.",
      },
      {
        probleme: "Relief beige au chapitre III.",
        pourquoi: "La palette d’une autre publication : trois chapitres, deux lumières.",
        correction: "Le relief va de la brume à la pierre ; les trois chapitres se lisent comme un seul lieu.",
      },
      {
        probleme: "La ligne d’eau — l’idée la plus forte — ne durait que quelques étapes.",
        pourquoi: "Le niveau de la page, la courbe de marée et la mire n’étaient pas liés.",
        correction: "Le défilement joue la marée de 0 h à 7 h 30 : le niveau de la page, la courbe et la mire sortent de la même fonction. Puis l’horizon monte jusqu’à remplir la page, et le plan émerge. Le doute sur la latitude et la longitude a sa propre étape, avec un zoom où les 36 m se voient.",
      },
    ],
    reste: "Sur téléphone les notes se replient sous la phrase (terme, puis définition) ; la première transition du chapitre III est lourde en rendu logiciel ; quelques notes perdent le sujet grammatical de la phrase commune.",
  },
  grammaire: {
    ancien: "registre",
    avantNom: "Hors registre (publication typographique)",
    constat: "Refonte complète. La première version était typographique là où le brief demande de la géométrie, et sa composition était chargée plutôt que composée.",
    points: [
      {
        probleme: "Des mots employés comme texture (« QUÉBEC » découpé par les bâtiments).",
        pourquoi: "Du bruit qui ne portait aucune donnée.",
        correction: "Plus aucun texte en texture : l’eau est un grain de lignes, le relief une valeur de gris par cellule.",
      },
      {
        probleme: "Une direction typographique.",
        pourquoi: "Elle aurait habillé n’importe quel sujet ; le brief demande une expérience abstraite fondée sur la géométrie.",
        correction: "Les trois chapitres portent le nom des implantations — le point, la ligne, la zone et la cellule — et ces trois glyphes servent de navigation.",
      },
      {
        probleme: "Les relations spatiales étaient énumérées dans une liste.",
        pourquoi: "La carte ne raisonnait pas dans l’espace.",
        correction: "Le curseur les trace : la cellule et la zone qui le contiennent, la perpendiculaire à la route la plus proche, les segments vers la station et le lieu voisins.",
      },
      {
        probleme: "224 m affiché comme un nombre.",
        pourquoi: "Un écart sans structure n’explique rien.",
        correction: "Le vecteur est le sujet : longueur, gisement de 10,6°, triangle ΔE / ΔN, rotation calculée (0° pour NAD27, 1,09° pour MTM 7).",
      },
    ],
    reste: "La zone « Vieux-Québec » de l’expérience 1 est une ellipse placée à la main ; l’encre d’accent porte deux sens (la mesure aux chapitres I et III, le second repère au chapitre II) ; sur téléphone la carte est petite.",
  },
};
