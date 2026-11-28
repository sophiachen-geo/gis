import type { ComponentType } from "react";
import type { DesignProps } from "../core/design";

export interface Fiche {
  /** Identifiant dans l’adresse (#/d/<id>/<expérience>) et dans les noms de captures. */
  id: string;
  /** Anciens identifiants encore acceptés dans l’adresse. */
  alias: string[];
  numero: number;
  nom: string;
  /** L’expérience visuelle, telle que formulée dans le brief. */
  genre: string;
  /** L’élément distinctif, en une phrase. */
  phrase: string;
  concept: string;
  experience: string;
  force: string;
  limites: string;
  difference: string;
  /** Ce qui distingue la direction, critère par critère. */
  matrice: { typographie: string; couleur: string; navigation: string; interaction: string; carte: string; signature: string };
  charger: () => Promise<{ default: ComponentType<DesignProps> }>;
}

export const FICHES: Fiche[] = [
  {
    id: "atlas",
    alias: [],
    numero: 1,
    nom: "Atlas vivant",
    genre: "Un atlas cartographique qui se transforme sous nos yeux",
    phrase: "Les cartes elles-mêmes structurent la navigation : trois planches, trois cadrages d’un même territoire.",
    concept:
      "La planche topographique comme objet complet : filet d’encadrement gradué, légende, échelle graphique, notice de levé, tableau d’assemblage. Rien n’est ajouté à la carte pour la rendre « interactive » : ce sont les éléments mêmes de l’appareil cartographique qui deviennent actifs. On change de planche en choisissant son emprise sur la carte-index ; la carte ne se remplace pas, elle se recadre.",
    experience:
      "L’étudiant consulte, comme on lit une carte avec une règle : il suit le réticule jusqu’aux marges, lit, compare. La valeur 4,38 s’imprime passe d’encre après passe d’encre jusqu’à devenir une planche. C’est l’expérience la plus proche du document de référence qu’un géomaticien produira et lira toute sa carrière.",
    force: "Le double carroyage NAD27 / NAD83 imprimé en deux encres sur la même feuille, et la note de conversion rédigée comme sur une carte du SNRC, avec l’écart calculé.",
    limites:
      "Sobre jusqu’à l’austérité : peu de récit, peu de surprise. Suppose une culture de la carte topographique que des débutants n’ont pas encore. La densité des marges demande un écran large ; sur téléphone la planche perd son format.",
    difference: "La seule direction où l’interface est entièrement faite de conventions cartographiques existantes : elle n’invente aucun contrôle.",
    matrice: {
      typographie: "Didone (Bodoni Moda) : capitales espacées, italique bleu pour l’hydrographie ; Libre Franklin en marge",
      couleur: "Encres d’imprimerie par classe d’objets : noir, bleu, bistre ; magenta de surimpression pour le second système",
      navigation: "Carte-index : on choisit l’emprise d’une planche sur le tableau d’assemblage",
      interaction: "Consulter : réticule, lecture en marge, légende active",
      carte: "Planche topographique à l’échelle, carroyage et courbes de niveau",
      signature: "Le filet d’encadrement gradué qui lit les coordonnées",
    },
    charger: () => import("../designs/01-atlas/index"),
  },
  {
    id: "laboratoire",
    alias: ["instrument"],
    numero: 2,
    nom: "Laboratoire spatial",
    genre: "Des instruments scientifiques interactifs",
    phrase: "Chaque notion est une expérience manipulable : on règle des coordonnées sur des règles gravées, on ne clique pas sur une carte.",
    concept:
      "Le coordinatographe, instrument réel de la cartographie de précision : une table qui porte une feuille, deux règles graduées perpendiculaires, un chariot. Les graduations sont gravées en deux couleurs, comme les pieds et les mètres sur le barillet d’un objectif — ici une couleur par système de référence. Toutes les échelles sont justes : aucune graduation n’est décorative.",
    experience:
      "Manipuler directement. Les nombres sont la conséquence d’une position et inversement : on tire un chariot et la coordonnée change, on déplace l’heure et le niveau d’eau suit la marée. L’étudiant voit deux graduations décalées de 41 m et de 220 m : le changement de référentiel devient un déphasage physique entre deux règles.",
    force: "Les deux graduations superposées, blanche et jaune, dont le déphasage EST la transformation NAD27 → NAD83 ; et l’aiguille blanche relue sur la graduation jaune : reprojeter.",
    limites:
      "Demande une courte prise en main : sans démonstration, on ne devine pas qu’un chariot se tire. L’analogie mécanique montre le décalage sans en dire la cause (les ellipsoïdes). Sous 1024 px de large, la colonne des lectures défile.",
    difference: "La seule direction où la coordonnée est un réglage mécanique continu, et où l’on lit des index sur des règles plutôt que des champs de formulaire.",
    matrice: {
      typographie: "B612 et B612 Mono — dessinés pour les afficheurs de cockpit ; petites capitales gravées",
      couleur: "Métal noir gravé blanc et jaune (un système par couleur), index rouge ; feuille claire sur la table",
      navigation: "Bague à trois crans avec index",
      interaction: "Manipulation directe d’échelles : chariots, index, sonde",
      carte: "Feuille tracée à l’encre sous des règles graduées",
      signature: "Les règles à double graduation et leurs chariots",
    },
    charger: () => import("../designs/03-instrument/index"),
  },
  {
    id: "territoire",
    alias: ["geometral"],
    numero: 3,
    nom: "Anatomie du territoire",
    genre: "Une dissection progressive de la réalité géographique",
    phrase: "Les propriétés du territoire sont révélées couche par couche : en plan, en coupe et en axonométrie, reliés par des lignes de rappel.",
    concept:
      "Les trois vues du dessin d’architecture et de paysage, appliquées à une donnée. Un niveau d’eau est d’abord une affaire de coupe : il a un zéro vertical autant qu’une position horizontale. Le changement de référentiel se comprend en coupe à travers la Terre : deux ellipsoïdes, deux centres, un même arc de méridien qui ne s’arrête pas au même endroit. Les couches se lisent en axonométrie éclatée, traversées par un fil à plomb.",
    experience:
      "Couper et projeter. L’étudiant déplace un trait de coupe ou un fil à plomb ; chaque vue est la projection de la même réalité, et les lignes de rappel le prouvent. C’est la seule direction qui explique le pourquoi géométrique de l’écart, et la seule qui fait exister la verticale.",
    force: "La coupe méridienne aux deux ellipsoïdes, à exagération réglable, rabattue sur le plan du port à l’échelle : la cause et l’effet sur la même feuille.",
    limites:
      "Suppose une familiarité avec les conventions du dessin technique (trait de coupe, lignes de rappel, poché). L’exagération nécessaire des ellipsoïdes doit rester clairement annoncée. Plusieurs vues simultanées demandent un grand écran ; sur téléphone la direction n’est que fonctionnelle.",
    difference: "La seule direction qui sort du plan : elle introduit la verticale, le référentiel altimétrique et la géométrie des ellipsoïdes.",
    matrice: {
      typographie: "Jost en capitales espacées, à la manière des cartouches de plans",
      couleur: "Carton gris teinté ; encre noire, gouache blanche, bleu d’eau, rouge du trait de coupe",
      navigation: "Trièdre du cartouche : choisir la vue (coupe, plan, axonométrie)",
      interaction: "Couper et projeter : trait de coupe, fil à plomb, exagération",
      carte: "Plan, coupe et axonométrie éclatée liés par projection",
      signature: "Les lignes de rappel entre le plan et la coupe",
    },
    charger: () => import("../designs/08-geometral/index"),
  },
  {
    id: "cabinet",
    alias: ["musee"],
    numero: 4,
    nom: "Cabinet de géomatique",
    genre: "Une exposition scientifique numérique",
    phrase: "Exploration de documents, de mesures et de représentations : trois salles, une question au mur, un objet du métier à manipuler.",
    concept:
      "La scénographie d’un musée de sciences appliquée aux objets de la géomatique : une échelle limnimétrique et sa fiche de station, une feuille de carte et un récepteur, une pile de plaques. Chaque salle pose une question lisible du fond de la classe ; le visiteur répond d’abord, puis l’objet tranche. Les murs et toutes les cartes portent les teintes des cartes marines : chamois pour la terre, vert pour l’estran, bleu pour l’eau.",
    experience:
      "Prédire, puis vérifier. La question est posée avant toute explication ; la classe se prononce ; la manipulation donne la réponse. Les composantes de la donnée s’activent dans n’importe quel ordre, ce qui fait apparaître les dépendances : des coordonnées sans système de référence ne suffisent pas à cartographier.",
    force: "La question murale, et l’écart de 224 m traduit en mesures du corps (trois minutes de marche) puis effacé par le recul : à l’échelle de la région, l’erreur ne se voit plus.",
    limites:
      "Peu de densité d’information : excellent pour ouvrir un cours, insuffisant comme outil de référence. Les très gros contrôles consomment l’écran ; la précision cartographique est volontairement sacrifiée. Le ton peut paraître grand public à des étudiants de technique.",
    difference: "La seule direction pensée pour être vue de loin et à plusieurs, et la seule qui commence par demander l’avis de la salle.",
    matrice: {
      typographie: "Bricolage Grotesque : titre mural très gras, cartels en texte courant",
      couleur: "Teintes des cartes marines : chamois (terre), vert (estran), bleu (eau), partout les mêmes",
      navigation: "Déambulation le long d’un méridien incrusté au sol",
      interaction: "Prédire puis vérifier ; boutons-poussoirs, levier, sélecteur",
      carte: "Plan pictographique aux teintes de carte marine ; pile de plaques éclatée",
      signature: "La question au mur et le méridien au sol",
    },
    charger: () => import("../designs/02-musee/index"),
  },
  {
    id: "sig",
    alias: ["anatomie"],
    numero: 5,
    nom: "SIG déconstruit",
    genre: "Un système dont on découvre progressivement les mécanismes",
    phrase: "L’interface devient elle-même l’objet d’apprentissage : la même entité en texte, en table et en carte, reliées par un fil.",
    concept:
      "Un écorché de logiciel de SIG : ce que les interfaces cachent d’ordinaire (structure de l’enregistrement, définition du système de référence, ordre d’affichage, sommets, cellules, chaîne de rendu) est ici la matière même de l’écran. La couleur ne décore pas : elle code la nature de l’information — descriptive, temporelle, géométrique, système de référence — partout où elle apparaît.",
    experience:
      "Inspecter et modifier la structure. La valeur devient une entité, clé après clé ; assigner un système de référence déplace le point sans toucher aux chiffres, reprojeter change les chiffres sans déplacer le point — la confusion la plus fréquente chez les débutants en SIG.",
    force: "« Assigner » contre « reprojeter », montré sur la même paire de coordonnées, avec les paramètres réels des deux systèmes et le journal des opérations.",
    limites:
      "La plus exigeante : texte dense, vocabulaire technique, peu de respiration. Peut intimider à la première séance. Le fil qui relie texte, table et carte disparaît sous 1180 px de large.",
    difference: "La seule direction qui montre la donnée telle que la machine la stocke et la dessine.",
    matrice: {
      typographie: "IBM Plex Mono partout ; IBM Plex Sans pour les rares phrases",
      couleur: "Blanc ; quatre couleurs sémantiques (D, T, G, S), une par composante de la donnée",
      navigation: "Les trois fichiers du projet : .geojson, .prj, .qgz",
      interaction: "Inspecter, modifier la structure, survoler pour relier",
      carte: "Canevas à sommets et cellules apparents, lié à la table d’attributs",
      signature: "Le fil qui relie une ligne de texte, une ligne de table et une entité",
    },
    charger: () => import("../designs/06-anatomie/index"),
  },
  {
    id: "carnet",
    alias: [],
    numero: 6,
    nom: "Carnet de terrain",
    genre: "Des observations qui deviennent des données numériques",
    phrase: "Continuité entre le terrain, les mesures et l’analyse : on note, on croque, on saisit, on superpose des calques.",
    concept:
      "Le carnet de notes de l’arpenteur, avec sa double page réglementaire : colonnes de mesures à gauche, quadrillage pour le croquis à droite. La valeur prend son sens au moment où l’on écrit l’en-tête de sa colonne. Les couches sont des feuilles de calque fixées au ruban, à caler sur des croix de repérage — l’origine historique de la superposition cartographique.",
    experience:
      "Noter et relever soi-même. L’étudiant remplit les cases dans l’ordre du terrain ; le croquis grandit à mesure. Deux lignes portant les mêmes chiffres mais deux systèmes produisent deux croix sur le croquis, cotées à la main ; « convertir » écrit d’autres chiffres pour le même lieu.",
    force: "Les calques à repères de calage : ils montrent pourquoi des couches ne se superposent que dans un même système de référence.",
    limites:
      "Le skeuomorphisme est un risque assumé : il peut distraire ou paraître nostalgique. L’écriture manuscrite se lit moins bien de loin et ne supporte pas les longs textes. La double page s’empile et défile sous 1100 px de large.",
    difference: "La seule direction où l’étudiant écrit la donnée, et où le tableau — pas la carte — est le point de départ.",
    matrice: {
      typographie: "Kalam pour l’écriture au crayon, Courier Prime pour ce qui est imprimé, tamponné ou saisi",
      couleur: "Papier vert « repos des yeux », mine de plomb, crayons bleu et rouge",
      navigation: "Onglets et pages datées",
      interaction: "Remplir, corriger, poser et soulever des calques",
      carte: "Croquis à main levée et calques superposés",
      signature: "La double page : tableau de mesures et croquis",
    },
    charger: () => import("../designs/05-carnet/index"),
  },
  {
    id: "essai",
    alias: [],
    numero: 7,
    nom: "Essai visuel",
    genre: "Une narration graphique immersive",
    phrase: "Les concepts apparaissent au moment où ils deviennent nécessaires : le nombre devient un niveau d’eau, et l’eau monte dans la page.",
    concept:
      "Un seul tableau, continu, que le défilement transforme : 4,38 est d’abord un nombre immense, puis la hauteur de l’eau contre un quai, puis un point sur le fleuve, puis une mesure parmi cinq. La page elle-même se remplit jusqu’à la ligne d’eau. Les deux systèmes de référence empruntent le vert et le rouge du balisage maritime.",
    experience:
      "Être porté par un récit à la deuxième personne, puis reprendre la main à la fin de chaque chapitre. Le zoom continu fait vivre la question d’échelle : à l’échelle de la région les deux bouées se confondent, à l’échelle du quai elles sont à 224 m l’une de l’autre.",
    force: "La ligne d’eau : la valeur est littéralement le niveau de remplissage de l’écran, et le zoom est continu du chiffre jusqu’à la région.",
    limites:
      "Linéaire : difficile d’y revenir chercher une notion précise, et l’enseignant doit suivre le rythme du défilement. Le récit s’use à la deuxième lecture. C’est la direction la moins facile à étendre à d’autres modules sans écrire un nouveau scénario.",
    difference: "La seule direction pilotée par le défilement, sans page ni panneau, où le texte et l’image partagent le même espace.",
    matrice: {
      typographie: "Literata, du corps de lecture au nombre géant",
      couleur: "Tons de l’estuaire (brume, vase, eau grise) ; vert et rouge du balisage pour les deux systèmes",
      navigation: "Défilement ; une courbe de marée sert de repère de progression",
      interaction: "Suivre un récit, puis intervenir : glisser une bouée, activer des mots",
      carte: "Scène à caméra continue, de la coupe du quai à la région",
      signature: "La ligne d’eau qui monte dans la page",
    },
    charger: () => import("../designs/04-essai/index"),
  },
  {
    id: "grammaire",
    alias: ["registre"],
    numero: 8,
    nom: "Grammaire de l’espace",
    genre: "Une expérience abstraite fondée sur la géométrie",
    phrase: "La composition visuelle matérialise les relations spatiales : le point, la ligne, la zone et la cellule.",
    concept:
      "La donnée spatiale a une grammaire. Son vocabulaire : les implantations de la Sémiologie graphique de Jacques Bertin — le point, la ligne, la zone — auxquelles s’ajoute la cellule du mode matriciel. Sa morphologie : les variables visuelles (position, taille, valeur, grain, orientation). Sa syntaxe : les relations spatiales (distance, direction, contenance, proximité, superposition). Chaque expérience est une phrase ; les trois chapitres portent le nom d’une implantation.",
    experience:
      "Voir la relation plutôt que la lire. Un nombre sans position reste hors du plan ; une unité en fait une longueur ; deux axes en font un point. L’écart entre deux lectures est un vecteur que l’on décompose ; interroger une position trace des constructions — la perpendiculaire à la route la plus proche, le segment vers la station voisine — au lieu d’afficher une liste.",
    force: "Les relations spatiales dessinées comme des lignes de construction, et le relief montré pour ce qu’il est : une matrice de valeurs.",
    limites:
      "La plus abstraite : sans fond de carte figuratif, elle demande un accompagnement et convient mieux à une synthèse qu’à une première rencontre. Son économie de moyens peut passer pour de la pauvreté sur un petit écran.",
    difference: "La seule direction sans figuration : la géographie n’y existe que par la géométrie et les variables visuelles.",
    matrice: {
      typographie: "Archivo, réduit aux légendes et aux cotes ; chiffres tabulaires",
      couleur: "Noir, blanc et valeurs de gris ; une seule encre d’accent pour le second repère ; des grains plutôt que des aplats",
      navigation: "Trois glyphes : le point, la ligne, la zone",
      interaction: "Construire : déplacer un point, lire le vecteur, tracer les relations",
      carte: "Plan de coordonnées abstrait : implantations et variables visuelles",
      signature: "La relation spatiale tracée comme ligne de construction",
    },
    charger: () => import("../designs/07-registre/index"),
  },
];

export const ficheDe = (id: string) => FICHES.find((f) => f.id === id || f.alias.includes(id));
