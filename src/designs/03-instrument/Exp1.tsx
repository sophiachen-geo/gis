/**
 * Expérience 1 — on monte des échelles sur l’instrument, une à une.
 * Étapes 0 à 4 : la feuille porte une COUPE (échelle limnimétrique, niveau, courbe de marée) ;
 * la règle de gauche devient l’échelle des niveaux, celle du haut l’échelle des heures.
 * Étapes 5 et 6 : la feuille passe en PLAN, à l’échelle du quai ; les règles sont graduées en
 * longitude et en latitude, à la seconde d’arc. Sans système de référence, la même latitude et
 * la même longitude désignent deux points distants de 36 m : deux aiguilles.
 * Étape 7 : plan de la région, cinq stations. Dans les trois plans, l’aiguille se déplace.
 */
import { useId, useMemo, useState } from "react";
import { ETAPES, EXPERIENCES, MAREE, MESURE, VALEUR, distanceLisible, dms, maree, nb, type EtapeId } from "../../core/content";
import { dansEauPort, stations, stationVQ, vue, type Emprise } from "../../core/geo";
import { depuisPlan, distance, lireGeo, versPlan } from "../../core/geodesy";
import { Table, useLit, type Geometrie, type Rail } from "./Table";
import { Crans, EchelleGraphique, Lecture } from "./Pieces";
import { FondPort, FondRegion, Station, boitesStations } from "./Cartes";
import { arcTexte, borne, contenir, fenetre, heureTexte, pasArc, pasMinutes } from "./outils";

const AXE_H: [number, number] = [-9.1, 24.6]; // heures ; la coupe du quai occupe la zone « avant 0 h »
const AXE_N: [number, number] = [-0.7, 6.6]; // mètres
const HEURE = 7.5;
const STATIONS_EMPRISE: Emprise = { xmin: 299500, xmax: 366500, ymin: 5169500, ymax: 5211500 };
const ANCRES: Record<string, "debut" | "fin"> = { "neuville": "debut", "saint-nicolas": "debut", "vieux-quebec": "fin", "lauzon": "debut", "saint-francois": "fin" };
const STATION = { x: stationVQ.x, y: stationVQ.y };
/** Noms gravés sur les plaques de lecture (une ligne, lisibles de loin). */
const NOM_COURT: Partial<Record<EtapeId, string>> = { unite: "Unité", grandeur: "Grandeur", temps: "Date, heure", lieu: "Lieu", coordonnees: "Coordonnées", scr: "Système", contexte: "Voisinage" };

