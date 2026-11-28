/**
 * Expérience 3 — cinq plaques sur la feuille, une sonde qui lit à travers.
 * Chaque plaque (couche) se monte, se retire et se dose depuis le râtelier, sous la table ;
 * la sonde ne lit que les plaques montées.
 */
import { memo, useEffect, useMemo, useRef, useState } from "react";
import { COORD, COUCHES, EXPERIENCES, GENRE_LIEU, NOTIONS_COUCHES, distanceLisible, dms, metres, nb, type CoucheId } from "../../core/content";
import { REGION, cellule, chemin, cheminEau, grilleRelief, lieuProche, planEau, region, relief, riviereProche, routeProche, stationProche, stations, vue, type Vue } from "../../core/geo";
import { depuisPlan, type EN } from "../../core/geodesy";
import { useCouches } from "../../core/hooks";
import { Table, useLit, type Echelle, type Rail } from "./Table";
import { EchelleGraphique, Lecture } from "./Pieces";
import { Lieux, Station, boitesStations, etiquettesLieux } from "./Cartes";
import { borne, couvrir, pasMetres } from "./outils";

const COURT: Record<CoucheId, string> = { relief: "Relief", eau: "Hydrographie", routes: "Routes", lieux: "Lieux", stations: "Stations" };
const NATURE: Record<CoucheId, string> = { relief: "matriciel · cellules de 300 m", eau: "vectoriel · polygones et lignes", routes: "vectoriel · lignes", lieux: "vectoriel · points", stations: "vectoriel · points" };

