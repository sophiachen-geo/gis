/**
 * Fig. ch07-couches — les couches organisent l’affichage, pas forcément le stockage :
 * trois couches définies sur une même table, une table sans géométrie qui n’a aucune couche,
 * une table produite par une jointure spatiale qui devient une couche à son tour.
 */
import { useState } from "react";
import type { FigureProps } from "../../../../plateforme/types";
import { Bascule } from "../../../../plateforme/ui";
import { repere, Motifs, Echelle } from "../../../../plateforme/plan";
import { useTaille } from "../../../../plateforme/interactions";
import { nb } from "../../../../plateforme/format";
import { ARBRES_7, BATIMENTS, ESSENCES, TERRAIN_7, ETIQUETTE_ARBRE } from "./donnees.ts";
import { requeteEssence, jointurePlusProche } from "./analyse.ts";
import { useAncres, RectPlan, Etiquette, placeEtiquette, corps7 } from "./commun";
import "./ch07.css";

export type TableId = "arbres" | "batiments" | "essences" | "jointure";
export type CoucheId = "arbres" | "erables" | "hauteur" | "batiments" | "liens";
export interface DonneesCouches {
  stockage: string;
  carte: string;
  apercu: string;
  lignes: string;
  tables: Record<TableId, string>;
  descriptions: Record<TableId, string>;
  couches: { id: CoucheId; nom: string; source: TableId[]; definition: string }[];
  sansCouche: string;
  jointure: string;
}

const TABLES: TableId[] = ["arbres", "batiments", "essences", "jointure"];

