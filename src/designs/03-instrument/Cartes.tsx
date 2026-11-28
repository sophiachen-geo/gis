/** Fonds gravés (monochromes) posés sur le lit : la région, le port. Mémorisés par vue. */
import { memo, useMemo } from "react";
import { PORT, chemin, cheminEau, cheminPolygones, port, region, stations, stationVQ, type Vue } from "../../core/geo";
import { nb } from "../../core/content";

/** Région : eau, rivières, routes, toponymes. `fin` ajoute les routes secondaires (échelles moyennes). */
export const FondRegion = memo(function FondRegion({ v, e, fin = false, noms = 2 }: { v: Vue; e: number; fin?: boolean; noms?: 0 | 2 | 3 }) {
  const d = useMemo(
    () => ({
      eau: cheminEau(v),
      riv: chemin(region.rivieres.filter((r) => r.nom).flatMap((r) => r.lignes), v),
      auto: chemin(region.routes.filter((r) => r.classe === "autoroute").flatMap((r) => r.lignes), v),
      princ: chemin(region.routes.filter((r) => r.classe === "principale").flatMap((r) => r.lignes), v),
      sec: fin ? chemin(region.routes.filter((r) => r.classe === "secondaire").flatMap((r) => r.lignes), v) : "",
      trav: chemin(region.traverse.flatMap((t) => t.lignes), v),
    }),
    [v, fin],
  );
  const lieux = useMemo(() => etiquettesLieux(v, e, noms), [v, e, noms]);
  return (
    <g className="i-fond">
      <path className="i-eau" d={d.eau} fillRule="evenodd" />
      <path className="i-riv" d={d.riv} />
      {fin && <path className="i-route i-route--sec" d={d.sec} />}
      <path className="i-route i-route--princ" d={d.princ} />
      <path className="i-route i-route--auto" d={d.auto} />
      <path className="i-traverse" d={d.trav} />
      <g className="i-lieux" fontSize={13 * e}>
        {lieux.map((t) => (
          <g key={t.nom}>
            <rect x={t.x - 2.5 * e} y={t.y - 2.5 * e} width={5 * e} height={5 * e} />
            <text x={t.x + 7 * e} y={t.y + 4.5 * e} className={t.rang <= 2 ? "i-lieux__grand" : undefined}>{t.nom}</text>
          </g>
        ))}
      </g>
    </g>
  );
});

/** Toponymes placés sans chevauchement (glouton, par rang). */
export function etiquettesLieux(v: Vue, e: number, rangMax: number) {
  const pris: { x0: number; y0: number; x1: number; y1: number }[] = [];
  const out: { nom: string; x: number; y: number; rang: number }[] = [];
  const fs = 13 * e;
  for (const lieu of region.lieux) {
    if (lieu.rang > rangMax) continue;
    const [x, y] = v.pt(lieu.x, lieu.y);
    const w = lieu.nom.length * fs * 0.68 + 10 * e;
    const b = { x0: x - 4 * e, y0: y - fs, x1: x + w, y1: y + fs * 0.7 };
    if (b.x0 < 2 || b.y0 < 2 || b.x1 > v.largeur - 2 || b.y1 > v.hauteur - 2) continue;
    if (pris.some((q) => b.x0 < q.x1 && b.x1 > q.x0 && b.y0 < q.y1 && b.y1 > q.y0)) continue;
    pris.push(b);
    out.push({ nom: lieu.nom, x, y, rang: lieu.rang });
  }
  return out;
}

/** Port (grande échelle) : hors de l’emprise détaillée, on retombe sur le trait régional. */
export const FondPort = memo(function FondPort({ v, e }: { v: Vue; e: number }) {
  const d = useMemo(
    () => ({
      eauRegion: cheminEau(v),
      eau: cheminPolygones(port.eau, v),
      bati: chemin(port.batiments, v, true),
      locale: chemin(port.rues.locale ?? [], v),
      coll: chemin(port.rues.collectrice ?? [], v),
      princ: chemin(port.rues.principale ?? [], v),
    }),
    [v],
  );
  const [px0, py0] = v.pt(PORT.xmin, PORT.ymax), [px1, py1] = v.pt(PORT.xmax, PORT.ymin);
  const cy = (v.emprise.ymin + v.emprise.ymax) / 2;
  const [fx, fy] = v.pt(Math.min(332560 + (cy - 5186400) * 0.19, v.emprise.xmax - (30 * e) / v.k), cy);
  return (
    <g className="i-fond">
      <path className="i-eau" d={d.eauRegion} fillRule="evenodd" />
      <rect className="i-gomme" x={px0} y={py0} width={px1 - px0} height={py1 - py0} />
      <path className="i-eau" d={d.eau} fillRule="evenodd" />
      <path className="i-bati" d={d.bati} />
      <path className="i-rue i-rue--locale" d={d.locale} />
      <path className="i-rue i-rue--coll" d={d.coll} />
      <path className="i-rue i-rue--princ" d={d.princ} />
      <text className="i-hydronyme" fontSize={14 * e} transform={`translate(${fx} ${fy}) rotate(-79)`} textAnchor="middle">Fleuve Saint-Laurent</text>
    </g>
  );
});

/** Repère de station : losange gravé, nom et (au besoin) niveau. */
export function Station({ v, e, id, valeur = false, ancre = "debut", nom = true, bas = false }: { v: Vue; e: number; id: string; valeur?: boolean; ancre?: "debut" | "fin"; nom?: boolean; bas?: boolean }) {
  const s = stations.find((x) => x.id === id) ?? stationVQ;
  const [x, y] = v.pt(s.x, s.y);
  const r = 5.5 * e, d = ancre === "debut" ? 1 : -1;
  return (
    <g className="i-station" fontSize={13 * e}>
      <path d={`M${x} ${y - r}L${x + r} ${y}L${x} ${y + r}L${x - r} ${y}Z`} />
      {valeur && <text className="i-station__val" x={x + d * 11 * e} y={y - 3 * e} textAnchor={ancre === "debut" ? "start" : "end"} fontSize={17 * e}>{nb(s.niveau, 2)}</text>}
      {nom && <text x={x + d * 11 * e} y={y + (valeur ? 13 : bas ? 19 : 4.5) * e} textAnchor={ancre === "debut" ? "start" : "end"}>{s.nom}</text>}
    </g>
  );
}
