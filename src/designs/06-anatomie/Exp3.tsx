/**
 * III — carte.qgz
 * La liste des couches (le haut de la liste est dessiné au-dessus), la table
 * d'attributs de la couche choisie, et le canevas. Chaque entité existe trois
 * fois : dans sa couche, dans sa ligne de table, dans son tracé — et la chaîne
 * de rendu dit, chiffres à l'appui, comment elle passe de l'une à l'autre.
 */
import { memo, useCallback, useEffect, useMemo, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from "react";
import { COUCHE, EXPERIENCES, NOTIONS_COUCHES, distanceLisible, ligneStation, nb, type CoucheId } from "../../core/content";
import { GRS80, versPlan } from "../../core/geodesy";
import { REGION, cellule, chemin, grilleRelief, lieuProche, planEau, region, relief, routeProche, stationProche, stations, vue, type Trace, type Vue } from "../../core/geo";
import { pasClavier, useCouches, useTaille, type EtatCouche } from "../../core/hooks";
import { BarreEchelle, BarreEtat, Carre, Chaine, Enonce, Hachure, Marque, PROJET, Partie, curseur, etagesEcran, useIdSvg, usePolice, type Etage } from "./commun";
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

/**
 * Le sommet que la chaîne de rendu suit pour une ligne ou un polygone : un vrai sommet
 * stocké (son rang dans la géométrie, sur le total), pas un point inventé.
 */
interface Ancrage {
  xy: [number, number];
  rang: number;
  total: number;
  type: "Polygon" | "LineString";
}
function sommetProche(traces: Trace[], cible: [number, number], type: Ancrage["type"]): Ancrage {
  let best: Ancrage = { xy: [traces[0][0], traces[0][1]], rang: 1, total: 0, type };
  let bd = Infinity, n = 0;
  for (const t of traces)
    for (let i = 0; i < t.length; i += 2) {
      n++;
      const d = Math.hypot(t[i] - cible[0], t[i + 1] - cible[1]);
      if (d < bd) {
        bd = d;
        best = { xy: [t[i], t[i + 1]], rang: n, total: 0, type };
      }
    }
  best.total = n;
  return best;
}
function milieuLigne(lignes: Trace[]): [number, number] {
  const l = lignes.reduce((a, b) => (b.length > a.length ? b : a), lignes[0]);
  const k = Math.floor(l.length / 4) * 2;
  return [l[k], l[k + 1]];
}
const ANCRES = {
  eau: [...region.eau.map((p) => sommetProche(p.anneaux, pointInterieur(p.anneaux), "Polygon")), ...rivieres.map((r) => sommetProche(r.lignes, milieuLigne(r.lignes), "LineString"))],
  routes: routesT.map((r) => sommetProche(r.lignes, milieuLigne(r.lignes), "LineString")),
};
/** Le SCR dans lequel chaque couche est stockée. Les stations viennent du fichier I : longitude, latitude. */
const SCR_COUCHE: Record<CoucheId, number> = { relief: PROJET.epsg, eau: PROJET.epsg, routes: PROJET.epsg, lieux: PROJET.epsg, stations: 4617 };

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

// ───────────────────────────────────────────── l'entité que la chaîne de rendu suit

interface Suivi {
  /** Clé du fil de l'entité. */
  cle: string;
  nom: ReactNode;
  /** Sa position dans le plan du projet (pour les étages canevas et pixel). */
  p: { E: number; N: number };
  /** Étages 4.1 à 4.3 : données, SCR de la couche, projection. */
  etages: Etage[];
  symbole: (v: Vue | null) => string;
}
const fmt = (n: number) => String(Math.round(n));
const identite = (p: { E: number; N: number }): Etage => ({
  nom: "projection",
  etat: "passe",
  lignes: [<>E <b data-n="G">{nb(Math.round(p.E))}</b>{" "}m</>, <>N <b data-n="G">{nb(Math.round(p.N))}</b>{" "}m</>],
  note: "déjà dans le SCR du projet : rien à calculer",
  cle: "projet",
  nature: "S",
  vers: "bas",
  dit: "La couche est déjà dans le système du projet.",
});
const scrProjet = (couche: CoucheId): Etage => ({
  nom: "SCR de la couche",
  etat: "passe",
  lignes: [<b data-n="S">EPSG:{PROJET.epsg}</b>, PROJET.nom, `méridien central ${PROJET.meridien}`],
  note: "des mètres, comptés depuis ce méridien",
  cle: `scr-${couche}`,
  nature: "S",
  vers: "gauche",
  dit: `La couche est stockée en EPSG ${PROJET.epsg}.`,
});

function suivre(actif: string | null, sonde: { E: number; N: number }, sel: CoucheId): Suivi {
  const m = actif ? /^e-(stations|lieux|routes|eau)-(\d+)$/.exec(actif) : null;
  if (m && m[1] === "stations" && stations[+m[2]]) {
    const st = stations[+m[2]];
    const p = versPlan({ lon: st.lon, lat: st.lat });
    const stocke = `[${st.lon.toFixed(5)}, ${st.lat.toFixed(5)}]`;
    return {
      cle: actif!,
      nom: <><b>{st.nom.replace(/\s*\(.*\)$/, "").replace(/-/g, "\u2011")}</b><span>station · un point</span></>,
      p,
      etages: [
        { nom: "données", etat: "passe", lignes: [<b data-n="G">{stocke}</b>, "longitude, latitude (°)"], note: "← géométrie de l’entité : un point, un sommet", cle: actif!, nature: "G", vers: "gauche", dit: `Coordonnées stockées : ${stocke}.` },
        { nom: "SCR de la couche", etat: "passe", lignes: [<b data-n="S">EPSG:4617 · NAD83 (SCRS)</b>, `ellipsoïde ${GRS80.nom}`, `a = ${nb(GRS80.a)} m`], note: "des degrés : ce n’est pas le SCR du projet", cle: "scr-stations", nature: "S", vers: "gauche", dit: "La couche est stockée en degrés, EPSG 4617." },
        { nom: "projection", etat: "passe", lignes: [<>E <b data-n="G">{nb(p.E, 2)}</b>{" "}m</>, <>N <b data-n="G">{nb(p.N, 2)}</b>{" "}m</>], note: `reprojetée à la volée vers EPSG:${PROJET.epsg}`, cle: "projet", nature: "S", vers: "bas", dit: `Reprojetée à la volée : E ${fmt(p.E)}, N ${fmt(p.N)}.` },
      ],
      symbole: () => "symbole : carré plein · étiquette : niveau_m",
    };
  }
  if (m && m[1] === "lieux" && lieuxT[+m[2]]) {
    const l = lieuxT[+m[2]];
    const p = { E: l.x, N: l.y };
    return {
      cle: actif!,
      nom: <><b>{l.nom.replace(/-/g, "\u2011")}</b><span>lieu habité · un point</span></>,
      p,
      etages: [
        { nom: "données", etat: "passe", lignes: [<b data-n="G">[{l.x}, {l.y}]</b>, "abscisse, ordonnée (m)"], note: "← géométrie de l’entité : un point, un sommet", cle: actif!, nature: "G", vers: "gauche", dit: `Coordonnées stockées : ${l.x}, ${l.y}.` },
        scrProjet("lieux"),
        identite(p),
      ],
      symbole: () => "symbole : carré creux · étiquette : nom",
    };
  }
  if (m && (m[1] === "routes" || m[1] === "eau")) {
    const i = +m[2];
    const anc = m[1] === "routes" ? ANCRES.routes[i] : ANCRES.eau[i];
    if (anc) {
      const nom = m[1] === "routes" ? routesT[i].nom : i < region.eau.length ? (region.eau[i].nom ?? "plan d’eau sans nom") : rivieres[i - region.eau.length].nom;
      const p = { E: anc.xy[0], N: anc.xy[1] };
      return {
        cle: actif!,
        nom: <><b>{nom.replace(/-/g, "\u2011")}</b><span>{anc.type === "Polygon" ? "un polygone" : "une ligne"}</span></>,
        p,
        etages: [
          { nom: "données", etat: "passe", lignes: [`${anc.type} · ${nb(anc.total)} sommets`, `sommet n° ${nb(anc.rang)} :`, <b data-n="G">[{fmt(p.E)}, {fmt(p.N)}]</b>], note: "← un sommet parmi ceux de l’entité", cle: actif!, nature: "G", vers: "gauche", dit: `${anc.type} de ${anc.total} sommets ; sommet numéro ${anc.rang} : ${fmt(p.E)}, ${fmt(p.N)}.` },
          scrProjet(m[1] as CoucheId),
          identite(p),
        ],
        symbole: () => (anc.type === "Polygon" ? "un sommet du contour · remplissage : hachure" : "un sommet du tracé · symbole : trait"),
      };
    }
  }
  // Par défaut (ou couche relief) : la cellule du raster sous la sonde.
  const c = cellule(sonde.E, sonde.N) ?? { i: 0, j: 0, altitude: 0 };
  const p = { E: REGION.xmin + (c.i + 0.5) * relief.pas, N: REGION.ymax - (c.j + 0.5) * relief.pas };
  void sel;
  return {
    cle: "cellule",
    nom: <><b>cellule ({c.i}, {c.j})</b><span>relief · une cellule</span></>,
    p,
    etages: [
      { nom: "données", etat: "passe", lignes: [<b data-n="G">colonne {c.i}, rangée {c.j}</b>, <>valeur <b data-n="D">{c.altitude}</b>{" "}m</>], note: "← une matrice : des indices, pas de sommets", cle: "cellule", nature: "D", vers: "gauche", dit: `Cellule colonne ${c.i}, rangée ${c.j}, valeur ${c.altitude} mètres.` },
      { nom: "SCR de la couche", etat: "passe", lignes: [<b data-n="S">EPSG:{PROJET.epsg}</b>, `origine ${nb(REGION.xmin)} ; ${nb(REGION.ymax)}`, `pas de ${relief.pas} m`], note: "E = origine + (colonne + ½) × pas", cle: "scr-relief", nature: "S", vers: "gauche", dit: `Raster géoréférencé : origine ${REGION.xmin}, ${REGION.ymax}, pas de ${relief.pas} mètres.` },
      { nom: "projection", etat: "passe", lignes: [<>E <b data-n="G">{nb(p.E)}</b>{" "}m</>, <>N <b data-n="G">{nb(p.N)}</b>{" "}m</>], note: "centre de la cellule, déjà dans le SCR du projet", cle: "projet", nature: "S", vers: "bas", dit: `Centre de la cellule : E ${fmt(p.E)}, N ${fmt(p.N)}.` },
    ],
    symbole: (v) => (v ? `une nuance de gris sur ${nb(relief.pas * v.k, 1)} × ${nb(relief.pas * v.k, 1)} px` : "une nuance de gris"),
  };
}

const SONDE0 = { E: 331700, N: 5186300 }; // le cap Diamant

export function Exp3() {
  const { lier, lierPrefixe, epingler, actif } = useFil();
  const { etat, ordre, basculer, deplacer } = useCouches();
  const [sel, setSel] = useState<CoucheId>("stations");
  const [rx, setRx] = useState<Record<CoucheId, boolean>>({ relief: false, eau: false, routes: false, lieux: false, stations: false });
  const [sonde, setSonde] = useState(SONDE0);
  const [v, setV] = useState<Vue | null>(null);

  useEffect(() => {
    epingler("e-stations-2");
    return () => curseur.poser(null);
  }, [epingler]);
  // La barre d'état lit la position de la sonde : c'est le curseur du canevas.
  useEffect(() => {
    curseur.poser(sonde);
  }, [sonde]);

  // Radiographie : à l'échelle régionale, les sommets se touchent. On n'en marque qu'un tous les 15 px, et on le dit.
  const rxEau = useMemo(() => (v && rx.eau ? sommets([...region.eau.flatMap((p) => p.anneaux), ...rivieres.flatMap((r) => r.lignes)], v) : null), [rx.eau, v]);
  const rxRoutes = useMemo(() => (v && rx.routes ? sommets(routesT.flatMap((r) => r.lignes), v) : null), [rx.routes, v]);
  const unSur = (r: Sommets | null) => (r && r.vus < r.total ? ` · 1 sur ${Math.round(r.total / r.vus)} marqué` : "");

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
  const suivi = useMemo(() => suivre(actif, sonde, sel), [actif, sonde, sel]);
  const etages: Etage[] = [...suivi.etages, ...etagesEcran(v, suivi.p, { cle: suivi.cle, symbole: suivi.symbole(v) })];

  return (
    <>
      <Enonce titre={EXPERIENCES[3].titre} nom="carte">
        {visibles.length === 0
          ? "aucune couche visible : rien à dessiner."
          : `${visibles.map((id) => COURT[id]).join(" + ")} — ${visibles.length} couche${visibles.length > 1 ? "s" : ""}, dessinée${visibles.length > 1 ? "s" : ""} de bas en haut.`}
        {masquees.length > 0 && ` Le relief, opaque, masque ${masquees.map((id) => COURT[id]).join(", ")}.`}
      </Enonce>

      <div className="an-cols an-cols--3">
        <Partie i={0} titre="liste des couches" sous="le haut au-dessus">
          <ol className="an-couches" aria-label="Couches, de celle du dessus à celle du dessous">
            {pile.map((id, k) => {
              const co = COUCHE[id];
              const pref = id === "relief" ? "cellule" : `e-${id}-`;
              return (
                <li key={id} className="an-couche" data-sel={sel === id ? "" : undefined} data-cachee={etat[id].visible ? undefined : ""} {...lierPrefixe(pref)}>
                  <div className="an-couche__l1">
                    <input type="checkbox" checked={etat[id].visible} onChange={() => basculer(id)} aria-label={`Afficher la couche ${co.nom}`} />
                    <button className="an-couche__nom" aria-pressed={sel === id} onClick={() => choisir(id)} title={`${co.nom} : ouvrir la table de cette couche`} aria-label={co.nom}>
                      {COURT[id]}
                    </button>
                    <span className="an-couche__scr" data-n="S" tabIndex={0} {...lier(`scr-${id}`, { nature: "S" })} aria-label={`SCR de la couche : EPSG ${SCR_COUCHE[id]}`}>
                      EPSG:{SCR_COUCHE[id]}
                    </span>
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
                      ↳{" "}
                      {id === "relief"
                        ? "agrégé ×16 : cellules de 4,8 km"
                        : id === "lieux" || id === "stations"
                          ? `${nb(SOMMETS[id])} sommets, un par point`
                          : `${nb(SOMMETS[id])} sommets${unSur(id === "eau" ? rxEau : rxRoutes)}`}
                    </div>
                  )}
                </li>
              );
            })}
          </ol>
          <div className="an-notes">
            <p>{c.description}</p>
          </div>
        </Partie>

        <Partie i={1} titre="table d’attributs" sous={sel === "relief" ? `${COURT[sel]} · pas de table : une matrice` : `${COURT[sel]} · ${nb(TABLES[sel].lignes.length)} entités · ${TABLES[sel].champs.length} champs`}>
          {sel === "relief" ? <Matrice sonde={sonde} surTouche={deplacerSonde} /> : <TableAttributs couche={sel} suivie={suivi.cle} />}
          <div className="an-notes an-notes--pied">
            <p className="an-notes__suite">{c.modele === "matriciel" ? NOTIONS_COUCHES.matriciel : NOTIONS_COUCHES.vectoriel}</p>
            <p className="an-notes__suite">{NOTIONS_COUCHES.superposition}</p>
          </div>
        </Partie>

        <Partie i={2} titre="canevas" sous="dessiné de bas en haut">
          <Rendu3 etat={etat} ordre={ordre} rx={rx} rxEau={rxEau?.d ?? ""} rxRoutes={rxRoutes?.d ?? ""} sel={sel} sonde={sonde} setSonde={setSonde} surTouche={deplacerSonde} choisir={choisir} surVue={setV} suivie={suivi.cle} />
          <Sonde sonde={sonde} pile={pile} etat={etat} />
        </Partie>
      </div>

      <Chaine entite={suivi.nom} etages={etages} />

      <BarreEtat v={v} repli={sonde} niveau={masquees.length ? "alerte" : "ok"}>
        <b>{masquees.length ? "ordre d’affichage : le relief, opaque, masque ce qui est dessiné avant lui" : `${visibles.length} couche${visibles.length > 1 ? "s" : ""}, un seul SCR de projet : elles se superposent`}</b>
      </BarreEtat>
    </>
  );
}

