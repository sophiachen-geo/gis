/**
 * Chapitre III — Une carte, des couches.
 * « Videz la carte. Il reste une feuille, et un système de référence » : la caméra recule jusqu’à
 * voir la feuille entière, son quadrillage et ses coordonnées en marge. Les couches viennent s’y
 * poser, une par pas ; le texte se tient à côté de la feuille, sur la brume. Au dernier pas, le
 * lecteur retire et remet les couches en activant leurs noms dans une phrase, et sonde la carte.
 *
 * Chaque couche est un calque SVG distinct dont seule l’opacité change : le navigateur ne
 * redessine rien pendant le défilement.
 */
import { memo, useMemo, useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { COUCHE, COUCHES, EXPERIENCES, GENRE_LIEU, MESURE, NOTIONS_COUCHES, distanceLisible, metres, nb, type CoucheId } from "../../core/content";
import { REGION, region, stations, relief, grilleRelief, vue, altitude, planEau, routeProche, graduations, type Lieu, type Station } from "../../core/geo";
import { SCR } from "../../core/geodesy";
import { useCouches } from "../../core/hooks";
import { TEINTES, melange, pl, traces, transfoMonde, echelleGraphique, presence, sommetsFleuve, type PropsChapitre } from "./outils";
import { Bi, Echelle, Note, Recit, StationValeur, placeValeur, typo, type PasDef, type Place, type Pose } from "./pieces";

const COLONNE: Pose = { x: 0.07, y: 0.14, l: 0.25 };
const sansSujet = (phrase: string, sujet: string) => phrase.replace(sujet, "").replace(/^\s+/, "").replace(/^./, (c) => c.toUpperCase());
const DEF_MATRICIEL = sansSujet(NOTIONS_COUCHES.matriciel, "Mode matriciel :");
const DEF_VECTORIEL = sansSujet(NOTIONS_COUCHES.vectoriel, "Mode vectoriel :");

const PAS: PasDef[] = [
  { dit: "Videz la carte. Il reste une feuille, et un système de référence.", notion: SCR.UTM19_NAD83.nom, texte: "Un quadrillage de 10 km : tout ce qui viendra se poser ici sera exprimé dans ce même système.", ou: COLONNE },
  { dit: "Posez d’abord le relief.", notion: `${COUCHE.relief.nom} — mode ${COUCHE.relief.modele}`, texte: `${COUCHE.relief.description} ${NOTIONS_COUCHES.matriciel}`, ou: COLONNE },
  { dit: "Puis l’eau.", notion: `${COUCHE.eau.nom} — mode ${COUCHE.eau.modele}`, texte: `${COUCHE.eau.description} ${NOTIONS_COUCHES.vectoriel}`, ou: COLONNE },
  { dit: "Les routes.", notion: `${COUCHE.routes.nom} — des ${COUCHE.routes.geometrie}`, texte: COUCHE.routes.description, ou: COLONNE },
  { dit: "Les lieux.", notion: `${COUCHE.lieux.nom} — des ${COUCHE.lieux.geometrie}`, texte: COUCHE.lieux.description, ou: COLONNE },
  { dit: "Et vos cinq stations.", notion: `${COUCHE.stations.nom} — des ${COUCHE.stations.geometrie}`, texte: COUCHE.stations.description, ou: COLONNE },
];
export const N3 = PAS.length + 1;
const DERNIER = PAS.length;

// Teintes hypsométriques dans la gamme de l’estuaire : de la brume (rives) à la pierre (Laurentides). Aplats, sans dégradé.
const CLASSES: [number, string][] = ([
  [10, 0],
  [50, 0.07],
  [100, 0.14],
  [200, 0.22],
  [350, 0.31],
  [500, 0.41],
  [Infinity, 0.52],
] as [number, number][]).map(([max, k]) => [max, melange(TEINTES.brume, TEINTES.pierre, k)]);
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

const NOMMES = new Set(["Québec", "Lévis", "Beauport", "Sainte-Foy", "Château-Richer", "Saint-Henri", "Beaumont", "Saint-Jean-Chrysostome", "Sainte-Anne-de-Beaupré", "Stoneham"]);
const A_GAUCHE = new Set(["Sainte-Foy", "Québec", "Beauport", "Sainte-Anne-de-Beaupré"]);
// À cette échelle, la station Vieux-Québec et le point « Québec » se touchent : la valeur passe sous le point, le nom au-dessus.
const PLACE_VQ: Place = { pos: "bas", a: "end" };
const LIEUX = region.lieux.filter((l) => l.rang <= 3);
const ARTICLE: Record<CoucheId, string> = { relief: "le ", eau: "l’", routes: "le ", lieux: "les ", stations: "les " };
const NOM: Record<CoucheId, string> = { relief: "relief", eau: "hydrographie", routes: "réseau routier", lieux: "lieux habités", stations: "stations de niveau d’eau" };

// ── Ce que chaque note désigne sur la feuille (positions du plan, calculées une fois)
const G8 = grilleRelief(8);
const CELLULE = (() => {
  const i = Math.floor((309000 - REGION.xmin) / G8.pas), j = Math.floor((REGION.ymax - 5199000) / G8.pas);
  return { x: REGION.xmin + i * G8.pas, y: REGION.ymax - j * G8.pas, cote: G8.pas, altitude: G8.v[j * G8.nx + i] };
})();
const SOMMETS = sommetsFleuve(300500, 309500, 5172500, 5179000);
const SOMMET = SOMMETS.reduce((m, s) => (Math.hypot(s[0] - 304600, s[1] - 5176200) < Math.hypot(m[0] - 304600, m[1] - 5176200) ? s : m), SOMMETS[0] ?? [304600, 5176200]);
const A40 = region.routes.find((r) => r.ref === "40");
const SUR_A40 = (() => {
  let m: [number, number] = [306000, 5181000], d = Infinity;
  for (const l of A40?.lignes ?? []) for (let i = 0; i < l.length; i += 2) { const e = Math.hypot(l[i] - 306500, l[i + 1] - 5181500); if (e < d) { d = e; m = [l[i], l[i + 1]]; } }
  return m;
})();
const LIEU_NOTE = LIEUX.find((l) => l.nom === "Stoneham") ?? LIEUX[0];
const STATION_NOTE = stations.find((s) => s.id === "neuville") ?? stations[0];

type Cible = { genre: "lieu"; lieu: Lieu } | { genre: "station"; station: Station } | { genre: "point"; x: number; y: number } | null;

export const Chapitre3 = memo(function Chapitre3({ t, W, H, aller, reduit }: PropsChapitre) {
  const T = traces();
  const portrait = W / H < 0.95;
  const fs = Math.max(13, Math.min(portrait ? 19 : 24, (portrait ? 0.034 : 0.0112) * W));

  // ── la feuille : toute l’emprise de la région, posée à droite du texte (sous lui en portrait)
  const F = useMemo(() => {
    const ratio = (REGION.ymax - REGION.ymin) / (REGION.xmax - REGION.xmin);
    const l = portrait ? 0.84 * W : Math.min(0.632 * W, (0.82 * H) / ratio);
    const h = l * ratio;
    const x = portrait ? 0.12 * W : 0.965 * W - l;
    const y = portrait ? 0.4 * H + Math.max(0, (0.52 * H - h) / 2) : Math.max(0.085 * H, (H - h) / 2 - 0.005 * H);
    return { x, y, l, h };
  }, [W, H, portrait]);
  const v = useMemo(() => vue(REGION, F.l, F.h), [F]);
  const monde = useMemo(() => transfoMonde(v), [v]);
  const images = useMemo(() => Object.fromEntries(RESOLUTIONS.map((f) => [f, imageRelief(f)])) as Record<number, string>, []);
  const couches = useCouches();
  const [cible, setCible] = useState<Cible>(null);
  const refFeuille = useRef<HTMLDivElement | null>(null);

  const tv = Math.min(t, DERNIER);
  const actif = t > DERNIER - 0.45;
  const vu = (id: CoucheId) => (actif && !couches.etat[id].visible ? 0 : 1);

  const oGrille = 0.5 + 0.5 * (1 - pl(tv, 0.35, 0.8));
  const oRelief = pl(tv, 0.32, 0.5) * vu("relief");
  // Au pas 1, le relief se montre en grosses cellules (2,4 km) : on voit la grille. Il s’affine ensuite.
  const resolution = actif ? 1 : tv < 1.2 ? 8 : tv < 1.3 ? 4 : tv < 1.4 ? 2 : 1;
  const oEau = pl(tv, 1.5, 1.9) * vu("eau");
  const oEauTrait = pl(tv, 1.3, 1.55) * (1 - pl(tv, 1.5, 1.9)) * vu("eau");
  const cRoutes = pl(tv, 2.32, 2.9), oRoutes = vu("routes");
  const oLieux = pl(tv, 3.4, 3.9) * vu("lieux");
  const oStations = pl(tv, 4.4, 4.9) * vu("stations");

  const ech = echelleGraphique(v.k, F.l * 0.22);
  const rPoint = Math.max(3, 0.0024 * W);
  const uR = (portrait ? 0.005 : 0.0068) * H;
  const fsVal = Math.max(14, (portrait ? 0.038 : 0.0145) * W);
  const boite = { width: F.l, height: F.h, viewBox: `0 0 ${F.l} ${F.h}` };
  const calque = (opacite: number, extra?: CSSProperties): CSSProperties => ({ opacity: opacite, visibility: opacite > 0.003 ? "visible" : "hidden", ...extra });

  // ── calques sans état : construits une fois par taille de feuille
  const fonds = useMemo(() => {
    const grille = { E: graduations(REGION.xmin, REGION.xmax, 10000), N: graduations(REGION.ymin, REGION.ymax, 10000) };
    return {
      grilleE: grille.E,
      grilleN: grille.N,
      eauTrait: (
        <g transform={monde}>
          <path d={T.eau} className="d-essai__eau-trait" fillRule="evenodd" />
        </g>
      ),
      eau: (
        <>
          <g transform={monde}>
            <path d={T.eau} className="d-essai__eau" fillRule="evenodd" />
          </g>
          <g mask="url(#essai-reserve-3)">
            <g transform={monde}>
              <path d={T.rivieres} className="d-essai__riviere" />
            </g>
          </g>
        </>
      ),
      routes: (
        <g mask="url(#essai-reserve-3)">
          <g transform={monde}>
            <path d={T.principales} className="d-essai__route d-essai__route--2" />
            <path d={T.autoroutes} className="d-essai__route d-essai__route--1" />
          </g>
        </g>
      ),
      grille: (
        <g transform={monde} className="d-essai__carroyage">
          {grille.E.map((E) => (
            <line key={"e" + E} x1={E - REGION.xmin} x2={E - REGION.xmin} y1={0} y2={T.regionCadre.h} />
          ))}
          {grille.N.map((N) => (
            <line key={"n" + N} y1={REGION.ymax - N} y2={REGION.ymax - N} x1={0} x2={T.regionCadre.l} />
          ))}
        </g>
      ),
    };
  }, [T, monde]);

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
    return dits.length ? dits.join(" ; ") + "." : "aucune couche à interroger.";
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

  const surCarte = (ev: PointerEvent<HTMLDivElement>) => {
    if (!actif || ev.pointerType === "touch") return;
    if ((ev.target as Element).closest?.("[data-entite]")) return;
    const r = refFeuille.current!.getBoundingClientRect();
    const p = v.inv(ev.clientX - r.left, ev.clientY - r.top);
    if (p.E < REGION.xmin || p.E > REGION.xmax || p.N < REGION.ymin || p.N > REGION.ymax) return;
    setCible({ genre: "point", x: p.E, y: p.N });
  };

  const prop = (c: NonNullable<Cible>, nom: string, visible: boolean) =>
    actif && visible
      ? { tabIndex: 0, role: "img" as const, "aria-label": nom, "data-entite": "", onFocus: () => setCible(c), onPointerEnter: () => setCible(c), className: "d-essai__entite" }
      : { "aria-hidden": true as const };

  // ── réserves : les traits (routes, rivières) s’interrompent sous les écritures, comme sur une carte
  //    imprimée. Elles suivent la présence des couches « lieux » et « stations ».
  const reserves = useMemo(() => {
    const lieux = LIEUX.filter((l) => NOMMES.has(l.nom) && !(portrait && l.rang > 1)).map((l) => {
      const [x, y] = v.pt(l.x, l.y);
      const corps = l.rang <= 2 ? fs * 1.25 : fs;
      const larg = typo(l.nom).length * corps * (l.rang <= 2 ? 0.6 : 0.5) + 6;
      const base = y + fs * (l.rang === 1 ? -0.55 : 0.33);
      const x0 = A_GAUCHE.has(l.nom) ? x - rPoint * 2.4 - larg + 3 : x + rPoint * 2.4 - 3;
      return { x: x0, y: base - corps * 0.82, l: larg, h: corps * 1.12 };
    });
    const valeurs = stations.map((s) => {
      const [x, y] = v.pt(s.x, s.y);
      const e = placeValeur(s.id, x, y, uR, s.niveau, fsVal, fs * 0.2, rPoint * 1.25, s.id === "vieux-quebec" ? PLACE_VQ : undefined);
      const larg = fsVal * 3.45;
      return { x: e.a === "end" ? e.x - larg : e.x - 3, y: e.y - fsVal * 0.82, l: larg + 3, h: fsVal * 1.08 };
    });
    return { lieux, valeurs };
  }, [v, fs, fsVal, rPoint, uR, portrait]);
  // Tout ou rien (au milieu de l’apparition des écritures) : le calque des routes n’est retracé qu’une fois.
  const resLieux = oLieux > 0.5, resStations = oStations > 0.5;
  const masque = useMemo(
    () => (
      <mask id="essai-reserve-3" maskUnits="userSpaceOnUse" x={0} y={0} width={F.l} height={F.h}>
        <rect x={0} y={0} width={F.l} height={F.h} fill="#fff" />
        {resLieux && reserves.lieux.map((r, i) => <rect key={"l" + i} x={r.x} y={r.y} width={r.l} height={r.h} fill="#000" />)}
        {resStations && reserves.valeurs.map((r, i) => <rect key={"s" + i} x={r.x} y={r.y} width={r.l} height={r.h} fill="#000" />)}
      </mask>
    ),
    [F, reserves, resLieux, resStations],
  );

  const libre = actif ? " d-essai__calque--libre" : "";
  const P = !portrait;
  // positions, dans la scène, de ce que les notes désignent
  const sc = (x: number, y: number): [number, number] => [F.x + v.x(x), F.y + v.y(y)];
  const xNote = COLONNE.x * W, lNote = (COLONNE.l ?? 0.25) * W, yNote = 0.44 * H;

  return (
    <section className="d-essai__section" style={{ ["--n" as string]: N3 }} aria-labelledby="essai-titre-3">
      <div className="d-essai__scene">
        <div ref={refFeuille} className="d-essai__feuille-carte" style={{ left: F.x, top: F.y, width: F.l, height: F.h }} onPointerMove={surCarte} role="group" aria-label="Carte de la région de Québec, en cinq couches">
          {/* 1. relief (matriciel) : quatre résolutions, de la plus grossière à la plus fine */}
          <svg {...boite} className={"d-essai__svg d-essai__calque" + libre} style={calque(oRelief)} aria-hidden="true">
            <g transform={monde}>
              {RESOLUTIONS.map((f) => (
                <image key={f} href={images[f]} x={0} y={0} width={T.regionCadre.l} height={T.regionCadre.h} preserveAspectRatio="none" className="d-essai__relief" visibility={f === resolution ? "inherit" : "hidden"} />
              ))}
            </g>
          </svg>
          {/* 2. hydrographie : d’abord le contour, puis la surface */}
          <svg {...boite} className="d-essai__svg d-essai__calque" style={calque(oEauTrait)} aria-hidden="true">
            {fonds.eauTrait}
          </svg>
          <svg {...boite} className={"d-essai__svg d-essai__calque" + libre} style={calque(oEau)} aria-hidden="true">
            {fonds.eau}
          </svg>
          {/* 3. routes : elles se tracent d’ouest en est */}
          <svg {...boite} className={"d-essai__svg d-essai__calque" + libre} style={calque(cRoutes > 0 ? oRoutes : 0, cRoutes < 1 ? { clipPath: `inset(0 ${((1 - cRoutes) * 100).toFixed(2)}% 0 0)` } : undefined)} aria-hidden="true">
            <defs>{masque}</defs>
            {fonds.routes}
          </svg>
          {/* le quadrillage commun */}
          <svg {...boite} className="d-essai__svg d-essai__calque" style={calque(oGrille)} aria-hidden="true">
            {fonds.grille}
          </svg>
          {/* 4. lieux habités */}
          <svg {...boite} className={"d-essai__svg d-essai__calque" + libre} style={calque(oLieux)}>
            <defs>
              <clipPath id="essai-eau-3">
                <path d={T.eau} transform={monde} clipRule="evenodd" />
              </clipPath>
            </defs>
            {LIEUX.map((l) => {
              const [x, y] = v.pt(l.x, l.y);
              const nomme = NOMMES.has(l.nom) && !(portrait && l.rang > 1);
              const g = A_GAUCHE.has(l.nom);
              return (
                <g key={l.nom} {...prop({ genre: "lieu", lieu: l }, `${typo(l.nom)}, ${GENRE_LIEU[l.genre]}`, oLieux > 0.5)}>
                  <circle cx={x} cy={y} r={rPoint * 3.2} className="d-essai__zone" />
                  <circle cx={x} cy={y} r={l.rang <= 2 ? rPoint * 1.5 : rPoint} className={"d-essai__lieu" + (cible?.genre === "lieu" && cible.lieu === l ? " d-essai__lieu--vu" : "")} />
                  {nomme && (
                    <Bi clip="essai-eau-3">
                      <text x={x + (g ? -1 : 1) * rPoint * 2.4} y={y + fs * (l.rang === 1 ? -0.55 : 0.33)} textAnchor={g ? "end" : "start"} fontSize={l.rang <= 2 ? fs * 1.25 : fs} className={"d-essai__etq" + (l.rang <= 2 ? " d-essai__etq--fort" : " d-essai__etq--it")}>
                        {typo(l.nom)}
                      </text>
                    </Bi>
                  )}
                </g>
              );
            })}
          </svg>
          {/* 5. stations */}
          <svg {...boite} className={"d-essai__svg d-essai__calque" + libre} style={calque(oStations)}>
            {stations.map((s) => {
              const [x, y] = v.pt(s.x, s.y);
              return (
                <g key={s.id} {...prop({ genre: "station", station: s }, `Station ${typo(s.nom)}, ${nb(s.niveau, 2)} mètres`, oStations > 0.5)}>
                  <rect x={x - rPoint * 3.4} y={y - 6 * uR - 4} width={rPoint * 6.8} height={6 * uR + rPoint * 3} className="d-essai__zone" />
                  <Bi clip="essai-eau-3">
                    <StationValeur id={s.id} niveau={s.niveau} x={x} y={y} uR={uR} r={rPoint * 1.25} taille={fsVal} tailleNom={fs} vu={cible?.genre === "station" && cible.station === s} place={s.id === "vieux-quebec" ? PLACE_VQ : undefined} />
                  </Bi>
                </g>
              );
            })}
          </svg>
          {/* la sonde, et ce que les notes désignent */}
          <svg {...boite} className="d-essai__svg d-essai__calque" aria-hidden="true">
            {P && presence(tv, 1) > 0 && <rect x={v.x(CELLULE.x)} y={v.y(CELLULE.y)} width={CELLULE.cote * v.k} height={CELLULE.cote * v.k} className="d-essai__cellule" opacity={presence(tv, 1) * oRelief} />}
            {P && presence(tv, 2) > 0 && (
              <g opacity={presence(tv, 2) * pl(tv, 1.7, 1.95)}>
                {SOMMETS.map(([x, y], i) => (
                  <rect key={i} x={v.x(x) - 2.5} y={v.y(y) - 2.5} width={5} height={5} className="d-essai__sommet" />
                ))}
              </g>
            )}
            {lg && cible?.genre === "point" && (
              <g className="d-essai__sonde" transform={`translate(${v.x(cible.x).toFixed(1)} ${v.y(cible.y).toFixed(1)})`}>
                <circle r={rPoint * 2.2} />
                <path d={`M0 ${-rPoint * 4} V${-rPoint * 2.2} M0 ${rPoint * 2.2} V${rPoint * 4} M${-rPoint * 4} 0 H${-rPoint * 2.2} M${rPoint * 2.2} 0 H${rPoint * 4}`} />
              </g>
            )}
          </svg>
        </div>

        {/* la marge de la feuille : son cadre, ses coordonnées, son système, son échelle */}
        <svg className="d-essai__svg d-essai__calque" width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
          <rect x={F.x} y={F.y} width={F.l} height={F.h} className="d-essai__cadre" />
          {fonds.grilleE.filter((_, i) => i % 2 === (portrait ? 1 : 0)).map((E) => (
            <text key={E} x={F.x + v.x(E)} y={F.y + F.h + fs * 1.25} textAnchor="middle" fontSize={Math.max(13, fs * 0.9)} className="d-essai__etq d-essai__chiffres-marge">
              {metres(E)} E
            </text>
          ))}
          {!portrait &&
            fonds.grilleN.filter((_, i) => i % 2 === 0).map((N) => (
              <text key={N} transform={`translate(${(F.x + F.l + fs * 1.15).toFixed(1)} ${(F.y + v.y(N)).toFixed(1)}) rotate(-90)`} textAnchor="middle" fontSize={Math.max(13, fs * 0.9)} className="d-essai__etq d-essai__chiffres-marge">
                {metres(N)} N
              </text>
            ))}
          <text x={F.x} y={F.y - fs * 0.7} fontSize={Math.max(13, fs * 0.9)} className="d-essai__etq d-essai__etq--it">
            {portrait ? SCR.UTM19_NAD83.court : `${SCR.UTM19_NAD83.nom} — quadrillage de 10 km`}
          </text>
          <Echelle x={F.x + F.l} y={F.y - fs * 0.55} px={ech.px} texte={ech.texte} taille={Math.max(13, fs * 0.9)} />
        </svg>

        {/* ───────── les notes : chaque couche est nommée là où elle se pose */}
        {P && (
          <>
            <Note W={W} H={H} x={xNote} y={yNote} l={lNote} vers={sc(300000, 5200000)} terme={SCR.UTM19_NAD83.nom} op={1 - pl(tv, 0.2, 0.46)}>
              Un quadrillage de 10 km : tout ce qui viendra se poser ici sera exprimé dans ce même système.
            </Note>
            <Note W={W} H={H} x={xNote} y={yNote} l={lNote} vers={sc(CELLULE.x + CELLULE.cote * 0.1, CELLULE.y - CELLULE.cote / 2)} terme={`${COUCHE.relief.nom} — mode ${COUCHE.relief.modele}`} op={presence(tv, 1)}>
              {`${DEF_MATRICIEL} Celle-ci, grossie à ${nb(CELLULE.cote / 1000, 1)} km de côté pour être vue, porte ${nb(Math.round(CELLULE.altitude))} m. La grille d’origine compte ${relief.nx} × ${relief.ny} cellules de ${relief.pas} m.`}
            </Note>
            <Note W={W} H={H} x={xNote} y={yNote} l={lNote} vers={sc(SOMMET[0], SOMMET[1])} terme={`${COUCHE.eau.nom} — mode ${COUCHE.eau.modele}`} op={presence(tv, 2)}>
              {`${DEF_VECTORIEL} ${COUCHE.eau.description} Voici quelques sommets de la rive.`}
            </Note>
            <Note W={W} H={H} x={xNote} y={yNote} l={lNote} vers={sc(SUR_A40[0], SUR_A40[1])} terme={`${COUCHE.routes.nom} — des ${COUCHE.routes.geometrie}`} op={presence(tv, 3)}>
              {COUCHE.routes.description}
            </Note>
            <Note W={W} H={H} x={xNote} y={yNote} l={lNote} vers={sc(LIEU_NOTE.x, LIEU_NOTE.y)} terme={`${COUCHE.lieux.nom} — des ${COUCHE.lieux.geometrie}`} op={presence(tv, 4)}>
              {COUCHE.lieux.description}
            </Note>
            <Note W={W} H={H} x={xNote} y={yNote} l={lNote} vers={sc(STATION_NOTE.x, STATION_NOTE.y)} terme={`${COUCHE.stations.nom} — des ${COUCHE.stations.geometrie}`} op={presence(tv, 5)}>
              {COUCHE.stations.description}
            </Note>
          </>
        )}

        <Recit
          pas={PAS}
          t={t}
          W={W}
          H={H}
          portrait={portrait}
          reduit={reduit}
          numero="III"
          titre={EXPERIENCES[3].titre}
          idTitre="essai-titre-3"
          surFocusFin={() => { if (!actif) aller(DERNIER, false); }}
          finOu={{ x: COLONNE.x, y: 0.105, l: 0.26 }}
          fin={
            <div className="d-essai__avous">
              <p className="d-essai__dit">Cinq couches, une seule carte. À vous.</p>
              <p className="d-essai__phrase">
                Cette carte superpose{" "}
                {COUCHES.map((c, i) => (
                  <span key={c.id}>
                    {i === COUCHES.length - 1 ? " et " : i > 0 ? ", " : ""}
                    {/* l’article élidé ne se sépare pas de son mot */}
                    <span style={ARTICLE[c.id].trimEnd().endsWith("’") ? { whiteSpace: "nowrap" } : undefined}>
                      {ARTICLE[c.id]}
                      <button type="button" className="d-essai__mot" aria-pressed={couches.etat[c.id].visible} onClick={() => couches.basculer(c.id)} title={`${c.nom} : ${c.modele}, ${c.geometrie}`}>
                        {NOM[c.id]}
                      </button>
                    </span>
                  </span>
                ))}
                .
              </p>
              <p className="d-essai__expl d-essai__plus">Activez un mot pour retirer sa couche, puis la remettre{" "}: les autres ne bougent pas. Survolez la feuille, ou parcourez les lieux et les stations au clavier.</p>
              <p className="d-essai__lecture" aria-live="polite">
                {lg ? (
                  <>
                    <b>{lg.titre}</b> — {lg.attributs}
                    <br />
                    <span>Ici{" "}: {lg.sonde}</span>
                  </>
                ) : (
                  <span>{typo(NOTIONS_COUCHES.superposition)}</span>
                )}
              </p>
            </div>
          }
        />
      </div>
    </section>
  );
});
