/** Chapitre 4 — Qu’est-ce qu’une donnée à référence spatiale ? */
import type { Chapitre, Terme } from "../../../plateforme/types";
import type { DonneesClassement, Cas } from "../figures/ch04/types";
import { ERABLE, TERRAIN, ARBRES, ORIGINE_MTM7, IDENTIFIANTS, BATIMENT_ECOLE, enMTM7, enGeographique } from "./site";
import { SCENE } from "./ch05";
import { nb, m, degres, couple } from "../../../plateforme/format";
import { distance, sommetsRect, aireRect, type Point } from "../../../geometrie/plan";

// ───────────────────────────────────────────── positions fictives propres au chapitre

/** Capteur de température de la cour (fictif). */
const CAPTEUR: Point = { x: 80, y: 62 };
/** Position du téléphone qui photographie l’érable A, à 20 m à l’est (fictive). */
const TELEPHONE: Point = { x: 70, y: 48 };
const A = ERABLE.position;

const geoCapteur = enGeographique(CAPTEUR);
const geoTel = enGeographique(TELEPHONE);
/** Degrés décimaux bruts, tels qu’un fichier les enregistre (point décimal). */
const brut = (v: number, n = 5) => v.toFixed(n);
/** Degrés, minutes, secondes bruts (balises EXIF). */
function dmsBrut(v: number): string {
  const a = Math.abs(v);
  const d = Math.floor(a);
  const mi = Math.floor((a - d) * 60);
  const s = (a - d - mi / 60) * 3600;
  return `${d}° ${mi}′ ${s.toFixed(2)}″`;
}
const ancrage = enMTM7({ x: TERRAIN.xmin, y: TERRAIN.ymax });
const aireLot = `${nb(aireRect(TERRAIN))} m²`;
const distEntree = m(distance(SCENE.entree, A), 0);
const distTel = m(distance(TELEPHONE, A), 0);
const [, rueNom] = IDENTIFIANTS.adresse.split(", ");
const numero = IDENTIFIANTS.adresse.split(",")[0];
const hauteurs = ARBRES.map((a, i) => `T-0${17 + i},${a.essence === "érable" ? ERABLE.nomCommun : a.essence},${a.hauteur}`);

// ───────────────────────────────────────────── les douze cas

