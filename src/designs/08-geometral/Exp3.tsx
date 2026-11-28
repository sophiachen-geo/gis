/**
 * Feuille G-03 — AXONOMÉTRIE ÉCLATÉE.
 * Chaque couche est la carte de la région dessinée sur son propre plan. Un fil
 * à plomb les traverse toutes à la même position : parce qu’elles partagent un
 * système de référence, une seule verticale suffit à les interroger ensemble.
 * Refermer l’éclatement superpose les plans : c’est la carte.
 */
import { useId, useMemo, useRef, useState, type KeyboardEvent as RKeyboardEvent, type ReactNode } from "react";
import { COUCHES, NOTIONS_COUCHES, distanceLisible, metres, nb, type CoucheId } from "../../core/content";
import { REGION, chemin, cheminEau, grilleRelief, lieuProche, planEau, region, routeProche, stationProche, stationVQ, stations, vue, type Vue } from "../../core/geo";
import { pasClavier, useCouches, useGlisser, useTaille } from "../../core/hooks";
import { Cap, EchelleGraphique, Nord, TitreVue, Txt, borne, matriceAxo, type Tailles } from "./outils";

const TH = -Math.PI / 6;
const Q = 0.37;
const SI = Math.abs(Math.sin(TH)), CO = Math.cos(TH);
const INSEC = " ";
const FACTEUR = 8; // cellules de relief de 2,4 km : assez grosses pour être vues
const MODELE: Record<CoucheId, string> = { relief: "matriciel · cellules", eau: "vectoriel · polygones et lignes", routes: "vectoriel · lignes", lieux: "vectoriel · points", stations: "vectoriel · points" };

/** Dessin d’une couche dans une vue plane donnée (coordonnées locales du plan). */
function dessinCouche(id: CoucheId, v: Vue, ep: number, etiquettes: boolean, tMin: number): ReactNode {
  const ns = "non-scaling-stroke" as const;
  if (id === "relief") {
    const g = grilleRelief(FACTEUR);
    const c = g.pas * v.k;
    const cases: ReactNode[] = [];
    for (let j = 0; j < g.ny; j++)
      for (let i = 0; i < g.nx; i++) {
        const z = g.v[j * g.nx + i];
        const o = z < 10 ? 0 : z < 50 ? 0.2 : z < 100 ? 0.38 : z < 200 ? 0.56 : z < 350 ? 0.76 : 0.96;
        cases.push(<rect key={j * g.nx + i} x={v.x(REGION.xmin + i * g.pas)} y={v.y(REGION.ymax - j * g.pas)} width={c} height={c} fill="#f6f4ec" fillOpacity={o} stroke="#111110" strokeOpacity={0.42} strokeWidth={0.5} vectorEffect={ns} />);
      }
    return <g>{cases}</g>;
  }
  if (id === "eau")
    return (
      <g>
        <path d={chemin(region.rivieres.filter((r) => r.nom).flatMap((r) => r.lignes), v)} fill="none" stroke="#111110" strokeWidth={0.9 * ep} vectorEffect={ns} />
        <path d={cheminEau(v)} fill="#6a9bbb" fillRule="evenodd" stroke="#111110" strokeWidth={0.9 * ep} vectorEffect={ns} />
      </g>
    );
  if (id === "routes")
    return (
      <g fill="none" stroke="#111110" strokeLinejoin="round">
        <path d={chemin(region.routes.filter((r) => r.classe === "principale").flatMap((r) => r.lignes), v)} strokeWidth={0.8 * ep} vectorEffect={ns} />
        <path d={chemin(region.routes.filter((r) => r.classe === "autoroute").flatMap((r) => r.lignes), v)} strokeWidth={2.1 * ep} vectorEffect={ns} />
      </g>
    );
  if (id === "lieux") {
    const s = 2.6 * ep;
    return (
      <g>
        {region.lieux.filter((l) => l.rang <= 3).map((l) => (
          <rect key={l.nom} x={v.x(l.x) - (l.rang < 3 ? s * 1.5 : s)} y={v.y(l.y) - (l.rang < 3 ? s * 1.5 : s)} width={(l.rang < 3 ? s * 1.5 : s) * 2} height={(l.rang < 3 ? s * 1.5 : s) * 2} fill="#111110" />
        ))}
        {etiquettes && region.lieux.filter((l) => l.rang <= 2).map((l) => (
          <text key={l.nom} x={v.x(l.x) + 8} y={v.y(l.y) - 6} fontSize={tMin} fontWeight={600} className="geo-halo">{l.nom}</text>
        ))}
      </g>
    );
  }
  return (
    <g>
      {stations.map((st) => (
        <circle key={st.id} cx={v.x(st.x)} cy={v.y(st.y)} r={(st.id === "vieux-quebec" ? 5.4 : 4.2) * ep} fill="#f6f4ec" stroke="#111110" strokeWidth={1.8 * ep} vectorEffect={ns} />
      ))}
    </g>
  );
}

