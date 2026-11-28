/** Chapitre 5 — Deux façons de situer : coordonnées ou identifiant. */
import type { Chapitre, Terme } from "../../../plateforme/types";
import type { Point } from "../../../geometrie/plan";
import type { DonneesExplorateur, Mecanisme, QuartierFictif } from "../figures/ch05/types";
import { ERABLE, TERRAIN, ECOLE, ALLEE, IDENTIFIANTS, ORIGINE_MTM7, BATIMENT_ECOLE, MAILLE, REPERE_LOCAL, enMTM7, enGeographique, identifiantMaille } from "./site";
import { nb, m, couple, degres } from "../../../plateforme/format";
import { distance, azimut, directionCardinale, abscisseCurviligne, aireRect } from "../../../geometrie/plan";
import { celluleArrondi, azimutMeridien } from "../figures/ch05/calculs";
import { nad27VersNad83, distance as distanceGeodesique } from "../../../core/geodesy";

// ───────────────────────────────────────────── le voisinage du site (FICTIF)

const rect = (x0: number, y0: number, x1: number, y1: number): Point[] => [{ x: x0, y: y0 }, { x: x1, y: y0 }, { x: x1, y: y1 }, { x: x0, y: y1 }];

/** Schéma de quartier fictif, pour les identifiants qui désignent de grandes étendues. */
const QUARTIER: QuartierFictif = {
  emprise: { xmin: -210, xmax: 330, ymin: -150, ymax: 230 },
  rues: [
    { axe: [{ x: -210, y: -9 }, { x: 330, y: -9 }], nom: "rue des Érables" },
    { axe: [{ x: -85, y: -150 }, { x: -85, y: 230 }] },
    { axe: [{ x: 185, y: -150 }, { x: 185, y: 230 }] },
    { axe: [{ x: -210, y: 155 }, { x: 330, y: 155 }] },
    { axe: [{ x: -210, y: -120 }, { x: 330, y: -120 }] },
  ],
  largeurRue: 10,
  lots: [
    rect(-80, 0, -40, 40), rect(-40, 0, 0, 40), rect(100, 0, 140, 40), rect(140, 0, 180, 40),
    rect(-80, 40, -40, 100), rect(-40, 40, 0, 100), rect(100, 40, 140, 100), rect(140, 40, 180, 100),
    rect(-80, 100, 0, 150), rect(0, 80, 100, 150), rect(100, 100, 180, 150),
    rect(-80, -60, -20, -14), rect(-20, -60, 40, -14), rect(40, -60, 110, -14), rect(110, -60, 180, -14),
    rect(-80, -115, 50, -60), rect(50, -115, 180, -60),
    rect(190, 0, 250, 60), rect(250, 0, 330, 60), rect(190, 60, 330, 150), rect(190, -115, 330, -14),
    rect(-210, 0, -90, 150), rect(-210, -115, -90, -14), rect(-210, 160, 330, 230),
  ],
  // côté nord de la rue des Érables, entre les deux avenues : les lots qui y ont leur adresse
  codePostal: [
    { x: -80, y: 0 }, { x: 180, y: 0 }, { x: 180, y: 40 }, { x: 100, y: 40 }, { x: 100, y: 80 }, { x: 0, y: 80 }, { x: 0, y: 40 }, { x: -80, y: 40 },
  ],
  aireDiffusion: rect(-80, 0, 330, 150),
};

/**
 * Le voisinage du site, pour les chapitres 4 et 5 — DONNÉES FICTIVES, comme le site lui-même :
 * la rue des Érables longe le terrain au sud ; l’entrée principale de l’école est au milieu de
 * la façade sud ; le « Boisé de la cour de l’école » entoure les érables A et B.
 */
export const SCENE = {
  /** Chaussée de la rue des Érables (bordures sud et nord), au sud du terrain. */
  rue: { y1: -14, y2: -4, xmin: -85, xmax: 185 },
  nomRue: "rue des Érables",
  /** Entrée principale de l’école (façade sud). */
  entree: { x: 50, y: 30 } as Point,
  /** Tronçon de rue et plage de numéros pairs (côté nord), pour le géocodage par interpolation. */
  troncon: { debut: { x: -85, y: -9 } as Point, fin: { x: 185, y: -9 } as Point, numDebut: 1100, numFin: 1298 },
  quartier: QUARTIER,
  /** Étendue d’usage du toponyme fictif, autour des érables A et B. */
  toponyme: [
    { x: 38, y: 44 }, { x: 46, y: 39 }, { x: 59, y: 41 }, { x: 64, y: 51 }, { x: 62, y: 65 },
    { x: 56, y: 73 }, { x: 44, y: 72 }, { x: 37, y: 61 },
  ] as Point[],
};

// ───────────────────────────────────────────── valeurs calculées pour l’érable A