export function Exp3({ e }: { e: number }) {
  const { etat, basculer, opacite } = useCouches();
  const [sonde, setSonde] = useState<EN>(COORD);
  const [refTable, lit] = useLit(e, 1, 1, 96);
  const l = Math.max(1, lit.l), h = Math.max(1, lit.h);
  const emprise = useMemo(() => couvrir(REGION, l, h), [l, h]);
  const v = useMemo(() => vue(emprise, l, h, "contain"), [emprise, l, h]);
  const o = (id: CoucheId) => (etat[id].visible ? etat[id].opacite : 0);

  const pas = pasMetres(v.k, 96 * e);
  const ech = (axe: "E" | "N"): Echelle => ({ ton: "blanc", titre: `${axe} · NAD83 (SCRS) / UTM 19N`, court: `${axe} · NAD83`, de: (u) => u, vers: (val) => val, ...pas, texte: (val) => nb(val), texteCourt: (val) => nb(Math.round(val / 1000) % 1000) + " k" });
  const marge = 10 / v.k;
  const b = { xmin: Math.ceil(emprise.xmin + marge), xmax: Math.floor(emprise.xmax - marge), ymin: Math.ceil(emprise.ymin + marge), ymax: Math.floor(emprise.ymax - marge) };
  const haut: Rail = { echelles: [ech("E")], curseur: { u: sonde.E, lecture: `E ${nb(sonde.E)}`, nom: "Abscisse E de la sonde", valeurTexte: `${nb(sonde.E)} mètres`, min: b.xmin, max: b.xmax, pas: 100, grandPas: 5000, surChange: (u) => setSonde((s) => ({ ...s, E: Math.round(u) })) } };
  const gauche: Rail = { echelles: [ech("N")], curseur: { u: sonde.N, lecture: `N ${nb(sonde.N)}`, nom: "Ordonnée N de la sonde", valeurTexte: `${nb(sonde.N)} mètres`, min: b.ymin, max: b.ymax, pas: 100, grandPas: 5000, surChange: (u) => setSonde((s) => ({ ...s, N: Math.round(u) })) } };

  // ── la sonde : une lecture par plaque, à la verticale de l’aiguille
  const geo = depuisPlan(sonde);
  const c = cellule(sonde.E, sonde.N);
  const eau = planEau(sonde.E, sonde.N);
  const riv = riviereProche(sonde.E, sonde.N);
  const rt = routeProche(sonde.E, sonde.N);
  const li = lieuProche(sonde.E, sonde.N, 3);
  const st = stationProche(sonde.E, sonde.N);
  const voisines = useMemo(() => {
    if (!c) return null;
    const out: (number | null)[] = [];
    for (let dj = -2; dj <= 2; dj++) for (let di = -2; di <= 2; di++) {
      const i = c.i + di, j = c.j + dj;
      out.push(i < 0 || j < 0 || i >= relief.nx || j >= relief.ny ? null : relief.altitudes[j * relief.nx + i]);
    }
    return out;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [c?.i, c?.j]);
  const cel = c ? { x: v.x(REGION.xmin + c.i * relief.pas), y: v.y(REGION.ymax - c.j * relief.pas), t: relief.pas * v.k } : null;
  const retiree = <span className="i-retiree">plaque retirée</span>;

  return (
    <>
      <header className="i-tete">
        <h1>{EXPERIENCES[3].titre}</h1>
        <p className="i-tete__geste">Tirez la sonde ; dosez chaque plaque.</p>
      </header>

      <div className="i-zone">
        <Table
          refTable={refTable}
          lit={lit}
          e={e}
          axeX={[emprise.xmin, emprise.xmax]}
          axeY={[emprise.ymin, emprise.ymax]}
          haut={haut}
          gauche={gauche}
          surLit={(ux, uy) => setSonde({ E: Math.round(borne(ux, b.xmin, b.xmax)), N: Math.round(borne(uy, b.ymin, b.ymax)) })}
          fond={<Teintes v={v} l={l} h={h} opacite={o("relief")} />}
          etiquette={`Carte de la région de Québec en cinq couches superposées. Plaques montées : ${COUCHES.filter((k) => etat[k.id].visible).map((k) => k.nom).join(", ") || "aucune"}.`}
        >
          {() => (
            <>
              <Plaques v={v} e={e} relief={o("relief")} eau={o("eau")} routes={o("routes")} lieux={o("lieux")} stations={o("stations")} />
              {cel && etat.relief.visible && (
                <>
                  {/* l’emprise des 25 cellules listées dans la colonne, et la cellule sondée */}
                  <rect className="i-cellule i-cellule--voisines" x={cel.x - 2 * cel.t} y={cel.y - 2 * cel.t} width={cel.t * 5} height={cel.t * 5} />
                  <rect className="i-cellule" x={cel.x} y={cel.y} width={cel.t} height={cel.t} />
                </>
              )}
              <EchelleGraphique v={v} e={e} />
            </>
          )}
        </Table>
      </div>

      {/* Le râtelier : chaque plaque est une lame que l’on pousse dans la table ou que l’on tire ;
          sa densité se règle sur une réglette graduée. */}
      <div className="i-regl i-regl--ratelier" role="group" aria-label="Râtelier des plaques, du fond (1) vers le dessus (5)">
        {COUCHES.map((k, n) => {
          const s = etat[k.id];
          const pc = Math.round(s.opacite * 100);
          return (
            <div key={k.id} className="i-plaque" data-montee={s.visible || undefined}>
              <button type="button" role="switch" className="i-lame" aria-checked={s.visible} aria-label={`Plaque ${n + 1}, ${k.nom}`} onClick={() => basculer(k.id)}>
                <span className="i-lame__n" aria-hidden="true">{n + 1}</span>
                <span className="i-lame__nom">{COURT[k.id]}</span>
                <span className="i-lame__etat">{s.visible ? "montée" : "retirée"}</span>
              </button>
              <label className="i-densite">
                <span className="i-cap">Densité</span>
                <input type="range" min={0} max={100} step={5} value={pc} disabled={!s.visible} aria-label={`Densité de la plaque ${k.nom}`} aria-valuetext={`${pc} %`} onChange={(ev) => opacite(k.id, Number(ev.target.value) / 100)} />
                <output>{s.visible ? `${pc}\u00a0%` : "—"}</output>
              </label>
            </div>
          );
        })}
      </div>

      <section className="i-lect" aria-label="Lectures de la sonde et notice">
        {/* 1. ce que la main règle */}
        <div className="i-reglage">
          <span className="i-cap">Réglé · la sonde · NAD83 (SCRS) / UTM 19N</span>
          <p className="i-reglage__val i-reglage__val--paire"><span aria-hidden="true">E</span> {metres(sonde.E)}</p>
          <p className="i-reglage__val i-reglage__val--paire"><span aria-hidden="true">N</span> {metres(sonde.N)}</p>
          <small>{dms(geo.lat, "lat")} · {dms(geo.lon, "lon")}</small>
        </div>
        {/* 2. ce que l’instrument lit : une plaque par couche, du dessus vers le fond */}
        <dl className="i-lectures i-lectures--sonde">
          <Lecture nom={<>5 · Stations <i>{NATURE.stations}</i></>} note={etat.stations.visible ? `niveau ${nb(st.station.niveau, 2)} m · à ${distanceLisible(st.distance)}` : undefined}>
            {etat.stations.visible ? st.station.nom : retiree}
          </Lecture>
          <Lecture nom={<>4 · Lieux habités <i>{NATURE.lieux}</i></>} note={etat.lieux.visible ? `${GENRE_LIEU[li.lieu.genre]}${li.lieu.population ? ` · ${nb(li.lieu.population)} hab.` : ""} · à ${distanceLisible(li.distance)}` : undefined}>
            {etat.lieux.visible ? li.lieu.nom : retiree}
          </Lecture>
          <Lecture nom={<>3 · Réseau routier <i>{NATURE.routes}</i></>} note={etat.routes.visible && rt ? `${rt.route.classe}${rt.route.ref ? ` ${rt.route.ref}` : ""} · à ${distanceLisible(rt.distance)}` : undefined}>
            {etat.routes.visible && rt ? rt.route.nom : retiree}
          </Lecture>
          <Lecture nom={<>2 · Hydrographie <i>{NATURE.eau}</i></>} note={etat.eau.visible && riv ? `${riv.riviere.nom.replace(/^R/, "r")} à ${distanceLisible(riv.distance)}` : undefined}>
            {etat.eau.visible ? (eau ? eau.nom ?? "Plan d’eau" : "Terre ferme") : retiree}
          </Lecture>
          <Lecture nom={<>1 · Relief <i>{NATURE.relief}</i></>} note={etat.relief.visible && c ? `cellule colonne ${c.i + 1}, rangée ${c.j + 1}` : undefined}>
            {etat.relief.visible && c ? `${nb(c.altitude)} m` : retiree}
          </Lecture>
        </dl>
        {etat.relief.visible && voisines && (
          <div className="i-loupe">
            <span className="i-cap">La plaque 1 de près · altitudes des 25 cellules voisines, en mètres</span>
            <div className="i-loupe__grille" role="img" aria-label={`Matrice de 5 par 5 cellules autour de la sonde ; cellule centrale : ${c ? nb(c.altitude) : ""} mètres.`}>
              {voisines.map((a, n) => (
                <span key={n} data-centre={n === 12 || undefined}>{a == null ? "·" : nb(a)}</span>
              ))}
            </div>
          </div>
        )}
        {/* 3. la notice */}
        <div className="i-notice">
          <span className="i-cap">Notice · la superposition</span>
          <p>{NOTIONS_COUCHES.superposition}</p>
        </div>
      </section>
    </>
  );
}

/** Les plaques vectorielles (et les courbes de niveau), mémorisées par vue ; seule l’opacité change. */
const Plaques = memo(function Plaques({ v, e, relief: oRelief, eau, routes, lieux, stations: oStations }: { v: Vue; e: number; relief: number; eau: number; routes: number; lieux: number; stations: number }) {
  const d = useMemo(
    () => ({
      c50: chemin(relief.courbes.filter((k) => k.h % 100 !== 0).flatMap((k) => k.lignes), v),
      c100: chemin(relief.courbes.filter((k) => k.h % 100 === 0).flatMap((k) => k.lignes), v),
      eau: cheminEau(v),
      riv: chemin(region.rivieres.filter((r) => r.nom).flatMap((r) => r.lignes), v),
      auto: chemin(region.routes.filter((r) => r.classe === "autoroute").flatMap((r) => r.lignes), v),
      princ: chemin(region.routes.filter((r) => r.classe === "principale").flatMap((r) => r.lignes), v),
    }),
    [v],
  );
  // Les niveaux des stations passent d’abord : un toponyme qui les gênerait se place ailleurs, ou se tait.
  const ancres = { "vieux-quebec": "fin", "saint-francois": "fin" } as Record<string, "debut" | "fin">;
  const noms = useMemo(() => etiquettesLieux(v, e, 3, boitesStations(v, e, { valeur: true, ancres })), [v, e]);
  return (
    <g className="i-fond">
      {oRelief > 0 && (
        <g opacity={oRelief}>
          <path className="i-courbe" d={d.c50} />
          <path className="i-courbe i-courbe--maitresse" d={d.c100} />
        </g>
      )}
      {eau > 0 && (
        <g opacity={eau}>
          <path className="i-eau" d={d.eau} fillRule="evenodd" />
          <path className="i-riv" d={d.riv} />
        </g>
      )}
      {routes > 0 && (
        <g opacity={routes}>
          <path className="i-route i-route--princ" d={d.princ} />
          <path className="i-route i-route--auto" d={d.auto} />
        </g>
      )}
      {lieux > 0 && <Lieux lieux={noms} e={e} opacite={lieux} />}
      {oStations > 0 && (
        <g opacity={oStations}>
          {stations.map((s) => (
            <Station key={s.id} v={v} e={e} id={s.id} valeur nom={false} ancre={ancres[s.id] ?? "debut"} />
          ))}
        </g>
      )}
    </g>
  );
});

// ── le relief en teintes plates : une image d’un pixel par cellule, agrandie sans lissage
let imageRelief: HTMLCanvasElement | null = null;
function teintes(): HTMLCanvasElement {
  if (imageRelief) return imageRelief;
  const g = grilleRelief(1);
  const c = document.createElement("canvas");
  c.width = g.nx;
  c.height = g.ny;
  const ctx = c.getContext("2d")!;
  const img = ctx.createImageData(g.nx, g.ny);
  for (let n = 0; n < g.nx * g.ny; n++) {
    // Teintes plates sur le papier : classes de 50 m, comme les courbes ; plus haut = plus dense.
    const classe = Math.min(15, Math.max(0, Math.floor(g.v[n] / 50)));
    const gris = 242 - classe * 5.6;
    img.data[n * 4] = gris;
    img.data[n * 4 + 1] = gris - 3;
    img.data[n * 4 + 2] = gris - 11;
    img.data[n * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  imageRelief = c;
  return c;
}

function Teintes({ v, l, h, opacite }: { v: Vue; l: number; h: number; opacite: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current;
    if (!c || l < 2 || h < 2) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    c.width = Math.round(l * dpr);
    c.height = Math.round(h * dpr);
    const ctx = c.getContext("2d")!;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, l, h);
    const [x0, y0] = v.pt(REGION.xmin, REGION.ymax), [x1, y1] = v.pt(REGION.xmax, REGION.ymin);
    ctx.drawImage(teintes(), x0, y0, x1 - x0, y1 - y0);
  }, [v, l, h]);
  return <canvas ref={ref} className="i-teintes" style={{ width: l, height: h, opacity: opacite }} aria-hidden="true" />;
}
