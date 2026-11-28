/**
 * I. Une valeur prend son sens.
 * Page de gauche : une ligne de relevé dont seule la lecture « 4,38 » est écrite. On remplit
 * les en-têtes et les cases ; chaque case notée est aussitôt TRANSCRITE sur le bordereau de
 * saisie (frappe sur papier blanc) : l’observation devient un enregistrement.
 * Page de droite : le croquis de l’étape en cours domine ; les précédents sont reportés, réduits.
 */
import { useEffect, useMemo, useState } from "react";
import { AMBIGUITE_GEO, ETAPES, MESURE, EXPERIENCES, distanceLisible, maree, nb, degres } from "../../core/content";
import { REGION, port, region, stations, stationVQ, vue, cadre, chemin } from "../../core/geo";
import { versPlan } from "../../core/geodesy";
import { Double, Ecrit, Frappe, Tampon, case_, marge, gx, gy, CARREAU } from "./commun";
import { aire, cadreMain, cercle, cote, croix, croquis, fleche, hachures, mainLevee, sansBras, touche, trait, triangle, type P } from "./crayon";

const DERNIERE = ETAPES.length - 1;

// ───────────────────────────────────────────── géométrie des trois croquis (page de droite)
// 1 — l’échelle limnimétrique et la marée : 4 carreaux = 1 m
const Z0 = gy(27); // zéro des cartes
const PM = 4 * CARREAU;
const yNiv = (m: number) => Z0 - m * PM;
const XE = gx(5); // axe de l’échelle
const XH = gx(15); // 0 h de la courbe de marée (1 carreau = 1 h)
const xHeure = (h: number) => XH + h * CARREAU;
// 2 — le port : 1 carreau = 25 m
const F = { x: gx(6), y: gy(2), l: 34 * CARREAU, h: 28 * CARREAU };
// 3 — le fleuve : 1 carreau = 2 km (toute la région)
const R = { x: gx(2), y: gy(1), l: 36 * CARREAU, h: 24 * CARREAU };

// Les croquis des étapes passées sont reportés, réduits, au pied de la page.
const BOITE_1 = { x: 20, y: 70, l: 460, h: 345 };
const BOITE_2 = { x: 20, y: 76, l: 460, h: 366 };
const CASE_1 = { x: gx(0), y: gy(35.3), l: 19 * CARREAU, h: 144 };
const CASE_2 = { x: gx(21), y: gy(35.3), l: 19 * CARREAU, h: 144 };
type Boite = typeof BOITE_1;
const ENTIER = "translate(0px, 0px) scale(1)";
const reduire = (b: Boite, c: Boite) => {
  const s = Math.min(c.l / b.l, c.h / b.h);
  return `translate(${(c.x + (c.l - b.l * s) / 2 - b.x * s).toFixed(1)}px, ${(c.y - b.y * s).toFixed(1)}px) scale(${s.toFixed(4)})`;
};