const A = ERABLE.position;
const geo = enGeographique(A);
const mtm = enMTM7(A);
const unDegre = celluleArrondi(geo, 0, ORIGINE_MTM7);
const cinq = celluleArrondi(geo, 5, ORIGINE_MTM7);
const convergence = azimutMeridien(A, ORIGINE_MTM7);
/** Le même couple de nombres lu en NAD27 désignerait un autre point : écart calculé par la grille NTv2. */
const ecart27 = distanceGeodesique(geo, nad27VersNad83(geo));
const sommet = ERABLE.altitudeSol + ERABLE.hauteur;
const distEntree = distance(SCENE.entree, A);
/** Position relative : repère = coin nord-ouest de l’école ; distance au décimètre, direction en huit secteurs. */
const COIN: Point = { x: ECOLE.xmin, y: ECOLE.ymax };
const distRel = Math.round(distance(COIN, A) * 10) / 10;
const direction = directionCardinale(azimut(COIN, A));
const azSecteur = (Math.round(azimut(COIN, A) / 45) * 45) % 360;
const prep = (d: string) => (d.startsWith("est") || d.startsWith("ouest") ? "à l’" : "au ") + d;
const lineaire = abscisseCurviligne(ALLEE, A);
const cote = lineaire.decalage < 0 ? "à droite" : "à gauche";
const aireLot = `${nb(aireRect(TERRAIN))} m²`;
const numero = Number(IDENTIFIANTS.adresse.split(",")[0]);
const km = (v: number) => `${nb(v / 1000)} km`;