const CAS: Cas[] = [
  {
    id: "temperature-seule",
    titre: "Une température, sans contexte géographique",
    court: "Température seule",
    specimen: { type: "texte", fichier: "releve.csv", lignes: ["temperature_c", "18.4"] },
    reponse: "aucune",
    retroactions: {
      directe: "Aucune coordonnée n’est enregistrée : la seule colonne est une mesure de température.",
      indirecte: "Aucun identifiant de lieu n’accompagne la valeur : ni station, ni adresse, ni nom de lieu.",
      depend: "Rien, dans la donnée, ne renvoie à une source externe : il n’y a ni identifiant ni coordonnées à interpréter. Il faudrait ajouter une localisation, pas en retrouver une.",
      aucune: "La valeur est une mesure, mais rien ne dit où elle a été prise.",
    },
    pourquoi: "La température varie dans l’espace, mais cela ne suffit pas : une donnée n’est pas à référence spatiale parce que son sujet est géographique. Il faut que sa localisation soit enregistrée ou retrouvable. Ici, la chaîne est rompue dès le départ.",
    chaine: {
      type: "rompue",
      designe: { texte: "Rien : ni coordonnées, ni identifiant de lieu", etat: "absent" },
      source: { texte: "—", etat: "absent" },
      lieu: { forme: "aucun" },
      legende: "",
    },
  },
  {
    id: "temperature-coordonnees",
    titre: "La même température, avec des coordonnées géographiques",
    court: "Température et coordonnées",
    specimen: {
      type: "texte",
      fichier: "capteurs_cour.csv",
      lignes: ["capteur,latitude,longitude,temperature_c", `T1,${brut(geoCapteur.lat)},${brut(geoCapteur.lon)},18.4`],
      metadonnees: [
        ["Système de référence", "NAD83 (SCRS), coordonnées géographiques — EPSG:4617"],
        ["Unité", "degré décimal"],
      ],
    },
    reponse: "directe",
    retroactions: {
      directe: "Les colonnes latitude et longitude sont des coordonnées, et les métadonnées précisent leur système, NAD83 (SCRS) : la position se lit directement.",
      indirecte: "Il n’y a pas d’identifiant à chercher dans une source externe : ce sont les nombres eux-mêmes qui désignent la position.",
      depend: "Ce serait le cas si le système de référence n’était pas indiqué. Ici, les métadonnées le donnent : rien ne manque.",
      aucune: "Les deux colonnes de coordonnées et leur système suffisent à placer la mesure.",
    },
    pourquoi: "C’est le **référencement direct** : des coordonnées, exprimées dans un [[src|système de référence de coordonnées]] connu, désignent une position. Le format n’a pas changé depuis le cas 1 : c’est toujours un fichier CSV, c’est-à-dire du texte en colonnes [ref:rfc-4180]. Ce sont les colonnes et leurs métadonnées qui font la différence.",
    chaine: {
      type: "directe",
      designe: { texte: `Latitude et longitude : ${degres(geoCapteur.lat, "lat")} ; ${degres(geoCapteur.lon, "lon")}`, etat: "present" },
      source: { texte: "NAD83 (SCRS), EPSG:4617, indiqué dans les métadonnées", etat: "present" },
      lieu: { forme: "point", position: CAPTEUR },
      legende: "Un point : la position du capteur T1.",
    },
  },
  {
    id: "adresse",
    titre: "Une adresse",
    court: "Adresse",
    specimen: { type: "texte", fichier: "etablissements.csv", lignes: ["id,nom,adresse", `${BATIMENT_ECOLE.id},${BATIMENT_ECOLE.nom},"${IDENTIFIANTS.adresse}"`] },
    reponse: "indirecte",
    nuances: ["depend"],
    retroactions: {
      directe: "Une adresse n’est pas une coordonnée : c’est un identifiant, qu’il faut chercher dans une base d’adresses.",
      indirecte: "Une base d’adresses de référence associe le numéro et la rue à un point : c’est le [[geocodage]].",
      depend: "Il faut en effet une base d’adresses, et l’adresse doit y figurer (celle-ci est fictive). Mais une adresse est faite pour désigner un lieu, et ces bases existent : c’est une référence géographique exploitable.",
      aucune: "Une adresse est l’exemple type d’un [[identifiant-geographique]] : elle désigne un lieu.",
    },
    pourquoi: `L’adresse est reliée à un lieu par le [[geocodage]] : une base de référence lui associe un point, souvent l’entrée ou le centre du bâtiment. Ce point localise l’adresse, pas chaque objet associé à cette adresse : l’érable A est à ${distEntree} de l’entrée.`,
    chaine: {
      type: "indirecte",
      designe: { texte: `Adresse : ${numero}, ${rueNom}`, etat: "present" },
      source: { texte: "Base d’adresses de référence (géocodage)", etat: "present" },
      lieu: { forme: "point", position: SCENE.entree, objet: A },
      legende: `Un point d’adresse : l’entrée de l’école. L’érable A (cercle gris) est à ${distEntree}.`,
    },
  },
  {
    id: "lot",
    titre: "Un numéro de lot cadastral",
    court: "Lot cadastral",
    specimen: { type: "texte", fichier: "permis_abattage.csv", lignes: ["permis,lot,essence", `P-2024-118,${IDENTIFIANTS.lotCadastral.replace(/\s/g, "")},${ERABLE.nomCommun}`] },
    reponse: "indirecte",
    nuances: ["depend"],
    retroactions: {
      directe: "Le numéro de lot n’est pas une coordonnée : il identifie une parcelle du cadastre.",
      indirecte: "Le cadastre du Québec relie chaque numéro de lot à un polygone : la parcelle.",
      depend: "Il faut bien le plan cadastral, mais il existe et couvre le territoire : le numéro de lot est une référence exploitable.",
      aucune: "Un numéro de lot est un identifiant géographique officiel : il désigne une parcelle précise.",
    },
    pourquoi: `Le numéro de lot renvoie à une **zone**, la parcelle : ici, tout le terrain de l’école (${aireLot}). Il ne dit pas où se trouve l’érable dans cette parcelle ; pour cela, il faudrait des coordonnées.`,
    chaine: {
      type: "indirecte",
      designe: { texte: `Lot ${IDENTIFIANTS.lotCadastral}`, etat: "present" },
      source: { texte: "Cadastre du Québec : numéro de lot → polygone", etat: "present" },
      lieu: { forme: "zone", polygone: sommetsRect(TERRAIN) },
      legende: `Une zone : la parcelle entière (${aireLot}), pas la position de l’arbre.`,
    },
  },
  {
    id: "population",
    titre: "Une population, par municipalité",
    court: "Population par municipalité",
    specimen: {
      type: "texte",
      fichier: "population_2021.csv",
      lignes: ["code_geo,municipalite,population", `${IDENTIFIANTS.codeMunicipalite},Québec,549459`],
      metadonnees: [["code_geo", "code géographique officiel de la municipalité"], ["population", "Recensement de 2021, Statistique Canada"]],
    },
    reponse: "indirecte",
    nuances: ["depend"],
    retroactions: {
      directe: "La table ne contient aucune coordonnée : ni latitude ni longitude, ni abscisse ni ordonnée.",
      indirecte: `Le code géographique ${IDENTIFIANTS.codeMunicipalite} désigne la ville de Québec. Une source externe, le découpage officiel des municipalités, relie ce code à un territoire.`,
      depend: "Vous avez raison sur un point : sans un jeu de données des limites municipales, on ne peut ni cartographier cette table ni la croiser avec d’autres couches. Mais ce jeu existe et est public : le code est une référence géographique exploitable.",
      aucune: "Le code et le nom de la municipalité sont des identifiants géographiques : ils désignent un territoire.",
    },
    pourquoi: "C’est un **référencement indirect** : la donnée porte un [[identifiant-geographique]] qui renvoie à une étendue, tout le territoire municipal. Pour la cartographier, on la joint au jeu des limites municipales par le code (une [[jointure-attributaire]]). La population se rapporte alors à toute la zone, et non à un point de cette zone.",
    chaine: {
      type: "indirecte",
      designe: { texte: `Code géographique ${IDENTIFIANTS.codeMunicipalite} (ville de Québec)`, etat: "present" },
      source: { texte: "Limites municipales officielles : code → polygone", etat: "present" },
      lieu: { forme: "territoire" },
      legende: "Une zone : tout le territoire municipal. Le site de l’école n’en occupe qu’un point (carré noir).",
    },
  },
  {
    id: "photo-sans",
    titre: "Une photographie sans localisation",
    court: "Photo sans localisation",
    specimen: {
      type: "photo",
      fichier: "IMG_2417.JPG — balises EXIF (extrait)",
      pixels: "4032 × 3024 pixels",
      balises: [
        ["DateTimeOriginal", "2024:09:17 10:42:13"],
        ["PixelXDimension", "4032"],
        ["PixelYDimension", "3024"],
        ["ExposureTime", "1/250"],
        ["FocalLength", "4.2 mm"],
      ],
    },
    reponse: "aucune",
    retroactions: {
      directe: "Aucune balise GPS : la photo ne contient que des pixels, une date et des réglages de l’appareil.",
      indirecte: "Aucun identifiant de lieu n’est enregistré : ni nom, ni adresse, ni code.",
      depend: "Une personne qui connaît la cour reconnaîtra peut-être l’érable. Mais cette reconnaissance est une interprétation humaine : elle n’est pas enregistrée dans la donnée, et aucun logiciel ne peut l’exploiter.",
      aucune: "Rien de ce qui est enregistré ne relie l’image à un lieu.",
    },
    pourquoi: "Reconnaître un lieu sur une image, c’est produire une information. Tant que personne ne l’a enregistrée (des coordonnées dans les balises, un nom de lieu dans une table), la photo n’est pas une donnée à référence spatiale. Le jour où l’on ajoute cette référence, on crée une nouvelle donnée.",
    chaine: {
      type: "rompue",
      designe: { texte: "Rien : des pixels, une date, des réglages", etat: "absent" },
      source: { texte: "—", etat: "absent" },
      lieu: { forme: "aucun" },
      legende: "",
    },
  },
  {
    id: "photo-gps",
    titre: "Une photographie avec métadonnées GPS",
    court: "Photo avec GPS",
    specimen: {
      type: "photo",
      fichier: "IMG_2418.JPG — balises EXIF (extrait)",
      pixels: "4032 × 3024 pixels",
      balises: [
        ["DateTimeOriginal", "2024:09:17 10:43:02"],
        ["GPSLatitudeRef", "N"],
        ["GPSLatitude", dmsBrut(geoTel.lat)],
        ["GPSLongitudeRef", "W"],
        ["GPSLongitude", dmsBrut(geoTel.lon)],
        ["GPSMapDatum", "WGS-84"],
      ],
    },
    reponse: "directe",
    retroactions: {
      directe: "Les balises GPSLatitude et GPSLongitude sont des coordonnées géographiques, et GPSMapDatum indique le référentiel.",
      indirecte: "Pas besoin de source externe : les coordonnées sont dans le fichier.",
      depend: "Rien ne manque pour placer la photo : les coordonnées et le référentiel sont enregistrés. Reste à savoir ce qu’elles localisent (voyez l’explication).",
      aucune: "Les balises GPS enregistrent une position : la photo est localisée.",
    },
    pourquoi: `C’est un référencement direct, mais attention à ce qui est localisé : les balises GPS enregistrent la position du **téléphone** au moment de la prise de vue, à quelques mètres près, et non celle de l’arbre photographié, à ${distTel} de là. Le format JPEG n’y est pour rien : ce sont les balises qui font la référence.`,
    chaine: {
      type: "directe",
      designe: { texte: "Latitude et longitude dans les balises GPS", etat: "present" },
      source: { texte: "Référentiel WGS 84 (balise GPSMapDatum)", etat: "present" },
      lieu: { forme: "point", position: TELEPHONE, objet: A },
      legende: `Un point : la position du téléphone, à ${distTel} de l’arbre photographié.`,
    },
  },
  {
    id: "image-georeferencee",
    titre: "Une image satellitaire géoréférencée (extrait de 100 m sur 80 m)",
    court: "Image géoréférencée",
    specimen: {
      type: "raster",
      fichier: "cour_2024.tif — balises GeoTIFF (extrait)",
      valeurs: [
        [112, 118, 96, 74, 71, 88],
        [109, 92, 63, 58, 66, 97],
        [121, 84, 55, 52, 70, 104],
        [126, 117, 90, 81, 95, 119],
      ],
      legende: "Extrait de la matrice : réflectance, de 0 à 255",
      balises: [
        ["ImageWidth", "200"],
        ["ImageLength", "160"],
        ["ModelPixelScaleTag", "0.5, 0.5, 0"],
        ["ModelTiepointTag", `0, 0, 0, ${ancrage.E}, ${ancrage.N}, 0`],
        ["ProjectedCSTypeGeoKey", "2949 (NAD83(CSRS) / MTM zone 7)"],
      ],
    },
    reponse: "directe",
    retroactions: {
      directe: "Les balises GeoTIFF donnent la position du premier pixel, la taille des pixels et le système (EPSG:2949) : chaque pixel a une position calculable.",
      indirecte: "Aucun identifiant à chercher : la position de chaque pixel se calcule à partir des balises.",
      depend: "Rien ne manque ici : le point d’ancrage, la taille de pixel et le système sont dans le fichier.",
      aucune: "Les clés GeoTIFF sont précisément ce qui géoréférence l’image.",
    },
    pourquoi: `Une image est une matrice de valeurs. Les balises GeoTIFF la placent sur la Terre : le coin du pixel (0 ; 0) est à E ${nb(ancrage.E)} m, N ${nb(ancrage.N)} m en MTM fuseau 7, et chaque pixel mesure 0,5 m. La position de tout pixel s’en déduit : c’est un référencement direct [ref:ogc-geotiff].`,
    chaine: {
      type: "directe",
      designe: { texte: "Point d’ancrage et taille des pixels (balises GeoTIFF)", etat: "present" },
      source: { texte: "NAD83 (SCRS) / MTM fuseau 7, EPSG:2949", etat: "present" },
      lieu: { forme: "image", rect: TERRAIN, pixel: 0.5 },
      legende: "Une emprise : 200 × 160 pixels de 0,5 m, ancrés au coin nord-ouest du terrain (point noir).",
    },
  },
  {
    id: "plan-numerise",
    titre: "Un plan de la cour, numérisé sans géoréférencement",
    court: "Plan numérisé",
    specimen: {
      type: "raster",
      fichier: "plan_cour_scan.tif — balises TIFF (extrait)",
      valeurs: [
        [255, 255, 255, 0, 255, 255],
        [255, 255, 255, 0, 255, 255],
        [0, 0, 0, 0, 0, 0],
        [255, 255, 255, 0, 255, 255],
      ],
      legende: "Extrait de la matrice : 0 = trait, 255 = papier",
      balises: [
        ["ImageWidth", "3300"],
        ["ImageLength", "2550"],
        ["XResolution", "300 (points par pouce)"],
        ["YResolution", "300 (points par pouce)"],
        ["Compression", "LZW"],
      ],
    },
    reponse: "aucune",
    retroactions: {
      directe: "Le fichier est un TIFF, comme l’image géoréférencée, mais il ne contient aucune clé GeoTIFF : ni point d’ancrage, ni taille de pixel au sol, ni système.",
      indirecte: "Aucun identifiant de lieu n’est enregistré dans le fichier.",
      depend: "On pourrait le géoréférencer en associant des points du plan à des coordonnées connues (des points de contrôle). Mais tant que ce n’est pas fait, rien d’enregistré ne le relie au terrain.",
      aucune: "La résolution de 300 points par pouce décrit l’impression, pas le terrain : aucune balise ne relie les pixels à des positions.",
    },
    pourquoi: "Même format (TIFF) et même nature (une matrice de valeurs) que l’image satellitaire, et pourtant l’une est référencée et l’autre non : ce sont les balises qui décident, pas le format. Le [[georeferencement]] du plan créerait cette référence.",
    chaine: {
      type: "rompue",
      designe: { texte: "Rien : aucune clé de géoréférencement", etat: "absent" },
      source: { texte: "—", etat: "absent" },
      lieu: { forme: "aucun" },
      legende: "",
    },
  },
  {
    id: "hauteurs",
    titre: "Des hauteurs d’arbres, avec des identifiants arbitraires",
    court: "Hauteurs et identifiants",
    specimen: { type: "texte", fichier: "hauteurs.csv", lignes: ["id,essence,hauteur_m", ...hauteurs] },
    reponse: "depend",
    nuances: ["aucune"],
    retroactions: {
      directe: "Aucune coordonnée : les colonnes sont un identifiant, une essence et une hauteur.",
      indirecte: "T-017 identifie un arbre, pas un lieu. Ce n’est une référence géographique que si une autre table le relie à une position, et cette table n’est pas fournie.",
      depend: "Tout dépend d’une table de correspondance, par exemple l’inventaire qui donne la position de T-017. Si elle existe, une jointure par l’identifiant rend les hauteurs localisables.",
      aucune: "C’est exact pour ce fichier seul. Mais la réponse change si une autre table relie les identifiants à des positions : essayez l’hypothèse, sous la chaîne.",
    },
    pourquoi: "Un identifiant d’objet n’est pas, en soi, une référence spatiale. Il le devient si une source externe exploitable le relie à une position : la donnée est alors référencée indirectement. La question n’est donc pas seulement « que contient le fichier ? », mais « que peut-on relier à ce fichier ? ».",
    chaine: {
      type: "conditionnelle",
      designe: { texte: "T‑017 : un identifiant d’objet", etat: "present" },
      source: { texte: "Une table T‑017 → position ? Non fournie", etat: "absent" },
      lieu: { forme: "aucun" },
      legende: "",
    },
    hypothese: {
      libelle: "Supposer qu’un inventaire relie les identifiants à des positions",
      detail: `inventaire.csv : T-017 → ${couple(A.x, A.y)}, repère local du site`,
      texte: "Avec l’inventaire, une [[jointure-attributaire]] sur la colonne id associe une position à chaque hauteur : la table devient une donnée à référence spatiale, indirectement. Sans l’inventaire, elle ne l’est pas.",
      chaine: {
        type: "indirecte",
        designe: { texte: "T‑017 : un identifiant d’objet", etat: "present" },
        source: { texte: `Inventaire (supposé) : T‑017 → ${couple(A.x, A.y)}`, etat: "hypothese" },
        lieu: { forme: "point", position: A },
        legende: "Un point : l’arbre T‑017, c’est-à-dire l’érable A.",
      },
    },
  },
  {
    id: "coordonnees-sans-systeme",
    titre: "Des coordonnées, sans système de référence",
    court: "Coordonnées sans système",
    specimen: { type: "texte", fichier: "releve_terrain.csv", lignes: ["arbre,x,y,hauteur_m", `${ERABLE.id},${A.x},${A.y},${ERABLE.hauteur}`] },
    reponse: "depend",
    nuances: ["directe"],
    retroactions: {
      directe: `Ce sont bien des coordonnées, mais dans quel repère ? Sans origine, sans axes ni unité connus, ${A.x} et ${A.y} peuvent désigner n’importe quelle position (chapitre 3).`,
      indirecte: "x et y ne sont pas des identifiants : ce sont des coordonnées, auxquelles il manque leur repère.",
      depend: "Tout dépend de la documentation du repère : si les métadonnées indiquent le repère local du site, la position se retrouve directement.",
      aucune: "Pas tout à fait : les coordonnées sont enregistrées ; il manque l’information qui leur donne un sens. Elle existe peut-être ailleurs (métadonnées, carnet de terrain).",
    },
    pourquoi: "La définition exige une localisation « dans un espace défini ». Des coordonnées sans [[repere]] ni [[src|système de référence]] forment une donnée incomplète : on ne sait pas quelle position elles désignent.",
    chaine: {
      type: "conditionnelle",
      designe: { texte: `x = ${A.x}, y = ${A.y} : des coordonnées`, etat: "present" },
      source: { texte: "Repère ? Aucun n’est documenté", etat: "absent" },
      lieu: { forme: "aucun" },
      legende: "",
    },
    hypothese: {
      libelle: "Supposer que les métadonnées documentent le repère",
      detail: "Repère local du site : origine à la borne B-0, x vers l’est, y vers le nord, en mètres",
      texte: `Avec le repère, les coordonnées désignent une position précise : c’est un référencement direct. Les mêmes nombres, sans repère, ne désignent rien. Et pour combiner ces données à d’autres, on rattache le repère à un SRC : l’origine B-0 est à ${couple(ORIGINE_MTM7.E, ORIGINE_MTM7.N)} en MTM fuseau 7.`,
      chaine: {
        type: "directe",
        designe: { texte: `x = ${A.x}, y = ${A.y} : des coordonnées`, etat: "present" },
        source: { texte: "Repère local du site (origine B-0), documenté", etat: "hypothese" },
        lieu: { forme: "point", position: A },
        legende: "Un point : l’érable A.",
      },
    },
  },
  {
    id: "toponyme",
    titre: "Un nom de lieu d’usage local",
    court: "Nom de lieu",
    specimen: { type: "texte", fichier: "observations.csv", lignes: ["date,lieu,observation", `2024-09-17,${IDENTIFIANTS.toponyme},nid de merle d’Amérique`] },
    reponse: "depend",
    nuances: ["indirecte"],
    retroactions: {
      directe: "Aucune coordonnée : le lieu est désigné par un nom.",
      indirecte: "Un nom de lieu est bien un identifiant géographique. Mais celui-ci est un nom d’usage local : il n’est exploitable que si un répertoire le relie à une position ou à une étendue.",
      depend: "Tout dépend d’un répertoire de noms de lieux qui contient ce nom et sa localisation. Un nom officiel y figure ; un nom d’usage local, souvent pas.",
      aucune: "Le nom désigne bien un lieu pour les gens de l’école ; la question est de savoir si une source permet à quelqu’un d’autre, ou à un logiciel, de le retrouver.",
    },
    pourquoi: "Un nom de lieu est un identifiant géographique ; il devient une référence exploitable quand un répertoire géographique le relie à une localisation [ref:iso-19112]. Même alors, un nom désigne souvent une étendue aux limites floues, représentée par un point ou par un contour approximatif.",
    chaine: {
      type: "conditionnelle",
      designe: { texte: `« ${IDENTIFIANTS.toponyme} » : un nom de lieu`, etat: "present" },
      source: { texte: "Un répertoire qui contient ce nom ? Aucun n’est connu", etat: "absent" },
      lieu: { forme: "aucun" },
      legende: "",
    },
    hypothese: {
      libelle: "Supposer qu’un répertoire local contient ce nom",
      detail: "Répertoire des lieux de l’école : nom → point représentatif et étendue approximative",
      texte: "Avec ce répertoire, le nom se localise indirectement : un point représentatif et une étendue aux limites floues, qui couvre ici les érables A et B.",
      chaine: {
        type: "indirecte",
        designe: { texte: `« ${IDENTIFIANTS.toponyme} » : un nom de lieu`, etat: "present" },
        source: { texte: "Répertoire local (supposé) : nom → étendue", etat: "hypothese" },
        lieu: {
          forme: "zone-floue",
          polygone: SCENE.toponyme,
          centre: { x: 50, y: 57 },
        },
        legende: "Une zone aux limites floues (grain), et son point représentatif.",
      },
    },
  },
];

