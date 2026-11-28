/** Le fleuve : son nom, répété le long de son axe et découpé par ses rives. Rien n’est tracé. */
import { memo, useMemo } from "react";
import { chemin, region, stations, type Vue } from "../../core/geo";

/** Axe du fleuve, de Neuville à Saint-François : l’angle des lignes de texte qui le remplissent. */
export const AXE_FLEUVE = (() => {
  const a = stations[0], b = stations[stations.length - 1];
  return (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
})();

export const TrameFleuve = memo(function TrameFleuve({ v, corps, id, graisse = 600, interligne = 1.08 }: { v: Vue; corps: number; id: string; graisse?: number; interligne?: number }) {
  const fleuve = region.eau[0];
  const d = useMemo(() => chemin(fleuve.anneaux, v, true), [v, fleuve]);
  const cx = v.largeur / 2, cy = v.hauteur / 2, diag = Math.hypot(v.largeur, v.hauteur);
  const motif = "fleuve Saint-Laurent    ";
  const rep = Math.ceil(diag / (corps * 10.2)) + 2;
  const lignes = [];
  for (let k = 0; k * corps * interligne < diag; k++) lignes.push(k);
  return (
    <g className="d-registre__bleu" fontSize={corps} style={{ fontStyle: "italic", fontWeight: graisse, whiteSpace: "pre" }}>
      <clipPath id={id}>
        <path d={d} clipRule="evenodd" />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <g transform={`rotate(${-AXE_FLEUVE} ${cx} ${cy})`}>
          {lignes.map((k) => (
            <text key={k} x={cx - diag / 2 - ((k * 4.3) % 10.2) * corps} y={cy - diag / 2 + k * corps * interligne} xmlSpace="preserve">
              {motif.repeat(rep)}
            </text>
          ))}
        </g>
      </g>
    </g>
  );
});
