/**
 * Fig. ch07-sig — un SIG décrit par ses composantes, dessinées autour des données réelles du
 * site (inventaire des arbres, emprise de l’école) plutôt qu’en schéma générique : chaque
 * instance (récepteur GNSS, QGIS, arboriste, protocole…) est reliée par une ligne de rappel à
 * la partie des données sur laquelle elle agit.
 */
import { useState } from "react";
import type { FigureProps } from "../../../../plateforme/types";
import { Choix } from "../../../../plateforme/ui";
import { repere, Motifs, Echelle } from "../../../../plateforme/plan";
import { useTaille } from "../../../../plateforme/interactions";
import { nb } from "../../../../plateforme/format";
import { pointLePlusProcheRect, type Rect } from "../../../../geometrie/plan.ts";
import { ARBRES_7, BATIMENTS, COLONNES } from "./donnees.ts";
import { distanceArbreBatiment } from "./analyse.ts";
import { useAncres, RectPlan, Etiquette, corps7 } from "./commun";
import "./ch07.css";

export type Cible = "geometrie" | "table" | "plan" | "attributs" | "derive" | "donnees" | "structure";
export interface DonneesComposantes {
  legende: string;
  tous: string;
  centre: string;
  table: string;
  plan: string;
  /** Nom de la colonne calculée (distance à l’école). */
  derive: string;
  /** Composantes dans l’ordre : en haut, à droite, en bas, à gauche des données. */
  composantes: { id: string; nom: string; instances: { nom: string; role: string; cible: Cible }[] }[];
  agitSur: string;
  cibles: Record<Cible, string>;
}

const EXTRAIT = ["A", "B", "C"];
const POSITIONS = ["haut", "droite", "bas", "gauche"] as const;
/** Cadrage du petit plan : l’école et les arbres A, B, C. */
const CADRAGE: Rect = { xmin: 36, xmax: 78, ymin: 24, ymax: 70 };
const ancreDe = (c: Cible) => (c === "structure" ? "cible-table" : `cible-${c}`);

