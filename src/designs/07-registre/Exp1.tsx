/**
 * Page I — la valeur prend son sens.
 *
 * Une seule composition, entièrement en caractères, qui se complète étape par
 * étape. La place de chaque élément dit son rôle : l’unité colle au nombre, la
 * grandeur le coiffe, le temps est un axe de chiffres au pied de la page,
 * l’espace deux axes de chiffres sur ses bords ; le système de référence est
 * la ligne qui nomme ces axes. Tant qu’il manque, le nombre est imprimé en deux
 * encres qui ne tombent pas au même endroit.
 *
 * Les chasses utilisées pour composer (interlettrage de la tête, position de
 * l’unité) ont été mesurées dans le navigateur — voir CHASSE dans util.ts.
 */
import { useId, useMemo, useState, type CSSProperties } from "react";
import { ETAPES, EXPERIENCES, MESURE, MAREE, maree, nb, degres, lectures, MODULE } from "../../core/content";
import { REGION, stations, stationVQ, vue } from "../../core/geo";
import { versPlan } from "../../core/geodesy";
import { useTaille } from "../../core/hooks";
import { CHASSE, corps, type PageProps } from "./util";
import { TrameFleuve } from "./Fleuve";

const borne = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
/** Direction (unitaire, dans le plan) de la lecture NAD27 par rapport à la lecture NAD83. */
const DIR_B = (() => { const b = lectures().B, n = Math.hypot(b.dE, b.dN) || 1; return { x: b.dE / n, y: b.dN / n }; })();
const fGmax = (W: number, Ih: number) => Math.min(W / 3.32, Ih / 1.36);
const t = (x: number, y: number): CSSProperties => ({ transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)` });

export function Exp1({ u }: PageProps) {
  const [i, setI] = useState(0);
  const e = ETAPES[i];
  const [ref, { largeur: W, hauteur: H }] = useTaille<HTMLDivElement>();
  const { petit } = corps(u);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");

  // ── géométrie fixe de la scène : trois bandes de chiffres autour d’un intérieur
  const g = useMemo(() => {
    const mL = petit * 2.2, mT = petit * 3.7, mB = petit * 5.6;
    const Iw = Math.max(40, W - mL), Ih = Math.max(40, H - mT - mB);
    const v = vue(REGION, Iw, Ih, "contain");
    const X = (E: number) => mL + v.x(E), Y = (N: number) => mT + v.y(N);
    const haut = v.inv(0, Math.max(0, v.y(REGION.ymax))).N, gauche = v.inv(Math.max(0, v.x(REGION.xmin)), 0).E;
    // où un méridien coupe le bord supérieur, où un parallèle coupe le bord gauche
    const xMeridien = (lon: number) => {
      const a = versPlan({ lon, lat: 46.6 }), b = versPlan({ lon, lat: 47.15 });
      return X(a.E + ((b.E - a.E) * (haut - a.N)) / (b.N - a.N));
    };
    const yParallele = (lat: number) => {
      const a = versPlan({ lon: -71.75, lat }), b = versPlan({ lon: -70.7, lat });
      return Y(a.N + ((b.N - a.N) * (gauche - a.E)) / (b.E - a.E));
    };
    const xS = xMeridien(stationVQ.lon), yS = yParallele(stationVQ.lat);
    const longitudes: { x: number; txt: string }[] = [];
    for (let k = -717; k <= -707; k++) {
      const x = xMeridien(k / 10);
      if (x > mL + petit && x < W - petit && Math.abs(x - xS) > petit * 5.2) longitudes.push({ x, txt: nb(-k / 10, 1) + "°" });
    }
    const latitudes: { y: number; txt: string }[] = [];
    for (let k = 466; k <= 471; k++) {
      const y = yParallele(k / 10);
      if (y > mT + petit && y < H - mB - petit && Math.abs(y - yS) > petit * 5.2) latitudes.push({ y, txt: nb(k / 10, 1) + "°" });
    }
    // l’axe des heures s’éclaircit quand la page est étroite : une heure sur deux, ou sur trois
    const pasHeure = Iw / 24 >= petit * 2.3 ? 1 : Iw / 12 >= petit * 2.3 ? 2 : 3;
    const heures = Array.from({ length: 24 }, (_, h) => ({ h, x: mL + ((h + 0.5) / 24) * Iw, niveau: maree(h + 0.5) })).filter((hh) => hh.h % pasHeure === 0);
    const xHeure = (h: number) => mL + (h / 24) * Iw;
    return { mL, mT, mB, Iw, Ih, v, X, Y, xS, yS, longitudes, latitudes, heures, xHeure, P: { x: X(stationVQ.x), y: Y(stationVQ.y) } };
  }, [W, H, petit]);

  // ── mise en page des pièces mobiles selon l’étape
  const grand = i <= 4;
  /** Page étroite : le toponyme se réduit au nom propre, les voisines à leur valeur. */
  const serre = g.Iw < 520;
  const cSous = Math.max(petit, 0.085 * fGmax(W, g.Ih));
  const f0 = Math.min(W / 2.2, (H - petit * 2) / 0.78);
  const fG = fGmax(W, g.Ih);
  const f5 = borne(g.Iw / 9.5, 44, 124);
  const f = i === 0 ? f0 : grand ? fG : f5;
  const hautBloc = g.mT + (g.Ih - 1.28 * fG) / 2;

  let xN: number, yN: number, yTete: number, cTete: number, ilTete: number, yTopo: number, cTopo: number;
  if (i === 0) {
    xN = -0.075 * W;
    yN = H / 2 + 0.35 * f0;
    cTete = 0.12 * f0; ilTete = 0.106 * f0; yTete = yN - 0.78 * f0;
    cTopo = 0.105 * f0; yTopo = yN + 0.3 * f0;
  } else if (grand) {
    xN = 0;
    yN = hautBloc + 0.854 * fG;
    cTete = 0.12 * fG; ilTete = ((CHASSE.nombre * fG - CHASSE.tete * cTete) / 11.6);
    yTete = hautBloc + 0.084 * fG;
    cTopo = Math.max(petit, 0.105 * fG); yTopo = yN + Math.max(0.3 * fG, 0.21 * fG + cTopo);
  } else {
    cTopo = Math.max(petit, 0.19 * f5);
    // le bloc pend à droite du signe ; s’il sortait de la page, il recule
    const largeurBloc = Math.max((CHASSE.nombre + 0.07 + CHASSE.m) * f5, (serre ? 11 : 17.2) * cTopo);
    xN = Math.min(g.P.x + 0.16 * f5, W - 4 - largeurBloc);
    cTete = Math.max(petit, 0.17 * f5); ilTete = 0.12 * cTete;
    yTete = g.P.y + 0.14 * f5 + cTete * 0.72;
    yN = yTete + 0.84 * f5;
    yTopo = yN + 0.12 * f5 + cTopo * 0.72;
  }
  // l’encre rouge part dans la direction réelle de la lecture NAD27 (amplitude amplifiée, annoncée en note)
  const fantome = i === 5 ? { x: (DIR_B.x * 0.14) * f5, y: (-DIR_B.y * 0.14) * f5 } : { x: 0, y: 0 };
  const vis = (cond: boolean): CSSProperties => ({ opacity: cond ? 1 : 0 });
  const niv = (n: number) => 170 + 730 * borne((n - MAREE.basseMer) / (MAREE.pleineMer - MAREE.basseMer), 0, 1);

  const autres = stations.filter((s) => s.id !== stationVQ.id);
  const fragment = (() => {
    const pos = e.lecture.toLocaleLowerCase("fr").indexOf(e.fragment.toLocaleLowerCase("fr"));
    if (pos < 0 || i === 0) return <>{e.lecture}</>;
    return (
      <>
        {e.lecture.slice(0, pos)}
        <b>{e.lecture.slice(pos, pos + e.fragment.length)}</b>
        {e.lecture.slice(pos + e.fragment.length)}
      </>
    );
  })();

  return (
    <div className="d-registre__p d-registre__p1">
      <header className="d-registre__tete">
        <h2 className="d-registre__titre">
          <span>I</span> {EXPERIENCES[1].titre}
        </h2>
        <p className="d-registre__chapo">{EXPERIENCES[1].idee}</p>
      </header>

      <div className="d-registre__scene" ref={ref}>
        {W > 0 && (
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ pointerEvents: "none" }} role="img" aria-label={`${e.lecture} — ${e.concept}`}>

            {/* le système de référence : la ligne qui nomme les deux axes */}
            <g className="d-registre__t" style={vis(i >= 5)} fontSize={petit}>
              <text x={g.mL} y={petit * 1.15} className="d-registre__t" style={{ ...vis(i === 5), letterSpacing: W > petit * 58 ? "0.14em" : "0.04em", fontWeight: 400 }}>
                {W > petit * 40 ? "SYSTÈME DE RÉFÉRENCE : NON PRÉCISÉ — LE NOMBRE EST HORS REGISTRE" : "SYSTÈME NON PRÉCISÉ — HORS REGISTRE"}
              </text>
              <text x={g.mL} y={petit * 1.15} className="d-registre__t" style={vis(i >= 6)}>
                <tspan style={{ fontWeight: 900, fontStretch: "125%", letterSpacing: "0.1em" }}>NAD83 (SCRS) · EPSG:4617</tspan>
                {W > petit * 58 && (
                  <tspan dx={petit * 0.9} style={{ fontWeight: 300 }}>
                    latitude et longitude sur l’ellipsoïde {MESURE.scr.ellipsoide.nom}
                  </tspan>
                )}
              </text>
            </g>

            {/* l’espace : deux axes de chiffres sur les bords */}
            <g className="d-registre__t" style={vis(i >= 5)} fontSize={petit} textAnchor="middle">
              {g.longitudes.map((l) => (
                <text key={l.txt} x={l.x} y={g.mT - petit * 0.75} style={{ fontWeight: 300, fontStretch: "75%" }}>
                  {l.txt}
                </text>
              ))}
              <text x={g.xS} y={g.mT - petit * 0.75} fontSize={petit * 1.12} style={{ fontWeight: 900 }}>
                {degres(stationVQ.lon, "lon")}
              </text>
              {g.latitudes.map((l) => (
                <text key={l.txt} transform={`translate(${g.mL - petit * 0.75} ${l.y}) rotate(-90)`} style={{ fontWeight: 300, fontStretch: "75%" }}>
                  {l.txt}
                </text>
              ))}
              <text transform={`translate(${g.mL - petit * 0.75} ${g.yS}) rotate(-90)`} fontSize={petit * 1.12} style={{ fontWeight: 900 }}>
                {degres(stationVQ.lat, "lat")}
              </text>
            </g>

            {/* le temps : un axe de chiffres au pied de la page */}
            <g className="d-registre__t" style={vis(i >= 3)} fontSize={petit}>
              <text x={g.xHeure(7.5)} y={H - g.mB + petit * 1.5} fontSize={petit * 1.5} style={{ fontWeight: 900, fontStretch: "110%" }}>
                {MESURE.heure}
                <tspan dx={petit * 0.7} fontSize={petit} style={{ fontWeight: 400, fontStretch: "100%", letterSpacing: "0.12em" }}>
                  {MESURE.date.toLocaleUpperCase("fr")}
                </tspan>
              </text>
              <g textAnchor="middle" style={{ fontVariantNumeric: "tabular-nums" }}>
                {g.heures.map((hh) => (
                  <text key={hh.h} x={hh.x} y={H - g.mB + petit * 3.1} style={{ fontWeight: hh.h === 7 ? 900 : 300, fontStretch: "75%" }}>
                    {String(hh.h).padStart(2, "0")}
                  </text>
                ))}
                {g.heures.map((hh) => (
                  <text key={hh.h} x={hh.x} y={H - g.mB + petit * 4.5} style={{ fontWeight: niv(hh.niveau), fontStretch: "75%" }}>
                    {nb(hh.niveau, 1)}
                  </text>
                ))}
              </g>
              <text x={g.mL - petit * 0.5} y={H - g.mB + petit * 3.1} textAnchor="end" style={{ fontWeight: 700 }}>
                h
              </text>
              <text x={g.mL - petit * 0.5} y={H - g.mB + petit * 4.5} textAnchor="end" style={{ fontWeight: 700 }}>
                m
              </text>
            </g>

            {/* le voisinage : le fleuve, fait de son nom, et quatre autres valeurs à leur place */}
            <g className="d-registre__t" style={vis(i >= 7)}>
              <g transform={`translate(${g.mL} ${g.mT})`}>
                <TrameFleuve v={g.v} corps={petit} id={uid + "fl"} graisse={500} interligne={1.05} />
              </g>
            </g>

            {/* la grandeur : une tête courante, interlettrée à la mesure du nombre */}
            <text className={"d-registre__t" + (grand ? "" : " d-registre__halo")} fontSize={cTete} style={{ ...t(i >= 5 ? xN : Math.max(0, xN), yTete), ...vis(i >= 2), letterSpacing: ilTete, fontWeight: 700, fontStretch: "125%" }}>
              {MESURE.grandeur.toLocaleUpperCase("fr")}
            </text>

            {/* le lieu : un toponyme en capitales espacées */}
            <text className={"d-registre__t" + (grand ? "" : " d-registre__halo")} fontSize={cTopo} style={{ ...t(Math.max(0, xN), yTopo), ...vis(i >= 4), letterSpacing: grand ? cTopo * 0.16 : cTopo * 0.08, fontWeight: 800, fontStretch: "125%" }}>
              {(serre && !grand ? MESURE.station : ETAPES[4].fragment).toLocaleUpperCase("fr")}
            </text>
            <text className="d-registre__t" fontSize={grand ? cSous : petit} style={{ ...t(Math.max(0, xN), yTopo + (grand ? cSous * 1.35 : petit * 1.3)), ...vis(i === 4), fontStyle: "italic", fontWeight: 300 }}>
              {MESURE.cours}
            </text>

            {/* le nombre : noir tant qu’il n’est nulle part ; en deux encres dès qu’il prétend être quelque part */}
            <text className="d-registre__t d-registre__nombre" fontSize={f} style={{ ...t(xN, yN), ...vis(i < 5) }}>
              {MESURE.valeurTexte}
            </text>
            <text className="d-registre__t d-registre__nombre d-registre__bleu" fontSize={f} style={{ ...t(xN, yN), ...vis(i >= 5) }}>
              {MESURE.valeurTexte}
            </text>
            <text className="d-registre__t d-registre__nombre d-registre__rouge" fontSize={f} style={{ ...t(xN + fantome.x, yN + fantome.y), ...vis(i >= 5) }}>
              {MESURE.valeurTexte}
            </text>
            <text className="d-registre__t" fontSize={f} style={{ ...t(xN + (CHASSE.nombre + 0.07) * f, yN), ...vis(i >= 1), fontWeight: 100 }}>
              {MESURE.unite}
            </text>

            {/* la position : un signe, au croisement de ses deux coordonnées */}
            <g textAnchor="middle" fontSize={f5 * 0.5} style={{ fontWeight: 500 }}>
              <text className="d-registre__t d-registre__bleu" style={{ ...t(g.P.x, g.P.y + f5 * 0.17), ...vis(i >= 5) }}>
                +
              </text>
              <text className="d-registre__t d-registre__rouge" style={{ ...t(g.P.x + fantome.x, g.P.y + f5 * 0.17 + fantome.y), ...vis(i >= 5) }}>
                +
              </text>
            </g>
            {/* les quatre autres valeurs, chacune à sa place (en dernier : elles restent lisibles) */}
            <g className="d-registre__t d-registre__halo" style={vis(i >= 7)}>
              {autres.map((s) => {
                const x = g.X(s.x), y = g.Y(s.y), aDroite = x > g.mL + g.Iw * 0.8;
                const c = serre ? petit * 1.15 : f5 * 0.36;
                return (
                  <g key={s.id} textAnchor={aDroite ? "end" : "start"}>
                    <text x={x} y={y - petit * 0.25} fontSize={c} style={{ fontWeight: niv(s.niveau), fontVariantNumeric: "tabular-nums" }}>
                      {nb(s.niveau, 2)}
                    </text>
                    {!serre && (
                      <text x={x} y={y + petit * 1.0} fontSize={petit} style={{ fontWeight: 700, letterSpacing: "0.1em" }}>
                        {s.nom.replace(/ \(.*/, "").toLocaleUpperCase("fr")}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          </svg>
        )}
      </div>

      <div className="d-registre__colophon">
        <p className="d-registre__question">{e.question}</p>
        <p className="d-registre__concept">{e.concept}</p>
        <p className="d-registre__explication">{e.explication}</p>
        <ol className="d-registre__sommaire" aria-label="Les huit étapes">
          {ETAPES.map((et, k) => (
            <li key={et.id}>
              <button type="button" aria-current={k === i ? "step" : undefined} data-etat={k < i ? "fait" : k === i ? "ici" : "avenir"} onClick={() => setI(k)}>
                <span className="d-registre__num">{k}</span>
                <span>{et.ajout}</span>
              </button>
            </li>
          ))}
        </ol>
        <div className="d-registre__pas">
          <button type="button" onClick={() => setI((k) => Math.max(0, k - 1))} disabled={i === 0}>
            ‹ précédent
          </button>
          <button type="button" onClick={() => setI((k) => Math.min(ETAPES.length - 1, k + 1))} disabled={i === ETAPES.length - 1}>
            suivant ›
          </button>
        </div>
      </div>

      <p className="d-registre__lecture" aria-live="polite">
        {fragment}
      </p>
      <p className="d-registre__note">{i >= 3 ? "Niveaux d’eau heure par heure : valeurs d’exemple ; la graisse suit le niveau. " : ""}{i === 5 ? "Décalage des deux encres amplifié pour être visible à cette échelle. " : ""}{i >= 7 ? MODULE.avertissement : ""}</p>
    </div>
  );
}
