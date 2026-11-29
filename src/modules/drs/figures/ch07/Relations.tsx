/**
 * Fig. ch07-relations — neuf relations spatiales calculées sur le même plan : localisation,
 * distance, direction, proximité, inclusion, intersection, adjacence, connectivité,
 * distribution. Un sélecteur, un plan ; la relation est tracée comme une ligne de
 * construction (encre d’accent = information produite) et sa valeur s’affiche en regard.
 */
import { useState, type ReactNode } from "react";
import type { FigureProps } from "../../../../plateforme/types";
import { Etapes, Choix, Lecture } from "../../../../plateforme/ui";
import { repere, Motifs, Axes, Cote } from "../../../../plateforme/plan";
import { useTaille } from "../../../../plateforme/interactions";
import { nb, m, couple } from "../../../../plateforme/format";
import { pointLePlusProcheRect, aireRect, type Point } from "../../../../geometrie/plan.ts";
import { ARBRES_7, BATIMENTS, SECTEURS, RESEAU, TERRAIN_7, CENTRE_ECOLE, ORIGINE_RESEAU, DESTINATIONS, ETIQUETTE_ARBRE } from "./donnees.ts";
import { distanceArbreBatiment, direction, secteursContenant, secteursIntersectes, voisinage, pointDeContact, limiteCommune, itineraire, plusProchesVoisins, indicePlusProcheVoisin } from "./analyse.ts";
import { remplir, RectPlan, Etiquette, placeEtiquette, activable, corps7 } from "./commun";
import "./ch07.css";

export type Relation = "localisation" | "distance" | "direction" | "proximite" | "inclusion" | "intersection" | "adjacence" | "connectivite" | "distribution";
const ORDRE: Relation[] = ["localisation", "distance", "direction", "proximite", "inclusion", "intersection", "adjacence", "connectivite", "distribution"];
type Semis = "boise" | "cour" | "tous";

export interface DonneesRelations {
  relation?: Relation;
  legende: string;
  sujet: string;
  relations: Record<Relation, { nom: string; question: string; operation: string; donnee?: boolean }>;
  libelles: {
    sujet: string; question: string; operation: string; resultat: string; donnee: string; information: string; aucun: string; nonRelie: string;
    volOiseau: string; parReseau: string; coinSeulement: string; observee: string; attendue: string; regroupement: string; dispersion: string;
    rapport: string; aire: string; azimut: string;
  };
  semis: Record<Semis, string>;
}

const BOISE = ARBRES_7.filter((a) => secteursContenant(a.position, SECTEURS)[0]?.id === "S3").map((a) => a.id);
const membres = (s: Semis) => ARBRES_7.filter((a) => (s === "tous" ? true : s === "boise" ? BOISE.includes(a.id) : !BOISE.includes(a.id)));

