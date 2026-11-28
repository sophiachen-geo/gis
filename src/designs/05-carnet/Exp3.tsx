/**
 * III. Une carte, des couches.
 * Page de droite : une feuille de base à croix de calage (des intersections connues du
 * quadrillage UTM) et cinq calques fixés au ruban. Page de gauche : l’inventaire des calques.
 *
 * Chaque calque a deux états. « Croquis » : le tracé de terrain, à main levée. « Numérisé » :
 * le même tracé relevé sommet par sommet et rattaché aux croix — une couche. Le crayon devient
 * frappe, la ligne d’inventaire passe sur papier blanc : l’observation est devenue une donnée.
 */
import { useMemo, useState } from "react";
import { COUCHES, COUCHE, EXPERIENCES, NOTIONS_COUCHES, NOTIONS_SCR, distanceLisible, lectures, ligneStation, nb, type CoucheId, type LectureId } from "../../core/content";
import { REGION, region, relief, stations, stationVQ, vue, chemin, cellule } from "../../core/geo";
import { SCR } from "../../core/geodesy";
import { useCouches } from "../../core/hooks";
import { Double, Ecrit, Frappe, Tampon, case_, gx, gy } from "./commun";
import { cadreMain, carre, cercle, croixDroite, croquis, fleche, hachures, mainLevee, net, trait, triangle, triangleNet, versPage, type P } from "./crayon";
import { nomCourt } from "./Exp1";

// ───────────────────────────────────────────── géométrie de la page de droite
const CARTE = { x: gx(0), y: gy(3), l: 460, h: 460 / 1.5 };
const FEUILLE = { x: 12, y: 80, l: 476, h: 332 };
const VR = vue(REGION, CARTE.l, CARTE.h, "contain");
const pg = (E: number, N: number): P => [CARTE.x + VR.x(E), CARTE.y + VR.y(N)];
/** Les croix de calage : quatre intersections du quadrillage UTM 19N (NAD83), de coordonnées connues. */
const CROIX_UTM = { E: [300000, 364000], N: [5210000, 5170000] };
const COINS: P[] = CROIX_UTM.N.flatMap((N) => CROIX_UTM.E.map((E) => pg(E, N)));
const reperes = (graine: number) => COINS.map((c, i) => croixDroite(c, 6, graine + i * 3) + cercle(c, 3, graine + 50 + i, 1.04)).join("");
const reperesNets = COINS.map((c) => `M${c[0] - 6} ${c[1]}h12M${c[0]} ${c[1] - 6}v12`).join("");

const NOM_RUBAN: Record<CoucheId, string> = { relief: "relief", eau: "hydrographie", routes: "routes", lieux: "lieux habités", stations: "stations" };
const X_RUBAN: Record<CoucheId, number> = { relief: 52, eau: 143, routes: 240, lieux: 334, stations: 432 };
const ANGLE_RUBAN: Record<CoucheId, number> = { relief: -2.2, eau: 1.4, routes: -1, lieux: 2, stations: -1.6 };
const ETIQ: Record<string, [number, number, "start" | "middle" | "end"]> = {
  neuville: [0, -10, "middle"],
  "saint-nicolas": [3, 20, "middle"],
  "vieux-quebec": [-9, -7, "end"],
  lauzon: [10, 14, "start"],
  "saint-francois": [-10, 3, "end"],
};

interface Boite { x: number; y: number; l: number; h: number }
const croise = (a: Boite, b: Boite) => a.x < b.x + b.l && a.x + a.l > b.x && a.y < b.y + b.h && a.y + a.h > b.y;

