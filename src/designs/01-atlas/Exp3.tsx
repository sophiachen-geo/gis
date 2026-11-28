/** Planche III — la région, couche d’encre par couche d’encre ; la légende commande l’impression. */
import { useMemo, useState } from "react";
import { COUCHE, COUCHES, GENRE_LIEU, NOTIONS_COUCHES, degres, dms, ligneStation, nb, type CoucheId } from "../../core/content";
import {
  ATTRIBUTION, REGION, altitude, cellule, chemin, cheminEau, grilleRelief, ombrage, planEau, region, relief, riviereProche, routeProche, stations,
  type Lieu, type PlanEau, type Riviere, type Route, type Station, type Vue,
} from "../../core/geo";
import { depuisPlan, SCR } from "../../core/geodesy";
import { useCouches } from "../../core/hooks";
import { Cadre, EchelleGraphique, Planche, typo, amorcesGeo, carroyagePlan, echelleNominale, fenetre, pasRond, surTrace, useAtlas, useCadre, type ReticuleLecture } from "./commun";
import { AXE_AMONT, AXE_AVAL, courbe, tient } from "./hydro";

// ───────────────────────────────────────────── teintes hypsométriques
const TEINTES: { max: number; rgb: [number, number, number] }[] = [
  { max: 10, rgb: [214, 230, 201] },
  { max: 50, rgb: [226, 237, 208] },
  { max: 100, rgb: [238, 242, 214] },
  { max: 150, rgb: [246, 241, 210] },
  { max: 250, rgb: [246, 231, 192] },
  { max: 400, rgb: [239, 216, 170] },
  { max: 550, rgb: [228, 198, 150] },
  { max: Infinity, rgb: [214, 178, 132] },
];
const css = (c: [number, number, number]) => `rgb(${c[0]} ${c[1]} ${c[2]})`;
let hypso: string | null = null;
/** Image matricielle du relief : une teinte par classe d’altitude, modulée par l’ombrage. Une cellule = un pixel. */
function imageHypso(): string {
  if (hypso) return hypso;
  const g = grilleRelief(1);
  const sh = ombrage(g, 315, 45, 3);
  const cv = document.createElement("canvas");
  cv.width = g.nx;
  cv.height = g.ny;
  const ctx = cv.getContext("2d")!;
  const img = ctx.createImageData(g.nx, g.ny);
  for (let i = 0; i < g.v.length; i++) {
    const t = TEINTES.find((x) => g.v[i] < x.max)!.rgb;
    const f = Math.min(1.06, Math.max(0.8, 1 + (sh[i] - 0.707) * 0.5));
    img.data[i * 4] = Math.min(255, t[0] * f);
    img.data[i * 4 + 1] = Math.min(255, t[1] * f);
    img.data[i * 4 + 2] = Math.min(255, t[2] * f);
    img.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  hypso = cv.toDataURL();
  return hypso;
}

// ───────────────────────────────────────────── écritures
/**
 * Lieux portés sur la planche : rang ≤ 3, plus les repères dont le nom contient une apostrophe
 * (le classement commun les manque : apostrophe droite dans les données, typographique dans la liste).
 */
const REPERES_APOSTROPHE = new Set(["L'Ancienne-Lorette", "Saint-Laurent-de-l'Île-d'Orléans", "Saint-Jean-de-l'Île-d'Orléans", "Sainte-Famille-de-l'Île-d'Orléans", "Saint-François-de-l'Île-d'Orléans"]);
const LIEUX_CARTE = region.lieux.filter((l) => l.rang <= 3 || REPERES_APOSTROPHE.has(l.nom.replace(/’/g, "'")));
const apostrophe = (s: string) => s.replace(/'/g, "’");

const abrege = (nom: string) =>
  apostrophe(nom).replace(/-de-l[’']Île-d[’']Orléans$/, "").replace(/^Sainte-/, "Ste-").replace(/^Saint-/, "St-").replace("-de-Desmaures", "").replace("-de-Bellechasse", "").replace("-de-Beaupré", "");

interface Boite { x0: number; y0: number; x1: number; y1: number }
const touche = (a: Boite, b: Boite) => a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;

/** Placement glouton : pour chaque écriture, la première position libre parmi quatre. */
function placer<T extends { x: number; y: number; texte: string; corps: number; r: number }>(items: T[], pris: Boite[], v: Vue) {
  const out: (T & { tx: number; ty: number; ancre: "start" | "end" | "middle"; ecrit: boolean })[] = [];
  for (const it of items) {
    const lw = it.texte.length * it.corps * 0.54, lh = it.corps * 1.05;
    const g = it.r + it.corps * 0.35;
    const essais: { tx: number; ty: number; ancre: "start" | "end" | "middle"; b: Boite }[] = [
      { tx: it.x + g, ty: it.y - g * 0.2, ancre: "start", b: { x0: it.x + g, y0: it.y - g * 0.2 - lh, x1: it.x + g + lw, y1: it.y - g * 0.2 + lh * 0.2 } },
      { tx: it.x - g, ty: it.y - g * 0.2, ancre: "end", b: { x0: it.x - g - lw, y0: it.y - g * 0.2 - lh, x1: it.x - g, y1: it.y - g * 0.2 + lh * 0.2 } },
      { tx: it.x, ty: it.y - g * 1.1, ancre: "middle", b: { x0: it.x - lw / 2, y0: it.y - g * 1.1 - lh, x1: it.x + lw / 2, y1: it.y - g * 1.1 + lh * 0.2 } },
      { tx: it.x, ty: it.y + g + lh * 0.85, ancre: "middle", b: { x0: it.x - lw / 2, y0: it.y + g, x1: it.x + lw / 2, y1: it.y + g + lh * 1.1 } },
      { tx: it.x + g, ty: it.y + lh * 0.95, ancre: "start", b: { x0: it.x + g, y0: it.y + lh * 0.05, x1: it.x + g + lw, y1: it.y + lh * 1.2 } },
      { tx: it.x - g, ty: it.y + lh * 0.95, ancre: "end", b: { x0: it.x - g - lw, y0: it.y + lh * 0.05, x1: it.x - g, y1: it.y + lh * 1.2 } },
    ];
    const ok = essais.find((e) => e.b.x0 > 4 && e.b.x1 < v.largeur - 4 && e.b.y0 > 4 && e.b.y1 < v.hauteur - 4 && !pris.some((p) => touche(p, e.b)));
    pris.push({ x0: it.x - it.r - 2, y0: it.y - it.r - 2, x1: it.x + it.r + 2, y1: it.y + it.r + 2 });
    if (!ok) { out.push({ ...it, tx: 0, ty: 0, ancre: "start", ecrit: false }); continue; }
    pris.push(ok.b);
    out.push({ ...it, tx: ok.tx, ty: ok.ty, ancre: ok.ancre, ecrit: true });
  }
  return out;
}

const POSE_STATION: Record<string, { dx: number; dy: number; ancre: "start" | "end" }> = {
  neuville: { dx: 0.9, dy: -0.7, ancre: "start" },
  "saint-nicolas": { dx: 0.9, dy: 1.75, ancre: "start" },
  "vieux-quebec": { dx: 0.95, dy: 1.7, ancre: "start" },
  lauzon: { dx: 0.9, dy: -0.75, ancre: "start" },
  "saint-francois": { dx: -0.9, dy: 1.7, ancre: "end" },
};

type Entite =
  | { type: "station"; s: Station }
  | { type: "lieu"; l: Lieu }
  | { type: "route"; r: Route; d: number }
  | { type: "eau"; e: PlanEau }
  | { type: "riviere"; r: Riviere }
  | { type: "cellule"; i: number; j: number; alt: number };

const CLASSE_ROUTE: Record<string, string> = { autoroute: "autoroute", principale: "route principale", secondaire: "route secondaire" };

// ───────────────────────────────────────────── échantillons de légende
function Echantillon({ id, u }: { id: CoucheId; u: number }) {
  const W = u * 3.9, H = u * 2;
  return (
    <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true" className="at-ech">
      {id === "relief" && (
        <>
          {[0, 3, 5, 7].map((t, i) => (
            <rect key={t} x={(W / 4) * i} y={0} width={W / 4 + 0.5} height={H} fill={css(TEINTES[t].rgb)} />
          ))}
          <path d={`M0 ${H * 0.72}C${W * 0.3} ${H * 0.2} ${W * 0.55} ${H * 0.95} ${W} ${H * 0.3}`} fill="none" stroke="var(--bistre)" strokeWidth={1} />
        </>
      )}
      {id === "eau" && (
        <>
          <path d={`M0 ${H * 0.35}C${W * 0.3} ${H * 0.05} ${W * 0.6} ${H * 0.6} ${W} ${H * 0.25}V${H}H0Z`} fill="var(--bleu-teinte)" stroke="var(--bleu)" strokeWidth={1} />
        </>
      )}
      {id === "routes" && (
        <>
          <line x1={0} y1={H * 0.32} x2={W} y2={H * 0.32} stroke="var(--noir)" strokeWidth={3.4} />
          <line x1={0} y1={H * 0.32} x2={W} y2={H * 0.32} stroke="var(--papier)" strokeWidth={1.3} />
          <line x1={0} y1={H * 0.76} x2={W} y2={H * 0.76} stroke="var(--noir)" strokeWidth={1.1} />
        </>
      )}
      {id === "lieux" && (
        <>
          <circle cx={W * 0.22} cy={H * 0.5} r={u * 0.42} fill="var(--papier)" stroke="var(--noir)" strokeWidth={1.4} />
          <circle cx={W * 0.22} cy={H * 0.5} r={1.5} fill="var(--noir)" />
          <circle cx={W * 0.6} cy={H * 0.5} r={u * 0.26} fill="var(--papier)" stroke="var(--noir)" strokeWidth={1.2} />
          <circle cx={W * 0.88} cy={H * 0.5} r={u * 0.16} fill="var(--noir)" />
        </>
      )}
      {id === "stations" && (
        <>
          <path d="M0 -5 L5 4 L-5 4 Z" transform={`translate(${W * 0.17} ${H * 0.52}) scale(${u / 11})`} fill="var(--noir)" />
          <text x={W * 0.36} y={H * 0.73} fontSize={u * 1.12} className="at-station__val">4,38</text>
        </>
      )}
    </svg>
  );
}

export function Exp3() {
  const { u } = useAtlas();
  const couches = useCouches();
  const [ret, setRet] = useState<{ x: number; y: number } | null>(null);
  const c = useCadre((ratio) => fenetre({ x: (REGION.xmin + REGION.xmax) / 2, y: (REGION.ymin + REGION.ymax) / 2 }, 72000, ratio, REGION), []);
  const v = c.v;
  const on = (id: CoucheId) => couches.etat[id].visible;

  // ── encres (chemins mémorisés par vue)
  const E = useMemo(() => {
    if (!v) return null;
    const r = (cl: string, avecRef?: boolean) => chemin(region.routes.filter((x) => x.classe === cl && (avecRef === undefined || !!x.ref === avecRef)).flatMap((x) => x.lignes), v);
    const lacs = region.eau.slice(1).filter((e) => e.nom && e.km2 > 0.9).map((e) => {
      const a = e.anneaux[0];
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (let i = 0; i < a.length; i += 2) { x0 = Math.min(x0, a[i]); x1 = Math.max(x1, a[i]); y0 = Math.min(y0, a[i + 1]); y1 = Math.max(y1, a[i + 1]); }
      return { nom: e.nom!.replace("Lac ", "L. "), x: v.x(x1) + u * 0.35, y: v.y((y0 + y1) / 2) };
    }).filter((l) => l.x > 0 && l.x + l.nom.length * u * 0.52 < v.largeur - 4 && l.y > u && l.y < v.hauteur - u);
    const nomsRivieres = region.rivieres
      .filter((x) => ["Rivière Chaudière", "Rivière Etchemin", "Rivière Montmorency", "Rivière Boyer"].includes(x.nom))
      .map((x) => {
        const l = x.lignes.slice().sort((a, b) => b.length - a.length)[0];
        return { nom: x.nom.replace("Rivière ", "R. "), ...surTrace(l, 0.5, v) };
      });
    return {
      courbes: chemin(relief.courbes.filter((k) => k.h % 200 !== 0).flatMap((k) => k.lignes), v),
      maitresses: chemin(relief.courbes.filter((k) => k.h % 200 === 0).flatMap((k) => k.lignes), v),
      eau: cheminEau(v),
      rivieres: chemin(region.rivieres.filter((x) => x.nom).flatMap((x) => x.lignes), v),
      ruisseaux: chemin(region.rivieres.filter((x) => !x.nom).flatMap((x) => x.lignes), v),
      autoroutes: r("autoroute", true),
      bretelles: r("autoroute", false),
      principales: r("principale"),
      secondaires: r("secondaire"),
      axes: [{ id: "at-axe3-amont", pts: AXE_AMONT() }, { id: "at-axe3-aval", pts: AXE_AVAL() }].filter((a) => tient(a.pts, v, 20, u * 1.5, 0.26)).map((a) => ({ id: a.id, d: courbe(a.pts, v) })),
      lacs,
      nomsRivieres,
      image: { href: imageHypso(), x: v.x(REGION.xmin), y: v.y(REGION.ymax), w: (REGION.xmax - REGION.xmin) * v.k, h: (REGION.ymax - REGION.ymin) * v.k },
      grille: carroyagePlan(v, pasRond(v.k, u * 9), pasRond(v.k, u * 9)),
      geo: amorcesGeo(v, u * 8),
    };
  }, [v, u]);

  // ── écritures : stations d’abord, puis lieux par rang (placement glouton)
  const ecritures = useMemo(() => {
    if (!v) return null;
    const occupe: Boite[] = [];
    const sts = stations.map((s) => {
      const [x, y] = v.pt(s.x, s.y);
      const p = POSE_STATION[s.id];
      const tx = x + p.dx * u, ty = y + p.dy * u;
      const lw = u * 4.2;
      if (on("stations")) occupe.push({ x0: p.ancre === "start" ? tx : tx - lw, y0: ty - u * 1.5, x1: p.ancre === "start" ? tx + lw : tx, y1: ty + u * 0.3 }, { x0: x - 7, y0: y - 7, x1: x + 7, y1: y + 7 });
      return { s, x, y, tx, ty, ancre: p.ancre };
    });
    // les écritures de l’hydrographie et l’oronyme de l’île occupent déjà le papier
    if (on("eau")) {
      for (const [x, y] of [...AXE_AMONT(), ...AXE_AVAL()]) { const [px, py] = v.pt(x, y); occupe.push({ x0: px - u * 1.3, y0: py - u * 1.1, x1: px + u * 1.3, y1: py + u * 1.1 }); }
      if (E) for (const r of E.nomsRivieres) {
        const hw = r.nom.length * u * 0.27, a = (r.angle * Math.PI) / 180;
        const dx = Math.abs(hw * Math.cos(a)) + u * 0.6, dy = Math.abs(hw * Math.sin(a)) + u * 0.6;
        occupe.push({ x0: r.x - dx, y0: r.y - dy, x1: r.x + dx, y1: r.y + dy });
      }
      if (E) for (const l of E.lacs) occupe.push({ x0: l.x, y0: l.y - u * 0.7, x1: l.x + l.nom.length * u * 0.5, y1: l.y + u * 0.7 });
    }
    if (on("lieux")) for (let k = -3; k <= 3; k++) { const px = v.x(350600) + k * u * 1.75 * Math.cos(-0.593), py = v.y(5200300) + k * u * 1.75 * Math.sin(-0.593); occupe.push({ x0: px - u, y0: py - u, x1: px + u, y1: py + u }); }
    const petit = v.largeur < 480;
    const candidats = LIEUX_CARTE
      .filter((l) => !petit || l.rang <= 2 || ["Beauport", "Sainte-Foy", "Stoneham", "Saint-Henri", "Château-Richer", "Saint-Nicolas"].includes(l.nom))
      .map((l) => {
        const [x, y] = v.pt(l.x, l.y);
        return { l, x, y, texte: abrege(l.nom), corps: l.rang === 1 ? u * 1.5 : l.rang === 2 ? u * 1.3 : u * 1.05, r: l.rang === 1 ? u * 0.5 : l.rang === 2 ? u * 0.38 : u * 0.22 };
      })
      .filter((l) => l.x > 6 && l.y > 6 && l.x < v.largeur - 6 && l.y < v.hauteur - 6);
    // d’abord la capitale et la ville, puis les repères, enfin les écus de route (les plus souples)
    const grands = placer(candidats.filter((l) => l.l.rang <= 2).map((l) => ({ ...l, texte: l.l.rang === 1 ? l.texte + "xx" : l.texte })), occupe, v);
    const lieux = [...grands, ...placer(candidats.filter((l) => l.l.rang > 2), occupe, v)];
    const ecus: { ref: string; x: number; y: number; lw: number }[] = [];
    if (on("routes") && !petit)
      for (const r of region.routes.filter((x) => x.classe === "autoroute" && x.ref)) {
        const lw = r.ref.length * u * 0.62 + u * 0.5;
        const ls = r.lignes.slice().sort((a, b) => b.length - a.length).slice(0, 3);
        let pose: { x: number; y: number } | null = null;
        for (const l of ls) {
          for (const f of [0.5, 0.35, 0.65, 0.22, 0.78, 0.12, 0.88]) {
            const p = surTrace(l, f, v);
            const b: Boite = { x0: p.x - lw / 2 - 3, y0: p.y - u * 0.72 - 3, x1: p.x + lw / 2 + 3, y1: p.y + u * 0.72 + 3 };
            if (b.x0 < 6 || b.y0 < 6 || b.x1 > v.largeur - 6 || b.y1 > v.hauteur - 6 || occupe.some((o) => touche(o, b))) continue;
            pose = p;
            occupe.push({ x0: b.x0 - u, y0: b.y0 - u * 0.5, x1: b.x1 + u, y1: b.y1 + u * 0.5 });
            break;
          }
          if (pose) break;
        }
        if (pose) ecus.push({ ref: r.ref, x: pose.x, y: pose.y, lw });
      }
    return { sts, lieux, ecus };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v, u, E, couches.etat.stations.visible, couches.etat.routes.visible, couches.etat.eau.visible, couches.etat.lieux.visible]);

  // ── ce que désigne le réticule
  const lu = useMemo(() => {
    if (!v || !ret) return null;
    const p = v.inv(ret.x, ret.y);
    const g = depuisPlan(p);
    const rayon = 13 / v.k;
    let entite: Entite | null = null;
    if (on("stations")) {
      const s = stations.map((s) => ({ s, d: Math.hypot(s.x - p.E, s.y - p.N) })).sort((a, b) => a.d - b.d)[0];
      if (s.d < rayon) entite = { type: "station", s: s.s };
    }
    if (!entite && on("lieux")) {
      const l = LIEUX_CARTE.map((l) => ({ l, d: Math.hypot(l.x - p.E, l.y - p.N) })).sort((a, b) => a.d - b.d)[0];
      if (l.d < rayon) entite = { type: "lieu", l: l.l };
    }
    if (!entite && on("routes")) {
      const r = routeProche(p.E, p.N, ["autoroute", "principale", "secondaire"]);
      if (r && r.distance < 7 / v.k) entite = { type: "route", r: r.route, d: r.distance };
    }
    if (!entite && on("eau")) {
      const e = planEau(p.E, p.N);
      if (e) entite = { type: "eau", e };
      else {
        const r = riviereProche(p.E, p.N);
        if (r && r.distance < 7 / v.k) entite = { type: "riviere", r: r.riviere };
      }
    }
    if (!entite && on("relief")) {
      const k = cellule(p.E, p.N);
      if (k) entite = { type: "cellule", i: k.i, j: k.j, alt: k.altitude };
    }
    return { p, g, alt: altitude(p.E, p.N), entite };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [v, ret, couches.etat]);

  const surbrillance = useMemo(() => {
    if (!v || !lu?.entite) return null;
    const e = lu.entite;
    if (e.type === "station") return { cercle: v.pt(e.s.x, e.s.y) };
    if (e.type === "lieu") return { cercle: v.pt(e.l.x, e.l.y) };
    if (e.type === "route") return { ligne: chemin(e.r.lignes, v) };
    if (e.type === "riviere") return { ligne: chemin(e.r.lignes, v) };
    if (e.type === "eau") return { contour: chemin(e.e.anneaux, v, true) };
    return { rect: [v.x(REGION.xmin + e.i * relief.pas), v.y(REGION.ymax - e.j * relief.pas), relief.pas * v.k, relief.pas * v.k] };
  }, [v, lu?.entite]);

  const lecture: ReticuleLecture | undefined = lu
    ? { bas: nb(Math.round(lu.p.E)), gauche: nb(Math.round(lu.p.N)), haut: dms(lu.g.lon, "lon"), droite: dms(lu.g.lat, "lat") }
    : undefined;

  const dessin: Record<CoucheId, React.ReactNode> | null =
    v && E && ecritures
      ? {
          relief: (
            <g key="relief">
              <image href={E.image.href} x={E.image.x} y={E.image.y} width={E.image.w} height={E.image.h} preserveAspectRatio="none" className="at-raster" />
              <path d={E.courbes} className="at-courbe" />
              <path d={E.maitresses} className="at-courbe at-courbe--maitresse" />
            </g>
          ),
          eau: (
            <g key="eau">
              <path d={E.ruisseaux} className="at-riviere at-riviere--fin" />
              <path d={E.rivieres} className="at-riviere" />
              <path d={E.eau} className="at-eau" fillRule="evenodd" />
              {E.axes.map((ax) => (
                <g key={ax.id}>
                  <path id={ax.id} d={ax.d} fill="none" />
                  <text className="at-hydronyme at-hydronyme--serre" fontSize={u * 1.5} dy={u * 0.45}>
                    <textPath href={`#${ax.id}`} startOffset="50%" textAnchor="middle">
                      Fleuve Saint-Laurent
                    </textPath>
                  </text>
                </g>
              ))}
              {E.lacs.map((l) => (
                <text key={l.nom + l.x} x={l.x} y={l.y} dy={u * 0.35} className="at-hydronyme at-hydronyme--petit" fontSize={u * 1.08}>
                  {l.nom}
                </text>
              ))}
              {v.largeur >= 480 && E.nomsRivieres.map((r) => (
                <text key={r.nom} x={r.x} y={r.y} dy={-u * 0.4} textAnchor="middle" transform={`rotate(${r.angle} ${r.x} ${r.y})`} className="at-hydronyme at-hydronyme--petit" fontSize={u * 1.08}>
                  {r.nom}
                </text>
              ))}
            </g>
          ),
          routes: (
            <g key="routes">
              <path d={E.secondaires} className="at-route at-route--secondaire" />
              <path d={E.principales} className="at-route at-route--principale" />
              <path d={E.bretelles} className="at-route at-route--bretelle" />
              <path d={E.autoroutes} className="at-route at-route--auto" />
              <path d={E.autoroutes} className="at-route at-route--autoame" />
              {ecritures.ecus.map((e) => {
                const lw = e.lw;
                return (
                  <g key={e.ref} className="at-ecu" transform={`translate(${e.x} ${e.y})`}>
                    <rect x={-lw / 2} y={-u * 0.72} width={lw} height={u * 1.44} />
                    <text textAnchor="middle" dy={u * 0.36} fontSize={u}>
                      {e.ref}
                    </text>
                  </g>
                );
              })}
            </g>
          ),
          lieux: (
            <g key="lieux">
              {v.largeur >= 480 && (
                <text className="at-oronyme" fontSize={u * 1.25} textAnchor="middle" transform={`translate(${v.x(350600)} ${v.y(5200300)}) rotate(-34)`}>
                  Île d’Orléans
                </text>
              )}
              {ecritures.lieux.map((l) => (
                <g key={l.l.nom} className={`at-lieu at-lieu--r${Math.min(3, l.l.rang)}`}>
                  <circle cx={l.x} cy={l.y} r={l.r} />
                  {l.l.rang <= 2 && <circle cx={l.x} cy={l.y} r={1.5} className="at-lieu__centre" />}
                  {l.ecrit && (
                    <text x={l.tx} y={l.ty} textAnchor={l.ancre} fontSize={l.corps}>
                      {abrege(l.l.nom)}
                    </text>
                  )}
                </g>
              ))}
            </g>
          ),
          stations: (
            <g key="stations">
              {ecritures.sts.map((s) => (
                <g key={s.s.id} className="at-station">
                  <path d="M0 -5 L5 4 L-5 4 Z" transform={`translate(${s.x} ${s.y}) scale(${u / 10})`} />
                  <text x={s.tx} y={s.ty} textAnchor={s.ancre} className="at-station__val" fontSize={u * 1.6}>
                    {nb(s.s.niveau, 2)}
                  </text>
                </g>
              ))}
            </g>
          ),
        }
      : null;

  const carte = (
    <Cadre
      c={c}
      etiquette={`Carte de la région de Québec. Couches imprimées : ${COUCHES.filter((k) => on(k.id)).map((k) => k.nom).join(", ") || "aucune"}.`}
      graduations={E ? { bas: { amorces: E.grille.bas }, gauche: { amorces: E.grille.gauche }, haut: { amorces: E.geo.haut }, droite: { amorces: E.geo.droite } } : {}}
      reticule={ret}
      lecture={lecture}
      surReticule={setRet}
    >
      {dessin && couches.ordre.filter(on).map((id) => dessin[id])}
      {E && <path className="at-grille at-grille--leger" d={E.grille.lignes.map((l) => `M${l[0].toFixed(1)} ${l[1].toFixed(1)}L${l[2].toFixed(1)} ${l[3].toFixed(1)}`).join("")} />}
      {surbrillance && (
        <g className="at-designe">
          {"cercle" in surbrillance && surbrillance.cercle && <circle cx={surbrillance.cercle[0]} cy={surbrillance.cercle[1]} r={u * 0.85} />}
          {"ligne" in surbrillance && surbrillance.ligne && <path d={surbrillance.ligne} />}
          {"contour" in surbrillance && surbrillance.contour && <path d={surbrillance.contour} />}
          {"rect" in surbrillance && surbrillance.rect && <rect x={surbrillance.rect[0]} y={surbrillance.rect[1]} width={surbrillance.rect[2]} height={surbrillance.rect[3]} />}
        </g>
      )}
    </Cadre>
  );

  const pied = v && (
    <div className="at-pied3">
      <EchelleGraphique v={v} nominal={echelleNominale(v.emprise)} />
      <div className="at-hypso" aria-label="Teintes hypsométriques, en mètres" role="img">
        <p className="at-rubrique">Teintes hypsométriques <span className="at-unite">(m)</span></p>
        <svg width={u * 22} height={u * 2.3} viewBox={`0 0 ${u * 22} ${u * 2.3}`}>
          {TEINTES.map((t, i) => (
            <g key={i}>
              <rect x={u * 0.5 + i * u * 2.6} y={0.5} width={u * 2.6} height={u * 0.9} fill={css(t.rgb)} stroke="var(--noir)" strokeWidth={0.6} />
              {i > 0 && (
                <text x={u * 0.5 + i * u * 2.6} y={u * 2.1} textAnchor="middle" fontSize={u} fill="var(--noir)">
                  {TEINTES[i - 1].max}
                </text>
              )}
            </g>
          ))}
        </svg>
      </div>
      <p className="at-note at-note--nue">
        Projection : Mercator transverse universelle, fuseau 19N. Système de référence : {SCR.UTM19_NAD83.datumNom} — EPSG:{SCR.UTM19_NAD83.epsg}. Équidistance des courbes : 50&nbsp;m. {typo(ATTRIBUTION)}
      </p>
    </div>
  );

  const e = lu?.entite ?? null;
  const marge = (
    <>
      <section aria-label="Légende">
        <p className="at-rubrique">Légende — une encre par couche</p>
        <ul className="at-legende">
          {COUCHES.slice()
            .reverse()
            .map((k) => (
              <li key={k.id}>
                <button type="button" aria-pressed={on(k.id)} onClick={() => couches.basculer(k.id)} title={k.description}>
                  <span className="at-legende__case" aria-hidden="true" />
                  <Echantillon id={k.id} u={u} />
                  <span className="at-legende__texte">
                    <span className="at-legende__nom">{k.nom}</span>
                    <span className="at-legende__genre">
                      {k.modele} · {k.id === "eau" ? "polygones et lignes" : k.geometrie} · {nb(k.id === "lieux" ? LIEUX_CARTE.length : k.nb)}&nbsp;{k.unite}
                    </span>
                  </span>
                  <span className="at-legende__etat">{on(k.id) ? "imprimée" : "retirée"}</span>
                </button>
              </li>
            ))}
        </ul>
      </section>

      <section className="at-index" aria-live="polite" aria-label="Sous le réticule">
        <p className="at-rubrique">Sous le réticule</p>
        {!lu && <p className="at-texte">Promenez le réticule sur la planche&nbsp;: la marge nomme ce qu’il désigne et lit ses attributs.</p>}
        {lu && !e && <p className="at-texte">Rien d’imprimé ici : aucune couche ne couvre ce point.</p>}
        {lu && e && (
          <>
            <p className="at-index__nom">
              {e.type === "station" ? e.s.nom : e.type === "lieu" ? apostrophe(e.l.nom) : e.type === "route" ? e.r.nom : e.type === "eau" ? (e.e.nom ?? "Plan d’eau sans nom") : e.type === "riviere" ? e.r.nom : `Cellule ${e.i}, ${e.j}`}
            </p>
            <p className="at-index__genre">
              {COUCHE[e.type === "station" ? "stations" : e.type === "lieu" ? "lieux" : e.type === "route" ? "routes" : e.type === "cellule" ? "relief" : "eau"].nom} ·{" "}
              {e.type === "cellule" ? "une cellule de la grille" : e.type === "station" || e.type === "lieu" ? "un point" : e.type === "eau" ? "un polygone" : "une ligne"}
            </p>
            <dl className="at-index__attr">
              {e.type === "station" &&
                Object.entries(ligneStation(e.s)).map(([k, val]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{val}</dd>
                  </div>
                ))}
              {e.type === "lieu" && (
                <>
                  <div><dt>genre</dt><dd>{GENRE_LIEU[e.l.genre]}</dd></div>
                  <div><dt>population</dt><dd>{e.l.population ? nb(e.l.population) : "non renseignée"}</dd></div>
                  <div><dt>position</dt><dd>{degres(depuisPlan({ E: e.l.x, N: e.l.y }).lat, "lat", 3)}, {degres(depuisPlan({ E: e.l.x, N: e.l.y }).lon, "lon", 3)}</dd></div>
                </>
              )}
              {e.type === "route" && (
                <>
                  <div><dt>numero</dt><dd>{e.r.ref || "—"}</dd></div>
                  <div><dt>classe</dt><dd>{CLASSE_ROUTE[e.r.classe]}</dd></div>
                  <div><dt>longueur_km</dt><dd>{nb(e.r.km, 1)} (chaussées)</dd></div>
                </>
              )}
              {e.type === "eau" && (
                <>
                  <div><dt>type</dt><dd>{e.e === region.eau[0] ? "fleuve" : (e.e.nom ?? "").startsWith("Rivière") ? "rivière" : "lac"}</dd></div>
                  <div><dt>superficie_km2</dt><dd>{nb(e.e.km2, 1)} (dans la planche)</dd></div>
                </>
              )}
              {e.type === "riviere" && (
                <>
                  <div><dt>type</dt><dd>rivière</dd></div>
                  <div><dt>longueur_km</dt><dd>{nb(e.r.km, 1)} (dans la planche)</dd></div>
                </>
              )}
              {e.type === "cellule" && (
                <>
                  <div><dt>altitude</dt><dd>{nb(e.alt)}&nbsp;m</dd></div>
                  <div><dt>côté</dt><dd>{relief.pas}&nbsp;m</dd></div>
                </>
              )}
            </dl>
          </>
        )}
        {lu && on("relief") && lu.alt !== null && e?.type !== "cellule" && (
          <p className="at-index__alt">Altitude du terrain à cet endroit : {nb(Math.round(lu.alt))}&nbsp;m.</p>
        )}
      </section>
      <p className="at-texte at-texte--fin">{typo(NOTIONS_COUCHES.superposition)}</p>
    </>
  );

  return <Planche carte={carte} pied={pied} marge={marge} />;
}
