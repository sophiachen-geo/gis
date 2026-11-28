/**
 * Fond du site commun (chapitres 4 et 5) : terrain, bâtiment, allée, rue, arbres, borne B-0.
 * Tout est du CONTEXTE : gris, filets fins, hachures pour l’emprise construite. Les données et
 * l’information propres à chaque figure se dessinent par-dessus.
 */
import type { Repere } from "../../../../plateforme/plan";
import type { Point } from "../../../../geometrie/plan";
import { TERRAIN, ECOLE, ARBRES, ALLEE } from "../../contenu/site";

export interface Rue {
  /** Bordures sud et nord de la chaussée (m, repère local). */
  y1: number;
  y2: number;
  xmin: number;
  xmax: number;
}

export const chemin = (r: Repere, l: Point[], ferme = false) => l.map((p, i) => `${i ? "L" : "M"}${r.x(p.x).toFixed(1)} ${r.y(p.y).toFixed(1)}`).join("") + (ferme ? "Z" : "");
export const rectChemin = (r: Repere, x0: number, y0: number, x1: number, y1: number) => chemin(r, [{ x: x0, y: y0 }, { x: x1, y: y0 }, { x: x1, y: y1 }, { x: x0, y: y1 }], true);

export function FondSite({
  r,
  fs,
  id,
  rue,
  etiquettes,
  arbres = "tous",
  allee = true,
  terrain = true,
  borne = false,
}: {
  r: Repere;
  fs: number;
  /** Préfixe des motifs (<Motifs id>) déjà placés dans le SVG. */
  id: string;
  rue?: Rue;
  etiquettes?: { ecole?: string; allee?: string; rue?: string; borne?: string; arbres?: boolean };
  /** « autres » : B et C seulement (A est dessiné par la figure). */
  arbres?: "tous" | "autres" | "aucun";
  allee?: boolean;
  terrain?: boolean;
  borne?: boolean;
}) {
  const e = etiquettes ?? {};
  const rx = (r: Repere, x0: number, y0: number, x1: number, y1: number) => rectChemin(r, x0, y0, x1, y1);
  const rayon = Math.max(2.5, Math.min(fs * 0.32, r.k * 1.6));
  return (
    <g className="ch05-fond" aria-hidden="true">
      {rue && (
        <g>
          <path d={`M${r.x(rue.xmin)} ${r.y(rue.y1)}H${r.x(rue.xmax)}M${r.x(rue.xmin)} ${r.y(rue.y2)}H${r.x(rue.xmax)}`} className="pl-contexte" />
          {e.rue && (
            <text x={Math.max(r.zone.g, r.x(rue.xmin)) + fs * 0.6} y={(r.y(rue.y1) + r.y(rue.y2)) / 2 + fs * 0.32} fontSize={fs * 0.82} className="pl-gris ch05-italique">
              {e.rue}
            </text>
          )}
        </g>
      )}
      {terrain && <path d={rx(r, TERRAIN.xmin, TERRAIN.ymin, TERRAIN.xmax, TERRAIN.ymax)} className="pl-contexte" />}
      <path d={rx(r, ECOLE.xmin, ECOLE.ymin, ECOLE.xmax, ECOLE.ymax)} fill={`url(#${id}-hachures)`} className="ch05-bati" />
      {e.ecole && (
        <text x={r.x((ECOLE.xmin + ECOLE.xmax) / 2)} y={r.y((ECOLE.ymin + ECOLE.ymax) / 2) + fs * 0.3} textAnchor="middle" fontSize={fs * 0.82} className="pl-capitales-svg pl-masque">
          {e.ecole}
        </text>
      )}
      {allee && <path d={chemin(r, ALLEE)} className="ch05-allee" />}
      {allee && e.allee && (
        <text x={r.x(ALLEE[ALLEE.length - 1].x) - fs * 0.3} y={r.y(ALLEE[ALLEE.length - 1].y) - fs * 0.5} textAnchor="end" fontSize={fs * 0.82} className="pl-gris ch05-italique pl-masque">
          {e.allee}
        </text>
      )}
      {arbres !== "aucun" &&
        ARBRES.filter((a) => arbres === "tous" || a.id !== "A").map((a) => (
          <g key={a.id}>
            <circle cx={r.x(a.position.x)} cy={r.y(a.position.y)} r={rayon} className="ch05-arbre" />
            {e.arbres && (
              <text x={r.x(a.position.x) + rayon + fs * 0.25} y={r.y(a.position.y) + fs * 0.32} fontSize={fs * 0.82} className="pl-gris">
                {a.id}
              </text>
            )}
          </g>
        ))}
      {borne && (
        <g>
          <path d={`M${r.x(0) - 4} ${r.y(0) - 4}h8v8h-8z`} className="ch05-borne" />
          {e.borne && (
            <text x={r.x(0) + fs * 0.4} y={r.y(0) - fs * 0.45} fontSize={fs * 0.82} className="pl-gris">
              {e.borne}
            </text>
          )}
        </g>
      )}
    </g>
  );
}
