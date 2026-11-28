/**
 * Données d’exemple : région de Québec (fond OpenStreetMap, relief Terrarium, cinq stations
 * de niveau d’eau). Pour une autre région, régénérer les fichiers de ./donnees avec
 * outils/fabriquer-donnees.mjs, puis ajuster les trois constantes ci-dessous.
 * Les niveaux d’eau sont des VALEURS D’EXEMPLE (plausibles, non mesurées).
 */
import regionBrut from "./donnees/region.json" with { type: "json" };
import portBrut from "./donnees/port.json" with { type: "json" };
import reliefBrut from "./donnees/relief.json" with { type: "json" };
import stationsBrut from "./donnees/stations.json" with { type: "json" };

export { regionBrut, portBrut, reliefBrut, stationsBrut };

/** Lieux habités promus au rang 3 (repères régionaux, étiquetés à petite échelle). */
export const LIEUX_REPERES = new Set<string>([
  "Beauport", "Charlesbourg", "Sainte-Foy", "L’Ancienne-Lorette", "Saint-Augustin-de-Desmaures", "Boischatel", "Neuville", "Saint-Nicolas",
  "Lauzon", "Sainte-Pétronille", "Château-Richer", "Wendake", "Stoneham", "Saint-Henri", "Beaumont", "Saint-Laurent-de-l’Île-d’Orléans",
  "Saint-Jean-de-l’Île-d’Orléans", "Sainte-Famille-de-l’Île-d’Orléans", "Saint-François-de-l’Île-d’Orléans", "Saint-Michel-de-Bellechasse",
  "Lac-Beauport", "Sainte-Anne-de-Beaupré", "Shannon", "Saint-Jean-Chrysostome", "Cap-Rouge", "Charny", "Saint-Romuald", "Val-Bélair",
]);

/** Identifiant de la station mise en scène (voir donnees/stations.json). */
export const ID_STATION_PRINCIPALE = "vieux-quebec";

export const ATTRIBUTION_DONNEES = "Fond de carte : © les contributeurs d’OpenStreetMap (ODbL). Relief : tuiles Terrarium (RNCan, SRTM).";