export const CLASSEMENT: DonneesClassement = {
  question: "Peut-on relier cette donnée à un lieu ? Comment ?",
  options: [
    { id: "directe", texte: "Oui, directement : par des coordonnées dans un système défini" },
    { id: "indirecte", texte: "Oui, indirectement : par un identifiant de lieu et une source externe" },
    { id: "depend", texte: "Cela dépend d’une information absente de la donnée" },
    { id: "aucune", texte: "Non, pas avec ce qui est enregistré" },
  ],
  libelles: {
    registre: "Douze cas à examiner",
    cas: "Cas {n} sur {total}",
    enregistre: "Donnée",
    designe: "Ce qui désigne le lieu",
    source: "Système ou source nécessaire",
    lieu: "Lieu retrouvé",
    liens: { lit: "s’interprète dans", cherche: "se cherche dans", designe: "désigne" },
    verdicts: { juste: "Juste", nuance: "En partie", non: "Non" },
    pourquoi: "Pourquoi",
    aucunLieu: "Aucun lieu : la chaîne s’arrête avant.",
    examines: "{n} cas examinés sur {total}",
    chaine: "La chaîne de référence",
    avantReponse: "Répondez d’abord : la chaîne de référence de ce cas s’affichera ici.",
    reponseAttendue: "Votre réponse",
  },
  cas: CAS,
  presentation: ["temperature-seule", "temperature-coordonnees", "lot"],
};