const MECANISMES: Mecanisme[] = [
  // ── famille 1 : coordonnées (référencement direct)
  {
    id: "geographiques",
    nom: "Coordonnées géographiques",
    famille: "directe",
    implantation: "point",
    norme: "Référencement par coordonnées [ref:iso-19111]",
    enregistre: "{lat} ; {lon}",
    precision: "Latitude et longitude, NAD83 (SCRS), EPSG:4617 — degrés décimaux, {n} décimales",
    designe: "Une **position**. Écrite avec {n} décimales, la valeur désigne en fait une cellule de {ns} du nord au sud sur {eo} d’est en ouest : toutes les positions qui s’arrondissent à ces chiffres.",
    retrouver: "Lire deux angles mesurés sur l’ellipsoïde du référentiel NAD83 (SCRS). Pour mesurer en mètres ou superposer d’autres couches, on projette ces angles sur un plan (MTM, UTM).",
    necessaire: `Le [[referentiel-geodesique]] (NAD83 (SCRS) ; lu en NAD27, le même couple désignerait un point situé à ${m(ecart27, 0)} de là), l’ordre des valeurs (latitude, longitude, ou l’inverse selon les formats), le signe de la longitude (ouest = négatif).`,
    analyses: "Après projection, toutes les analyses de position : distance, direction, zone tampon, superposition avec toute couche dont le SRC est connu. C’est la langue commune des récepteurs GNSS et des échanges de données.",
    limites: `Des degrés ne sont pas des mètres : ici, un degré de latitude vaut ${km(unDegre.nordSud)} et un degré de longitude ${km(unDegre.estOuest)}. Les décimales écrites fixent une précision d’écriture ; elles ne garantissent pas la précision de la mesure.`,
    dessin: {
      meridien: "méridien {lon}",
      parallele: "parallèle {lat}",
      cellule: "positions compatibles : {ns} × {eo}",
      loupe: "Loupe",
      titre: "position écrite et cellule d’arrondi",
    },
  },
  {
    id: "projetees",
    nom: "Coordonnées projetées",
    famille: "directe",
    implantation: "point",
    norme: "Référencement par coordonnées [ref:iso-19111] ; codes EPSG en usage au Québec [ref:mrnf-epsg]",
    enregistre: "E {E} m ; N {N} m",
    precision: "NAD83 (SCRS) / {systeme}, EPSG:{epsg} — abscisse (vers l’est) et ordonnée (vers le nord), en mètres",
    designe: "Une **position** sur le plan de projection. La même position s’écrit avec deux couples de nombres différents en MTM fuseau 7 et en UTM fuseau 19N : comparez.",
    retrouver: "Lire l’abscisse et l’ordonnée sur le quadrillage de la projection indiquée ; pour revenir à la latitude et à la longitude, appliquer la projection inverse.",
    necessaire: "Le [[src|SRC]] **complet** : référentiel, projection, fuseau, faux est, unité. Sans le fuseau, le même couple désigne des endroits distants de centaines de kilomètres. Au Québec, le MTM (fuseaux de 3°) sert couramment aux levés et au cadastre ; l’UTM (fuseaux de 6°), à la cartographie à plus petite échelle.",
    analyses: "Mesures directes en mètres : distances, surfaces, zones tampons, relations spatiales. C’est le système de travail habituel des analyses locales.",
    limites: `Toute [[projection]] déforme : le facteur d’échelle varie dans le fuseau. Le quadrillage n’est pas orienté exactement vers le nord géographique : ici, le méridien fait ${nb(convergence, 2)}° avec le nord du quadrillage MTM.`,
    dessin: { point: "E {E} ; N {N}", axes: "quadrillage {systeme}, tous les 20 m", titre: "position et quadrillage {systeme}" },
  },
  {
    id: "tridimensionnelles",
    nom: "Coordonnées tridimensionnelles",
    famille: "directe",
    implantation: "point",
    norme: "Référencement par coordonnées, avec une référence verticale [ref:iso-19111] [ref:rncan-reference]",
    enregistre: `E ${nb(mtm.E)} m ; N ${nb(mtm.N)} m ; H ${nb(ERABLE.altitudeSol, 1)} m`,
    precision: `MTM fuseau 7, NAD83 (SCRS) ; altitude H au-dessus du géoïde, référence verticale ${ERABLE.referenceVerticale}`,
    designe: `Une **position dans l’espace** : le pied de l’arbre, au sol, à ${m(ERABLE.altitudeSol)} d’altitude. Avec la hauteur mesurée (${m(ERABLE.hauteur)}), on calcule l’altitude du sommet : ${m(sommet)}, une information dérivée.`,
    retrouver: "Placer le point en plan (E, N), puis à l’altitude H au-dessus de la surface de référence verticale.",
    necessaire: `Le SRC horizontal **et** la [[reference-verticale]] (ici ${ERABLE.referenceVerticale}). Une altitude au-dessus du géoïde n’est pas une hauteur au-dessus de l’ellipsoïde : au Québec, les deux surfaces s’écartent de quelques dizaines de mètres.`,
    analyses: "Pentes, profils, visibilité, volumes, écoulement de l’eau ; ici, comparer l’altitude du sommet à celle d’une toiture ou d’une ligne électrique.",
    limites: "Un seul point ne décrit pas un objet en volume : il faut choisir ce que l’on localise (le pied, le sommet). La précision verticale d’un GNSS est en général moins bonne que sa précision horizontale.",
    dessin: {
      sol: "sol (profil schématique)",
      axeH: `altitude H (m), ${ERABLE.referenceVerticale}`,
      axeE: `abscisse E (m), MTM 7 — coupe ouest-est à N ${nb(mtm.N)}`,
      hauteur: `hauteur mesurée : ${m(ERABLE.hauteur)}`,
      sommet: `sommet : H = ${m(sommet)} (calculé)`,
      base: `pied : H = ${m(ERABLE.altitudeSol)} (enregistré)`,
      titre: "coupe verticale de l’érable A",
    },
  },
  {
    id: "locales",
    nom: "Système de coordonnées local",
    famille: "directe",
    implantation: "point",
    norme: "Un repère local est un système de coordonnées « d’ingénierie », prévu par la norme [ref:iso-19111]",
    enregistre: couple(A.x, A.y),
    precision: `${REPERE_LOCAL.nom} : origine à la ${REPERE_LOCAL.origine}, ${REPERE_LOCAL.axes}, en mètres`,
    designe: `Une **position** dans le repère du site : ${m(A.x)} à l’est et ${m(A.y)} au nord de la borne B-0.`,
    retrouver: "Retrouver la borne B-0 sur le terrain ou sur un plan, puis mesurer les deux distances le long des axes.",
    necessaire: `La définition du [[repere]] (origine matérialisée, orientation des axes, unité) et, pour combiner ces données à d’autres, son **rattachement** à un SRC : la borne B-0 est à ${couple(ORIGINE_MTM7.E, ORIGINE_MTM7.N)} en MTM fuseau 7, axes parallèles au quadrillage.`,
    analyses: "Toutes les mesures internes au site : distances, surfaces, implantation de travaux. Après rattachement, toutes les analyses d’un SRC.",
    limites: "Sans rattachement, ces coordonnées ne se superposent à aucune autre donnée. Si la borne est détruite ou déplacée, le repère se perd.",
    dessin: { point: couple(A.x, A.y), origine: `B-0 = ${couple(ORIGINE_MTM7.E, ORIGINE_MTM7.N)} en MTM 7`, titre: "repère local du site" },
  },
  // ── famille 2 : identifiants géographiques (référencement indirect)
  {
    id: "adresse",
    nom: "Adresse municipale",
    famille: "indirecte",
    implantation: "point",
    norme: "Référencement par identifiants géographiques [ref:iso-19112]",
    enregistre: IDENTIFIANTS.adresse,
    precision: "Adresse fictive : numéro, voie, municipalité",
    designe: "Un **point d’adresse**, placé selon la convention de la base : {methode}. L’érable A en est à {distance}.",
    retrouver: "Par [[geocodage]] : chercher l’adresse dans une base de référence qui lui associe un point.",
    necessaire: "Une **base d’adresses** à jour et sa convention de positionnement (entrée du bâtiment, centre du lot, interpolation le long du tronçon de rue) ; une adresse écrite comme dans la base (nom de la voie, municipalité).",
    analyses: "Cartographier des élèves, des clients, des permis ; estimer des distances ou des temps d’accès ; joindre des données administratives qui ne connaissent que l’adresse.",
    limites: "Une adresse désigne un accès ou un bâtiment, **pas chaque objet qui lui est associé** : l’adresse de l’école ne localise pas l’érable A. Selon la méthode, le point se déplace de plusieurs dizaines de mètres ; une adresse récente peut manquer à la base.",
    dessin: { numero: String(numero), point: "point d’adresse", titre: "point d’adresse géocodé ({methode})" },
  },
  {
    id: "code-postal",
    nom: "Code postal",
    famille: "indirecte",
    implantation: "zone",
    norme: "Référencement par identifiants géographiques [ref:iso-19112]",
    enregistre: IDENTIFIANTS.codePostal,
    precision: "Code postal fictif, au format canadien (lettre, chiffre, lettre, espace, chiffre, lettre, chiffre)",
    designe: "Une **zone** : en ville, souvent un côté d’îlot, c’est-à-dire les adresses d’un côté de rue entre deux intersections. Ici, le côté nord de la rue des Érables, entre deux avenues.",
    retrouver: "Par une table de correspondance qui relie chaque code à un point représentatif ou à une étendue reconstituée à partir des adresses desservies.",
    necessaire: "Un fichier de correspondance (code → point ou zone) de la même date que les données : des codes sont créés, modifiés et retirés au fil du temps.",
    analyses: "Regroupements et statistiques par zone ; cartes approximatives ; jointures avec des données qui ne portent que le code postal.",
    limites: "Le code postal sert à **distribuer le courrier**, pas à découper le territoire : ses limites ne sont pas officielles et peuvent changer. Il ne localise aucun objet à l’intérieur de la zone.",
    dessin: { code: IDENTIFIANTS.codePostal, zone: "étendue reconstituée (schéma)", site: "lot de l’école", schema: "quartier schématique, fictif", titre: "étendue du code postal" },
  },
  {
    id: "cadastre",
    nom: "Identifiant cadastral",
    famille: "indirecte",
    implantation: "zone",
    norme: "Référencement par identifiants géographiques [ref:iso-19112]",
    enregistre: `Lot ${IDENTIFIANTS.lotCadastral}`,
    precision: `${IDENTIFIANTS.cadastre[0].toUpperCase()}${IDENTIFIANTS.cadastre.slice(1)} — numéro de lot fictif`,
    designe: `Une **zone** : la parcelle, ici tout le terrain de l’école (${aireLot}). Le lot identifie la parcelle, **pas la position de l’arbre** à l’intérieur.`,
    retrouver: "Dans le plan cadastral, qui associe chaque numéro de lot à un polygone mesuré.",
    necessaire: "Le plan cadastral à jour (les lots sont subdivisés, regroupés, renumérotés) ; savoir que l’on a affaire à un numéro de lot, et non à un matricule ou à une adresse.",
    analyses: "Superficies, propriété, usage du sol ; jointures avec le rôle d’évaluation ou les permis ; repérer les lots touchés par un projet.",
    limites: "Tout ce qui est dans le lot reçoit la même référence : l’érable A, le chêne C et la porte de l’école ne se distinguent pas. Pour retrouver un arbre, il faut en plus des coordonnées.",
    dessin: { numero: `lot ${IDENTIFIANTS.lotCadastral}`, zone: `parcelle : ${aireLot}`, titre: "parcelle du lot" },
  },
  {
    id: "administratif",
    nom: "Identifiants administratifs et statistiques",
    famille: "indirecte",
    implantation: "zone",
    norme: "Référencement par identifiants géographiques [ref:iso-19112]",
    enregistre: "{code}",
    precision: "{precision}",
    designe: "{designe}",
    retrouver: "Par le fichier des limites correspondant (limites municipales, limites des aires de diffusion du recensement) et une [[jointure-attributaire]] sur le code.",
    necessaire: "Le découpage officiel **de la bonne année** : codes et limites changent (fusions municipales, redécoupages du recensement).",
    analyses: "Indicateurs par unité, cartes choroplèthes, jointure de tableaux de recensement, comparaison de territoires.",
    limites: "Tout ce qui se trouve dans l’unité reçoit le même code : on ne peut ni localiser un objet à l’intérieur ni connaître la répartition interne. Les résultats changent avec le découpage choisi.",
    dessin: {
      code: "{code}",
      code_aire: "AD 24230999",
      code_municipalite: `${IDENTIFIANTS.codeMunicipalite} (${IDENTIFIANTS.municipalite})`,
      precision_aire: "Aire de diffusion du recensement, code fictif : province (24), division de recensement (23), numéro d’aire (0999)",
      precision_municipalite: `Code géographique officiel de la municipalité (réel) : ${IDENTIFIANTS.municipalite}`,
      designe_aire: "Une **zone** statistique de quelques îlots, pour laquelle le recensement publie ses chiffres. Tout le quartier schématisé ici en fait partie.",
      designe_municipalite: "Une **zone** : tout le territoire municipal, qui déborde ce cadre de plusieurs kilomètres dans toutes les directions. Le site n’en occupe qu’une parcelle.",
      codeMunicipal: `${IDENTIFIANTS.codeMunicipalite} · ${IDENTIFIANTS.municipalite}`,
      zone: "aire de diffusion (fictive, schéma)",
      municipal: "territoire municipal : il déborde le cadre",
      site: "lot de l’école",
      schema: "quartier schématique, fictif",
      titre: "étendue de l’unité : {unite}",
    },
  },
  {
    id: "toponyme",
    nom: "Nom de lieu",
    famille: "indirecte",
    implantation: "zone-floue",
    norme: "Référencement par identifiants géographiques ; répertoire géographique [ref:iso-19112]",
    enregistre: `« ${IDENTIFIANTS.toponyme} »`,
    precision: "Nom d’usage local, fictif, absent des répertoires officiels",
    designe: "Une **zone aux limites floues**, souvent résumée par un point représentatif : ici, le bosquet autour des érables A et B.",
    retrouver: "Dans un [[repertoire-geographique]] qui associe le nom à un point représentatif, parfois à une étendue.",
    necessaire: "Un répertoire qui contient le nom, et de quoi distinguer les homonymes (plusieurs lieux portent souvent le même nom). Au Québec, les noms officiels sont consignés par la Commission de toponymie ; un nom d’usage local demande un répertoire local.",
    analyses: "Chercher un lieu par son nom ; localiser approximativement des textes, des observations, des archives ; relier des documents anciens aux lieux d’aujourd’hui.",
    limites: "Les limites d’un lieu nommé sont souvent floues ou discutées ; les noms changent, ont des variantes et des homonymes. Un nom d’usage local n’est exploitable que par ceux qui le connaissent.",
    dessin: { nom: `« ${IDENTIFIANTS.toponyme} »`, zone: "étendue floue et point représentatif", titre: "étendue d’un nom de lieu" },
  },
  // ── mécanismes particuliers
  {
    id: "relative",
    nom: "Position relative",
    famille: "particulier",
    implantation: "vecteur",
    emprunte: "Un repère connu (par des coordonnées ou un identifiant), plus un déplacement : distance et direction.",
    enregistre: `À ${m(distRel)} ${prep(direction)} du coin nord-ouest de l’école`,
    precision: "Distance mesurée au ruban ; direction notée en huit secteurs, par rapport au nord du quadrillage du site",
    designe: "Une **position**, obtenue en reportant le déplacement depuis le repère. La direction n’étant notée qu’en huit secteurs (ici {secteur}°), la position retrouvée s’écarte de {ecart} de la position mesurée de l’arbre.",
    retrouver: "Localiser le repère (le coin du bâtiment, par ses coordonnées ou sur un plan), puis reporter la distance dans la direction indiquée.",
    necessaire: "Un repère identifiable et durable ; la convention de direction (nord géographique, magnétique ou du quadrillage) ; la manière de mesurer la distance (au sol, à l’horizontale).",
    analyses: "Retrouver un objet sur le terrain ; décrire un lieu dans un rapport ou un témoignage ; convertir en coordonnées pour toute autre analyse.",
    limites: "Une direction notée en huit secteurs couvre 45° : l’erreur qui en résulte grandit avec la distance. Si le repère disparaît ou change, la position se perd.",
    dessin: { repere: "coin nord-ouest de l’école (repère)", vecteur: `${m(distRel)}, ${direction}`, point: "position retrouvée", titre: "repère et déplacement" },
  },
  {
    id: "lineaire",
    nom: "Référencement linéaire",
    famille: "particulier",
    implantation: "ligne",
    emprunte: "Un objet linéaire identifié (l’allée), plus une mesure le long de cet objet : une coordonnée à une dimension.",
    norme: "[ref:iso-19148]",
    enregistre: `${IDENTIFIANTS.allee[0].toUpperCase()}${IDENTIFIANTS.allee.slice(1)} : ${m(lineaire.abscisse)} ; décalage ${m(Math.abs(lineaire.decalage))} ${cote}`,
    precision: "Mesure depuis l’extrémité ouest de l’allée ; décalage perpendiculaire, à droite ou à gauche dans le sens de la mesure",
    designe: "Une **position le long d’une ligne**, puis un pas de côté : l’érable A.",
    retrouver: "Parcourir la géométrie de l’allée depuis son origine sur la distance indiquée, puis se décaler perpendiculairement du côté indiqué.",
    necessaire: "La géométrie de l’objet linéaire, son origine et son sens de mesure (son calibrage), et la convention du décalage [ref:iso-19148].",
    analyses: "Gestion des routes, des voies ferrées, des conduites : événements (accidents, défauts, panneaux) situés par leur distance le long du réseau ; découpage d’un réseau en tronçons homogènes.",
    limites: "Si l’allée est prolongée ou redessinée, toutes les mesures changent de sens. Le décalage latéral est souvent omis ou approximatif.",
    dessin: { origine: "0 m : extrémité ouest", mesure: m(lineaire.abscisse), decalage: `${m(Math.abs(lineaire.decalage))} ${cote}`, point: "position retrouvée", titre: "mesure le long de l’allée" },
  },
  {
    id: "maille",
    nom: "Identifiant de maille",
    famille: "particulier",
    implantation: "cellule",
    emprunte: `Un identifiant (${identifiantMaille(A)}), mais calculé à partir de coordonnées selon une convention de grille.`,
    enregistre: "Maille {id}",
    precision: "Carroyage du site : mailles de {taille} m, colonnes lettrées d’ouest en est, rangées numérotées du sud au nord, depuis la borne B-0",
    designe: "Une **cellule** de {taille} m sur {taille} m ({aire}) : x de {xmin} à {xmax} m, y de {ymin} à {ymax} m. Tout ce qui s’y trouve reçoit le même identifiant. {limite}",
    retrouver: "Appliquer la convention de la grille : origine, taille des mailles, ordre des lettres et des chiffres.",
    necessaire: "La convention complète, y compris la règle des limites : un point situé exactement sur une limite appartient à la maille de l’est ou du nord.",
    analyses: "Comptages et densités par maille ; agrégation, sur une grille commune, de données de sources différentes ; échantillonnage systématique sur le terrain.",
    limites: `La précision est celle de la maille. Changer la taille ou l’origine change tous les identifiants : ${identifiantMaille(A)} n’a de sens qu’avec sa convention (mailles de ${m(MAILLE)} dans ce module).`,
    dessin: { id: "{id}", zone: "maille de {taille} m", limite: "L’érable A est exactement sur une limite de mailles : la convention l’attribue à la maille de l’est.", titre: "maille {id}" },
  },
];

