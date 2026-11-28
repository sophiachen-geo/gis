/**
 * Chapitre I — Une valeur prend son sens.
 * Une seule scène, pilotée par t (0 → 7) : le nombre géant s’amarre à une échelle de marée,
 * l’eau monte dans la page, la coupe cède la place au plan, puis la caméra recule jusqu’à la région.
 * Un dernier pas (t = 8) reprend la donnée en une phrase, dont chaque fragment ramène à son étape.
 */
import { memo, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ETAPES, EXPERIENCES, MESURE, VALEUR, MAREE, maree, nb, distanceLisible, degres, AMBIGUITE_GEO } from "../../core/content";
import { stations, stationVQ, vue, interpolerEmprise } from "../../core/geo";
import { versPlan } from "../../core/geodesy";
import { TEINTES, pl, lerp, lerpGeo, melange, traces, transfoMonde, empriseAncree, empriseRegion, largeurVue, detailPort, coupeX, coupeY, heure, type PropsChapitre } from "./outils";
import { ListePas, StationValeur, placeValeur, type PasDef } from "./pieces";

const DITS = [
  "Voici un nombre.",
  "Donnez-lui une unité.",
  "Regardez ce qu’il mesure : l’eau monte jusqu’à lui.",
  "Mais l’eau ne tient pas en place. Notez la date et l’heure.",
  "Prenez de la hauteur. Où êtes-vous ?",
  "Soyez précis : deux coordonnées.",
  "Deux coordonnées… dans quel système ?",
  "Reculez encore. Votre valeur a des voisines.",
];
const PAS: PasDef[] = ETAPES.map((e, i) => ({ dit: DITS[i], notion: e.concept, texte: e.explication }));
export const N1 = PAS.length + 1; // + le pas final : la phrase complète
const DERNIER_VISUEL = PAS.length - 1;

const H_BASSE = MAREE.heurePleineMer - 6.21; // basse mer précédente (demi-période de l’onde d’exemple)
const HEURES = [0, 2, 4, 6];
const HEURES_ETROIT = [0, 2, 4];
const ESP = 30; // espace entre « 4,38 » et « m », pour un corps de 100 px
const COMPOSANTE: Record<string, string> = { aucune: "valeur", descriptive: "descriptive", temporelle: "temporelle", spatiale: "spatiale" };

function disposition(W: number, H: number) {
  const portrait = W / H < 0.95;
  const yZero = 0.88 * H;
  const yLigne = (portrait ? 0.6 : 0.56) * H; // la ligne d’eau quand le niveau vaut 4,38 m
  const u = (yZero - yLigne) / VALEUR; // pixels par mètre d’eau
  const xJ = (portrait ? 0.86 : 0.7) * W; // face du quai
  const sw = Math.max(9, 0.011 * W); // largeur de l’échelle
  return {
    portrait,
    yZero,
    u,
    xJ,
    sw,
    yPas: (portrait ? 0.07 : 0.13) * H,
    yN: (m: number) => yZero - m * u,
    fs: Math.max(13, Math.min(portrait ? 20 : 27, (portrait ? 0.037 : 0.0125) * W)),
    x0h: (portrait ? 0.12 : 0.105) * W,
  };
}