function construire() {
  // 1 — relief : une courbe de niveau sur deux (équidistance 100 m)
  const courbes = relief.courbes.filter((c) => c.h % 100 === 0);
  let reliefD = "";
  const cotes: { h: number; p: P }[] = [];
  courbes.forEach((c, ci) => {
    let plusLongue: P[] = [];
    c.lignes.forEach((l, li) => {
      const pts = versPage(l, VR, CARTE.x, CARTE.y, 1.5);
      if (pts.length < 3) return;
      if (pts.length > plusLongue.length) plusLongue = pts;
      reliefD += mainLevee(pts, { graine: 1000 + ci * 97 + li, amp: 0.45, pas: 12 });
    });
    if ((c.h === 200 || c.h === 400) && plusLongue.length > 6) cotes.push({ h: c.h, p: plusLongue[Math.floor(plusLongue.length * 0.4)] });
  });

  // 2 — hydrographie : rives au crayon bleu, eau hachurée, rivières
  const anneaux = region.eau.flatMap((e) => e.anneaux);
  const lignesRivieres = region.rivieres.filter((r) => r.nom).flatMap((r) => r.lignes);
  const rives = croquis(anneaux, VR, { graine: 2000, ox: CARTE.x, oy: CARTE.y, tol: 0.55, amp: 0.3, pas: 9, ferme: true });
  const eauClip = region.eau.map((e) => chemin(e.anneaux, VR, true)).join("");
  const eau = hachures(CARTE.x, CARTE.y, CARTE.l, CARTE.h, { angle: 60, espacement: 5.2, graine: 2100, amp: 0.4 });
  const rivieres = croquis(lignesRivieres, VR, { graine: 2200, ox: CARTE.x, oy: CARTE.y, tol: 0.9, amp: 0.4 });

  // 3 — routes : crayon rouge, autoroutes appuyées
  const lignesAuto = region.routes.filter((r) => r.classe === "autoroute").flatMap((r) => r.lignes);
  const lignesPrinc = region.routes.filter((r) => r.classe === "principale").flatMap((r) => r.lignes);
  const autoroutes = croquis(lignesAuto, VR, { graine: 3000, ox: CARTE.x, oy: CARTE.y, tol: 1, amp: 0.35, pas: 12 });
  const principales = croquis(lignesPrinc, VR, { graine: 3100, ox: CARTE.x, oy: CARTE.y, tol: 1.1, amp: 0.35, pas: 12 });
  const numeros = ["20", "40", "73"].map((ref) => {
    const r = region.routes.find((x) => x.ref === ref)!;
    const l = r.lignes.reduce((a, b) => (b.length > a.length ? b : a));
    const i = Math.floor(l.length / 4) * 2;
    return { ref, p: pg(l[i], l[i + 1]) };
  });

  // 5 — stations (placées avant les lieux : leurs étiquettes ont la priorité)
  const occupe: Boite[] = [];
  const st = stations.map((s, i) => {
    const p = pg(s.x, s.y);
    const [dx, dy, ancre] = ETIQ[s.id];
    const l = 30;
    occupe.push({ x: p[0] - 7, y: p[1] - 7, l: 14, h: 14 }, { x: p[0] + dx - (ancre === "middle" ? l / 2 : ancre === "end" ? l : 0), y: p[1] + dy - 13, l, h: 16 });
    return { s, p, d: triangle(p, 5.5, 5000 + i * 7), dx, dy, ancre };
  });

  // 4 — lieux habités : un point, et le nom s’il trouve sa place (les points d’abord, pour qu’aucun nom ne les couvre)
  const choisis = region.lieux.filter((l) => l.rang <= 3).map((l) => ({ l, p: pg(l.x, l.y), r: l.rang === 1 ? 4 : l.rang === 2 ? 3.2 : 2.3 }));
  for (const { p, r } of choisis) occupe.push({ x: p[0] - r - 1, y: p[1] - r - 1, l: 2 * r + 2, h: 2 * r + 2 });
  const lieux = choisis.map(({ l, p, r }, i) => {
    const corps = l.rang === 1 ? 16 : l.rang === 2 ? 14.5 : 12;
    const larg = l.nom.length * corps * 0.47, haut = corps * 1.05;
    const essais: [number, number][] = [
      [r + 3, corps * 0.35], [-(r + 3) - larg, corps * 0.35], [-larg / 2, -(r + 4)], [-larg / 2, r + corps],
      [r + 2, -(r + 3)], [-(r + 2) - larg, -(r + 3)], [r + 2, r + corps], [-(r + 2) - larg, r + corps],
      [-larg / 2, -(r + 18)], [-larg / 2, r + corps + 14], [-(r + 16) - larg, -(r + 12)], [r + 16, -(r + 12)],
    ];
    let etiquette: { x: number; y: number } | null = null;
    for (const [ex, ey] of essais) {
      const b: Boite = { x: p[0] + ex, y: p[1] + ey - haut * 0.8, l: larg, h: haut };
      if (b.x < CARTE.x + 2 || b.x + b.l > CARTE.x + CARTE.l - 2 || b.y < CARTE.y + 2 || b.y + b.h > CARTE.y + CARTE.h - 2) continue;
      if (occupe.some((o) => croise(o, b))) continue;
      occupe.push(b);
      etiquette = { x: p[0] + ex, y: p[1] + ey };
      break;
    }
    return { l, p, r, corps, etiquette, d: cercle(p, r, 4000 + i * 11, 1.08) + (l.rang === 1 ? cercle(p, r + 2.4, 4500, 1.05) : "") };
  });

  // — les mêmes tracés, numérisés : segments droits, un sommet marqué à chaque changement de direction
  const o = { ox: CARTE.x, oy: CARTE.y };
  const nets = {
    rives: net(anneaux, VR, { ...o, tol: 0.55, ferme: true }),
    rivieres: net(lignesRivieres, VR, { ...o, tol: 0.9 }),
    autoroutes: net(lignesAuto, VR, { ...o, tol: 1 }),
    principales: net(lignesPrinc, VR, { ...o, tol: 1.1 }),
  };
  const sommets: Record<Exclude<CoucheId, "relief">, number> = {
    eau: nets.rives.n + nets.rivieres.n,
    routes: nets.autoroutes.n + nets.principales.n,
    lieux: lieux.length,
    stations: st.length,
  };

  // — détail matriciel : 6 × 4 cellules autour de la station
  const c0 = cellule(stationVQ.x, stationVQ.y)!;
  const bloc = { i: c0.i - 3, j: c0.j - 2, nx: 6, ny: 4 };
  const valeurs: number[][] = [];
  for (let j = 0; j < bloc.ny; j++) valeurs.push(Array.from({ length: bloc.nx }, (_, i) => relief.altitudes[(bloc.j + j) * relief.nx + bloc.i + i]));
  const a = pg(REGION.xmin + bloc.i * relief.pas, REGION.ymax - bloc.j * relief.pas);
  const b = pg(REGION.xmin + (bloc.i + bloc.nx) * relief.pas, REGION.ymax - (bloc.j + bloc.ny) * relief.pas);

  return { reliefD, cotes, rives, eauClip, eau, rivieres, autoroutes, principales, numeros, st, lieux, nets, sommets, valeurs, emprise: { x: a[0], y: a[1], l: b[0] - a[0], h: b[1] - a[1] } };
}