export const EXPLORATEUR: DonneesExplorateur = {
  familles: {
    directe: { titre: "Coordonnées", sousTitre: "référencement direct" },
    indirecte: { titre: "Identifiants géographiques", sousTitre: "référencement indirect" },
    particulier: { titre: "Mécanismes particuliers", sousTitre: "ils empruntent aux deux familles" },
  },
  avertissement: "Ce regroupement est **pédagogique**, pas une classification normalisée : les mécanismes se recouvrent, et une même donnée porte souvent plusieurs références. Les normes ISO 19111, 19112 et 19148 décrivent chacune un mode de référencement, sans imposer ce classement.",
  implantations: { point: "point", zone: "zone", "zone-floue": "zone floue", cellule: "cellule", ligne: "mesure le long d’une ligne", vecteur: "repère et déplacement" },
  rubriques: {
    enregistre: "Ce qui est enregistré",
    designe: "Position ou étendue désignée",
    retrouver: "Comment retrouver la localisation",
    necessaire: "Données ou conventions nécessaires",
    analyses: "Analyses possibles",
    limites: "Limites",
  },
  comparer: { libelle: "Comparer avec l’érable A", detail: "cercle creux : sa position mesurée" },
  mecanismes: MECANISMES,
  reglages: {
    decimales: { legende: "Décimales écrites", options: [3, 4, 5, 6] },
    projection: { legende: "Projection", mtm: "MTM fuseau 7", utm: "UTM fuseau 19N" },
    geocodage: { legende: "Convention de la base d’adresses", entree: "Entrée du bâtiment", centre: "Centre du lot", interpolation: "Interpolation sur la rue" },
    unite: { legende: "Unité", aire: "Aire de diffusion", municipalite: "Municipalité" },
    maille: { legende: "Taille des mailles", options: [5, 10, 20], convention: MAILLE },
  },
  site: { ecole: BATIMENT_ECOLE.nom, allee: IDENTIFIANTS.allee, rue: SCENE.nomRue, borne: "B-0", arbre: "A" },
  scene: { rue: SCENE.rue, entree: SCENE.entree, troncon: SCENE.troncon, numero, quartier: QUARTIER, toponyme: SCENE.toponyme, relatif: { repere: COIN, distance: distRel, azimut: azSecteur } },
};

