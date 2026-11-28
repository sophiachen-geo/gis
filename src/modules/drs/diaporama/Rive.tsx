/**
 * « Le garage empiète-t-il sur la rive ? » — un terrain riverain fictif (contenu/riverain.ts).
 * Révélation 0 : les données (lot, bâtiments, ruisseau et limite du littoral, pente).
 * Révélation 1 : la rive, zone tampon de 10 m mesurée depuis la limite du littoral (calculée → rouge).
 * Révélation 2 : l’intersection avec le garage et la distance mesurée — l’information.
 */
import type { DiapoProps, DefinitionOfficielle } from "../../../plateforme/types";
import { useTaille } from "../../../plateforme/interactions";
import { LOT, LOTS_VOISINS, RUE, MAISON, GARAGE, LIMITE_LITTORAL, PENTE, largeurRive, distanceAuLittoral } from "../contenu/riverain.ts";
import { nb } from "../../../plateforme/format";
import { T, DefCarte, montre } from "./commun";
import type { Rect } from "../../../geometrie/plan";

const EX = { xmin: -24, xmax: 64, ymin: -12, ymax: 72 };

export function Rive({ donnees: d, revelation: r }: DiapoProps<{ sur: string; titre: string; etapes: string[]; definition: DefinitionOfficielle }>) {
  const [ref, { largeur, hauteur }] = useTaille<HTMLDivElement>();
  const k = largeur && hauteur ? Math.min(largeur / (EX.xmax - EX.xmin), hauteur / (EX.ymax - EX.ymin)) : 0;
  const ox = (largeur - (EX.xmax - EX.xmin) * k) / 2, oy = (hauteur - (EX.ymax - EX.ymin) * k) / 2;
  const X = (x: number) => ox + (x - EX.xmin) * k;
  const Y = (y: number) => oy + (EX.ymax - y) * k;
  const rect = (R: Rect) => ({ x: X(R.xmin), y: Y(R.ymax), width: (R.xmax - R.xmin) * k, height: (R.ymax - R.ymin) * k });
  const ligne = LIMITE_LITTORAL.map((p, i) => `${i ? "L" : "M"}${X(p.x)} ${Y(p.y)}`).join("");
  const eau = `${ligne}L${X(EX.xmax)} ${Y(EX.ymax)}L${X(EX.xmin)} ${Y(EX.ymax)}Z`;
  const terre = `${ligne}L${X(EX.xmax)} ${Y(EX.ymin)}L${X(EX.xmin)} ${Y(EX.ymin)}Z`;
  const rive = largeurRive(PENTE);
  const dg = distanceAuLittoral(GARAGE.emprise);
  const g = GARAGE.emprise;
  const xCote = (g.xmin + g.xmax) / 2;
  // point de la limite du littoral au-dessus du milieu du garage (interpolation)
  const yLim = (() => {
    for (let i = 1; i < LIMITE_LITTORAL.length; i++) {
      const a = LIMITE_LITTORAL[i - 1], b = LIMITE_LITTORAL[i];
      if (xCote >= a.x && xCote <= b.x) return a.y + ((xCote - a.x) / (b.x - a.x)) * (b.y - a.y);
    }
    return g.ymax;
  })();

  return (
    <div className="dpm-rive">
      <div className="dpm-rive__texte">
        <header className="dpm-entete">
          <p className="dp-sur dp-doux">{d.sur}</p>
          <h1 className="dp-titre">{d.titre}</h1>
        </header>
        <ol>
          {d.etapes.map((e, i) => (
            <li key={i} data-info={i === d.etapes.length - 1 || undefined} {...montre(r, i, "gauche")}>
              <T t={e} />
            </li>
          ))}
        </ol>
        <DefCarte def={d.definition} className="dpm-def--compacte dpm-rive__def" attrs={montre(r, 1)} />
      </div>
      <div className="dpm-rive__carte" ref={ref}>
        {k > 0 && (
          <svg width={largeur} height={hauteur} role="img" aria-label={`Plan du lot ${LOT.numero} : maison, garage et ruisseau (données fictives)`}>
            <defs>
              <clipPath id="rv-terre">
                <path d={terre} />
              </clipPath>
              <clipPath id="rv-garage">
                <rect {...rect(g)} />
              </clipPath>
              <pattern id="rv-hachures" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <line x1="0" y1="0" x2="0" y2="7" className="dpm-rive__hachure" />
              </pattern>
            </defs>
            <rect className="dpm-rive__fond" x={X(EX.xmin)} y={Y(EX.ymax)} width={(EX.xmax - EX.xmin) * k} height={(EX.ymax - EX.ymin) * k} />
            <rect className="dpm-rive__rue" {...rect(RUE)} />
            <text className="dpm-rive__nom-rue" x={X(20)} y={Y(-7)} textAnchor="middle" dominantBaseline="middle">
              rue des Érables
            </text>
            {LOTS_VOISINS.map((v, i) => (
              <rect key={i} className="dpm-rive__voisin" {...rect(v)} />
            ))}
            <path className="dpm-rive__eau" d={eau} />
            <text className="dpm-rive__nom-eau" x={X(20)} y={Y(63)} textAnchor="middle">
              ruisseau
            </text>
            <g {...montre(r, 1, "fondu")}>
              <path className="dpm-rive__tampon" d={ligne} strokeWidth={2 * rive * k} clipPath="url(#rv-terre)" />
            </g>
            <rect className="dpm-rive__lot" {...rect(LOT.emprise)} />
            <text className="dpm-rive__etiquette" x={X(1.5)} y={Y(3)}>
              lot {LOT.numero}
            </text>
            <rect className="dpm-rive__bati" {...rect(MAISON.emprise)} />
            <text className="dpm-rive__nom-bati" x={X(18)} y={Y(18)} textAnchor="middle" dominantBaseline="middle">
              maison
            </text>
            <rect className="dpm-rive__bati" data-garage {...rect(g)} />
            <text className="dpm-rive__nom-bati" x={X(xCote)} y={Y(40)} textAnchor="middle" dominantBaseline="middle">
              garage
            </text>
            <path className="dpm-rive__littoral" d={ligne} />
            <text className="dpm-rive__etiquette dpm-rive__etiquette--eau" x={X(-22)} y={Y(55.6)}>
              limite du littoral · pente {nb(PENTE, 0)} %
            </text>
            <g {...montre(r, 1, "fondu")}>
              <text className="dpm-rive__etiquette dpm-rive__etiquette--rive" x={X(-22)} y={Y(46.5)}>
                rive : {rive} m
              </text>
            </g>
            <g {...montre(r, 2, "fondu")}>
              <path d={ligne} strokeWidth={2 * rive * k} clipPath="url(#rv-garage)" stroke="url(#rv-hachures)" fill="none" className="dpm-rive__empietement" />
              <rect className="dpm-rive__bati-info" {...rect(g)} />
              <line className="dpm-rive__cote" x1={X(xCote)} y1={Y(g.ymax)} x2={X(xCote)} y2={Y(yLim)} />
              <text className="dpm-rive__cote-texte" x={X(g.xmax) + 6} y={(Y(g.ymax) + Y(yLim)) / 2} dominantBaseline="middle">
                {nb(dg, 1)} m
              </text>
            </g>
            <text className="dpm-rive__fictif" x={X(EX.xmax) - 4} y={Y(EX.ymin) - 4} textAnchor="end">
              données fictives
            </text>
          </svg>
        )}
      </div>
    </div>
  );
}
