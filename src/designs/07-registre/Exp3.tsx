/**
 * Page III — une carte, des couches.
 *
 * Une carte composée uniquement de caractères. Le fleuve est son nom, répété
 * et découpé par ses rives ; les routes sont leurs numéros ; le relief est une
 * matrice de nombres dont la graisse suit l’altitude — ce qu’un raster est
 * réellement ; les lieux sont leurs noms, les stations leurs valeurs.
 * Un mot commence là où se trouve ce qu’il nomme.
 *
 * Lire, c’est se déplacer : le signe « + » est un point de lecture qui traverse
 * les couches visibles et en rapporte les attributs dans la marge.
 */
import { memo, useId, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { COUCHES, EXPERIENCES, GENRE_LIEU, NOTIONS_COUCHES, degres, distanceLisible, ligneStation, metres, nb, type CoucheId } from "../../core/content";
import { ATTRIBUTION, REGION, chemin, grilleRelief, lieuProche, planEau, region, relief, riviereProche, routeProche, stationProche, stationVQ, stations, vue, type Lieu, type Trace, type Vue } from "../../core/geo";
import { depuisPlan } from "../../core/geodesy";
import { pasClavier, useCouches, useTaille } from "../../core/hooks";
import { adoucir, cheminDoux, corps, distanceTrace, longueur, sensLecture, type PageProps } from "./util";

const borne = (x: number, a: number, b: number) => Math.max(a, Math.min(b, x));
const minuscule = (nom: string) => nom.replace(/^(Lac|Rivière|Fleuve|Bassin|Étang)\b/, (m) => m.toLocaleLowerCase("fr"));
/** Axe du fleuve, de Neuville à Saint-François : l’angle des lignes de texte qui le remplissent. */
const AXE = (() => { const a = stations[0], b = stations[stations.length - 1]; return (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI; })();

interface CoucheProps { v: Vue; petit: number; uid: string }

// ───────────────────────────────────────────── relief : une matrice de nombres
function facteurRelief(v: Vue, petit: number) { return relief.pas * 8 * v.k >= petit * 1.9 ? 8 : relief.pas * 16 * v.k >= petit * 1.9 ? 16 : 32; }
const graisseAlt = (alt: number) => Math.round(100 + 800 * Math.pow(borne(alt / 640, 0, 1), 1.25));

const Relief = memo(function Relief({ v, petit }: CoucheProps) {
  const g = grilleRelief(facteurRelief(v, petit));
  const rangees = [];
  for (let j = 0; j < g.ny; j++) {
    const y = v.y(REGION.ymax - (j + 0.5) * g.pas) + petit * 0.36;
    const cases = [];
    for (let i = 0; i < g.nx; i++) {
      const alt = Math.round(g.v[j * g.nx + i]);
      cases.push(
        <tspan key={i} x={(v.x(REGION.xmin + (i + 0.5) * g.pas)).toFixed(1)} style={{ fontWeight: graisseAlt(alt) }}>
          {alt < 0 ? "−" + -alt : alt}
        </tspan>,
      );
    }
    rangees.push(<text key={j} y={y.toFixed(1)}>{cases}</text>);
  }
  return (
    <g fontSize={petit} textAnchor="middle" style={{ fontStretch: "62%", fontVariantNumeric: "tabular-nums" }}>
      {rangees}
    </g>
  );
});

// ───────────────────────────────────────────── eau : des noms découpés par les rives
const Eau = memo(function Eau({ v, petit, uid }: CoucheProps) {
  const c = petit * 1.02, interligne = c * 1.16;
  const fleuve = region.eau[0];
  const dFleuve = useMemo(() => chemin(fleuve.anneaux, v, true), [v, fleuve]);
  const cx = v.largeur / 2, cy = v.hauteur / 2, diag = Math.hypot(v.largeur, v.hauteur);
  const motif = "fleuve Saint-Laurent    ";
  const rep = Math.ceil(diag / (c * 10.2)) + 2;
  const lignesFleuve = [];
  for (let k = 0; k * interligne < diag; k++) lignesFleuve.push(k);

  const lacs = useMemo(() => region.eau.slice(1).map((p, n) => {
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    const a = p.anneaux[0];
    for (let i = 0; i < a.length; i += 2) { const x = v.x(a[i]), y = v.y(a[i + 1]); x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    return { n, d: chemin(p.anneaux, v, true), x0, x1, y0, y1, nom: minuscule(p.nom ?? "eau") };
  }), [v]);

  const cours = useMemo(() => {
    const out: { cle: string; d: string; txt: string }[] = [];
    for (const r of region.rivieres) {
      if (!r.nom) continue;
      const gardes: Trace[] = [];
      for (const l of r.lignes.slice().sort((a, b) => longueur(b) - longueur(a))) {
        if (longueur(l) < 3800 || gardes.length >= 2) break;
        const m = Math.floor(l.length / 4) * 2;
        if (gardes.some((gd) => distanceTrace(l[m], l[m + 1], gd) < 900)) continue;
        gardes.push(l);
      }
      gardes.forEach((l, k) => {
        const px = longueur(l) * v.k, nom = minuscule(r.nom) + "      ";
        out.push({ cle: r.nom + k, d: cheminDoux(sensLecture(adoucir(l, 1300, 3)), v), txt: nom.repeat(Math.max(1, Math.round(px / (c * 0.5 * nom.length)))) });
      });
    }
    return out;
  }, [v, c]);

  return (
    <g fontSize={c} style={{ fontStyle: "italic", whiteSpace: "pre" }}>
      <defs>
        <clipPath id={uid + "fl"}><path d={dFleuve} clipRule="evenodd" /></clipPath>
        {lacs.map((l) => <clipPath key={l.n} id={uid + "lac" + l.n}><path d={l.d} clipRule="evenodd" /></clipPath>)}
        {cours.map((r, k) => <path key={k} id={uid + "riv" + k} d={r.d} />)}
      </defs>
      <g className="d-registre__bleu">
        <g clipPath={`url(#${uid}fl)`}>
          <g transform={`rotate(${-AXE} ${cx} ${cy})`} style={{ fontWeight: 600 }}>
            {lignesFleuve.map((k) => (
              <text key={k} x={cx - diag / 2 - ((k * 4.3) % 10.2) * c} y={cy - diag / 2 + k * interligne} xmlSpace="preserve">{motif.repeat(rep)}</text>
            ))}
          </g>
        </g>
        {lacs.map((l) => {
          const n = Math.max(1, Math.ceil((l.y1 - l.y0) / (c * 1.15)));
          const motifLac = l.nom + "  ";
          const r = Math.ceil((l.x1 - l.x0) / (c * 0.46 * motifLac.length)) + 2;
          return (
            <g key={l.n} clipPath={`url(#${uid}lac${l.n})`} style={{ fontWeight: 700, fontStretch: "70%" }}>
              {Array.from({ length: n + 1 }, (_, k) => (
                <text key={k} x={l.x0 - ((k * 2.3) % 5) * c} y={l.y0 + (k + 0.8) * c * 1.15} xmlSpace="preserve">{motifLac.repeat(r)}</text>
              ))}
            </g>
          );
        })}
      </g>
      <g className="d-registre__bleu-net d-registre__halo-fin" style={{ fontWeight: 600, letterSpacing: "0.04em" }}>
        {cours.map((r, k) => (
          <text key={k} dy={c * 0.34} xmlSpace="preserve">
            <textPath href={`#${uid}riv${k}`} startOffset={c}>{r.txt}</textPath>
          </text>
        ))}
      </g>
    </g>
  );
});

// ───────────────────────────────────────────── routes : leurs numéros, à la file
const Routes = memo(function Routes({ v, petit, uid }: CoucheProps) {
  const lignes = useMemo(() => {
    const out: { cle: string; d: string; txt: string; num: boolean }[] = [];
    for (const r of region.routes) {
      if (r.classe === "secondaire" || (r.classe === "autoroute" && !r.ref)) continue;
      const num = !!r.ref;
      const gardes: Trace[] = [];
      for (const l of r.lignes.slice().sort((a, b) => longueur(b) - longueur(a))) {
        const lg = longueur(l);
        if (lg < (num ? 2600 : 3000)) break;
        // les deux chaussées d’une autoroute donneraient deux textes superposés : on écarte
        // toute ligne dont l’essentiel longe déjà une ligne retenue
        let proches = 0, total = 0;
        for (let i = 0; i < l.length; i += 4) { total++; if (gardes.some((gd) => distanceTrace(l[i], l[i + 1], gd) < 420)) proches++; }
        if (total && proches / total > 0.45) continue;
        gardes.push(l);
      }
      gardes.forEach((l, k) => {
        const px = longueur(l) * v.k;
        const motif = num ? r.ref + "    ·    " : "·";
        const n = num ? Math.max(1, Math.round(px / (petit * (r.ref.length * 0.62 + 3.6)))) : Math.max(2, Math.floor(px / (petit * 1.25)));
        out.push({ cle: r.nom + r.ref + k, d: cheminDoux(sensLecture(adoucir(l, num ? 1400 : 900, 3)), v), txt: num ? motif.repeat(n).trimEnd().replace(/·$/, "").trimEnd() : motif.repeat(n), num });
      });
    }
    return out;
  }, [v, petit]);
  return (
    <g fontSize={petit} style={{ whiteSpace: "pre" }}>
      <defs>{lignes.map((l, k) => <path key={k} id={uid + "rt" + k} d={l.d} />)}</defs>
      {lignes.map((l, k) =>
        l.num ? (
          <text key={k} dy={petit * 0.36} className="d-registre__halo-fin" fontSize={petit * 1.1} xmlSpace="preserve" style={{ fontWeight: 900, fontStretch: "112%", fontVariantNumeric: "tabular-nums" }}>
            <textPath href={`#${uid}rt${k}`} startOffset={petit * 0.8}>{l.txt}</textPath>
          </text>
        ) : (
          <text key={k} dy={petit * 0.3} style={{ fontWeight: 600, letterSpacing: "0.92em" }}>
            <textPath href={`#${uid}rt${k}`}>{l.txt}</textPath>
          </text>
        ),
      )}
    </g>
  );
});

// ───────────────────────────────────────────── lieux et stations : des mots et des valeurs à leur place
interface Etiquette { cle: string; txt: string; x: number; y: number; ancre: "start" | "end" | "middle"; corps: number; graisse: number; chasse: number; capitales: boolean; lieu?: Lieu }
interface Boite { x0: number; y0: number; x1: number; y1: number }
const croise = (a: Boite, b: Boite) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;

/**
 * Compose les valeurs des stations puis les noms de lieux. Un mot commence (ou finit) là où
 * se trouve ce qu’il nomme ; s’il gêne un mot plus important, il passe sous le point, et un
 * nom de troisième rang qui ne trouve aucune place est laissé de côté.
 */
function composer(v: Vue, petit: number) {
  const prises: Boite[] = [];
  const boite = (x: number, y: number, w: number, h: number, ancre: Etiquette["ancre"]): Boite => {
    const x0 = ancre === "start" ? x : ancre === "end" ? x - w : x - w / 2;
    return { x0: x0 - 3, x1: x0 + w + 3, y0: y - h - 1, y1: y + h * 0.2 + 1 };
  };
  const cStation = petit * 1.75;
  const vals = stations.map((s) => {
    const x = v.x(s.x), y = v.y(s.y), w = cStation * 2.45;
    const ancre: Etiquette["ancre"] = x + w > v.largeur - 4 ? "end" : "start";
    prises.push(boite(x, y, w, cStation * 0.74, ancre));
    return { s, x, y, ancre };
  });
  const noms: Etiquette[] = [];
  for (const l of region.lieux) {
    if (l.rang > 3) continue;
    const cap = l.rang <= 2;
    const cps = l.rang === 1 ? petit * 2.5 : l.rang === 2 ? petit * 1.9 : petit * (1 + 0.42 * Math.sqrt((l.population ?? 0) / 80000));
    const graisse = l.rang === 1 ? 900 : l.rang === 2 ? 800 : 640, chasse = l.rang === 1 ? 112 : l.rang === 2 ? 100 : 82;
    const w = l.nom.length * cps * (cap ? 0.7 : 0.53) * (chasse / 100) * (cap ? 1.06 : 1);
    const h = cps * 0.76;
    const x = v.x(l.x), y = v.y(l.y);
    const essais: { a: Etiquette["ancre"]; dy: number }[] = l.rang === 1
      ? [{ a: "end", dy: 0 }, { a: "start", dy: 0 }]
      : [{ a: "start", dy: 0 }, { a: "end", dy: 0 }, { a: "start", dy: h + 3 }, { a: "end", dy: h + 3 }, { a: "middle", dy: h + 3 }, { a: "middle", dy: -3 }];
    let choisi: { a: Etiquette["ancre"]; dy: number } | null = null;
    for (const e of essais) {
      const b = boite(x, y + e.dy, w, h, e.a);
      if (b.x0 < 2 || b.x1 > v.largeur - 2 || b.y0 < 2 || b.y1 > v.hauteur - 2) continue;
      if (prises.some((p) => croise(p, b))) continue;
      choisi = e;
      prises.push(b);
      break;
    }
    if (!choisi) { if (l.rang > 2) continue; choisi = essais[0]; prises.push(boite(x, y, w, h, choisi.a)); }
    noms.push({ cle: l.nom, txt: cap ? l.nom.toLocaleUpperCase("fr") : l.nom, x, y: y + choisi.dy, ancre: choisi.a, corps: cps, graisse, chasse, capitales: cap, lieu: l });
  }
  return { vals, noms, cStation };
}

const Lieux = memo(function Lieux({ noms, lu }: { noms: Etiquette[]; lu: string | null }) {
  return (
    <g className="d-registre__halo">
      {noms.map((n) => (
        <text key={n.cle} x={n.x.toFixed(1)} y={n.y.toFixed(1)} textAnchor={n.ancre} fontSize={n.corps} style={{ fontWeight: lu === n.cle ? 900 : n.graisse, fontStretch: (lu === n.cle ? Math.min(125, n.chasse + 22) : n.chasse) + "%", letterSpacing: n.capitales ? "0.05em" : "0" }}>
          {n.txt}
        </text>
      ))}
    </g>
  );
});

const Stations = memo(function Stations({ vals, c, lu }: { vals: ReturnType<typeof composer>["vals"]; c: number; lu: string | null }) {
  return (
    <g className="d-registre__rouge-net d-registre__halo" fontSize={c} style={{ fontVariantNumeric: "tabular-nums" }}>
      {vals.map(({ s, x, y, ancre }) => (
        <text key={s.id} x={x.toFixed(1)} y={y.toFixed(1)} textAnchor={ancre} style={{ fontWeight: 900, fontStretch: lu === s.id ? "125%" : "100%" }}>
          {nb(s.niveau, 2)}
        </text>
      ))}
    </g>
  );
});

// ───────────────────────────────────────────── la page
const SOUS: Record<CoucheId, string> = {
  relief: "",
  eau: "son nom, découpé par ses rives",
  routes: "leurs numéros, à la file",
  lieux: "un nom commence où le lieu se trouve",
  stations: "une valeur, là où elle a été lue",
};

export function Exp3({ u }: PageProps) {
  const { etat, basculer } = useCouches();
  const [ref, { largeur: Wb, hauteur: Hb }] = useTaille<HTMLDivElement>();
  const { petit } = corps(u);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const [curseur, setCurseur] = useState({ E: stationVQ.x, N: stationVQ.y });

  // la carte occupe le plus grand rectangle 3:2 de la scène, moins deux lignes de légende
  const reserve = petit * 3.1;
  const k = Wb > 0 ? Math.max(0, Math.min(Wb / (REGION.xmax - REGION.xmin), (Hb - reserve) / (REGION.ymax - REGION.ymin))) : 0;
  const W = (REGION.xmax - REGION.xmin) * k, H = (REGION.ymax - REGION.ymin) * k;
  const v = useMemo(() => (W > 10 ? vue(REGION, W, H, "contain") : null), [W, H]);
  const compo = useMemo(() => (v ? composer(v, petit) : null), [v, petit]);

  // ── le point de lecture
  const raf = useRef(0);
  const bouger = (e: PointerEvent<SVGSVGElement>) => {
    if (!v) return;
    const r = e.currentTarget.getBoundingClientRect();
    const p = v.inv(e.clientX - r.left, e.clientY - r.top);
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => setCurseur({ E: borne(p.E, REGION.xmin + 1, REGION.xmax - 1), N: borne(p.N, REGION.ymin + 1, REGION.ymax - 1) }));
  };
  const clavier = (e: KeyboardEvent) => {
    const p = pasClavier(e, 600);
    if (!p) return;
    e.preventDefault();
    setCurseur((c) => ({ E: borne(c.E + p.dx, REGION.xmin + 1, REGION.xmax - 1), N: borne(c.N - p.dy, REGION.ymin + 1, REGION.ymax - 1) }));
  };

  // ── ce que le point de lecture traverse
  const lu = useMemo(() => {
    const { E, N } = curseur;
    const f = v ? facteurRelief(v, petit) : 8, g = grilleRelief(f);
    const ci = borne(Math.floor((E - REGION.xmin) / g.pas), 0, g.nx - 1), cj = borne(Math.floor((REGION.ymax - N) / g.pas), 0, g.ny - 1);
    const eau = planEau(E, N), riv = riviereProche(E, N), route = routeProche(E, N), lieu = lieuProche(E, N, 3), st = stationProche(E, N);
    const geo = depuisPlan({ E, N });
    return { f, g, ci, cj, alt: Math.round(g.v[cj * g.nx + ci]), eau, riv, route, lieu, st, geo };
  }, [curseur, v, petit]);
  const g0 = lu.g;
  const lieuLu = etat.lieux.visible && lu.lieu.distance < 2600 ? lu.lieu.lieu.nom : null;
  const stationLue = etat.stations.visible && lu.st.distance < 2600 ? lu.st.station.id : null;

  const note: Record<CoucheId, { valeur: string; detail: string }> = {
    relief: { valeur: `${lu.alt < 0 ? "−" + -lu.alt : lu.alt} m`, detail: `colonne ${lu.ci + 1}, rangée ${lu.cj + 1} de ${g0.nx} × ${g0.ny} nombres — chacun est la moyenne de ${nb(lu.f * lu.f)} cellules de ${relief.pas} m` },
    eau: lu.eau
      ? { valeur: lu.eau.nom ?? "plan d’eau sans nom", detail: `polygone — ${nb(lu.eau.km2, lu.eau.km2 < 10 ? 2 : 0)} km² dans le cadre` }
      : lu.riv && lu.riv.distance < 1500
        ? { valeur: lu.riv.riviere.nom, detail: `ligne — ${nb(lu.riv.riviere.km, 0)} km, à ${distanceLisible(lu.riv.distance)}` }
        : { valeur: "terre ferme", detail: "aucune entité sous le point de lecture" },
    routes: lu.route && lu.route.distance < 2500
      ? { valeur: lu.route.route.nom, detail: `${lu.route.route.ref ? "numéro " + lu.route.route.ref + " — " : ""}${lu.route.route.classe}, ${nb(lu.route.route.km, 0)} km de chaussées, à ${distanceLisible(lu.route.distance)}` }
      : { valeur: "aucune route", detail: "rien à moins de 2,5 km" },
    lieux: { valeur: lu.lieu.lieu.nom, detail: `${GENRE_LIEU[lu.lieu.lieu.genre]}${lu.lieu.lieu.population ? ", " + nb(lu.lieu.lieu.population) + " hab." : ""}, à ${distanceLisible(lu.lieu.distance)}` },
    stations: { valeur: `${ligneStation(lu.st.station).niveau_m} m — ${lu.st.station.nom}`, detail: `${ligneStation(lu.st.station).date_heure}, rive ${lu.st.station.rive}, à ${distanceLisible(lu.st.distance)}` },
  };
  const g = lu.g;
  const cx = v ? v.x(curseur.E) : 0, cy = v ? v.y(curseur.N) : 0;

  return (
    <div className="d-registre__p d-registre__p3">
      <header className="d-registre__tete">
        <h2 className="d-registre__titre">
          <span>III</span> {EXPERIENCES[3].titre}
        </h2>
        <p className="d-registre__chapo">{EXPERIENCES[3].idee}</p>
      </header>

      <div className="d-registre__scene d-registre__carte" ref={ref}>
        {v && compo && (
          <div
            className="d-registre__carte-cadre"
            style={{ width: W, height: H }}
            tabIndex={0}
            role="application"
            data-clavier=""
            aria-label="Carte typographique de la région de Québec. Les flèches déplacent le point de lecture de 600 m (Maj : 6 km) ; la note marginale décrit ce qu’il traverse."
            aria-describedby={uid + "note"}
            onKeyDown={clavier}
          >
            <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} onPointerMove={bouger} onPointerDown={bouger} aria-hidden="true">
              {etat.relief.visible && <Relief v={v} petit={petit} uid={uid} />}
              {etat.eau.visible && <Eau v={v} petit={petit} uid={uid} />}
              {etat.routes.visible && <Routes v={v} petit={petit} uid={uid} />}
              {etat.lieux.visible && <Lieux noms={compo.noms} lu={lieuLu} />}
              {etat.stations.visible && <Stations vals={compo.vals} c={compo.cStation} lu={stationLue} />}
              {/* le point de lecture, et la cellule qu’il désigne */}
              <g className="d-registre__halo" pointerEvents="none">
                {etat.relief.visible && (
                  <text x={v.x(REGION.xmin + (lu.ci + 0.5) * g.pas)} y={v.y(REGION.ymax - (lu.cj + 0.5) * g.pas) + petit * 0.36} textAnchor="middle" fontSize={petit} style={{ fontWeight: 900, fontStretch: "100%", fontVariantNumeric: "tabular-nums", textDecoration: "underline" }}>
                    {lu.alt < 0 ? "−" + -lu.alt : lu.alt}
                  </text>
                )}
                <text x={cx} y={cy + petit * 0.76} textAnchor="middle" fontSize={petit * 2.2} style={{ fontWeight: 500 }}>+</text>
              </g>
            </svg>
          </div>
        )}
        <p className="d-registre__legende" style={{ maxWidth: W || undefined }}>
          {NOTIONS_COUCHES.vectoriel} {ATTRIBUTION}
        </p>
      </div>

      <div className="d-registre__colophon d-registre__colophon3">
        <ul className="d-registre__couches" aria-label="Couches">
          {COUCHES.slice().reverse().map((c) => (
            <li key={c.id}>
              <button type="button" aria-pressed={etat[c.id].visible} data-couche={c.id} onClick={() => basculer(c.id)}>
                <span className="d-registre__mot">{c.nom}</span>
                <span className="d-registre__sous">
                  {c.id === "relief" ? NOTIONS_COUCHES.matriciel : <>{c.modele}, {c.geometrie} — {SOUS[c.id]}</>}
                </span>
              </button>
              <p className="d-registre__lu" data-masque={etat[c.id].visible ? undefined : ""}>
                {etat[c.id].visible ? (
                  <>
                    <b>{note[c.id].valeur}</b> <span>{note[c.id].detail}</span>
                  </>
                ) : (
                  <span>couche retirée de la page</span>
                )}
              </p>
            </li>
          ))}
        </ul>
        <p className="d-registre__position" id={uid + "note"} aria-live="polite">
          <b>+</b> point de lecture : E {metres(Math.round(curseur.E))}, N {metres(Math.round(curseur.N))} — {degres(lu.geo.lat, "lat", 3)}, {degres(lu.geo.lon, "lon", 3)}
          <span className="d-registre__hors-ecran">
            . {COUCHES.filter((c) => etat[c.id].visible).map((c) => `${c.nom} : ${note[c.id].valeur}, ${note[c.id].detail}`).join(". ")}
          </span>
        </p>
      </div>

    </div>
  );
}
