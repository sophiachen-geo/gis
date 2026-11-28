/**
 * Le grand schéma des notions : l’ensemble des DONNÉES contient les DONNÉES À RÉFÉRENCE
 * SPATIALE ; leur référence spatiale (coordonnées ou identifiant) les rattache à un lieu ;
 * un SIG les relie et en tire de l’INFORMATION, qui, enregistrée, redevient une donnée.
 *
 * Révélations : 0 données mêlées · 1 tri : celles qui disent « où » · 2 coordonnées ou
 * identifiants · 3 SIG → information · 4 la boucle. Deux mises en page : paysage, portrait.
 * Encre noire = données ; bleu = référence spatiale (« où ») ; rouge = information produite.
 */
import type { DiapoProps, DefinitionOfficielle } from "../../../plateforme/types";
import { useTaille } from "../../../plateforme/interactions";
import { T, Epingle, Etiquette, Couches, DefCarte, montre } from "./commun";

export interface DonneesEnsembles {
  sur: string;
  titre: string;
  /** Une phrase par révélation (0 à 4). */
  chapeaux: string[];
  /** Révélation de départ (la diapo de retour montre tout d’emblée). */
  depart?: number;
  etiquettes: {
    donnees: string;
    drs: string;
    reference: string;
    coordonnees: string;
    identifiants: string;
    sig: string;
    information: string;
    exemple: string;
    boucle: string;
  };
  /** La définition officielle de la notion introduite à chaque révélation. */
  definitions?: DefinitionOfficielle[];
  /** Liens de sortie (diapo de retour). */
  liens?: { texte: string; href: string }[];
  /** Les six exemples : trois données sans lieu, trois références spatiales. */
  pastilles: { id: "valeur" | "nom" | "date" | "coord" | "adresse" | "lot"; texte: string }[];
}

type P = [number, number];
interface Mise {
  w: number;
  h: number;
  trait: number;
  police: number;
  ext: { x: number; y: number; w: number; h: number; rx: number };
  int: { x: number; y: number; w: number; h: number; rx: number };
  titreDonnees: P;
  titreDrs: P;
  reference: P;
  tagCoord: P;
  tagIdent: P;
  avant: Record<string, P>;
  apres: Record<string, P>;
  sig: { c: P; t: number };
  info: { c: P; r: number };
  exemple: { c: P; w: number };
  fleche1: [P, P];
  fleche2: [P, P];
  boucle: string;
  boucleTexte: P;
}

const PAYSAGE: Mise = {
  w: 160, h: 76, trait: 0.32, police: 2.5,
  ext: { x: 3, y: 3, w: 100, h: 71, rx: 18 },
  int: { x: 50, y: 17, w: 49, h: 53.5, rx: 13 },
  titreDonnees: [9, 7.5],
  titreDrs: [74.5, 23.6],
  reference: [74.5, 17],
  tagCoord: [74.5, 31.4],
  tagIdent: [74.5, 46],
  avant: { valeur: [16, 30], coord: [44, 27], nom: [80, 37], adresse: [38, 45], date: [74, 57], lot: [26, 61] },
  apres: { valeur: [16, 30], nom: [25, 45], date: [21, 60], coord: [74.5, 37], adresse: [74.5, 52], lot: [74.5, 62] },
  sig: { c: [115, 43.5], t: 15 },
  info: { c: [145, 43.5], r: 12.5 },
  exemple: { c: [145, 63.5], w: 30 },
  fleche1: [[99.8, 43.5], [106.3, 43.5]],
  fleche2: [[123.6, 43.5], [131.3, 43.5]],
  boucle: "M145 29.6 C 145 9, 124 3.4, 93 3.2",
  boucleTexte: [121, 11],
};

const PORTRAIT: Mise = {
  w: 100, h: 150, trait: 0.55, police: 3.4,
  ext: { x: 3, y: 3, w: 94, h: 98, rx: 14 },
  int: { x: 7, y: 43, w: 86, h: 55, rx: 11 },
  titreDonnees: [8, 6.5],
  titreDrs: [50, 49.6],
  reference: [50, 43],
  tagCoord: [50, 56.5],
  tagIdent: [50, 70.2],
  avant: { valeur: [24, 23], coord: [60, 35], nom: [33, 47], adresse: [57, 60], date: [35, 73], lot: [62, 86] },
  apres: { valeur: [16, 23], nom: [52, 23], date: [34, 33.5], coord: [50, 62], adresse: [50, 76], lot: [50, 86.5] },
  sig: { c: [26, 121], t: 15 },
  info: { c: [70, 121], r: 12 },
  exemple: { c: [70, 141.5], w: 56 },
  fleche1: [[26, 101.6], [26, 112.2]],
  fleche2: [[34.4, 121], [56.6, 121]],
  boucle: "M82.6 120 C 96 118, 99.5 108, 96.4 97.5",
  boucleTexte: [0, 0],
};

const SPATIALES = new Set(["coord", "adresse", "lot"]);

