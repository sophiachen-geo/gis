/**
 * Planche I — la valeur s’imprime passe d’encre après passe d’encre.
 * Les sept premières passes se tirent sur une feuille cadrée sur la station ; à la huitième,
 * la caméra recule jusqu’à la région et l’hydrographie s’imprime : c’est le voisinage.
 */
import { useMemo, useState, type CSSProperties, type KeyboardEvent } from "react";
import { AMBIGUITE_GEO, ETAPES, MESURE, distanceLisible, dms, nb } from "../../core/content";
import { REGION, stationVQ, stations, type Emprise } from "../../core/geo";
import { SCR, depuisPlan } from "../../core/geodesy";
import { Cadre, EchelleGraphique, Planche, typo, amorcesGeo, croiseMeridien, croiseParallele, echelleNominale, fenetre, useAtlas, useCadre, type Epingle, type Graduation } from "./commun";
import { Hydro, PortDetail, largeurTerrain, rampe } from "./fond";
import { AXE_AMONT, AXE_AVAL, courbe, tient } from "./hydro";

const CENTRE = (() => {
  const xs = stations.map((s) => s.x), ys = stations.map((s) => s.y);
  return { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2 };
})();

/** Feuille de la station : 620 m de large ; la station un peu à droite et au-dessous du centre. */
const cadreStation = (ratio: number): Emprise => {
  const w = 620, h = w / ratio;
  const cx = stationVQ.x - w * 0.05, cy = stationVQ.y + h * 0.06;
  return { xmin: cx - w / 2, xmax: cx + w / 2, ymin: cy - h / 2, ymax: cy + h / 2 };
};

/** Où poser l’étiquette de chaque station voisine (dx, dy en unités u ; ancrage). */
const POSE: Record<string, { dx: number; dy: number; ancre: "start" | "end" }> = {
  neuville: { dx: -0.4, dy: -2.6, ancre: "start" },
  "saint-nicolas": { dx: 0.9, dy: 1.7, ancre: "start" },
  lauzon: { dx: 0.9, dy: 1.9, ancre: "start" },
  "saint-francois": { dx: -0.9, dy: 1.6, ancre: "end" },
};
const COURT: Record<string, string> = { "saint-francois": "Saint-François" };
const DERNIERE = ETAPES.length - 1;
const TRIANGLE = "M0 -5 L5 4 L-5 4 Z";