// ───────────────────────────────────────────── le chapitre

export const chapitre: Chapitre = {
  numero: 5,
  id: "modes-referencement",
  titre: "Deux façons de situer : coordonnées ou identifiant",
  titreCourt: "Coordonnées ou identifiant",
  question: "De combien de manières peut-on localiser un même arbre ?",
  objectifs: [2],
  blocs: [
    {
      type: "texte",
      texte: "Au chapitre 4, deux chemins menaient d’une donnée à un lieu : des coordonnées, ou un identifiant relié à un lieu par une source externe. Ce chapitre ouvre ces chemins. Il localise **un seul objet**, l’érable A de la cour, de douze manières, et compare ce que chacune enregistre, ce qu’elle permet de retrouver et ce qu’elle laisse dans l’ombre.",
    },
    { type: "intertitre", texte: "Deux grandes familles, et des mécanismes particuliers" },
    {
      type: "texte",
      texte: "Le [[referencement-direct]] localise par des coordonnées exprimées dans un système de référence : géographiques, projetées, tridimensionnelles ou locales. La norme ISO 19111 en décrit les éléments [ref:iso-19111]. Le [[referencement-indirect]] localise par un [[identifiant-geographique]] — adresse, code postal, numéro de lot, code de territoire, nom de lieu — qu’une source externe relie à une position ou à une étendue ; la norme ISO 19112 en décrit les principes [ref:iso-19112].",
    },
    {
      type: "texte",
      texte: "Trois mécanismes se décrivent mieux à part, parce qu’ils empruntent aux deux familles : la **position relative** (un repère connu, plus une distance et une direction), le [[referencement-lineaire]] (une mesure le long d’un objet linéaire identifié, objet de la norme ISO 19148 [ref:iso-19148]) et les **identifiants de maille** (un code calculé à partir de coordonnées, selon une convention de grille).",
    },
    { type: "note", texte: "Ce regroupement en deux familles et trois mécanismes particuliers est **pédagogique**. Ce n’est pas une classification normalisée : les catégories se recouvrent, et une même donnée porte souvent plusieurs références à la fois." },
    {
      type: "texte",
      texte: "Pour chaque mécanisme, l’explorateur montre six choses : ce qui est réellement enregistré ; comment retrouver la localisation ; la position ou l’étendue désignée, dessinée sur le plan du site, en coupe ou à l’échelle du quartier ; les données ou conventions nécessaires ; les analyses possibles ; les limites qui demeurent.",
    },
    {
      type: "figure",
      figure: "ch05-explorateur",
      numero: "5.1",
      titre: "Douze façons de localiser l’érable A",
      legende: "Valeurs enregistrées et positions lues dans les données : encre noire. Lieu retrouvé par une source externe, une convention ou un calcul : encre d’accent, en tireté ou en grain. Le cercle creux « A » est la position mesurée de l’arbre, pour comparer. Le site, l’adresse, le lot, le code postal, l’aire de diffusion, le quartier et le toponyme sont fictifs ; le code de municipalité 23027, les systèmes de référence et les calculs sont réels.",
      nature: "donnees-fictives",
      donnees: EXPLORATEUR,
    },
    { type: "intertitre", texte: "Ce que chaque mécanisme désigne" },
    {
      type: "tableau",
      entetes: ["Mécanisme", "Enregistré pour l’érable A", "Désigne", "Il faut aussi"],
      lignes: [
        ["Coordonnées géographiques", `${degres(geo.lat, "lat")} ; ${degres(geo.lon, "lon")}`, `un point (à ${m(cinq.nordSud)} près)`, "le référentiel géodésique"],
        ["Coordonnées projetées", `E ${nb(mtm.E)} ; N ${nb(mtm.N)} (MTM 7)`, "un point", "la projection et le fuseau"],
        ["Coordonnées tridimensionnelles", `… ; H ${nb(ERABLE.altitudeSol, 1)} m`, "un point dans l’espace", "la référence verticale"],
        ["Système local", couple(A.x, A.y), "un point", "le repère et son rattachement"],
        ["Adresse municipale", IDENTIFIANTS.adresse, "un point d’adresse, pas l’arbre", "une base d’adresses"],
        ["Code postal", IDENTIFIANTS.codePostal, "un côté d’îlot", "une table de correspondance datée"],
        ["Identifiant cadastral", `lot ${IDENTIFIANTS.lotCadastral}`, `une parcelle de ${aireLot}, pas l’arbre`, "le plan cadastral"],
        ["Identifiants administratifs", `${IDENTIFIANTS.codeMunicipalite} (municipalité)`, "un territoire entier", "les limites de la bonne année"],
        ["Nom de lieu", `« ${IDENTIFIANTS.toponyme} »`, "une zone floue", "un répertoire géographique"],
        ["Position relative", `${m(distRel)} ${prep(direction)} du coin de l’école`, "un point (à quelques mètres près)", "un repère durable, une convention de direction"],
        ["Référencement linéaire", `${IDENTIFIANTS.allee}, ${m(lineaire.abscisse)}, ${m(Math.abs(lineaire.decalage))} ${cote}`, "un point le long d’une ligne", "la géométrie et le calibrage de l’allée"],
        ["Identifiant de maille", identifiantMaille(A), `une cellule de ${nb(MAILLE * MAILLE)} m²`, "la convention de la grille"],
      ],
      legende: "Valeurs fictives pour un site fictif, calculées à partir du même repère local ; le code de municipalité est réel.",
    },
    { type: "intertitre", texte: "Deux précisions essentielles" },
    {
      type: "texte",
      texte: `**Un numéro de lot identifie une parcelle**, pas la position d’un objet dans cette parcelle. Le lot ${IDENTIFIANTS.lotCadastral} désigne les ${aireLot} du terrain : l’érable A, le chêne C et la porte de l’école y ont exactement la même référence.`,
    },
    {
      type: "texte",
      texte: `**Une adresse ne localise pas automatiquement chaque objet qui lui est associé.** Géocodée, l’adresse de l’école devient un point — l’entrée, le centre du lot ou un point de la rue, selon la convention de la base — situé à ${m(distEntree, 0)} ou davantage de l’érable A. Associer l’arbre à l’adresse, c’est le rattacher à l’établissement, pas le localiser.`,
    },
    {
      type: "retenir",
      texte: "Une référence spatiale désigne une **position** ou une **étendue**, et n’a de sens qu’avec son système, sa source ou sa convention. Choisir un mode de référencement, c’est choisir ce que l’on pourra localiser, et avec quelle précision.",
    },
    { type: "intertitre", texte: "Passer d’un mode à l’autre" },
    {
      type: "texte",
      texte: "Les mécanismes se convertissent, mais rarement sans perte. Le [[geocodage]] transforme une adresse en coordonnées ; le point obtenu dépend de la base. Le calibrage d’une allée transforme une mesure linéaire en coordonnées. Une [[jointure-spatiale]] attribue à un point le code de la municipalité, de l’aire de diffusion ou de la maille qui le contient. Dans ce sens-là, du point vers la zone, l’opération est sûre ; dans l’autre sens, de la zone vers le point, la position précise ne se retrouve pas : elle n’a jamais été enregistrée.",
    },
    { type: "intertitre", texte: "Exercices" },
    {
      type: "exercice",
      exercice: {
        type: "choix",
        id: "ch05-lot",
        mise: `Le permis d’abattage de l’érable A est enregistré avec le seul numéro de lot ${IDENTIFIANTS.lotCadastral}. Une arboriste doit retrouver l’arbre.`,
        question: "Que lui apprend ce numéro ?",
        options: [
          { texte: "La position exacte de l’arbre.", correct: false, retroaction: `Le lot désigne la parcelle entière (${aireLot}) ; l’arbre peut être n’importe où à l’intérieur.` },
          { texte: "La parcelle où chercher ; il lui faut une autre information pour trouver l’arbre.", correct: true, retroaction: "Le lot restreint la recherche à une zone. Des coordonnées, une position relative ou un identifiant de maille compléteraient la référence." },
          { texte: "Rien : un numéro de lot n’est pas une référence spatiale.", correct: false, retroaction: "C’est un identifiant géographique officiel, relié par le cadastre à un polygone : une référence indirecte." },
        ],
      },
    },
    {
      type: "exercice",
      exercice: {
        type: "choix",
        id: "ch05-etendue",
        question: "Parmi ces références de l’érable A, laquelle désigne la plus petite étendue ?",
        options: [
          { texte: `${degres(cinq.ecrit.lat, "lat")} ; ${degres(cinq.ecrit.lon, "lon")}`, correct: true, retroaction: `Cinq décimales de degré désignent une cellule d’environ ${m(cinq.nordSud, 2)} sur ${m(cinq.estOuest, 2)} : moins d’un mètre carré.` },
          { texte: `Maille ${identifiantMaille(A)}`, correct: false, retroaction: `Une maille de ${m(MAILLE)} couvre ${nb(MAILLE * MAILLE)} m².` },
          { texte: `Lot ${IDENTIFIANTS.lotCadastral}`, correct: false, retroaction: `La parcelle couvre ${aireLot}.` },
          { texte: `Code postal ${IDENTIFIANTS.codePostal}`, correct: false, retroaction: "Un côté d’îlot entier : plusieurs lots." },
        ],
        explication: "La précision d’une référence ne tient pas seulement aux chiffres : elle tient à ce que le mécanisme désigne, un point, une cellule, une parcelle ou une zone.",
      },
    },
    {
      type: "exercice",
      exercice: {
        type: "choix",
        id: "ch05-conduite",
        mise: "Une équipe d’inspection note un défaut sur une conduite d’égout « à 37,5 m du regard R-12, en direction du regard R-13 ».",
        question: "De quel mécanisme s’agit-il, et que faut-il pour localiser le défaut ?",
        options: [
          { texte: "Un référencement linéaire : il faut la géométrie de la conduite entre R-12 et R-13 et le sens de la mesure.", correct: true, retroaction: "La distance se mesure le long d’un objet linéaire identifié, à partir d’une origine et dans un sens donnés [ref:iso-19148]." },
          { texte: "Des coordonnées projetées : 37,5 m est une abscisse.", correct: false, retroaction: "37,5 m est une distance le long de la conduite, pas une abscisse dans un plan." },
          { texte: "Un identifiant administratif : R-12 est un code.", correct: false, retroaction: "R-12 identifie un objet du réseau, qui sert d’origine ; c’est la mesure le long de la conduite qui situe le défaut." },
        ],
      },
    },
    {
      type: "plusLoin",
      titre: "Ce que décrivent les normes ISO 19111, 19112 et 19148",
      blocs: [
        {
          type: "liste",
          items: [
            "**ISO 19111 — Référencement par coordonnées** [ref:iso-19111] : les systèmes de référence de coordonnées (géodésiques, projetés, verticaux, et les systèmes « d’ingénierie », dont les repères locaux), les référentiels, et les opérations qui passent d’un système à un autre.",
            "**ISO 19112 — Référencement par identifiants géographiques** [ref:iso-19112] : les systèmes de référence fondés sur des identifiants (toponymes, adresses, codes), et le **répertoire géographique** (*gazetteer*) qui relie chaque identifiant à une localisation.",
            "**ISO 19148 — Référencement linéaire** [ref:iso-19148] : les positions exprimées par une mesure le long d’un objet linéaire, éventuellement accompagnée d’un décalage latéral.",
          ],
        },
        {
          type: "texte",
          texte: "Ces normes décrivent des **modèles conceptuels** ; elles ne rangent pas tous les mécanismes dans une seule classification. Les adresses, par exemple, relèvent du référencement par identifiants, mais leur géocodage produit des coordonnées ; un carroyage se décrit à la fois par une convention de grille et par les coordonnées de ses mailles. Le regroupement du chapitre est un outil pour comparer, pas une taxonomie officielle.",
        },
      ],
    },
  ],
  resume: [
    "Deux grandes familles : le **référencement direct**, par des coordonnées dans un système (géographiques, projetées, tridimensionnelles, locales), et le **référencement indirect**, par un identifiant géographique qu’une source externe relie à un lieu (adresse, code postal, lot, code de territoire, nom de lieu).",
    "La **position relative**, le **référencement linéaire** et les **identifiants de maille** empruntent aux deux familles ; ce regroupement est pédagogique, pas normatif.",
    "Chaque mécanisme désigne une position ou une étendue (point, zone, zone floue, cellule, mesure le long d’une ligne) et exige un système, une source ou une convention pour être exploité.",
    "Un numéro de lot identifie une parcelle, pas l’arbre qui s’y trouve ; une adresse géocodée donne un point d’accès, pas la position de chaque objet qui lui est associé.",
  ],
  presentation: [],
};

