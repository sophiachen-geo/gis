/**
 * I. Une valeur prend son sens.
 * Page de gauche : une ligne de relevé dont seule la lecture « 4,38 » est écrite.
 * On remplit les en-têtes et les cases ; le croquis de droite s’enrichit d’autant.
 */
import { useEffect, useMemo, useState } from "react";
import { ETAPES, MESURE, EXPERIENCES, maree, nb, degres } from "../../core/content";
import { port, region, stations, stationVQ, vue, cadre, chemin } from "../../core/geo";
import { versPlan } from "../../core/geodesy";
import { Double, Ecrit, Tampon, case_, marge, gx, gy } from "./commun";
import { cadreMain, cercle, cote, croix, croquis, fleche, hachures, mainLevee, touche, trait, triangle, type P } from "./crayon";

const DERNIERE = ETAPES.length - 1;

// ───────────────────────────────────────────── géométrie du croquis (page de droite)
const Z0 = gy(15); // zéro des cartes
const PM = 23; // 2 carreaux = 1 m
const yNiv = (m: number) => Z0 - m * PM;
const XE = gx(5); // axe de l’échelle limnimétrique
const XH = gx(15); // 0 h de la courbe de marée (1 carreau = 1 h)
const xHeure = (h: number) => XH + h * 11.5;

// cadre du croquis du port
const F = { x: gx(7), y: gy(19), l: gx(40) - gx(7), h: gy(33) - gy(19) };
// cadre du croquis du fleuve
const R = { x: gx(0), y: gy(38), l: 0, h: gy(51) - gy(38) };
R.l = R.h * 1.974;