function construire() {
  // — échelle limnimétrique
  const echelle = cadreMain(XE - 5, yNiv(6), 10, 6 * PM, 11, 1.5);
  let grad = "";
  for (let m = 0; m <= 6; m += 0.5) grad += trait([XE + 5, yNiv(m)], [XE + (m % 1 === 0 ? 14 : 9), yNiv(m)], 20 + m * 4, 0.25);
  const quai = trait([gx(0.4), yNiv(5.45)], [XE - 5, yNiv(5.45)], 31, 0.5) + trait([XE - 5, yNiv(5.45)], [XE - 5, Z0 + 16], 32, 0.5);
  const terre = hachures(gx(0.4), yNiv(5.45), XE - 5 - gx(0.4), Z0 + 16 - yNiv(5.45), { angle: 48, espacement: 9, graine: 40, amp: 0.5 });
  const fond = mainLevee([[XE - 5, Z0 + 16], [gx(8), Z0 + 19], [gx(11), Z0 + 24], [gx(13.6), Z0 + 25]], { graine: 45, amp: 1 });
  const surface = mainLevee([[XE + 5, yNiv(MESURE.valeur)], [gx(8), yNiv(MESURE.valeur) - 0.8], [gx(11), yNiv(MESURE.valeur) + 0.8], [gx(13.6), yNiv(MESURE.valeur)]], { graine: 50, amp: 1.1, pas: 7 });
  const eauGauge = hachures(XE + 36, yNiv(MESURE.valeur) + 4, gx(13.6) - XE - 36, Z0 + 14 - yNiv(MESURE.valeur), { angle: -8, espacement: 9, graine: 60, amp: 0.7 });
  const zero = trait([XE - 5, Z0], [gx(13.6), Z0], 70, 0.4);
  const coteNiv = cote([gx(12), Z0], [gx(12), yNiv(MESURE.valeur)], 80);
  const lecture = fleche([XE + 52, yNiv(MESURE.valeur)], [XE + 17, yNiv(MESURE.valeur)], 90, 7);

  // — courbe de marée
  const axes = fleche([XH, Z0], [xHeure(24) + 9, Z0], 100, 5) + trait([XH, Z0 + 3], [XH, yNiv(5.2)], 101, 0.4);
  let tiques = "";
  for (let h = 0; h <= 24; h += 6) tiques += trait([xHeure(h), Z0 - 3], [xHeure(h), Z0 + 3], 110 + h, 0.2);
  const pts: P[] = [];
  for (let h = 0; h <= 24; h += 0.5) pts.push([xHeure(h), yNiv(maree(h))]);
  const courbe = mainLevee(pts, { graine: 120, amp: 0.55, pas: 12 });
  const pointMaree = cercle([xHeure(7.5), yNiv(MESURE.valeur)], 5, 130);
  const rappelH = trait([gx(13.6), yNiv(MESURE.valeur)], [xHeure(7.5) - 6, yNiv(MESURE.valeur)], 131, 0.3);
  const rappelV = trait([xHeure(7.5), yNiv(MESURE.valeur) + 6], [xHeure(7.5), Z0], 132, 0.3);

  // — croquis du port (850 m de large : 1 carreau = 25 m)
  const vp = vue(cadre({ x: stationVQ.x + 105, y: stationVQ.y + 70 }, 850, F.l / F.h), F.l, F.h);
  const cadrePort = cadreMain(F.x, F.y, F.l, F.h, 200);
  const rivage = croquis(port.eau.flat(), vp, { graine: 210, ox: F.x, oy: F.y, tol: 0.9, amp: 0.7, ferme: true });
  const eauClip = port.eau.map((poly) => chemin(poly, vp, true)).join("");
  const eauPort = hachures(F.x, F.y, F.l, F.h, { angle: -28, espacement: 11.5, graine: 220, amp: 0.7 });
  const dansCadre = (t: number[]) => touche(t, vp.emprise);
  const rues = croquis([...port.rues.principale, ...port.rues.collectrice, ...port.rues.locale].filter(dansCadre), vp, { graine: 230, ox: F.x, oy: F.y, tol: 0.8, amp: 0.5 });
  const S: P = [F.x + vp.x(stationVQ.x), F.y + vp.y(stationVQ.y)];
  // la même latitude et la même longitude, lues en NAD27 : 36 m plus loin
  const S27: P = [F.x + vp.x(AMBIGUITE_GEO.nad27.x), F.y + vp.y(AMBIGUITE_GEO.nad27.y)];
  const nord = fleche([F.x + 18, F.y + 46], [F.x + 18, F.y + 14], 240, 6);
  const parIci = cercle([S[0] - 4, S[1] + 1], 30, 250);
  const croixS = croix(S, 7.5, 260);
  const croixDoute = croix(S27, 6, 265);
  const coteDoute = cote([S[0], S[1] + 22], [S27[0], S27[1] + 22], 266, 4);
  const rappelLat = trait([F.x, S[1]], [S[0] - 10, S[1]], 261, 0.3);
  const rappelLon = trait([S[0], S[1] + 10], [S[0], F.y + F.h], 262, 0.3);
  // amorces de graduation sur les bords du cadre : tous les 0,001° (latitude) et 0,002° (longitude)
  let amorces = "";
  for (let la = Math.ceil((stationVQ.lat - 0.004) * 1000) / 1000; la < stationVQ.lat + 0.005; la += 0.001) {
    const y = F.y + vp.y(versPlan({ lon: stationVQ.lon, lat: la }).N);
    if (y > F.y + 3 && y < F.y + F.h - 3) amorces += trait([F.x - 4, y], [F.x + 4, y], Math.round(la * 1e4), 0.15);
  }
  for (let lo = Math.ceil((stationVQ.lon - 0.008) * 500) / 500; lo < stationVQ.lon + 0.012; lo += 0.002) {
    const x = F.x + vp.x(versPlan({ lon: lo, lat: stationVQ.lat }).E);
    if (x > F.x + 3 && x < F.x + F.l - 3) amorces += trait([x, F.y + F.h - 4], [x, F.y + F.h + 4], Math.round(-lo * 1e4), 0.15);
  }
  const boiteRef = cadreMain(gx(21), gy(31.3), gx(40) - gx(21), 24, 270, 2);

  // — croquis du fleuve : seul le fleuve (sans ses affluents) et ses grandes îles
  const vr = vue(REGION, R.l, R.h, "contain");
  const cadreFleuve = cadreMain(R.x, R.y, R.l, R.h, 300);
  const fleuve = region.eau[0];
  const contour = [sansBras(sansBras(fleuve.anneaux[0], 620), 620), ...fleuve.anneaux.slice(1).filter((a) => aire(a) > 2.5e6)];
  const rives = croquis(contour, vr, { graine: 310, ox: R.x, oy: R.y, tol: 0.7, amp: 0.3, pas: 10, ferme: true });
  const fleuveClip = chemin(contour, vr, true);
  const eauFleuve = hachures(R.x, R.y, R.l, R.h, { angle: 58, espacement: 7.5, graine: 320, amp: 0.4 });
  const st = stations.map((s, i) => {
    const p: P = [R.x + vr.x(s.x), R.y + vr.y(s.y)];
    return { s, p, d: triangle(p, 6.5, 330 + i * 5) };
  });
  // la marée remonte le fleuve : flèche d’aval (NE) vers l’amont (SO)
  const flot = fleche([R.x + vr.x(352500), R.y + vr.y(5197000)], [R.x + vr.x(341500), R.y + vr.y(5190300)], 360, 11);
  const filet = trait([gx(0), gy(34.4)], [gx(40), gy(34.4)], 400, 0.5);

  return { echelle, grad, quai, terre, fond, surface, eauGauge, zero, coteNiv, lecture, axes, tiques, courbe, pointMaree, rappelH, rappelV, cadrePort, rivage, eauClip, eauPort, rues, S, S27, nord, parIci, croixS, croixDoute, coteDoute, rappelLat, rappelLon, amorces, boiteRef, cadreFleuve, rives, fleuveClip, eauFleuve, st, flot, filet };
}

