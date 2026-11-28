/**
 * Page « Au Québec » : les règles qui encadrent le travail d’un technologue en géomatique avec des
 * données à référence spatiale. Tous les extraits sont cités mot pour mot à partir des textes
 * consolidés (LégisQuébec, Lois et règlements du Canada) et des fiches officielles du MRNF sur
 * Données Québec, consultés le 28 novembre 2026. Ne pas reformuler les citations.
 */
import type { PageModule } from "../../../plateforme/types";
import { officielle as o } from "./definitions-officielles.ts";

const LQ = "https://www.legisquebec.gouv.qc.ca/fr/document";

export const PAGE_QUEBEC: PageModule = {
  id: "quebec",
  titre: "Au Québec : ce que la loi encadre",
  titreCourt: "Cadre québécois",
  intro:
    "Qui peut délimiter une propriété, comment on désigne un immeuble, sur quoi s’appuient les relevés, ce que dit la loi sur les rives, les noms de lieux, la localisation des personnes, les drones et les données ouvertes. Les extraits sont cités mot pour mot ; avant toute décision, vérifiez la version en vigueur sur LégisQuébec ou Lois et règlements du Canada.",
  blocs: [
    // ── 1
    { type: "intertitre", texte: "1. Délimiter une propriété : un acte réservé à l’arpenteur-géomètre" },
    {
      type: "texte",
      texte:
        "Un technologue en géomatique relève, traite, analyse et cartographie des données. Mais le bornage, le piquetage des lots, les certificats de localisation et les opérations cadastrales relèvent de l’arpenteur-géomètre. Dans une équipe d’arpentage, le technologue y contribue ; l’arpenteur-géomètre ne signe que ce qu’il a fait lui-même ou fait exécuter sous sa surveillance immédiate.",
    },
    {
      type: "citation",
      titre: "Exercice de la profession d’arpenteur-géomètre",
      texte:
        "34. L’arpenteur-géomètre est un officier public. Constituent l’exercice de la profession d’arpenteur-géomètre: a) tous arpentages de terrains, mesurages aux fins de borner, bornages, levés de plans, toutes confections de plans, de procès-verbaux, de rapports, de descriptions techniques de territoires, de certificats de localisation et de tous documents ainsi que toutes opérations faites par méthode directe, photogrammétrique, électronique ou autre se rapportant de quelque manière que ce soit au bornage, lotissement, établissement d’assiette de servitude, piquetage de lots, et relevés des lacs, rivières, fleuves et autres eaux du Québec, aux calculs de superficies des propriétés publiques et privées, à toutes les opérations cadastrales ou aux compilations de lots ou de parties de lots, ainsi qu’à la représentation cartographique de territoire aux fins susdites; b) l’établissement et la tenue à jour du canevas des points géodésiques de tout ordre de précision et l’établissement des contrôles photogrammétriques aux fins des travaux énumérés au paragraphe a.",
      source: "Loi sur les arpenteurs-géomètres, RLRQ, c. A-23, art. 34",
      url: `${LQ}/lc/A-23`,
    },
    {
      type: "citation",
      texte: "35. Aucune des opérations définies à l’article 34 n’est valide, à moins qu’elle n’ait été entreprise par un arpenteur-géomètre et exécutée conformément à la loi et aux règlements de l’Ordre.",
      source: "Loi sur les arpenteurs-géomètres, RLRQ, c. A-23, art. 35",
      url: `${LQ}/lc/A-23`,
    },
    {
      type: "retenir",
      texte:
        "Une limite de lot affichée dans un SIG est une **représentation**. Pour établir une limite de propriété sur le terrain, il faut un arpenteur-géomètre.",
    },

    // ── 2
    { type: "intertitre", texte: "2. Désigner un immeuble : le numéro de lot" },
    {
      type: "texte",
      texte:
        "Au Québec, chaque immeuble est identifié par un numéro de lot au cadastre du Québec. C’est un [[identifiant-geographique|identifiant géographique]] : il ne contient pas de coordonnées, mais il renvoie à une parcelle délimitée sur le plan cadastral.",
    },
    { type: "officielle", definition: o("immatriculation") },
    {
      type: "citation",
      texte: "3032. Dès le jour de l’entrée en vigueur du plan cadastral, le numéro donné à un lot est sa seule désignation et suffit dans tout document qui y fait référence.",
      source: "Code civil du Québec, RLRQ, c. CCQ-1991, art. 3032",
      url: `${LQ}/lc/CCQ-1991`,
    },
    {
      type: "citation",
      titre: "Et les coordonnées ? En territoire non cadastré",
      texte:
        "La désignation d’un immeuble, faite par référence à l’arpentage primitif ou au moyen de coordonnées géographiques ou de coordonnées planes rectangulaires, est néanmoins admise en territoire non cadastré pourvu que cette désignation, qui doit aussi faire état de l’absence de fiche, permette de bien identifier l’immeuble et le situer en position relative.",
      source: "Code civil du Québec, RLRQ, c. CCQ-1991, art. 3036, al. 2 (extrait)",
      url: `${LQ}/lc/CCQ-1991`,
    },
    { type: "officielle", definition: o("identifiant-geographique") },

    // ── 3
    { type: "intertitre", texte: "3. Se positionner : réseau géodésique, NAD83 (SCRS), GNSS" },
    {
      type: "texte",
      texte:
        "Les relevés s’appuient sur le réseau géodésique du ministère des Ressources naturelles et des Forêts (MRNF) et sur ses stations GNSS permanentes, qui donnent des positions dans NAD83 (SCRS). Les coordonnées planes s’expriment couramment en projection MTM, en fuseaux de 3° de longitude : la ville de Québec est dans le fuseau 7 (NAD83 (SCRS) / MTM fuseau 7, EPSG 2949).",
    },
    {
      type: "citation",
      texte: "Le réseau géodésique est constitué d’environ 112 000 repères regroupés sous six thèmes",
      source: "MRNF, Points géodésiques, Données Québec (fiche du 12 novembre 2026)",
      url: "https://www.donneesquebec.ca/recherche/dataset/points-geodesiques",
    },
    {
      type: "citation",
      titre: "Exactitude d’une position GNSS",
      texte:
        "Les spécifications théoriques du GNSS estiment l’exactitude de la position obtenue à partir d’un récepteur à environ 15 mètres en planimétrie et 25 mètres en altimétrie. En jumelant les données avec celles d’un autre récepteur placé sur un point géodésique connu, l’exactitude de la position obtenue peut varier de quelques centimètres à quelques mètres, selon le type de récepteur utilisé.",
      source: "MRNF, Données GNSS, Données Québec (fiche du 12 novembre 2026)",
      url: "https://www.donneesquebec.ca/recherche/dataset/donnees-gnss",
    },
    {
      type: "citation",
      texte:
        "Les utilisateurs de données géoréférencées peuvent ainsi, avec un seul récepteur GNSS multifréquences muni d’un modem par téléphone cellulaire, relever ou implanter tout détail physique avec une précision de quelques centimètres dans le système de référence NAD 83 (SCRS) (époque 1997,0).",
      source: "MRNF, Données GNSS, Données Québec (fiche du 12 novembre 2026)",
      url: "https://www.donneesquebec.ca/recherche/dataset/donnees-gnss",
    },
    { type: "officielle", definition: o("referentiel-geodesique") },
    { type: "officielle", definition: o("src") },
    {
      type: "retenir",
      texte: "Avec des coordonnées, toujours noter : le **référentiel** (NAD83 (SCRS)), la **projection** et le **fuseau** (MTM 7), et l’**exactitude** du relevé.",
    },

    // ── 4
    { type: "intertitre", texte: "4. Travailler près de l’eau : la rive et le littoral" },
    {
      type: "texte",
      texte:
        "Inventaires, demandes de permis, vérifications de conformité : près d’un lac ou d’un cours d’eau, le travail repose sur des définitions réglementaires. Dans un SIG, la rive se représente par une [[zone-tampon|zone tampon]] mesurée à partir de la limite du littoral.",
    },
    { type: "officielle", definition: o("rive") },
    { type: "officielle", definition: o("littoral") },
    {
      type: "citation",
      texte:
        "Lorsqu’une municipalité adopte un règlement qui délimite la rive à une largeur qui dépasse celles prévues aux paragraphes 1 et 2 de la définition de «rive», cette municipalité peut appliquer cette largeur.",
      source: "Règlement sur les activités dans des milieux humides, hydriques et sensibles, RLRQ, c. Q-2, r. 0.1, art. 4, dernier alinéa",
      url: `${LQ}/rc/Q-2,%20r.%200.1`,
    },
    { type: "retenir", texte: "La largeur de la rive dépend de la **pente** (10 m ou 15 m) ; vérifiez aussi le **règlement municipal**, qui peut l’élargir." },

    // ── 5
    { type: "intertitre", texte: "5. Nommer les lieux : les noms officiels" },
    {
      type: "texte",
      texte: "Sur une carte destinée à l’Administration, on emploie les noms de lieux officialisés par la Commission de toponymie, qui les diffuse.",
    },
    {
      type: "citation",
      texte:
        "128. Dès la publication à la Gazette officielle du Québec des noms choisis ou approuvés par la Commission, leur emploi devient obligatoire dans les textes et documents de l’Administration et des organismes parapublics, dans la signalisation routière, dans l’affichage public ainsi que dans les ouvrages d’enseignement, de formation ou de recherche publiés au Québec et approuvés par le ministre de l’Éducation, du Loisir et du Sport.",
      source: "Charte de la langue française, RLRQ, c. C-11, art. 128",
      url: `${LQ}/lc/C-11`,
    },

    // ── 6
    { type: "intertitre", texte: "6. Localiser des personnes : les renseignements personnels" },
    {
      type: "texte",
      texte:
        "Une position GNSS ou une adresse rattachée à une personne est un renseignement personnel. Une application de relevé ou de suivi qui permet de localiser ses utilisateurs doit les en informer au préalable. (Les organismes publics relèvent d’une autre loi : la Loi sur l’accès aux documents des organismes publics et sur la protection des renseignements personnels, RLRQ, c. A-2.1.)",
    },
    {
      type: "citation",
      texte:
        "8.1. En plus des informations devant être fournies suivant l’article 8, la personne qui recueille des renseignements personnels auprès de la personne concernée en ayant recours à une technologie comprenant des fonctions permettant de l’identifier, de la localiser ou d’effectuer un profilage de celle-ci doit, au préalable, l’informer: 1° du recours à une telle technologie; 2° des moyens offerts pour activer les fonctions permettant d’identifier, de localiser ou d’effectuer un profilage.",
      source: "Loi sur la protection des renseignements personnels dans le secteur privé, RLRQ, c. P-39.1, art. 8.1, al. 1",
      url: `${LQ}/lc/P-39.1`,
    },

    // ── 7
    { type: "intertitre", texte: "7. Faire voler un drone : le certificat de pilote" },
    {
      type: "texte",
      texte:
        "La photogrammétrie et le lidar par drone font partie du métier. Au Canada, c’est Transports Canada qui encadre le vol : âge minimal et certificat de pilote, de base ou pour opérations avancées (près des personnes, espace aérien contrôlé).",
    },
    { type: "officielle", definition: o("petit-aeronef-telepilote") },
    {
      type: "citation",
      texte:
        "901.54 (1) Sous réserve du paragraphe (2), il est interdit à toute personne d’utiliser un système d’aéronef télépiloté en vertu de la présente section, à moins qu’elle ne respecte les exigences suivantes : a) elle est âgée d’au moins quatorze ans; b) elle est titulaire de l’un des documents suivants : (i) un certificat de pilote — petit aéronef télépiloté (VLOS) — opérations de base délivré en vertu de l’article 901.55, (ii) un certificat de pilote — aéronef télépiloté — opérations avancées délivré en vertu de l’article 901.64, (iii) un certificat de pilote — aéronef télépiloté — opérations complexes de niveau 1 délivré en vertu de l’article 901.90.",
      source: "Règlement de l’aviation canadien, DORS/96-433, art. 901.54 (1)",
      url: "https://laws-lois.justice.gc.ca/fra/reglements/DORS-96-433/",
    },

    // ── 8
    { type: "intertitre", texte: "8. Réutiliser des données ouvertes : citer la source" },
    {
      type: "citation",
      texte:
        "Afin de favoriser la collaboration, l’échange et le partage ainsi que l’utilisation par tous des données ouvertes, le gouvernement du Québec ainsi que plusieurs municipalités ont adopté une licence commune de données ouvertes, soit la licence Creative Commons 4.0 (CC) qui se décline en six variantes.",
      source: "Données Québec, Licence Creative Commons 4.0",
      url: "https://www.donneesquebec.ca/licence/",
    },
    {
      type: "texte",
      texte:
        "La variante utilisée par défaut, CC BY 4.0, permet de réutiliser les données, même à des fins commerciales, à condition d’en citer la source. C’est la licence du Référentiel québécois des adresses, des points géodésiques et des données GNSS du MRNF.",
    },
    {
      type: "citation",
      texte: "Le Référentiel québécois des adresses (RQA) regroupe l’ensemble des adresses municipales du territoire québécois ainsi que plusieurs attributs qui y sont associés […]",
      source: "MRNF, Référentiel québécois des adresses, Données Québec (fiche du 23 novembre 2026)",
      url: "https://www.donneesquebec.ca/recherche/dataset/referentiel-quebecois-des-adresses",
    },
    {
      type: "note",
      texte: "Extraits reproduits à des fins pédagogiques. Seule la version en vigueur des lois et règlements fait foi.",
    },
  ],
};
