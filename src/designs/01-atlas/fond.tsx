/**
 * Fond de carte « dans le plan » : chaque tracé est calculé UNE fois, en mètres, dans un repère
 * local (origine au coin nord-ouest de la région), puis placé par une simple transformation.
 * C’est ce qui permet à la caméra de passer continûment d’un cadrage à l’autre : la géométrie
 * ne change pas, seul change le cadre qui la regarde.
 */
import { useId, type ReactNode } from "react";
import { PORT, REGION, port, region, relief, type Trace, type Vue } from "../../core/geo";

const OX = REGION.xmin, OY = REGION.ymax;

function trace(traces: Trace[], fermer = false, dec = 0): string {
  const f = 10 ** dec;
  let d = "";
  for (const t of traces) {
    for (let i = 0; i < t.length; i += 2) d += (i ? "L" : "M") + Math.round((t[i] - OX) * f) / f + " " + Math.round((OY - t[i + 1]) * f) / f;
    if (fermer) d += "Z";
  }
  return d;
}

const memo = new Map<string, string>();
const une = (cle: string, f: () => string) => {
  let s = memo.get(cle);
  if (s === undefined) {
    s = f();
    memo.set(cle, s);
  }
  return s;
};
const routes = (classe: string, avecRef?: boolean) => trace(region.routes.filter((x) => x.classe === classe && (avecRef === undefined || !!x.ref === avecRef)).flatMap((x) => x.lignes));

/** Tracés du plan, construits à la demande. */
export const TRACES = {
  get eau() { return une("eau", () => region.eau.map((p) => trace(p.anneaux, true)).join("")); },
  get fleuve() { return une("fleuve", () => trace(region.eau[0].anneaux, true)); },
  get rivieres() { return une("rivieres", () => trace(region.rivieres.filter((r) => r.nom).flatMap((r) => r.lignes))); },
  get ruisseaux() { return une("ruisseaux", () => trace(region.rivieres.filter((r) => !r.nom).flatMap((r) => r.lignes))); },
  get autoroutes() { return une("autoroutes", () => routes("autoroute", true)); },
  get bretelles() { return une("bretelles", () => routes("autoroute", false)); },
  get principales() { return une("principales", () => routes("principale")); },
  get secondaires() { return une("secondaires", () => routes("secondaire")); },
  get courbes() { return une("courbes", () => trace(relief.courbes.filter((k) => k.h % 200 !== 0).flatMap((k) => k.lignes))); },
  get maitresses() { return une("maitresses", () => trace(relief.courbes.filter((k) => k.h % 200 === 0).flatMap((k) => k.lignes))); },
  get portEau() { return une("portEau", () => port.eau.map((p) => trace(p, true, 1)).join("")); },
  get portBati() { return une("portBati", () => trace(port.batiments, true, 1)); },
  get portLocales() { return une("portLocales", () => trace(port.rues.locale ?? [], false, 1)); },
  get portCollectrices() { return une("portCollectrices", () => trace(port.rues.collectrice ?? [], false, 1)); },
  get portPrincipales() { return une("portPrincipales", () => trace(port.rues.principale ?? [], false, 1)); },
  /** Emprise du levé détaillé du port (sert de cache sous ses tracés). */
  get portCadre() { return `M${PORT.xmin - OX} ${OY - PORT.ymax}H${PORT.xmax - OX}V${OY - PORT.ymin}H${PORT.xmin - OX}Z`; },
};

/** Boîte de la région dans le repère local (pour y poser l’image matricielle du relief). */
export const BOITE_REGION = { x: 0, y: 0, width: REGION.xmax - REGION.xmin, height: REGION.ymax - REGION.ymin };

export const matricePlan = (v: Vue) => `translate(${v.x(OX).toFixed(2)} ${v.y(OY).toFixed(2)}) scale(${v.k.toPrecision(9)})`;

/** Groupe dont le contenu est exprimé dans le repère du plan. Les traits y gardent leur épaisseur d’écran. */
export function Plan({ v, children, opacite, className }: { v: Vue; children: ReactNode; opacite?: number; className?: string }) {
  return (
    <g transform={matricePlan(v)} className={"at-plan" + (className ? " " + className : "")} opacity={opacite}>
      {children}
    </g>
  );
}

/** Hydrographie : un poids de trait par ordre de cours d’eau, les lignes SOUS les surfaces. */
export function Hydro({ v, ruisseaux = false }: { v: Vue; ruisseaux?: boolean }) {
  return (
    <Plan v={v}>
      {ruisseaux && <path d={TRACES.ruisseaux} className="at-riviere at-riviere--fin" />}
      <path d={TRACES.rivieres} className="at-riviere" />
      <path d={TRACES.eau} className="at-eau" fillRule="evenodd" />
    </Plan>
  );
}

/**
 * Levé détaillé du port : il recouvre le rivage généralisé de la région là où il existe.
 * Découpé un peu en retrait de son emprise, pour que le bord du levé ne se lise pas comme un rivage.
 */
export function PortDetail({ v, opacite = 1, planimetrie = true }: { v: Vue; opacite?: number; planimetrie?: boolean }) {
  const id = useId().replace(/:/g, "");
  if (opacite <= 0) return null;
  const x0 = v.x(PORT.xmin) + 1.5, x1 = v.x(PORT.xmax) - 1.5, y0 = v.y(PORT.ymax) + 1.5, y1 = v.y(PORT.ymin) - 1.5;
  return (
    <g opacity={opacite}>
      <clipPath id={`port-${id}`}>
        <rect x={x0} y={y0} width={Math.max(0, x1 - x0)} height={Math.max(0, y1 - y0)} />
      </clipPath>
      <g clipPath={`url(#port-${id})`}>
        <Plan v={v}>
          <path d={TRACES.portCadre} className="at-cache" />
          <path d={TRACES.portEau} className="at-eau" fillRule="evenodd" />
          {planimetrie && (
            <>
              <path d={TRACES.portBati} className="at-bati" />
              <path d={TRACES.portLocales} className="at-rue at-rue--locale" />
              <path d={TRACES.portCollectrices} className="at-rue at-rue--collectrice" />
              <path d={TRACES.portPrincipales} className="at-rue at-rue--principale" />
            </>
          )}
        </Plan>
      </g>
    </g>
  );
}

/** Largeur (m) du terrain montré par une vue. */
export const largeurTerrain = (v: Vue) => v.emprise.xmax - v.emprise.xmin;
/** Rampe 0 → 1 quand la largeur du terrain passe de `loin` à `pres` (mètres). */
export const rampe = (v: Vue, loin: number, pres: number) => Math.min(1, Math.max(0, (loin - largeurTerrain(v)) / (loin - pres)));
