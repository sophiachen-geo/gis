/**
 * Références du module. Chaque notice a été vérifiée (auteurs, année, titre, numéro, adresse)
 * avant d’être ajoutée. N’ajoutez pas de référence non vérifiée ; ne citez que des identifiants
 * de cette liste, avec [ref:id] dans les textes.
 */
import type { Reference } from "../../../plateforme/types";

export const REFERENCES: Reference[] = [
  {
    id: "dibiase-nature",
    categorie: "ouvrage",
    notice: "DiBiase, D. *The Nature of Geographic Information: An Open Geospatial Textbook*. University Park (PA) : John A. Dutton e-Education Institute, The Pennsylvania State University, 2014 (licence CC BY-NC-SA 4.0).",
    url: "https://www.e-education.psu.edu/natureofgeoinfo/",
    usage: "Données et information, référencement spatial, systèmes de coordonnées, représentation vectorielle et matricielle, qualité des données.",
  },
  {
    id: "gist-bok-2006",
    categorie: "ouvrage",
    notice: "DiBiase, D., DeMers, M., Johnson, A., Kemp, K., Luck, A. T., Plewe, B. et Wentz, E. (dir.). *Geographic Information Science and Technology Body of Knowledge*. Washington (DC) : Association of American Geographers et University Consortium for Geographic Information Science, 2006.",
    usage: "Cadre de référence des connaissances en sciences et technologies de l’information géographique.",
  },
  {
    id: "gist-bok-ucgis",
    categorie: "ouvrage",
    notice: "University Consortium for Geographic Information Science (UCGIS). *GIS&T Body of Knowledge*, édition numérique (2016 et mises à jour).",
    url: "https://gistbok.ucgis.org/",
    usage: "Notices thématiques sur les systèmes de référence, les modèles de données, l’analyse spatiale et la qualité.",
  },
  {
    id: "goodchild-1992",
    categorie: "article",
    notice: "Goodchild, M. F. « Geographical information science ». *International Journal of Geographical Information Systems*, vol. 6, nᵒ 1, 1992, p. 31-45. doi:10.1080/02693799208901893.",
    url: "https://doi.org/10.1080/02693799208901893",
    usage: "Article fondateur qui distingue la science de l’information géographique (GIScience) des systèmes d’information géographique.",
  },
  {
    id: "bertin-1967",
    categorie: "ouvrage",
    notice: "Bertin, J. *Sémiologie graphique : les diagrammes, les réseaux, les cartes*. Paris : Gauthier-Villars ; La Haye : Mouton, 1967.",
    usage: "Implantations (point, ligne, zone) et variables visuelles ; fondement du langage graphique de ce module.",
  },
  {
    id: "iso-19111",
    categorie: "norme",
    notice: "ISO 19111:2019. *Information géographique — Référencement par coordonnées*. Genève : Organisation internationale de normalisation, 2019 (amendements 2021 et 2023).",
    url: "https://www.iso.org/standard/74039.html",
    usage: "Systèmes de référence de coordonnées : référentiel géodésique, système de coordonnées, projection.",
  },
  {
    id: "iso-19112",
    categorie: "norme",
    notice: "ISO 19112:2019. *Geographic information — Spatial referencing by geographic identifiers*. Genève : Organisation internationale de normalisation, 2019.",
    url: "https://www.iso.org/standard/70742.html",
    usage: "Référencement indirect par des identifiants (toponymes, adresses, codes) et répertoires géographiques.",
  },
  {
    id: "iso-19148",
    categorie: "norme",
    notice: "ISO 19148:2021. *Geographic information — Linear referencing*. Genève : Organisation internationale de normalisation, 2021 (2ᵉ édition).",
    url: "https://www.iso.org/standard/75150.html",
    usage: "Positions exprimées par une distance le long d’un objet linéaire (route, voie, conduite).",
  },
  {
    id: "iso-19115-1",
    categorie: "norme",
    notice: "ISO 19115-1:2014. *Geographic information — Metadata — Part 1: Fundamentals*. Genève : Organisation internationale de normalisation, 2014.",
    usage: "Métadonnées d’un jeu de données : identification, étendue, système de référence, généalogie, qualité.",
  },
  {
    id: "iso-19157-1",
    categorie: "norme",
    notice: "ISO 19157-1:2023. *Geographic information — Data quality — Part 1: General requirements*. Genève : Organisation internationale de normalisation, 2023 (remplace ISO 19157:2013).",
    url: "https://www.iso.org/standard/78900.html",
    usage: "Éléments de qualité (exactitude de position, actualité temporelle, complétude, cohérence…) et évaluation de la qualité.",
  },
  {
    id: "rfc-7946",
    categorie: "documentation",
    notice: "Butler, H., Daly, M., Doyle, A., Gillies, S., Hagen, S. et Schaub, T. *The GeoJSON Format*. RFC 7946, Internet Engineering Task Force, août 2016.",
    url: "https://www.rfc-editor.org/rfc/rfc7946",
    usage: "Format GeoJSON ; coordonnées en longitude, latitude (WGS 84) dans la version normalisée.",
  },
  {
    id: "rfc-4180",
    categorie: "documentation",
    notice: "Shafranovich, Y. *Common Format and MIME Type for Comma-Separated Values (CSV) Files*. RFC 4180, Internet Engineering Task Force, octobre 2005.",
    url: "https://www.rfc-editor.org/rfc/rfc4180",
    usage: "Format CSV : un tableau de texte, sans notion de géométrie ni de système de référence.",
  },
  {
    id: "ogc-geopackage",
    categorie: "documentation",
    notice: "Open Geospatial Consortium. *OGC GeoPackage Encoding Standard*, version 1.4, OGC 12-128r19, 2024.",
    url: "https://www.geopackage.org/spec/",
    usage: "Base de données SQLite qui contient des tables d’entités, des tuiles matricielles et la définition des systèmes de référence.",
  },
  {
    id: "ogc-geotiff",
    categorie: "documentation",
    notice: "Open Geospatial Consortium. *OGC GeoTIFF Standard*, version 1.1, OGC 19-008r4, 2019.",
    url: "https://docs.ogc.org/is/19-008r4/19-008r4.html",
    usage: "Image TIFF accompagnée des clés qui la géoréférencent (système de référence, ancrage, taille de pixel).",
  },
  {
    id: "asprs-las",
    categorie: "documentation",
    notice: "American Society for Photogrammetry and Remote Sensing. *LAS Specification 1.4 — R15*, juillet 2019 ; publiée par l’OGC comme norme communautaire (OGC 17-030r1).",
    url: "https://www.ogc.org/standard/las/",
    usage: "Format de nuages de points lidar ; LAZ en est la version compressée.",
  },
  {
    id: "gpx-11",
    categorie: "documentation",
    notice: "TopoGrafix. *GPX: the GPS Exchange Format*, schéma version 1.1, 2004.",
    url: "https://www.topografix.com/GPX/1/1/",
    usage: "Format XML des points de passage, routes et traces de récepteurs GNSS, en latitude et longitude (WGS 84).",
  },
  {
    id: "qgis-introduction",
    categorie: "documentation",
    notice: "Sutton, T., Dassau, O. et Sutton, M. *A Gentle Introduction to GIS*. Documentation de QGIS, 2009 (version mise à jour en ligne).",
    url: "https://docs.qgis.org/latest/en/docs/gentle_gis_introduction/",
    usage: "Introduction aux données vectorielles et matricielles, aux attributs, aux systèmes de référence et à l’analyse dans un logiciel SIG.",
  },
  {
    id: "rncan-reference",
    categorie: "documentation",
    notice: "Ressources naturelles Canada. *Systèmes de référence géodésique* (pages sur le Système canadien de référence spatiale et le NAD83 (SCRS)).",
    url: "https://ressources-naturelles.canada.ca/science-donnees/science-recherche/geomatique/science-recherche-systemes-reference-geodesique",
    usage: "Distinction entre système de référence et cadre de référence ; NAD83 (SCRS) et référence verticale CGVD2013 au Canada.",
  },
  {
    id: "mrnf-epsg",
    categorie: "documentation",
    notice: "Gouvernement du Québec, ministère des Ressources naturelles et des Forêts. *Codes EPSG utilisés au Québec* (document de référence).",
    url: "https://www.mern.gouv.qc.ca/wp-content/uploads/CO_codes_epsg_quebec.pdf",
    usage: "Systèmes de coordonnées en usage au Québec (NAD83 (SCRS), projections MTM et Lambert conique conforme du Québec) et leurs codes EPSG.",
  },
  {
    id: "oqlf-gdt",
    categorie: "terminologie",
    notice: "Office québécois de la langue française. *Grand dictionnaire terminologique* (vitrine linguistique), domaine de la géomatique.",
    url: "https://vitrinelinguistique.oqlf.gouv.qc.ca/",
    usage: "Termes français normalisés ou recommandés au Québec.",
  },
  {
    id: "termium",
    categorie: "terminologie",
    notice: "Bureau de la traduction, gouvernement du Canada. *TERMIUM Plus*, banque de données terminologiques et linguistiques.",
    url: "https://www.btb.termiumplus.gc.ca/",
    usage: "Équivalents français et anglais des termes de géomatique.",
  },
];