function construire() {
  // — échelle limnimétrique
  const echelle = cadreMain(XE - 5, yNiv(6), 10, 6 * PM, 11, 1.5);
  let grad = "";
  for (let m = 0; m <= 6; m += 0.5) grad += trait([XE + 5, yNiv(m)], [XE + (m % 1 === 0 ? 13 : 9), yNiv(m)], 20 + m * 4, 0.25);
  const quai = trait([gx(0.4), yNiv(5.45)], [XE - 5, yNiv(5.45)], 31, 0.5) + trait([XE - 5, yNiv(5.45)], [XE - 5, Z0 + 14], 32, 0.5);
  const terre = hachures(gx(0.4), yNiv(5.45), XE - 5 - gx(0.4), Z0 + 14 - yNiv(5.45), { angle: 48, espacement: 9, graine: 40, amp: 0.5 });
  const fond = mainLevee([[XE - 5, Z0 + 14], [gx(8), Z0 + 17], [gx(11), Z0 + 21], [gx(13.6), Z0 + 22]], { graine: 45, amp: 1 });
  const surface = mainLevee([[XE + 5, yNiv(MESURE.valeur)], [gx(8), yNiv(MESURE.valeur) - 0.8], [gx(11), yNiv(MESURE.valeur) + 0.8], [gx(13.6), yNiv(MESURE.valeur)]], { graine: 50, amp: 1.1, pas: 7 });
  const eauGauge = hachures(XE + 36, yNiv(MESURE.valeur) + 4, gx(13.6) - XE - 36, Z0 + 12 - yNiv(MESURE.valeur), { angle: -8, espacement: 8, graine: 60, amp: 0.7 });
  const zero = trait([XE - 5, Z0], [gx(13.6), Z0], 70, 0.4);
  const coteNiv = cote([gx(12), Z0], [gx(12), yNiv(MESURE.valeur)], 80);
  const lecture = fleche([XE + 46, yNiv(MESURE.valeur)], [XE + 15, yNiv(MESURE.valeur)], 90, 6);

  // — courbe de marée
  const axes = fleche([XH, Z0], [xHeure(24) + 9, Z0], 100, 5) + trait([XH, Z0 + 3], [XH, yNiv(5.2)], 101, 0.4);
  let tiques = "";
  for (let h = 0; h <= 24; h += 6) tiques += trait([xHeure(h), Z0 - 3], [xHeure(h), Z0 + 3], 110 + h, 0.2);
  const pts: P[] = [];
  for (let h = 0; h <= 24; h += 0.5) pts.push([xHeure(h), yNiv(maree(h))]);
  const courbe = mainLevee(pts, { graine: 120, amp: 0.55, pas: 12 });
  const pointMaree = cercle([xHeure(7.5), yNiv(MESURE.valeur)], 4.2, 130);
  const rappelH = trait([gx(13.6), yNiv(MESURE.valeur)], [xHeure(7.5) - 5, yNiv(MESURE.valeur)], 131, 0.3);
  const rappelV = trait([xHeure(7.5), yNiv(MESURE.valeur) + 5], [xHeure(7.5), Z0], 132, 0.3);

  // — croquis du port
  const k = F.l / 900;
  const vp = vue(cadre({ x: stationVQ.x + 150, y: stationVQ.y + 14 }, 900, F.l / F.h), F.l, F.h);
  const cadrePort = cadreMain(F.x, F.y, F.l, F.h, 200);
  const rivage = croquis(port.eau.flat(), vp, { graine: 210, ox: F.x, oy: F.y, tol: 0.9, amp: 0.7, ferme: true });
  const eauClip = port.eau.map((poly) => chemin(poly, vp, true)).join("");
  const eauPort = hachures(F.x, F.y, F.l, F.h, { angle: -28, espacement: 10.5, graine: 220, amp: 0.7 });
  const dansCadre = (t: number[]) => touche(t, vp.emprise);
  const rues = croquis([...port.rues.principale, ...port.rues.collectrice, ...port.rues.locale].filter(dansCadre), vp, { graine: 230, ox: F.x, oy: F.y, tol: 0.8, amp: 0.5 });
  const S: P = [F.x + vp.x(stationVQ.x), F.y + vp.y(stationVQ.y)];
  const nord = fleche([F.x + 16, F.y + 40], [F.x + 16, F.y + 12], 240, 6);
  const parIci = cercle([S[0] - 3, S[1] + 1], 21, 250);
  const croixS = croix(S, 6.5, 260);
  const rappelLat = trait([F.x, S[1]], [S[0] - 9, S[1]], 261, 0.3);
  const rappelLon = trait([S[0], S[1] + 9], [S[0], F.y + F.h], 262, 0.3);
  // amorces de graduation sur les bords du cadre : tous les 0,001° (latitude) et 0,002° (longitude)
  let amorces = "";
  for (let la = Math.ceil((stationVQ.lat - 0.0025) * 1000) / 1000; la < stationVQ.lat + 0.0025; la += 0.001) {
    const y = F.y + vp.y(versPlan({ lon: stationVQ.lon, lat: la }).N);
    if (y > F.y + 3 && y < F.y + F.h - 3) amorces += trait([F.x - 4, y], [F.x + 4, y], Math.round(la * 1e4), 0.15);
  }
  for (let lo = Math.ceil((stationVQ.lon - 0.004) * 500) / 500; lo < stationVQ.lon + 0.012; lo += 0.002) {
    const x = F.x + vp.x(versPlan({ lon: lo, lat: stationVQ.lat }).E);
    if (x > F.x + 3 && x < F.x + F.l - 3) amorces += trait([x, F.y + F.h - 4], [x, F.y + F.h + 4], Math.round(-lo * 1e4), 0.15);
  }
  const boiteRef = cadreMain(gx(23), gy(33.9), gx(40) - gx(23), 21, 270, 2);

  // — croquis du fleuve
  const vr = vue(cadre({ x: 333000, y: 5190800 }, 70000, R.l / R.h), R.l, R.h);
  const cadreFleuve = cadreMain(R.x, R.y, R.l, R.h, 300);
  const fleuve = region.eau[0];
  const rives = croquis(fleuve.anneaux, vr, { graine: 310, ox: R.x, oy: R.y, tol: 0.6, amp: 0.22, pas: 9, ferme: true });
  const fleuveClip = chemin(fleuve.anneaux, vr, true);
  const eauFleuve = hachures(R.x, R.y, R.l, R.h, { angle: 58, espacement: 4.6, graine: 320, amp: 0.4 });
  const st = stations.map((s, i) => {
    const p: P = [R.x + vr.x(s.x), R.y + vr.y(s.y)];
    return { s, p, d: triangle(p, 5, 330 + i * 5) };
  });
  // la marée remonte le fleuve : flèche d’aval (NE) vers l’amont (SO)
  const flot = fleche([R.x + vr.x(350500), R.y + vr.y(5195200)], [R.x + vr.x(339500), R.y + vr.y(5188800)], 360, 6);

  return { echelle, grad, quai, terre, fond, surface, eauGauge, zero, coteNiv, lecture, axes, tiques, courbe, pointMaree, rappelH, rappelV, k, cadrePort, rivage, eauClip, eauPort, rues, S, nord, parIci, croixS, rappelLat, rappelLon, amorces, boiteRef, cadreFleuve, rives, fleuveClip, eauFleuve, st, flot };
}

