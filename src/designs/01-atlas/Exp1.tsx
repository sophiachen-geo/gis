/** Planche I — la valeur s’imprime passe d’encre après passe d’encre. */
import { useMemo, useState, type CSSProperties } from "react";
import { ETAPES, MESURE, degres, dms, nb } from "../../core/content";
import { REGION, cheminEau, chemin, region, stationVQ, stations } from "../../core/geo";
import { depuisPlan } from "../../core/geodesy";
import { Cadre, Planche, typo, amorcesGeo, croiseMeridien, croiseParallele, fenetre, useAtlas, useCadre, type Epingle, type Graduation } from "./commun";
import { AXE_AMONT, AXE_AVAL, courbe, tient } from "./hydro";

const CENTRE = (() => {
  const xs = stations.map((s) => s.x), ys = stations.map((s) => s.y);
  return { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2 };
})();

/** Où poser l’étiquette de chaque station voisine (dx, dy en unités u ; ancrage). */
const POSE: Record<string, { dx: number; dy: number; ancre: "start" | "end" }> = {
  neuville: { dx: -0.4, dy: -2.6, ancre: "start" },
  "saint-nicolas": { dx: 0.9, dy: 1.7, ancre: "start" },
  lauzon: { dx: 0.9, dy: 1.9, ancre: "start" },
  "saint-francois": { dx: -0.9, dy: 1.6, ancre: "end" },
};
const COURT: Record<string, string> = { "saint-francois": "Saint-François" };

