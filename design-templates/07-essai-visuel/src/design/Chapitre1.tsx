/**
 * Chapitre I — Une valeur prend son sens.
 * Une seule scène, pilotée par t (un pas par unité) :
 *   0 le nombre · 1 l’unité · 2 l’eau monte jusqu’à lui · 3 la marée se déroule de minuit à 7 h 30
 *   (la ligne d’eau de la page suit la courbe au pixel) · 4 l’horizon s’élève, la page se remplit d’eau
 *   et le plan en émerge · 5 deux coordonnées · 6 le doute (36 m) · 7 le système nommé ·
 *   8 la région et ses cinq stations · 9 la donnée en une phrase.
 * Les termes de la discipline ne sont pas dans le récit : ils sont attachés, dans la scène,
 * à l’élément qui les rend nécessaires (voir Note).
 */
import { memo, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { ETAPES, EXPERIENCES, MESURE, VALEUR, MAREE, maree, nb, distanceLisible, degres, AMBIGUITE_GEO } from "../contenu/content";
import { stations, stationVQ, vue, interpolerEmprise } from "../moteur/geo";
import { SCR, versPlan } from "../moteur/geodesy";
import { TEINTES, borne, pl, lerp, lerpGeo, melange, traces, transfoMonde, empriseAncree, empriseRegion, largeurVue, detailPort, coupeX, coupeY, heure, presence, type PropsChapitre } from "./outils";
import { Bi, Note, Recit, StationValeur, placeValeur, typo, type PasDef, type Pose } from "./pieces";
import { CHAPITRE_I, LIBELLE_COMPOSANTE } from "../contenu/textes";

const X = CHAPITRE_I;
const SUR_EAU: Pose = { x: 0.57, y: 0.12, l: 0.36, clair: true };
/** Où se pose la phrase de chaque pas en paysage : sur le fleuve pendant les pas 4 à 7 (sinon, place par défaut). */
const OU: (Pose | undefined)[] = [undefined, undefined, undefined, undefined, SUR_EAU, SUR_EAU, SUR_EAU, SUR_EAU, undefined];
/** Étape du contenu commun portée par chaque pas (le système de référence en occupe deux : le doute, puis le nom). */
const ETAPE_DU_PAS = X.pas.map((p) => p.etape);
const PAS: PasDef[] = X.pas.map(({ dit }, i) => {
  const e = ETAPES[ETAPE_DU_PAS[i]];
  const ou = OU[i];
  return i === 7 ? { dit, ou, notion: MESURE.scr.datumNom, texte: SCR.UTM19_NAD83.note } : { dit, ou, notion: e.concept, texte: e.explication };
});
export const N1 = PAS.length + 1; // + le pas final : la phrase complète
const DERNIER_VISUEL = PAS.length - 1;

const H_BASSE = MAREE.heurePleineMer - X.coupe.demiPeriode; // basse mer précédente (demi-période de l’onde d’exemple)
const HEURES = X.coupe.heures;
const HEURES_ETROIT = X.coupe.heuresEtroit;
const ESP = 30; // espace entre « 4,38 » et « m », pour un corps de 100 px

// La marée « se joue » entre t = 2,4 et t = 2,9 : de minuit à l’heure de la mesure (7 h 30), à vitesse constante.
const T_JEU0 = 2.4, T_JEU1 = 2.9, H_FIN = X.coupe.heureMesure;

function disposition(W: number, H: number) {
  const portrait = W / H < 0.95;
  const yZero = 0.88 * H;
  const yLigne = (portrait ? 0.62 : 0.56) * H; // la ligne d’eau quand le niveau vaut 4,38 m
  const u = (yZero - yLigne) / VALEUR; // pixels par mètre d’eau
  const xJ = (portrait ? 0.86 : 0.7) * W; // face du quai
  const sw = Math.max(9, 0.011 * W); // largeur de l’échelle
  return {
    portrait,
    yZero,
    u,
    xJ,
    sw,
    yN: (m: number) => yZero - m * u,
    fs: Math.max(13, Math.min(portrait ? 20 : 27, (portrait ? 0.037 : 0.0125) * W)),
    x0h: (portrait ? 0.12 : 0.105) * W,
    // où la station se tient dans le plan : à gauche, pour que le fleuve porte le texte
    ax: portrait ? 0.26 : 0.36,
    ay: portrait ? 0.66 : 0.58,
  };
}

export const Chapitre1 = memo(function Chapitre1({ t: tBrut, W, H, aller, reduit }: PropsChapitre) {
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

  // ── la coupe : quai, échelle, eau. Le niveau est une fonction de t — la ligne d’eau, la courbe
  //    et l’échelle sortent de la même fonction yN() : elles coïncident par construction.
  const jeu = borne((t - T_JEU0) / (T_JEU1 - T_JEU0)); // 0 → 1 pendant que la marée se joue
  const hCourant = jeu * H_FIN;
  const niveau = t < 2.2 ? lerp(-2.4, VALEUR, pl(t, 1.3, 1.95)) : t < T_JEU0 ? lerp(VALEUR, maree(0), pl(t, 2.2, T_JEU0)) : t < T_JEU1 ? maree(hCourant) : VALEUR;
  const yEau = L.yN(niveau);
  const opDetail = pl(t, 0.45, 0.9) * (1 - pl(t, 3.2, 3.42)); // l’appareil de la coupe (quai, échelle, courbe)
  // 3,3 → 3,66 : la caméra s’élève. L’horizon — la ligne d’eau — monte et sort par le haut : la page est pleine d’eau.
  const yHor = t < 3.3 ? yEau : lerp(yEau, -0.03 * H, pl(t, 3.3, 3.66));
  const sousEau = pl(niveau, -0.5, 0.6); // l’étiquette du zéro passe sous l’eau
  const xH = (h: number) => L.xJ - L.sw - (H_FIN - h) * ((L.xJ - L.sw - L.x0h) / H_FIN);

  const blocs = useMemo(() => Array.from({ length: 30 }, (_, i) => i * 2), []);
  // La trace de la marée jusqu’à l’heure courante (recalculée : elle doit finir exactement sur la ligne d’eau).
  const courbe = useMemo(() => {
    if (jeu <= 0) return "";
    let d = "";
    for (let h = 0; h < hCourant; h += 0.125) d += (h ? "L" : "M") + xH(h).toFixed(1) + " " + L.yN(maree(h)).toFixed(1);
    return d + (d ? "L" : "M") + xH(hCourant).toFixed(1) + " " + L.yN(maree(hCourant)).toFixed(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [L, hCourant, jeu]);

  // ── le plan : port (avec un rapprochement pour le doute), puis région
  const eH = useMemo(() => empriseAncree(stationVQ, L.portrait ? X.plan.port.portrait : X.plan.port.paysage, W, H, L.ax, L.ay), [W, H, L]);
  const eZ = useMemo(() => empriseAncree(stationVQ, L.portrait ? X.plan.pres.portrait : X.plan.pres.paysage, W, H, L.ax, L.ay), [W, H, L]);
  const eR = useMemo(() => empriseRegion(W, H), [W, H]);
  const pres = pl(t, 5.2, 5.62) * (1 - pl(t, 6.42, 6.8)); // 36 m ne se voient que de près
  const recul = pl(t, 7.3, 7.95);
  const debutRecul = pl(recul, 0, 0.22); // au départ du recul, l’étiquette redevient une étiquette de carte
  const e = recul > 0 ? interpolerEmprise(eH, eR, recul) : pres > 0 ? interpolerEmprise(eH, eZ, pres) : eH;
  const v = vue(e, W, H);
  const opPlan = pl(t, 3.62, 3.95);
  const oPort = detailPort(largeurVue(e));
  const [sx, sy] = v.pt(stationVQ.x, stationVQ.y);

  // ── le nombre : il traverse toute la scène
  const aAmarre = pl(t, 0.2, 0.82), aPlan = pl(t, 3.4, 3.95);
  const wT = mes.n + ESP + mes.m;
  const S0 = (L.portrait ? 0.3 : 0.28) * W, S1 = (L.portrait ? 0.115 : 0.07) * W, S2 = (L.portrait ? 0.085 : 0.042) * W, S3 = (L.portrait ? 0.05 : 0.021) * W;
  const uR = (L.portrait ? 0.006 : 0.0085) * H; // petites échelles des stations : pixels par mètre
  const rPoint = Math.max(5, 0.0048 * W);
  const fsNom = Math.max(13, Math.min(L.portrait ? 18 : 22, (L.portrait ? 0.034 : 0.0108) * W));
  const k0 = { x: (L.portrait ? 0.5 : 0.6) * W - (mes.n * S0) / 200, y: (L.portrait ? 0.58 : 0.6) * H + 0.34 * S0 };
  const k1 = { x: L.xJ - L.sw - 0.03 * W - (wT * S1) / 100, y: L.yN(VALEUR) - 0.006 * H };
  // En plan, l’étiquette de la mesure se pose sur le fleuve, sous le parallèle de la station.
  const k2 = L.portrait ? { x: sx + 0.07 * W, y: sy + 0.03 * H + 1.2 * L.fs + S2 * 0.78 } : { x: sx + 0.05 * W, y: sy + 0.035 * H + 1.15 * L.fs + S2 * 0.78 };
  const e3 = placeValeur(stationVQ.id, sx, sy, uR, VALEUR, S3, fsNom, rPoint * 0.62);
  const k3 = { x: e3.x - (wT * S3) / 100, y: e3.y };
  const S = lerpGeo(lerpGeo(lerpGeo(S0, S1, aAmarre), S2, aPlan), S3, recul);
  const hx = lerp(lerp(lerp(k0.x, k1.x, aAmarre), k2.x, aPlan), k3.x, recul);
  const hy = lerp(lerp(lerp(k0.y, k1.y, aAmarre), k2.y, aPlan), k3.y, recul);
  // Tant que la coupe existe, l’encre du nombre change à la ligne d’eau ; en plan il repose sur le fleuve ;
  // à l’échelle de la région il rejoint la terre ferme.
  const enCoupe = t < 3.95;

  // Lignes qui s’ajoutent sous le nombre : la « lecture » de la valeur à chaque étape.
  const lignes = [
    { texte: `${MESURE.date}, ${MESURE.heure}`, op: pl(t, 2.9, 2.99) * (1 - debutRecul) },
    { texte: ETAPES[4].fragment, op: pl(t, 3.82, 4) },
    { texte: ETAPES[5].fragment, op: pl(t, 4.6, 4.95) * (1 - debutRecul) },
    { texte: ETAPES[6].fragment, op: pl(t, 6.72, 6.95) * (1 - debutRecul) },
  ];
  const baseLignes = lerp(L.portrait ? 2.25 : 1.6, 1.25, recul); // interligne de départ sous le nombre, en corps
  const yLigneTexte = (i: number) => hy + L.fs * (baseLignes + 1.42 * (i === 1 ? lerp(1, 0, debutRecul) : i));

  // ── graticule : le parallèle et le méridien de la station
  const grat = useMemo(() => {
    const o = versPlan({ lon: stationVQ.lon, lat: stationVQ.lat });
    const pe = versPlan({ lon: stationVQ.lon + 0.02, lat: stationVQ.lat });
    const pn = versPlan({ lon: stationVQ.lon, lat: stationVQ.lat + 0.02 });
    return { par: [pe.E - o.E, -(pe.N - o.N)] as [number, number], mer: [pn.E - o.E, -(pn.N - o.N)] as [number, number] };
  }, []);
  const gBalai = pl(t, 4.35, 4.9), opGrat = gBalai > 0 ? 1 - pl(t, 7.25, 7.45) : 0;
  const par0 = coupeX([sx, sy], grat.par, 0), par1 = coupeX([sx, sy], grat.par, W);
  const mer0 = coupeY([sx, sy], grat.mer, 0), mer1 = coupeY([sx, sy], grat.mer, H);

  // ── l’hésitation : sans système, la lecture en NAD27 (36 m plus loin) est tout aussi plausible
  const doute = pl(t, 5.5, 5.72) * (1 - pl(t, 6.45, 6.7));
  const [bx, by] = v.pt(LB.x, LB.y);

  // ── les voisines
  const opVoisines = pl(t, 7.62, 7.98);

  const etape = ETAPES[ETAPE_DU_PAS[Math.min(DERNIER_VISUEL, Math.max(0, Math.round(t)))]];
  const fleche = X.voisines.fleche;
  const clipEau = oPort > 0.5 ? "essai-eau-1p" : "essai-eau-1r";
  const P = !L.portrait; // les notes vivent dans la scène en paysage seulement
  const n = (i: number) => ETAPES[i];

  const heros = (
    <>
      <text x={hx} y={hy - S * 0.92} fontSize={L.fs * 1.15} opacity={pl(t, 1.6, 1.95) * (1 - debutRecul)} className="d-essai__etq--nu d-essai__etq--it">
        {MESURE.grandeur}
      </text>
      <g transform={`translate(${hx.toFixed(2)} ${hy.toFixed(2)}) scale(${(S / 100).toFixed(5)})`} className="d-essai__hero">
        <text className="d-essai__hero-n">{MESURE.valeurTexte}</text>
        <text x={mes.n + ESP} className="d-essai__hero-m" opacity={pl(t, 0.55, 0.9)}>
          {MESURE.unite}
        </text>
      </g>
      {lignes.map((l, i) =>
        l.op > 0 ? (
          <text key={i} x={hx} y={yLigneTexte(i)} fontSize={i === 1 ? lerp(L.fs, fsNom, recul) : L.fs} opacity={l.op} className={"d-essai__etq--nu d-essai__ligne" + (i === 1 && debutRecul > 0.5 ? " d-essai__etq--it" : "")}>
            {i === 1 && debutRecul > 0.5 ? stationVQ.nom : l.texte}
          </text>
        ) : null,
      )}
    </>
  );

  return (
    <section className="d-essai__section" style={{ ["--n" as string]: N1 }} aria-labelledby="essai-titre-1">
      <div className="d-essai__scene">
        <svg className="d-essai__svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={etape.lecture}>
          <defs>
            {/* au-dessus et au-dessous de la ligne d’eau (coupe) */}
            <clipPath id="essai-ciel">
              <rect x={0} y={-H} width={W} height={Math.max(0, yHor + H)} />
            </clipPath>
            <clipPath id="essai-mer">
              <rect x={0} y={yHor} width={W} height={2 * H} />
            </clipPath>
            {/* l’eau du plan : le port de près, le fleuve de loin */}
            <clipPath id="essai-eau-1p">
              <path d={T.portEau} transform={transfoMonde(v)} clipRule="evenodd" />
            </clipPath>
            <clipPath id="essai-eau-1r">
              <path d={T.fleuve} transform={transfoMonde(v)} clipRule="evenodd" />
            </clipPath>
            <marker id="essai-pointe" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M0 0 L10 5 L0 10" fill="none" stroke={TEINTES.ecume} strokeWidth="1.6" />
            </marker>
          </defs>

          {/* ───────── l’eau de la page : jusqu’à la ligne d’eau, puis jusqu’en haut quand la caméra s’élève */}
          {t > 1.25 && opPlan < 1 && yHor < H && <rect x={0} y={yHor} width={W} height={H - yHor} fill={TEINTES.eau} />}

          {/* ───────── la coupe */}
          {opDetail > 0 && (
            <g opacity={opDetail}>
              {Math.max(yEau, L.yZero) < H && <rect x={0} y={Math.max(yEau, L.yZero)} width={W} height={H - Math.max(yEau, L.yZero)} fill={TEINTES.eauProfonde} />}
              <path d={`M0 ${H} V${L.yN(-2.1)} Q${0.5 * W} ${L.yN(-2)} ${L.xJ} ${L.yN(-1.15)} V${H} Z`} fill={TEINTES.vase} />
              <rect x={L.xJ} y={L.yN(6.3)} width={W - L.xJ} height={H} fill={TEINTES.pierre} />
              <rect x={L.xJ + 0.07 * W} y={L.yN(6.3) - 0.022 * H} width={0.016 * W} height={0.024 * H} rx={0.004 * W} fill={TEINTES.pierre} />
              {P && (
                <text x={L.xJ + 0.105 * W} y={L.yN(6.3) - L.fs * 0.55} fontSize={L.fs} className="d-essai__etq d-essai__etq--it">
                  {X.coupe.quai}
                </text>
              )}

              {/* l’échelle de marée : un bloc par décimètre, un chiffre par mètre */}
              <rect x={L.xJ - L.sw} y={L.yN(6)} width={L.sw} height={6 * L.u} fill={TEINTES.ecume} />
              {blocs.map((d) => (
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
              <line x1={L.x0h - 0.02 * W} y1={L.yZero} x2={L.xJ - L.sw} y2={L.yZero} stroke={melange(TEINTES.encre, TEINTES.ecume, sousEau)} className="d-essai__zero" />
              <text x={L.x0h} y={L.yZero - L.fs * 0.55} fontSize={L.fs} fill={melange(TEINTES.encre, TEINTES.ecume, sousEau)} className="d-essai__etq--nu" opacity={pl(t, 0.75, 1)}>
                <tspan className="d-essai__etq--fort">{MAREE.zero}</tspan>
                {P && (
                  <tspan className="d-essai__etq--it" opacity={pl(t, 1.8, 1.98) * (1 - pl(t, 2.1, 2.26))}>
                    {" "}
                    {X.coupe.zero}
                  </tspan>
                )}
              </text>

              {/* la trace de la marée d’exemple, de minuit à l’heure courante : sombre à l’air libre, claire sous l’eau */}
              {jeu > 0 && (
                <g>
                  <path d={courbe} className="d-essai__maree d-essai__maree--air" clipPath="url(#essai-ciel)" />
                  <path d={courbe} className="d-essai__maree" clipPath="url(#essai-mer)" />
                  {(L.portrait ? HEURES_ETROIT : HEURES).map((h) => (
                    <g key={h} opacity={pl(hCourant, h - 0.4, h + 0.4)}>
                      <line x1={xH(h)} y1={L.yZero} x2={xH(h)} y2={L.yZero + 7} stroke={TEINTES.ecume} strokeWidth={1.5} />
                      <text x={xH(h)} y={L.yZero + 7 + L.fs * 1.05} textAnchor="middle" fontSize={L.fs} className="d-essai__etq--eau">
                        {heure(h)}
                      </text>
                    </g>
                  ))}
                  <g opacity={pl(hCourant, 3.4, 4.4)}>
                    <line x1={xH(H_BASSE)} y1={L.yN(MAREE.basseMer) - 6} x2={xH(H_BASSE)} y2={L.yN(MAREE.basseMer) - L.fs * 1.5} stroke={TEINTES.ecume} strokeWidth={1} />
                    <text x={xH(H_BASSE)} y={L.yN(MAREE.basseMer) - L.fs * 1.95} textAnchor={L.portrait ? "start" : "middle"} fontSize={L.fs} className="d-essai__etq--eau">
                      {X.coupe.basseMer[0]}{nb(MAREE.basseMer, 2)}{X.coupe.basseMer[1]}{heure(H_BASSE)}
                    </text>
                  </g>
                  {/* la plume : elle court sur la ligne d’eau */}
                  {jeu < 1 && (
                    <g>
                      <line x1={xH(hCourant)} y1={yEau} x2={xH(hCourant)} y2={L.yZero} className="d-essai__plomb" />
                      <text x={xH(hCourant)} y={L.yZero + 7 + L.fs * 2.25} textAnchor="middle" fontSize={L.fs} className="d-essai__etq--eau d-essai__etq--fort" opacity={pl(jeu, 0.04, 0.12)}>
                        {heure(Math.round(hCourant * 4) / 4)}
                      </text>
                    </g>
                  )}
                  <circle cx={xH(hCourant)} cy={yEau} r={Math.max(4, 0.0036 * W)} className="d-essai__plume" />
                  <g opacity={pl(jeu, 0.96, 1)}>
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

          {/* ───────── le plan : la terre émerge de l’eau */}
          {opPlan > 0 && (
            <g opacity={opPlan}>
              <rect x={0} y={0} width={W} height={H} className="d-essai__terre" />
              <g transform={transfoMonde(v)}>
                <path d={T.fleuve} className="d-essai__eau" fillRule="evenodd" />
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
                <g opacity={oPort * pl(t, 3.8, 4) * (1 - pres)}>
                  <text {...pos(v.pt(X.plan.quartier.E, X.plan.quartier.N))} fontSize={L.fs * 1.05} className="d-essai__etq d-essai__etq--lieu" textAnchor="middle">
                    {X.plan.quartier.texte}
                  </text>
                  <text transform={`translate(${(L.portrait ? v.x(X.plan.fleuve.E) : 0.95 * W).toFixed(1)} ${(L.portrait ? v.y(X.plan.fleuve.N) : 0.36 * H).toFixed(1)}) rotate(${X.plan.fleuve.rotation ?? 0})`} fontSize={L.fs * 1.05} className="d-essai__etq--eau d-essai__etq--large" textAnchor="middle">
                    {X.plan.fleuve.texte}
                  </text>
                </g>
              )}

              {opGrat > 0 && (
                <g opacity={opGrat}>
                  <Bi clip={clipEau}>
                    <line x1={par0[0]} y1={par0[1]} x2={lerp(par0[0], par1[0], gBalai)} y2={lerp(par0[1], par1[1], gBalai)} className="d-essai__grat d-essai__bi" />
                    <line x1={mer0[0]} y1={mer0[1]} x2={lerp(mer0[0], mer1[0], gBalai)} y2={lerp(mer0[1], mer1[1], gBalai)} className="d-essai__grat d-essai__bi" />
                  </Bi>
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
                  <Bi clip={clipEau}>
                    <line x1={sx} y1={sy} x2={bx} y2={by} className="d-essai__lien d-essai__bi" />
                    <circle cx={bx} cy={by} r={rPoint} className="d-essai__point--creux d-essai__bi" />
                    <text x={bx + rPoint * 2.6} y={by - L.fs * 1.5} fontSize={L.fs * 1.25} className="d-essai__etq d-essai__etq--it">
                      {X.plan.ouIci[0]}{distanceLisible(AMBIGUITE_GEO.ecart)}{X.plan.ouIci[1]}
                    </text>
                    <text x={sx - rPoint * 1.6} y={sy - L.fs * 1.5} textAnchor="end" fontSize={L.fs * 1.25} className="d-essai__etq d-essai__etq--it">
                      {X.plan.ici}
                    </text>
                  </Bi>
                </g>
              )}

              {/* les voisines : chaque station porte une petite mire, remplie jusqu’à son niveau */}
              {opVoisines > 0 && (
                <g opacity={opVoisines}>
                  <path
                    d={`M${v.pt(fleche[0].E, fleche[0].N).join(" ")} Q${v.pt(fleche[1].E, fleche[1].N).join(" ")} ${v.pt(fleche[2].E, fleche[2].N).join(" ")}`}
                    className="d-essai__fleche"
                    markerEnd="url(#essai-pointe)"
                  />
                  {P && (
                    <text transform={`translate(${v.pt(X.voisines.maree.E, X.voisines.maree.N).join(" ")}) rotate(${X.voisines.maree.rotation ?? 0})`} fontSize={fsNom} textAnchor="middle" className="d-essai__etq--eau">
                      {X.voisines.maree.texte}
                    </text>
                  )}
                  {P && (
                    <text transform={`translate(${v.pt(X.voisines.ile.E, X.voisines.ile.N).join(" ")}) rotate(${X.voisines.ile.rotation ?? 0})`} fontSize={fsNom} textAnchor="middle" className="d-essai__etq d-essai__etq--lieu">
                      {X.voisines.ile.texte}
                    </text>
                  )}
                  <Bi clip="essai-eau-1r">
                    {stations.map((s) => {
                      const [x, y] = v.pt(s.x, s.y);
                      return <StationValeur key={s.id} id={s.id} nom={L.portrait ? undefined : s.nom} niveau={s.niveau} x={x} y={y} uR={uR} r={rPoint * 0.62} taille={S3} tailleNom={fsNom} sansValeur={s.id === stationVQ.id} />;
                    })}
                  </Bi>
                </g>
              )}

              {/* la station */}
              <g opacity={1 - opVoisines}>
                <line x1={sx + rPoint} y1={sy + rPoint * 0.5} x2={hx - 0.006 * W} y2={hy - S * 0.42} className="d-essai__rappel" opacity={aPlan * (1 - debutRecul)} />
                <circle cx={sx} cy={sy} r={rPoint} className="d-essai__point" />
                <circle cx={sx} cy={sy} r={rPoint * 0.42} className="d-essai__point--coeur" opacity={1 - doute} />
              </g>
            </g>
          )}

          {/* ───────── le nombre et sa lecture : l’encre change à la ligne d’eau */}
          <text ref={refN} className="d-essai__hero-n d-essai__mesure" fontSize={100} aria-hidden="true">
            {MESURE.valeurTexte}
          </text>
          <text ref={refM} className="d-essai__hero-m d-essai__mesure" fontSize={100} aria-hidden="true">
            {MESURE.unite}
          </text>
          {enCoupe ? (
            <>
              <g clipPath="url(#essai-ciel)" fill={TEINTES.encre}>
                {heros}
              </g>
              {t > 1.25 && (
                <g clipPath="url(#essai-mer)" fill={TEINTES.ecume} aria-hidden="true">
                  {heros}
                </g>
              )}
            </>
          ) : recul > 0 ? (
            // pendant le recul, l’étiquette quitte le fleuve pour la terre : son encre change à la rive
            <Bi clip={clipEau}>{heros}</Bi>
          ) : (
            <g fill={TEINTES.ecume}>{heros}</g>
          )}
        </svg>

        {/* ───────── les notes : chaque terme est attaché à ce qui le rend nécessaire */}
        {P && (
          <>
            <Note W={W} H={H} x={0.084 * W} y={0.5 * H} l={0.2 * W} vers={[k0.x + 0.012 * W, 0.5 * H + 0.09 * H]} terme={n(0).concept} op={1 - pl(t, 0.16, 0.4)}>
              {n(0).explication}
            </Note>
            <Note W={W} H={H} x={L.xJ + 0.075 * W} y={L.yN(5.02)} l={0.2 * W} vers={[L.xJ + 0.008 * W + L.fs * 0.85, L.yN(5.02)]} terme={n(1).concept} op={presence(tBrut, 1)} clair>
              {n(1).explication}
            </Note>
            <Note W={W} H={H} x={0.084 * W} y={L.yN(VALEUR) - 0.045 * H} l={0.29 * W} vers={[0.096 * W, L.yN(VALEUR)]} terme={n(2).concept} op={pl(t, 1.72, 1.96) * (1 - pl(t, 2.08, 2.24))} pied>
              {n(2).explication}
            </Note>
            <Note W={W} H={H} x={L.x0h - 0.014 * W} y={L.yN(VALEUR) + 0.055 * H} l={0.3 * W} vers={[L.x0h - 0.014 * W, L.yZero]} terme={n(3).concept} op={pl(t, 2.92, 3) * (1 - pl(t, 3.16, 3.28))} clair>
              {n(3).explication}
            </Note>
            <Note W={W} H={H} x={0.66 * W} y={yLigneTexte(1) - L.fs * 0.32} l={0.25 * W} vers={[hx + L.fs * 10.8, yLigneTexte(1) - L.fs * 0.32]} terme={n(4).concept} op={presence(tBrut, 4) * opPlan} clair>
              {n(4).explication}
            </Note>
            <Note W={W} H={H} x={sx + 0.05 * W} y={sy - 0.05 * H} l={0.27 * W} vers={[sx + rPoint * 1.3, sy - rPoint * 1.1]} terme={n(5).concept} op={presence(tBrut, 5)} clair pied>
              {n(5).explication}
            </Note>
            <Note W={W} H={H} x={bx + rPoint * 2.6} y={by - L.fs * 3.5} l={0.27 * W} vers={[bx + rPoint * 0.75, by - rPoint * 0.75]} sansCible terme={n(6).concept} op={presence(tBrut, 6) * doute} clair pied>
              {n(6).explication}
            </Note>
            <Note W={W} H={H} x={0.66 * W} y={yLigneTexte(3) - L.fs * 0.32} l={0.25 * W} vers={[hx + L.fs * 13.4, yLigneTexte(3) - L.fs * 0.32]} terme={MESURE.scr.datumNom} op={presence(tBrut, 7)} clair>
              {SCR.UTM19_NAD83.note}
            </Note>
            <Note W={W} H={H} x={0.1 * W} y={0.5 * H} l={0.27 * W} vers={[sx - rPoint * 1.2, sy - rPoint * 1.2]} terme={n(7).concept} op={presence(tBrut, 8) * opVoisines} pied>
              {n(7).explication}
            </Note>
          </>
        )}

        <Recit
          pas={PAS}
          t={tBrut}
          W={W}
          H={H}
          portrait={L.portrait}
          reduit={reduit}
          numero="I"
          titre={EXPERIENCES[1].titre}
          idTitre="essai-titre-1"
          surFocusFin={() => { if (tBrut < PAS.length - 0.3) aller(PAS.length, false); }}
          fin={
            <div className="d-essai__avous">
              <p className="d-essai__dit">{X.fin.titre}</p>
              <p className="d-essai__phrase d-essai__phrase--donnee">
                <Fragment i={2} pas={2} aller={aller}>{X.fin.phrase.grandeur}</Fragment>{X.fin.phrase.de}{" "}
                <span className="d-essai__lie">
                  <Fragment i={0} pas={0} aller={aller}>{MESURE.valeurTexte}</Fragment>
                  {" "}
                  <Fragment i={1} pas={1} aller={aller}>{MESURE.unite}</Fragment>,
                </span>{" "}
                {X.fin.phrase.le}{" "}
                <Fragment i={3} pas={3} aller={aller}>
                  {MESURE.date}{X.fin.phrase.a}{MESURE.heure}
                </Fragment>
                {X.fin.phrase.aLa}{" "}
                <span className="d-essai__lie">
                  <Fragment i={4} pas={4} aller={aller}>{ETAPES[4].fragment}</Fragment>
                </span>{" "}
                <span className="d-essai__lie">
                  (<Fragment i={5} pas={5} aller={aller}>{ETAPES[5].fragment}</Fragment>
                  {" "};
                </span>{" "}
                <span className="d-essai__lie">
                  <Fragment i={6} pas={7} aller={aller}>{MESURE.scr.datumNom.replace(/[()]/g, "")}</Fragment>).
                </span>
              </p>
              <p className="d-essai__expl">
                {X.fin.cle.avant[0]}{X.fin.cle.avant[1]}{X.fin.cle.avant[2]}<span className="d-essai__cle d-essai__cle--descriptive">{LIBELLE_COMPOSANTE.descriptive}</span>,{" "}
                <span className="d-essai__cle d-essai__cle--temporelle">{LIBELLE_COMPOSANTE.temporelle}</span>, <span className="d-essai__cle d-essai__cle--spatiale">{LIBELLE_COMPOSANTE.spatiale}</span>{X.fin.cle.apres}
              </p>
            </div>
          }
        />
      </div>
    </section>
  );
});

const pos = (p: [number, number]) => ({ x: Number(p[0].toFixed(1)), y: Number(p[1].toFixed(1)) });

/** Un fragment de la phrase finale : un bouton qui ramène au pas correspondant. */
function Fragment({ i, pas, aller, children }: { i: number; pas: number; aller: (i: number) => void; children: ReactNode }) {
  const e = ETAPES[i];
  return (
    <button type="button" className={`d-essai__mot d-essai__mot--${e.composante}`} onClick={() => aller(pas)} title={X.fin.infobulle(typo(e.question), LIBELLE_COMPOSANTE[e.composante])}>
      {children}
    </button>
  );
}
