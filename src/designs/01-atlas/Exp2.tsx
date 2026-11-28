/** Planche II — double carroyage : les mêmes coordonnées dans deux systèmes, en deux encres. */
import { useMemo, useState, type KeyboardEvent } from "react";
import { COORD, LECTURES, NOTIONS_SCR, distanceLisible, lectures, nb, type LectureId } from "../../core/content";
import { ATTRIBUTION, PORT, REGION, chemin, cheminEau, cheminPolygones, port, region, vue, type Vue } from "../../core/geo";
import { SCR, depuisPlan, exprimer, versPlan, type EN, type ScrId } from "../../core/geodesy";
import { pasClavier, useGlisser } from "../../core/hooks";
import {
  Cadre, EchelleGraphique, Planche, typo, carroyagePlan, carroyageScr, droiteScr, echelleNominale, fenetre, pasRond, useAtlas, useCadre,
  type Epingle, type ReticuleLecture,
} from "./commun";
import { courbe, tient } from "./hydro";

const CENTRE = { x: 332150, y: 5186650 };
const ECHELLES = [
  { largeur: 1350, limites: PORT, nom: "le quai" },
  { largeur: 9000, limites: REGION, nom: "la ville" },
  { largeur: 72000, limites: REGION, nom: "la région" },
];
/** Repères du Vieux-Port (© OpenStreetMap), pour situer les deux lectures. */
const REPERES: { nom: string; x: number; y: number; ancre: "start" | "end" }[] = [
  { nom: "Château Frontenac", x: 331773, y: 5186557, ancre: "end" },
  { nom: "Place de Paris", x: 332022, y: 5186747, ancre: "end" },
  { nom: "Place des Canotiers", x: 332099, y: 5186891, ancre: "end" },
];
/** Ligne de base de l’hydronyme à l’échelle du quai (au large, parallèle à la rive). */
const AXE_PORT: [number, number][] = [[332420, 5186170], [332470, 5186450], [332560, 5186760], [332690, 5187060]];

const Symbole = ({ x, y, r, encre }: { x: number; y: number; r: number; encre: string }) => (
  <g className="at-point" stroke={encre} transform={`translate(${x} ${y})`}>
    <circle r={r} fill="var(--papier)" strokeWidth={1.6} />
    <path d={`M${-r * 1.9} 0H${-r * 0.35}M${r * 0.35} 0H${r * 1.9}M0 ${-r * 1.9}V${-r * 0.35}M0 ${r * 0.35}V${r * 1.9}`} strokeWidth={1.3} fill="none" />
    <circle r={1.3} fill={encre} stroke="none" />
  </g>
);