/** Décalage des étiquettes de niveau sur le croquis du fleuve. */
const ETIQ: Record<string, [number, number, "start" | "middle" | "end"]> = {
  neuville: [2, -12, "start"],
  "saint-nicolas": [10, 20, "middle"],
  "vieux-quebec": [-11, -9, "end"],
  lauzon: [12, 17, "start"],
  "saint-francois": [-12, 4, "end"],
};
export const nomCourt = (nom: string) => nom.replace(/ \(île d.Orléans\)/, " (Î.O.)").replace("Saint-", "St-");
/** D’aval en amont : l’ordre dans lequel la marée atteint les stations. */
const AVAL_AMONT = [...stations].sort((a, b) => b.x - a.x);

/** Un coup de crayon : se trace à l’apparition (pathLength normalisé à 1). */
const Tr = ({ d, c = "graphite", e = 1.3, tirets = false, o }: { d: string; c?: "graphite" | "bleu" | "rouge"; e?: number; tirets?: boolean; o?: number }) => (
  <path d={d} pathLength={tirets ? undefined : 1} className={`d-carnet__trait d-carnet__trait--${c}${tirets ? " d-carnet__trait--tirets" : ""}`} strokeWidth={e} opacity={o} />
);

/** Mention imprimée en tête de la page de droite : l’échelle du croquis qui domine. */
const teteCroquis = (n: number) => (n === 0 ? "CROQUIS" : n <= 3 ? "CROQUIS · 4 CARREAUX = 1 m" : n <= 6 ? "CROQUIS · 1 CARREAU = 25 m" : "CROQUIS · 1 CARREAU = 2 km");