export function Exp1({ e }: { e: number }) {
  const [etape, setEtape] = useState(0);
  const [niveau, setNiveau] = useState(VALEUR);
  const [heure, setHeure] = useState(HEURE);
  const [pos, setPos] = useState(STATION);
  const E = ETAPES[etape];
  const plan = etape >= 5;
  const quai = etape === 5 || etape === 6; // plan à l’échelle du quai
  // Largeur de la règle de gauche : ce qu’il faut pour lire ses chiffres droits.
  const [refTable, lit] = useLit(e, 1, 1, plan ? (quai ? 116 : 78) : 40);
  const l = Math.max(1, lit.l), h = Math.max(1, lit.h);
  const vTxt = nb(niveau, 2), hTxt = heureTexte(heure);
  /** Les textes communs citent 4,38 et 7 h 30 : on y reporte les réglages en cours. */
  const vivant = (s: string) => s.replaceAll(MESURE.valeurTexte, vTxt).replaceAll("7\u00a0h\u00a030", hTxt.replaceAll(" ", "\u00a0")).replaceAll("7 h 30", hTxt);

  const changerEtape = (n: number) => {
    // En revenant à l’échelle du quai, une aiguille partie au loin est ramenée sur la station.
    if ((n === 5 || n === 6) && (Math.abs(pos.x - STATION.x) > 220 || Math.abs(pos.y - STATION.y) > 150)) setPos(STATION);
    setEtape(n);
  };

  // ── montage « coupe »
  const pxParM = lit.h / (AXE_N[1] - AXE_N[0]);
  const pxParH = lit.l / (AXE_H[1] - AXE_H[0]);
  const railNiveau: Rail = {
    echelles: [
      {
        ton: "blanc",
        titre: etape >= 2 ? "Niveau d’eau · mètres" : etape >= 1 ? "Longueur · mètres" : "Règle nue",
        court: etape >= 2 ? "Niveau · m" : etape >= 1 ? "Mètres" : "Règle nue",
        alerte: etape === 0 ? "unité ?" : undefined,
        de: (u) => u,
        vers: (v) => v,
        ...(pxParM >= 56 ? { mineur: 0.1, parMoyen: 5, parMajeur: 10 } : { mineur: 0.5, parMajeur: 2 }),
        texte: (v) => nb(v),
        domaine: [0, 6],
        muette: etape === 0,
      },
    ],
    curseur: {
      u: niveau,
      // Tant que la valeur est seule sur la feuille, elle s’écrit en grand contre l’index : pas de plaquette.
      lecture: etape <= 2 ? "" : `${vTxt} m`,
      nom: etape >= 2 ? "Niveau d’eau" : "Valeur",
      valeurTexte: etape >= 1 ? `${vTxt} mètres` : vTxt,
      min: 0,
      max: 6,
      pas: 0.01,
      grandPas: 0.5,
      surChange: (u) => setNiveau(Math.round(u * 100) / 100),
    },
  };
  const railHeure: Rail =
    etape >= 3
      ? {
          echelles: [
            {
              ton: "blanc",
              titre: `Heure (${MESURE.fuseau}) · ${MESURE.date}`,
              court: `Heure · ${MESURE.date}`,
              de: (u) => u,
              vers: (v) => v,
              ...(pxParH >= 22 ? { mineur: 0.5, parMoyen: 2, parMajeur: 6 } : { mineur: 1, parMajeur: 6 }),
              texte: (v) => `${Math.round(v)} h`,
              domaine: [0, 24],
            },
          ],
          curseur: {
            u: heure,
            lecture: hTxt,
            nom: "Heure de la mesure",
            valeurTexte: `${hTxt}, niveau ${nb(maree(heure), 2)} mètres`,
            min: 0,
            max: 24,
            pas: 1 / 12,
            grandPas: 1,
            // Lien fonctionnel : déplacer l’heure fait suivre le niveau le long de la courbe de marée.
            surChange: (u) => { const hh = Math.round(u * 12) / 12; setHeure(hh); setNiveau(Math.round(maree(hh) * 100) / 100); },
          },
        }
      : { echelles: [{ ton: "blanc", titre: "Règle libre", sourd: true, de: (u) => u, vers: (v) => v, mineur: 1, parMajeur: 1, texte: String, muette: true }] };

  // ── montage « plan » : au quai (étapes 5 et 6), puis à la région (étape 7)
  const emprise = useMemo(
    () => (quai ? fenetre(STATION.x + 58, STATION.y + 6, l / (1.45 * e), l, h) : lit.l > 60 && lit.h > 60 ? contenir(STATIONS_EMPRISE, l, h) : STATIONS_EMPRISE),
    [quai, l, h, e, lit.l, lit.h],
  );
  const v = useMemo(() => vue(emprise, l, h, "contain"), [emprise, l, h]);
  const marge = 12 / v.k;
  const bornes = { xmin: emprise.xmin + marge, xmax: emprise.xmax - marge, ymin: emprise.ymin + marge, ymax: emprise.ymax - marge };
  const P = { x: borne(pos.x, bornes.xmin, bornes.xmax), y: borne(pos.y, bornes.ymin, bornes.ymax) };
  const surStation = Math.abs(P.x - STATION.x) < 0.05 && Math.abs(P.y - STATION.y) < 0.05;
  // Ce que lit l’aiguille : une latitude et une longitude. Lues en NAD83, c’est le point visé ;
  // lues en NAD27, les MÊMES nombres désignent un autre point (grille NTv2).
  const geoP = surStation ? { lon: stationVQ.lon, lat: stationVQ.lat } : depuisPlan({ E: P.x, N: P.y });
  const geo27 = lireGeo(geoP, "NAD27");
  const p27 = versPlan(geo27);
  const ecart = distance(geoP, geo27);
  const axes = useMemo(
    () => ({
      lonA: depuisPlan({ E: emprise.xmin, N: P.y }).lon, lonB: depuisPlan({ E: emprise.xmax, N: P.y }).lon,
      latA: depuisPlan({ E: P.x, N: emprise.ymin }).lat, latB: depuisPlan({ E: P.x, N: emprise.ymax }).lat,
    }),
    [emprise, P.x, P.y],
  );
  const sys = etape >= 6 ? MESURE.scr.datumNom : null;
  const dec = quai ? 1 : 0; // au quai, on lit le dixième de seconde
  const pasPlan = quai ? 1 : 100, grandPlan = quai ? 50 : 5000;
  const arr = (u: number) => (quai ? Math.round(u * 10) / 10 : Math.round(u));
  const gLon = quai ? pasArc(l / ((axes.lonB - axes.lonA) * 3600), 124 * e) : { ...pasMinutes(l / ((axes.lonB - axes.lonA) * 60), 86 * e), secondes: false };
  const gLat = quai ? pasArc(h / ((axes.latB - axes.latA) * 3600), 64 * e) : { ...pasMinutes(h / ((axes.latB - axes.latA) * 60), 64 * e), secondes: false };
  const railLon: Rail = {
    echelles: [
      {
        ton: "blanc",
        titre: sys ? `Longitude ouest · ${sys}` : "Longitude ouest",
        court: sys ? `Long. O · ${sys}` : "Long. O",
        alerte: sys ? undefined : "système ?",
        de: (u) => axes.lonA + ((u - emprise.xmin) * (axes.lonB - axes.lonA)) / (emprise.xmax - emprise.xmin),
        vers: (val) => emprise.xmin + ((val - axes.lonA) * (emprise.xmax - emprise.xmin)) / (axes.lonB - axes.lonA),
        mineur: gLon.mineur, parMoyen: gLon.parMoyen, parMajeur: gLon.parMajeur,
        texte: (val) => arcTexte(val, gLon.secondes),
        texteCourt: (val) => arcTexte(val, gLon.secondes, true),
      },
    ],
    curseur: { u: P.x, lecture: dms(geoP.lon, "lon", dec), nom: "Longitude de l’aiguille", valeurTexte: dms(geoP.lon, "lon", dec), min: bornes.xmin, max: bornes.xmax, pas: pasPlan, grandPas: grandPlan, surChange: (u) => setPos({ x: arr(u), y: P.y }) },
  };
  const railLat: Rail = {
    echelles: [
      {
        ton: "blanc",
        titre: sys ? `Latitude nord · ${sys}` : "Latitude nord",
        court: sys ? `Lat. N · ${sys}` : "Lat. N",
        alerte: sys ? undefined : "système ?",
        de: (u) => axes.latA + ((u - emprise.ymin) * (axes.latB - axes.latA)) / (emprise.ymax - emprise.ymin),
        vers: (val) => emprise.ymin + ((val - axes.latA) * (emprise.ymax - emprise.ymin)) / (axes.latB - axes.latA),
        mineur: gLat.mineur, parMoyen: gLat.parMoyen, parMajeur: gLat.parMajeur,
        texte: (val) => arcTexte(val, gLat.secondes),
        texteCourt: (val) => arcTexte(val, gLat.secondes, true),
      },
    ],
    curseur: { u: P.y, lecture: dms(geoP.lat, "lat", dec), nom: "Latitude de l’aiguille", valeurTexte: dms(geoP.lat, "lat", dec), min: bornes.ymin, max: bornes.ymax, pas: pasPlan, grandPas: grandPlan, surChange: (u) => setPos({ x: P.x, y: arr(u) }) },
  };

  const long = vivant(E.lecture).length;
  const deplace = Math.abs(niveau - VALEUR) > 0.004 || Math.abs(heure - HEURE) > 0.01 || (plan && !surStation);
  const revenir = () => { setNiveau(VALEUR); setHeure(HEURE); setPos(STATION); };
  const milieu = (x: number, y: number) => (dansEauPort(x, y) ? "dans le fleuve" : "sur la terre ferme");

  return (
    <>
      <header className="i-tete">
        <h1>{EXPERIENCES[1].titre}</h1>
        <p className="i-tete__geste">{plan ? "Tirez un chariot ou l’aiguille : les règles lisent sa position." : etape >= 3 ? "Tirez l’heure : le niveau suit la marée." : "Tirez le chariot de gauche : la valeur suit."}</p>
      </header>

      <div className="i-zone">
        {plan ? (
          <Table
            refTable={refTable}
            lit={lit}
            e={e}
            axeX={[emprise.xmin, emprise.xmax]}
            axeY={[emprise.ymin, emprise.ymax]}
            haut={railLon}
            gauche={railLat}
            pointille={etape === 5}
            second={etape === 5 ? { ux: p27.E, uy: p27.N, hors: distanceLisible(ecart) } : null}
            cote={etape === 5 ? distanceLisible(ecart) : null}
            marques={etape === 5 ? { premier: "si NAD83", second: "si NAD27" } : undefined}
            surLit={(ux, uy) => setPos({ x: arr(borne(ux, bornes.xmin, bornes.xmax)), y: arr(borne(uy, bornes.ymin, bornes.ymax)) })}
            etiquette={`Plan ${quai ? "du quai, à Québec" : "de la région de Québec"}. L’aiguille est à ${dms(geoP.lat, "lat", dec)}, ${dms(geoP.lon, "lon", dec)}${sys ? `, dans le système ${sys}` : `, système de référence non précisé : deux positions possibles, à ${distanceLisible(ecart)} l’une de l’autre`}.`}
          >
            {() => <Plan v={v} e={e} etape={etape} quai={quai} valeur={`${vTxt} m`} />}
          </Table>
        ) : (
          <Table
            refTable={refTable}
            lit={lit}
            e={e}
            axeX={AXE_H}
            axeY={AXE_N}
            haut={railHeure}
            gauche={railNiveau}
            surLit={(_, uy) => setNiveau(Math.round(Math.min(6, Math.max(0, uy)) * 100) / 100)}
            etiquette={etape >= 2 ? `Coupe d’un quai : l’eau atteint ${vTxt} mètres sur l’échelle limnimétrique${etape >= 3 ? `, à ${hTxt}` : ""}.` : `Une valeur, ${vTxt}, repérée sur une règle${etape >= 1 ? " graduée en mètres" : " sans graduation"}.`}
            dessus={(g) => <Drapeau g={g} e={e} etape={etape} niveau={niveau} heure={heure} texte={vTxt} />}
          >
            {(g) => <Coupe g={g} e={e} etape={etape} niveau={niveau} />}
          </Table>
        )}
      </div>

      <div className="i-regl">
        <Crans
          titre={`Étape ${etape} sur ${ETAPES.length - 1} · on monte : ${E.ajout.toLowerCase()}`}
          large
          options={ETAPES.map((s, i) => ({ cle: i, label: String(i), aria: `Étape ${i} : ${s.ajout}` }))}
          valeur={etape}
          surChange={changerEtape}
        />
        <div className="i-regl__boutons">
          {deplace && <button type="button" className="i-bouton" onClick={revenir}>{plan ? "Revenir à la station" : `Revenir à ${MESURE.valeurTexte}`}</button>}
          <button type="button" className="i-bouton i-bouton--plein" onClick={() => changerEtape(Math.min(ETAPES.length - 1, etape + 1))} disabled={etape === ETAPES.length - 1}>
            Étape suivante
          </button>
        </div>
      </div>

      <section className="i-lect" aria-label="Lectures et notice">
        {/* 1. ce que la main règle : la valeur, telle qu’elle s’écrit à ce stade */}
        <div className="i-reglage">
          <span className="i-cap">Réglé · la valeur, telle qu’elle s’écrit</span>
          <p className={"i-afficheur" + (long <= 6 ? " i-afficheur--xl" : long <= 9 ? " i-afficheur--l" : long <= 26 ? " i-afficheur--m" : long <= 70 ? " i-afficheur--s" : " i-afficheur--xs")}>{vivant(E.lecture)}</p>
          {plan && (
            <>
              <span className="i-cap i-reglage__sep">Aiguille · latitude, longitude</span>
              <p className="i-reglage__geo">
                <span>{dms(geoP.lat, "lat", dec)}</span>
                <span>{dms(geoP.lon, "lon", dec)}</span>
              </p>
            </>
          )}
          {etape === 5 && (
            <small className="i-reglage__alerte">
              Système ? Lus en NAD83, ces nombres tombent {milieu(P.x, P.y)} ; lus en NAD27, {distanceLisible(ecart)} plus à l’est, {milieu(p27.E, p27.N)}.
            </small>
          )}
        </div>
        {/* 2. ce que l’instrument lit : une plaque par échelle montée */}
        {etape >= 1 && (
          <dl className="i-lectures i-lectures--pile">
            {ETAPES.slice(1, etape + 1).map((s, i) => (
              <Lecture key={s.id} nom={NOM_COURT[s.id] ?? s.ajout} courant={i + 1 === etape}>
                {vivant(s.fragment)}
              </Lecture>
            ))}
          </dl>
        )}
        {/* 3. la notice */}
        <div className="i-notice">
          <span className="i-cap">Notice · {E.concept}</span>
          <p className="i-notice__question">{E.question}</p>
          <p>{E.explication}</p>
        </div>
      </section>
    </>
  );
}

