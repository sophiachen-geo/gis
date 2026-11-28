// Vérifie la géodésie maison contre des valeurs de référence calculées avec PROJ 9.8.1
// (pyproj 3.8, grille NTv2 nationale). Lancer : node scripts/check-geodesy.mjs
import { lire, exprimer, nad27VersNad83, versPlan, distance, tmInverse, SCR } from "../src/core/geodesy.ts";

const cas = [];
const proche = (nom, obtenu, attendu, tol) => {
  const ok = Math.abs(obtenu - attendu) <= tol;
  cas.push(ok);
  console.log(`${ok ? "ok  " : "ÉCHEC"} ${nom}: ${obtenu.toFixed(6)} (attendu ${attendu}, tol ${tol})`);
};

const st = { lon: -71.202, lat: 46.8112 };
const u = versPlan(st);
proche("UTM19 NAD83 E", u.E, 332005.44628, 0.002);
proche("UTM19 NAD83 N", u.N, 5186538.04808, 0.002);
const m = exprimer(st, "MTM7_NAD83");
proche("MTM7 NAD83 E", m.E, 251226.34562, 0.002);
proche("MTM7 NAD83 N", m.N, 5185978.97152, 0.002);
const mi = tmInverse({ E: 331870, N: 5186420 }, SCR.MTM7_NAD83.projection, SCR.MTM7_NAD83.ellipsoide);
proche("MTM7 inverse lon", mi.lon, -70.14525323549, 2e-8);
proche("MTM7 inverse lat", mi.lat, 46.81677070683, 2e-8);
const g = nad27VersNad83(st);
proche("NTv2 lon", g.lon, -71.2015278908867, 3e-7);
proche("NTv2 lat", g.lat, 46.8112232501789, 3e-7);
const p27 = versPlan(lire({ E: 331870, N: 5186420 }, "UTM19_NAD27"));
proche("UTM27→UTM83 E", p27.E, 331911.24422, 0.03);
proche("UTM27→UTM83 N", p27.N, 5186639.94558, 0.03);
const back = exprimer(lire({ E: 331870, N: 5186420 }, "UTM19_NAD27"), "UTM19_NAD27");
proche("aller-retour NAD27 E", back.E, 331870, 0.001);
proche("aller-retour NAD27 N", back.N, 5186420, 0.001);
const d = distance(lire({ E: 331870, N: 5186420 }, "UTM19_NAD83"), lire({ E: 331870, N: 5186420 }, "UTM19_NAD27"));
console.log("écart NAD83/NAD27 pour les mêmes coordonnées :", d.toFixed(2), "m");
const d2 = distance(lire({ E: 331870, N: 5186420 }, "UTM19_NAD83"), lire({ E: 331870, N: 5186420 }, "MTM7_NAD83"));
console.log("écart UTM19/MTM7 pour les mêmes coordonnées :", (d2 / 1000).toFixed(2), "km");
if (cas.some((c) => !c)) process.exit(1);