export function Ensembles({ donnees: d, revelation }: DiapoProps<DonneesEnsembles>) {
  const r = Math.max(revelation, d.depart ?? 0);
  const [ref, { largeur, hauteur }] = useTaille<HTMLDivElement>();
  // portrait : boîte étroite, ou écran en portrait (téléphone, tablette verticale)
  const portrait = largeur > 0 && (largeur / Math.max(1, hauteur) < 1.12 || (typeof window !== "undefined" && window.innerWidth < window.innerHeight));
  const m = portrait ? PORTRAIT : PAYSAGE;
  const k = largeur && hauteur ? Math.min(largeur / m.w, hauteur / m.h) : 0;
  const pc = (p: P) => ({ left: `${(p[0] / m.w) * 100}%`, top: `${(p[1] / m.h) * 100}%` });
  const e = d.etiquettes;
  const chapeau = d.chapeaux[Math.min(r, d.chapeaux.length - 1)];
  const def = d.definitions?.[Math.min(r, d.definitions.length - 1)];

  return (
    <div className="dpm-ens" data-portrait={portrait || undefined} data-def={def ? "oui" : undefined}>
      <header className="dpm-ens__tete">
        <div className="dpm-ens__titres">
        <p className="dp-sur dp-doux">{d.sur}</p>
        <h1 className="dp-titre">
          <T t={d.titre} />
        </h1>
        <p className="dp-texte dpm-ens__chapeau" key={r} data-r={r}>
          <T t={chapeau} />
        </p>
        {d.liens && (
          <p className="dpm-liens">
            {d.liens.map((l, i) => (
              <a key={l.href} href={l.href} className={i === 0 ? "dpm-lien dpm-lien--principal" : "dpm-lien"}>
                {l.texte} <span aria-hidden="true">→</span>
              </a>
            ))}
          </p>
        )}
        </div>
        {def && <DefCarte key={def.terme} def={def} className="dpm-ens__def" />}
      </header>
      <div className="dpm-ens__zone" ref={ref}>
        {k > 0 && (
          <div className="dpm-ens__boite" style={{ width: m.w * k, height: m.h * k, ["--e" as string]: `${k}px`, ["--pol" as string]: m.police }} data-r={r}>
            <svg viewBox={`0 0 ${m.w} ${m.h}`} aria-hidden="true" style={{ ["--t" as string]: m.trait }}>
              <defs>
                <marker id="ens-fleche" viewBox="0 0 10 10" refX="8.6" refY="5" markerWidth="4.4" markerHeight="4.4" orient="auto-start-reverse">
                  <path d="M0 0.8 L9.4 5 L0 9.2z" className="dpm-ens__pointe" />
                </marker>
                <marker id="ens-fleche-info" viewBox="0 0 10 10" refX="8.6" refY="5" markerWidth="4.4" markerHeight="4.4" orient="auto-start-reverse">
                  <path d="M0 0.8 L9.4 5 L0 9.2z" className="dpm-ens__pointe-info" />
                </marker>
              </defs>
              <rect className="dpm-ens__ext" x={m.ext.x} y={m.ext.y} width={m.ext.w} height={m.ext.h} rx={m.ext.rx} />
              <g {...montre(r, 1, "zoom")} className="dpm-ens__g-int">
                <rect className="dpm-ens__int" x={m.int.x} y={m.int.y} width={m.int.w} height={m.int.h} rx={m.int.rx} />
              </g>
              <g {...montre(r, 3, "fondu")}>
                <line className="dpm-ens__fleche dpm-trace" x1={m.fleche1[0][0]} y1={m.fleche1[0][1]} x2={m.fleche1[1][0]} y2={m.fleche1[1][1]} pathLength={1} markerEnd="url(#ens-fleche)" />
                <rect className="dpm-ens__sig" x={m.sig.c[0] - m.sig.t / 2} y={m.sig.c[1] - m.sig.t / 2} width={m.sig.t} height={m.sig.t} rx={m.sig.t * 0.22} />
                <line className="dpm-ens__fleche dpm-ens__fleche--info dpm-trace" x1={m.fleche2[0][0]} y1={m.fleche2[0][1]} x2={m.fleche2[1][0]} y2={m.fleche2[1][1]} pathLength={1} markerEnd="url(#ens-fleche-info)" />
                <circle className="dpm-ens__info" cx={m.info.c[0]} cy={m.info.c[1]} r={m.info.r} />
              </g>
              <g {...montre(r, 4, "fondu")}>
                <path className="dpm-ens__boucle" d={m.boucle} markerEnd="url(#ens-fleche-info)" />
              </g>
            </svg>

            <p className="dpm-ens__titre-donnees" style={pc(m.titreDonnees)}>
              {e.donnees}
            </p>
            <p className="dpm-ens__titre-drs" style={pc(m.titreDrs)} {...montre(r, 1)}>
              {e.drs}
            </p>
            <p className="dpm-ens__reference" style={pc(m.reference)} {...montre(r, 2, "zoom")}>
              <Epingle /> {e.reference}
            </p>
            <p className="dpm-ens__tag" style={pc(m.tagCoord)} {...montre(r, 2)}>
              {e.coordonnees}
            </p>
            <p className="dpm-ens__tag" style={pc(m.tagIdent)} {...montre(r, 2)}>
              {e.identifiants}
            </p>

            {d.pastilles.map((p) => {
              const spatiale = SPATIALES.has(p.id);
              const pos = r >= 1 ? m.apres[p.id] : m.avant[p.id];
              return (
                <span key={p.id} className="dpm-pastille" data-spatiale={spatiale || undefined} data-triee={(r >= 1 && spatiale) || undefined} style={pc(pos)}>
                  {spatiale && r >= 1 && (p.id === "coord" ? <Epingle /> : <Etiquette />)}
                  {p.texte}
                </span>
              );
            })}

            <p className="dpm-ens__sig-texte" style={pc(m.sig.c)} {...montre(r, 3, "fondu")}>
              <Couches />
              <b>{e.sig}</b>
            </p>
            <p className="dpm-ens__info-texte" style={pc(m.info.c)} {...montre(r, 3, "zoom")}>
              {e.information}
            </p>
            <p className="dpm-ens__exemple" style={{ ...pc(m.exemple.c), width: `${(m.exemple.w / m.w) * 100}%` }} {...montre(r, 3)}>
              <T t={e.exemple} />
            </p>
            {!portrait && (
              <p className="dpm-ens__boucle-texte" style={pc(m.boucleTexte)} {...montre(r, 4, "fondu")}>
                {e.boucle}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