export function Exp2() {
  const { u } = useAtlas();
  const [coord, setCoord] = useState<EN>(COORD);
  const [second, setSecond] = useState<"B" | "C">("B");
  const [ech, setEch] = useState(0);
  const [ret, setRet] = useState<{ x: number; y: number } | null>(null);
  const c = useCadre((ratio) => fenetre(CENTRE, ECHELLES[ech].largeur, ratio, ECHELLES[ech].limites), [ech]);
  const v = c.v;
  const ratio = c.w / c.h;

  const L = useMemo(() => lectures(coord), [coord]);
  const scr2: ScrId = second === "B" ? "UTM19_NAD27" : "MTM7_NAD83";
  const S = L[second];
  const deplace = coord.E !== COORD.E || coord.N !== COORD.N;
  const ou = (id: LectureId) => (!deplace ? typo(L[id].ou) : L[id].milieu === "eau" ? "Dans le fleuve." : L[id].milieu === "terre" ? "Sur la terre ferme." : id === "C" ? "Loin vers l’est, hors de la planche." : "Hors du plan du port.");

  // ── fond de carte, par échelle
  const fond = useMemo(() => {
    if (!v) return null;
    if (ech === 0)
      return {
        eau: cheminPolygones(port.eau, v),
        bati: chemin(port.batiments, v, true),
        locales: chemin(port.rues.locale ?? [], v),
        collectrices: chemin(port.rues.collectrice ?? [], v),
        principales: chemin(port.rues.principale ?? [], v),
        axe: tient(AXE_PORT, v, 20, u * 1.55, 0.34) ? courbe(AXE_PORT, v) : "",
      };
    const r = (cl: string, avecRef?: boolean) => chemin(region.routes.filter((x) => x.classe === cl && (avecRef === undefined || !!x.ref === avecRef)).flatMap((x) => x.lignes), v);
    return {
      eau: cheminEau(v),
      rivieres: chemin(region.rivieres.filter((x) => ech === 1 || x.nom).flatMap((x) => x.lignes), v),
      autoroutes: r("autoroute", true),
      bretelles: r("autoroute", false),
      principales: r("principale"),
      secondaires: ech === 1 ? r("secondaire") : "",
    };
  }, [v, ech, u]);

  // ── les deux carroyages
  const pas = v ? pasRond(v.k, u * 4.7) : 100;
  const grilles = useMemo(() => {
    if (!v) return null;
    const pasLab = pas * v.k < u * 6.5 ? pas * 2 : pas;
    return { noir: carroyagePlan(v, pas, pasLab), second: carroyageScr(v, scr2, pas, pasLab) };
  }, [v, pas, scr2, u]);

  // ── positions à l’écran, épingles sur le cadre
  const geom = useMemo(() => {
    if (!v) return null;
    const A = v.pt(L.A.x, L.A.y);
    const B = v.pt(L.B.x, L.B.y);
    const C = v.pt(L.C.x, L.C.y);
    const dE = droiteScr(v, "UTM19_NAD27", "E", coord.E), dN = droiteScr(v, "UTM19_NAD27", "N", coord.N);
    // sortie de la flèche vers C par le bord est
    const t = (v.largeur - A[0]) / (C[0] - A[0]);
    const sortie = [v.largeur, A[1] + t * (C[1] - A[1])];
    return { A, B, C, hautB: dE.fin, droiteB: dN.fin, sortie };
  }, [v, L, coord]);

  const epingles: Epingle[] = [];
  if (geom) {
    epingles.push({ cote: "bas", pos: geom.A[0], texte: nb(coord.E), encre: "noir" }, { cote: "gauche", pos: geom.A[1], texte: nb(coord.N), encre: "noir" });
    if (second === "B") epingles.push({ cote: "haut", pos: geom.hautB, texte: nb(coord.E), encre: "magenta" }, { cote: "droite", pos: geom.droiteB, texte: nb(coord.N), encre: "magenta" });
  }

  const lecture: ReticuleLecture | undefined = useMemo(() => {
    if (!v || !ret) return undefined;
    const p = v.inv(ret.x, ret.y);
    const q = exprimer(depuisPlan(p), scr2);
    return { bas: nb(Math.round(p.E)), gauche: nb(Math.round(p.N)), haut: nb(Math.round(q.E)), droite: nb(Math.round(q.N)), encreSecond: "magenta" };
  }, [v, ret, scr2]);

  // ── déplacer le point A
  const borner = (p: EN): EN => {
    if (!v) return p;
    const m = (v.emprise.xmax - v.emprise.xmin) * 0.03;
    return { E: Math.round(Math.min(v.emprise.xmax - m, Math.max(v.emprise.xmin + m, p.E))), N: Math.round(Math.min(v.emprise.ymax - m, Math.max(v.emprise.ymin + m, p.N))) };
  };
  const glisser = useGlisser(({ x, y }) => {
    if (!v || !c.ref.current) return;
    const r = c.ref.current.getBoundingClientRect();
    setCoord(borner(v.inv(x - r.left - c.b, y - r.top - c.b)));
  });
  const touchePoint = (e: KeyboardEvent) => {
    const d = pasClavier(e, 1);
    if (!d || !v) return;
    e.preventDefault();
    e.stopPropagation();
    const m = Math.max(1, Math.round(1 / v.k / 4)); // un pas ≈ un quart de pixel au minimum, jamais moins d’un mètre
    setCoord((p) => borner({ E: p.E + d.dx * m, N: p.N - d.dy * m }));
  };

  // ── carton de situation (lecture MTM 7) : les deux méridiens centraux
  const carton = useMemo(() => {
    if (!v || second !== "C") return null;
    const cw = Math.min(v.largeur * 0.52, u * 31), ch = cw / 2.05;
    const em = fenetre({ x: 390000, y: (L.A.y + L.C.y) / 2 }, 250000, cw / ch);
    const vc: Vue = vue(em, cw, ch, "contain");
    const mer = (lon: number) => {
      const pts: [number, number][] = [];
      for (let lat = 45.9; lat <= 47.75; lat += 0.15) { const p = versPlan({ lon, lat }); pts.push([p.E, p.N]); }
      return "M" + pts.map(([x, y]) => vc.pt(x, y).map((n) => n.toFixed(1)).join(" ")).join("L");
    };
    const xMtm = versPlan({ lon: -70.5, lat: L.C.position.lat }).E;
    return {
      cw, ch, vc,
      x: v.largeur - cw - u * 0.9, y: v.hauteur - ch - u * 0.9,
      eau: chemin(region.eau[0].anneaux, vc, true),
      feuille: [vc.x(REGION.xmin), vc.y(REGION.ymax), (REGION.xmax - REGION.xmin) * vc.k, (REGION.ymax - REGION.ymin) * vc.k],
      m69: mer(-69), m705: mer(-70.5),
      x69: vc.x(500000), x705: vc.x(xMtm),
      A: vc.pt(L.A.x, L.A.y), C: vc.pt(L.C.x, L.C.y),
    };
  }, [v, second, L, u]);

  const r = u * 0.5;
  const fusion = geom && second === "B" ? Math.hypot(geom.A[0] - geom.B[0], geom.A[1] - geom.B[1]) < r * 2.4 : false;
  const nominaux = ECHELLES.map((e) => echelleNominale(fenetre(CENTRE, e.largeur, ratio || 1.4, e.limites)));

  const carte = (
    <Cadre
      c={c}
      etiquette={`Plan à l’échelle de ${ECHELLES[ech].nom}. Carroyage NAD83 au noir, carroyage ${SCR[scr2].court} en magenta. Les coordonnées ${nb(coord.E)} et ${nb(coord.N)} désignent deux endroits distants de ${distanceLisible(S.ecart)}.`}
      graduations={grilles ? { bas: { amorces: grilles.noir.bas }, gauche: { amorces: grilles.noir.gauche }, haut: { amorces: grilles.second.haut, encre: "magenta" }, droite: { amorces: grilles.second.droite, encre: "magenta" } } : {}}
      epingles={epingles}
      reticule={ret}
      lecture={lecture}
      surReticule={setRet}
      html={
        geom && (
          <button
            type="button"
            className="at-poignee"
            style={{ left: geom.A[0], top: geom.A[1] }}
            aria-label={`Point A, lu en NAD83 : ${nb(coord.E)} mètres est, ${nb(coord.N)} mètres nord. Flèches : déplacer ; Maj : dix fois plus vite.`}
            onKeyDown={touchePoint}
            {...{ onPointerDown: glisser.onPointerDown, onPointerMove: glisser.onPointerMove, onPointerUp: glisser.onPointerUp, onPointerCancel: glisser.onPointerCancel }}
          />
        )
      }
    >
      {v && fond && geom && grilles && (
        <>
          {/* fond */}
          {ech > 0 && <path d={fond.rivieres} className="at-riviere" />}
          <path d={fond.eau} className="at-eau" fillRule="evenodd" />
          {ech === 0 ? (
            <>
              <path d={fond.bati} className="at-bati" />
              <path d={fond.locales} className="at-rue at-rue--locale" />
              <path d={fond.collectrices} className="at-rue at-rue--collectrice" />
              <path d={fond.principales} className="at-rue at-rue--principale" />
              <path id="at-axe2" d={fond.axe} fill="none" />
              {second === "B" && fond.axe && (
                <text className="at-hydronyme" fontSize={u * 1.55} dy={u * 0.5}>
                  <textPath href="#at-axe2" startOffset="50%" textAnchor="middle">
                    Fleuve Saint-Laurent
                  </textPath>
                </text>
              )}
              {REPERES.map((p) => {
                const [x, y] = v.pt(p.x, p.y);
                return (
                  <g key={p.nom} className="at-repere">
                    <circle cx={x} cy={y} r={1.8} />
                    <text x={x + (p.ancre === "end" ? -u * 0.5 : u * 0.5)} y={y} dy={u * 0.34} textAnchor={p.ancre} fontSize={u * 1.05}>
                      {p.nom}
                    </text>
                  </g>
                );
              })}
            </>
          ) : (
            <>
              <path d={fond.secondaires} className="at-route at-route--secondaire" />
              <path d={fond.principales} className="at-route at-route--principale" />
              <path d={fond.bretelles} className="at-route at-route--bretelle" />
              <path d={fond.autoroutes} className="at-route at-route--auto" />
              <path d={fond.autoroutes} className="at-route at-route--autoame" />
              {region.lieux
                .filter((l) => (ech === 1 ? ["Québec", "Lévis", "Limoilou", "Sillery", "Lauzon", "Beauport"].includes(l.nom) : l.rang <= 2 || ["Beauport", "Sainte-Foy", "Neuville", "Charlesbourg"].includes(l.nom)))
                .map((l) => {
                  const [x, y] = v.pt(l.x, l.y);
                  if (x < 20 || y < 20 || x > v.largeur - 60 || y > v.hauteur - 20) return null;
                  const grand = l.rang <= 2;
                  const adroite = l.nom === "Lévis";
                  return (
                    <g key={l.nom} className="at-lieu">
                      <circle cx={x} cy={y} r={grand ? 3.2 : 2.2} className={grand ? "at-lieu__anneau" : undefined} />
                      <text x={x + (adroite ? u * 0.7 : -u * 0.6)} y={y + (adroite ? u * 1.25 : -u * 0.45)} textAnchor={adroite ? "start" : "end"} fontSize={grand ? u * 1.3 : u * 1.05} className={grand ? "at-lieu__grand" : undefined}>
                        {l.nom}
                      </text>
                    </g>
                  );
                })}
            </>
          )}

          {/* carroyages : NAD83 au noir, second système en surimpression magenta */}
          <path className="at-grille at-grille--noir" d={grilles.noir.lignes.map((l) => `M${l[0].toFixed(1)} ${l[1].toFixed(1)}L${l[2].toFixed(1)} ${l[3].toFixed(1)}`).join("")} />
          <path className="at-grille at-grille--magenta" d={grilles.second.lignes.map((l) => `M${l[0].toFixed(1)} ${l[1].toFixed(1)}L${l[2].toFixed(1)} ${l[3].toFixed(1)}`).join("")} />

          {/* rappels vers le cadre */}
          <g className="at-rappel at-rappel--noir">
            <line x1={geom.A[0]} y1={geom.A[1]} x2={geom.A[0]} y2={v.hauteur} />
            <line x1={geom.A[0]} y1={geom.A[1]} x2={0} y2={geom.A[1]} />
          </g>
          {second === "B" ? (
            <>
              <g className="at-rappel at-rappel--magenta">
                <line x1={geom.B[0]} y1={geom.B[1]} x2={geom.hautB} y2={0} />
                <line x1={geom.B[0]} y1={geom.B[1]} x2={v.largeur} y2={geom.droiteB} />
              </g>
              {!fusion && (
                <g className="at-cote">
                  <line x1={geom.A[0]} y1={geom.A[1]} x2={geom.B[0]} y2={geom.B[1]} className="at-cote__fond" />
                  <line x1={geom.A[0]} y1={geom.A[1]} x2={geom.B[0]} y2={geom.B[1]} />
                  {ech === 0 && (
                    <text x={(geom.A[0] + geom.B[0]) / 2 - u * 0.7} y={(geom.A[1] + geom.B[1]) / 2} dy={u * 0.6} textAnchor="end" fontSize={u * 1.9}>
                      {distanceLisible(S.ecart)}
                    </text>
                  )}
                </g>
              )}
              <Symbole x={geom.B[0]} y={geom.B[1]} r={r} encre="var(--magenta)" />
              {!fusion && (
                <text className="at-nompoint at-nompoint--magenta" x={geom.B[0] + u * 1.3} y={geom.B[1] - u * 0.75} fontSize={u * 1.12}>
                  <tspan className="at-nompoint__id">B</tspan> lu en NAD27
                </text>
              )}
            </>
          ) : (
            <g className="at-fleche">
              <line x1={geom.A[0]} y1={geom.A[1]} x2={geom.sortie[0] - 3} y2={geom.sortie[1]} />
              <path d={`M${geom.sortie[0] - 2} ${geom.sortie[1]}l${-u * 0.95} ${-u * 0.38}v${u * 0.76}z`} />
              <text x={geom.sortie[0] - u * 1.4} y={geom.sortie[1] - u * 0.75} textAnchor="end" fontSize={u * 1.12}>
                <tspan className="at-nompoint__id">C</tspan> lu en MTM 7 : à {distanceLisible(L.C.ecart)} vers l’est
              </text>
            </g>
          )}
          <Symbole x={geom.A[0]} y={geom.A[1]} r={r} encre="var(--noir)" />
          <text className="at-nompoint" x={geom.A[0] + u * 1.3} y={geom.A[1] + (fusion || second === "C" ? -u * 1.1 : u * 1.55)} fontSize={u * 1.12}>
            <tspan className="at-nompoint__id">{fusion ? "A · B" : "A"}</tspan> {fusion ? "confondus à cette échelle" : "lu en NAD83"}
          </text>

          {/* carton de situation */}
          {carton && (
            <g transform={`translate(${carton.x} ${carton.y})`} className="at-carton">
              <rect width={carton.cw} height={carton.ch} className="at-carton__fond" />
              <svg width={carton.cw} height={carton.ch} overflow="hidden">
                <path d={carton.eau} className="at-eau" fillRule="evenodd" />
                <rect x={carton.feuille[0]} y={carton.feuille[1]} width={carton.feuille[2]} height={carton.feuille[3]} className="at-carton__feuille" />
                <path d={carton.m69} className="at-carton__mer" />
                <path d={carton.m705} className="at-carton__mer at-carton__mer--magenta" />
                {/* E = 500 000 − … (UTM 19) */}
                <g className="at-carton__cote">
                  <line x1={carton.A[0]} y1={carton.A[1] - u * 1.2} x2={carton.x69} y2={carton.A[1] - u * 1.2} />
                  <line x1={carton.A[0]} y1={carton.A[1]} x2={carton.A[0]} y2={carton.A[1] - u * 1.5} />
                  <text x={(carton.C[0] + carton.x69) / 2 + u * 0.6} y={carton.A[1] - u * 1.65} textAnchor="middle" fontSize={u}>
                    − {nb(500000 - coord.E)} m
                  </text>
                </g>
                {/* E = 304 800 + … (MTM 7) */}
                <g className="at-carton__cote at-carton__cote--magenta">
                  <line x1={carton.x705} y1={carton.C[1] + u * 1.2} x2={carton.C[0]} y2={carton.C[1] + u * 1.2} />
                  <line x1={carton.C[0]} y1={carton.C[1]} x2={carton.C[0]} y2={carton.C[1] + u * 1.5} />
                  <text x={carton.C[0] + u * 0.5} y={carton.C[1] + u * 1.55} textAnchor="start" fontSize={u}>
                    + {nb(coord.E - 304800)} m
                  </text>
                </g>
                <circle cx={carton.A[0]} cy={carton.A[1]} r={3.4} className="at-carton__pt" />
                <circle cx={carton.C[0]} cy={carton.C[1]} r={3.4} className="at-carton__pt at-carton__pt--magenta" />
                <text x={carton.A[0] - u * 0.5} y={carton.A[1] + u * 1.25} textAnchor="end" fontSize={u * 1.05} className="at-carton__nom">A</text>
                <text x={carton.C[0] + u * 0.55} y={carton.C[1] - u * 0.5} fontSize={u * 1.05} className="at-carton__nom at-carton__nom--magenta">C</text>
                <text x={carton.x69 - u * 0.45} y={u * 1.45} textAnchor="end" fontSize={u} className="at-carton__lab">{"69°\u00a0O"}</text>
                <text x={carton.x705 + u * 0.45} y={u * 1.45} fontSize={u} className="at-carton__lab at-carton__lab--magenta">{"70°\u00a030′\u00a0O"}</text>
                <text x={u * 0.7} y={u * 1.45} fontSize={u} className="at-carton__titre">Carton de situation</text>
                <text x={carton.cw / 2} y={carton.ch - u * 0.75} textAnchor="middle" fontSize={u} className="at-carton__lab">
                  {nb(500000)} − {nb(500000 - coord.E)} = <tspan className="at-carton__lab--magenta">{nb(304800)} + {nb(coord.E - 304800)}</tspan> = {nb(coord.E)}
                </text>
              </svg>
              <rect width={carton.cw} height={carton.ch} className="at-carton__filet" />
            </g>
          )}
        </>
      )}
    </Cadre>
  );

  const pied = v && (
    <div className="at-pied2">
      <div>
        <div className="at-choix at-choix--ligne" role="group" aria-label="Échelle nominale de la planche">
          {ECHELLES.map((e, i) => (
            <button key={i} type="button" aria-pressed={ech === i} onClick={() => setEch(i)} title={`À l’échelle de ${e.nom}`}>
              1 : {nb(nominaux[i])}
            </button>
          ))}
        </div>
        <EchelleGraphique v={v} />
      </div>
      <ul className="at-legligne">
        <li>
          <svg width={u * 2.6} height={u} aria-hidden="true"><line x1={0} y1={u / 2} x2={u * 2.6} y2={u / 2} stroke="var(--noir)" strokeWidth={1} /></svg>
          Carroyage {SCR.UTM19_NAD83.court}, au noir
        </li>
        <li className="at-legligne__magenta">
          <svg width={u * 2.6} height={u} aria-hidden="true"><line x1={0} y1={u / 2} x2={u * 2.6} y2={u / 2} stroke="var(--magenta)" strokeWidth={1.2} /></svg>
          Carroyage {SCR[scr2].court}, en surimpression
        </li>
        <li className="at-legligne__src">{typo(ATTRIBUTION)}</li>
      </ul>
      <p className="at-note">
        <span className="at-note__titre">{second === "B" ? "Note de conversion" : "Note de projection"}</span>
        {second === "B"
          ? `Pour passer du NAD27 au NAD83 sur cette feuille\u00a0: ajouter ${nb(Math.round(L.B.dE))} m à l’abscisse et ${nb(Math.round(L.B.dN))} m à l’ordonnée.`
          : `UTM 19 compte ses abscisses depuis le méridien 69° O (faux est 500 000 m) ; MTM 7, depuis 70° 30′ O (faux est 304 800 m).`}
      </p>
    </div>
  );

  const marge = (
    <>
      <section aria-label="Les coordonnées">
        <p className="at-rubrique">Une seule paire de coordonnées</p>
        <p className="at-coord" aria-live="polite">
          <span>{nb(coord.E)}</span> m E<br />
          <span>{nb(coord.N)}</span> m N
        </p>
        <p className="at-aide">
          {deplace ? (
            <button type="button" className="at-lien" onClick={() => setCoord(COORD)}>
              Replacer le point sur la station
            </button>
          ) : (
            "Le point A se déplace : faites-le glisser, ou utilisez les flèches."
          )}
        </p>
      </section>

      <section aria-label="Deux lectures">
        <p className="at-rubrique">Deux lectures</p>
        <div className="at-lec">
          <svg width={u * 1.9} height={u * 1.9} viewBox={`${-u * 0.95} ${-u * 0.95} ${u * 1.9} ${u * 1.9}`} aria-hidden="true"><Symbole x={0} y={0} r={u * 0.42} encre="var(--noir)" /></svg>
          <p>
            <b>A</b> — {SCR.UTM19_NAD83.nom}
            <span className="at-lec__ou">{ou("A")}</span>
          </p>
        </div>
        <div className="at-lec at-lec--magenta">
          <svg width={u * 1.9} height={u * 1.9} viewBox={`${-u * 0.95} ${-u * 0.95} ${u * 1.9} ${u * 1.9}`} aria-hidden="true"><Symbole x={0} y={0} r={u * 0.42} encre="var(--magenta)" /></svg>
          <div>
            <div className="at-choix" role="group" aria-label="Second système de lecture">
              {(["B", "C"] as const).map((id) => (
                <button key={id} type="button" aria-pressed={second === id} onClick={() => setSecond(id)}>
                  <b>{id}</b> — {SCR[LECTURES.find((l) => l.id === id)!.scr].court.replace(" · ", ", ")}
                </button>
              ))}
            </div>
            <p className="at-lec__titre">{typo(S.titre)}.</p>
            <span className="at-lec__ou">{ou(second)}</span>
          </div>
        </div>
        <p className="at-ecart" aria-live="polite">
          <span>{distanceLisible(S.ecart)}</span> d’écart, vers {S.direction === "est" || S.direction === "ouest" ? "l’" : "le "}
          {S.direction}
        </p>
      </section>

      <section aria-label="Explication">
        <p className="at-rubrique">{ech === 2 ? "L’effet de l’échelle" : second === "B" ? "La cause : le référentiel" : "La cause : la projection"}</p>
        <p className="at-texte">{typo(ech === 2 ? NOTIONS_SCR.echelle : second === "B" ? NOTIONS_SCR.referentiel : NOTIONS_SCR.projection)}</p>
      </section>
    </>
  );

  return <Planche carte={carte} pied={pied} marge={marge} />;
}