function Croquis({ n }: { n: number }) {
  const g = useMemo(construire, []);
  const yv = yNiv(MESURE.valeur);
  const reduit1 = n >= 4, reduit2 = n >= 7;
  return (
    <svg className="d-carnet__croquis" viewBox="0 0 500 667" role="img" aria-label={`Croquis de terrain, étape ${n} sur ${DERNIERE} : ${ETAPES[n].lecture}`}>
      <defs>
        <clipPath id="carnet1-terre"><rect x={gx(0.4)} y={yNiv(5.45)} width={XE - 5 - gx(0.4)} height={Z0 + 16 - yNiv(5.45)} /></clipPath>
        <clipPath id="carnet1-eau"><path d={`M${XE + 36} ${yv + 3}H${gx(13.6)}V${Z0 + 23}L${XE + 36} ${Z0 + 17}Z`} /></clipPath>
        <clipPath id="carnet1-cadre"><rect x={F.x} y={F.y} width={F.l} height={F.h} /></clipPath>
        <clipPath id="carnet1-port"><path d={g.eauClip} transform={`translate(${F.x} ${F.y})`} clipRule="evenodd" /></clipPath>
        <clipPath id="carnet1-rcadre"><rect x={R.x} y={R.y} width={R.l} height={R.h} /></clipPath>
        <clipPath id="carnet1-fleuve"><path d={g.fleuveClip} transform={`translate(${R.x} ${R.y})`} clipRule="evenodd" /></clipPath>
      </defs>

      {/* 0 — le nombre seul */}
      {n === 0 && (
        <g className="d-carnet__dessin">
          <text x={gx(20)} y={gy(21)} className="d-carnet__lettre d-carnet__lettre--nombre" textAnchor="middle">{MESURE.valeurTexte}</text>
          <text x={gx(31)} y={gy(18.5)} className="d-carnet__lettre d-carnet__lettre--rouge" style={{ fontSize: 56 }}>?</text>
        </g>
      )}

      {/* ── croquis 1 : l’échelle et la marée (étapes 1 à 3) ; reporté en petit ensuite */}
      {n >= 1 && (
        <g className={"d-carnet__etude" + (reduit1 ? " d-carnet__etude--reduite" : "")} style={{ transform: reduit1 ? reduire(BOITE_1, CASE_1) : ENTIER }}>
          {/* 1 — l’échelle : une longueur, en mètres */}
          <g className="d-carnet__dessin">
            <Tr d={g.echelle} e={1.5} />
            <Tr d={g.grad} e={1.1} />
            {[0, 1, 2, 3, 4, 5, 6].map((m) => (
              <text key={m} x={XE + 19} y={yNiv(m) + 5} className="d-carnet__lettre">{m}</text>
            ))}
            <text x={XE + 17} y={yNiv(6) - 12} className="d-carnet__lettre">(m)</text>
            {n === 1 && (
              <>
                <Tr d={g.lecture} e={1.6} />
                <text x={XE + 58} y={yv + 8} className="d-carnet__lettre d-carnet__lettre--grand">{MESURE.valeurTexte} m</text>
              </>
            )}
          </g>

          {/* 2 — le niveau d’eau, au-dessus du zéro des cartes */}
          {n >= 2 && (
            <g className="d-carnet__dessin">
              <Tr d={g.quai} e={2} />
              <path d={g.terre} className="d-carnet__hach d-carnet__hach--graphite" clipPath="url(#carnet1-terre)" />
              <Tr d={g.fond} e={1.3} />
              <path d={g.eauGauge} className="d-carnet__hach d-carnet__hach--bleu" clipPath="url(#carnet1-eau)" />
              <Tr d={g.surface} c="bleu" e={2} />
              <Tr d={g.zero} tirets e={1.1} />
              <text x={gx(13.6)} y={Z0 + 44} className="d-carnet__lettre" textAnchor="end">zéro des cartes</text>
              <Tr d={g.coteNiv} e={1.2} />
              <text transform={`translate(${gx(12) - 6} ${(Z0 + yv) / 2}) rotate(-90)`} className="d-carnet__lettre d-carnet__lettre--grand" textAnchor="middle">{MESURE.valeurTexte} m</text>
              <text x={XE + 30} y={yv - 9} className="d-carnet__lettre d-carnet__lettre--bleu">niveau d’eau</text>
            </g>
          )}

          {/* 3 — la date et l’heure : un point sur la courbe de marée */}
          {n >= 3 && (
            <g className="d-carnet__dessin">
              <Tr d={g.axes} e={1.2} />
              <Tr d={g.tiques} e={1.1} />
              <Tr d={g.courbe} c="bleu" e={1.8} />
              <Tr d={g.rappelH} tirets e={1} />
              <Tr d={g.rappelV} tirets e={1} />
              <Tr d={g.pointMaree} e={1.8} />
              <text x={xHeure(0)} y={Z0 + 18} className="d-carnet__lettre d-carnet__lettre--petite" textAnchor="middle">0 h</text>
              <text x={xHeure(12)} y={Z0 + 18} className="d-carnet__lettre d-carnet__lettre--petite" textAnchor="middle">12 h</text>
              <text x={xHeure(24)} y={Z0 + 18} className="d-carnet__lettre d-carnet__lettre--petite" textAnchor="middle">24 h</text>
              <text x={xHeure(7.5)} y={Z0 + 19} className="d-carnet__lettre d-carnet__lettre--fort" textAnchor="middle">{MESURE.heure}</text>
              <text x={xHeure(13.2)} y={yNiv(5.5)} className="d-carnet__lettre" textAnchor="middle">{MESURE.date} — marée à Québec</text>
            </g>
          )}
        </g>
      )}

      {/* ── croquis 2 : le port (étapes 4 à 6) ; reporté en petit à l’étape 7 */}
      {n >= 4 && (
        <g className={"d-carnet__etude" + (reduit2 ? " d-carnet__etude--reduite" : "")} style={{ transform: reduit2 ? reduire(BOITE_2, CASE_2) : ENTIER }}>
          {/* 4 — un nom de lieu : croquis de situation */}
          <g className="d-carnet__dessin">
            <g clipPath="url(#carnet1-cadre)">
              <g clipPath="url(#carnet1-port)"><path d={g.eauPort} className="d-carnet__hach d-carnet__hach--bleu" /></g>
              <Tr d={g.rues} e={0.9} o={0.55} />
              <Tr d={g.rivage} c="bleu" e={1.8} />
            </g>
            <Tr d={g.cadrePort} e={1.3} />
            <Tr d={g.nord} e={1.3} />
            <text x={F.x + 18} y={F.y + 61} className="d-carnet__lettre d-carnet__lettre--petite" textAnchor="middle">N</text>
            <text x={F.x + 40} y={F.y + 30} className="d-carnet__lettre d-carnet__lettre--grand d-carnet__lettre--halo">Vieux-Québec</text>
            <text transform={`translate(${F.x + F.l - 104} ${F.y + F.h - 24}) rotate(-62)`} className="d-carnet__lettre d-carnet__lettre--bleu d-carnet__lettre--halo">fleuve Saint-Laurent</text>
            {n === 4 && (
              <>
                <Tr d={g.parIci} c="rouge" e={1.6} />
                <text x={g.S[0] - 38} y={g.S[1] - 26} textAnchor="end" className="d-carnet__lettre d-carnet__lettre--rouge d-carnet__lettre--halo">station : par ici ?</text>
              </>
            )}
          </g>

          {/* 5 — des coordonnées : un point… dans quel système ? */}
          {n >= 5 && (
            <g className="d-carnet__dessin">
              <Tr d={g.amorces} e={1.1} />
              <Tr d={g.rappelLat} tirets e={1} />
              <Tr d={g.rappelLon} tirets e={1} />
              <Tr d={g.croixS} e={2.2} />
              <text x={F.x - 6} y={g.S[1] + 4} className="d-carnet__lettre d-carnet__lettre--petite" textAnchor="end">{degres(stationVQ.lat, "lat")}</text>
              <text x={g.S[0] + 18} y={F.y + F.h + 18} className="d-carnet__lettre d-carnet__lettre--petite" textAnchor="end">{degres(stationVQ.lon, "lon")}</text>
              {n === 5 && (
                <>
                  {/* sans système de référence : la même latitude et la même longitude, lues en NAD27 */}
                  <Tr d={g.croixDoute} c="rouge" e={1.9} />
                  <Tr d={g.coteDoute} c="rouge" e={1.1} />
                  <text x={g.S27[0] + 12} y={g.S27[1] - 8} className="d-carnet__lettre d-carnet__lettre--rouge d-carnet__lettre--halo">ou ici ?</text>
                  <text x={(g.S[0] + g.S27[0]) / 2} y={g.S[1] + 42} textAnchor="middle" className="d-carnet__lettre d-carnet__lettre--rouge d-carnet__lettre--halo">{distanceLisible(AMBIGUITE_GEO.ecart)}</text>
                  <text x={gx(40)} y={gy(32.8)} className="d-carnet__lettre d-carnet__lettre--rouge" textAnchor="end">NAD83 ou NAD27 ? selon quel système ?</text>
                </>
              )}
            </g>
          )}

          {/* 6 — le système de référence */}
          {n >= 6 && (
            <g className="d-carnet__dessin">
              <Tr d={g.boiteRef} e={1.4} />
              <text x={(gx(21) + gx(40)) / 2} y={gy(31.3) + 17} className="d-carnet__lettre d-carnet__lettre--petite" textAnchor="middle">Réf. : NAD83 (SCRS) · EPSG:4617</text>
            </g>
          )}
        </g>
      )}

      {/* ── croquis 3 : le voisinage, cinq stations le long du fleuve (étape 7) */}
      {n >= 7 && (
        <g className="d-carnet__dessin">
          <g clipPath="url(#carnet1-rcadre)">
            <g clipPath="url(#carnet1-fleuve)"><path d={g.eauFleuve} className="d-carnet__hach d-carnet__hach--bleu d-carnet__hach--leger" /></g>
            <Tr d={g.rives} c="bleu" e={1.3} />
            <Tr d={g.flot} c="bleu" e={2} />
          </g>
          <Tr d={g.cadreFleuve} e={1.3} />
          {g.st.map(({ s, p, d }) => {
            const vq = s.id === stationVQ.id;
            const [dx, dy, ancre] = ETIQ[s.id] ?? [0, -11, "middle"];
            return (
              <g key={s.id}>
                <Tr d={d} e={vq ? 2.3 : 1.6} />
                <text x={p[0] + dx} y={p[1] + dy} textAnchor={ancre} className={"d-carnet__lettre d-carnet__lettre--halo " + (vq ? "d-carnet__lettre--grand" : "d-carnet__lettre--fort")}>
                  {nb(s.niveau, 2)}
                </text>
              </g>
            );
          })}
          <text x={R.x} y={R.y + R.h + 23} className="d-carnet__lettre d-carnet__lettre--fort">Le fleuve à {MESURE.heure} — niveaux en m, d’aval en amont :</text>
          {AVAL_AMONT.map((s, i) => (
            <text key={s.id} x={R.x + (i < 3 ? 0 : 218)} y={R.y + R.h + 46 + (i % 3) * 21} className={"d-carnet__lettre" + (s.id === stationVQ.id ? " d-carnet__lettre--fort" : "")}>
              {nomCourt(s.nom)} : {nb(s.niveau, 2)}
            </text>
          ))}
          <text x={R.x + 218} y={R.y + R.h + 46 + 2 * 21} className="d-carnet__lettre d-carnet__lettre--bleu">↙ la marée remonte</text>
        </g>
      )}

      {/* ── les reports : une légende à la main sous chaque croquis réduit (les cotes, elles, ne se réduisent pas) */}
      {reduit1 && (
        <g className="d-carnet__dessin">
          <Tr d={g.filet} e={0.9} o={0.7} />
          <text x={CASE_1.x} y={gy(49.7)} className="d-carnet__lettre">{MESURE.valeurTexte} m au-dessus du zéro, à {MESURE.heure}</text>
        </g>
      )}
      {reduit2 && (
        <g className="d-carnet__dessin">
          <text x={CASE_2.x} y={gy(49.7)} className="d-carnet__lettre">{MESURE.station} · NAD83 (SCRS)</text>
        </g>
      )}
    </svg>
  );
}