const DEFINITION = "Une donnée à référence spatiale est une donnée associée à une localisation dans un espace défini, directement par des coordonnées ou indirectement par une référence géographique exploitable.";

export const chapitre: Chapitre = {
  numero: 4,
  id: "donnee-reference-spatiale",
  titre: "Qu’est-ce qu’une donnée à référence spatiale ?",
  titreCourt: "Définition",
  question: "Qu’est-ce qui distingue une donnée à référence spatiale des autres données ?",
  objectifs: [1],
  blocs: [
    {
      type: "texte",
      texte: "Le chapitre 3 a montré qu’une [[reference-spatiale]] rattache une donnée à un lieu, et que des coordonnées n’ont de sens que dans un repère. Ce chapitre en tire une définition, puis un critère pour reconnaître une donnée à référence spatiale, quelle que soit sa forme.",
    },
    { type: "definition", terme: "Donnée à référence spatiale", texte: DEFINITION, source: "Définition retenue pour ce module ; elle reprend la distinction entre référencement par coordonnées [ref:iso-19111] et par identifiants géographiques [ref:iso-19112]." },
    { type: "intertitre", texte: "Lire la définition, morceau par morceau" },
    {
      type: "liste",
      items: [
        "**Associée à une localisation** : la donnée elle-même (une hauteur, une température, une population) n’est pas une position ; elle est *rattachée* à une position ou à une étendue.",
        "**Dans un espace défini** : la localisation n’a de sens que dans un cadre connu, la Terre et un [[src|système de référence de coordonnées]], ou le repère local d’un site. Des coordonnées sans repère ne localisent rien.",
        "**Directement par des coordonnées** : les nombres enregistrés désignent eux-mêmes la position, pourvu que leur système soit connu.",
        "**Indirectement par une référence géographique exploitable** : un [[identifiant-geographique]] (adresse, numéro de lot, code de municipalité, nom de lieu) renvoie à une source externe qui le relie à une position ou à une étendue.",
      ],
    },
    { type: "note", texte: "« **Exploitable** » : une personne ou un logiciel doit pouvoir suivre la référence jusqu’au lieu. Un identifiant que personne ne sait relier à un lieu n’est pas une référence exploitable." },
    { type: "intertitre", texte: "Le format ne décide pas" },
    {
      type: "texte",
      texte: "Il est tentant de juger une donnée à son fichier : un GeoTIFF serait « géographique », un CSV ne le serait pas. C’est faux dans les deux sens. Un fichier CSV n’est qu’un tableau de texte, sans notion de géométrie [ref:rfc-4180] ; pourtant, s’il contient des colonnes de coordonnées et que leur système est documenté, chaque ligne est localisée. À l’inverse, une image TIFF n’est qu’une matrice de valeurs : elle n’est géoréférencée que si des balises la placent sur la Terre [ref:ogc-geotiff]. Ce qui décide, c’est ce que la donnée **enregistre** et ce que l’on peut **y relier** — pas l’extension du fichier.",
    },
    { type: "intertitre", texte: "Classer, en suivant la chaîne de référence" },
    {
      type: "texte",
      texte: "Les douze cas ci-dessous sont montrés tels qu’ils sont enregistrés : une ligne de CSV, les balises d’une photographie, celles d’un fichier TIFF. Pour chacun, répondez à la question : *peut-on relier cette donnée à un lieu, et comment ?* La réponse trace la **chaîne de référence** : ce qui, dans la donnée, désigne le lieu ; le système ou la source externe qu’il faut pour l’interpréter ; le lieu retrouvé. Plusieurs cas vont par paires : même sujet ou même format, réponse différente.",
    },
    {
      type: "figure",
      figure: "ch04-classement",
      numero: "4.1",
      titre: "Peut-on relier cette donnée à un lieu ?",
      legende: "Chaîne de référence : noire quand elle passe par des coordonnées (le lieu se lit dans les données) ; le lieu retrouvé par une source externe est une information dérivée, à l’encre d’accent et en tireté. Trait coupé : chaîne rompue. Tireté : maillon supposé. Cas fictifs, sauf le code géographique de la ville de Québec et sa population au recensement de 2021.",
      nature: "donnees-fictives",
      donnees: CLASSEMENT,
    },
    { type: "intertitre", texte: "Un critère, plutôt qu’une liste à mémoriser" },
    {
      type: "texte",
      texte: "Les cas difficiles ne se règlent pas en mémorisant des catégories, mais en posant trois questions, dans l’ordre.",
    },
    {
      type: "liste",
      ordonnee: true,
      items: [
        "**Qu’est-ce qui est enregistré ?** Des coordonnées, un identifiant, ou rien qui désigne un lieu ?",
        "**Qu’est-ce qui lui donne un sens ?** Pour des coordonnées : un repère ou un SRC connu. Pour un identifiant : une source externe (base d’adresses, cadastre, découpage administratif, répertoire de noms de lieux).",
        "**Cette source existe-t-elle, et est-elle accessible ?** Si oui, la donnée est à référence spatiale. Si l’on ne sait pas, la réponse dépend de ce qui existe hors de la donnée.",
      ],
    },
    {
      type: "texte",
      texte: "La réponse « cela dépend » ne s’applique donc qu’à une donnée qui contient déjà une *prise* — des coordonnées ou un identifiant — dont le sens se trouve ailleurs. Une donnée sans aucune prise, comme la température seule ou la photographie sans balises, n’est pas à référence spatiale : on peut lui en **ajouter** une (le [[georeferencement]] d’un plan, la saisie d’une position), mais on crée alors une nouvelle donnée.",
    },
    {
      type: "retenir",
      texte: "Ce n’est ni le format du fichier ni le sujet de la donnée qui en font une donnée à référence spatiale : c’est la possibilité de suivre une chaîne, enregistrée ou documentée, de la donnée jusqu’à un lieu.",
    },
    { type: "note", texte: "Le site de l’école, son adresse, son numéro de lot, ses arbres, les capteurs et les fichiers sont **fictifs**. Les systèmes de référence (NAD83 (SCRS), MTM fuseau 7, EPSG:2949 et 4617) et les calculs de position sont réels." },
    { type: "intertitre", texte: "Exercices" },
    {
      type: "exercice",
      exercice: {
        type: "choix",
        id: "ch04-stations",
        multiple: true,
        mise: "Le fichier *releves_stations.csv* contient trois colonnes : station (S-12, S-14…), date et temperature_c.",
        question: "Que faudrait-il pour en faire une donnée à référence spatiale ?",
        options: [
          { texte: "Ajouter deux colonnes de coordonnées et documenter leur système de référence.", correct: true, retroaction: "C’est le référencement direct : chaque relevé porte sa position." },
          { texte: "Disposer d’une table qui relie chaque identifiant de station à une position.", correct: true, retroaction: "C’est le référencement indirect : la colonne station devient une référence exploitable grâce à cette table ; une [[jointure-attributaire]] suffit." },
          { texte: "Convertir le fichier en GeoJSON.", correct: false, retroaction: "Changer de format ne crée pas de localisation : un GeoJSON exige des géométries, qu’il faudrait d’abord connaître [ref:rfc-7946]." },
          { texte: "L’ouvrir dans un logiciel de SIG.", correct: false, retroaction: "Un SIG exploite une référence spatiale ; il ne l’invente pas. Sans coordonnées ni identifiant exploitable, il ne peut pas placer les relevés." },
        ],
        explication: "Le format ne décide pas. Ce qui compte, c’est une localisation exploitable, enregistrée dans la donnée ou retrouvable par une source externe.",
      },
    },
    {
      type: "exercice",
      exercice: {
        type: "choix",
        id: "ch04-reconnaitre",
        mise: "Vous montrez à un collègue une photographie de l’érable A, sans balises GPS. Il reconnaît aussitôt la cour de l’école.",
        question: "La photographie est-elle devenue une donnée à référence spatiale ?",
        options: [
          { texte: "Oui : le lieu est désormais connu.", correct: false, retroaction: "Le lieu est connu de votre collègue, mais il n’est enregistré nulle part : ni un logiciel ni un autre lecteur ne peuvent l’exploiter." },
          { texte: "Non, pas tant que cette localisation n’est pas enregistrée avec la photographie (balises GPS, table qui relie la photo à un lieu).", correct: true, retroaction: "La reconnaissance est une information produite par une personne ; pour devenir une référence spatiale, elle doit être enregistrée sous une forme exploitable." },
          { texte: "Non, car une photographie ne peut pas être une donnée à référence spatiale.", correct: false, retroaction: "Une photo munie de balises GPS, ou une image géoréférencée, est bien une donnée à référence spatiale (cas 7 et 8 de la figure 4.1)." },
        ],
      },
    },
    {
      type: "exercice",
      exercice: {
        type: "choix",
        id: "ch04-repere",
        mise: `Un tableau donne pour l’érable A : x = ${A.x}, y = ${A.y}. Rien d’autre.`,
        question: "Que manque-t-il pour que ces nombres localisent l’arbre ?",
        options: [
          { texte: "Rien : ce sont des coordonnées.", correct: false, retroaction: "Des coordonnées ne désignent une position que dans un repère connu (chapitre 3)." },
          { texte: "La description du repère : origine, orientation des axes, unité.", correct: true, retroaction: `Avec le repère local du site (origine à la borne B-0, x vers l’est, y vers le nord, en mètres), ${couple(A.x, A.y)} désigne une position précise.` },
          { texte: "Une latitude et une longitude : seules les coordonnées géographiques localisent.", correct: false, retroaction: "Un repère local ou une projection conviennent aussi, pourvu qu’ils soient définis. Pour combiner ces données à d’autres, on rattache ensuite le repère à un système de référence de coordonnées." },
        ],
      },
    },
    {
      type: "plusLoin",
      titre: "Géoréférencer, géocoder, joindre : trois façons de créer une référence",
      blocs: [
        {
          type: "texte",
          texte: "Une donnée qui n’a pas de référence spatiale peut en recevoir une. Le vocabulaire distingue la manière.",
        },
        {
          type: "liste",
          items: [
            "**Géoréférencer** une image ou un plan : associer des points de l’image (points de contrôle) à des coordonnées connues, puis calculer la transformation qui place chaque pixel. Le résultat est une image géoréférencée, par exemple un GeoTIFF [ref:ogc-geotiff].",
            "**Géocoder** une adresse : la chercher dans une base de référence qui lui associe des coordonnées (chapitre 5).",
            "**Joindre** une table à une source qui porte la localisation : la table des hauteurs (cas 10) devient localisable par une jointure avec l’inventaire des arbres.",
          ],
        },
        {
          type: "texte",
          texte: "Dans les trois cas, on produit une donnée nouvelle, dont la qualité dépend de la source et de la méthode : un point de contrôle mal placé, une adresse absente de la base ou un identifiant mal saisi déplacent ou perdent la localisation. Une même donnée peut d’ailleurs porter plusieurs références (une adresse, un numéro de lot, des coordonnées) qui ne désignent pas exactement le même lieu ; le chapitre 5 les compare.",
        },
      ],
    },
  ],
  resume: [
    `**${DEFINITION}**`,
    "**Directement** : des coordonnées et le système qui leur donne un sens. **Indirectement** : un identifiant géographique (adresse, numéro de lot, code de municipalité, nom de lieu) et une source externe qui le relie à une position ou à une étendue.",
    "Le **format** ne décide pas : un fichier CSV peut être à référence spatiale, une image peut ne pas l’être ; ce sont les colonnes, les balises et les métadonnées qui comptent.",
    "Pour classer une donnée, on suit la **chaîne de référence** : ce qui est enregistré, ce qui lui donne un sens, l’existence de cette source. Reconnaître un lieu sans l’enregistrer ne suffit pas.",
  ],
  presentation: [
    {
      id: "definition-drs",
      chapitre: 4,
      titre: "Qu’est-ce qu’une donnée à référence spatiale ?",
      texte: DEFINITION,
      figure: { id: "ch04-classement", donnees: CLASSEMENT },
      revelations: 1,
      duree: 20,
      notes:
        "Lire la définition. Montrer les trois données et demander à la classe, à voix haute : « Peut-on relier chacune à un lieu ? Comment ? » (attendu : non ; directement, par des coordonnées ; indirectement, par le numéro de lot et le cadastre). Révéler (→) les trois chaînes de référence. Souligner que les cas 1 et 2 sont le même fichier CSV : le format ne décide pas. Le lot désigne une parcelle (une zone), pas un point.",
    },
  ],
};

/** Termes propres à ce chapitre, absents du glossaire commun (identifiants uniques). */
export const termes: Terme[] = [
  {
    id: "georeferencement",
    terme: "géoréférencement",
    anglais: "georeferencing",
    chapitre: 4,
    source: "ogc-geotiff",
    voir: ["reference-spatiale", "geocodage"],
    definition: "Opération qui attribue une référence spatiale à une donnée qui n’en avait pas, par exemple une image ou un plan numérisé, en associant des points de contrôle à des coordonnées connues.",
  },
];
