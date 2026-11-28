/**
 * Fig. ch09-qualite — défi de qualité des données.
 * Le scénario du laboratoire (chapitre 8), six problèmes de qualité que l’on introduit seuls ou
 * ensemble, et l’analyse refaite avec la vraie géométrie : à côté du résultat d’origine, la
 * conclusion compte tenu des problèmes (certaine, exclue ou incertaine).
 * Exploration : bascules, curseurs, table ↔ plan reliés par une ligne de rappel.
 * Présentation : `donnees.sequence[revelation]` fixe les problèmes actifs (l’enseignant avance).
 */
import { useMemo, useRef, useState } from "react";
import type { FigureProps } from "../../../../plateforme/types";
import { Bascule, Bouton, Curseur } from "../../../../plateforme/ui";
import { Axes, Cote, Motifs, Quadrillage, repere } from "../../../../plateforme/plan";
import { corps, useTaille } from "../../../../plateforme/interactions";
import { couple, m, nbSouple, INSEC } from "../../../../plateforme/format";
import type { Rect } from "../../../../geometrie/plan";
import type { Arbre } from "../../../../geometrie/exposition";
import { evaluer, type Actifs, type Conclusion, type IdProbleme, type LigneEvaluation, type ParametresProblemes } from "./qualite";
import { Cadre, GrainInfo, MarqueConclusion, TraitRappel, anneau, corpsMin, gabarit, useIdSvg, useRappel } from "./commun";
import "./ch09.css";

export interface ProblemeQualite {
  id: IdProbleme;
  libelle: string;
  /** Élément de qualité concerné (ISO 19157-1). */
  element: string;
  /** Valeur fictive, en clair. */
  detail: string;
  curseur?: { cle: "annees" | "ep" | "eh"; libelle: string; min: number; max: number; pas: number; format: string };
}
export interface DonneesQualite {
  arbres: Arbre[];
  batiment: Rect;
  parametres: ParametresProblemes;
  /** Emprise du plan (m, repère local), origine comprise. */
  emprise: Rect;
  /** Présentation : emprise resserrée (l’origine hors champ, cadre gradué). */
  emprisePresentation?: Rect;
  problemes: ProblemeQualite[];
  textes: {
    legendeProblemes: string;
    origine: string;
    avec: string;
    arbre: string;
    distance: string;
    hauteur: string;
    conclusion: string;
    effet: string;
    conclusions: Record<Conclusion, string>;
    absent: string;
    change: string;
    inchange: string;
    bilan: string;
    bilanAucun: string;
    positionEnregistree: string;
    annexe: string;
    absentInventaire: string;
    origineLocale: string;
    /** Nom du repère sous le cadre gradué (présentation). */
    nomCadre?: string;
    origineLeve: string;
    plan: string;
    table: string;
    reinitialiser: string;
    selectionner: string;
  };
  /** Présentation : problèmes actifs à chaque révélation. */
  sequence?: IdProbleme[][];
}