// ───────────────────────────────────────────── page de gauche : le relevé
interface CaseDef {
  cle: string;
  bande: number; // 0, 1, 2
  col: number; // 1, 3, 5 (deux colonnes imprimées chacune)
  entete: string;
  valeur: string;
  /** Étape à laquelle l’en-tête, puis la valeur, sont notés. */
  eEntete: number;
  eValeur: number;
}
const CASES: CaseDef[] = [
  { cle: "lecture", bande: 0, col: 1, entete: "Niveau d’eau", valeur: MESURE.valeurTexte, eEntete: 2, eValeur: 0 },
  { cle: "unite", bande: 0, col: 3, entete: "Unité", valeur: MESURE.unite, eEntete: 1, eValeur: 1 },
  { cle: "zero", bande: 0, col: 5, entete: "Mesuré depuis", valeur: "zéro des cartes", eEntete: 2, eValeur: 2 },
  { cle: "date", bande: 1, col: 1, entete: "Date", valeur: MESURE.date, eEntete: 3, eValeur: 3 },
  { cle: "heure", bande: 1, col: 3, entete: "Heure", valeur: `${MESURE.heure} ${MESURE.fuseau}`, eEntete: 3, eValeur: 3 },
  { cle: "station", bande: 1, col: 5, entete: "Station", valeur: MESURE.station, eEntete: 4, eValeur: 4 },
  { cle: "lat", bande: 2, col: 1, entete: "Latitude", valeur: degres(MESURE.lat, "lat"), eEntete: 5, eValeur: 5 },
  { cle: "lon", bande: 2, col: 3, entete: "Longitude", valeur: degres(MESURE.lon, "lon"), eEntete: 5, eValeur: 5 },
  { cle: "scr", bande: 2, col: 5, entete: "Syst. de référence", valeur: "NAD83 (SCRS)", eEntete: 6, eValeur: 6 },
];