export function Exp1() {
  const { u } = useAtlas();
  const [etape, setEtape] = useState(0);
  const [ret, setRet] = useState<{ x: number; y: number } | null>(null);
  const c = useCadre((ratio) => fenetre(CENTRE, 72000, ratio, REGION), []);
  const v = c.v;
  const a = (n: number) => etape >= n;
  const E = ETAPES[etape];
  const indefini = etape === 5;

  const geo = useMemo(() => (v ? amorcesGeo(v, u * 7.5) : null), [v, u]);
  const eau = useMemo(() => (v ? cheminEau(v) : ""), [v]);
  const rivieres = useMemo(() => (v ? chemin(region.rivieres.filter((r) => r.nom).flatMap((r) => r.lignes), v) : ""), [v]);
  const axes = useMemo(() => {
    if (!v) return [] as { id: string; d: string }[];
    return [{ id: "at-axe1-amont", pts: AXE_AMONT(304500, 327000) }, { id: "at-axe1-aval", pts: AXE_AVAL() }]
      .filter((a) => tient(a.pts, v, 20, u * 1.4, 0.26))
      .map((a) => ({ id: a.id, d: courbe(a.pts, v) }));
  }, [v, u]);

  // Le point : méridien et parallèle de la station jusqu’aux bords du cadre.
  const pin = useMemo(() => {
    if (!v) return null;
    const [x, y] = v.pt(stationVQ.x, stationVQ.y);
    const xb = v.x(croiseMeridien(stationVQ.lon, v.emprise.ymin, stationVQ.x));
    const yg = v.y(croiseParallele(stationVQ.lat, v.emprise.xmin, stationVQ.y));
    return { x, y, xb, yg };
  }, [v]);

  const graduations: Partial<Record<"bas" | "haut" | "gauche" | "droite", Graduation>> =
    geo && a(5)
      ? {
          bas: { amorces: geo.bas, indefini },
          gauche: { amorces: geo.gauche, indefini },
          haut: { amorces: geo.haut.map((x) => ({ pos: x.pos })), indefini },
          droite: { amorces: geo.droite.map((x) => ({ pos: x.pos })), indefini },
        }
      : {};
  const doute = indefini ? " ?" : "";
  const epingles: Epingle[] =
    pin && a(5)
      ? [
          { cote: "bas", pos: pin.xb, texte: dms(stationVQ.lon, "lon") + doute, encre: indefini ? "gris" : "noir" },
          { cote: "gauche", pos: pin.yg, texte: dms(stationVQ.lat, "lat") + doute, encre: indefini ? "gris" : "noir" },
        ]
      : [];

  const lecture = useMemo(() => {
    if (!v || !ret || !a(5)) return undefined;
    const p = depuisPlan(v.inv(ret.x, ret.y));
    return { bas: dms(p.lon, "lon") + doute, gauche: dms(p.lat, "lat") + doute };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v, ret, etape]);

  const grand = Math.min(c.h * 0.34, c.w * 0.19);
  const heros = pin && a(5) ? { x: pin.x, y: pin.y } : { x: c.w / 2, y: c.h / 2 };
  const etiquette = a(4);

  const carte = (
    <Cadre
      c={c}
      etiquette={
        a(7)
          ? "Planche achevée : le fleuve Saint-Laurent et cinq stations de niveau d’eau, dont Vieux-Québec, 4,38 mètres."
          : a(5)
            ? "Papier blanc gradué en latitude et en longitude ; un point, la station Vieux-Québec."
            : `Papier blanc. ${E.lecture}`
      }
      graduations={graduations}
      epingles={epingles}
      reticule={a(5) ? ret : null}
      lecture={lecture}
      surReticule={a(5) ? setRet : undefined}
      html={
        <div className={"at-heros" + (etiquette ? " at-heros--etiquette" : "")} style={{ left: heros.x, top: heros.y, "--grand": `${grand}px` } as CSSProperties}>
          <svg className="at-heros__symbole" width={u * 1.1} height={u * 1.1} viewBox="-6 -6 12 12" aria-hidden="true">
            <path d="M0 -5 L5 4 L-5 4 Z" />
          </svg>
          <div className="at-heros__bloc">
            <span className="at-heros__sujet" data-on={a(2) && !etiquette}>
              Niveau d’eau
            </span>
            <span className="at-heros__lieu" data-on={etiquette}>
              Vieux-Québec
            </span>
            <span className="at-heros__nombre">
              {MESURE.valeurTexte}
              {a(1) && <span className="at-heros__unite">&nbsp;m</span>}
            </span>
            <span className="at-heros__date" data-on={a(3) && !etiquette}>
              Levé du 14 mai 2024, 7&nbsp;h&nbsp;30
            </span>
          </div>
        </div>
      }
    >
      {v && pin && (
        <>
          {a(7) && (
            <g className="at-encre at-encre--bleu">
              <path d={eau} className="at-eau" fillRule="evenodd" />
              <path d={rivieres} className="at-riviere" />
              {axes.map((ax) => (
                <g key={ax.id}>
                  <path id={ax.id} d={ax.d} fill="none" />
                  <text className="at-hydronyme at-hydronyme--serre" fontSize={u * 1.4} dy={u * 0.42}>
                    <textPath href={`#${ax.id}`} startOffset="50%" textAnchor="middle">
                      Fleuve Saint-Laurent
                    </textPath>
                  </text>
                </g>
              ))}
            </g>
          )}
          {a(5) && (
            <g className={"at-reperage" + (indefini ? " at-reperage--indefini" : "")}>
              <line x1={pin.x} y1={pin.y} x2={pin.xb} y2={c.h} />
              <line x1={pin.x} y1={pin.y} x2={0} y2={pin.yg} />
            </g>
          )}
          {a(7) &&
            stations
              .filter((s) => s.id !== stationVQ.id)
              .map((s) => {
                const [x, y] = v.pt(s.x, s.y);
                const p = POSE[s.id];
                return (
                  <g key={s.id} className="at-station at-encre">
                    <path d="M0 -5 L5 4 L-5 4 Z" transform={`translate(${x} ${y}) scale(${u / 11})`} />
                    <text x={x + p.dx * u} y={y + p.dy * u} textAnchor={p.ancre} className="at-station__nom" fontSize={u * 1.08}>
                      {COURT[s.id] ?? s.nom}
                    </text>
                    <text x={x + p.dx * u} y={y + p.dy * u + u * 1.55} textAnchor={p.ancre} className="at-station__val" fontSize={u * 1.6}>
                      {nb(s.niveau, 2)}
                      <tspan className="at-station__unite">&nbsp;m</tspan>
                    </text>
                  </g>
                );
              })}
        </>
      )}
    </Cadre>
  );

  const pied = (
    <dl className="at-cartouche" aria-label="Cartouche de la planche">
      {ETAPES.map((e, i) => (
        <div key={e.id} data-on={i <= etape} data-courant={i === etape}>
          <dt>{e.ajout}</dt>
          <dd>{i <= etape ? (e.id === "coordonnees" ? `${degres(stationVQ.lat, "lat")}, ${degres(stationVQ.lon, "lon")}` : e.fragment) : "—"}</dd>
        </div>
      ))}
    </dl>
  );

  const marge = (
    <>
      <section aria-label="Passes d’encre">
        <p className="at-rubrique">Passes d’encre</p>
        <ol className="at-passes">
          {ETAPES.map((e, i) => (
            <li key={e.id}>
              <button type="button" aria-current={i === etape ? "step" : undefined} data-fait={i <= etape} onClick={() => setEtape(i)}>
                <span className="at-passes__carre" aria-hidden="true" />
                <span className="at-passes__n">{i + 1}</span>
                <span>{e.ajout}</span>
              </button>
            </li>
          ))}
        </ol>
        <div className="at-pasapas">
          <button type="button" onClick={() => setEtape((n) => Math.max(0, n - 1))} disabled={etape === 0}>
            <span aria-hidden="true">←</span> Passe précédente
          </button>
          <button type="button" className="at-pasapas__suiv" onClick={() => setEtape((n) => Math.min(ETAPES.length - 1, n + 1))} disabled={etape === ETAPES.length - 1}>
            Passe suivante <span aria-hidden="true">→</span>
          </button>
        </div>
      </section>
      <section className="at-notice" aria-live="polite">
        <p className="at-question">{typo(E.question)}</p>
        <p className="at-concept">{E.concept}</p>
        <p className="at-texte">{typo(E.explication)}</p>
        <p className="at-lecture">
          <span className="at-lecture__titre">S’écrit</span>
          {typo(E.lecture)}
        </p>
      </section>
    </>
  );

  return <Planche carte={carte} pied={pied} marge={marge} />;
}
