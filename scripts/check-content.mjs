// Affiche les valeurs calculées que les prototypes mettent en scène. node scripts/check-content.mjs
import { COORD, lectures, ETAPES, COUCHES, MESURE, maree, distanceLisible, metres, dms } from "../src/core/content.ts";
import { altitude, planEau, routeProche, stationVQ } from "../src/core/geo.ts";
console.log("COORD", COORD, "|", metres(COORD.E), metres(COORD.N));
for (const l of Object.values(lectures())) console.log(l.id, l.scr, "→", l.position.lon.toFixed(5), l.position.lat.toFixed(5), "| écart", distanceLisible(l.ecart), "| dE", l.dE.toFixed(1), "dN", l.dN.toFixed(1), "|", l.direction, "|", l.milieu);
console.log(MESURE.phrase);
console.log(dms(stationVQ.lat, "lat"), dms(stationVQ.lon, "lon"));
console.log("marée 7h30", maree(7.5).toFixed(3), "PM", maree(8.15).toFixed(2), "BM", maree(14.36).toFixed(2));
console.log(COUCHES.map((c) => `${c.nom}: ${c.nb} ${c.unite}`).join(" · "));
console.log("sonde Cap Diamant :", altitude(331700, 5186300)?.toFixed(0), "m |", planEau(333000, 5186500)?.nom, "|", routeProche(331700, 5186300)?.route.nom, routeProche(331700, 5186300)?.distance.toFixed(0), "m");
console.log(ETAPES.map((e) => e.id).join(" → "));
import { AMBIGUITE_GEO } from "../src/core/content.ts";
console.log("ambiguïté géographique (exp. 1) :", AMBIGUITE_GEO.ecart.toFixed(1), "m, dE", AMBIGUITE_GEO.dE.toFixed(1), "dN", AMBIGUITE_GEO.dN.toFixed(1), AMBIGUITE_GEO.direction);
