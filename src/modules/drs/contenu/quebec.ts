/**
 * Page « Québec et Canada » : les références spatiales officielles (coordonnées, numéro de lot,
 * adresse, nom de lieu) et les règles qui encadrent leur usage dans un SIG. Les citations sont
 * reproduites mot pour mot à partir des textes consolidés (LégisQuébec, Lois et règlements du
 * Canada) et des fiches officielles de Données Québec et du Portail du gouvernement ouvert,
 * consultés le 28 novembre 2026. Les énoncés sur le Système canadien de référence spatiale ne sont
 * pas des citations (pages de Ressources naturelles Canada non consultables au moment de la
 * rédaction) ; les codes EPSG ont été vérifiés dans la base PROJ. Ne pas reformuler les citations.
 */
import type { PageModule } from "../../../plateforme/types";
import { officielle as o } from "./definitions-officielles.ts";
import { typoProfonde } from "./ch02";

const LQ = "https://www.legisquebec.gouv.qc.ca/fr/document";
const OUVERT = "https://ouvert.canada.ca/data/fr/dataset";

export const PAGE_QUEBEC: PageModule = typoProfonde<PageModule>({
  id: "quebec",
  titre: "Québec et Canada : les références officielles et leurs règles",
  titreCourt: "Québec et Canada",
  intro:
    "Une donnée se situe de deux façons : par des **coordonnées** dans un système de référence, ou par un **identifiant** (numéro de lot, adresse, nom de lieu) qui renvoie à un registre. Au Québec et au Canada, chacune s’appuie sur une référence officielle tenue par une autorité, et quelques règles encadrent son usage. Les extraits sont cités mot pour mot ; avant toute décision, vérifiez la version en vigueur sur LégisQuébec ou Lois et règlements du Canada.",
  blocs: [
    {
      type: "tableau",
      entetes: ["Pour situer une donnée", "Référence officielle", "Règle à connaître"],
      lignes: [
        ["Coordonnées", "Canada : NAD83 (SCRS) et CGVD2013 (Ressources naturelles Canada). Québec : réseau géodésique et stations GNSS du MRNF.", "Noter le référentiel, la projection, le fuseau et l’exactitude."],
        ["Numéro de lot", "Cadastre du Québec. Terres du Canada (ex. Wendake) : cadastre fédéral.", "Seule désignation d’un immeuble (C.c.Q., art. 3032). Limite légale : arpenteur-géomètre."],
        ["Adresse", "Référentiel québécois des adresses, Adresses Québec (MRNF).", "Rattachée à une personne, c’est un renseignement personnel (lois fédérale et québécoise)."],
        ["Nom de lieu", "Québec : Commission de toponymie. Canada : Base de données toponymiques du Canada.", "Nom officiel obligatoire dans les documents de l’Administration (Charte, art. 128)."],
      ],
      empile: true,
      legende: "Les quatre références spatiales du technologue, du plus direct (coordonnées) au plus indirect (nom de lieu).",
    },

    // ── 1. Coordonnées
    { type: "intertitre", texte: "1. Les coordonnées : du système canadien au réseau québécois" },
    {
      type: "texte",
      texte:
        "Au Canada, Ressources naturelles Canada (Levés géodésiques du Canada) tient le **Système canadien de référence spatiale** (SCRS) [ref:rncan-scrs]. Son [[referentiel-geodesique|référentiel géodésique]], **NAD83 (SCRS)**, porte les latitudes, longitudes et hauteurs. Les **altitudes** se rapportent au **CGVD2013**, le Système canadien de référence altimétrique de 2013, qui a remplacé le CGVD28 [ref:rncan-cgvd2013] : un récepteur GNSS mesure une hauteur au-dessus de l’ellipsoïde, et l’altitude s’en déduit avec un modèle de géoïde.",
    },
    {
      type: "texte",
      texte:
        "Au Québec, le MRNF densifie ce cadre : son réseau géodésique et ses stations GNSS permanentes donnent des positions en NAD83 (SCRS), à l’**époque 1997,0**, la date de référence des coordonnées, puisque le continent se déplace lentement. Les coordonnées planes s’expriment en projection **MTM**, par fuseaux de 3° de longitude. L’établissement du canevas des points géodésiques relève de l’arpenteur-géomètre (Loi sur les arpenteurs-géomètres, art. 34 b, section 2).",
    },
    {
      type: "citation",
      texte: "Le réseau géodésique est constitué d’environ 112 000 repères regroupés sous six thèmes",
      source: "MRNF, Points géodésiques, Données Québec (fiche du 12 novembre 2026)",
      url: "https://www.donneesquebec.ca/recherche/dataset/points-geodesiques",
    },
    {
      type: "citation",
      texte:
        "Les utilisateurs de données géoréférencées peuvent ainsi, avec un seul récepteur GNSS multifréquences muni d’un modem par téléphone cellulaire, relever ou implanter tout détail physique avec une précision de quelques centimètres dans le système de référence NAD 83 (SCRS) (époque 1997,0).",
      source: "MRNF, Données GNSS, Données Québec (fiche du 12 novembre 2026)",
      url: "https://www.donneesquebec.ca/recherche/dataset/donnees-gnss",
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
      type: "tableau",
      entetes: ["Usage dans le SIG", "Système de coordonnées de référence", "EPSG"],
      lignes: [
        ["Échanger des positions (latitude, longitude)", "NAD83 (SCRS), coordonnées géographiques", "4617"],
        ["Plan municipal : Québec / Montréal", "NAD83 (SCRS) / MTM fuseau 7 / fuseau 8", "2949 / 2950"],
        ["Imagerie de la région de Québec", "NAD83 (SCRS) / UTM fuseau 19N", "2960"],
        ["Carte de tout le Québec", "NAD83 / Québec Lambert", "32198"],
        ["Carte du Canada", "NAD83 / Statistique Canada Lambert", "3347"],
        ["Altitudes", "CGVD2013 (CGG2013), altitudes", "6647"],
        ["Données anciennes, à convertir", "NAD27, coordonnées géographiques", "4267"],
      ],
      empile: true,
      legende: "Le système à déclarer selon l’usage. Codes du registre EPSG [ref:epsg] ; une donnée en NAD27 peut être décalée de plus de 200 m (diapo « Mêmes chiffres, autre lieu »).",
    },
    { type: "officielle", definition: o("referentiel-geodesique") },
    { type: "officielle", definition: o("referentiel-vertical") },
    { type: "officielle", definition: o("src") },
    {
      type: "texte",
      texte: "Ressources naturelles Canada prépare la modernisation du SCRS : un nouveau référentiel remplacera NAD83 (SCRS) [ref:rncan-modernisation]. Raison de plus pour noter le référentiel de chaque jeu de données.",
    },
    {
      type: "retenir",
      texte:
        "Avec des coordonnées, toujours noter : le **référentiel** et son époque (NAD83 (SCRS), 1997,0), la **projection** et le **fuseau** (MTM 7), le **référentiel vertical** des altitudes (CGVD2013) et l’**exactitude** du relevé.",
    },

    // ── 2. Numéro de lot
    { type: "intertitre", texte: "2. Le numéro de lot : le cadastre" },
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
      titre: "Les deux façons de situer, dans la loi",
      texte:
        "La désignation d’un immeuble, faite par référence à l’arpentage primitif ou au moyen de coordonnées géographiques ou de coordonnées planes rectangulaires, est néanmoins admise en territoire non cadastré pourvu que cette désignation, qui doit aussi faire état de l’absence de fiche, permette de bien identifier l’immeuble et le situer en position relative.",
      source: "Code civil du Québec, RLRQ, c. CCQ-1991, art. 3036, al. 2 (extrait)",
      url: `${LQ}/lc/CCQ-1991`,
    },
    {
      type: "texte",
      texte:
        "Sur les **Terres du Canada**, comme la réserve de Wendake, voisine de Québec, Ressources naturelles Canada diffuse un canevas cadastral compilé à partir des archives d’arpentage fédérales. Avant d’utiliser un numéro de lot, vérifiez de quel registre il relève.",
    },
    {
      type: "citation",
      titre: "Information cadastrale pour la réserve indienne du Village des Hurons Wendake No 7",
      texte:
        "Ces données fournissent le cadastre intégré pour la Terre du Canada spécifiée. Le canevas cadastral contient les parcelles, les routes, servitudes, zone administratives, lignes cadastrales, annotations et les points. Les lignes cadastrales forment les limites des parcelles. […] Les annotations comprennent les numéros de lot, les numéros de bloc, les numéros de township, etc. Le canevas cadastral est compilé à partir des archives d'arpentage des Terres du Canada (CLSR), des plans d'enregistrement (PE) et des croquis de localisation (CL) archivés dans les Archives d'arpentage des Terres du Canada.",
      source: "Ressources naturelles Canada, Portail du gouvernement ouvert (fiche de l’ensemble de données)",
      url: `${OUVERT}/4cef3f2d-df20-4b9b-8cdb-2e498063142e`,
    },
    {
      type: "texte",
      texte:
        "Une limite de lot affichée dans un SIG est une **représentation**. Le bornage, le piquetage, le certificat de localisation, les opérations cadastrales et le canevas géodésique sont réservés à l’arpenteur-géomètre ; le technologue y contribue au sein d’une équipe d’arpentage.",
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
      texte: "Le numéro de lot situe un immeuble sans coordonnées. Pour établir une limite de propriété sur le terrain, il faut un **arpenteur-géomètre**.",
    },

    // ── 3. Adresse
    { type: "intertitre", texte: "3. L’adresse : du texte aux coordonnées" },
    {
      type: "texte",
      texte:
        "Une adresse est une référence spatiale indirecte. Le [[geocodage|géocodage]] la convertit en coordonnées en la comparant à une base d’adresses localisées ; au Québec, ces bases sont tenues par le MRNF.",
    },
    { type: "officielle", definition: o("adresse") },
    { type: "officielle", definition: o("geocodage") },
    {
      type: "citation",
      texte: "Le Référentiel québécois des adresses (RQA) regroupe l’ensemble des adresses municipales du territoire québécois ainsi que plusieurs attributs qui y sont associés […]",
      source: "MRNF, Référentiel québécois des adresses, Données Québec (fiche du 23 novembre 2026)",
      url: "https://www.donneesquebec.ca/recherche/dataset/referentiel-quebecois-des-adresses",
    },
    {
      type: "citation",
      texte:
        "Adresses Québec est une géobase routière qui couvre tout le Québec. Elle offre un réseau routier complet comprenant les odonymes officiels, les adresses par tranches et par points, l'information permettant la gestion de parcours, les codes postaux (MO) et un contexte cartographique.",
      source: "MRNF, Adresses Québec, Données Québec (fiche du 23 novembre 2026 ; la gamme est en transition jusqu’à la fin de 2026)",
      url: "https://www.donneesquebec.ca/recherche/dataset/adresses-quebec",
    },
    {
      type: "texte",
      texte:
        "Rattachée à une personne, l’adresse devient un **renseignement personnel**. La loi fédérale, qui vise les institutions fédérales, le dit en toutes lettres ; au Québec, la loi sur le secteur privé encadre la localisation des personnes. (Les organismes publics québécois relèvent de la Loi sur l’accès aux documents des organismes publics et sur la protection des renseignements personnels, RLRQ, c. A-2.1.)",
    },
    {
      type: "citation",
      titre: "Canada : définition de « renseignements personnels »",
      texte:
        "Les renseignements, quels que soient leur forme et leur support, concernant un individu identifiable, notamment : […] d) son adresse, ses empreintes digitales ou son groupe sanguin;",
      source: "Loi sur la protection des renseignements personnels, L.R.C. (1985), ch. P-21, art. 3 (extrait)",
      url: "https://laws-lois.justice.gc.ca/fra/lois/P-21/",
    },
    {
      type: "citation",
      titre: "Québec",
      texte:
        "8.1. En plus des informations devant être fournies suivant l’article 8, la personne qui recueille des renseignements personnels auprès de la personne concernée en ayant recours à une technologie comprenant des fonctions permettant de l’identifier, de la localiser ou d’effectuer un profilage de celle-ci doit, au préalable, l’informer: 1° du recours à une telle technologie; 2° des moyens offerts pour activer les fonctions permettant d’identifier, de localiser ou d’effectuer un profilage.",
      source: "Loi sur la protection des renseignements personnels dans le secteur privé, RLRQ, c. P-39.1, art. 8.1, al. 1",
      url: `${LQ}/lc/P-39.1`,
    },
    {
      type: "retenir",
      texte: "C’est la **référence spatiale** qui rend la donnée sensible : une adresse ou une position peut désigner une personne.",
    },

    // ── 4. Nom de lieu
    { type: "intertitre", texte: "4. Le nom de lieu : les répertoires officiels" },
    {
      type: "texte",
      texte:
        "Un nom de lieu est aussi un [[identifiant-geographique|identifiant géographique]]. Un **répertoire géographique** relie chaque nom officiel à sa position : c’est lui qui permet de passer du nom aux coordonnées.",
    },
    { type: "officielle", definition: o("repertoire-geographique") },
    {
      type: "citation",
      titre: "Québec",
      texte: "Noms de lieux officiels du Québec, sauf les odonymes (noms de voies de communication).",
      source: "Commission de toponymie, Toponymes officiels, Données Québec (fiche de l’ensemble de données)",
      url: "https://www.donneesquebec.ca/recherche/dataset/toponymes-officiels",
    },
    {
      type: "citation",
      texte:
        "128. Dès la publication à la Gazette officielle du Québec des noms choisis ou approuvés par la Commission, leur emploi devient obligatoire dans les textes et documents de l’Administration et des organismes parapublics, dans la signalisation routière, dans l’affichage public ainsi que dans les ouvrages d’enseignement, de formation ou de recherche publiés au Québec et approuvés par le ministre de l’Éducation, du Loisir et du Sport.",
      source: "Charte de la langue française, RLRQ, c. C-11, art. 128",
      url: `${LQ}/lc/C-11`,
    },
    {
      type: "citation",
      titre: "Canada",
      texte:
        "La Base de données toponymiques du Canada (BDTC) est la base de données nationale officielle des noms géographiques du Canada. L’objectif de la BDTC consiste à conserver les toponymes et leurs attributs qui ont été approuvés par la Commission de toponymie du Canada (CTC), l’organisme de coordination national chargé des normes et des politiques liées aux noms de lieux. […] Le présent ensemble de données est extrait chaque semaine de la BDTC et comprend les toponymes officialisés actuels du Canada (ou les toponymes historiques approuvés dans le passé pour le Canada), le type d’entité, les coordonnées de l’entité, la date d’approbation, la source, ainsi que d’autres attributs.",
      source: "Ressources naturelles Canada, Toponymes canadiens, Portail du gouvernement ouvert (fiche de l’ensemble de données)",
      url: `${OUVERT}/e27c6eba-3c5d-4051-9db2-082dc6411c2c`,
    },
    {
      type: "retenir",
      texte: "Écrivez le nom **tel qu’il est officialisé** : c’est la clé qui le relie à ses coordonnées dans le répertoire.",
    },

    // ── 5. Appliquer
    { type: "intertitre", texte: "5. Appliquer : la rive, une zone tampon réglementaire" },
    {
      type: "texte",
      texte:
        "Près d’un lac ou d’un cours d’eau, la réglementation québécoise fixe une distance à partir d’une ligne de référence, la limite du littoral. Dans un SIG, la rive est une [[zone-tampon|zone tampon]] tracée depuis cette ligne ; son intersection avec un bâtiment est l’information recherchée (diapo « Le garage empiète-t-il sur la rive ? »).",
    },
    { type: "officielle", definition: o("rive") },
    { type: "officielle", definition: o("littoral") },
    { type: "officielle", definition: o("tampon") },
    {
      type: "citation",
      texte:
        "Lorsqu’une municipalité adopte un règlement qui délimite la rive à une largeur qui dépasse celles prévues aux paragraphes 1 et 2 de la définition de «rive», cette municipalité peut appliquer cette largeur.",
      source: "Règlement sur les activités dans des milieux humides, hydriques et sensibles, RLRQ, c. Q-2, r. 0.1, art. 4, dernier alinéa",
      url: `${LQ}/rc/Q-2,%20r.%200.1`,
    },
    {
      type: "retenir",
      texte: "La largeur de la rive dépend de la **pente** (10 m ou 15 m) ; vérifiez aussi le **règlement municipal**, qui peut l’élargir. Le résultat ne vaut que ce que vaut la position de la limite du littoral.",
    },

    // ── 6. Combiner des sources
    { type: "intertitre", texte: "6. Combiner des sources : licence et métadonnées" },
    {
      type: "texte",
      texte:
        "Superposer des couches québécoises et fédérales exige de connaître, pour chacune, sa source, sa date, son système de référence et sa licence : ce sont ses [[metadonnees|métadonnées]]. Les deux licences ouvertes permettent la réutilisation, même commerciale, à condition de citer la source.",
    },
    { type: "officielle", definition: o("metadonnees") },
    {
      type: "citation",
      titre: "Québec",
      texte:
        "Afin de favoriser la collaboration, l’échange et le partage ainsi que l’utilisation par tous des données ouvertes, le gouvernement du Québec ainsi que plusieurs municipalités ont adopté une licence commune de données ouvertes, soit la licence Creative Commons 4.0 (CC) qui se décline en six variantes.",
      source: "Données Québec, Licence Creative Commons 4.0",
      url: "https://www.donneesquebec.ca/licence/",
    },
    {
      type: "citation",
      titre: "Canada",
      texte:
        "Vous êtes tenu, lorsque vous exercez l'une ou l'autre des activités susmentionnées : de reconnaître la source de l'Information en ajoutant tout énoncé d'attribution précisé par le ou les fournisseurs d'information et, lorsque possible, de fournir un lien vers cette licence. Si le Fournisseur d'information ne vous fournit pas un énoncé d'attribution précis, ou si vous utilisez de l'Information provenant de plusieurs fournisseurs d'information et que la présence de multiples énoncés ne se prête pas à votre produit ou à votre application, vous devez utiliser l'énoncé d'attribution suivant : Contient de l'information visée par la Licence du gouvernement ouvert – Canada.",
      source: "Gouvernement du Canada, Licence du gouvernement ouvert – Canada",
      url: "https://ouvert.canada.ca/fr/licence-du-gouvernement-ouvert-canada",
    },
    {
      type: "texte",
      texte:
        "Le RQA, Adresses Québec, les points géodésiques, les données GNSS et les toponymes officiels sont sous CC BY 4.0 ; la BDTC et le cadastre des Terres du Canada, sous la Licence du gouvernement ouvert – Canada.",
    },
    {
      type: "note",
      texte: "Extraits reproduits à des fins pédagogiques. Seule la version en vigueur des lois et règlements fait foi.",
    },
  ],
});