// ───────────────────────────────────────────── table d'attributs

function TableAttributs({ couche, suivie }: { couche: Exclude<CoucheId, "relief">; suivie: string }) {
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
                <tr key={i} tabIndex={i === courant ? 0 : -1} data-suivie={suivie === cle ? "" : undefined} {...lier(cle, { nature: "G" })} onClick={() => { setRang(i); epingler(cle); }} onFocusCapture={() => { setRang(i); epingler(cle); }}>
                  {l.map((v, k) => (
                    <td key={k} data-n={t.champs[k].n} className={t.champs[k].num ? "an-num" : undefined}>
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
      <p>identifier · sous le curseur, couche par couche</p>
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
  /** Marques de sommets déjà échantillonnées (radiographie). */
  rxEau: string;
  rxRoutes: string;
  sel: CoucheId;
  sonde: { E: number; N: number };
  setSonde: (s: { E: number; N: number }) => void;
  surTouche: (e: KeyboardEvent) => void;
  choisir: (id: CoucheId, cle?: string) => void;
  surVue: (v: Vue | null) => void;
  /** Clé de l'entité que la chaîne de rendu suit. */
  suivie: string;
}

function Rendu3({ etat, ordre, rx, rxEau, rxRoutes, sel, sonde, setSonde, surTouche, choisir, surVue, suivie }: PropsRendu) {
  const [ref, t] = useTaille<HTMLDivElement>();
  const W = t.largeur, H = t.hauteur;
  const fs = usePolice(ref, W);
  const v = useMemo(() => (W && H ? vue(REGION, W, H, "contain") : null), [W, H]);
  const { lier } = useFil();
  // Le canevas dit à la chaîne et à la barre d'état quelle vue il affiche.
  useEffect(() => {
    surVue(v);
  }, [v, surVue]);
  const bouger = (e: PointerEvent<HTMLDivElement>) => {
    if (!v) return;
    const r = e.currentTarget.getBoundingClientRect();
    const p = v.inv(e.clientX - r.left, e.clientY - r.top);
    if (p.E > REGION.xmin && p.E < REGION.xmax && p.N > REGION.ymin && p.N < REGION.ymax) setSonde(p);
  };
  const sx = v ? v.x(sonde.E) : 0, sy = v ? v.y(sonde.N) : 0;
  return (
    <div className="an-carte an-carte--region" ref={ref} tabIndex={0} role="application" aria-label="Carte de la région de Québec. Flèches : déplacer la sonde (Maj : dix cellules)." aria-describedby="an-sonde" onPointerMove={bouger} onPointerDown={bouger} onKeyDown={surTouche}>
      {v && <Couches v={v} fs={fs} etat={etat} ordre={ordre} rx={rx} rxEau={rxEau} rxRoutes={rxRoutes} sel={sel} choisir={choisir} suivie={suivie} />}
      {v && (
        <svg className="an-carte__sonde" width={W} height={H} aria-hidden="true">
          <path className="an-reticule" d={`M${sx} ${v.y(REGION.ymax)}V${sy - 9}M${sx} ${sy + 9}V${v.y(REGION.ymin)}M${v.x(REGION.xmin)} ${sy}H${sx - 9}M${sx + 9} ${sy}H${v.x(REGION.xmax)}`} />
          <rect className="an-reticule__cellule" x={sx - 6} y={sy - 6} width={12} height={12} {...(sel === "relief" ? lier("cellule", { ancre: "centre", nature: "D" }) : {})} />
        </svg>
      )}
    </div>
  );
}

interface Sommets {
  d: string;
  vus: number;
  total: number;
}
/** Marques de sommets : un petit carré par sommet, à condition qu'il soit à au moins `ecart` px du précédent marqué. */
function sommets(ts: Trace[], v: Vue, ecart = 15, c = 3): Sommets {
  let d = "", vus = 0, total = 0;
  const h = c / 2;
  for (const t of ts) {
    let px = -1e9, py = -1e9;
    for (let i = 0; i < t.length; i += 2) {
      total++;
      const x = v.x(t[i]), y = v.y(t[i + 1]);
      if (Math.abs(x - px) + Math.abs(y - py) < ecart) continue;
      d += `M${(x - h).toFixed(1)} ${(y - h).toFixed(1)}h${c}v${c}h${-c}z`;
      px = x;
      py = y;
      vus++;
    }
  }
  return { d, vus, total };
}

const Couches = memo(function Couches({ v, fs, etat, ordre, rx, rxEau, rxRoutes, sel, choisir, suivie }: { v: Vue; fs: number } & Pick<PropsRendu, "etat" | "ordre" | "rx" | "rxEau" | "rxRoutes" | "sel" | "choisir" | "suivie">) {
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
  const sEau = rxEau, sRoutes = rxRoutes;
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
          <path key={i} d={d} fill={`url(#${hid})`} fillRule="evenodd" className="an-eau an-ent" {...ent("eau", i, pt(ANCRES.eau[i].xy))} />
        ))}
        {g.rivieres.map((d, i) => {
          const k = region.eau.length + i;
          return (
            <g key={k} className="an-ent" {...ent("eau", k, pt(ANCRES.eau[k].xy))}>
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
          <g key={i} className="an-ent" {...ent("routes", i, pt(ANCRES.routes[i].xy))}>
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
      {(() => {
        // Le sommet que la chaîne de rendu suit, pour une ligne ou un polygone : on le montre.
        const m = /^e-(routes|eau)-(\d+)$/.exec(suivie);
        const anc = m ? (m[1] === "routes" ? ANCRES.routes[+m[2]] : ANCRES.eau[+m[2]]) : null;
        return anc && etat[m![1] as CoucheId].visible ? <Carre x={v.x(anc.xy[0])} y={v.y(anc.xy[1])} c={9} className="an-suivi" /> : null;
      })()}
      <BarreEchelle v={v} x={v.x(REGION.xmin) + 10} y={v.y(REGION.ymin) - 10} />
    </svg>
  );
});
