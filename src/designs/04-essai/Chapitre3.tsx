/**
 * Chapitre III — Une carte, des couches.
 * La carte de la région s’assemble au fil du défilement, une couche par pas ; au dernier pas,
 * le lecteur retire et remet les couches en activant leurs noms dans une phrase, et sonde la carte.
 */
import { memo, useMemo, useRef, useState, type PointerEvent } from "react";
import { COUCHE, COUCHES, EXPERIENCES, GENRE_LIEU, MESURE, NOTIONS_COUCHES, distanceLisible, metres, nb, type CoucheId } from "../../core/content";
import { REGION, region, stations, relief, grilleRelief, vue, altitude, planEau, routeProche, graduations, type Lieu, type Station } from "../../core/geo";
import { SCR } from "../../core/geodesy";
import { useCouches } from "../../core/hooks";
import { pl, traces, transfoMonde, empriseRegion, echelleGraphique, type PropsChapitre } from "./outils";
import { Echelle, ListePas, type PasDef } from "./pieces";

const typo = (s: string) => s.replace(/'/g, "’");

const PAS: PasDef[] = [
  { dit: "Videz la carte. Il reste une feuille, et un système de référence.", notion: SCR.UTM19_NAD83.nom, texte: "Un quadrillage de 10 km : tout ce qui viendra se poser ici sera exprimé dans ce même système." },
  { dit: "Posez d’abord le relief.", notion: `${COUCHE.relief.nom} — mode ${COUCHE.relief.modele}`, texte: `${COUCHE.relief.description} ${NOTIONS_COUCHES.matriciel}` },
  { dit: "Puis l’eau.", notion: `${COUCHE.eau.nom} — mode ${COUCHE.eau.modele}`, texte: `${COUCHE.eau.description} ${NOTIONS_COUCHES.vectoriel}` },
  { dit: "Les routes.", notion: `${COUCHE.routes.nom} — des ${COUCHE.routes.geometrie}`, texte: COUCHE.routes.description },
  { dit: "Les lieux.", notion: `${COUCHE.lieux.nom} — des ${COUCHE.lieux.geometrie}`, texte: COUCHE.lieux.description },
  { dit: "Et vos cinq stations.", notion: `${COUCHE.stations.nom} — des ${COUCHE.stations.geometrie}`, texte: COUCHE.stations.description },
  { dit: "Cinq couches, une seule carte.", texte: NOTIONS_COUCHES.superposition },
];
export const N3 = PAS.length + 1;
const DERNIER = PAS.length;

// Teintes hypsométriques : de la brume (rives) à la vase sombre (Laurentides). Aplats, sans dégradé.
const CLASSES: [number, string][] = [
  [10, "#e8ebe7"],
  [50, "#e0e2d8"],
  [100, "#d7d7c8"],
  [200, "#ccc8b5"],
  [350, "#bfb8a2"],
  [500, "#b0a890"],
  [Infinity, "#9e957d"],
];
const teinteAltitude = (h: number) => CLASSES.find(([max]) => h < max)![1];
const RESOLUTIONS = [8, 4, 2, 1];

/** Une image d’un pixel par cellule : agrandie sans lissage, elle montre les cellules telles qu’elles sont. */
function imageRelief(facteur: number): string {
  const g = grilleRelief(facteur);
  const c = document.createElement("canvas");
  c.width = g.nx;
  c.height = g.ny;
  const ctx = c.getContext("2d")!;
  for (let j = 0; j < g.ny; j++)
    for (let i = 0; i < g.nx; i++) {
      ctx.fillStyle = teinteAltitude(g.v[j * g.nx + i]);
      ctx.fillRect(i, j, 1, 1);
    }
  return c.toDataURL("image/png");
}

const NOMMES = new Set(["Québec", "Lévis", "Beauport", "Charlesbourg", "Sainte-Foy", "L'Ancienne-Lorette", "Château-Richer", "Saint-Henri", "Beaumont", "Stoneham", "Shannon", "Saint-Jean-Chrysostome", "Sainte-Anne-de-Beaupré", "Saint-Augustin-de-Desmaures"]);
const A_GAUCHE = new Set(["Sainte-Foy", "L'Ancienne-Lorette", "Québec", "Saint-Augustin-de-Desmaures", "Sainte-Anne-de-Beaupré"]);
const LIEUX = region.lieux.filter((l) => l.rang <= 3);
const COTE: Record<string, "start" | "end"> = { neuville: "start", "saint-nicolas": "start", "vieux-quebec": "end", lauzon: "start", "saint-francois": "end" };

type Cible = { genre: "lieu"; lieu: Lieu } | { genre: "station"; station: Station } | { genre: "point"; x: number; y: number } | null;

export const Chapitre3 = memo(function Chapitre3({ t, W, H }: PropsChapitre) {
  const T = traces();
  const portrait = W / H < 0.95;
  const fs = Math.max(13, Math.min(24, (portrait ? 0.034 : 0.0112) * W));
  const e = useMemo(() => empriseRegion(W, H), [W, H]);
  const v = useMemo(() => vue(e, W, H), [e, W, H]);
  const images = useMemo(() => Object.fromEntries(RESOLUTIONS.map((f) => [f, imageRelief(f)])) as Record<number, string>, []);
  const couches = useCouches();
  const [cible, setCible] = useState<Cible>(null);
  const refSvg = useRef<SVGSVGElement | null>(null);

  const tv = Math.min(t, DERNIER);
  const actif = t > DERNIER - 0.45;
  const vu = (id: CoucheId) => (actif && !couches.etat[id].visible ? 0 : 1);

  const oGrille = 0.3 + 0.7 * (1 - pl(tv, 0.35, 0.8)) + 0.45 * pl(tv, 5.5, 5.95) * (1 - pl(tv, 6.5, 6.95));
  const oRelief = pl(tv, 0.32, 0.5) * vu("relief");
  const resolution = actif ? 1 : tv < 0.56 ? 8 : tv < 0.7 ? 4 : tv < 0.84 ? 2 : 1;
  const oEauTrait = pl(tv, 1.3, 1.55), oEau = pl(tv, 1.45, 1.9) * vu("eau");
  const cRoutes = pl(tv, 2.32, 2.9), oRoutes = vu("routes");
  const oLieux = pl(tv, 3.4, 3.9) * vu("lieux");
  const oStations = pl(tv, 4.4, 4.9) * vu("stations");

  const grille = useMemo(() => ({ E: graduations(REGION.xmin, REGION.xmax, 10000), N: graduations(REGION.ymin, REGION.ymax, 10000) }), []);
  const ech = echelleGraphique(v.k, W * (portrait ? 0.3 : 0.14));
  const rPoint = Math.max(3.2, 0.0028 * W);
  const uR = (portrait ? 0.006 : 0.0085) * H;
  const fsVal = Math.max(14, (portrait ? 0.04 : 0.0155) * W);

  // ── la sonde : ce que disent, ensemble, les couches visibles en un point
  const sonder = (x: number, y: number): string => {
    const dits: string[] = [];
    if (vu("relief")) {
      const h = altitude(x, y);
      if (h != null) dits.push(`altitude ${nb(Math.max(0, Math.round(h)))} m (cellule de ${relief.pas} m)`);
    }
    if (vu("eau")) {
      const p = planEau(x, y);
      dits.push(p ? `dans l’eau${p.nom ? ` — ${typo(p.nom)}` : ""}` : "sur la terre ferme");
    }
    if (vu("routes")) {
      const r = routeProche(x, y);
      if (r) dits.push(`à ${distanceLisible(r.distance)} — ${typo(r.route.nom)}${r.route.ref ? ` (${r.route.ref})` : ""}`);
    }
    return dits.length ? dits.join(" ; ") + "." : "Aucune couche à interroger ici.";
  };
  const legende = (): { titre: string; attributs: string; sonde: string } | null => {
    if (!cible) return null;
    if (cible.genre === "lieu") {
      const l = cible.lieu;
      return { titre: typo(l.nom), attributs: `${GENRE_LIEU[l.genre]}${l.population ? ` — ${nb(l.population)} habitants (OpenStreetMap)` : ""}`, sonde: sonder(l.x, l.y) };
    }
    if (cible.genre === "station") {
      const s = cible.station;
      return { titre: `Station ${typo(s.nom)}`, attributs: `niveau d’eau ${nb(s.niveau, 2)} m, le ${MESURE.date} à ${MESURE.heure} — rive ${s.rive === "île" ? "de l’île" : s.rive}`, sonde: sonder(s.x, s.y) };
    }
    return { titre: `${metres(Math.round(cible.x))} E, ${metres(Math.round(cible.y))} N`, attributs: "position du pointeur", sonde: sonder(cible.x, cible.y) };
  };
  const lg = actif ? legende() : null;

  const surCarte = (ev: PointerEvent<SVGSVGElement>) => {
    if (!actif || ev.pointerType === "touch") return;
    const r = refSvg.current!.getBoundingClientRect();
    const p = v.inv(ev.clientX - r.left, ev.clientY - r.top);
    if (p.E < REGION.xmin || p.E > REGION.xmax || p.N < REGION.ymin || p.N > REGION.ymax) return;
    setCible((c) => (c && c.genre !== "point" && (ev.target as Element).closest?.("[data-entite]") ? c : { genre: "point", x: p.E, y: p.N }));
  };

  const prop = (c: NonNullable<Cible>, nom: string) =>
    actif
      ? { tabIndex: 0, role: "img" as const, "aria-label": nom, "data-entite": "", onFocus: () => setCible(c), onPointerEnter: () => setCible(c), className: "d-essai__entite" }
      : { "aria-hidden": true as const };

  return (
    <section className="d-essai__section" style={{ ["--n" as string]: N3 }} aria-labelledby="essai-titre-3">
      <div className="d-essai__scene">
        <svg ref={refSvg} className="d-essai__svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="group" aria-label="Carte de la région de Québec, en cinq couches" onPointerMove={surCarte}>
          <g transform={transfoMonde(v)}>
            {oRelief > 0 && <image href={images[resolution]} x={0} y={0} width={T.regionCadre.l} height={T.regionCadre.h} preserveAspectRatio="none" className="d-essai__relief" opacity={oRelief} />}
            {oEauTrait > 0 && oEau < 1 && vu("eau") > 0 && <path d={T.eau} className="d-essai__eau-trait" opacity={oEauTrait * (1 - oEau)} fillRule="evenodd" />}
            {oEau > 0 && (
              <g opacity={oEau}>
                <path d={T.eau} className="d-essai__eau" fillRule="evenodd" />
                <path d={T.rivieres} className="d-essai__riviere" />
              </g>
            )}
            {cRoutes > 0 && oRoutes > 0 && (
              <g>
                <path d={T.principales} className="d-essai__route d-essai__route--2" opacity={pl(cRoutes, 0.5, 1)} />
                <path d={T.autoroutes} className="d-essai__route" strokeWidth={(portrait ? 1.6 : 2.2) / v.k} pathLength={1} strokeDasharray="1 1" strokeDashoffset={cRoutes >= 1 ? 0 : 1 - cRoutes} />
              </g>
            )}
            <g opacity={oGrille} className="d-essai__carroyage">
              {grille.E.map((E) => (
                <line key={"e" + E} x1={E - REGION.xmin} x2={E - REGION.xmin} y1={0} y2={T.regionCadre.h} />
              ))}
              {grille.N.map((N) => (
                <line key={"n" + N} y1={REGION.ymax - N} y2={REGION.ymax - N} x1={0} x2={T.regionCadre.l} />
              ))}
            </g>
          </g>

          {/* amorces du quadrillage */}
          <g opacity={Math.min(1, oGrille + 0.25)}>
            {grille.E.filter((_, i) => i % 2 === 1).map((E) => (
              <text key={E} x={v.x(E) + 5} y={Math.min(H - fs * 0.6, v.y(REGION.ymin) - fs * 0.5)} fontSize={fs * 0.9} className="d-essai__etq d-essai__etq--it">
                {metres(E)} E
              </text>
            ))}
            {!portrait &&
              grille.N.filter((_, i) => i % 2 === 0).map((N) => (
                <text key={N} x={W - 0.012 * W} y={v.y(N) - 5} textAnchor="end" fontSize={fs * 0.9} className="d-essai__etq d-essai__etq--it">
                  {metres(N)} N
                </text>
              ))}
          </g>

          {oLieux > 0 && (
            <g opacity={oLieux}>
              {LIEUX.map((l) => {
                const [x, y] = v.pt(l.x, l.y);
                const nomme = NOMMES.has(l.nom) && !(portrait && l.rang > 2);
                const g = A_GAUCHE.has(l.nom);
                return (
                  <g key={l.nom} {...prop({ genre: "lieu", lieu: l }, `${typo(l.nom)}, ${GENRE_LIEU[l.genre]}`)}>
                    <circle cx={x} cy={y} r={rPoint * 3.2} className="d-essai__zone" />
                    <circle cx={x} cy={y} r={l.rang <= 2 ? rPoint * 1.5 : rPoint} className={"d-essai__lieu" + (cible?.genre === "lieu" && cible.lieu === l ? " d-essai__lieu--vu" : "")} />
                    {nomme && (
                      <text x={x + (g ? -1 : 1) * rPoint * 2.4} y={y + fs * 0.33} textAnchor={g ? "end" : "start"} fontSize={l.rang <= 2 ? fs * 1.25 : fs} className={"d-essai__etq" + (l.rang <= 2 ? " d-essai__etq--fort" : " d-essai__etq--it")}>
                        {typo(l.nom)}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          )}

          {oStations > 0 && (
            <g opacity={oStations}>
              {stations.map((s) => {
                const [x, y] = v.pt(s.x, s.y);
                const g = COTE[s.id] === "end";
                return (
                  <g key={s.id} {...prop({ genre: "station", station: s }, `Station ${typo(s.nom)}, ${nb(s.niveau, 2)} mètres`)}>
                    <rect x={x - rPoint * 3.4} y={y - 6 * uR - 4} width={rPoint * 6.8} height={6 * uR + rPoint * 3} className="d-essai__zone" />
                    <line x1={x} y1={y} x2={x} y2={y - 6 * uR} className="d-essai__mire" />
                    <line x1={x} y1={y} x2={x} y2={y - s.niveau * uR} className="d-essai__mire d-essai__mire--eau" />
                    <circle cx={x} cy={y} r={rPoint * 1.25} className={"d-essai__point" + (cible?.genre === "station" && cible.station === s ? " d-essai__point--vu" : "")} />
                    <text x={x + (g ? -1 : 1) * rPoint * 2.6} y={y - s.niveau * uR + 0.34 * fsVal} textAnchor={COTE[s.id]} fontSize={fsVal} className="d-essai__etq d-essai__etq--valeur">
                      {nb(s.niveau, 2)}
                      <tspan className="d-essai__etq--unite" dx={fsVal * 0.22}>
                        m
                      </tspan>
                    </text>
                  </g>
                );
              })}
            </g>
          )}

          {lg && cible?.genre === "point" && (
            <g className="d-essai__sonde" transform={`translate(${v.x(cible.x).toFixed(1)} ${v.y(cible.y).toFixed(1)})`}>
              <circle r={rPoint * 2.2} />
              <path d={`M0 ${-rPoint * 4} V${-rPoint * 2.2} M0 ${rPoint * 2.2} V${rPoint * 4} M${-rPoint * 4} 0 H${-rPoint * 2.2} M${rPoint * 2.2} 0 H${rPoint * 4}`} />
            </g>
          )}

          <Echelle x={W - (portrait ? 0.06 : 0.035) * W} y={H - 0.045 * H} px={ech.px} texte={ech.texte} taille={fs} />
        </svg>
      </div>

      <ListePas
        pas={PAS}
        numero="III"
        titre={EXPERIENCES[3].titre}
        idTitre="essai-titre-3"
        mode={() => "halo"}
        fin={
          <div className="d-essai__avous">
            <p className="d-essai__dit">À vous.</p>
            <p className="d-essai__phrase">
              Cette carte superpose {COUCHES.map((c, i) => (
                <span key={c.id}>
                  {i === COUCHES.length - 1 ? " et " : i > 0 ? ", " : ""}
                  {ARTICLE[c.id]}
                  <button type="button" className="d-essai__mot" aria-pressed={couches.etat[c.id].visible} onClick={() => couches.basculer(c.id)} title={`${c.nom} : ${c.modele}, ${c.geometrie}`}>
                    {NOM[c.id]}
                  </button>
                </span>
              ))}
              .
            </p>
            <p className="d-essai__expl">Activez un mot pour retirer sa couche, puis la remettre : les autres ne bougent pas. Survolez la carte, ou parcourez les lieux et les stations au clavier.</p>
            <p className="d-essai__lecture" aria-live="polite">
              {lg ? (
                <>
                  <b>{lg.titre}</b> — {lg.attributs}
                  <br />
                  <span>Ici : {lg.sonde}</span>
                </>
              ) : (
                <span>Rien n’est encore désigné.</span>
              )}
            </p>
          </div>
        }
      />
    </section>
  );
});

const ARTICLE: Record<CoucheId, string> = { relief: "le ", eau: "l’", routes: "le ", lieux: "les ", stations: "les " };
const NOM: Record<CoucheId, string> = { relief: "relief", eau: "hydrographie", routes: "réseau routier", lieux: "lieux habités", stations: "stations de niveau d’eau" };