// ───────────────────────────────────────────── la transcription : du carnet au fichier
// Ce qui est noté au crayon est saisi au clavier. La frappe n’est pas une copie : le point
// remplace la virgule, la date et l’heure fusionnent en ISO 8601, le signe remplace « O »,
// l’unité passe dans le nom du champ — et une case restée vide devient NULL.
const SAISI = {
  niveau: MESURE.valeur.toFixed(2),
  date: MESURE.dateISO.replace(/:00(?=[+-])/, ""),
  lat: MESURE.lat.toFixed(5),
  lon: MESURE.lon.toFixed(5),
  scr: `EPSG:${MESURE.scr.epsg}`,
};
const RANG_FICHIER = stations.findIndex((s) => s.id === stationVQ.id) + 1;

function enregistrement(n: number): { nom: string; valeur: string | null }[][] {
  return [
    [
      { nom: "station", valeur: n >= 4 ? MESURE.station : null },
      { nom: "date_heure", valeur: n >= 3 ? SAISI.date : null },
      { nom: n >= 2 ? "niveau_m" : n === 1 ? "?_m" : "?", valeur: SAISI.niveau },
    ],
    [
      { nom: "lat", valeur: n >= 5 ? SAISI.lat : null },
      { nom: "lon", valeur: n >= 5 ? SAISI.lon : null },
      { nom: "scr", valeur: n >= 6 ? SAISI.scr : null },
    ],
  ];
}
/** Ce que la frappe a changé à cette étape. */
const noteSaisie = (n: number): string =>
  [
    `${MESURE.valeurTexte} → ${SAISI.niveau} : point décimal ; champ sans nom`,
    `« ${MESURE.unite} » → ?_m : l’unité passe dans le nom du champ`,
    `« Niveau d’eau » → niveau_m : ni espace ni accent`,
    `${MESURE.date}, ${MESURE.heure} ${MESURE.fuseau} → ISO 8601, décalage UTC compris`,
    `un nom de lieu ne suffit pas : lat, lon et scr restent NULL`,
    `${degres(MESURE.lon, "lon")} → ${SAISI.lon} ; scr NULL : position à ${distanceLisible(AMBIGUITE_GEO.ecart)} près`,
    `NAD83 (SCRS) → ${SAISI.scr} : l’enregistrement est complet`,
    `ligne ${RANG_FICHIER} sur ${stations.length} du fichier : prête pour l’analyse`,
  ][n];