export function Composantes({ donnees: d, mode }: FigureProps<DonneesComposantes>) {
  const [choix, setChoix] = useState<string>("tous");
  const [racine, { largeur, hauteur }] = useTaille<HTMLDivElement>();
  const large = largeur >= 1100;
  const ancres = useAncres(racine, large);
  const [cadre, tp] = useTaille<HTMLDivElement>();
  const fs = corps7(largeur, mode);
  const ecole = BATIMENTS[0];
  const extrait = ARBRES_7.filter((a) => EXTRAIT.includes(a.id));

  const lp = tp.largeur;
  const hp = Math.max(170, Math.min(300, (lp - 8) * ((CADRAGE.ymax - CADRAGE.ymin) / (CADRAGE.xmax - CADRAGE.xmin)) + fs * 2.4));
  const r = lp > 0 ? repere(CADRAGE, lp, hp, { g: 4, d: 4, h: 4, b: fs * 2.2 }) : null;
  const actif = (id: string) => choix === "tous" || choix === id;

  // lignes de rappel : de chaque instance vers le point le plus proche de sa cible
  const lignes: { cle: string; d: string; fort: boolean }[] = [];
  if (large)
    d.composantes.forEach((c, ci) =>
      c.instances.forEach((inst, k) => {
        const a = ancres[`inst-${c.id}-${k}`], b = ancres[ancreDe(inst.cible)];
        if (!a || !b) return;
        const pos = POSITIONS[ci % 4];
        const depart: [number, number] =
          pos === "haut" ? [a.x + a.l / 2, a.y + a.h] : pos === "bas" ? [a.x + a.l / 2, a.y] : pos === "gauche" ? [a.x + a.l, a.y + a.h / 2] : [a.x, a.y + a.h / 2];
        const q = pointLePlusProcheRect({ x: depart[0], y: depart[1] }, { xmin: b.x, xmax: b.x + b.l, ymin: b.y, ymax: b.y + b.h });
        lignes.push({ cle: `${c.id}-${k}`, d: `M${depart[0]} ${depart[1]}L${q.x} ${q.y}`, fort: choix === c.id });
      }),
    );

  const cibleActive = (cible: Cible) =>
    choix === "donnees" ? cible === "donnees" : d.composantes.some((c) => choix === c.id && c.instances.some((i) => ancreDe(i.cible) === ancreDe(cible)));
  const marque = (cible: Cible) => ({ "data-ancre": ancreDe(cible), ...(cibleActive(cible) ? { "data-cible-active": true } : {}) });

  const centre = (
    <div className="ch07-sig__centre" {...marque("donnees")}>
      <p className="pl-capitales">{d.centre}</p>
      <div className="ch07-sig__donnees">
        <div className="pl-tableau-cadre" {...marque("table")}>
          <table className="pl-tableau ch07-table">
            <caption>{d.table}</caption>
            <thead>
              <tr>
                <th scope="col">{COLONNES.arbres[0]}</th>
                <th scope="col">{COLONNES.arbres[1]}</th>
                <th scope="col" className="pl-num">{COLONNES.arbres[2]}</th>
                <th scope="col">{COLONNES.arbres[3]}</th>
                <th scope="col" className="pl-derive-cellule pl-num" {...marque("derive")}>
                  +{" "}
                  {d.derive}
                </th>
              </tr>
            </thead>
            <tbody {...marque("attributs")}>
              {extrait.map((a) => (
                <tr key={a.id}>
                  <th scope="row">{a.id}</th>
                  <td>{a.essence}</td>
                  <td className="pl-num">{nb(a.hauteur)}</td>
                  <td>{a.date}</td>
                  <td className="pl-derive-cellule pl-num" data-ancre="cible-derive">
                    {nb(distanceArbreBatiment(a, ecole), 1)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="ch07-sig__plan" ref={cadre} style={{ height: hp }}>
          {r && (
            <svg width={lp} height={hp} className="ch07-plan" role="img" aria-label={d.plan} {...marque("plan")}>
              <Motifs id="ch07s" />
              <RectPlan r={r} rect={ecole.emprise} motif="ch07s-hachures" />
              <Etiquette x={r.x(50)} y={r.y(35) + fs * 0.35} fs={fs * 0.9} ancre="middle">
                {ecole.id}
              </Etiquette>
              {extrait.map((a) => {
                const q = pointLePlusProcheRect(a.position, ecole.emprise);
                return <path key={"d" + a.id} d={`M${r.pt(a.position).join(" ")}L${r.pt(q).join(" ")}`} className="pl-derive-trait" strokeDasharray="4 3" />;
              })}
              <g {...marque("geometrie")}>
                {extrait.map((a) => {
                  const [x, y] = r.pt(a.position);
                  return <circle key={a.id} cx={x} cy={y} r={4.5} className="pl-plein" />;
                })}
              </g>
              {extrait.map((a) => {
                const [x, y] = r.pt(a.position);
                return (
                  <Etiquette key={"e" + a.id} x={x + fs * 0.6} y={y - fs * 0.3} fs={fs}>
                    {a.id}
                  </Etiquette>
                );
              })}
              <Echelle r={r} metres={10} x={4} y={hp - fs * 0.5} fs={Math.max(fs, 16.5)} />
            </svg>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="ch07-sig" data-mode={mode} data-disposition={large ? "large" : "compacte"} data-choix={choix} ref={racine}>
      <Choix
        legende={d.legende}
        horizontal={largeur >= 700}
        valeur={choix}
        onChange={setChoix}
        options={[{ valeur: "tous", libelle: d.tous }, { valeur: "donnees", libelle: d.centre }, ...d.composantes.map((c) => ({ valeur: c.id, libelle: c.nom }))]}
      />
      <div className="ch07-sig__grille">
        {centre}
        {d.composantes.map((c, ci) => (
          <section key={c.id} className={`ch07-sig__groupe ch07-sig__groupe--${POSITIONS[ci % 4]}`} data-actif={actif(c.id) || undefined} data-composante={c.id} aria-label={c.nom}>
            <h4 className="pl-capitales">{c.nom}</h4>
            <ul>
              {c.instances.map((inst, k) => (
                <li key={k} data-ancre={`inst-${c.id}-${k}`}>
                  <b>{inst.nom}</b>
                  <span>{inst.role}</span>
                  <small>
                    {d.agitSur} {d.cibles[inst.cible]}
                  </small>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
      {large && (
        <svg className="ch07-rappels" width={largeur} height={hauteur} aria-hidden="true">
          {lignes.map((l) => (
            <path key={l.cle} d={l.d} className={l.fort ? "pl-trait" : "pl-rappel"} strokeWidth={l.fort ? 1.6 : undefined} opacity={choix === "tous" || l.fort ? 1 : 0.22} data-lien={l.cle} />
          ))}
        </svg>
      )}
    </div>
  );
}
