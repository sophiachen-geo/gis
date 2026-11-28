import type { ComponentType } from "react";
import type { DesignProps } from "../core/design";

export interface Fiche {
  id: string;
  numero: number;
  nom: string;
  /** Famille de référence, en trois mots. */
  genre: string;
  /** L’idée en une phrase. */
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
    numero: 1,
    nom: "Planche",
    genre: "Atlas imprimé",
    phrase: "Chaque expérience est une planche d’atlas : la marge, la légende et le carroyage sont l’interface.",
    concept:
      "La planche topographique comme objet complet : filet d’encadrement, amorces de carroyage, légende, échelle graphique, notes de marge. Rien n’est ajouté à la carte pour la rendre « interactive » : ce sont les éléments mêmes de l’appareil cartographique qui deviennent actifs. La légende commande les couches, les amorces de marge lisent les coordonnées, la note de conversion de référentiel — celle qu’on trouve réellement sur les cartes du SNRC — affiche l’écart calculé.",
    experience:
      "L’étudiant consulte, comme on lit une carte avec une règle : il suit le réticule jusqu’aux marges, lit, compare. La valeur 4,38 s’imprime passe d’encre après passe d’encre jusqu’à devenir une planche. C’est l’expérience la plus proche du document de référence qu’un géomaticien produira et lira toute sa carrière.",
    force: "Le double carroyage NAD27 / NAD83 imprimé en deux encres sur la même feuille, avec lecture des coordonnées dans la marge.",
    limites:
      "Sobre jusqu’à l’austérité : peu de récit, peu de surprise. Suppose une culture de la carte topographique que des débutants n’ont pas encore. La densité des marges demande un écran large ; sur téléphone la planche perd son format.",
    difference: "C’est la seule direction où l’interface est entièrement faite de conventions cartographiques existantes ; elle n’invente aucun contrôle.",
    matrice: {
      typographie: "Didone (Bodoni Moda) : capitales espacées, italique bleu pour l’hydrographie ; Libre Franklin en marge",
      couleur: "Encres d’imprimerie par classe d’objets : noir, bleu, bistre, vert ; magenta de surimpression pour le second système",
      navigation: "Tableau d’assemblage : trois planches numérotées, que l’on tourne",
      interaction: "Consulter : réticule, lecture en marge, légende cliquable",
      carte: "Planche topographique à l’échelle, carroyage et courbes de niveau",
      signature: "Le filet d’encadrement gradué qui lit les coordonnées",
    },
    charger: () => import("../designs/01-atlas/index"),
  },
  {
    id: "musee",
    numero: 2,
    nom: "Trois salles",
    genre: "Exposition scientifique",
    phrase: "Trois salles de couleur, une question au mur dans chacune, un dispositif à gros boutons au centre.",
    concept:
      "La scénographie d’un musée de sciences : un mur, une question lisible à dix mètres, un cartel, un dispositif que l’on manipule debout. Chaque expérience occupe une salle d’une seule couleur ; une ligne peinte au sol relie les trois. Le visiteur répond d’abord — oui ou non, à main levée — puis le dispositif tranche.",
    experience:
      "Prédire, puis vérifier. La question est posée avant toute explication ; la classe se prononce ; la manipulation donne la réponse. Les composantes de la donnée s’activent dans n’importe quel ordre, ce qui fait apparaître les dépendances : des coordonnées sans système de référence n’allument pas le voyant « cartographiable ».",
    force: "La question murale en très grands caractères, et l’écart de 224 m traduit en mesures du corps (minutes de marche).",
    limites:
      "Peu de densité d’information : excellent pour ouvrir un cours, insuffisant comme outil de référence. Les très gros contrôles consomment l’écran ; la précision cartographique est volontairement sacrifiée. Le ton peut paraître trop grand public pour des étudiants de technique.",
    difference: "La seule direction pensée pour être vue de loin et à plusieurs, et la seule qui commence par demander l’avis du public.",
    matrice: {
      typographie: "Bricolage Grotesque, très gras et étroit pour les murs, courant pour les cartels",
      couleur: "Une couleur saturée par salle (jaune, vert, vermillon), en aplat du sol au plafond",
      navigation: "Déambulation horizontale le long d’une ligne au sol",
      interaction: "Prédire puis vérifier ; boutons-poussoirs, leviers, volets à soulever",
      carte: "Plan au sol pictographique ; pile de plaques éclatée",
      signature: "La question au mur et la ligne au sol qui traverse les trois salles",
    },
    charger: () => import("../designs/02-musee/index"),
  },
  {
    id: "instrument",
    numero: 3,
    nom: "Coordinatographe",
    genre: "Instrument de mesure",
    phrase: "Une table à tracer aux règles gravées : on règle des coordonnées, on ne clique pas sur une carte.",
    concept:
      "Le coordinatographe, instrument réel de la cartographie de précision : une table, deux règles graduées perpendiculaires, un chariot. Les graduations sont gravées en deux couleurs, comme les distances en pieds et en mètres sur le barillet d’un objectif — ici une couleur par système de référence. Toutes les échelles sont justes : aucune graduation n’est décorative.",
    experience:
      "Manipuler directement. Les nombres sont la conséquence d’une position et inversement : on fait glisser un chariot et la coordonnée change, on tire le niveau d’eau et la valeur suit. L’étudiant voit deux règles décalées de 41 m et de 220 m — le changement de référentiel devient un décalage physique entre deux graduations.",
    force: "Les deux règles superposées, blanche et jaune, dont le déphasage EST la transformation NAD27 → NAD83.",
    limites:
      "Demande une courte prise en main : sans démonstration, on ne devine pas qu’un chariot se tire. Le fond noir, justifié par l’objet, reste moins confortable en salle très éclairée. L’analogie mécanique ne dit rien du pourquoi (ellipsoïdes).",
    difference: "La seule direction où la coordonnée est un réglage mécanique continu, et où l’on lit des verniers plutôt que des champs de formulaire.",
    matrice: {
      typographie: "B612 et B612 Mono — dessinés pour les écrans de cockpit ; petites capitales gravées",
      couleur: "Noir mat, gravure blanche et jaune (un système par couleur), index rouge",
      navigation: "Bague à trois crans avec index",
      interaction: "Manipulation directe d’échelles : chariots, verniers, sonde",
      carte: "Plaque gravée monochrome sous des règles graduées",
      signature: "Les règles à double graduation et leurs chariots",
    },
    charger: () => import("../designs/03-instrument/index"),
  },
  {
    id: "essai",
    numero: 4,
    nom: "La marée monte",
    genre: "Essai visuel défilant",
    phrase: "Un récit que l’on fait défiler : le nombre devient un niveau d’eau, et l’eau monte dans la page.",
    concept:
      "Un seul tableau, continu, que le défilement transforme : 4,38 est d’abord un nombre immense, puis la hauteur de l’eau contre un quai, puis un point sur le fleuve, puis une mesure parmi cinq. La page elle-même se remplit jusqu’à la ligne d’eau. Les deux systèmes de référence empruntent le rouge et le vert du balisage maritime.",
    experience:
      "Être porté par un récit à la deuxième personne, puis reprendre la main à la fin de chaque chapitre. Le zoom continu fait vivre la question d’échelle : à l’échelle de la région les deux bouées se confondent, à l’échelle du quai elles sont à 224 m l’une de l’autre.",
    force: "La ligne d’eau : la valeur est littéralement le niveau de remplissage de l’écran, et le zoom est continu du chiffre jusqu’à la région.",
    limites:
      "Linéaire : difficile d’y revenir chercher une notion précise, et l’enseignant doit suivre le rythme du défilement. Le récit vieillit vite à la deuxième lecture. C’est la direction la moins facile à étendre à d’autres modules sans réécrire un scénario complet.",
    difference: "La seule direction pilotée par le défilement, sans page ni panneau, où le texte et l’image partagent le même espace.",
    matrice: {
      typographie: "Literata, du corps de lecture au nombre géant",
      couleur: "Tons de l’estuaire (brume, vase, eau grise) ; rouge et vert du balisage pour les deux systèmes",
      navigation: "Défilement ; une courbe de marée sert de repère de progression",
      interaction: "Suivre un récit, puis intervenir : glisser une bouée, activer des mots",
      carte: "Scène atmosphérique à caméra continue",
      signature: "La ligne d’eau qui monte dans la page",
    },
    charger: () => import("../designs/04-essai/index"),
  },
  {
    id: "carnet",
    numero: 5,
    nom: "Carnet de terrain",
    genre: "Carnet d’arpentage",
    phrase: "Page de gauche, le tableau des mesures ; page de droite, le croquis. On remplit, puis on superpose des calques.",
    concept:
      "Le carnet de notes de l’arpenteur, avec sa double page réglementaire : colonnes de mesures à gauche, quadrillage pour le croquis à droite. La valeur prend son sens au moment où l’on écrit l’en-tête de sa colonne. Les couches sont des feuilles de papier calque fixées au ruban, à caler sur des croix de repérage — l’origine historique de la superposition cartographique.",
    experience:
      "Noter et relever soi-même. L’étudiant remplit les cases dans l’ordre du terrain ; il ne peut placer le point sur le croquis qu’une fois les colonnes renseignées. Deux lignes portant les mêmes chiffres mais deux systèmes produisent deux croix sur le croquis, cotées à la main.",
    force: "Les calques à repères de calage : ils montrent pourquoi des couches ne se superposent que dans un même système de référence.",
    limites:
      "Le skeuomorphisme est un risque assumé : il peut distraire ou paraître nostalgique. L’écriture manuscrite se lit moins bien de loin et ne supporte pas les longs textes. Le format de double page s’adapte mal aux écrans étroits.",
    difference: "La seule direction où l’étudiant écrit la donnée, et où le tableau — pas la carte — est le point de départ.",
    matrice: {
      typographie: "Kalam pour l’écriture au crayon, Courier Prime pour ce qui est imprimé ou tamponné",
      couleur: "Papier vert « repos des yeux », mine de plomb, crayons bleu et rouge",
      navigation: "Onglets et pages datées",
      interaction: "Remplir, corriger, poser et soulever des calques",
      carte: "Croquis à main levée et calques superposés",
      signature: "La double page : tableau de mesures et croquis",
    },
    charger: () => import("../designs/05-carnet/index"),
  },
  {
    id: "anatomie",
    numero: 6,
    nom: "Anatomie d’un SIG",
    genre: "SIG déconstruit",
    phrase: "La même entité vue trois fois — texte, table, carte — reliées par un fil.",
    concept:
      "Un écorché de logiciel de SIG : ce que les interfaces cachent d’ordinaire (structure de l’enregistrement, définition du système de référence, ordre d’affichage, sommets, cellules) est ici la matière même de l’écran. La couleur ne décore pas : elle code la nature de l’information (descriptive, temporelle, géométrique, système de référence) partout où elle apparaît.",
    experience:
      "Inspecter et modifier la structure. La valeur devient une entité GeoJSON, clé après clé ; changer le système de référence déclaré déplace le point sans toucher aux chiffres, reprojeter change les chiffres sans déplacer le point — la confusion la plus fréquente chez les débutants en SIG.",
    force: "« Assigner » contre « reprojeter », montré sur la même paire de coordonnées, avec les paramètres réels des deux systèmes.",
    limites:
      "La plus exigeante : texte dense, vocabulaire technique, peu de respiration. Peut intimider à la première séance. Projetée, la police à chasse fixe impose de limiter la quantité de texte visible.",
    difference: "La seule direction qui montre la donnée telle que la machine la stocke, et qui relie explicitement texte, table et géométrie.",
    matrice: {
      typographie: "IBM Plex Mono partout ; IBM Plex Sans pour les rares phrases",
      couleur: "Blanc ; quatre couleurs sémantiques, une par composante de la donnée",
      navigation: "Onglets de fichiers : .geojson, .prj, .qgz",
      interaction: "Inspecter, modifier la structure, survoler pour relier",
      carte: "Schéma à sommets et cellules apparents, lié à la table d’attributs",
      signature: "Le fil qui relie une ligne de texte, une ligne de table et une entité",
    },
    charger: () => import("../designs/06-anatomie/index"),
  },
  {
    id: "registre",
    numero: 7,
    nom: "Hors registre",
    genre: "Publication typographique",
    phrase: "Une carte faite uniquement de caractères, et deux encres qui ne tombent pas au même endroit.",
    concept:
      "Tout est texte. Le fleuve est son propre nom répété le long de sa rive, les routes sont leurs numéros, le relief est une matrice de nombres — ce qu’un raster est réellement. Le changement de système de référence devient un défaut de repérage d’imprimerie : deux encres surimprimées, décalées de 224 m à l’échelle.",
    experience:
      "Lire, c’est se déplacer. La position d’un mot sur la page est sa position sur le territoire ; son corps et sa graisse portent une valeur. L’étudiant cale lui-même les deux encres et découvre que le décalage à corriger est exactement l’écart entre les deux systèmes.",
    force: "Le relief composé comme une matrice de chiffres dont la graisse suit l’altitude : le mode matriciel rendu lisible au premier regard.",
    limites:
      "La plus expérimentale et la moins conventionnelle : elle surprend, elle peut aussi désorienter. Une carte sans traits atteint vite ses limites de lisibilité. Peu adaptée à des contenus qui exigent de la précision géométrique.",
    difference: "La seule direction sans aucun tracé ni pictogramme : la géographie n’y existe que par la composition typographique.",
    matrice: {
      typographie: "Archivo variable : chasse et graisse pilotées par les données",
      couleur: "Noir et blanc, deux encres en surimpression (bleu et rouge)",
      navigation: "Déplacement sur une grande feuille d’imposition, repérée en coordonnées",
      interaction: "Caler, décaler, déplacer la lecture",
      carte: "Carte composée uniquement de caractères",
      signature: "La surimpression hors registre",
    },
    charger: () => import("../designs/07-registre/index"),
  },
  {
    id: "geometral",
    numero: 8,
    nom: "Plan · Coupe · Axonométrie",
    genre: "Dessin géométral",
    phrase: "La donnée dessinée comme un bâtiment : en plan, en coupe et en axonométrie, reliés par des lignes de rappel.",
    concept:
      "Direction originale. Les trois vues du dessin d’architecture et de paysage, appliquées à une donnée. Un niveau d’eau est d’abord une affaire de coupe : il a un zéro vertical autant qu’une position horizontale. Le changement de référentiel se comprend en coupe à travers la Terre : deux ellipsoïdes, deux centres, un même angle. Les couches se lisent en axonométrie éclatée, traversées par un fil à plomb.",
    experience:
      "Couper et projeter. L’étudiant déplace un plan de coupe ou un fil à plomb ; chaque vue est la projection de la même réalité, et les lignes de rappel le prouvent. C’est la seule direction qui explique le pourquoi géométrique de l’écart, et la seule qui fait exister la troisième dimension.",
    force: "La coupe du quai en poché noir avec la cote de 4,38 m, et la coupe terrestre aux deux ellipsoïdes à exagération réglable.",
    limites:
      "Suppose une familiarité avec les conventions du dessin technique (trait de coupe, lignes de rappel). L’exagération nécessaire des ellipsoïdes doit être clairement annoncée pour ne pas induire d’idée fausse. Trois vues simultanées demandent un grand écran.",
    difference: "La seule direction qui sort du plan : elle introduit la verticale, le référentiel altimétrique et la géométrie des ellipsoïdes.",
    matrice: {
      typographie: "Jost en capitales espacées, à la manière des cartouches de plans",
      couleur: "Papier gris teinté ; encre noire, gouache blanche, bleu d’eau, rouge du trait de coupe",
      navigation: "Trièdre : choisir la vue (coupe, plan, axonométrie)",
      interaction: "Couper et projeter : trait de coupe, fil à plomb, exagération",
      carte: "Plan, coupe et axonométrie éclatée liés par projection",
      signature: "Les lignes de rappel entre le plan et la coupe",
    },
    charger: () => import("../designs/08-geometral/index"),
  },
];

export const ficheDe = (id: string) => FICHES.find((f) => f.id === id);