export function Exp1() {
  const [n, setN] = useState(0);
  const noter = () => setN((v) => Math.min(DERNIERE, v + 1));
  const gommer = () => setN((v) => Math.max(0, v - 1));
  const e = ETAPES[n];
  const suite = n < DERNIERE ? ETAPES[n + 1] : null;
  const fiche = enregistrement(n);
  const nuls = fiche.flat().filter((c) => c.valeur === null).length;

  // ↓ note la suite, ↑ gomme (hors des contrôles qui utilisent les flèches)
  useEffect(() => {
    const f = (ev: KeyboardEvent) => {
      if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
      const a = document.activeElement as HTMLElement | null;
      if (a && a.matches?.("[data-fleches], input, select, textarea")) return;
      // quand les pages sont empilées, ↑ ↓ font défiler le carnet
      const racine = document.querySelector(".d-carnet");
      if (racine && racine.scrollHeight > racine.clientHeight + 4) return;
      if (ev.key === "ArrowDown") { noter(); ev.preventDefault(); }
      else if (ev.key === "ArrowUp") { gommer(); ev.preventDefault(); }
    };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, []);

  const gauche = (
    <div className="d-carnet__corps">
      <h2 className="d-carnet__titre" style={case_(1, 1, 6)}>
        <Ecrit>I. {EXPERIENCES[1].titre}</Ecrit>
      </h2>
      <span className="d-carnet__marge" style={marge(3)} aria-hidden="true">
        <Ecrit>n° 1</Ecrit>
      </span>

      {CASES.map((c) => {
        const l = 2 + c.bande * 2;
        const enteteFait = n >= c.eEntete;
        const valeurFaite = n >= c.eValeur;
        const aNoter = !enteteFait && c.eEntete === n + 1;
        return (
          <div key={c.cle} className="d-carnet__case" style={case_(l, c.col, 2, 2)}>
            {aNoter && !valeurFaite ? (
              <button className="d-carnet__vide d-carnet__vide--case" onClick={noter} aria-label={`Noter : ${suite?.ajout ?? ""}`}>?</button>
            ) : (
              <>
                {enteteFait ? (
                  <span className="d-carnet__entete"><Ecrit>{c.entete}</Ecrit></span>
                ) : aNoter ? (
                  <button className="d-carnet__vide d-carnet__vide--entete" onClick={noter} aria-label={`Noter l’en-tête de la colonne : ${suite?.ajout ?? ""}`}>?</button>
                ) : (
                  <span className="d-carnet__entete" />
                )}
                {valeurFaite ? (
                  <span className={"d-carnet__valeur" + (c.cle === "lecture" ? " d-carnet__valeur--lecture" : "")}><Ecrit>{c.valeur}</Ecrit></span>
                ) : (
                  <span className="d-carnet__valeur" />
                )}
              </>
            )}
          </div>
        );
      })}

      <div className="d-carnet__notion" style={case_(8, 1, 6)} aria-live="polite">
        <Tampon key={e.id}>{e.concept}</Tampon>
      </div>
      <span className="d-carnet__marge" style={marge(8)} aria-hidden="true">
        <Ecrit key={n}>{n}/{DERNIERE}</Ecrit>
      </span>

      <p className="d-carnet__remarque" style={case_(9, 1, 6, 3)}>
        <Ecrit key={e.id} couleur="rouge" bloc>Rem. : {e.explication}</Ecrit>
      </p>

      <span className="d-carnet__marge" style={marge(12)} aria-hidden="true"><Ecrit>→</Ecrit></span>
      <p className="d-carnet__lecture" style={case_(12, 1, 6, 3)} aria-live="polite">
        <Ecrit key={e.id} bloc>« {e.lecture.replace(/\.$/, "")} »</Ecrit>
      </p>

      {/* le bordereau de saisie : la même ligne, telle qu’elle entre dans le fichier */}
      <section className="d-carnet__saisie" style={case_(15, 1, 6, 5)} aria-label="Transcription : la ligne du carnet, saisie dans le fichier stations.csv">
        <p className="d-carnet__saisie-tete">
          <b>SAISIE → stations.csv</b>
          <span>{n >= 6 ? "enregistrement complet" : `${nuls} champ${nuls > 1 ? "s" : ""} NULL sur 6`}</span>
        </p>
        <div className="d-carnet__fiche">
          {fiche.map((colonne, k) => (
            <dl key={k}>
              {colonne.map((c) => (
                <div key={c.nom.replace("?", "x")}>
                  <dt>{c.nom}</dt>
                  <dd className={c.valeur === null ? "d-carnet__nul" : undefined}>{c.valeur === null ? "NULL" : <Frappe key={c.valeur}>{c.valeur}</Frappe>}</dd>
                </div>
              ))}
            </dl>
          ))}
        </div>
        <p className="d-carnet__saisie-note" aria-live="polite">
          <Frappe key={n}>{noteSaisie(n)}</Frappe>
        </p>
      </section>

      <p className="d-carnet__question" style={case_(20, 1, 6)}>
        {suite ? (
          <>
            <span className="d-carnet__imprime">QUESTION SUIVANTE</span>
            <Ecrit key={suite.id} couleur="rouge">{suite.question}</Ecrit>
          </>
        ) : (
          <>
            <span className="d-carnet__imprime">RELEVÉ COMPLET</span>
            <Ecrit couleur="rouge">une donnée à référence spatiale.</Ecrit>
          </>
        )}
      </p>

      <p className="d-carnet__consigne d-carnet__consigne--clavier" style={case_(21, 1, 6)} aria-hidden="true">↓ noter · ↑ gommer · ← → pages</p>
      <div className="d-carnet__actions" style={case_(22, 1, 6)}>
        <button className="d-carnet__bouton d-carnet__bouton--suite" onClick={noter} disabled={!suite}>
          Noter la suite{suite ? ` : ${suite.ajout.toLowerCase()}` : ""}
        </button>
        <button className="d-carnet__bouton" onClick={gommer} disabled={n === 0}>Gommer</button>
      </div>
    </div>
  );

  return <Double folio={1} gauche={gauche} droite={<Croquis n={n} />} teteDroite={teteCroquis(n)} />;
}