/** Notice de levé, composée comme le cartouche d’une carte : elle se remplit champ par champ. */
function NoticeLeve({ etape }: { etape: number }) {
  const a = (n: number) => etape >= n;
  const champs: { n: number; nom: string; valeur: string }[] = [
    { n: 3, nom: "Levé du", valeur: `${MESURE.date}, à ${MESURE.heure} (${MESURE.fuseau})` },
    { n: 4, nom: "Station", valeur: `${MESURE.station}, ${MESURE.cours}` },
    { n: 5, nom: "Position", valeur: `${dms(stationVQ.lat, "lat")}, ${dms(stationVQ.lon, "lon")}` },
    { n: 6, nom: "Système de référence", valeur: `${SCR.GEO_NAD83.datumNom} — EPSG:${SCR.GEO_NAD83.epsg}` },
    { n: 7, nom: "Voisinage", valeur: `${stations.length} stations le long du fleuve` },
  ];
  return (
    <section className="at-leve" aria-label="Notice de levé">
      <div className="at-leve__titre">
        <p className="at-leve__sujet" data-on={a(2)}>
          Niveau d’eau
        </p>
        <p className="at-leve__valeur" data-courant={etape <= 1}>
          {MESURE.valeurTexte}
          {a(1) && <span>&nbsp;m</span>}
        </p>
        <p className="at-leve__zero" data-on={a(2)}>
          au-dessus du zéro des cartes
        </p>
      </div>
      <dl className="at-leve__champs">
        {champs.map((c) => (
          <div key={c.nom} data-on={a(c.n)} data-courant={etape === c.n}>
            <dt>{c.nom}</dt>
            <dd>{a(c.n) ? c.valeur : <span className="at-leve__blanc" aria-label="pas encore porté" />}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function Exp1() {
  const { u, etape, setEtape } = useAtlas();
  const [ret, setRet] = useState<{ x: number; y: number } | null>(null);
  const loin = etape >= DERNIERE;
  const c = useCadre((ratio) => (loin ? fenetre(CENTRE, 72000, ratio, REGION) : cadreStation(ratio)), [loin]);
  const v = c.v;
  const a = (n: number) => etape >= n;
  const E = ETAPES[etape];
  const indefini = etape === 5;
  const fixe = !c.mouvement;
  const pres = v ? largeurTerrain(v) < 5000 : true;

  const geo = useMemo(() => (v ? amorcesGeo(v, u * 7.5) : null), [v, u]);
  const axes = useMemo(() => {
    if (!v || !fixe || !loin) return [] as { id: string; d: string }[];
    return [{ id: "at-axe1-amont", pts: AXE_AMONT(304500, 327000) }, { id: "at-axe1-aval", pts: AXE_AVAL() }]
      .filter((x) => tient(x.pts, v, 20, u * 1.4, 0.26))
      .map((x) => ({ id: x.id, d: courbe(x.pts, v) }));
  }, [v, u, fixe, loin]);

  // Le point : méridien et parallèle de la station jusqu’aux bords du cadre.
  const pin = useMemo(() => {
    if (!v) return null;
    const [x, y] = v.pt(stationVQ.x, stationVQ.y);
    const xb = v.x(croiseMeridien(stationVQ.lon, v.emprise.ymin, stationVQ.x));
    const yg = v.y(croiseParallele(stationVQ.lat, v.emprise.xmin, stationVQ.y));
    // La même latitude et la même longitude, si elles étaient exprimées en NAD27 : 36 m plus à l’est.
    const [gx, gy] = v.pt(AMBIGUITE_GEO.nad27.x, AMBIGUITE_GEO.nad27.y);
    return { x, y, xb, yg, gx, gy };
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
    const dec = pres ? 1 : 0;
    return { bas: dms(p.lon, "lon", dec) + doute, gauche: dms(p.lat, "lat", dec) + doute };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v, ret, etape, pres]);

  const grand = Math.min(c.h * 0.34, c.w * 0.19);
  const etiquette = a(4);
  const heros = pin && etiquette ? { x: pin.x, y: pin.y } : { x: c.w / 2, y: c.h / 2 };

  const carte = (
    <Cadre
      c={c}
      etiquette={
        loin
          ? "Planche achevée : le fleuve Saint-Laurent et cinq stations de niveau d’eau, dont Vieux-Québec, 4,38 mètres."
          : indefini
            ? `Papier blanc gradué en latitude et en longitude, système inconnu : deux points possibles pour la station, à ${distanceLisible(AMBIGUITE_GEO.ecart)} l’un de l’autre.`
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
        <div
          className={"at-heros" + (etiquette ? " at-heros--etiquette" : "") + (loin ? " at-heros--region" : "") + (c.mouvement ? " at-heros--suit" : "")}
          style={{ left: heros.x, top: heros.y, "--grand": `${grand}px` } as CSSProperties}
        >
          <svg className="at-heros__symbole" width={u * 1.1} height={u * 1.1} viewBox="-6 -6 12 12" aria-hidden="true">
            <path d={TRIANGLE} />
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
          {loin && (
            <g className="at-encre">
              <Hydro v={v} />
              <PortDetail v={v} opacite={rampe(v, 4500, 2500)} planimetrie={false} />
              {axes.map((ax) => (
                <g key={ax.id} className="at-ecrit">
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
            <g className={"at-reperage" + (indefini ? " at-reperage--indefini" : "") + (loin ? " at-reperage--fin" : "")}>
              <line x1={pin.x} y1={pin.y} x2={pin.xb} y2={c.h} />
              <line x1={pin.x} y1={pin.y} x2={0} y2={pin.yg} />
            </g>
          )}
          {indefini && fixe && (
            <g className="at-doute at-ecrit">
              <line x1={pin.x} y1={pin.y + u * 2.3} x2={pin.gx} y2={pin.gy + u * 2.3} className="at-doute__cote" />
              <line x1={pin.x} y1={pin.y + u * 0.9} x2={pin.x} y2={pin.y + u * 2.75} className="at-doute__attache" />
              <line x1={pin.gx} y1={pin.gy + u * 0.9} x2={pin.gx} y2={pin.gy + u * 2.75} className="at-doute__attache" />
              <text x={(pin.x + pin.gx) / 2} y={pin.y + u * 3.95} textAnchor="middle" fontSize={u * 1.5} className="at-doute__dist">
                {distanceLisible(AMBIGUITE_GEO.ecart)}
              </text>
              <path d={TRIANGLE} transform={`translate(${pin.gx} ${pin.gy}) scale(${u / 10})`} className="at-doute__point" />
              <text x={pin.gx + u * 1.1} y={pin.gy - u * 0.55} fontSize={u * 1.15} className="at-doute__nom">
                … ou ici, si ces chiffres sont en NAD27{" "}?
              </text>
              <text x={pin.x - u * 0.9} y={pin.y + u * 1.75} textAnchor="end" fontSize={u * 1.15} className="at-doute__nom at-doute__nom--noir">
                ici, s’ils sont en NAD83{" "}?
              </text>
            </g>
          )}
          {loin &&
            stations
              .filter((s) => s.id !== stationVQ.id)
              .map((s) => {
                const [x, y] = v.pt(s.x, s.y);
                const p = POSE[s.id];
                return (
                  <g key={s.id} className="at-station at-encre">
                    <path d={TRIANGLE} transform={`translate(${x} ${y}) scale(${u / 11})`} />
                    {fixe && (
                      <g className="at-ecrit">
                        <text x={x + p.dx * u} y={y + p.dy * u} textAnchor={p.ancre} className="at-station__nom" fontSize={u * 1.08}>
                          {COURT[s.id] ?? s.nom}
                        </text>
                        <text x={x + p.dx * u} y={y + p.dy * u + u * 1.55} textAnchor={p.ancre} className="at-station__val" fontSize={u * 1.6}>
                          {nb(s.niveau, 2)}
                          <tspan className="at-station__unite">&nbsp;m</tspan>
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}
        </>
      )}
    </Cadre>
  );

  const pied = (
    <div className="at-pied1">
      <div className="at-pied1__echelle">
        {a(5) && v ? (
          <>
            <EchelleGraphique v={v} nominal={echelleNominale(v.emprise)} />
            <p className="at-note at-note--nue">{loin ? "Hydrographie\u00a0: © les contributeurs d’OpenStreetMap (ODbL)." : indefini ? "Graduations en degrés, minutes et secondes — système de référence non précisé." : `Graduations en degrés, minutes et secondes. ${SCR.GEO_NAD83.datumNom}.`}</p>
          </>
        ) : (
          <p className="at-pied1__vierge">Feuille vierge : sans coordonnées, ni échelle ni orientation.</p>
        )}
      </div>
      <NoticeLeve etape={etape} />
    </div>
  );

  const touchePasses = (e: KeyboardEvent) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    e.preventDefault();
    setEtape((n) => Math.min(DERNIERE, Math.max(0, n + (e.key === "ArrowDown" ? 1 : -1))));
  };

  const marge = (
    <>
      <section aria-label="Passes d’encre">
        <p className="at-rubrique">Passes d’encre</p>
        <ol className="at-passes" onKeyDown={touchePasses}>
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
        <p className="at-tirage">
          <button type="button" className="at-tirage__lien" onClick={() => setEtape((n) => Math.max(0, n - 1))} aria-disabled={etape === 0} aria-label="Passe précédente">
            <span aria-hidden="true">‹</span> précédente
          </button>
          <span className="at-tirage__etat" aria-live="polite">
            passe {etape + 1} sur {ETAPES.length}
          </span>
          <button type="button" className="at-tirage__lien at-tirage__lien--suiv" onClick={() => setEtape((n) => Math.min(DERNIERE, n + 1))} aria-disabled={etape === DERNIERE}>
            Passe suivante <span aria-hidden="true">›</span>
          </button>
        </p>
      </section>
      <section className="at-notice" aria-live="polite">
        <p className="at-question">{typo(E.question)}</p>
        <p className="at-concept">{E.concept}</p>
        <p className="at-texte">
          {typo(E.explication)}
          {indefini && ` Ici : ${distanceLisible(AMBIGUITE_GEO.ecart)} d’écart, vers l’${AMBIGUITE_GEO.direction}, selon que ces chiffres sont en NAD83 ou en NAD27.`}
        </p>
        <p className="at-lecture">
          <span className="at-lecture__titre">S’écrit</span>
          {typo(E.lecture)}
        </p>
      </section>
    </>
  );

  return <Planche carte={carte} pied={pied} marge={marge} />;
}