export function Couches({ donnees: d, mode }: FigureProps<DonneesCouches>) {
  const [visibles, setVisibles] = useState<CoucheId[]>(["arbres", "batiments"]);
  const [racine, { largeur, hauteur }] = useTaille<HTMLDivElement>();
  const large = largeur >= 940;
  const ancres = useAncres(racine, large);
  const [cadre, tp] = useTaille<HTMLDivElement>();
  const fs = corps7(largeur, mode);
  const lp = tp.largeur;
  const hp = Math.max(220, Math.min(460, (lp - 16) * 0.8 + 8 + fs * 2.4));
  const r = lp > 0 ? repere(TERRAIN_7, lp, hp, { g: 8, d: 8, h: 8, b: fs * 2.4 }) : null;

  const jp = jointurePlusProche(ARBRES_7, BATIMENTS);
  const erables = requeteEssence(ARBRES_7, "érable");
  const nbLignes: Record<TableId, number> = { arbres: ARBRES_7.length, batiments: BATIMENTS.length, essences: ESSENCES.length, jointure: jp.length };
  const vue = (id: CoucheId) => visibles.includes(id);
  const basculer = (id: CoucheId, v: boolean) => setVisibles((l) => (v ? [...l, id] : l.filter((x) => x !== id)));
  const sansCouche = (t: TableId) => !d.couches.some((c) => c.source.includes(t));

  // lignes de rappel : table → couches qui en proviennent ; tables sources → table de jointure
  const traits: { cle: string; d: string; fort: boolean; derive?: boolean }[] = [];
  if (large) {
    for (const c of d.couches)
      for (const t of c.source) {
        const a = ancres[`table-${t}`], b = ancres[`couche-${c.id}`];
        if (!a || !b) continue;
        const x1 = a.x + a.l, y1 = a.y + a.h / 2, x2 = b.x, y2 = b.y + b.h / 2;
        const xm = (x1 + x2) / 2;
        traits.push({ cle: `${t}-${c.id}`, d: `M${x1} ${y1}C${xm} ${y1} ${xm} ${y2} ${x2} ${y2}`, fort: vue(c.id) });
      }
    const j = ancres["table-jointure"];
    for (const t of ["arbres", "batiments"] as TableId[]) {
      const a = ancres[`table-${t}`];
      if (!a || !j) continue;
      const x = a.x - 14;
      traits.push({ cle: `j-${t}`, d: `M${a.x - 4} ${a.y + a.h / 2}H${x}V${j.y + j.h / 2}H${j.x - 4}`, fort: true, derive: true });
    }
  }

  const echantillon = (id: CoucheId) => (
    <svg viewBox="0 0 42 24" aria-hidden="true">
      <Motifs id={`ch07c-e-${id}`} />
      {id === "arbres" && <circle cx="21" cy="12" r="4" className="pl-plein" />}
      {id === "erables" && (
        <>
          <circle cx="21" cy="12" r="8" className="pl-derive-trait" />
          <circle cx="21" cy="12" r="3.5" className="pl-plein" />
        </>
      )}
      {id === "hauteur" && (
        <>
          <circle cx="13" cy="14" r="5" className="pl-trait" />
          <circle cx="29" cy="12" r="8.5" className="pl-trait" />
        </>
      )}
      {id === "batiments" && (
        <>
          <rect x="7" y="4" width="28" height="16" fill={`url(#ch07c-e-${id}-hachures)`} />
          <rect x="7" y="4" width="28" height="16" className="pl-trait" />
        </>
      )}
      {id === "liens" && (
        <>
          <path d="M6 18L34 6" className="pl-derive-trait" />
          <circle cx="6" cy="18" r="3.5" className="pl-plein" />
        </>
      )}
    </svg>
  );

  const rayonHauteur = (h: number) => (r ? Math.sqrt(h / 14) * 3.2 * r.k : 0);
  const plan = r && (
    <svg width={lp} height={hp} className="ch07-plan" role="img" aria-label={`${d.apercu} : ${d.couches.filter((c) => vue(c.id)).map((c) => c.nom).join(", ")}`} data-couches={visibles.join(" ")}>
      <Motifs id="ch07c" />
      <RectPlan r={r} rect={TERRAIN_7} className="pl-contexte" />
      {vue("batiments") &&
        BATIMENTS.map((b) => (
          <g key={b.id} data-couche="batiments">
            <RectPlan r={r} rect={b.emprise} motif="ch07c-hachures" />
            <Etiquette x={r.x((b.emprise.xmin + b.emprise.xmax) / 2)} y={r.y((b.emprise.ymin + b.emprise.ymax) / 2) + fs * 0.35} fs={fs * 0.9} ancre="middle">
              {b.id}
            </Etiquette>
          </g>
        ))}
      {vue("hauteur") && ARBRES_7.map((a) => <circle key={"h" + a.id} cx={r.x(a.position.x)} cy={r.y(a.position.y)} r={rayonHauteur(a.hauteur)} className="pl-trait" data-couche="hauteur" />)}
      {vue("liens") &&
        jp.map((l) => {
          const a = ARBRES_7.find((x) => x.id === l.id)!;
          return <path key={"l" + l.id} d={`M${r.pt(a.position).join(" ")}L${r.pt(l.point).join(" ")}`} className="pl-derive-trait" data-couche="liens" />;
        })}
      {vue("erables") && erables.map((id) => {
        const a = ARBRES_7.find((x) => x.id === id)!;
        return <circle key={"e" + id} cx={r.x(a.position.x)} cy={r.y(a.position.y)} r={fs * 0.62} className="pl-derive-trait" data-couche="erables" />;
      })}
      {(vue("arbres") || vue("liens") || vue("erables") || vue("hauteur")) &&
        ARBRES_7.filter((a) => vue("arbres") || vue("liens") || vue("hauteur") || erables.includes(a.id)).map((a) => {
          const e = placeEtiquette(r, a.position, fs, ETIQUETTE_ARBRE[a.id]);
          return (
            <g key={a.id} data-couche="points">
              <circle cx={r.x(a.position.x)} cy={r.y(a.position.y)} r={3.6} className="pl-plein" />
              {vue("arbres") && (
                <Etiquette x={e.x} y={e.y} fs={fs * 0.9} ancre={e.ancre}>
                  {a.id}
                </Etiquette>
              )}
            </g>
          );
        })}
      <Echelle r={r} metres={20} x={8} y={hp - fs * 0.5} fs={mode === "presentation" ? Math.max(fs, 19.6) : Math.max(fs, 16.5)} />
    </svg>
  );

  return (
    <div className="ch07-couches" data-mode={mode} data-disposition={large ? "large" : "compacte"} ref={racine}>
      <section className="ch07-couches__stockage" aria-label={d.stockage}>
        <p className="pl-capitales ch07-couches__titre">{d.stockage}</p>
        <ul>
          {TABLES.map((t) => (
            <li key={t} data-ancre={`table-${t}`} data-table={t} data-derive={t === "jointure" || undefined}>
              <b className={t === "jointure" ? "pl-info" : undefined}>{d.tables[t]}</b>
              <span>
                {nb(nbLignes[t])} {d.lignes} · {d.descriptions[t]}
              </span>
              {t === "jointure" && <small>{d.jointure}</small>}
              {sansCouche(t) && <small>{d.sansCouche}</small>}
            </li>
          ))}
        </ul>
      </section>
      <section className="ch07-couches__carte" aria-label={d.carte}>
        <p className="pl-capitales ch07-couches__titre">{d.carte}</p>
        <div className="ch07-couches__liste">
          {d.couches.map((c) => (
            <div key={c.id} data-ancre={`couche-${c.id}`} data-couche={c.id}>
              <Bascule actif={vue(c.id)} onChange={(v) => basculer(c.id, v)} libelle={c.nom} detail={c.definition} echantillon={echantillon(c.id)} />
            </div>
          ))}
        </div>
      </section>
      <section className="ch07-couches__apercu" aria-label={d.apercu}>
        <p className="pl-capitales ch07-couches__titre">{d.apercu}</p>
        <div ref={cadre} style={{ height: hp }}>
          {plan}
        </div>
      </section>
      {large && (
        <svg className="ch07-rappels" width={largeur} height={hauteur} aria-hidden="true">
          {traits.map((t) => (
            <path key={t.cle} d={t.d} className={t.derive ? "pl-derive-trait" : t.fort ? "pl-trait" : "pl-rappel"} strokeDasharray={t.derive ? "5 4" : undefined} opacity={t.fort || t.derive ? 1 : 0.45} />
          ))}
        </svg>
      )}
    </div>
  );
}