/** Décalage des étiquettes de niveau sur le croquis du fleuve. */
const ETIQ: Record<string, [number, number, "start" | "middle" | "end"]> = {
  neuville: [0, -9, "middle"],
  "saint-nicolas": [9, 6, "start"],
  "vieux-quebec": [-8, -8, "end"],
  lauzon: [9, 13, "start"],
  "saint-francois": [-9, 2, "end"],
};
export const nomCourt = (nom: string) => nom.replace(/ \(île d.Orléans\)/, " (Î.O.)").replace("Saint-", "St-");

/** Un coup de crayon : se trace à l’apparition (pathLength normalisé à 1). */
const Tr = ({ d, c = "graphite", e = 1.3, tirets = false, o }: { d: string; c?: "graphite" | "bleu" | "rouge"; e?: number; tirets?: boolean; o?: number }) => (
  <path d={d} pathLength={tirets ? undefined : 1} className={`d-carnet__trait d-carnet__trait--${c}${tirets ? " d-carnet__trait--tirets" : ""}`} strokeWidth={e} opacity={o} />
);

function Croquis({ n }: { n: number }) {
  const g = useMemo(construire, []);
  const yv = yNiv(MESURE.valeur);
  return (
    <svg className="d-carnet__croquis" viewBox="0 0 500 667" role="img" aria-label={`Croquis de terrain, étape ${n} sur ${DERNIERE} : ${ETAPES[n].lecture}`}>
      <defs>
        <clipPath id="carnet1-terre"><rect x={gx(0.4)} y={yNiv(5.45)} width={XE - 5 - gx(0.4)} height={Z0 + 14 - yNiv(5.45)} /></clipPath>
        <clipPath id="carnet1-eau"><path d={`M${XE + 36} ${yv + 3}H${gx(13.6)}V${Z0 + 20}L${XE + 36} ${Z0 + 15}Z`} /></clipPath>
        <clipPath id="carnet1-cadre"><rect x={F.x} y={F.y} width={F.l} height={F.h} /></clipPath>
        <clipPath id="carnet1-port"><path d={g.eauClip} transform={`translate(${F.x} ${F.y})`} clipRule="evenodd" /></clipPath>
        <clipPath id="carnet1-rcadre"><rect x={R.x} y={R.y} width={R.l} height={R.h} /></clipPath>
        <clipPath id="carnet1-fleuve"><path d={g.fleuveClip} transform={`translate(${R.x} ${R.y})`} clipRule="evenodd" /></clipPath>
      </defs>

      {/* 0 — le nombre seul */}
      {n === 0 && (
        <g className="d-carnet__dessin">
          <text x={gx(20)} y={gy(24)} className="d-carnet__lettre d-carnet__lettre--nombre" textAnchor="middle">{MESURE.valeurTexte}</text>
          <text x={gx(29.5)} y={gy(22)} className="d-carnet__lettre d-carnet__lettre--rouge" style={{ fontSize: 44 }}>?</text>
        </g>
      )}

      {/* 1 — l’échelle : une longueur, en mètres */}
      {n >= 1 && (
        <g className="d-carnet__dessin">
          <Tr d={g.echelle} e={1.4} />
          <Tr d={g.grad} e={1} />
          {[0, 1, 2, 3, 4, 5, 6].map((m) => (
            <text key={m} x={XE + 17} y={yNiv(m) + 4} className="d-carnet__lettre d-carnet__lettre--petite">{m}</text>
          ))}
          <text x={XE + 15} y={yNiv(6) - 9} className="d-carnet__lettre d-carnet__lettre--petite">(m)</text>
          {n === 1 && (
            <>
              <Tr d={g.lecture} e={1.5} />
              <text x={XE + 50} y={yv + 6} className="d-carnet__lettre d-carnet__lettre--fort">{MESURE.valeurTexte} m</text>
            </>
          )}
        </g>
      )}

      {/* 2 — le niveau d’eau, au-dessus du zéro des cartes */}
      {n >= 2 && (
        <g className="d-carnet__dessin">
          <Tr d={g.quai} e={1.9} />
          <path d={g.terre} className="d-carnet__hach d-carnet__hach--graphite" clipPath="url(#carnet1-terre)" />
          <Tr d={g.fond} e={1.3} />
          <path d={g.eauGauge} className="d-carnet__hach d-carnet__hach--bleu" clipPath="url(#carnet1-eau)" />
          <Tr d={g.surface} c="bleu" e={1.8} />
          <Tr d={g.zero} tirets e={1} />
          <text x={gx(13.6)} y={Z0 + 36} className="d-carnet__lettre d-carnet__lettre--petite" textAnchor="end">zéro des cartes</text>
          <Tr d={g.coteNiv} e={1.1} />
          <text transform={`translate(${gx(12) - 5} ${(Z0 + yv) / 2}) rotate(-90)`} className="d-carnet__lettre d-carnet__lettre--fort" textAnchor="middle">{MESURE.valeurTexte} m</text>
          <text x={XE + 28} y={yv - 7} className="d-carnet__lettre d-carnet__lettre--bleu" style={{ fontSize: 13.5 }}>niveau d’eau</text>
        </g>
      )}

      {/* 3 — la date et l’heure : un point sur la courbe de marée */}
      {n >= 3 && (
        <g className="d-carnet__dessin">
          <Tr d={g.axes} e={1.1} />
          <Tr d={g.tiques} e={1} />
          <Tr d={g.courbe} c="bleu" e={1.6} />
          <Tr d={g.rappelH} tirets e={0.9} />
          <Tr d={g.rappelV} tirets e={0.9} />
          <Tr d={g.pointMaree} e={1.6} />
          <text x={xHeure(0)} y={Z0 + 15} className="d-carnet__lettre d-carnet__lettre--petite" textAnchor="middle">0 h</text>
          <text x={xHeure(12)} y={Z0 + 15} className="d-carnet__lettre d-carnet__lettre--petite" textAnchor="middle">12 h</text>
          <text x={xHeure(24)} y={Z0 + 15} className="d-carnet__lettre d-carnet__lettre--petite" textAnchor="middle">24 h</text>
          <text x={xHeure(7.5)} y={Z0 + 16} className="d-carnet__lettre d-carnet__lettre--fort" textAnchor="middle">{MESURE.heure}</text>
          <text x={xHeure(13.5)} y={yNiv(5.35)} className="d-carnet__lettre" textAnchor="middle">{MESURE.date} — marée à Québec</text>
        </g>
      )}

      {/* 4 — un nom de lieu : croquis de situation */}
      {n >= 4 && (
        <g className="d-carnet__dessin">
          <g clipPath="url(#carnet1-cadre)">
            <g clipPath="url(#carnet1-port)"><path d={g.eauPort} className="d-carnet__hach d-carnet__hach--bleu" /></g>
            <Tr d={g.rues} e={0.9} o={0.55} />
            <Tr d={g.rivage} c="bleu" e={1.7} />
          </g>
          <Tr d={g.cadrePort} e={1.2} />
          <Tr d={g.nord} e={1.2} />
          <text x={F.x + 16} y={F.y + 53} className="d-carnet__lettre d-carnet__lettre--petite" textAnchor="middle">N</text>
          <text x={F.x + 36} y={F.y + 27} className="d-carnet__lettre d-carnet__lettre--fort d-carnet__lettre--halo">Vieux-Québec</text>
          <text transform={`translate(${F.x + F.l - 96} ${F.y + F.h - 22}) rotate(-58)`} className="d-carnet__lettre d-carnet__lettre--bleu d-carnet__lettre--halo">fleuve Saint-Laurent</text>
          {n === 4 && (
            <>
              <Tr d={g.parIci} c="rouge" e={1.5} />
              <text x={g.S[0] + 26} y={g.S[1] - 14} className="d-carnet__lettre d-carnet__lettre--rouge d-carnet__lettre--halo">station : par ici</text>
            </>
          )}
        </g>
      )}

      {/* 5 — des coordonnées : un point */}
      {n >= 5 && (
        <g className="d-carnet__dessin">
          <Tr d={g.amorces} e={1} />
          <Tr d={g.rappelLat} tirets e={0.9} />
          <Tr d={g.rappelLon} tirets e={0.9} />
          <Tr d={g.croixS} e={2} />
          <text x={F.x - 6} y={g.S[1] + 4} className="d-carnet__lettre d-carnet__lettre--petite" textAnchor="end">{degres(stationVQ.lat, "lat")}</text>
          <text x={g.S[0]} y={F.y + F.h + 16} className="d-carnet__lettre d-carnet__lettre--petite" textAnchor="middle">{degres(stationVQ.lon, "lon")}</text>
          {n === 5 && <text x={gx(32.2)} y={gy(35.3)} className="d-carnet__lettre d-carnet__lettre--rouge" textAnchor="middle">selon quel système ?</text>}
        </g>
      )}

      {/* 6 — le système de référence */}
      {n >= 6 && (
        <g className="d-carnet__dessin">
          <Tr d={g.boiteRef} e={1.3} />
          <text x={(gx(23) + gx(40)) / 2} y={gy(33.9) + 15} className="d-carnet__lettre d-carnet__lettre--petite" style={{ fontSize: 11.8 }} textAnchor="middle">Réf. : NAD83 (SCRS) · EPSG:4617</text>
        </g>
      )}

      {/* 7 — le voisinage : cinq stations le long du fleuve */}
      {n >= 7 && (
        <g className="d-carnet__dessin">
          <g clipPath="url(#carnet1-rcadre)">
            <g clipPath="url(#carnet1-fleuve)"><path d={g.eauFleuve} className="d-carnet__hach d-carnet__hach--bleu" /></g>
            <Tr d={g.rives} c="bleu" e={0.9} />
            <Tr d={g.flot} c="bleu" e={1.3} />
          </g>
          <Tr d={g.cadreFleuve} e={1.2} />
          {g.st.map(({ s, p, d }) => {
            const vq = s.id === stationVQ.id;
            const [dx, dy, ancre] = ETIQ[s.id] ?? [0, -9, "middle"];
            return (
              <g key={s.id}>
                <Tr d={d} e={vq ? 2 : 1.4} />
                <text x={p[0] + dx} y={p[1] + dy} textAnchor={ancre} className={"d-carnet__lettre d-carnet__lettre--halo " + (vq ? "d-carnet__lettre--fort" : "d-carnet__lettre--petite")}>
                  {nb(s.niveau, 2)}
                </text>
              </g>
            );
          })}
          <text x={R.x + 2} y={R.y - 6} className="d-carnet__lettre">Le fleuve à {MESURE.heure} (niveaux en m)</text>
          {g.st.map(({ s }, i) => (
            <text key={s.id} x={R.x + R.l + 10} y={R.y + 15 + i * 22} className={"d-carnet__lettre " + (s.id === stationVQ.id ? "d-carnet__lettre--fort" : "d-carnet__lettre--petite")}>
              {nomCourt(s.nom)} : {nb(s.niveau, 2)}
            </text>
          ))}
          <text x={R.x + R.l + 10} y={R.y + 15 + 5 * 22 + 4} className="d-carnet__lettre d-carnet__lettre--bleu d-carnet__lettre--petite">↙ la marée remonte</text>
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

export function Exp1() {
  const [n, setN] = useState(0);
  const noter = () => setN((v) => Math.min(DERNIERE, v + 1));
  const gommer = () => setN((v) => Math.max(0, v - 1));
  const e = ETAPES[n];
  const suite = n < DERNIERE ? ETAPES[n + 1] : null;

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

      <div className="d-carnet__notion" style={case_(9, 1, 6)} aria-live="polite">
        <Tampon key={e.id}>{e.concept}</Tampon>
      </div>
      <span className="d-carnet__marge" style={marge(9)} aria-hidden="true">
        <Ecrit key={n}>{n}/{DERNIERE}</Ecrit>
      </span>

      <p className="d-carnet__remarque" style={case_(10, 1, 6, 4)}>
        <Ecrit key={e.id} couleur="rouge" bloc>Rem. : {e.explication}</Ecrit>
      </p>

      <span className="d-carnet__marge" style={marge(14)} aria-hidden="true"><Ecrit>→</Ecrit></span>
      <p className="d-carnet__lecture" style={case_(14, 1, 6, 4)} aria-live="polite">
        <Ecrit key={e.id} bloc>« {e.lecture.replace(/\.$/, "")} »</Ecrit>
      </p>

      <p className="d-carnet__question" style={case_(19, 1, 6)}>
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

      <div className="d-carnet__actions" style={case_(21, 1, 6, 2)}>
        <button className="d-carnet__bouton d-carnet__bouton--plein" onClick={noter} disabled={!suite}>
          Noter la suite{suite ? ` : ${suite.ajout.toLowerCase()}` : ""}
        </button>
        <button className="d-carnet__bouton" onClick={gommer} disabled={n === 0}>Gommer</button>
        <span className="d-carnet__aide" aria-hidden="true">↓ noter · ↑ gommer · ← → pages</span>
      </div>
    </div>
  );

  return <Double folio={1} gauche={gauche} droite={<Croquis n={n} />} teteDroite="CROQUIS · 2 CARREAUX = 1 m" />;
}
