/** Fonds dessinés à l’encre sur la feuille du lit : la région, le port. Mémorisés par vue. */
import { memo, useMemo } from "react";
import { PORT, chemin, cheminEau, cheminPolygones, port, region, stations, stationVQ, type Vue } from "../moteur/geo";
import { nb } from "../contenu/content";
import { HYDRONYME_PORT } from "../contenu/textes";

/** Région : eau, rivières, routes, toponymes. `fin` ajoute les routes secondaires (échelles moyennes). */
export const FondRegion = memo(function FondRegion({ v, e, fin = false, noms = 2, eviter }: { v: Vue; e: number; fin?: boolean; noms?: 0 | 2 | 3; eviter?: Boite[] }) {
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
  const lieux = useMemo(() => etiquettesLieux(v, e, noms, eviter), [v, e, noms, eviter]);
  return (
    <g className="i-fond">
      <path className="i-eau" d={d.eau} fillRule="evenodd" />
      <path className="i-riv" d={d.riv} />
      {fin && <path className="i-route i-route--sec" d={d.sec} />}
      <path className="i-route i-route--princ" d={d.princ} />
      <path className="i-route i-route--auto" d={d.auto} />
      <path className="i-traverse" d={d.trav} />
      <Lieux lieux={lieux} e={e} />
    </g>
  );
});

/** Toponymes : un petit carré à la position, le nom du côté où il reste de la place. */
export function Lieux({ lieux, e, opacite }: { lieux: Etiquette[]; e: number; opacite?: number }) {
  return (
    <g className="i-lieux" fontSize={13 * e} opacity={opacite}>
      {lieux.map((t) => (
        <g key={t.nom}>
          <rect x={t.x - 2.5 * e} y={t.y - 2.5 * e} width={5 * e} height={5 * e} />
          <text x={t.tx} y={t.ty} textAnchor={t.ancre} className={t.rang <= 2 ? "i-lieux__grand" : undefined}>{t.nom}</text>
        </g>
      ))}
    </g>
  );
}

export interface Boite { x0: number; y0: number; x1: number; y1: number }
export interface Etiquette { nom: string; x: number; y: number; rang: number; tx: number; ty: number; ancre: "start" | "end" }

/**
 * Toponymes placés sans chevauchement (glouton, par rang). Chaque nom essaie quatre positions
 * autour de son point — à droite, à gauche, au-dessus, au-dessous — et renonce s’il gêne.
 * `eviter` : boîtes déjà prises (repères et niveaux des stations).
 */
export function etiquettesLieux(v: Vue, e: number, rangMax: number, eviter: Boite[] = []): Etiquette[] {
  const pris: Boite[] = eviter.slice();
  const out: Etiquette[] = [];
  const fs = 13 * e;
  const libre = (b: Boite) => b.x0 >= 2 && b.y0 >= 2 && b.x1 <= v.largeur - 2 && b.y1 <= v.hauteur - 2 && !pris.some((q) => b.x0 < q.x1 && b.x1 > q.x0 && b.y0 < q.y1 && b.y1 > q.y0);
  for (const lieu of region.lieux) {
    if (lieu.rang > rangMax) continue;
    const [x, y] = v.pt(lieu.x, lieu.y);
    const grand = lieu.rang <= 2;
    const w = lieu.nom.length * fs * (grand ? 0.78 : 0.6) + 6 * e;
    const essais: { tx: number; ty: number; ancre: "start" | "end"; b: Boite }[] = [
      { tx: x + 7 * e, ty: y + 4.5 * e, ancre: "start", b: { x0: x + 4 * e, y0: y - fs * 0.8, x1: x + 7 * e + w, y1: y + fs * 0.6 } },
      { tx: x - 7 * e, ty: y + 4.5 * e, ancre: "end", b: { x0: x - 7 * e - w, y0: y - fs * 0.8, x1: x - 4 * e, y1: y + fs * 0.6 } },
      { tx: x + 5 * e, ty: y - 7 * e, ancre: "start", b: { x0: x - 4 * e, y0: y - 7 * e - fs, x1: x + 5 * e + w, y1: y + 4 * e } },
      { tx: x + 5 * e, ty: y + fs + 5 * e, ancre: "start", b: { x0: x - 4 * e, y0: y - 4 * e, x1: x + 5 * e + w, y1: y + fs + 9 * e } },
    ];
    const bon = essais.find((t) => libre(t.b));
    if (!bon) continue;
    pris.push(bon.b);
    out.push({ nom: lieu.nom, x, y, rang: lieu.rang, tx: bon.tx, ty: bon.ty, ancre: bon.ancre });
  }
  return out;
}

/** Place occupée par les repères de stations (losange, niveau, nom) : les toponymes l’évitent. */
export function boitesStations(v: Vue, e: number, o: { valeur?: boolean; nom?: boolean; ancres?: Record<string, "debut" | "fin"> } = {}): Boite[] {
  return stations.map((s) => {
    const [x, y] = v.pt(s.x, s.y);
    const d = (o.ancres?.[s.id] ?? "debut") === "debut" ? 1 : -1;
    const w = Math.max(o.valeur ? 4 * 17 * e * 0.62 : 0, o.nom ? s.nom.length * 13 * e * 0.6 : 0) + 13 * e;
    const xa = x - 6 * e * d, xb = x + d * w;
    return { x0: Math.min(xa, xb), x1: Math.max(xa, xb), y0: y - (o.valeur ? 21 : 7) * e, y1: y + (o.nom ? 20 : 7) * e };
  });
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
  const [fx, fy] = v.pt(Math.min(HYDRONYME_PORT.e0 + (cy - HYDRONYME_PORT.n0) * HYDRONYME_PORT.pente, v.emprise.xmax - (30 * e) / v.k), cy);
  return (
    <g className="i-fond">
      <path className="i-eau" d={d.eauRegion} fillRule="evenodd" />
      <rect className="i-gomme" x={px0} y={py0} width={px1 - px0} height={py1 - py0} />
      <path className="i-eau" d={d.eau} fillRule="evenodd" />
      <path className="i-bati" d={d.bati} />
      <path className="i-rue i-rue--locale" d={d.locale} />
      <path className="i-rue i-rue--coll" d={d.coll} />
      <path className="i-rue i-rue--princ" d={d.princ} />
      <text className="i-hydronyme" fontSize={14 * e} transform={`translate(${fx} ${fy}) rotate(${HYDRONYME_PORT.rotation})`} textAnchor="middle">{HYDRONYME_PORT.nom}</text>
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
      {valeur && <text className="i-station__val" x={x + d * 11 * e} y={y - 6 * e} textAnchor={ancre === "debut" ? "start" : "end"} fontSize={17 * e}>{nb(s.niveau, 2)}</text>}
      {nom && <text x={x + d * 11 * e} y={y + (valeur ? 16 : bas ? 19 : 4.5) * e} textAnchor={ancre === "debut" ? "start" : "end"}>{s.nom}</text>}
    </g>
  );
}