/** Termes propres à ce chapitre, absents du glossaire commun (identifiants uniques). */
export const termes: Terme[] = [
  {
    id: "repertoire-geographique",
    terme: "répertoire géographique",
    anglais: "gazetteer",
    chapitre: 5,
    source: "iso-19112",
    voir: ["identifiant-geographique", "referencement-indirect"],
    definition: "Répertoire qui associe des identifiants géographiques (noms de lieux, codes) à une localisation : un point représentatif, parfois une étendue, avec le type de lieu et ses variantes de nom.",
  },
  {
    id: "position-relative",
    terme: "position relative",
    anglais: "relative position",
    chapitre: 5,
    voir: ["repere"],
    definition: "Localisation exprimée par rapport à un repère connu : une distance et une direction (« à 18 m au nord de l’entrée »). Elle n’est exploitable que si le repère est lui-même localisé.",
  },
  {
    id: "carroyage",
    terme: "carroyage",
    anglais: "grid (reference grid)",
    chapitre: 5,
    voir: ["mode-matriciel"],
    definition: "Découpage de l’espace en mailles régulières identifiées par un code (lettre de colonne, numéro de rangée). L’identifiant d’une maille n’a de sens qu’avec la convention de la grille : origine, taille, ordre de numérotation.",
  },
];