/**
 * Le relief numérisé : la grille elle-même, une cellule de 300 m par pixel, d’autant plus
 * foncée que l’altitude est élevée. Rendue une fois dans un canevas, posée telle quelle sur le calque.
 */
function imageRelief(): string {
  const c = document.createElement("canvas");
  c.width = relief.nx;
  c.height = relief.ny;
  const ctx = c.getContext("2d");
  if (!ctx) return "";
  const im = ctx.createImageData(relief.nx, relief.ny);
  for (let k = 0; k < relief.altitudes.length; k++) {
    const h = relief.altitudes[k];
    // cinq teintes de mine de plomb : des classes d’altitude lisibles plutôt qu’un dégradé
    const classe = h < 8 ? 0 : h < 100 ? 1 : h < 200 ? 2 : h < 350 ? 3 : h < 500 ? 4 : 5;
    im.data[4 * k] = 47;
    im.data[4 * k + 1] = 47;
    im.data[4 * k + 2] = 51;
    im.data[4 * k + 3] = [0, 26, 58, 96, 138, 180][classe];
  }
  ctx.putImageData(im, 0, 0);
  return c.toDataURL();
}

// détail matriciel (bas de page, à gauche)
const DET = { x: gx(0), y: gy(35.6), c: 27 };
// loupe sur le repère de calage (bas de page, à droite)
const LOUPE = { x: gx(31.5), y: gy(40.5), r: 56, k: 0.2 };

const Tr = ({ d, c = "graphite", e = 1.3, tirets = false, o }: { d: string; c?: "graphite" | "bleu" | "rouge"; e?: number; tirets?: boolean; o?: number }) => (
  <path d={d} className={`d-carnet__trait d-carnet__trait--${c}${tirets ? " d-carnet__trait--tirets" : ""}`} strokeWidth={e} opacity={o} />
);
/** Tracé numérisé : à la règle, d’épaisseur constante, avec ses sommets. */
const Net = ({ d, sommets, c, e = 0.9 }: { d: string; sommets?: string; c: "graphite" | "bleu" | "rouge"; e?: number }) => (
  <>
    <path d={d} className={`d-carnet__net d-carnet__trait--${c}`} strokeWidth={e} />
    {sommets && <path d={sommets} className={`d-carnet__sommets d-carnet__sommets--${c}`} />}
  </>
);

type Calage = Extract<LectureId, "A" | "B" | "C">;
const CALAGES: { id: Calage; nom: string; epsg: number }[] = [
  { id: "A", nom: "NAD83 — calé", epsg: SCR.UTM19_NAD83.epsg },
  { id: "B", nom: "NAD27", epsg: SCR.UTM19_NAD27.epsg },
  { id: "C", nom: "MTM 7", epsg: SCR.MTM7_NAD83.epsg },
];
const TOUS_CROQUIS: Record<CoucheId, boolean> = { relief: false, eau: false, routes: false, lieux: false, stations: false };