export function Relations({ donnees: d, mode }: FigureProps<DonneesRelations>) {
  const pres = mode === "presentation";
  const [i, setI] = useState(Math.max(0, ORDRE.indexOf(d.relation ?? "localisation")));
  const rel = ORDRE[i];
  const [idArbre, setArbre] = useState("A");
  const [idBat, setBat] = useState("B-2");
  const [idSect, setSect] = useState("S2");
  const [dest, setDest] = useState(DESTINATIONS[0]);
  const [semis, setSemis] = useState<Semis>("boise");

  const [racine, { largeur }] = useTaille<HTMLDivElement>();
  const [cadre, t] = useTaille<HTMLDivElement>();
  const fs = corps7(largeur, mode);
  const fsAxe = pres ? Math.max(fs, 19.6) : Math.max(fs, 16.5);
  const marges = { g: fsAxe * 2.3, d: fs * 1.2, h: fs * 1.6, b: fsAxe * 2.2 };
  const lp = t.largeur;
  const hp = pres ? t.hauteur : Math.min(680, Math.max(260, (lp - marges.g - marges.d) * 0.8 + marges.h + marges.b));
  const r = lp > 0 && hp > 0 ? repere(TERRAIN_7, lp, hp, marges) : null;
  const motif = "ch07r";

  const arbre = ARBRES_7.find((a) => a.id === idArbre)!;
  const bat = BATIMENTS.find((b) => b.id === idBat)!;
  const sect = SECTEURS.find((s) => s.id === idSect)!;
  const ecole = BATIMENTS[0];
  const surArbre = ["localisation", "distance", "direction", "proximite", "inclusion"].includes(rel);
  const L = d.libelles;
  const R = d.relations[rel];

  // ── calcul de la relation choisie : valeur, détails, tracé
  let sujet = "", resultat: ReactNode = null, details: [ReactNode, ReactNode][] = [];
  let trace: ReactNode = null;
  let idQuestion = "";
  if (r) {
    const P = (p: Point) => r.pt(p);
    if (surArbre) {
      sujet = `${arbre.id} (${arbre.essence})`;
      idQuestion = arbre.id;
    }
    if (rel === "localisation") {
      const [x, y] = P(arbre.position);
      resultat = couple(arbre.position.x, arbre.position.y);
      trace = (
        <g>
          <path d={`M${x} ${y}V${r.y(0)}M${x} ${y}H${r.x(0)}`} className="pl-rappel" />
          <Etiquette x={x + fs * 0.8} y={y + fs * 1.3} fs={fs}>
            {couple(arbre.position.x, arbre.position.y)}
          </Etiquette>
        </g>
      );
    } else if (rel === "distance") {
      const q = pointLePlusProcheRect(arbre.position, ecole.emprise);
      const dist = distanceArbreBatiment(arbre, ecole);
      resultat = m(dist, 1);
      details = [[`${ecole.id}`, ecole.nom]];
      trace = <Cote r={r} a={arbre.position} b={q} texte={m(dist, 1)} fs={fs} derivee cote={arbre.position.x >= q.x ? "droite" : "gauche"} />;
    } else if (rel === "direction") {
      const dir = direction(CENTRE_ECOLE, arbre.position);
      resultat = `${L.azimut} ${nb(dir.azimut)}°, ${dir.secteur}`;
      const [cx, cy] = P(CENTRE_ECOLE), [ax, ay] = P(arbre.position);
      const ray = Math.min(fs * 3.4, Math.hypot(ax - cx, ay - cy) * 0.6);
      const th = (dir.azimut * Math.PI) / 180;
      const ex = cx + ray * Math.sin(th), ey = cy - ray * Math.cos(th);
      const grand = dir.azimut > 180 ? 1 : 0;
      const mi = th / 2;
      trace = (
        <g>
          <path d={`M${cx} ${cy}V${cy - ray * 1.15}`} className="pl-trait" markerEnd={`url(#${motif}-fleche)`} />
          <text x={cx - fs * 0.45} y={cy - ray * 1.15 + fs * 0.35} fontSize={fs} textAnchor="end" className="pl-fort pl-masque">N</text>
          <path d={`M${cx} ${cy}L${ax} ${ay}`} className="pl-derive-trait" markerEnd={`url(#${motif}-fleche-derive)`} />
          {dir.azimut > 0.5 && <path d={`M${cx} ${cy - ray}A${ray} ${ray} 0 ${grand} 1 ${ex} ${ey}`} className="pl-derive-trait" />}
          <text x={cx + (ray + fs * 0.9) * Math.sin(mi) + (dir.azimut < 0.5 ? fs * 0.9 : 0)} y={cy - (ray + fs * 0.6) * Math.cos(mi)} fontSize={fs} textAnchor="middle" className="pl-derive-texte pl-fort pl-masque">
            {nb(dir.azimut)}°
          </text>
          <path d={`M${cx - 5} ${cy}h10M${cx} ${cy - 5}v10`} className="pl-trait pl-trait--fort" />
        </g>
      );
    } else if (rel === "proximite") {
      const liens = BATIMENTS.map((b) => ({ b, d: distanceArbreBatiment(arbre, b), q: pointLePlusProcheRect(arbre.position, b.emprise) })).sort((u, v) => u.d - v.d);
      resultat = `${liens[0].b.id} (${liens[0].b.nom}), ${m(liens[0].d, 1)}`;
      details = liens.map((l, k) => [l.b.id, <span key={k} className={k === 0 ? "pl-info" : undefined}>{m(l.d, 1)}</span>]);
      const [ax, ay] = P(arbre.position);
      trace = (
        <g>
          {liens.map((l, k) => {
            const [qx, qy] = P(l.q);
            return (
              <g key={l.b.id}>
                <path d={`M${ax} ${ay}L${qx} ${qy}`} className="pl-derive-trait" strokeWidth={k === 0 ? 2.6 : 1} strokeDasharray={k === 0 ? undefined : "4 4"} />
                <text x={(ax + qx) / 2} y={(ay + qy) / 2 - fs * 0.3} fontSize={fs * (k === 0 ? 1 : 0.88)} textAnchor="middle" className={"pl-derive-texte pl-masque" + (k === 0 ? " pl-fort" : "")}>
                  {m(l.d, 1)}
                </text>
              </g>
            );
          })}
        </g>
      );
    } else if (rel === "inclusion") {
      const s = secteursContenant(arbre.position, SECTEURS);
      resultat = s.length ? s.map((x) => `${x.id} (${x.nom})`).join(", ") : L.aucun;
      const contenus = s.length ? ARBRES_7.filter((a) => secteursContenant(a.position, [s[0]]).length).map((a) => a.id) : [];
      if (s.length) details = [[s[0].id, contenus.join(", ")]];
      trace = (
        <g>
          {s.map((x) => (
            <g key={x.id}>
              <RectPlan r={r} rect={{ xmin: x.emprise.xmin + 0.6, xmax: x.emprise.xmax - 0.6, ymin: x.emprise.ymin + 0.6, ymax: x.emprise.ymax - 0.6 }} className="pl-derive-zone" />
              <text x={r.x(x.emprise.xmin) + fs * 0.6} y={r.y(x.emprise.ymin) - fs * 0.6} fontSize={fs * 1.1} className="pl-derive-texte pl-fort pl-masque">
                {x.id}
              </text>
            </g>
          ))}
        </g>
      );
    } else if (rel === "intersection") {
      sujet = `${bat.id} (${bat.nom})`;
      idQuestion = bat.id;
      const inter = secteursIntersectes(bat.emprise, SECTEURS);
      const contenu = inter.length === 1 && Math.abs(inter[0].aire - aireRect(bat.emprise)) < 1e-6;
      resultat = inter.map((x) => x.secteur.id).join(", ");
      details = [...inter.map((x): [ReactNode, ReactNode] => [x.secteur.id, <span key={x.secteur.id} className="pl-info">{`${L.aire} ${nb(x.aire)} m²`}</span>]), [d.relations.inclusion.nom, contenu ? `${inter[0].secteur.id}` : L.aucun]];
      trace = (
        <g>
          {inter.map((x) => (
            <g key={x.secteur.id}>
              <RectPlan r={r} rect={x.commun} className="pl-derive-zone" />
              <text x={r.x((x.commun.xmin + x.commun.xmax) / 2)} y={r.y(x.commun.ymin) + fs * 1.25} fontSize={fs * 0.92} textAnchor="middle" className="pl-derive-texte pl-fort pl-masque">
                {x.secteur.id}
              </text>
            </g>
          ))}
        </g>
      );
    } else if (rel === "adjacence") {
      sujet = `${sect.id} (${sect.nom})`;
      idQuestion = sect.id;
      const v = voisinage(sect, SECTEURS);
      resultat = v.adjacents.map((x) => x.id).join(", ") || L.aucun;
      details = [[L.coinSeulement, v.coins.map((x) => x.id).join(", ") || L.aucun]];
      trace = (
        <g>
          <RectPlan r={r} rect={sect.emprise} className="pl-trait pl-trait--fort" />
          {v.adjacents.map((x) => {
            const seg = limiteCommune(sect.emprise, x.emprise)!;
            const [x1, y1] = P(seg[0]), [x2, y2] = P(seg[1]);
            const c = { x: (x.emprise.xmin + x.emprise.xmax) / 2, y: (x.emprise.ymin + x.emprise.ymax) / 2 };
            return (
              <g key={x.id}>
                <path d={`M${x1} ${y1}L${x2} ${y2}`} className="pl-derive-trait" strokeWidth={5} />
                <text x={r.x(c.x)} y={r.y(c.y) + fs * 1.9} fontSize={fs} textAnchor="middle" className="pl-derive-texte pl-fort pl-masque">
                  {x.id}
                </text>
              </g>
            );
          })}
          {v.coins.map((x) => {
            const p = pointDeContact(sect.emprise, x.emprise)!;
            const [px, py] = P(p);
            return (
              <g key={x.id}>
                <circle cx={px} cy={py} r={7} className="pl-derive-trait" strokeDasharray="2 2" />
                <text x={px + fs * 0.7} y={py - fs * 0.7} fontSize={fs * 0.9} className="pl-derive-texte pl-masque">
                  {x.id} : {L.coinSeulement}
                </text>
              </g>
            );
          })}
        </g>
      );
    } else if (rel === "connectivite") {
      const nd = RESEAU.noeuds[dest];
      sujet = nd.nom ?? nd.id;
      idQuestion = nd.nom ?? nd.id;
      const it = itineraire(RESEAU, ORIGINE_RESEAU, dest);
      resultat = it.chemin ? `${m(it.chemin.longueur, 1)} ${L.parReseau}` : L.nonRelie;
      details = [[L.volOiseau, m(it.volOiseau, 1)]];
      const [ox, oy] = P(RESEAU.noeuds[ORIGINE_RESEAU].p), [dx, dy] = P(nd.p);
      trace = (
        <g>
          <path d={`M${ox} ${oy}L${dx} ${dy}`} className="pl-derive-trait" strokeDasharray="3 5" strokeWidth={1.2} />
          <text x={(ox + dx) / 2 + fs * 0.4} y={(oy + dy) / 2 + fs * 0.4} fontSize={fs * 0.88} className="pl-derive-texte pl-masque">
            {m(it.volOiseau, 1)}
          </text>
          {it.chemin && <path d={"M" + it.chemin.sommets.map((k) => P(RESEAU.noeuds[k].p).join(" ")).join("L")} className="pl-derive-trait" strokeWidth={4.5} strokeLinejoin="round" />}
          {!it.chemin && (
            <text x={dx} y={dy - fs * 0.9} fontSize={fs} textAnchor="middle" className="pl-derive-texte pl-fort pl-masque">
              {L.nonRelie}
            </text>
          )}
        </g>
      );
    } else if (rel === "distribution") {
      sujet = d.semis[semis];
      idQuestion = d.semis[semis];
      const pts = membres(semis);
      const ind = indicePlusProcheVoisin(pts.map((a) => a.position), aireRect(TERRAIN_7));
      resultat = `${m(ind.observee, 1)} (${ind.rapport < 1 ? L.regroupement : L.dispersion})`;
      details = [[L.observee, <span key="o" className="pl-info">{m(ind.observee, 1)}</span>], [L.attendue, m(ind.attendue, 1)], [L.rapport, <span key="r" className="pl-info">{nb(ind.rapport, 2)}</span>]];
      const v = plusProchesVoisins(pts.map((a) => a.position));
      trace = (
        <g>
          {v.map((x) => {
            const [x1, y1] = P(pts[x.i].position), [x2, y2] = P(pts[x.j].position);
            const l = Math.hypot(x2 - x1, y2 - y1) || 1;
            const k = 6 / l;
            return <path key={x.i} d={`M${x1 + (x2 - x1) * k} ${y1 + (y2 - y1) * k}L${x2 - (x2 - x1) * k} ${y2 - (y2 - y1) * k}`} className="pl-derive-trait" markerEnd={`url(#${motif}-fleche-derive)`} />;
          })}
        </g>
      );
    }
  }

  // ── plan
  const voirReseau = rel === "connectivite";
  const plan = r && (
    <svg width={lp} height={hp} className="ch07-plan" role="group" aria-label="Plan du site : secteurs, sentiers, bâtiments et arbres">
      <Motifs id={motif} />
      <Axes r={r} pas={10} fs={fsAxe} longueurX={TERRAIN_7.xmax + 6} longueurY={TERRAIN_7.ymax + 6} />
      {/* secteurs d’entretien : contexte (gris), sujets en mode adjacence */}
      {SECTEURS.map((s) => (
        <g key={s.id} className={rel === "adjacence" ? "ch07-cible" : undefined} {...(rel === "adjacence" ? activable(() => setSect(s.id), `Secteur ${s.id}, ${s.nom}`, s.id === idSect) : {})}>
          <RectPlan r={r} rect={s.emprise} className="pl-contexte" style={rel === "adjacence" ? { fill: "transparent" } : undefined} />
          <text x={r.x(s.emprise.xmin) + fs * 0.4} y={r.y(s.emprise.ymax) + fs * 1.15} fontSize={fs * 0.86} className="pl-gris pl-capitales-svg pl-masque">
            {s.id}
          </text>
        </g>
      ))}
      {/* sentiers : contexte, ou données en mode connectivité */}
      <path d={RESEAU.troncons.map(([a, b]) => `M${r.pt(RESEAU.noeuds[a].p).join(" ")}L${r.pt(RESEAU.noeuds[b].p).join(" ")}`).join("")} className={voirReseau ? "pl-trait" : "pl-contexte"} strokeWidth={voirReseau ? 2 : 1} strokeDasharray={voirReseau ? undefined : "1 3"} />
      {BATIMENTS.map((b) => {
        const actif = rel === "intersection";
        return (
          <g key={b.id} className={actif ? "ch07-cible" : undefined} pointerEvents={actif ? undefined : "none"} {...(actif ? activable(() => setBat(b.id), `Bâtiment ${b.id}, ${b.nom}`, b.id === idBat) : {})}>
            <RectPlan r={r} rect={b.emprise} motif={`${motif}-hachures`} className={actif && b.id === idBat ? "pl-trait pl-trait--fort" : "pl-trait"} />
            <Etiquette x={r.x(b.emprise.xmin) + fs * 0.35} y={r.y(b.emprise.ymax) + fs * 1.05} fs={fs * 0.9}>
              {b.id}
            </Etiquette>
          </g>
        );
      })}
      <g pointerEvents="none">{trace}</g>
      {/* portes et entrées : destinations en mode connectivité */}
      {voirReseau &&
        RESEAU.noeuds.map((nd, k) => {
          if (!nd.nom) return null;
          const [x, y] = r.pt(nd.p);
          const estDest = DESTINATIONS.includes(k);
          const origine = k === ORIGINE_RESEAU;
          const choisi = k === dest;
          return (
            <g key={nd.id} className={estDest ? "ch07-cible" : undefined} {...(estDest ? activable(() => setDest(k), nd.nom, choisi) : {})}>
              <circle cx={x} cy={y} r={fs * 0.95} fill="transparent" />
              <rect x={x - 5} y={y - 5} width={10} height={10} className={origine || choisi ? "pl-plein" : "pl-creux"} />
              {(origine || choisi) && (
                <Etiquette x={x + (nd.p.x > 70 ? -fs * 0.7 : fs * 0.7)} y={y + (origine ? fs * 1.3 : -fs * 0.7)} fs={fs * 0.9} ancre={nd.p.x > 70 ? "end" : "start"}>
                  {nd.nom}
                </Etiquette>
              )}
            </g>
          );
        })}
      {/* arbres : données */}
      {ARBRES_7.map((a) => {
        const [x, y] = r.pt(a.position);
        const e = placeEtiquette(r, a.position, fs, ETIQUETTE_ARBRE[a.id]);
        const choisi = surArbre && a.id === idArbre;
        const horsSemis = rel === "distribution" && !membres(semis).includes(a);
        const discret = voirReseau || horsSemis;
        return (
          <g key={a.id} className={surArbre ? "ch07-cible" : undefined} pointerEvents={surArbre ? undefined : "none"} {...(surArbre ? activable(() => setArbre(a.id), `Arbre ${a.id}, ${a.essence}`, choisi) : {})}>
            <circle cx={x} cy={y} r={fs * 0.9} fill="transparent" />
            {choisi && <circle cx={x} cy={y} r={fs * 0.6} className="pl-trait" strokeDasharray="2 2.5" />}
            <circle cx={x} cy={y} r={choisi ? 5 : 4} className={discret ? "pl-creux" : "pl-plein"} />
            <Etiquette x={e.x} y={e.y} fs={fs} ancre={e.ancre} className={discret ? "pl-gris" : "pl-fort"}>
              {a.id}
            </Etiquette>
          </g>
        );
      })}
    </svg>
  );

  const question = remplir(R.question, { id: idQuestion });
  return (
    <div className="ch07-relations" data-mode={mode} data-relation={rel} ref={racine}>
      <div className="ch07-relations__selecteur">
        <Etapes libelle={d.legende} etapes={ORDRE.map((o) => d.relations[o].nom)} courant={i} onChange={(k) => setI(Math.max(0, Math.min(ORDRE.length - 1, k)))} />
      </div>
      <div className="ch07-relations__corps">
        <div className="ch07-relations__plan" ref={cadre} style={pres ? undefined : { height: hp }}>
          {plan}
        </div>
        <div className="ch07-relations__lecture" aria-live="polite">
          <p className="ch07-relations__nom">
            <span className="ch07-relations__num">{i + 1}</span> {R.nom}
          </p>
          <p className={"pl-capitales" + (R.donnee ? "" : " pl-info")} data-role="nature">
            {R.donnee ? L.donnee : L.information}
          </p>
          <Lecture
            className="ch07-relations__valeurs"
            items={[
              [L.sujet, sujet],
              [L.question, question],
              [L.operation, R.operation],
              [L.resultat, <b key="r" className={R.donnee ? undefined : "pl-info"} data-role="resultat">{resultat}</b>],
              ...details,
            ]}
          />
          {rel === "distribution" && (
            <Choix legende={L.sujet} valeur={semis} onChange={setSemis} options={(["boise", "cour", "tous"] as Semis[]).map((s) => ({ valeur: s, libelle: d.semis[s] }))} />
          )}
          {rel !== "distribution" && <p className="ch07-relations__aide">{d.sujet}</p>}
        </div>
      </div>
    </div>
  );
}