export function Exp3({ t }: { t: Tailles }) {
  const couches = useCouches();
  const [ecl, setEcl] = useState(1);
  const [pos, setPos] = useState({ E: stationVQ.x, N: stationVQ.y });
  const [ref, dim] = useTaille<HTMLDivElement>();
  const [refPlan, dimPlan] = useTaille<HTMLDivElement>();
  const svgRef = useRef<SVGSVGElement | null>(null);
  const planRef = useRef<SVGSVGElement | null>(null);
  const uid = useId().replace(/:/g, "");

  const Wd = Math.max(280, dim.largeur || 900);
  const hTitre = t.cote + t.min * 1.3 + 22;
  const haut = t.min * 4.2; // place pour le sommet du fil

  // ── géométrie de la pile
  const G = useMemo(() => {
    const zoneW = t.compact ? Wd - 6 : Wd * 0.55;
    let h0 = (zoneW - 4) / (1.5 * CO + SI);
    let Hd = dim.hauteur || 700;
    const hPlan = (hh: number) => Q * (1.5 * hh * SI + hh * CO);
    if (t.compact) Hd = hPlan(h0) + 4 * (h0 * 0.42) + haut + hTitre + 10;
    else h0 = Math.min(h0, (Hd - haut - hTitre - 4 * 62) / (Q * (1.5 * SI + CO)));
    h0 = Math.max(70, h0);
    const w0 = h0 * 1.5;
    const dzMax = Math.max(20, (Hd - haut - hTitre - hPlan(h0) - 6) / 4);
    const cx = (t.compact ? 3 : 2) + (1.5 * h0 * CO + h0 * SI) / 2;
    const cyBase = Hd - hTitre - 4 - hPlan(h0) / 2;
    return { Hd, h0, w0, dzMax, cx, cyBase, hp: hPlan(h0), zoneW };
  }, [t.compact, Wd, dim.hauteur, haut, hTitre]);
  const dz = G.dzMax * ecl;
  const pasCell = grilleRelief(FACTEUR).pas;
  // voile de chaque plan : opaque quand la pile est ouverte, nul quand les plans se superposent
  const voile = 0.9 * borne(0, (dz - 5) / (G.hp * 0.34), 1);

  const vA = useMemo(() => vue(REGION, Math.round(G.w0), Math.round(G.h0), "contain"), [G.w0, G.h0]);
  const contenus = useMemo(() => Object.fromEntries(COUCHES.map((c) => [c.id, dessinCouche(c.id, vA, t.ep, false, t.min)])) as Record<CoucheId, ReactNode>, [vA, t.ep, t.min]);

  const plans = couches.ordre.map((id, i) => {
    // la pile se referme autour de son plan médian
    const M = matriceAxo(TH, Q, G.cx, G.cyBase - 2 * G.dzMax, G.w0 / 2, G.h0 / 2, (i - 2) * dz);
    const coins = [M.pt(0, 0), M.pt(G.w0, 0), M.pt(G.w0, G.h0), M.pt(0, G.h0)];
    return { id, i, M, coins, visible: couches.etat[id].visible };
  });

  // ── le fil à plomb
  const u = vA.x(pos.E), w = vA.y(pos.N);
  const perces = plans.map((p) => p.M.pt(u, w));
  const xp = perces[0][0];
  const ySommet = perces[perces.length - 1][1] - haut + 6;
  // parties du fil cachées sous un plan visible : dessinées en tirets (convention des arêtes cachées)
  const caches: [number, number][] = [];
  plans.forEach((p, i) => {
    if (!p.visible || i === 0 || voile < 0.4) return;
    let yBas = -Infinity;
    for (let e = 0; e < 4; e++) {
      const a = p.coins[e], b = p.coins[(e + 1) % 4];
      if ((a[0] - xp) * (b[0] - xp) <= 0 && a[0] !== b[0]) yBas = Math.max(yBas, a[1] + ((xp - a[0]) / (b[0] - a[0])) * (b[1] - a[1]));
    }
    const y1 = perces[i][1], y2 = Math.min(yBas, perces[0][1]);
    if (y2 > y1 + 1) caches.push([y1, y2]);
  });
  caches.sort((a, b) => a[0] - b[0]);
  const fusion: [number, number][] = [];
  for (const c of caches) {
    const d = fusion[fusion.length - 1];
    if (d && c[0] <= d[1]) d[1] = Math.max(d[1], c[1]);
    else fusion.push([c[0], c[1]]);
  }
  const pleins: [number, number][] = [];
  let y = ySommet;
  for (const c of fusion) { if (c[0] > y) pleins.push([y, c[0]]); y = Math.max(y, c[1]); }
  if (perces[0][1] > y) pleins.push([y, perces[0][1]]);

  // ── la lecture à travers les couches
  const lecture = useMemo(() => {
    const g = grilleRelief(FACTEUR);
    const ci = Math.floor((pos.E - REGION.xmin) / g.pas), cj = Math.floor((REGION.ymax - pos.N) / g.pas);
    const c = ci >= 0 && cj >= 0 && ci < g.nx && cj < g.ny ? { altitude: g.v[cj * g.nx + ci] } : null;
    const e = planEau(pos.E, pos.N);
    const r = routeProche(pos.E, pos.N);
    const l = lieuProche(pos.E, pos.N, 3);
    const s = stationProche(pos.E, pos.N);
    return {
      relief: c ? `altitude moyenne ${nb(c.altitude)}${INSEC}m, cellule de ${nb(g.pas / 1000, 1)}${INSEC}km` : "hors de la grille",
      eau: e ? (e.nom ?? "plan d’eau sans nom") : "hors de l’eau",
      routes: r ? `${r.route.nom}, à ${distanceLisible(r.distance)}` : "—",
      lieux: `${l.lieu.nom}, à ${distanceLisible(l.distance)}`,
      stations: `${s.station.nom} : ${nb(s.station.niveau, 2)}${INSEC}m, à ${distanceLisible(s.distance)}`,
    } as Record<CoucheId, string>;
  }, [pos.E, pos.N]);

  const limiter = (E: number, N: number) => ({ E: Math.round(borne(REGION.xmin + 400, E, REGION.xmax - 400)), N: Math.round(borne(REGION.ymin + 400, N, REGION.ymax - 400)) });
  const depart = useRef<{ E: number; N: number } | null>(null);
  const M0 = plans[0].M;
  const glisser = useGlisser(
    ({ dx, dy }) => {
      if (!depart.current) return;
      // déplacement écran → déplacement dans le plan (inverse de la partie linéaire de l’axonométrie)
      const det = M0.a * M0.d - M0.b * M0.c;
      const du = (M0.d * dx - M0.c * dy) / det, dv = (-M0.b * dx + M0.a * dy) / det;
      setPos(limiter(depart.current.E + du / vA.k, depart.current.N - dv / vA.k));
    },
    { surDebut: () => { depart.current = pos; }, surFin: () => { depart.current = null; } },
  );
  const auClavier = (e: RKeyboardEvent) => {
    const d = pasClavier(e, 300);
    if (!d) return;
    e.preventDefault();
    e.stopPropagation();
    setPos((p) => limiter(p.E + d.dx, p.N - d.dy));
  };

  // ── le petit plan orienté au nord (colonne des notes)
  const wP = Math.max(200, Math.min(dimPlan.largeur || 320, t.compact ? 9999 : t.H * 0.36)), hP = wP / 1.5;
  const vS = useMemo(() => vue(REGION, Math.round(wP), Math.round(hP), "contain"), [wP, hP]);
  const contenusPlan = useMemo(() => Object.fromEntries(COUCHES.map((c) => [c.id, dessinCouche(c.id, vS, t.ep * 0.8, false, t.min)])) as Record<CoucheId, ReactNode>, [vS, t.ep, t.min]);
  const glisserPlan = useGlisser(({ x, y: yy }) => {
    const r = planRef.current?.getBoundingClientRect();
    if (!r) return;
    const q = vS.inv(x - r.left, yy - r.top);
    setPos(limiter(q.E, q.N));
  });

  // ── étiquettes : à hauteur de chaque plan, sans chevauchement
  const xEtiq = t.compact ? 0 : G.zoneW + t.min * 1.6;
  const pasMin = t.min * 1.5 + t.cote * 1.35;
  const yEtiq: number[] = [];
  plans.forEach((p, i) => { const yy = p.coins[1][1]; yEtiq.push(i === 0 ? yy : Math.min(yy, yEtiq[i - 1] - pasMin)); });
  const sliderProps = {
    tabIndex: 0,
    role: "slider" as const,
    "aria-valuemin": 0,
    "aria-valuemax": 100,
    "aria-valuenow": Math.round(((pos.E - REGION.xmin) / (REGION.xmax - REGION.xmin)) * 100),
    "aria-valuetext": `E ${metres(pos.E)}, N ${metres(pos.N)} — ${COUCHES.map((c) => (couches.etat[c.id].visible ? `${c.nom} : ${lecture[c.id]}` : "")).filter(Boolean).join(" ; ")}`,
    onKeyDown: auClavier,
  };

  return (
    <>
      <div className="geo-dessin" ref={ref} style={t.compact ? { height: G.Hd } : undefined}>
        <svg ref={svgRef} width={Wd} height={G.Hd} viewBox={`0 0 ${Wd} ${G.Hd}`} role="group" aria-label="Axonométrie éclatée des cinq couches, traversées par un fil à plomb">
          <defs>
            {plans.map((p) => (
              <clipPath key={p.id} id={`c${uid}${p.id}`}>
                <rect x={0} y={0} width={Math.round(G.w0)} height={Math.round(G.h0)} />
              </clipPath>
            ))}
          </defs>
          {plans.map((p) => (
            <g key={p.id}>
              <polygon points={p.coins.map((c) => c.join(",")).join(" ")} fill="#b9b7af" fillOpacity={p.visible ? voile : 0} stroke="#111110" strokeWidth={(p.visible ? 1.2 : 0.8) * t.ep} strokeDasharray={p.visible ? undefined : "5 5"} />
              {p.visible && (
                <g transform={p.M.css} clipPath={`url(#c${uid}${p.id})`} opacity={couches.etat[p.id].opacite}>
                  {contenus[p.id]}
                </g>
              )}
              {p.visible && p.id === "relief" && (
                <g transform={p.M.css}>
                  <rect x={vA.x(REGION.xmin + Math.floor((pos.E - REGION.xmin) / pasCell) * pasCell)} y={vA.y(REGION.ymax - Math.floor((REGION.ymax - pos.N) / pasCell) * pasCell)} width={pasCell * vA.k} height={pasCell * vA.k} fill="none" stroke="#111110" strokeWidth={2.4 * t.ep} vectorEffect="non-scaling-stroke" />
                </g>
              )}
              {/* quelques noms, écrits droit par-dessus le plan */}
              {p.visible && p.id === "stations" && stations.map((st) => {
                const [x, yy] = p.M.pt(vA.x(st.x), vA.y(st.y));
                const g = st.id === "vieux-quebec";
                return <text key={st.id} x={x + (g ? -9 : 9)} y={yy - 7} fontSize={t.min} fontWeight={g ? 600 : 400} textAnchor={g ? "end" : "start"} className="geo-chiffres geo-halo">{nb(st.niveau, 2)}</text>;
              })}
              {p.visible && voile > 0.4 && p.id === "lieux" && region.lieux.filter((l) => l.rang <= 2).map((l) => {
                const [x, yy] = p.M.pt(vA.x(l.x), vA.y(l.y));
                return <text key={l.nom} x={x + (l.rang === 1 ? -9 : 9)} y={yy - 7} fontSize={t.min} fontWeight={500} textAnchor={l.rang === 1 ? "end" : "start"} className="geo-halo">{l.nom}</text>;
              })}
            </g>
          ))}
          {/* nord : direction du nord dans le plan de base */}
          {(() => {
            const n = Math.hypot(M0.c, M0.d);
            const dx = -M0.c / n, dy = -M0.d / n;
            const x0 = G.cx - G.h0 * 0.82, y0 = G.cyBase + G.hp * 0.44, l = t.min * 2.4;
            return (
              <g aria-hidden="true">
                <line x1={x0} y1={y0} x2={x0 + dx * l} y2={y0 + dy * l} stroke="#111110" strokeWidth={1.4 * t.ep} />
                <path d={`M${x0 + dx * l} ${y0 + dy * l} l${(-dx * 0.9 - dy * 0.35) * 9} ${(-dy * 0.9 + dx * 0.35) * 9} M${x0 + dx * l} ${y0 + dy * l} l${(-dx * 0.9 + dy * 0.35) * 9} ${(-dy * 0.9 - dx * 0.35) * 9}`} stroke="#111110" strokeWidth={1.4 * t.ep} fill="none" />
                <text x={x0 + dx * l + 6} y={y0 + dy * l - 3} fontSize={t.min} fontWeight={600}>N</text>
              </g>
            );
          })()}

          {/* étiquettes : une par plan, avec la valeur lue sur le fil */}
          {!t.compact && plans.map((p, i) => {
            const c = COUCHES.find((k) => k.id === p.id)!;
            return (
              <g key={p.id}>
                <path d={`M${xp + 5} ${perces[i][1]}H${xEtiq - t.min * 1.9}L${xEtiq - t.min * 0.5} ${yEtiq[i]}`} fill="none" stroke="#111110" strokeWidth={0.7 * t.ep} />
                <text x={xEtiq} y={yEtiq[i] - t.min * 0.3} fontSize={t.min} className="geo-cap">
                  <tspan fontWeight={600}>{c.nom}</tspan>
                  <tspan fontWeight={400}> — {MODELE[p.id]}</tspan>
                </text>
                <text x={xEtiq} y={yEtiq[i] + t.cote * 1.05} fontSize={t.cote} fontWeight={p.visible ? 500 : 300} className="geo-chiffres">
                  {p.visible ? lecture[p.id] : "couche masquée"}
                </text>
              </g>
            );
          })}

          {/* le fil à plomb */}
          <g className="geo-poignee" {...sliderProps} aria-label="Fil à plomb : déplacer la position (flèches ; Maj pour aller plus vite)" onPointerDown={glisser.onPointerDown} onPointerMove={glisser.onPointerMove} onPointerUp={glisser.onPointerUp} onPointerCancel={glisser.onPointerCancel}>
            <line x1={xp} y1={ySommet} x2={xp} y2={perces[0][1]} stroke="transparent" strokeWidth={34} />
            <circle cx={xp} cy={perces[0][1]} r={24} fill="transparent" />
            <rect className="geo-poignee-focus" x={xp - 13} y={ySommet - 12} width={26} height={perces[0][1] - ySommet + 26} />
            {pleins.map(([a, b], k) => <line key={`p${k}`} x1={xp} y1={a} x2={xp} y2={b} stroke="#111110" strokeWidth={1.7 * t.ep} />)}
            {fusion.map(([a, b], k) => <line key={`c${k}`} x1={xp} y1={a} x2={xp} y2={Math.min(b, perces[0][1])} stroke="#111110" strokeWidth={1.1 * t.ep} strokeDasharray="3 4" />)}
            <circle cx={xp} cy={ySommet} r={4.5 * t.ep} fill="#b9b7af" stroke="#111110" strokeWidth={1.6 * t.ep} />
            {plans.map((p, i) => (
              <circle key={p.id} cx={xp} cy={perces[i][1]} r={(i === 0 ? 0 : 3.6) * t.ep} fill={p.visible ? "#f6f4ec" : "#b9b7af"} stroke="#111110" strokeWidth={1.5 * t.ep} />
            ))}
            {/* le plomb */}
            <path d={`M${xp} ${perces[0][1]} l${-6 * t.ep} ${-15 * t.ep} a${6 * t.ep} ${5 * t.ep} 0 0 1 ${12 * t.ep} 0 z`} fill="#b3261a" stroke="#111110" strokeWidth={1} />
          </g>
          <Cap x={xp + 11} y={ySommet + t.min * 0.36} taille={t.min} gras={600} fond>Fil à plomb</Cap>

          <TitreVue x={0} y={G.Hd - hTitre + t.cote + 12} titre="Axonométrie éclatée" sous={t.compact ? "région de Québec · plan tourné de 30°" : "région de Québec · plan tourné de 30°, hauteurs réduites · les cinq couches partagent le même carroyage"} t={t} />
          {!t.compact && <EchelleGraphique x={G.zoneW + t.min * 12} y={G.Hd - hTitre + t.min + 16} pxParUnite={vA.k * 1000 * CO} pas={10} n={2} unite="km (d’ouest en est)" t={t} />}
        </svg>
      </div>

      <aside className="geo-notes">
        <div className="geo-petitplan" ref={refPlan}>
          <svg ref={planRef} width={wP} height={hP} viewBox={`0 0 ${wP} ${hP}`} className="geo-poignee" {...sliderProps} aria-label="Plan : déplacer le fil à plomb (flèches ; Maj pour aller plus vite)" onPointerDown={glisserPlan.onPointerDown} onPointerMove={glisserPlan.onPointerMove} onPointerUp={glisserPlan.onPointerUp} onPointerCancel={glisserPlan.onPointerCancel}>
            <clipPath id={`cs${uid}`}>
              <rect x={0} y={0} width={wP} height={hP} />
            </clipPath>
            <g clipPath={`url(#cs${uid})`}>
              {couches.ordre.map((id) => couches.etat[id].visible && <g key={id}>{contenusPlan[id]}</g>)}
            </g>
            <rect x={0.6} y={0.6} width={wP - 1.2} height={hP - 1.2} fill="none" stroke="#111110" strokeWidth={1.3 * t.ep} />
            <rect className="geo-poignee-focus" x={3} y={3} width={wP - 6} height={hP - 6} />
            <path d={`M${vS.x(pos.E)} 0V${hP}M0 ${vS.y(pos.N)}H${wP}`} stroke="#111110" strokeWidth={0.7} strokeDasharray="5 4" />
            <circle cx={vS.x(pos.E)} cy={vS.y(pos.N)} r={7 * t.ep} fill="#b3261a" stroke="#111110" strokeWidth={1.2} />
            <Nord x={wP - t.min * 1.5} y={t.min * 2.6} r={t.min * 0.66} t={t} />
          </svg>
          <p className="geo-petitplan__leg">
            <b>Plan</b> — les couches visibles, superposées. Le fil à plomb y est un point :
            <span> E{INSEC}{metres(pos.E)} · N{INSEC}{metres(pos.N)}</span>
          </p>
        </div>

        <ul className="geo-nomen" aria-label="Couches">
          {[...couches.ordre].reverse().map((id) => {
            const c = COUCHES.find((k) => k.id === id)!;
            return (
              <li key={id}>
                <button type="button" aria-pressed={couches.etat[id].visible} onClick={() => couches.basculer(id)}>
                  <span className="geo-case-x" aria-hidden="true" />
                  <b>{c.nom}</b>
                  <small>
                    {MODELE[id]}
                    {t.compact && couches.etat[id].visible && <em>{lecture[id]}</em>}
                  </small>
                </button>
              </li>
            );
          })}
        </ul>

        <div className="geo-regle geo-regle--crans">
          <div className="geo-regle__tete">
            <label htmlFor={`ec${uid}`}>Éclatement</label>
            <output htmlFor={`ec${uid}`}>{ecl === 0 ? "superposées" : `${nb(ecl * 100)}${INSEC}%`}</output>
          </div>
          <input id={`ec${uid}`} type="range" min={0} max={1} step={0.125} value={ecl} onChange={(e) => setEcl(Number(e.target.value))} aria-valuetext={ecl === 0 ? "couches superposées" : `${Math.round(ecl * 100)} pour cent`} />
        </div>

        <p className="geo-n-petit geo-n-pousse">{NOTIONS_COUCHES.superposition}</p>
      </aside>
    </>
  );
}