export function Exp3() {
  const couches = useCouches();
  const [selection, setSelection] = useState<CoucheId>("stations");
  const [survol, setSurvol] = useState<CoucheId | null>(null);
  const [calage, setCalage] = useState<Calage>("A");
  const [station, setStation] = useState<string | null>(null);
  /** Calque par calque : encore un croquis, ou déjà numérisé. */
  const [numerise, setNumerise] = useState<Record<CoucheId, boolean>>(TOUS_CROQUIS);
  const g = useMemo(construire, []);
  const L = useMemo(() => lectures(), []);
  const reliefNumerise = numerise.relief;
  const grille = useMemo(() => (reliefNumerise ? imageRelief() : ""), [reliefNumerise]);

  const dec = L[calage]; // décalage du calque des stations s’il est dessiné dans un autre système
  const dxU = dec.dE * VR.k, dyU = -dec.dN * VR.k;
  const sel = COUCHE[selection];
  const selNum = numerise[selection];
  const stSel = stations.find((s) => s.id === station) ?? null;
  const visible = (id: CoucheId) => couches.etat[id].visible;
  const nPoses = COUCHES.filter((c) => visible(c.id)).length;
  const nNum = COUCHES.filter((c) => numerise[c.id]).length;
  const basculerEtat = (id: CoucheId) => { setNumerise((e) => ({ ...e, [id]: !e[id] })); setSelection(id); };
  /** Une couche numérisée hérite du système dans lequel son calque a été dessiné. */
  const epsg = (id: CoucheId) => (id === "stations" ? CALAGES.find((c) => c.id === calage)!.epsg : SCR.UTM19_NAD83.epsg);

  const remarque =
    calage === "B" ? `${NOTIONS_COUCHES.superposition} ${NOTIONS_SCR.echelle}`
    : calage === "C" ? NOTIONS_COUCHES.superposition
    : !selNum ? "Un croquis n’est pas encore une donnée. Numériser, c’est relever chaque sommet du tracé et le rattacher aux croix de calage, dont les coordonnées sont connues."
    : sel.modele === "matriciel" ? NOTIONS_COUCHES.matriciel
    : NOTIONS_COUCHES.vectoriel;
  const notion = calage !== "A" ? "Superposition : un même système" : selNum ? `Mode ${sel.modele} — ${sel.geometrie}` : "Croquis — à numériser";
  /** Ce que la numérisation a produit, en clair. */
  const bilan = (id: CoucheId) =>
    id === "relief"
      ? `cellules · ${relief.nx} × ${relief.ny} = ${relief.nx * relief.ny} · pas ${relief.pas} m · EPSG:${epsg(id)}`
      : `${COUCHE[id].geometrie} · ${COUCHE[id].nb} entités · ${g.sommets[id]} sommets · EPSG:${epsg(id)}`;

  const contenu = (id: CoucheId) => {
    const num = numerise[id];
    switch (id) {
      case "relief":
        return num ? (
          <g className="d-carnet__numerise">
            <image href={grille} x={CARTE.x} y={CARTE.y} width={CARTE.l} height={CARTE.h} preserveAspectRatio="none" className="d-carnet__grille" />
            <path d={reperesNets} className="d-carnet__net d-carnet__trait--graphite" strokeWidth={0.9} />
          </g>
        ) : (
          <>
            <Tr d={g.reliefD} e={0.9} o={0.72} />
            {g.cotes.map((c) => (
              <text key={c.h} x={c.p[0]} y={c.p[1] + 4} textAnchor="middle" className="d-carnet__lettre d-carnet__lettre--halo" style={{ fontSize: 11.2 }}>{c.h}</text>
            ))}
            <Tr d={reperes(1900)} e={0.8} />
          </>
        );
      case "eau":
        return num ? (
          <g className="d-carnet__numerise">
            <path d={g.eauClip} transform={`translate(${CARTE.x} ${CARTE.y})`} fillRule="evenodd" className="d-carnet__aplat d-carnet__aplat--bleu" />
            <Net d={g.nets.rivieres.d} sommets={g.nets.rivieres.sommets} c="bleu" e={0.8} />
            <Net d={g.nets.rives.d} sommets={g.nets.rives.sommets} c="bleu" />
            <path d={reperesNets} className="d-carnet__net d-carnet__trait--bleu" strokeWidth={0.9} />
          </g>
        ) : (
          <>
            <g clipPath="url(#carnet3-eau)"><path d={g.eau} className="d-carnet__hach d-carnet__hach--bleu" /></g>
            <Tr d={g.rivieres} c="bleu" e={0.9} />
            <Tr d={g.rives} c="bleu" e={1.1} />
            <text transform={`translate(${pg(346500, 5193300).join(" ")}) rotate(-27)`} className="d-carnet__lettre d-carnet__lettre--bleu d-carnet__lettre--halo" style={{ fontSize: 12.5 }}>fleuve Saint-Laurent</text>
            <Tr d={reperes(2900)} c="bleu" e={0.8} />
          </>
        );
      case "routes":
        return num ? (
          <g className="d-carnet__numerise">
            <Net d={g.nets.principales.d} sommets={g.nets.principales.sommets} c="rouge" e={0.7} />
            <Net d={g.nets.autoroutes.d} sommets={g.nets.autoroutes.sommets} c="rouge" e={1.4} />
            {g.numeros.map((n) => (
              <text key={n.ref} x={n.p[0]} y={n.p[1] + 4} textAnchor="middle" className="d-carnet__lettre d-carnet__lettre--frappe d-carnet__lettre--halo">{n.ref}</text>
            ))}
            <path d={reperesNets} className="d-carnet__net d-carnet__trait--rouge" strokeWidth={0.9} />
          </g>
        ) : (
          <>
            <Tr d={g.principales} c="rouge" e={0.8} o={0.8} />
            <Tr d={g.autoroutes} c="rouge" e={1.7} />
            {g.numeros.map((n) => (
              <text key={n.ref} x={n.p[0]} y={n.p[1] + 4} textAnchor="middle" className="d-carnet__lettre d-carnet__lettre--rouge d-carnet__lettre--halo" style={{ fontSize: 11.5 }}>{n.ref}</text>
            ))}
            <Tr d={reperes(3900)} c="rouge" e={0.8} />
          </>
        );
      case "lieux":
        return num ? (
          <g className="d-carnet__numerise">
            {/* une entité ponctuelle : un seul sommet. Les noms sont dans la table, pas sur le tracé. */}
            <path d={g.lieux.map(({ p, l }) => carre(p, l.rang <= 2 ? 5.5 : 4)).join("")} className="d-carnet__sommets d-carnet__sommets--graphite" />
            {g.lieux.filter(({ l, etiquette }) => l.rang <= 2 && etiquette).map(({ l, etiquette }) => (
              <text key={l.nom} x={etiquette!.x} y={etiquette!.y} className="d-carnet__lettre d-carnet__lettre--frappe d-carnet__lettre--fort d-carnet__lettre--halo">{l.nom}</text>
            ))}
            <path d={reperesNets} className="d-carnet__net d-carnet__trait--graphite" strokeWidth={0.9} />
          </g>
        ) : (
          <>
            {g.lieux.map(({ l, d, etiquette, corps }) => (
              <g key={l.nom}>
                <Tr d={d} e={1.1} />
                {etiquette && (
                  <text x={etiquette.x} y={etiquette.y} className="d-carnet__lettre d-carnet__lettre--halo" style={{ fontSize: corps, fontWeight: l.rang <= 2 ? 700 : 400 }}>{l.nom}</text>
                )}
              </g>
            ))}
            <Tr d={reperes(4900)} e={0.8} />
          </>
        );
      case "stations":
        return (
          <g className={num ? "d-carnet__numerise" : undefined}>
            {g.st.map(({ s, p, d, dx, dy, ancre }) => (
              <g key={s.id}>
                {num ? <path d={triangleNet(p, 5.5)} className="d-carnet__net d-carnet__net--plein d-carnet__trait--graphite" strokeWidth={1.2} /> : <Tr d={d} e={s.id === stationVQ.id ? 2.2 : 1.7} />}
                {num ? (
                  <text x={p[0] + dx} y={p[1] + dy} textAnchor={ancre} className="d-carnet__lettre d-carnet__lettre--frappe d-carnet__lettre--fort d-carnet__lettre--halo">{s.niveau.toFixed(2)}</text>
                ) : (
                  <text x={p[0] + dx} y={p[1] + dy} textAnchor={ancre} className="d-carnet__lettre d-carnet__lettre--fort d-carnet__lettre--halo" style={{ fontSize: s.id === stationVQ.id ? 16 : 13.5 }}>{nb(s.niveau, 2)}</text>
                )}
                {station === s.id && <Tr d={cercle(p, 11, 5500)} c="rouge" e={1.6} />}
              </g>
            ))}
            {num ? (
              <path d={reperesNets} className={"d-carnet__net d-carnet__trait--" + (calage === "A" ? "graphite" : "rouge")} strokeWidth={calage === "A" ? 0.9 : 1.4} />
            ) : (
              <Tr d={reperes(5900)} c={calage === "A" ? "graphite" : "rouge"} e={calage === "A" ? 0.8 : 1.3} />
            )}
          </g>
        );
    }
  };

  const gauche = (
    <div className="d-carnet__corps">
      <h2 className="d-carnet__titre" style={case_(1, 1, 6)}>
        <Ecrit>III. {EXPERIENCES[3].titre}</Ecrit>
      </h2>

      <div className="d-carnet__table" role="table" aria-label="Inventaire des calques, du dessus vers le dessous" style={{ gridRow: "2 / span 6", gridColumn: "1 / -1" }}>
        <div role="row" className="d-carnet__rang d-carnet__rang--tete">
          <span role="columnheader" className="d-carnet__marge"><Ecrit>posé</Ecrit></span>
          <span role="columnheader" style={{ gridColumn: "span 2" }}><Ecrit>Calque</Ecrit></span>
          <span role="columnheader"><Ecrit>Géométrie</Ecrit></span>
          <span role="columnheader"><Ecrit>Mode</Ecrit></span>
          <span role="columnheader"><Ecrit>Nombre</Ecrit></span>
          <span role="columnheader"><Ecrit>État</Ecrit></span>
        </div>
        {[...COUCHES].reverse().map((c) => {
          const n = COUCHES.indexOf(c) + 1;
          const v = visible(c.id);
          const num = numerise[c.id];
          const nom = `${n}. ${c.id === "stations" ? "Stations" : c.nom}`;
          return (
            <div role="row" key={c.id} className={"d-carnet__rang" + (num ? " d-carnet__rang--saisi" : "") + (selection === c.id ? " d-carnet__rang--choisi" : "") + (v ? "" : " d-carnet__rang--leve")} onMouseEnter={() => setSurvol(c.id)} onMouseLeave={() => setSurvol(null)}>
              <span role="cell" className="d-carnet__marge">
                <button className="d-carnet__coche" aria-pressed={v} aria-label={`Calque ${n}, ${c.nom} : ${v ? "posé — le soulever" : "soulevé — le poser"}`} onClick={() => couches.basculer(c.id)}>
                  {v ? "✓" : "–"}
                </button>
              </span>
              <span role="rowheader" style={{ gridColumn: "span 2" }}>
                <button className="d-carnet__nomcalque" aria-current={selection === c.id ? "true" : undefined} onClick={() => setSelection(c.id)} onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) setSurvol(c.id); }} onBlur={() => setSurvol(null)}>
                  {nom}
                </button>
              </span>
              {num ? (
                <>
                  <span role="cell"><Frappe>{c.geometrie}</Frappe></span>
                  <span role="cell"><Frappe>{c.modele}</Frappe></span>
                  <span role="cell"><Frappe>{c.nb}</Frappe></span>
                </>
              ) : (
                <>
                  <span role="cell"><Ecrit>{c.geometrie}</Ecrit></span>
                  <span role="cell"><Ecrit>{c.modele}</Ecrit></span>
                  <span role="cell"><Ecrit>{nb(c.nb)}</Ecrit></span>
                </>
              )}
              <span role="cell">
                <button className="d-carnet__etat" aria-pressed={num} aria-label={`Calque ${n}, ${c.nom} : ${num ? "numérisé — revenir au croquis" : "croquis — le numériser"}`} onClick={() => basculerEtat(c.id)}>
                  {num ? "numérisé" : "croquis"}
                </button>
              </span>
            </div>
          );
        })}
      </div>

      <p className="d-carnet__note" style={case_(8, 1, 6, 2)} aria-live="polite">
        <Ecrit key={sel.id} bloc>
          <b>{sel.nom}.</b> {sel.description}
        </Ecrit>
      </p>
      {selNum ? (
        <section className="d-carnet__saisie d-carnet__saisie--deux" style={case_(10, 1, 6, 2)} aria-live="polite" aria-label={`Couche numérisée : ${sel.nom}`}>
          <p><b><Frappe key={sel.id + calage}>{bilan(sel.id)}</Frappe></b></p>
          <p className="d-carnet__saisie-note"><Frappe key={sel.id}>champs : {sel.champs.map((c) => c.nom).join(", ")}</Frappe></p>
        </section>
      ) : (
        <p className="d-carnet__note d-carnet__invite" style={case_(10, 1, 6, 2)} aria-live="polite">
          <Ecrit key={sel.id} bloc>Tracé à main levée : ni sommets relevés, ni table d’attributs. Cochez sa case « croquis » pour le numériser.</Ecrit>
        </p>
      )}

      <div className="d-carnet__notion" style={case_(12, 1, 6)}>
        <Tampon key={notion}>{notion}</Tampon>
      </div>
      <p className="d-carnet__remarque" style={case_(13, 1, 6, 5)} aria-live="polite">
        <Ecrit key={remarque} couleur="rouge" bloc>Rem. : {remarque}</Ecrit>
      </p>

      <div className="d-carnet__table" role="table" aria-label="Attributs de la station touchée" style={{ gridRow: "18 / span 2", gridColumn: "1 / -1" }}>
        <div role="row" className={"d-carnet__rang d-carnet__rang--tete" + (numerise.stations ? " d-carnet__rang--saisi" : "")}>
          <span role="columnheader" className="d-carnet__marge" />
          <span role="columnheader" style={{ gridColumn: "span 2" }}>{numerise.stations ? <Frappe>station</Frappe> : <Ecrit>station</Ecrit>}</span>
          <span role="columnheader">{numerise.stations ? <Frappe>niveau_m</Frappe> : <Ecrit>niveau_m</Ecrit>}</span>
          <span role="columnheader" style={{ gridColumn: "span 2" }}>{numerise.stations ? <Frappe>date_heure</Frappe> : <Ecrit>date_heure</Ecrit>}</span>
          <span role="columnheader">{numerise.stations ? <Frappe>rive</Frappe> : <Ecrit>rive</Ecrit>}</span>
        </div>
        {stSel && numerise.stations ? (
          <div role="row" className="d-carnet__rang d-carnet__rang--saisi" key={stSel.id + "n"} aria-live="polite">
            <span role="cell" className="d-carnet__marge"><Frappe>›</Frappe></span>
            <span role="cell" style={{ gridColumn: "span 2" }}><Frappe>{nomCourt(stSel.nom)}</Frappe></span>
            <span role="cell" className="d-carnet__fort"><Frappe>{stSel.niveau.toFixed(2)}</Frappe></span>
            <span role="cell" style={{ gridColumn: "span 2" }}><Frappe>{ligneStation(stSel).date_heure.replace(" ", "T")}</Frappe></span>
            <span role="cell"><Frappe>{stSel.rive}</Frappe></span>
          </div>
        ) : stSel ? (
          <div role="row" className="d-carnet__rang" key={stSel.id} aria-live="polite">
            <span role="cell" className="d-carnet__marge"><Ecrit couleur="rouge">○</Ecrit></span>
            <span role="cell" style={{ gridColumn: "span 2" }}><Ecrit>{nomCourt(ligneStation(stSel).station)}</Ecrit></span>
            <span role="cell" className="d-carnet__fort"><Ecrit>{ligneStation(stSel).niveau_m}</Ecrit></span>
            <span role="cell" style={{ gridColumn: "span 2" }}><Ecrit>{ligneStation(stSel).date_heure}</Ecrit></span>
            <span role="cell"><Ecrit>{ligneStation(stSel).rive}</Ecrit></span>
          </div>
        ) : (
          <div role="row" className="d-carnet__rang">
            <span role="cell" className="d-carnet__marge" />
            <span role="cell" style={{ gridColumn: "span 6" }} className="d-carnet__invite"><Ecrit>(touchez un triangle sur le calque des stations)</Ecrit></span>
          </div>
        )}
      </div>

      <p className="d-carnet__consigne" style={case_(20, 1, 6)} id="carnet3-calage">Calque des stations dessiné en :</p>
      <div
        role="radiogroup"
        aria-labelledby="carnet3-calage"
        className="d-carnet__actions d-carnet__radios"
        style={case_(21, 1, 6)}
        onKeyDown={(e) => {
          const sens = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
          if (!sens) return;
          e.preventDefault();
          const i = (CALAGES.findIndex((c) => c.id === calage) + sens + CALAGES.length) % CALAGES.length;
          setCalage(CALAGES[i].id);
          (e.currentTarget.children[i] as HTMLElement).focus();
        }}
      >
        {CALAGES.map((c) => (
          <button key={c.id} role="radio" aria-checked={calage === c.id} tabIndex={calage === c.id ? 0 : -1} data-fleches className="d-carnet__bouton" onClick={() => setCalage(c.id)}>
            {c.nom}
          </button>
        ))}
      </div>
      <div className="d-carnet__actions" style={case_(22, 1, 6)}>
        <button className="d-carnet__bouton" onClick={() => couches.tout(nPoses < COUCHES.length)}>
          {nPoses < COUCHES.length ? "Tout poser" : "Tout soulever"}
        </button>
        <button className="d-carnet__bouton" aria-pressed={nNum === COUCHES.length} onClick={() => setNumerise(Object.fromEntries(COUCHES.map((c) => [c.id, nNum < COUCHES.length])) as Record<CoucheId, boolean>)}>
          Tout numériser
        </button>
      </div>
    </div>
  );

  // repère observé à la loupe : croix du sud-est
  const coin = COINS[3];
  const lx = LOUPE.x, ly = LOUPE.y;
  const ecartLoupe: P = [dec.dE * LOUPE.k, -dec.dN * LOUPE.k];
  const horsLoupe = Math.hypot(ecartLoupe[0], ecartLoupe[1]) > LOUPE.r - 10;

  const droite = (
    <>
      {/* la feuille de base : cadre, croix de calage, détail matriciel, loupe */}
      <svg className="d-carnet__croquis" viewBox="0 0 500 667" role="img" aria-label={`Feuille de base et ${nPoses} calque${nPoses > 1 ? "s" : ""} posé${nPoses > 1 ? "s" : ""} sur ${COUCHES.length} : ${COUCHES.filter((c) => visible(c.id)).map((c) => c.nom + (numerise[c.id] ? " (numérisé)" : " (croquis)")).join(", ") || "aucun"}.`}>
        <defs>
          <clipPath id="carnet3-loupe"><circle cx={lx} cy={ly} r={LOUPE.r} /></clipPath>
        </defs>
        <g className="d-carnet__dessin">
          <Tr d={cadreMain(CARTE.x, CARTE.y, CARTE.l, CARTE.h, 6000)} e={1.2} />
          <Tr d={reperes(6100)} e={0.9} />
          {/* les croix sont des points connus : c’est ce qui permet de caler, puis de numériser */}
          <text x={CARTE.x + CARTE.l / 2} y={CARTE.y + CARTE.h + 22} textAnchor="middle" className="d-carnet__lettre d-carnet__lettre--imprime" style={{ letterSpacing: 0 }}>
            CROIX : E {nb(CROIX_UTM.E[0])} / {nb(CROIX_UTM.E[1])} · N {nb(CROIX_UTM.N[1])} / {nb(CROIX_UTM.N[0])} · UTM 19N NAD83
          </text>
          {/* emprise du détail matriciel, reportée sur la carte */}
          <Tr d={cadreMain(g.emprise.x, g.emprise.y, g.emprise.l, g.emprise.h, 6200, 0.8)} e={0.9} />
          <Tr d={trait([g.emprise.x + 2, g.emprise.y + g.emprise.h], [DET.x + DET.c * 3.2, DET.y - 15], 6210, 0.4)} tirets e={0.8} />

          {/* détail : la matrice */}
          <text x={DET.x} y={DET.y - 19} className="d-carnet__lettre d-carnet__lettre--halo">Calque 1 de près : une altitude (m) par cellule de {relief.pas} m</text>
          <Tr d={Array.from({ length: 7 }, (_, i) => trait([DET.x + i * DET.c, DET.y - 2], [DET.x + i * DET.c, DET.y + 4 * DET.c + 2], 6300 + i, 0.3)).join("") + Array.from({ length: 5 }, (_, j) => trait([DET.x - 2, DET.y + j * DET.c], [DET.x + 6 * DET.c + 2, DET.y + j * DET.c], 6320 + j, 0.3)).join("")} e={1} />
          {g.valeurs.map((ligne, j) =>
            ligne.map((v, i) => (
              <text key={`${i}-${j}`} x={DET.x + (i + 0.5) * DET.c} y={DET.y + (j + 0.5) * DET.c + 5} textAnchor="middle" className={"d-carnet__lettre" + (reliefNumerise ? " d-carnet__lettre--frappe" : "")} style={{ fontSize: reliefNumerise ? 12 : 14, fontWeight: v >= 50 ? 700 : 400 }}>{reliefNumerise ? v : nb(v)}</text>
            )),
          )}

          {/* loupe sur un repère de calage */}
          <Tr d={trait([coin[0], coin[1] + 9], [lx + 30, ly - LOUPE.r + 6], 6400, 0.4)} tirets e={0.8} />
          <Tr d={cercle([lx, ly], LOUPE.r, 6410, 1.03)} e={1.6} />
          <g clipPath="url(#carnet3-loupe)">
            <Tr d={croixDroite([lx, ly], 19, 6420) + cercle([lx, ly], 8, 6421, 1.04)} e={1.3} />
            {calage !== "A" && !horsLoupe && (
              <>
                <Tr d={croixDroite([lx + ecartLoupe[0], ly + ecartLoupe[1]], 19, 6430) + cercle([lx + ecartLoupe[0], ly + ecartLoupe[1]], 8, 6431, 1.04)} c="rouge" e={1.5} />
                <Tr d={trait([lx + 14, ly], [lx + 14 + ecartLoupe[0], ly + ecartLoupe[1]], 6440, 0.3)} c="rouge" tirets e={1} />
              </>
            )}
            {calage !== "A" && horsLoupe && <Tr d={fleche([lx + 12, ly], [lx + LOUPE.r - 6, ly + (ecartLoupe[1] / ecartLoupe[0]) * (LOUPE.r - 6)], 6450, 7)} c="rouge" e={1.6} />}
          </g>
          <text x={lx} y={ly + LOUPE.r + 19} textAnchor="middle" className="d-carnet__lettre">croix de calage, à la loupe</text>
          <text x={lx} y={ly + LOUPE.r + 39} textAnchor="middle" className={"d-carnet__lettre d-carnet__lettre--fort" + (calage === "A" ? "" : " d-carnet__lettre--rouge")}>
            {calage === "A" ? "calques calés : écart 0 m" : `stations décalées de ${distanceLisible(dec.ecart)}`}
          </text>

          {/* échelle graphique et nord */}
          <Tr d={trait([DET.x, gy(47.8)], [DET.x + 20000 * VR.k, gy(47.8)], 6500, 0.3) + [0, 1, 2].map((i) => trait([DET.x + i * 10000 * VR.k, gy(47.8) - 5], [DET.x + i * 10000 * VR.k, gy(47.8) + 5], 6501 + i, 0.2)).join("")} e={1.2} />
          {[0, 10, 20].map((km, i) => (
            <text key={km} x={DET.x + i * 10000 * VR.k} y={gy(47.8) + 19} textAnchor="middle" className="d-carnet__lettre d-carnet__lettre--petite">{km}{i === 2 ? " km" : ""}</text>
          ))}
          <Tr d={fleche([DET.x + 158, gy(48.7)], [DET.x + 158, gy(46.3)], 6510, 6)} e={1.2} />
          <text x={DET.x + 168} y={gy(48)} className="d-carnet__lettre d-carnet__lettre--petite">N</text>
        </g>
      </svg>

      {/* les cinq calques, du dessous vers le dessus */}
      {COUCHES.map((c, i) => {
        const v = visible(c.id);
        const decale = c.id === "stations" && calage !== "A";
        return (
          <div
            key={c.id}
            className={"d-carnet__calque" + (v ? "" : " d-carnet__calque--leve") + (survol && survol !== c.id && visible(survol) ? " d-carnet__calque--attenue" : "")}
            style={{ zIndex: i + 1, translate: decale ? `${(dxU / FEUILLE.l) * 100}% ${(dyU / FEUILLE.h) * 100}%` : undefined }}
            aria-hidden={!v}
          >
            <svg viewBox={`${FEUILLE.x} ${FEUILLE.y} ${FEUILLE.l} ${FEUILLE.h}`} aria-hidden="true">
              {c.id === "eau" && (
                <defs>
                  <clipPath id="carnet3-eau"><path d={g.eauClip} transform={`translate(${CARTE.x} ${CARTE.y})`} clipRule="evenodd" /></clipPath>
                </defs>
              )}
              {contenu(c.id)}
            </svg>
            {c.id === "stations" &&
              g.st.map(({ s, p }) => (
                <button
                  key={s.id}
                  className="d-carnet__station"
                  style={{ left: `${((p[0] - FEUILLE.x) / FEUILLE.l) * 100}%`, top: `${((p[1] - FEUILLE.y) / FEUILLE.h) * 100}%` }}
                  aria-pressed={station === s.id}
                  aria-label={`Station ${s.nom} : niveau ${nb(s.niveau, 2)} m`}
                  tabIndex={v ? 0 : -1}
                  onClick={() => { setStation(station === s.id ? null : s.id); setSelection("stations"); }}
                />
              ))}
          </div>
        );
      })}

      {/* les rubans : un par calque */}
      <div className="d-carnet__rubans" role="group" aria-label="Calques : poser ou soulever">
        {COUCHES.map((c, i) => {
          const v = visible(c.id);
          return (
            <button
              key={c.id}
              className="d-carnet__ruban"
              style={{ left: `${(X_RUBAN[c.id] / 500) * 100}%`, rotate: `${ANGLE_RUBAN[c.id] + (v ? 0 : -5)}deg` }}
              aria-pressed={v}
              aria-label={`Calque ${i + 1}, ${c.nom} : ${v ? "posé" : "soulevé"}`}
              onClick={() => couches.basculer(c.id)}
              onMouseEnter={() => setSurvol(c.id)}
              onMouseLeave={() => setSurvol(null)}
              onFocus={(e) => { if (e.currentTarget.matches(":focus-visible")) setSurvol(c.id); }}
              onBlur={() => setSurvol(null)}
            >
              <span>{i + 1}. {NOM_RUBAN[c.id]}</span>
            </button>
          );
        })}
      </div>
      <p className="d-carnet__sources">FOND : © LES CONTRIBUTEURS D’OPENSTREETMAP · RELIEF : RNCAN, SRTM · NIVEAUX : EXEMPLE</p>
    </>
  );

  return <Double folio={5} gauche={gauche} droite={droite} teteDroite="CROQUIS · CALQUES SUPERPOSÉS" />;
}