/** La coupe : quai, échelle limnimétrique, eau, zéro des cartes, courbe de marée. */
function Coupe({ g, e, etape, niveau }: { g: Geometrie; e: number; etape: number; niveau: number }) {
  const { l, h } = g;
  const id = useId().replace(/[^a-zA-Z0-9]/g, "");
  const courbe = useMemo(() => {
    let d = "";
    for (let i = 0; i <= 240; i++) d += (i ? "L" : "M") + g.x(i / 10).toFixed(1) + " " + g.y(maree(i / 10)).toFixed(1);
    return d;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [l, h]);
  if (etape < 2) return null;
  const x0 = g.x(0);
  const qx = Math.max(34 * e, x0 * 0.56);
  const yN = g.y(niveau), yQ = g.y(6.2), yZ = g.y(0);
  const sx = qx + 3 * e, sw = 13 * e;
  const fin = (g.y(0) - g.y(6)) / 60 >= 3.2;
  let mire = "";
  for (let k = 0; k <= 60; k += fin ? 1 : 5) {
    const y = g.y(k / 10).toFixed(1);
    mire += `M${sx} ${y}h${(k % 10 === 0 ? sw : k % 5 === 0 ? sw * 0.62 : sw * 0.34).toFixed(1)}`;
  }
  const fs = 13 * e;
  const tPM = MAREE.heurePleineMer, tBM = tPM + 6.21;
  const large = qx >= 12.5 * fs * 0.8;
  return (
    <g className="i-coupe">
      <defs>
        <pattern id={`h${id}`} patternUnits="userSpaceOnUse" width={7 * e} height={7 * e} patternTransform="rotate(45)">
          <line x1="0" y1="0" x2="0" y2={7 * e} />
        </pattern>
      </defs>
      <rect className="i-coupe__eau" x={qx} y={yN} width={l - qx} height={Math.max(0, h - yN)} />
      <path className="i-coupe__zero" d={`M${qx} ${yZ}H${l}`} />
      <text className="i-coupe__note" x={l - 8 * e} y={yZ + fs + 5 * e} textAnchor="end" fontSize={fs}>ZÉRO DES CARTES</text>
      {etape >= 3 && (
        <>
          <path className="i-coupe__courbe" d={courbe} />
          <path className="i-coupe__repere" d={`M${g.x(tPM)} ${g.y(MAREE.pleineMer) - 5 * e}v${-9 * e}M${g.x(tBM)} ${g.y(MAREE.basseMer) + 5 * e}v${9 * e}`} />
          <text className="i-coupe__note" x={g.x(tPM) + 7 * e} y={g.y(MAREE.pleineMer) - 12 * e} fontSize={fs}>PLEINE MER · {nb(MAREE.pleineMer, 2)}{"\u00a0"}m</text>
          <text className="i-coupe__note" x={g.x(tBM)} y={g.y(MAREE.basseMer) + 14 * e + fs} textAnchor="middle" fontSize={fs}>BASSE MER · {nb(MAREE.basseMer, 2)}{"\u00a0"}m</text>
          <text className="i-coupe__note i-coupe__note--sourd" x={g.x(10.4)} y={g.y(maree(10.4)) + 2 * e} fontSize={fs}>COURBE D’EXEMPLE</text>
        </>
      )}
      {/* le quai, en coupe : massif hachuré, arête et parement en trait fort */}
      <path className="i-coupe__massif" d={`M0 ${yQ}H${qx}V${h}H0Z`} fill={`url(#h${id})`} />
      <path className="i-coupe__parement" d={`M0 ${yQ}H${qx}V${h}`} />
      <rect className="i-coupe__mire" x={sx} y={g.y(6)} width={sw} height={g.y(0) - g.y(6)} />
      <path className="i-coupe__traits" d={mire} />
      <g className="i-coupe__chiffres" fontSize={fs}>
        {[1, 2, 3, 4, 5, 6].map((m) => (
          <text key={m} x={sx + sw + 4 * e} y={g.y(m) + fs * 0.36}>{m}</text>
        ))}
      </g>
      {etape >= 4 && (
        <>
          <g className="i-coupe__plaque" fontSize={fs} transform={large ? `translate(${qx / 2} ${g.y(1.7)})` : `translate(${qx * 0.42} ${g.y(2.4)}) rotate(-90)`}>
            <rect x={-6.4 * fs * 0.8} y={-fs * 1.5} width={12.8 * fs * 0.8} height={fs * 3.1} />
            <text y={-fs * 0.28} textAnchor="middle">Station</text>
            <text y={fs * 1.02} textAnchor="middle" className="i-coupe__plaque-nom">{MESURE.station}</text>
          </g>
          <text className="i-hydronyme" x={l - 8 * e} y={h - 9 * e} textAnchor="end" fontSize={14 * e}>{MESURE.cours}</text>
        </>
      )}
    </g>
  );
}

/**
 * La valeur, portée par le fil. Tant qu’elle est seule sur la feuille, elle s’écrit en grand,
 * posée sur le fil, contre l’index de la règle ; ensuite elle s’accroche à l’aiguille.
 */
function Drapeau({ g, e, etape, niveau, heure, texte }: { g: Geometrie; e: number; etape: number; niveau: number; heure: number; texte: string }) {
  const { l, h } = g;
  const yN = g.y(niveau);
  const s = etape >= 1 ? `${texte} m` : texte;
  if (etape <= 2) {
    const fs = Math.min(l * 0.15, h * 0.25, 150 * e);
    // étape 2 : la coupe du quai et la mire occupent la gauche de la feuille
    const x = etape === 2 ? Math.max(34 * e, g.x(0) * 0.56) + 62 * e : 20 * e;
    const dessous = yN - fs * 0.95 < 6;
    return (
      <text className="i-drapeau i-drapeau--grand" x={x} y={dessous ? yN + fs * 0.86 + 10 * e : yN - 12 * e} fontSize={fs}>{s}</text>
    );
  }
  const fs = 30 * e;
  const X = g.x(heure), w = s.length * fs * 0.62;
  const aGauche = X - 16 * e - w > g.x(0) * 0.56 + 60 * e;
  const dessous = yN - fs - 16 * e < 4;
  return (
    <text className="i-drapeau" x={aGauche ? X - 16 * e : X + 16 * e} y={dessous ? yN + fs + 12 * e : yN - 14 * e} fontSize={fs} textAnchor={aGauche ? "end" : "start"}>{s}</text>
  );
}

/** Le plan : le quai (grande échelle) ou la région, la ou les stations, la plaque du référentiel. */
function Plan({ v, e, etape, quai, valeur }: { v: ReturnType<typeof vue>; e: number; etape: number; quai: boolean; valeur: string }) {
  const fs = 13 * e;
  const sys = etape >= 6;
  const lignes = sys ? [`${MESURE.scr.datumNom} · EPSG:${MESURE.scr.epsg}`, `Ellipsoïde ${MESURE.scr.ellipsoide.nom}`] : ["Référentiel géodésique ?", "Position non garantie"];
  const w = Math.max(...lignes.map((s) => s.length)) * fs * 0.8 + 20 * e;
  const [sxp, syp] = v.pt(stationVQ.x, stationVQ.y);
  const eviter = useMemo(() => boitesStations(v, e, { valeur: true, nom: true, ancres: ANCRES }), [v, e]);
  const r = 5.5 * e;
  return (
    <>
      {quai ? <FondPort v={v} e={e} /> : <FondRegion v={v} e={e} noms={2} eviter={eviter} />}
      {etape >= 7
        ? stations.map((s) => <Station key={s.id} v={v} e={e} id={s.id} valeur ancre={ANCRES[s.id] ?? "debut"} />)
        : (
          <g className="i-station" fontSize={fs}>
            <path d={`M${sxp} ${syp - r}L${sxp + r} ${syp}L${sxp} ${syp + r}L${sxp - r} ${syp}Z`} />
            <text className="i-station__val" x={sxp - 15 * e} y={syp - 30 * e} textAnchor="end" fontSize={24 * e}>{valeur}</text>
            <text x={sxp - 15 * e} y={syp - 11 * e} textAnchor="end">Station {MESURE.station}</text>
          </g>
        )}
      <g className={"i-plaque-sys" + (sys ? "" : " i-plaque-sys--alerte")} fontSize={fs} transform={`translate(${10 * e} ${v.hauteur - 10 * e - fs * 3.3})`}>
        <rect width={w} height={fs * 3.3} />
        <text x={10 * e} y={fs * 1.35}>{lignes[0]}</text>
        <text x={10 * e} y={fs * 2.7} className="i-plaque-sys__2">{lignes[1]}</text>
      </g>
      <EchelleGraphique v={v} e={e} />
    </>
  );
}
