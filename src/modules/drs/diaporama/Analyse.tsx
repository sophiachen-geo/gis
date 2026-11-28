/**
 * « Quels arbres peuvent atteindre l’école ? » — la cour (repère local, mètres), trois arbres,
 * le bâtiment. Révélation 1 : cercles de rayon = hauteur (calculés, donc en rouge).
 * Révélation 2 : l’intersection avec l’école — l’information.
 */
import type { DiapoProps } from "../../../plateforme/types";
import { useTaille } from "../../../plateforme/interactions";
import { ARBRES, ECOLE, TERRAIN, ALLEE } from "../contenu/site.ts";
import { analyser } from "../../../geometrie/exposition.ts";
import { nb } from "../../../plateforme/format";
import { T, montre } from "./commun";

const MARGE = 6;

export function Analyse({ donnees: d, revelation: r }: DiapoProps<{ sur: string; titre: string; etapes: string[] }>) {
  const [ref, { largeur, hauteur }] = useTaille<HTMLDivElement>();
  const res = analyser(ARBRES, ECOLE);
  const atteint = new Set(res.filter((x) => x.atteintePossible).map((x) => x.id));
  const ex = { xmin: TERRAIN.xmin - MARGE, xmax: TERRAIN.xmax + MARGE, ymin: TERRAIN.ymin - MARGE, ymax: TERRAIN.ymax + MARGE };
  const k = largeur && hauteur ? Math.min(largeur / (ex.xmax - ex.xmin), hauteur / (ex.ymax - ex.ymin)) : 0;
  const ox = (largeur - (ex.xmax - ex.xmin) * k) / 2, oy = (hauteur - (ex.ymax - ex.ymin) * k) / 2;
  const X = (x: number) => ox + (x - ex.xmin) * k;
  const Y = (y: number) => oy + (ex.ymax - y) * k;
  const rect = (R: typeof ECOLE) => ({ x: X(R.xmin), y: Y(R.ymax), width: (R.xmax - R.xmin) * k, height: (R.ymax - R.ymin) * k });
  const A = res.find((x) => x.atteintePossible);

  return (
    <div className="dpm-analyse">
      <div className="dpm-analyse__texte">
        <header className="dpm-entete">
          <p className="dp-sur dp-doux">{d.sur}</p>
          <h1 className="dp-titre">{d.titre}</h1>
        </header>
        <ol>
          {d.etapes.map((e, i) => (
            <li key={i} data-info={i === 2 || undefined} {...montre(r, i, "gauche")}>
              <T t={e} />
            </li>
          ))}
        </ol>
      </div>
      <div className="dpm-analyse__carte" ref={ref}>
        {k > 0 && (
          <svg width={largeur} height={hauteur} role="img" aria-label="Plan de la cour : l’école et trois arbres">
            <defs>
              <pattern id="an-hachures" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
                <line x1="0" y1="0" x2="0" y2="7" className="dpm-analyse__hachure" />
              </pattern>
              <clipPath id="an-ecole">
                <rect {...rect(ECOLE)} />
              </clipPath>
              <filter id="an-ombre" x="-30%" y="-30%" width="160%" height="160%">
                <feDropShadow dx="2" dy="3" stdDeviation="2.5" floodOpacity=".28" />
              </filter>
            </defs>
            <rect className="dpm-analyse__terrain" {...rect(TERRAIN)} rx={k * 1.5} />
            <path className="dpm-analyse__allee" d={ALLEE.map((p, i) => `${i ? "L" : "M"}${X(p.x)} ${Y(p.y)}`).join("")} strokeWidth={k * 3} />
            <rect className="dpm-analyse__ecole" {...rect(ECOLE)} filter="url(#an-ombre)" />
            <text className="dpm-analyse__nom-ecole" x={X((ECOLE.xmin + ECOLE.xmax) / 2)} y={Y((ECOLE.ymin + ECOLE.ymax) / 2)} textAnchor="middle" dominantBaseline="middle">
              École
            </text>
            {ARBRES.map((a) => (
              <g key={a.id}>
                <circle className="dpm-analyse__couronne" cx={X(a.position.x)} cy={Y(a.position.y)} r={k * (a.hauteur >= 10 ? 4.5 : 3)} filter="url(#an-ombre)" />
                <circle className="dpm-analyse__tronc" cx={X(a.position.x)} cy={Y(a.position.y)} r={Math.max(3.5, k * 0.6)} />
              </g>
            ))}
            <g {...montre(r, 1, "fondu")}>
              {ARBRES.map((a) => (
                <circle key={a.id} className="dpm-analyse__tampon dpm-trace" data-atteint={atteint.has(a.id) || undefined} cx={X(a.position.x)} cy={Y(a.position.y)} r={k * a.hauteur} pathLength={1} />
              ))}
            </g>
            <g {...montre(r, 2, "fondu")}>
              {ARBRES.filter((a) => atteint.has(a.id)).map((a) => (
                <circle key={a.id} clipPath="url(#an-ecole)" cx={X(a.position.x)} cy={Y(a.position.y)} r={k * a.hauteur} fill="url(#an-hachures)" className="dpm-analyse__intersection" />
              ))}
              {A && (
                <>
                  <line className="dpm-analyse__cote" x1={X(ARBRES.find((a) => a.id === A.id)!.position.x)} y1={Y(ARBRES.find((a) => a.id === A.id)!.position.y)} x2={X(A.pointProche.x)} y2={Y(A.pointProche.y)} />
                  <text className="dpm-analyse__cote-texte" x={X(A.pointProche.x) - k * 1.6} y={(Y(ARBRES.find((a) => a.id === A.id)!.position.y) + Y(A.pointProche.y)) / 2} textAnchor="end" dominantBaseline="middle">
                    {nb(A.distance, 0)} m
                  </text>
                </>
              )}
            </g>
            {ARBRES.map((a) => (
              <text key={a.id} className="dpm-analyse__etiquette" x={X(a.position.x) + k * (a.hauteur >= 10 ? 5.4 : 3.8)} y={Y(a.position.y)} dominantBaseline="middle">
                <tspan className="dpm-analyse__id">{a.id}</tspan> {a.essence} · {nb(a.hauteur, 0)} m
              </text>
            ))}
          </svg>
        )}
      </div>
    </div>
  );
}