export function Qualite({ donnees: d, mode, revelation }: FigureProps<DonneesQualite>) {
  const pres = mode === "presentation";
  const [actifsLocal, setActifs] = useState<Actifs>({});
  const [params, setParams] = useState<ParametresProblemes>(d.parametres);
  const [choisi, setChoisi] = useState<string | null>("A");
  const actifs: Actifs = pres ? Object.fromEntries((d.sequence?.[Math.min(revelation, (d.sequence?.length ?? 1) - 1)] ?? []).map((p) => [p, true])) : actifsLocal;
  const p = pres ? d.parametres : params;
  const jeu = useMemo(() => ({ arbres: d.arbres, batiment: d.batiment }), [d]);
  const { scenario, lignes } = useMemo(() => evaluer(jeu, actifs, p), [jeu, JSON.stringify(actifs), p]);
  const nChange = lignes.filter((l) => l.change).length;
  const t = d.textes;

  const [racine, tailleRacine] = useTaille<HTMLDivElement>();
  const [planRef, taille] = useTaille<HTMLDivElement>();
  const lignesRef = useRef<Record<string, HTMLElement | null>>({});
  const tableRef = useRef<HTMLDivElement>(null);
  const fs = corps(taille.largeur, mode);
  const fsAxes = Math.max(fs, corpsMin(mode) / 0.82);
  const marges = { g: fsAxes * 2.4, d: fs * 0.6, h: fs * 0.6, b: fsAxes * 2.3 };
  const serre = pres && d.emprisePresentation;
  const fsCadre = Math.max(fs * 0.85, corpsMin(mode));
  const r = serre
    ? repere(d.emprisePresentation!, taille.largeur, taille.hauteur, { g: fsCadre * 2.6, d: fs * 0.3, h: fsCadre * 1.4, b: fsCadre * 3.2 })
    : repere(d.emprise, taille.largeur, taille.hauteur, marges);
  const ids = useIdSvg("ch09q");
  const compact = pres || (tailleRacine.largeur > 0 && tailleRacine.largeur < 640);
  const choisiVisible = pres ? null : lignes.some((l) => l.id === choisi) ? choisi : null;

  const ligneRappel = useRappel(
    racine,
    (rr) => {
      if (!choisiVisible || !planRef.current || !taille.largeur) return null;
      const cell = lignesRef.current[choisiVisible];
      const a = scenario.arbres.find((x) => x.id === choisiVisible);
      if (!cell || !a) return null;
      const c = cell.getBoundingClientRect();
      const pl = planRef.current.getBoundingClientRect();
      const [px, py] = r.pt(a.position);
      const x0 = c.left - rr.left, y0 = c.top - rr.top + c.height / 2;
      const X = pl.left - rr.left + px, Y = pl.top - rr.top + py;
      const xp = pl.left - rr.left;
      // table sous le plan : par la gouttière gauche ; table pleine largeur : par la marge, puis sous les commandes
      if (Math.abs(xp - x0) < 30) return [[x0, y0], [x0 - 10, y0], [x0 - 10, Y], [X - 6, Y]];
      const haut = (tableRef.current?.getBoundingClientRect().top ?? c.top) - rr.top - 8;
      return [[x0, y0], [x0 - 8, y0], [x0 - 8, haut], [xp - 12, haut], [xp - 12, Y], [X - 6, Y]];
    },
    [choisiVisible, taille.largeur, taille.hauteur, JSON.stringify(scenario.arbres.map((a) => a.position)), JSON.stringify(actifs)],
  );

  const basculer = (id: IdProbleme, v: boolean) => setActifs((a) => ({ ...a, [id]: v }));
  const reinitialiser = () => {
    setActifs({});
    setParams(d.parametres);
    setChoisi("A");
  };

  const plan = (
    <div className="ch09-q__plan" ref={planRef}>
      {taille.largeur > 0 && (
        <svg width={taille.largeur} height={taille.hauteur} role="img" aria-label={t.plan} style={{ fontSize: fs }}>
          <Motifs id={ids} />
          <defs>
            <GrainInfo id={`${ids}-grain-info`} pas={8} leger />
            <clipPath id={`${ids}-zone`}>
              <rect x={r.zone.g} y={r.zone.h} width={r.zone.d - r.zone.g} height={r.zone.b - r.zone.h} />
            </clipPath>
          </defs>
          <Quadrillage r={r} pas={10} />
          {serre ? (
            <Cadre r={r} pas={10} fs={fsCadre} nom={t.nomCadre ?? t.origineLocale} />
          ) : (
            <Axes r={r} pas={10} fs={fsAxes} nom={t.origineLocale} longueurX={Math.min(r.emprise.xmax, d.emprise.xmax) - 2} longueurY={Math.min(r.emprise.ymax, d.emprise.ymax) - 2} />
          )}
          {actifs.repereErrone && <OrigineLeve r={r} o={p.decalage} fs={fs} nom={t.origineLeve} />}
          <g clipPath={`url(#${ids}-zone)`}>
            {scenario.emprises.map((e, i) => (
              <g key={i} className={i > 0 ? "ch09-annexe" : undefined}>
                <rect x={r.x(e.xmin)} y={r.y(e.ymax)} width={(e.xmax - e.xmin) * r.k} height={(e.ymax - e.ymin) * r.k} fill={`url(#${ids}-hachures)`} />
                <rect x={r.x(e.xmin)} y={r.y(e.ymax)} width={(e.xmax - e.xmin) * r.k} height={(e.ymax - e.ymin) * r.k} className={i > 0 ? "pl-trait ch09-trait-tirete" : "pl-trait pl-trait--fort"} />
              </g>
            ))}
            {lignes.map((l) => (
              <Zones key={l.id} l={l} a={scenario.arbres.find((x) => x.id === l.id)!} ep={scenario.ep} r={r} grain={`${ids}-grain-info`} />
            ))}
          </g>
          {actifs.emprisePerimee && (
            <text x={r.x(p.annexe.xmax)} y={r.y(Math.min(p.annexe.ymin, d.batiment.ymin)) + fs * 1.25} textAnchor="end" fontSize={fs} className="pl-masque pl-gris ch09-italique">
              {t.annexe}
            </text>
          )}
          {lignes.map((l) => {
            const a = scenario.arbres.find((x) => x.id === l.id)!;
            const [x, y] = r.pt(a.position);
            const [cx, cy] = r.pt(l.scenario.resultat.pointProche);
            return (
              <g key={l.id}>
                {choisiVisible === l.id && <Cote r={r} a={a.position} b={l.scenario.resultat.pointProche} texte={m(l.scenario.resultat.distance, 1)} fs={fs} derivee cote={l.scenario.resultat.pointProche.y < a.position.y - 1e-9 ? "gauche" : "droite"} />}
                <MarqueConclusion x={cx} y={cy} conclusion={l.scenario.conclusion} taille={fs * 0.42} />
                {a.enregistre && (a.enregistre.position.x !== a.position.x || a.enregistre.position.y !== a.position.y) && (
                  <Fantome r={r} de={a.enregistre.position} vers={a.position} fs={fs} libelle={l.id === "A" ? t.positionEnregistree : undefined} vecteur={l.id === "A" ? couple(p.decalage.x, p.decalage.y) : undefined} />
                )}
                <g
                  className="ch09-arbre"
                  data-choisi={choisiVisible === l.id || undefined}
                  role={pres ? undefined : "button"}
                  tabIndex={pres ? undefined : 0}
                  aria-label={pres ? undefined : `${t.selectionner} ${l.id}`}
                  aria-pressed={pres ? undefined : choisiVisible === l.id}
                  onClick={pres ? undefined : () => setChoisi(l.id)}
                  onKeyDown={pres ? undefined : (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setChoisi(l.id); } }}
                >
                  <circle cx={x} cy={y} r={fs * 1.1} className="ch09-cible" />
                  {choisiVisible === l.id && <circle cx={x} cy={y} r={fs * 0.62} className="pl-trait" />}
                  <circle cx={x} cy={y} r={fs * 0.32} className="pl-plein" />
                </g>
                <EtiquetteArbre x={x} y={y} fs={fs} l={l} a={a} t={t} droite={r.zone.d} gauche={a.position.x < d.batiment.xmin} />
              </g>
            );
          })}
        </svg>
      )}
    </div>
  );

  const table = (
    <div className="pl-tableau-cadre ch09-q__table" ref={tableRef}>
      <table className="pl-tableau">
        <caption>{t.table}</caption>
        <thead>
          <tr>
            <th scope="col" rowSpan={compact ? 1 : 2}>{t.arbre}</th>
            <th scope="colgroup" colSpan={compact ? 1 : 3} className="ch09-groupe">{t.origine}</th>
            <th scope="colgroup" colSpan={compact ? 1 : 4} className="ch09-groupe">{t.avec}</th>
          </tr>
          {!compact && (
            <tr>
              <th scope="col" className="pl-num">{t.distance}</th>
              <th scope="col" className="pl-num">{t.hauteur}</th>
              <th scope="col">{t.conclusion}</th>
              <th scope="col" className="pl-num">{t.distance}</th>
              <th scope="col" className="pl-num">{t.hauteur}</th>
              <th scope="col">{t.conclusion}</th>
              <th scope="col">{t.effet}</th>
            </tr>
          )}
        </thead>
        <tbody>
          {lignes.map((l) => (
            <tr key={l.id} aria-selected={choisiVisible === l.id} data-change={l.change || undefined}>
              <th scope="row" ref={(el) => { lignesRef.current[l.id] = el; }}>
                {pres ? (
                  l.id
                ) : (
                  <button type="button" className="ch09-q__id" aria-pressed={choisiVisible === l.id} onClick={() => setChoisi(l.id)} aria-label={`${t.selectionner} ${l.id}`}>
                    {l.id}
                  </button>
                )}
              </th>
              {!compact && <td className="pl-num">{l.original ? <span className="pl-derive-cellule">{m(l.original.resultat.distance, 1)}</span> : "—"}</td>}
              {!compact && <td className="pl-num">{l.original ? m(l.original.resultat.hauteur, 1) : "—"}</td>}
              <td>{l.original ? <span className="pl-derive-cellule">{t.conclusions[l.original.conclusion]}</span> : <span className="pl-gris">{t.absent}</span>}</td>
              {!compact && <td className="pl-num"><span className="pl-derive-cellule">{m(l.scenario.resultat.distance, 1)}</span></td>}
              {!compact && <td className="pl-num">{m(l.scenario.resultat.hauteur, 1)}{scenario.eh > 0 ? `${INSEC}±${INSEC}${nbSouple(scenario.eh, 1)}` : ""}</td>}
              <td>
                <span className="pl-derive-cellule">{t.conclusions[l.scenario.conclusion]}</span>
                {compact && l.change && <b className="ch09-q__change ch09-q__change--pres">{t.change}</b>}
              </td>
              {!compact && <td>{l.change ? <b className="ch09-q__change">{t.change}</b> : <span className="pl-gris">{t.inchange}</span>}</td>}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="ch09-q__bilan" role="status">
        {nChange ? gabarit(t.bilan, { n: nChange, total: lignes.length }) : t.bilanAucun}
      </p>
    </div>
  );

  if (pres)
    return (
      <div className="ch09-q ch09-q--pres" ref={racine}>
        {plan}
        {table}
      </div>
    );

  return (
    <div className="ch09-q" ref={racine}>
      <fieldset className="ch09-q__controles">
        <legend className="pl-capitales">{t.legendeProblemes}</legend>
        {d.problemes.map((pb) => (
          <div key={pb.id} className="ch09-q__probleme" data-actif={actifs[pb.id] || undefined}>
            <Bascule actif={!!actifs[pb.id]} onChange={(v) => basculer(pb.id, v)} libelle={pb.libelle} detail={<><span className="ch09-q__element">{pb.element}</span> · {pb.detail}</>} />
            {pb.curseur && actifs[pb.id] && (
              <Curseur
                libelle={pb.curseur.libelle}
                valeur={params[pb.curseur.cle]}
                min={pb.curseur.min}
                max={pb.curseur.max}
                pas={pb.curseur.pas}
                format={(v) => gabarit(pb.curseur!.format, { v: nbSouple(v, 1) })}
                onChange={(v) => setParams((q) => ({ ...q, [pb.curseur!.cle]: v }))}
              />
            )}
          </div>
        ))}
        <div className="ch09-q__actions">
          <Bouton discret onClick={reinitialiser}>{t.reinitialiser}</Bouton>
        </div>
      </fieldset>
      {plan}
      {table}
      <TraitRappel ligne={ligneRappel} />
    </div>
  );
}

/** Zone tampon (rayon = hauteur), bande d’incertitude et disque d’incertitude de position. */
function Zones({ l, a, ep, r, grain }: { l: LigneEvaluation; a: Arbre; ep: number; r: ReturnType<typeof repere>; grain: string }) {
  const [x, y] = r.pt(a.position);
  const { rayonMin, rayonMax } = l.scenario;
  const bande = rayonMax - rayonMin > 1e-9;
  return (
    <g>
      {bande && (
        <>
          <path d={anneau(x, y, rayonMin * r.k, rayonMax * r.k)} fill={`url(#${grain})`} fillRule="evenodd" className="ch09-bande" />
          <circle cx={x} cy={y} r={rayonMax * r.k} className="ch09-bande-bord" />
          {rayonMin > 0 && <circle cx={x} cy={y} r={rayonMin * r.k} className="ch09-bande-bord" />}
        </>
      )}
      <circle cx={x} cy={y} r={a.hauteur * r.k} className="pl-derive-zone" />
      {ep > 0 && <circle cx={x} cy={y} r={ep * r.k} className="ch09-incertitude" />}
    </g>
  );
}

/** Position telle qu’enregistrée (cercle gris creux) et vecteur vers la position reconstruite. */
function Fantome({ r, de, vers, fs, libelle, vecteur }: { r: ReturnType<typeof repere>; de: { x: number; y: number }; vers: { x: number; y: number }; fs: number; libelle?: string; vecteur?: string }) {
  const [x1, y1] = r.pt(de), [x2, y2] = r.pt(vers);
  const l = Math.hypot(x2 - x1, y2 - y1) || 1;
  const ux = (x2 - x1) / l, uy = (y2 - y1) / l;
  const fin = { x: x2 - ux * fs * 0.55, y: y2 - uy * fs * 0.55 };
  return (
    <g className="ch09-fantome">
      <circle cx={x1} cy={y1} r={fs * 0.32} className="ch09-fantome__point" />
      <path d={`M${x1 + ux * fs * 0.4} ${y1 + uy * fs * 0.4}L${fin.x} ${fin.y}`} className="pl-rappel" />
      <path d={`M${fin.x} ${fin.y}l${-ux * 7 - uy * 4} ${-uy * 7 + ux * 4}M${fin.x} ${fin.y}l${-ux * 7 + uy * 4} ${-uy * 7 - ux * 4}`} className="pl-trait" />
      {libelle && (
        <text x={x1 - fs * 0.4} y={y1 + fs * 1.35} textAnchor="end" fontSize={fs} className="pl-gris pl-masque">
          {libelle}
        </text>
      )}
      {vecteur && (
        <text x={(x1 + x2) / 2 - fs * 0.6} y={(y1 + y2) / 2 + fs * 0.3} textAnchor="end" fontSize={fs} className="pl-masque">
          {vecteur}
        </text>
      )}
    </g>
  );
}

/** Origine du repère réellement utilisé pendant le levé (axes tiretés courts). */
function OrigineLeve({ r, o, fs, nom }: { r: ReturnType<typeof repere>; o: { x: number; y: number }; fs: number; nom: string }) {
  const [x, y] = r.pt(o);
  const l = 9 * r.k;
  return (
    <g className="ch09-origine-leve">
      <path d={`M${x} ${y}H${x + l}M${x} ${y}V${y - l}`} className="pl-trait ch09-trait-tirete" />
      <circle cx={x} cy={y} r={fs * 0.22} className="pl-plein" />
      <text x={x + fs * 0.5} y={y - fs * 0.5} fontSize={fs} className="pl-fort pl-masque">
        {nom}
      </text>
    </g>
  );
}

function EtiquetteArbre({ x, y, fs, l, a, t, droite, gauche }: { x: number; y: number; fs: number; l: LigneEvaluation; a: Arbre & { enregistre: Arbre | null }; t: DonneesQualite["textes"]; droite: number; gauche: boolean }) {
  const h0 = a.enregistre?.hauteur;
  const hauteur = h0 != null && Math.abs(h0 - a.hauteur) > 1e-9 ? `${m(h0, 1)} → ${m(a.hauteur, 1)}` : m(a.hauteur, 1);
  // à gauche d’un arbre situé à l’ouest du bâtiment ; sous le point s’il déborderait du cadre à droite
  const cote = gauche ? "gauche" : x + fs * 9 > droite ? "dessous" : "droite";
  const lx = cote === "dessous" ? x : cote === "gauche" ? x - fs * 0.8 : x + fs * 0.8;
  return (
    <text x={lx} y={cote === "dessous" ? y + fs * 1.6 : y - fs * 0.25} fontSize={fs} textAnchor={cote === "dessous" ? "middle" : cote === "gauche" ? "end" : "start"} className="pl-masque">
      <tspan className="pl-fort">{l.id}</tspan>
      <tspan> · {hauteur}</tspan>
      <tspan x={lx} dy={fs * 1.15} className="pl-derive-texte pl-fort">
        {t.conclusions[l.scenario.conclusion]}
      </tspan>
      {!a.enregistre && (
        <tspan x={lx} dy={fs * 1.15} className="pl-gris">
          {t.absentInventaire}
        </tspan>
      )}
    </text>
  );
}
