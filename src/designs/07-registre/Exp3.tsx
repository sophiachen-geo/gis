/**
 * III — LA ZONE ET LA CELLULE. La carte de la région comme pure grammaire
 * graphique : une implantation et une variable visuelle par couche. Le curseur
 * de lecture ne liste pas les relations spatiales, il les DESSINE : la cellule
 * et la zone qui le contiennent, la perpendiculaire à la route la plus proche,
 * le segment vers la station et vers le lieu les plus proches.
 */
import { useMemo, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { COUCHE, COUCHES, GENRE_LIEU, NOTIONS_COUCHES, distanceLisible, nb, type CoucheId } from "../../core/content";
import { REGION, chemin, cheminEau, grilleRelief, lieuProche, planEau, region, stationProche, stations, stationVQ, vue, type Route } from "../../core/geo";
import { pasClavier, useCouches, useTaille } from "../../core/hooks";
import { borne, grain, pied, r1, type Pied } from "./util";

const FACTEUR = 8; // cellules de 2,4 km : 30 × 20
const SEUILS = [25, 75, 150, 250, 400]; // six classes de valeur (m)
const GRIS = ["#ffffff", "#f0f0f0", "#e0e0e0", "#cecece", "#bababa", "#a3a3a3"];
const classe = (alt: number) => SEUILS.findIndex((s) => alt < s) === -1 ? SEUILS.length : SEUILS.findIndex((s) => alt < s);

const ROUTES = region.routes.filter((r) => r.classe !== "secondaire");
const LIEUX = region.lieux.filter((l) => l.rang <= 3);
/** Rayon (px) d’un lieu : la surface du cercle suit la population ; sans population connue, un point minimal. */
const rayon = (pop: number | null, fs: number) => (pop ? Math.max(fs * 0.2, Math.sqrt(pop) * fs * 0.00125) : fs * 0.16);

/** De haut en bas dans la marge : l’ordre de la pile. */
const ORDRE: CoucheId[] = ["stations", "lieux", "routes", "eau", "relief"];
const VARIABLE: Record<CoucheId, { impl: string; variable: string }> = {
  stations: { impl: "point", variable: "forme, encre et taille : une barre par niveau" },
  lieux: { impl: "point", variable: "taille : la surface du cercle suit la population" },
  routes: { impl: "ligne", variable: "taille : l’épaisseur suit la classe" },
  eau: { impl: "zone", variable: "grain : des lignes horizontales" },
  relief: { impl: "cellule", variable: "valeur : six classes, de 0 à plus de 400 m" },
};

function Echantillon({ id }: { id: CoucheId }) {
  return (
    <svg viewBox="0 0 54 30" aria-hidden="true">
      {id === "stations" && (
        <>
          <rect x="11" y="6" width="5" height="16" className="gr-accent" />
          <rect x="8.5" y="20" width="10" height="6" className="gr-accent" />
          <rect x="33" y="11" width="5" height="11" className="gr-accent" />
          <rect x="30.5" y="20" width="10" height="6" className="gr-accent" />
        </>
      )}
      {id === "lieux" && (
        <>
          <circle cx="15" cy="15" r="10" className="gr-creux" />
          <circle cx="36" cy="18" r="5" className="gr-creux" />
          <circle cx="49" cy="20" r="2" className="gr-plein" />
        </>
      )}
      {id === "routes" && (
        <>
          <path d="M2 9H52" className="gr-route gr-route--a" />
          <path d="M2 22H52" className="gr-route gr-route--p" />
        </>
      )}
      {id === "eau" && (
        <>
          <path d="M4 5L44 3L51 15L38 27L7 25Z" className="gr-rive" />
          <path d="M6 9H47M5 13H50M5 17H48M6 21H44" className="gr-grain" />
        </>
      )}
      {id === "relief" && GRIS.map((g, i) => <rect key={i} x={1 + i * 8.7} y="8" width="8.7" height="14" fill={g} stroke="#0c0c0c" strokeWidth="0.6" />)}
    </svg>
  );
}

export function Exp3({ fs }: { fs: number }) {
  const couches = useCouches();
  const on = (id: CoucheId) => couches.etat[id].visible;
  const [cur, setCur] = useState({ x: stationVQ.x + 11200, y: stationVQ.y - 3600 });
  const [refFig, { largeur: W, hauteur: H }] = useTaille<HTMLDivElement>();
  const refSvg = useRef<SVGSVGElement | null>(null);
  const raf = useRef(0);
  const pret = W > 40 && H > 40;
  const fsP = fs * 0.82;

  // ── le plan : graduations en kilomètres à gauche (N) et en bas (E)
  const mG = fs * 3.3, mB = fs * 2.5, mH = fs * 0.4, mD = fs * 0.4;
  const w = Math.max(10, W - mG - mD), h = Math.max(10, H - mH - mB);
  const v = useMemo(() => {
    const c = vue(REGION, w, h, "cover");
    const a = c.inv(0, h), b = c.inv(w, 0);
    const tout = stations.every((s) => s.x > a.E + 1500 && s.x < b.E - 1500 && s.y > a.N + 1500 && s.y < b.N - 1500);
    return tout ? c : vue(REGION, w, h, "contain");
  }, [w, h]);
  const pl = { x: Math.max(0, v.x(REGION.xmin)), y: Math.max(0, v.y(REGION.ymax)), w: Math.min(w, v.x(REGION.xmax)) - Math.max(0, v.x(REGION.xmin)), h: Math.min(h, v.y(REGION.ymin)) - Math.max(0, v.y(REGION.ymax)) };
  const g = useMemo(() => grilleRelief(FACTEUR), []);
  const cote = g.pas * v.k;

  // ── couches statiques
  const fond = useMemo(() => {
    if (!pret) return null;
    const cells: string[] = GRIS.map(() => "");
    for (let j = 0; j < g.ny; j++)
      for (let i = 0; i < g.nx; i++) {
        const c = classe(g.v[j * g.nx + i]);
        if (c === 0) continue;
        cells[c] += `M${r1(v.x(REGION.xmin + i * g.pas))} ${r1(v.y(REGION.ymax - j * g.pas))}h${r1(cote + 0.4)}v${r1(cote + 0.4)}h${r1(-cote - 0.4)}z`;
      }
    let trame = "";
    for (let i = 0; i <= g.nx; i++) trame += `M${r1(v.x(REGION.xmin + i * g.pas))} ${r1(v.y(REGION.ymax))}V${r1(v.y(REGION.ymin))}`;
    for (let j = 0; j <= g.ny; j++) trame += `M${r1(v.x(REGION.xmin))} ${r1(v.y(REGION.ymax - j * g.pas))}H${r1(v.x(REGION.xmax))}`;
    return {
      cells,
      trame,
      eau: cheminEau(v),
      // les bretelles et raccords (sans numéro) se tracent au trait fin, comme les routes principales
      autoroutes: ROUTES.filter((r) => r.classe === "autoroute" && r.ref).map((r) => chemin(r.lignes, v)).join(""),
      principales: ROUTES.filter((r) => r.classe === "principale" || !r.ref).map((r) => chemin(r.lignes, v)).join(""),
    };
  }, [pret, v, g, cote]);

  const us = (fs * 2.9) / 4.38; // px par mètre de niveau : la barre de 4,38 m mesure 2,9 corps
  const tb = Math.max(6, fs * 0.42);

  // ── les relations au curseur
  const rel = useMemo(() => {
    const i = borne(Math.floor((cur.x - REGION.xmin) / g.pas), 0, g.nx - 1), j = borne(Math.floor((REGION.ymax - cur.y) / g.pas), 0, g.ny - 1);
    let route: { r: Route; p: Pied } | null = null;
    for (const r of ROUTES) {
      const p = pied(cur.x, cur.y, r.lignes);
      if (p && (!route || p.distance < route.p.distance)) route = { r, p };
    }
    return { i, j, alt: g.v[j * g.nx + i], eau: planEau(cur.x, cur.y), route, station: stationProche(cur.x, cur.y), lieu: lieuProche(cur.x, cur.y, 3) };
  }, [cur, g]);
  const zone = useMemo(() => (rel.eau && pret ? chemin(rel.eau.anneaux, v, true) : ""), [rel.eau, pret, v]);

  const [cx, cy] = v.pt(cur.x, cur.y);
  const deplacer = (x: number, y: number) => {
    const a = v.inv(pl.x, pl.y + pl.h), b = v.inv(pl.x + pl.w, pl.y);
    setCur({ x: borne(x, a.E + 50, b.E - 50), y: borne(y, a.N + 50, b.N - 50) });
  };
  const surPointeur = (ev: PointerEvent) => {
    if (ev.pointerType !== "mouse" && ev.buttons === 0) return;
    const r = refSvg.current!.getBoundingClientRect();
    const px = ev.clientX - r.left - mG, py = ev.clientY - r.top - mH;
    if (px < pl.x || py < pl.y || px > pl.x + pl.w || py > pl.y + pl.h) return;
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => { const p = v.inv(px, py); deplacer(p.E, p.N); });
  };
  const surTouche = (ev: KeyboardEvent) => {
    const d = pasClavier(ev, 300);
    if (!d) return;
    ev.preventDefault();
    deplacer(cur.x + d.dx, cur.y - d.dy);
  };

  // phrases de lecture (aussi lues par les lecteurs d’écran)
  const lit = {
    cellule: on("relief") ? `cellule (colonne ${rel.i + 1}, rangée ${rel.j + 1}) : ${nb(Math.round(rel.alt))} m` : null,
    zone: on("eau") ? (rel.eau ? `dans ${rel.eau.nom ?? "un plan d’eau sans nom"}` : "dans aucune zone d’eau") : null,
    route: on("routes") && rel.route ? `${rel.route.r.nom}${rel.route.r.ref ? ` (${rel.route.r.ref})` : ""} — ${distanceLisible(rel.route.p.distance)}` : null,
    station: on("stations") ? `station ${rel.station.station.nom}, ${nb(rel.station.station.niveau, 2)} m — ${distanceLisible(rel.station.distance)}` : null,
    lieu: on("lieux") ? `${rel.lieu.lieu.nom} (${GENRE_LIEU[rel.lieu.lieu.genre]}${rel.lieu.lieu.population ? `, ${nb(rel.lieu.lieu.population)} hab.` : ""}) — ${distanceLisible(rel.lieu.distance)}` : null,
  };
  const resume = [lit.cellule, lit.zone, lit.route, lit.station, lit.lieu].filter(Boolean).join(" ; ") || "Aucune couche tracée.";

  // graduations du plan (km)
  const gradE: number[] = [], gradN: number[] = [];
  if (pret) {
    const a = v.inv(pl.x, pl.y + pl.h), b = v.inv(pl.x + pl.w, pl.y);
    for (let x = Math.ceil(a.E / 10000) * 10000; x <= b.E; x += 10000) gradE.push(x);
    for (let y = Math.ceil(a.N / 10000) * 10000; y <= b.N; y += 10000) gradN.push(y);
  }

  const etiquette = (x: number, y: number, texte: ReactNode, ancre: "start" | "end" | "middle" = "start", cls = "") => (
    <text x={x} y={y} textAnchor={ancre} className={`gr-masque ${cls}`}>
      {texte}
    </text>
  );
  /** Étiquette de longueur posée sur le segment curseur → cible, au premier endroit libre hors de la matrice 3 × 3. */
  const longueurSur = (tx: number, ty: number, texte: string) => {
    const mx = v.x(REGION.xmin + (rel.i + 0.5) * g.pas), my = v.y(REGION.ymax - (rel.j + 0.5) * g.pas);
    const libre = (x: number, y: number) => !on("relief") || Math.abs(x - mx) > cote * 1.62 + fs * 1.6 || Math.abs(y - my) > cote * 1.62 + fs * 0.4;
    for (const t of [0.5, 0.62, 0.74, 0.86]) {
      const x = cx + (tx - cx) * t, y = cy + (ty - cy) * t;
      if (libre(x, y) && Math.hypot(tx - x, ty - y) > fs * 1.2) return etiquette(x + fs * 0.5, y + fsP * 0.35, texte);
    }
    return null;
  };
  const [sx, sy] = v.pt(rel.station.station.x, rel.station.station.y);
  const [lx, ly] = v.pt(rel.lieu.lieu.x, rel.lieu.lieu.y);
  const pr = rel.route ? v.pt(rel.route.p.x, rel.route.p.y) : null;

  return (
    <main className="gr-corps">
      <div className="gr-planche">
        <div ref={refFig} className="gr-figure">
          {pret && fond && (
            <svg ref={refSvg} width={W} height={H} viewBox={`0 0 ${W} ${H}`} style={{ fontSize: fsP }} role="group" aria-label="Figure III — la région de Québec en cinq couches ; le curseur de lecture dessine les relations spatiales." onPointerMove={surPointeur} onPointerDown={surPointeur}>
              <defs>
                <clipPath id="gr3-plan">
                  <rect x={pl.x} y={pl.y} width={pl.w} height={pl.h} />
                </clipPath>
                <clipPath id="gr3-eau">
                  <path d={fond.eau} clipRule="evenodd" />
                </clipPath>
              </defs>
              <g transform={`translate(${mG} ${mH})`}>
                <g clipPath="url(#gr3-plan)">
                  {/* 1. relief : la cellule, par la valeur */}
                  {on("relief") && (
                    <g aria-hidden="true">
                      {fond.cells.map((d, c) => d && <path key={c} d={d} fill={GRIS[c]} />)}
                      <path d={fond.trame} className="gr-trame" />
                    </g>
                  )}
                  {/* 2. eau : la zone, par le grain */}
                  {on("eau") && (
                    <g aria-hidden="true">
                      <path d={fond.eau} className="gr-reserve" fillRule="evenodd" />
                      <g clipPath="url(#gr3-eau)">
                        <path d={grain(0, 0, w, h, Math.max(4, fs * 0.3))} className="gr-grain" />
                      </g>
                      <path d={fond.eau} className="gr-rive gr-rive--zone" fillRule="evenodd" />
                    </g>
                  )}
                  {/* 3. routes : la ligne, par l’épaisseur */}
                  {on("routes") && (
                    <g aria-hidden="true">
                      <path d={fond.principales} className="gr-route gr-route--p" />
                      <path d={fond.autoroutes} className="gr-route gr-route--a" />
                    </g>
                  )}
                  {/* 4. lieux : le point, par la taille */}
                  {on("lieux") && (
                    <g aria-hidden="true">
                      {LIEUX.map((l) => {
                        const [x, y] = v.pt(l.x, l.y);
                        return l.population ? <circle key={l.nom} cx={x} cy={y} r={rayon(l.population, fs)} className="gr-creux gr-creux--lieu" /> : <circle key={l.nom} cx={x} cy={y} r={rayon(null, fs)} className="gr-plein gr-detoure" />;
                      })}
                      {LIEUX.filter((l) => l.rang <= 2).map((l) => {
                        const [x, y] = v.pt(l.x, l.y);
                        const r = rayon(l.population, fs);
                        return l.rang === 1 ? (
                          <text key={l.nom} x={x - r - fs * 0.45} y={y + fs * 0.9} textAnchor="end" className="gr-capitales gr-masque">
                            {l.nom}
                          </text>
                        ) : (
                          <text key={l.nom} x={x + r + fs * 0.45} y={y + fs * 0.9} className="gr-capitales gr-masque">
                            {l.nom}
                          </text>
                        );
                      })}
                    </g>
                  )}
                  {/* 5. stations : le point, par la forme, l’encre et la taille */}
                  {on("stations") && (
                    <g aria-hidden="true">
                      {stations.map((s) => {
                        const [x, y] = v.pt(s.x, s.y);
                        return (
                          <g key={s.id}>
                            <rect x={x - tb / 2} y={y - us * s.niveau} width={tb} height={us * s.niveau} className="gr-accent gr-detoure" />
                            <rect x={x - tb} y={y - tb} width={tb * 2} height={tb * 2} className="gr-accent gr-detoure" />
                            <text x={x + tb * 1.2} y={y - us * s.niveau + fs * 0.75} className="gr-fort gr-masque" fontSize={fs}>
                              {nb(s.niveau, 2)}
                            </text>
                          </g>
                        );
                      })}
                    </g>
                  )}

                  {/* ── les relations, dessinées */}
                  <g aria-hidden="true">
                    {on("relief") && (
                      <g>
                        {[-1, 0, 1].flatMap((dj) =>
                          [-1, 0, 1].map((di) => {
                            const i = rel.i + di, j = rel.j + dj;
                            if (i < 0 || j < 0 || i >= g.nx || j >= g.ny || (di === 0 && dj === 0)) return null;
                            return (
                              <text key={`${di}${dj}`} x={v.x(REGION.xmin + (i + 0.5) * g.pas)} y={v.y(REGION.ymax - (j + 0.5) * g.pas) + fsP * 0.35} textAnchor="middle" className="gr-chiffre gr-masque">
                                {Math.round(g.v[j * g.nx + i])}
                              </text>
                            );
                          }),
                        )}
                        <rect x={v.x(REGION.xmin + rel.i * g.pas)} y={v.y(REGION.ymax - rel.j * g.pas)} width={cote} height={cote} className="gr-contient" />
                      </g>
                    )}
                    {on("eau") && zone && <path d={zone} className="gr-contient gr-contient--zone" fillRule="evenodd" />}
                    {on("routes") && pr && rel.route && (
                      <g>
                        <line x1={cx} y1={cy} x2={pr[0]} y2={pr[1]} className="gr-distance" />
                        {rel.route.p.perpendiculaire && rel.route.p.distance * v.k > fs * 1.2 && (
                          <path
                            d={(() => {
                              const t = fs * 0.45, d = Math.hypot(cx - pr[0], cy - pr[1]) || 1;
                              const nx = (cx - pr[0]) / d, ny = (cy - pr[1]) / d; // vers le curseur
                              const ux = rel.route!.p.ux, uy = -rel.route!.p.uy; // le long de la route (écran)
                              return `M${r1(pr[0] + nx * t)} ${r1(pr[1] + ny * t)}l${r1(ux * t)} ${r1(uy * t)}l${r1(-nx * t)} ${r1(-ny * t)}`;
                            })()}
                            className="gr-distance"
                            fill="none"
                          />
                        )}
                        <circle cx={pr[0]} cy={pr[1]} r={fs * 0.17} className="gr-plein" />
                      </g>
                    )}
                    {on("stations") && <line x1={cx} y1={cy} x2={sx} y2={sy} className="gr-proche" />}
                    {on("lieux") && <line x1={cx} y1={cy} x2={lx} y2={ly} className="gr-proche gr-proche--lieu" />}
                    {/* les longueurs se lisent le long du trait, mais jamais dans la matrice de chiffres */}
                    {on("routes") && pr && rel.route && longueurSur(pr[0], pr[1], distanceLisible(rel.route.p.distance))}
                    {on("stations") && longueurSur(sx, sy, distanceLisible(rel.station.distance))}
                    {on("lieux") && longueurSur(lx, ly, distanceLisible(rel.lieu.distance))}
                    {on("lieux") && rel.lieu.lieu.rang > 2 && etiquette(lx, ly - rayon(rel.lieu.lieu.population, fs) - fs * 0.45, rel.lieu.lieu.nom, "middle", "gr-capitales")}
                  </g>
                </g>

                <rect x={pl.x} y={pl.y} width={pl.w} height={pl.h} className="gr-trait gr-trait--axe" />
                <g aria-hidden="true">
                  {gradE.map((x) => (
                    <g key={x}>
                      <line x1={v.x(x)} y1={pl.y + pl.h} x2={v.x(x)} y2={pl.y + pl.h + fs * 0.5} className="gr-trait" />
                      <text x={v.x(x)} y={pl.y + pl.h + fs * 1.5} textAnchor="middle">
                        {x / 1000}
                      </text>
                    </g>
                  ))}
                  {gradN.map((y) => (
                    <g key={y}>
                      <line x1={pl.x - fs * 0.5} y1={v.y(y)} x2={pl.x} y2={v.y(y)} className="gr-trait" />
                      <text x={pl.x - fs * 0.75} y={v.y(y) + fsP * 0.35} textAnchor="end">
                        {nb(y / 1000)}
                      </text>
                    </g>
                  ))}
                  <text x={pl.x + pl.w} y={pl.y + pl.h + fs * 2.4} textAnchor="end" className="gr-capitales gr-gris">
                    {pl.w > fs * 34 ? "abscisse E et ordonnée N, en kilomètres — NAD83 (SCRS) / UTM 19N" : "E et N en km — UTM 19N"}
                  </text>
                </g>

                {/* le curseur de lecture */}
                <g
                  className="gr-poignee"
                  role="slider"
                  tabIndex={0}
                  aria-label="Curseur de lecture : le déplacer avec les flèches (Maj = dix fois plus vite)"
                  aria-valuetext={resume}
                  aria-valuenow={Math.round(cur.x)}
                  aria-valuemin={REGION.xmin}
                  aria-valuemax={REGION.xmax}
                  onKeyDown={surTouche}
                >
                  <circle cx={cx} cy={cy} r={fs * 1.3} className="gr-poignee__zone" />
                  <circle cx={cx} cy={cy} r={fs * 0.8} className="gr-poignee__halo" />
                  <circle cx={cx} cy={cy} r={fs * 0.34} className="gr-creux gr-creux--curseur" />
                  <circle cx={cx} cy={cy} r={fs * 0.1} className="gr-plein" />
                </g>
              </g>
            </svg>
          )}
        </div>
        <div className="gr-relations" aria-live="polite">
          <p className="gr-fig">Au curseur, trois relations dessinées</p>
          <dl>
            <div>
              <dt>
                <svg viewBox="0 0 34 16" aria-hidden="true">
                  <rect x="9" y="1.5" width="13" height="13" className="gr-contient" />
                </svg>
                contenance
              </dt>
              <dd>{[lit.cellule, lit.zone].filter(Boolean).join(" ; ") || "—"}</dd>
            </div>
            <div>
              <dt>
                <svg viewBox="0 0 34 16" aria-hidden="true">
                  <path d="M2 14H32" className="gr-route gr-route--p" />
                  <path d="M17 14V2M17 10H21V14" className="gr-distance" fill="none" />
                </svg>
                distance
              </dt>
              <dd>{lit.route ?? "—"}</dd>
            </div>
            <div>
              <dt>
                <svg viewBox="0 0 34 16" aria-hidden="true">
                  <line x1="2" y1="8" x2="32" y2="8" className="gr-proche" />
                </svg>
                proximité
              </dt>
              <dd>{[lit.station, lit.lieu].filter(Boolean).join(" ; ") || "—"}</dd>
            </div>
          </dl>
        </div>

      </div>

      <aside className="gr-marge">
        <p className="gr-fig">Fig. III — cinq couches, cinq manières d’occuper le plan</p>
        <ul className="gr-couches">
          {ORDRE.map((id) => (
            <li key={id}>
              <button type="button" aria-pressed={on(id)} onClick={() => couches.basculer(id)} title={COUCHE[id].description}>
                <Echantillon id={id} />
                <span>
                  <b>{COUCHE[id].nom}</b>
                  <small>
                    {VARIABLE[id].impl} · {VARIABLE[id].variable}
                  </small>
                </span>
                <em>{on(id) ? "tracée" : "retirée"}</em>
              </button>
            </li>
          ))}
        </ul>

        <p className="gr-modes">
          <b>Point, ligne, zone</b>
          {NOTIONS_COUCHES.vectoriel}
        </p>
        <p className="gr-modes">
          <b>Cellule</b>
          {NOTIONS_COUCHES.matriciel}
        </p>
        <p className="gr-lecture gr-lecture--note">
          {COUCHES.every((c) => on(c.id)) ? NOTIONS_COUCHES.superposition : `${COUCHES.filter((c) => on(c.id)).length} couche${COUCHES.filter((c) => on(c.id)).length > 1 ? "s" : ""} sur 5 : les autres n’ont pas bougé — chacune est indépendante.`}
        </p>
      </aside>
    </main>
  );
}