export const Chapitre1 = memo(function Chapitre1({ t: tBrut, W, H, aller }: PropsChapitre) {
  const t = Math.min(tBrut, DERNIER_VISUEL);
  const L = useMemo(() => disposition(W, H), [W, H]);
  const T = traces();
  // Même latitude, même longitude, lues en NAD27 : 36 m plus à l’est (et non les 224 m de l’expérience 2,
  // qui concernent des coordonnées projetées).
  const LB = AMBIGUITE_GEO.nad27;

  // Largeurs réelles de « 4,38 » et de « m » (corps 100 px), mesurées une fois la police chargée.
  const refN = useRef<SVGTextElement | null>(null);
  const refM = useRef<SVGTextElement | null>(null);
  const [mes, setMes] = useState({ n: 222, m: 92 });
  useEffect(() => {
    let vivant = true;
    const mesurer = () => {
      if (!vivant || !refN.current || !refM.current) return;
      const n = refN.current.getComputedTextLength(), m = refM.current.getComputedTextLength();
      if (n > 0 && m > 0) setMes((p) => (Math.abs(p.n - n) < 0.5 && Math.abs(p.m - m) < 0.5 ? p : { n, m }));
    };
    mesurer();
    document.fonts.ready.then(mesurer);
    return () => { vivant = false; };
  }, []);

  // ── la coupe : quai, échelle, eau
  const niveau = lerp(-2.4, VALEUR, pl(t, 1.3, 1.95));
  const yEau = L.yN(niveau);
  const opCoupe = pl(t, 0.45, 0.9) * (1 - pl(t, 3.35, 3.62));
  const sousEau = pl(niveau, -0.5, 0.6); // l’étiquette du zéro passe sous l’eau
  const cCourbe = pl(t, 2.3, 2.92);
  const xH = (h: number) => L.xJ - L.sw - (7.5 - h) * ((L.xJ - L.sw - L.x0h) / 7.5);

  const fixes = useMemo(() => {
    let courbe = "";
    for (let h = 0; h <= 7.5001; h += 0.125) courbe += (h ? "L" : "M") + xH(h).toFixed(1) + " " + L.yN(maree(h)).toFixed(1);
    const blocs: number[] = [];
    for (let d = 0; d < 60; d += 2) blocs.push(d);
    return { courbe, blocs };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [L]);

  // ── le plan : port puis région
  const eH = useMemo(() => empriseAncree(stationVQ, L.portrait ? 900 : 1600, W, H, L.portrait ? 0.26 : 0.62, L.portrait ? 0.64 : 0.55), [W, H, L.portrait]);
  const eR = useMemo(() => empriseRegion(W, H), [W, H]);
  const recul = pl(t, 6.3, 6.95);
  const debutRecul = pl(recul, 0, 0.22); // au départ du recul, l’étiquette redevient une étiquette de carte
  const e = recul === 0 ? eH : interpolerEmprise(eH, eR, recul);
  const v = vue(e, W, H);
  const opPlan = pl(t, 3.58, 3.95);
  const oPort = detailPort(largeurVue(e));
  const [sx, sy] = v.pt(stationVQ.x, stationVQ.y);

  // ── le nombre : il traverse toute la scène
  const aAmarre = pl(t, 0.2, 0.82), aPlan = pl(t, 3.4, 3.95);
  const wT = mes.n + ESP + mes.m;
  const S0 = (L.portrait ? 0.3 : 0.28) * W, S1 = (L.portrait ? 0.115 : 0.07) * W, S2 = (L.portrait ? 0.085 : 0.042) * W, S3 = (L.portrait ? 0.05 : 0.021) * W;
  const uR = (L.portrait ? 0.006 : 0.0085) * H; // petites échelles des stations : pixels par mètre
  const rPoint = Math.max(5, 0.0048 * W);
  const fsNom = Math.max(13, Math.min(L.portrait ? 18 : 22, (L.portrait ? 0.034 : 0.0108) * W));
  const k0 = { x: (L.portrait ? 0.5 : 0.6) * W - (mes.n * S0) / 200, y: (L.portrait ? 0.56 : 0.6) * H + 0.34 * S0 };
  const k1 = { x: L.xJ - L.sw - 0.03 * W - (wT * S1) / 100, y: L.yN(VALEUR) - 0.006 * H };
  const k2 = { x: sx + (L.portrait ? 0.07 : 0.05) * W, y: sy - 0.03 * H };
  const e3 = placeValeur(stationVQ.id, sx, sy, uR, VALEUR, S3, fsNom, rPoint * 0.62);
  const k3 = { x: e3.x - (wT * S3) / 100, y: e3.y };
  const S = lerpGeo(lerpGeo(lerpGeo(S0, S1, aAmarre), S2, aPlan), S3, recul);
  const hx = lerp(lerp(lerp(k0.x, k1.x, aAmarre), k2.x, aPlan), k3.x, recul);
  const hy = lerp(lerp(lerp(k0.y, k1.y, aAmarre), k2.y, aPlan), k3.y, recul);
  const surEau = aPlan * (1 - debutRecul); // en plan, le nombre repose sur le fleuve : encre claire
  const teinteNombre = melange(TEINTES.encre, TEINTES.ecume, surEau);
  const teinteLignes = melange(TEINTES.ecume, TEINTES.encre, debutRecul);

  // Lignes qui s’ajoutent sous le nombre : la « lecture » de la valeur à chaque étape.
  const lignes = [
    { texte: `${MESURE.date}, ${MESURE.heure}`, op: pl(t, 2.55, 2.95) * (1 - debutRecul) },
    { texte: ETAPES[4].fragment, op: pl(t, 3.82, 4) },
    { texte: ETAPES[5].fragment, op: pl(t, 4.6, 4.95) * (1 - debutRecul) },
    { texte: ETAPES[6].fragment, op: pl(t, 5.82, 6) * (1 - debutRecul) },
  ];
  const baseLignes = lerp(2.25, 1.25, recul); // interligne de départ sous le nombre, en corps
  const yLigneTexte = (i: number) => hy + L.fs * (baseLignes + 1.42 * (i === 1 ? lerp(1, 0, debutRecul) : i));

  // ── graticule : le parallèle et le méridien de la station
  const grat = useMemo(() => {
    const o = versPlan({ lon: stationVQ.lon, lat: stationVQ.lat });
    const pe = versPlan({ lon: stationVQ.lon + 0.02, lat: stationVQ.lat });
    const pn = versPlan({ lon: stationVQ.lon, lat: stationVQ.lat + 0.02 });
    return { par: [pe.E - o.E, -(pe.N - o.N)] as [number, number], mer: [pn.E - o.E, -(pn.N - o.N)] as [number, number] };
  }, []);
  const gBalai = pl(t, 4.35, 4.9), opGrat = gBalai > 0 ? 1 - pl(t, 6.25, 6.45) : 0;
  const par0 = coupeX([sx, sy], grat.par, 0), par1 = coupeX([sx, sy], grat.par, W);
  const mer0 = coupeY([sx, sy], grat.mer, 0), mer1 = coupeY([sx, sy], grat.mer, H);

  // ── l’hésitation : sans système, la lecture en NAD27 (36 m plus loin) est tout aussi plausible
  const doute = pl(t, 5.22, 5.42) * (1 - pl(t, 5.72, 5.94));
  const [bx, by] = v.pt(LB.x, LB.y);

  // ── les voisines
  const opVoisines = pl(t, 6.62, 6.98);

  const etape = ETAPES[Math.min(DERNIER_VISUEL, Math.max(0, Math.round(t)))];

  return (
    <section className="d-essai__section" style={{ ["--n" as string]: N1 }} aria-labelledby="essai-titre-1">
      <ListePas
        pas={PAS}
        numero="I"
        titre={EXPERIENCES[1].titre}
        idTitre="essai-titre-1"
        mode={(i) => (i <= 3 ? "immerge" : "halo")}
        ligne={(i) => (opCoupe > 0.5 ? yEau : 4 * H) - (L.yPas + (i - tBrut) * H)}
        surFocusFin={() => { if (tBrut < PAS.length - 0.3) aller(PAS.length, false); }}
        fin={
          <div className="d-essai__avous">
            <p className="d-essai__dit">En une phrase.</p>
            <p className="d-essai__phrase d-essai__phrase--donnee">
              <Fragment i={2} aller={aller}>Niveau d’eau</Fragment> de{" "}
              <span className="d-essai__lie">
                <Fragment i={0} aller={aller}>{MESURE.valeurTexte}</Fragment>
                {" "}
                <Fragment i={1} aller={aller}>{MESURE.unite}</Fragment>,
              </span>{" "}
              le{" "}
              <Fragment i={3} aller={aller}>
                {MESURE.date} à {MESURE.heure}
              </Fragment>
              , à la{" "}
              <span className="d-essai__lie">
                <Fragment i={4} aller={aller}>{ETAPES[4].fragment}</Fragment>
              </span>{" "}
              <span className="d-essai__lie">
                (<Fragment i={5} aller={aller}>{ETAPES[5].fragment}</Fragment>
                {" "};
              </span>{" "}
              <span className="d-essai__lie">
                <Fragment i={6} aller={aller}>{MESURE.scr.datumNom.replace(/[()]/g, "")}</Fragment>).
              </span>
            </p>
            <p className="d-essai__expl">
              Trois soulignés pour les trois composantes d’une donnée à référence spatiale{" "}: <span className="d-essai__cle d-essai__cle--descriptive">descriptive</span>,{" "}
              <span className="d-essai__cle d-essai__cle--temporelle">temporelle</span>, <span className="d-essai__cle d-essai__cle--spatiale">spatiale</span>. Activez un fragment pour revenir à l’étape qui l’a apporté.
            </p>
          </div>
        }
      />
      <div className="d-essai__scene">
        <svg className="d-essai__svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={etape.lecture}>
          {/* ───────── le plan */}
          {opPlan > 0 && (
            <g opacity={opPlan}>
              <g transform={transfoMonde(v)}>
                <path d={T.eau} className="d-essai__eau" fillRule="evenodd" />
                {recul > 0.3 && <path d={T.rivieres} className="d-essai__riviere" opacity={pl(recul, 0.3, 0.8)} />}
                {oPort > 0.01 && (
                  <g opacity={oPort}>
                    <rect x={T.portCadre.x} y={T.portCadre.y} width={T.portCadre.l} height={T.portCadre.h} className="d-essai__terre" />
                    <path d={T.portEau} className="d-essai__eau" fillRule="evenodd" />
                    <path d={T.portBati} className="d-essai__bati" />
                    <path d={T.portRues} className="d-essai__rue" />
                  </g>
                )}
              </g>

              {oPort > 0.01 && (
                <g opacity={oPort * pl(t, 3.8, 4)}>
                  <text {...pos(v.pt(331600, 5186690))} fontSize={L.fs * 1.05} className="d-essai__etq d-essai__etq--lieu" textAnchor="middle">
                    Vieux-Québec
                  </text>
                  <text transform={`translate(${v.x(332560).toFixed(1)} ${v.y(5186930).toFixed(1)}) rotate(-72)`} fontSize={L.fs * 1.05} className="d-essai__etq--eau d-essai__etq--large" textAnchor="middle">
                    fleuve Saint-Laurent
                  </text>
                </g>
              )}

              {opGrat > 0 && (
                <g opacity={opGrat}>
                  <line x1={par0[0]} y1={par0[1]} x2={lerp(par0[0], par1[0], gBalai)} y2={lerp(par0[1], par1[1], gBalai)} className="d-essai__grat" />
                  <line x1={mer0[0]} y1={mer0[1]} x2={lerp(mer0[0], mer1[0], gBalai)} y2={lerp(mer0[1], mer1[1], gBalai)} className="d-essai__grat" />
                  <g opacity={pl(gBalai, 0.8, 1)}>
                    <text x={W - 0.02 * W} y={coupeX([sx, sy], grat.par, 0.98 * W)[1] - L.fs * 0.5} textAnchor="end" fontSize={L.fs} className="d-essai__etq--eau">
                      {degres(stationVQ.lat, "lat")}
                    </text>
                    <text x={coupeY([sx, sy], grat.mer, 0.955 * H)[0] + L.fs * 0.5} y={0.965 * H} fontSize={L.fs} className="d-essai__etq--eau">
                      {degres(stationVQ.lon, "lon")}
                    </text>
                  </g>
                </g>
              )}

              {doute > 0 && (
                <g opacity={doute}>
                  <line x1={sx} y1={sy} x2={bx} y2={by} className="d-essai__lien" />
                  <circle cx={bx} cy={by} r={rPoint * 1.25} className="d-essai__point d-essai__point--creux" />
                  {/* l’annotation descend sous l’étiquette de la mesure, dans l’eau libre */}
                  <line x1={bx} y1={by + rPoint * 1.25} x2={bx} y2={by + L.fs * 6.1} className="d-essai__lien" />
                  <text x={bx + rPoint * 1.2} y={by + L.fs * 6.6} fontSize={L.fs * 1.25} className="d-essai__etq--eau d-essai__etq--it">
                    … ou ici, {distanceLisible(AMBIGUITE_GEO.ecart)} plus à l’est ?
                  </text>
                  <text x={sx - rPoint * 2.6} y={sy + L.fs * 0.4} textAnchor="end" fontSize={L.fs * 1.25} className="d-essai__etq d-essai__etq--it">
                    ici ?
                  </text>
                </g>
              )}

              {/* les voisines : chaque station porte une petite mire, remplie jusqu’à son niveau */}
              {opVoisines > 0 && (
                <g opacity={opVoisines}>
                  <path
                    d={`M${v.pt(357500, 5196900).join(" ")} Q${v.pt(350000, 5190500).join(" ")} ${v.pt(341200, 5189700).join(" ")}`}
                    className="d-essai__fleche"
                    markerEnd="url(#essai-pointe)"
                  />
                  <text transform={`translate(${v.pt(349300, 5191050).join(" ")}) rotate(-27)`} fontSize={fsNom} textAnchor="middle" className="d-essai__etq--eau">
                    la marée remonte le fleuve
                  </text>
                  {!L.portrait && (
                    <text transform={`translate(${v.pt(349000, 5197800).join(" ")}) rotate(-33)`} fontSize={fsNom} textAnchor="middle" className="d-essai__etq d-essai__etq--lieu">
                      île d’Orléans
                    </text>
                  )}
                  {stations.map((s) => {
                    const [x, y] = v.pt(s.x, s.y);
                    return <StationValeur key={s.id} id={s.id} nom={L.portrait ? s.nom.replace(/ \(.*\)/, "") : s.nom} niveau={s.niveau} x={x} y={y} uR={uR} r={rPoint * 0.62} taille={S3} tailleNom={fsNom} sansValeur={s.id === stationVQ.id} />;
                  })}
                </g>
              )}

              {/* la station */}
              <g opacity={1 - opVoisines}>
                <line x1={sx + rPoint} y1={sy - rPoint * 0.4} x2={hx - 0.006 * W} y2={hy - 0.004 * H} className="d-essai__rappel" opacity={aPlan * (1 - debutRecul)} />
                <circle cx={sx} cy={sy} r={rPoint} className="d-essai__point" />
                <circle cx={sx} cy={sy} r={rPoint * 0.42} className="d-essai__point--coeur" opacity={1 - doute} />
              </g>
            </g>
          )}

          {/* ───────── la coupe */}
          {opCoupe > 0 && (
            <g opacity={opCoupe}>
              {yEau < H && <rect x={0} y={yEau} width={W} height={H - yEau} fill={TEINTES.eau} />}
              {Math.max(yEau, L.yZero) < H && <rect x={0} y={Math.max(yEau, L.yZero)} width={W} height={H - Math.max(yEau, L.yZero)} fill={TEINTES.eauProfonde} />}
              <path d={`M0 ${H} V${L.yN(-2.1)} Q${0.5 * W} ${L.yN(-2)} ${L.xJ} ${L.yN(-1.15)} V${H} Z`} fill={TEINTES.vase} />
              <rect x={L.xJ} y={L.yN(6.3)} width={W - L.xJ} height={H} fill={TEINTES.pierre} />
              <rect x={L.xJ + 0.07 * W} y={L.yN(6.3) - 0.022 * H} width={0.016 * W} height={0.024 * H} rx={0.004 * W} fill={TEINTES.pierre} />
              {!L.portrait && (
                <text x={L.xJ + 0.078 * W} y={L.yN(6.3) + L.fs * 1.9} textAnchor="middle" fontSize={L.fs} className="d-essai__etq--pierre d-essai__etq--it">
                  le quai
                </text>
              )}

              {/* l’échelle de marée : un bloc par décimètre, un chiffre par mètre */}
              <rect x={L.xJ - L.sw} y={L.yN(6)} width={L.sw} height={6 * L.u} fill={TEINTES.ecume} />
              {fixes.blocs.map((d) => (
                <rect key={d} x={L.xJ - L.sw / 2} y={L.yN((d + 1) / 10)} width={L.sw / 2} height={L.u / 10} fill={TEINTES.encre} />
              ))}
              {[0, 1, 2, 3, 4, 5, 6].map((m) => (
                <g key={m}>
                  <rect x={L.xJ - L.sw} y={L.yN(m) - 1} width={L.sw} height={2} fill={TEINTES.encre} />
                  <text x={L.xJ + 0.008 * W} y={L.yN(m) + L.fs * 0.34} fontSize={L.fs} className="d-essai__etq--pierre">
                    {m}
                  </text>
                </g>
              ))}
              <text x={L.xJ + 0.008 * W + L.fs * 1.1} y={L.yN(6) + L.fs * 0.34} fontSize={L.fs} className="d-essai__etq--pierre d-essai__etq--it">
                m
              </text>

              {/* le zéro des cartes, qui sert aussi d’axe du temps */}
              <line x1={L.x0h} y1={L.yZero} x2={L.xJ - L.sw} y2={L.yZero} stroke={melange(TEINTES.encre, TEINTES.ecume, sousEau)} className="d-essai__zero" />
              <text x={L.xJ - L.sw - 0.012 * W} y={L.yZero - L.fs * 0.55} textAnchor="end" fontSize={L.fs} fill={melange(TEINTES.encre, TEINTES.ecume, sousEau)} className="d-essai__etq--nu d-essai__etq--it" opacity={pl(t, 0.75, 1)}>
                {MAREE.zero}
              </text>

              {/* la courbe de marée d’exemple, de minuit à 7 h 30 */}
              {cCourbe > 0 && (
                <g>
                  <path d={fixes.courbe} pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - cCourbe} className="d-essai__maree" />
                  {(L.portrait ? HEURES_ETROIT : HEURES).map((h) => (
                    <g key={h} opacity={pl(cCourbe * 7.5, h - 0.4, h + 0.4)}>
                      <line x1={xH(h)} y1={L.yZero} x2={xH(h)} y2={L.yZero + 7} stroke={TEINTES.ecume} strokeWidth={1.5} />
                      <text x={xH(h)} y={L.yZero + 7 + L.fs * 1.05} textAnchor="middle" fontSize={L.fs} className="d-essai__etq--eau">
                        {heure(h)}
                      </text>
                    </g>
                  ))}
                  <g opacity={pl(cCourbe * 7.5, H_BASSE, H_BASSE + 1)}>
                    <line x1={xH(H_BASSE)} y1={L.yN(MAREE.basseMer) - 6} x2={xH(H_BASSE)} y2={L.yN(MAREE.basseMer) - L.fs * 1.5} stroke={TEINTES.ecume} strokeWidth={1} />
                    <text x={xH(H_BASSE)} y={L.yN(MAREE.basseMer) - L.fs * 1.95} textAnchor={L.portrait ? "start" : "middle"} fontSize={L.fs} className="d-essai__etq--eau">
                      basse mer, {nb(MAREE.basseMer, 2)} m à {heure(H_BASSE)}
                    </text>
                  </g>
                  <g opacity={pl(cCourbe, 0.94, 1)}>
                    <line x1={L.xJ - L.sw} y1={L.yZero} x2={L.xJ - L.sw} y2={L.yZero + 7} stroke={TEINTES.ecume} strokeWidth={1.5} />
                    <text x={L.xJ - L.sw} y={L.yZero + 7 + L.fs * 1.05} textAnchor="end" fontSize={L.fs} className="d-essai__etq--eau d-essai__etq--fort">
                      {MESURE.heure}
                    </text>
                  </g>
                </g>
              )}

              {/* le repère de lecture, contre l’échelle */}
              <path d={`M${L.xJ - L.sw - 3} ${L.yN(VALEUR)} l${-0.009 * W} ${-0.0055 * W} v${0.011 * W} Z`} fill={TEINTES.encre} stroke={TEINTES.brume} strokeWidth={1.2} opacity={pl(t, 0.7, 0.95)} />
            </g>
          )}

          {/* ───────── le nombre et sa lecture */}
          <text x={hx} y={hy - S * 0.92} fontSize={L.fs * 1.15} fill={teinteNombre} opacity={pl(t, 1.6, 1.95) * (1 - debutRecul)} className="d-essai__etq--nu d-essai__etq--it">
            {MESURE.grandeur}
          </text>
          <g transform={`translate(${hx.toFixed(2)} ${hy.toFixed(2)}) scale(${(S / 100).toFixed(5)})`} fill={teinteNombre} stroke={TEINTES.brume} strokeWidth={debutRecul > 0 ? (4.5 * 100) / S : 0} strokeOpacity={debutRecul} className="d-essai__hero">
            <text ref={refN} className="d-essai__hero-n">
              {MESURE.valeurTexte}
            </text>
            <text ref={refM} x={mes.n + ESP} className="d-essai__hero-m" opacity={pl(t, 0.55, 0.9)}>
              {MESURE.unite}
            </text>
          </g>
          {lignes.map((l, i) =>
            l.op > 0 ? (
              <text key={i} x={hx} y={yLigneTexte(i)} fontSize={i === 1 ? lerp(L.fs, fsNom, recul) : L.fs} fill={teinteLignes} opacity={l.op} stroke={TEINTES.brume} strokeWidth={debutRecul > 0 ? 4 : 0} strokeOpacity={debutRecul} className={"d-essai__etq--nu d-essai__ligne" + (i === 1 && debutRecul > 0.5 ? " d-essai__etq--it" : "")}>
                {i === 1 && debutRecul > 0.5 ? stationVQ.nom : l.texte}
              </text>
            ) : null,
          )}

          <defs>
            <marker id="essai-pointe" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0 L10 5 L0 10" fill="none" stroke={TEINTES.ecume} strokeWidth="1.6" />
            </marker>
          </defs>
        </svg>
      </div>

    </section>
  );
});

const pos = (p: [number, number]) => ({ x: Number(p[0].toFixed(1)), y: Number(p[1].toFixed(1)) });

/** Un fragment de la phrase finale : un bouton qui ramène à l’étape correspondante. */
function Fragment({ i, aller, children }: { i: number; aller: (i: number) => void; children: ReactNode }) {
  const e = ETAPES[i];
  return (
    <button type="button" className={`d-essai__mot d-essai__mot--${e.composante}`} onClick={() => aller(i)} title={`${e.question.replace(" ?", " ?")} — composante ${COMPOSANTE[e.composante]}`}>
      {children}
    </button>
  );
}
