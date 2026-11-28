/**
 * III — carte.qgz
 * La liste des couches (le haut de la liste est dessiné au-dessus), la table
 * d'attributs de la couche choisie, et la carte. Chaque entité existe trois
 * fois : dans sa couche, dans sa ligne de table, dans son tracé.
 */
import { memo, useCallback, useEffect, useMemo, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { COUCHE, EXPERIENCES, NOTIONS_COUCHES, distanceLisible, ligneStation, nb, type CoucheId } from "../../core/content";
import { REGION, cellule, chemin, grilleRelief, lieuProche, planEau, region, relief, routeProche, stationProche, stations, vue, type Trace, type Vue } from "../../core/geo";
import { pasClavier, useCouches, useTaille, type EtatCouche } from "../../core/hooks";
import { BarreEchelle, Carre, Col, Enonce, Etat, Hachure, Marque, useIdSvg, usePolice } from "./commun";
import { useFil, type Nature } from "./fil";

// ───────────────────────────────────────────── entités et tables (statiques)
const GENRE: Record<string, string> = { state_capital: "capitale", city: "ville", town: "municipalité", village: "village", suburb: "arr. / quartier" };
const rivieres = region.rivieres.filter((r) => r.nom);
const routesT = region.routes.filter((r) => r.classe !== "secondaire");
const lieuxT = region.lieux.filter((l) => l.rang <= 3);

interface Champ {
  nom: string;
  n: Nature;
  num?: boolean;
}
interface Table {
  champs: Champ[];
  lignes: string[][];
}
const typeEau = (nom: string | null, i: number) => (i === 0 ? "fleuve" : nom?.startsWith("Lac") ? "lac" : nom?.startsWith("Rivière") ? "rivière" : "plan d’eau");
const TABLES: Record<Exclude<CoucheId, "relief">, Table> = {
  stations: {
    champs: [{ nom: "station", n: "G" }, { nom: "niveau_m", n: "D", num: true }, { nom: "date_heure", n: "T" }, { nom: "rive", n: "D" }],
    lignes: stations.map((s) => {
      const l = ligneStation(s);
      // Trait d'union insécable : le nom ne se coupe pas dans une colonne étroite.
      return [l.station.replace(/\s*\(.*\)$/, "").replace(/-/g, "\u2011"), l.niveau_m.replace(",", "."), l.date_heure, l.rive];
    }),
  },
  lieux: {
    champs: [{ nom: "nom", n: "D" }, { nom: "genre", n: "D" }, { nom: "population", n: "D", num: true }],
    lignes: lieuxT.map((l) => [l.nom, GENRE[l.genre] ?? l.genre, l.population != null ? String(l.population) : "—"]),
  },
  routes: {
    champs: [{ nom: "nom", n: "D" }, { nom: "numero", n: "D" }, { nom: "classe", n: "D" }, { nom: "longueur_km", n: "D", num: true }],
    lignes: routesT.map((r) => [r.nom, r.ref || "—", r.classe, r.km.toFixed(1)]),
  },
  eau: {
    champs: [{ nom: "nom", n: "D" }, { nom: "type", n: "D" }, { nom: "superficie_km2", n: "D", num: true }],
    lignes: [
      ...region.eau.map((p, i) => [p.nom ?? "(sans nom)", typeEau(p.nom, i), p.km2.toFixed(2)]),
      ...rivieres.map((r) => [r.nom, "rivière · ligne", "—"]),
    ],
  },
};
const nSommets = (ts: Trace[]) => ts.reduce((s, t) => s + t.length / 2, 0);
const SOMMETS: Record<CoucheId, number> = {
  relief: 0,
  eau: region.eau.reduce((s, p) => s + nSommets(p.anneaux), 0) + rivieres.reduce((s, r) => s + nSommets(r.lignes), 0),
  routes: routesT.reduce((s, r) => s + nSommets(r.lignes), 0),
  lieux: lieuxT.length,
  stations: stations.length,
};
const COURT: Record<CoucheId, string> = { relief: "relief", eau: "hydrographie", routes: "routes", lieux: "lieux", stations: "stations" };

/** Un point à l'intérieur d'un polygone : milieu du plus large segment intérieur d'une ligne de balayage. */
function pointInterieur(anneaux: Trace[]): [number, number] {
  const r0 = anneaux[0];
  let ymin = Infinity, ymax = -Infinity;
  for (let i = 1; i < r0.length; i += 2) {
    ymin = Math.min(ymin, r0[i]);
    ymax = Math.max(ymax, r0[i]);
  }
  const y = ymin + (ymax - ymin) * 0.42 + 1.37;
  const xs: number[] = [];
  for (const r of anneaux)
    for (let i = 0, j = r.length - 2; i < r.length; j = i, i += 2) {
      const y1 = r[i + 1], y2 = r[j + 1];
      if (y1 > y !== y2 > y) xs.push(r[i] + ((y - y1) / (y2 - y1)) * (r[j] - r[i]));
    }
  xs.sort((a, b) => a - b);
  let best: [number, number] = [r0[0], r0[0]];
  for (let k = 0; k + 1 < xs.length; k += 2) if (xs[k + 1] - xs[k] > best[1] - best[0]) best = [xs[k], xs[k + 1]];
  return [(best[0] + best[1]) / 2, y];
}
function milieuLigne(lignes: Trace[]): [number, number] {
  const l = lignes.reduce((a, b) => (b.length > a.length ? b : a), lignes[0]);
  const k = Math.floor(l.length / 4) * 2;
  return [l[k], l[k + 1]];
}
const ANCRES = {
  eau: [...region.eau.map((p) => pointInterieur(p.anneaux)), ...rivieres.map((r) => milieuLigne(r.lignes))],
  routes: routesT.map((r) => milieuLigne(r.lignes)),
};

let urlRelief: string | null = null;
/** Le MNT tel quel : une image de 240 × 160 valeurs, une nuance de gris par altitude. */
function imageRelief(): string {
  if (urlRelief) return urlRelief;
  const c = document.createElement("canvas");
  c.width = relief.nx;
  c.height = relief.ny;
  const ctx = c.getContext("2d")!;
  const img = ctx.createImageData(relief.nx, relief.ny);
  for (let k = 0; k < relief.altitudes.length; k++) {
    const t = Math.sqrt(Math.min(1, Math.max(0, relief.altitudes[k]) / 760));
    const g = Math.round(252 - t * 92);
    img.data[k * 4] = img.data[k * 4 + 1] = img.data[k * 4 + 2] = g;
    img.data[k * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  urlRelief = c.toDataURL();
  return urlRelief;
}

const SONDE0 = { E: 331700, N: 5186300 }; // le cap Diamant

export function Exp3() {
  const { lierPrefixe, epingler } = useFil();
  const { etat, ordre, basculer, deplacer } = useCouches();
  const [sel, setSel] = useState<CoucheId>("stations");
  const [rx, setRx] = useState<Record<CoucheId, boolean>>({ relief: false, eau: false, routes: false, lieux: false, stations: false });
  const [sonde, setSonde] = useState(SONDE0);

  useEffect(() => {
    epingler("e-stations-2");
  }, [epingler]);

  const choisir = useCallback(
    (id: CoucheId, cle?: string) => {
      setSel(id);
      epingler(cle ?? (id === "relief" ? "cellule" : `e-${id}-0`));
    },
    [epingler],
  );
  const deplacerSonde = (e: KeyboardEvent) => {
    const p = pasClavier(e, relief.pas);
    if (!p) return;
    e.preventDefault();
    setSonde((s) => ({ E: Math.min(REGION.xmax - 1, Math.max(REGION.xmin + 1, s.E + p.dx)), N: Math.min(REGION.ymax - 1, Math.max(REGION.ymin + 1, s.N - p.dy)) }));
  };

  const pile = [...ordre].reverse(); // du dessus vers le dessous
  const visibles = ordre.filter((id) => etat[id].visible);
  const iRelief = visibles.indexOf("relief");
  const masquees = iRelief > 0 ? visibles.slice(0, iRelief) : [];
  const c = COUCHE[sel];

  return (
    <>
      <Enonce titre={EXPERIENCES[3].titre} nom="carte">
        {visibles.length === 0
          ? "aucune couche visible : rien à dessiner."
          : `${visibles.map((id) => COURT[id]).join(" + ")} — ${visibles.length} couche${visibles.length > 1 ? "s" : ""}, dessinée${visibles.length > 1 ? "s" : ""} de bas en haut.`}
        {masquees.length > 0 && ` Le relief, opaque, masque ${masquees.map((id) => COURT[id]).join(", ")}.`}
      </Enonce>

      <div className="an-cols an-cols--3">
        <Col i={0} titre="source" sous="les couches du projet">
          <p className="an-projet">
            <Marque n="S" /> SCR du projet : EPSG:2960 · NAD83 (SCRS) / UTM 19N
          </p>
          <ol className="an-couches" aria-label="Couches, de celle du dessus à celle du dessous">
            {pile.map((id, k) => {
              const co = COUCHE[id];
              const pref = id === "relief" ? "cellule" : `e-${id}-`;
              return (
                <li key={id} className="an-couche" data-sel={sel === id ? "" : undefined} data-cachee={etat[id].visible ? undefined : ""} {...lierPrefixe(pref)}>
                  <div className="an-couche__l1">
                    <input type="checkbox" checked={etat[id].visible} onChange={() => basculer(id)} aria-label={`Afficher la couche ${co.nom}`} />
                    <button className="an-couche__nom" aria-pressed={sel === id} onClick={() => choisir(id)} title="Ouvrir la table de cette couche">
                      {co.nom}
                    </button>
                    <span className="an-couche__ordre">
                      <button className="an-btn" disabled={k === 0} onClick={() => deplacer(id, 1)} aria-label={`Monter la couche ${co.nom} d’un cran`}>
                        ↑
                      </button>
                      <button className="an-btn" disabled={k === pile.length - 1} onClick={() => deplacer(id, -1)} aria-label={`Descendre la couche ${co.nom} d’un cran`}>
                        ↓
                      </button>
                    </span>
                  </div>
                  <div className="an-couche__l2">
                    <span>{id === "relief" ? `${relief.nx} × ${relief.ny} cellules` : `${co.geometrie} · ${nb(co.nb)} entités`}</span>
                    <label>
                      radiographie <input type="checkbox" checked={rx[id]} onChange={() => setRx((r) => ({ ...r, [id]: !r[id] }))} aria-label={`Radiographie de la couche ${co.nom}`} />
                    </label>
                  </div>
                  {rx[id] && (
                    <div className="an-couche__l3">
                      ↳ {id === "relief" ? "agrégé ×16 pour rester lisible : cellules de 4,8 km" : id === "lieux" || id === "stations" ? `${nb(SOMMETS[id])} sommets : un par point` : `${nb(SOMMETS[id])} sommets apparents`}
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
          <div className="an-notes">
            <p>{c.description}</p>
            <p className="an-notes__suite">{c.modele === "matriciel" ? NOTIONS_COUCHES.matriciel : NOTIONS_COUCHES.superposition}</p>
          </div>
        </Col>

        <Col i={1} titre={`table : ${COURT[sel]}`} sous={sel === "relief" ? "pas de table : une matrice" : `${nb(TABLES[sel].lignes.length)} entités · ${TABLES[sel].champs.length} champs`}>
          {sel === "relief" ? <Matrice sonde={sonde} surTouche={deplacerSonde} /> : <TableAttributs couche={sel} />}
        </Col>

        <Col i={2} titre="rendu" sous="dessiné de bas en haut">
          <Rendu3 etat={etat} ordre={ordre} rx={rx} sel={sel} sonde={sonde} setSonde={setSonde} surTouche={deplacerSonde} choisir={choisir} />
          <Sonde sonde={sonde} pile={pile} etat={etat} />
        </Col>
      </div>

      <Etat maillons={[1, 3, 4]} niveau={masquees.length ? "alerte" : "ok"}>
        <b>{masquees.length ? "ordre d’affichage : une couche matricielle opaque masque tout ce qui est dessiné avant elle" : `${visibles.length} couche${visibles.length > 1 ? "s" : ""} · un seul système de référence : elles se superposent`}</b>
      </Etat>
    </>
  );
}

// ───────────────────────────────────────────── table d'attributs

function TableAttributs({ couche }: { couche: Exclude<CoucheId, "relief"> }) {
  const { lier, epingler } = useFil();
  const t = TABLES[couche];
  const [rang, setRang] = useState(0);
  const courant = Math.min(rang, t.lignes.length - 1);
  const surTouche = (e: KeyboardEvent<HTMLTableSectionElement>) => {
    const tr = (e.target as HTMLElement).closest("tr");
    if (!tr) return;
    const cible = e.key === "ArrowDown" ? tr.nextElementSibling : e.key === "ArrowUp" ? tr.previousElementSibling : e.key === "Home" ? tr.parentElement!.firstElementChild : e.key === "End" ? tr.parentElement!.lastElementChild : null;
    if (cible) {
      e.preventDefault();
      (cible as HTMLElement).focus();
    }
  };
  return (
    <>
      <div className="an-defile" data-plein="">
        <table className="an-table an-table--attributs">
          <thead>
            <tr>
              {t.champs.map((ch) => (
                <th key={ch.nom} scope="col" className={ch.num ? "an-num" : undefined}>
                  <Marque n={ch.n} /> {ch.nom}
                </th>
              ))}
            </tr>
          </thead>
          <tbody onKeyDown={surTouche}>
            {t.lignes.map((l, i) => {
              const cle = `e-${couche}-${i}`;
              return (
                <tr key={i} tabIndex={i === courant ? 0 : -1} {...lier(cle, { nature: "G" })} onClick={() => { setRang(i); epingler(cle); }} onFocusCapture={() => { setRang(i); epingler(cle); }}>
                  {l.map((v, k) => (
                    <td key={k} className={t.champs[k].num ? "an-num" : undefined}>
                      {v}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="an-table__note">une ligne = une entité · flèches ↑ ↓ pour parcourir</p>
    </>
  );
}

/** Le raster n'a pas de table : chaque cellule porte une valeur. Extrait 7 × 7 autour de la sonde. */
function Matrice({ sonde, surTouche }: { sonde: { E: number; N: number }; surTouche: (e: KeyboardEvent) => void }) {
  const { lier } = useFil();
  const c = cellule(sonde.E, sonde.N) ?? { i: 0, j: 0, altitude: 0 };
  const R = 3;
  const cols = Array.from({ length: 2 * R + 1 }, (_, k) => c.i - R + k);
  const rows = Array.from({ length: 2 * R + 1 }, (_, k) => c.j - R + k);
  const val = (i: number, j: number) => (i < 0 || j < 0 || i >= relief.nx || j >= relief.ny ? null : relief.altitudes[j * relief.nx + i]);
  return (
    <>
      <p className="an-projet">Un raster n’a pas de table d’attributs : chaque cellule porte une seule valeur.</p>
      <div className="an-matrice" {...lier("cellule", { nature: "D" })} tabIndex={0} role="application" aria-label={`Extrait de la matrice autour de la cellule colonne ${c.i}, rangée ${c.j} : ${c.altitude} mètres. Flèches pour déplacer la sonde.`} onKeyDown={surTouche}>
        <table className="an-table an-table--matrice">
          <thead>
            <tr>
              <th scope="col">j \ i</th>
              {cols.map((i) => (
                <th key={i} scope="col" data-axe={i === c.i ? "" : undefined}>
                  {i}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((j) => (
              <tr key={j}>
                <th scope="row" data-axe={j === c.j ? "" : undefined}>
                  {j}
                </th>
                {cols.map((i) => {
                  const v = val(i, j);
                  const centre = i === c.i && j === c.j;
                  return (
                    <td key={i} className="an-num" data-centre={centre ? "" : undefined}>
                      {v ?? "·"}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="an-table__note">
        <Marque n="D" /> altitude (m) · cellule ({c.i}, {c.j}) : {c.altitude} m · flèches pour déplacer la sonde
      </p>
    </>
  );
}

// ───────────────────────────────────────────── la sonde : lecture verticale à travers la pile

const Sonde = memo(function Sonde({ sonde, pile, etat }: { sonde: { E: number; N: number }; pile: CoucheId[]; etat: Record<CoucheId, EtatCouche> }) {
  const lire = (id: CoucheId): ReactNode => {
    switch (id) {
      case "stations": {
        const s = stationProche(sonde.E, sonde.N);
        return `${s.station.nom.replace(/\s*\(.*\)$/, "")} à ${distanceLisible(s.distance)}`;
      }
      case "lieux": {
        const l = lieuProche(sonde.E, sonde.N, 3);
        return `${l.lieu.nom} à ${distanceLisible(l.distance)}`;
      }
      case "routes": {
        const r = routeProche(sonde.E, sonde.N);
        return r ? `${r.route.ref ? `route ${r.route.ref}` : r.route.nom.toLowerCase()} à ${distanceLisible(r.distance)}` : "—";
      }
      case "eau": {
        const p = planEau(sonde.E, sonde.N);
        return p ? (p.nom ?? "plan d’eau sans nom") : "hors de l’eau";
      }
      default: {
        const c = cellule(sonde.E, sonde.N);
        return c ? `cellule (${c.i}, ${c.j}) : ${c.altitude} m` : "hors de la grille";
      }
    }
  };
  return (
    <div className="an-sonde-liste" aria-live="off" id="an-sonde">
      <p>
        <span className="an-com">// sonde</span> <Marque n="G" /> E {nb(Math.round(sonde.E))} · N {nb(Math.round(sonde.N))}
      </p>
      <dl>
        {pile.map((id) => (
          <div key={id} data-cachee={etat[id].visible ? undefined : ""}>
            <dt>{COURT[id]}</dt>
            <dd>{etat[id].visible ? lire(id) : "couche masquée"}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
});

// ───────────────────────────────────────────── rendu

interface PropsRendu {
  etat: Record<CoucheId, EtatCouche>;
  ordre: CoucheId[];
  rx: Record<CoucheId, boolean>;
  sel: CoucheId;
  sonde: { E: number; N: number };
  setSonde: (s: { E: number; N: number }) => void;
  surTouche: (e: KeyboardEvent) => void;
  choisir: (id: CoucheId, cle?: string) => void;
}

function Rendu3({ etat, ordre, rx, sel, sonde, setSonde, surTouche, choisir }: PropsRendu) {
  const [ref, t] = useTaille<HTMLDivElement>();
  const W = t.largeur, H = t.hauteur;
  const fs = usePolice(ref, W);
  const v = useMemo(() => (W && H ? vue(REGION, W, H, "contain") : null), [W, H]);
  const { lier } = useFil();
  const bouger = (e: PointerEvent<HTMLDivElement>) => {
    if (!v) return;
    const r = e.currentTarget.getBoundingClientRect();
    const p = v.inv(e.clientX - r.left, e.clientY - r.top);
    if (p.E > REGION.xmin && p.E < REGION.xmax && p.N > REGION.ymin && p.N < REGION.ymax) setSonde(p);
  };
  const sx = v ? v.x(sonde.E) : 0, sy = v ? v.y(sonde.N) : 0;
  return (
    <div className="an-carte an-carte--region" ref={ref} tabIndex={0} role="application" aria-label="Carte de la région de Québec. Flèches : déplacer la sonde (Maj : dix cellules)." aria-describedby="an-sonde" onPointerMove={bouger} onPointerDown={bouger} onKeyDown={surTouche}>
      {v && <Couches v={v} fs={fs} etat={etat} ordre={ordre} rx={rx} sel={sel} choisir={choisir} />}
      {v && (
        <svg className="an-carte__sonde" width={W} height={H} aria-hidden="true">
          <path className="an-reticule" d={`M${sx} 0V${sy - 9}M${sx} ${sy + 9}V${H}M0 ${sy}H${sx - 9}M${sx + 9} ${sy}H${W}`} />
          <rect className="an-reticule__cellule" x={sx - 6} y={sy - 6} width={12} height={12} {...(sel === "relief" ? lier("cellule", { ancre: "centre", nature: "D" }) : {})} />
        </svg>
      )}
    </div>
  );
}

const sommets = (ts: Trace[], v: Vue, c = 2.2) => {
  let d = "";
  const h = c / 2;
  for (const t of ts) for (let i = 0; i < t.length; i += 2) d += `M${(v.x(t[i]) - h).toFixed(1)} ${(v.y(t[i + 1]) - h).toFixed(1)}h${c}v${c}h${-c}z`;
  return d;
};

const Couches = memo(function Couches({ v, fs, etat, ordre, rx, sel, choisir }: { v: Vue; fs: number } & Pick<PropsRendu, "etat" | "ordre" | "rx" | "sel" | "choisir">) {
  const { lier, actif } = useFil();
  const hid = useIdSvg("an-h3");
  const g = useMemo(
    () => ({
      eau: region.eau.map((p) => chemin(p.anneaux, v, true)),
      rivieres: rivieres.map((r) => chemin(r.lignes, v)),
      routes: routesT.map((r) => chemin(r.lignes, v)),
    }),
    [v],
  );
  const sEau = useMemo(() => (rx.eau ? sommets([...region.eau.flatMap((p) => p.anneaux), ...rivieres.flatMap((r) => r.lignes)], v) : ""), [rx.eau, v]);
  const sRoutes = useMemo(() => (rx.routes ? sommets(routesT.flatMap((r) => r.lignes), v) : ""), [rx.routes, v]);
  const grosse = useMemo(() => grilleRelief(16), []);
  const on = (cle: string) => actif === cle;
  const ent = (couche: CoucheId, i: number, xy: [number, number]) => {
    const cle = `e-${couche}-${i}`;
    return { ...lier(cle, { ancre: "centre", nature: "G", xy }), onClick: () => choisir(couche, cle), "data-on": on(cle) ? "" : undefined };
  };
  const pt = (xy: [number, number]): [number, number] => [v.x(xy[0]), v.y(xy[1])];

  const dessin: Record<CoucheId, () => ReactNode> = {
    relief: () => (
      <>
        <image href={imageRelief()} x={v.x(REGION.xmin)} y={v.y(REGION.ymax)} width={(REGION.xmax - REGION.xmin) * v.k} height={(REGION.ymax - REGION.ymin) * v.k} preserveAspectRatio="none" className="an-raster" />
        {rx.relief && (
          <g className="an-rx-relief">
            {Array.from(grosse.v, (alt, k) => {
              const i = k % grosse.nx, j = Math.floor(k / grosse.nx);
              const x = v.x(REGION.xmin + i * grosse.pas), y = v.y(REGION.ymax - j * grosse.pas), c = grosse.pas * v.k;
              return (
                <g key={k}>
                  <rect x={x} y={y} width={c} height={c} />
                  <text x={x + c / 2} y={y + c / 2 + fs * 0.35} textAnchor="middle">
                    {Math.round(alt)}
                  </text>
                </g>
              );
            })}
          </g>
        )}
      </>
    ),
    eau: () => (
      <>
        <path d={g.eau.join("")} className="an-eau-fond" fillRule="evenodd" />
        {g.eau.map((d, i) => (
          <path key={i} d={d} fill={`url(#${hid})`} fillRule="evenodd" className="an-eau an-ent" {...ent("eau", i, pt(ANCRES.eau[i]))} />
        ))}
        {g.rivieres.map((d, i) => {
          const k = region.eau.length + i;
          return (
            <g key={k} className="an-ent" {...ent("eau", k, pt(ANCRES.eau[k]))}>
              <path d={d} className="an-touche" />
              <path d={d} className="an-riviere" />
            </g>
          );
        })}
        {rx.eau && <path d={sEau} className="an-sommets" />}
      </>
    ),
    routes: () => (
      <>
        {g.routes.map((d, i) => (
          <g key={i} className="an-ent" {...ent("routes", i, pt(ANCRES.routes[i]))}>
            <path d={d} className="an-touche" />
            <path d={d} className={"an-route an-route--" + (routesT[i].classe === "autoroute" && !routesT[i].ref ? "bretelle" : routesT[i].classe)} />
          </g>
        ))}
        {rx.routes && <path d={sRoutes} className="an-sommets" />}
      </>
    ),
    lieux: () => (
      <>
        {lieuxT.map((l, i) => {
          const x = v.x(l.x), y = v.y(l.y);
          const cle = `e-lieux-${i}`;
          return (
            <g key={i} className="an-ent" {...ent("lieux", i, [x, y])}>
              {rx.lieux && <path className="an-croix" d={`M${x - 9} ${y}H${x + 9}M${x} ${y - 9}V${y + 9}`} />}
              <rect x={x - 9} y={y - 9} width={18} height={18} className="an-touche" />
              <Carre x={x} y={y} c={on(cle) ? 10 : l.rang <= 2 ? 8 : 6} className="an-pt an-pt--creux" />
              {(l.rang <= 2 || on(cle)) && (
                <text className="an-txt an-txt--halo" x={x + (l.rang === 1 || x > v.largeur * 0.7 ? -9 : 9)} y={l.rang === 2 ? y + fs * 1.3 : y - 7} textAnchor={l.rang === 1 || x > v.largeur * 0.7 ? "end" : "start"}>
                  {l.nom}
                </text>
              )}
            </g>
          );
        })}
      </>
    ),
    stations: () => (
      <>
        {stations.map((s, i) => {
          const x = v.x(s.x), y = v.y(s.y);
          const cle = `e-stations-${i}`;
          const gauche = x > v.largeur * 0.72 || s.id === "vieux-quebec";
          const haut = s.id === "lauzon";
          return (
            <g key={s.id} className="an-ent" {...ent("stations", i, [x, y])}>
              {rx.stations && <path className="an-croix" d={`M${x - 12} ${y}H${x + 12}M${x} ${y - 12}V${y + 12}`} />}
              <rect x={x - 11} y={y - 11} width={22} height={22} className="an-touche" />
              <Carre x={x} y={y} c={on(cle) ? 13 : 9} className="an-pt" />
              <text className="an-txt an-txt--halo an-txt--fort" x={x + (gauche ? -10 : 10)} y={haut ? y - fs * 0.6 : y + fs * 1.25} textAnchor={gauche ? "end" : "start"}>
                {rx.stations && on(cle) ? `(${Math.round(s.x)}, ${Math.round(s.y)})` : s.niveau.toFixed(2).replace(".", ",")}
              </text>
            </g>
          );
        })}
      </>
    ),
  };

  return (
    <svg width={v.largeur} height={v.hauteur} role="img" aria-label="Carte : les couches visibles, superposées dans l’ordre de la liste">
      <defs>
        <Hachure id={hid} pas={5} />
        <clipPath id={hid + "c"}>
          <rect x={v.x(REGION.xmin)} y={v.y(REGION.ymax)} width={(REGION.xmax - REGION.xmin) * v.k} height={(REGION.ymax - REGION.ymin) * v.k} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${hid}c)`}>
        {ordre.map((id) => etat[id].visible && (
          <g key={id} data-couche={id} data-sel={sel === id ? "" : undefined} opacity={etat[id].opacite}>
            {dessin[id]()}
          </g>
        ))}
      </g>
      <rect x={v.x(REGION.xmin) + 0.5} y={v.y(REGION.ymax) + 0.5} width={(REGION.xmax - REGION.xmin) * v.k - 1} height={(REGION.ymax - REGION.ymin) * v.k - 1} className="an-cadre" />
      <BarreEchelle v={v} x={v.x(REGION.xmin) + 10} y={v.y(REGION.ymin) - 10} />
    </svg>
  );
});
