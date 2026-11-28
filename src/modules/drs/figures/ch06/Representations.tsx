/**
 * Fig. 6.2 — Laboratoire de représentation : la même végétation (trois couronnes) représentée
 * par un point, une ligne, un polygone, un maillage 3D, une grille matricielle, une surface
 * triangulée ou un nuage de points simulé. Chaque panneau a sa représentation et sa
 * résolution ; deux panneaux se comparent côte à côte. Tous les nombres sont calculés.
 */
import { useId, useMemo, useState, type ReactNode } from "react";
import type { FigureProps } from "../../../../plateforme/types";
import { Bascule, Curseur } from "../../../../plateforme/ui";
import { repere, graduations, Motifs, Echelle, type Repere } from "../../../../plateforme/plan";
import { useTaille } from "../../../../plateforme/interactions";
import { corpsFig as corps } from "./outils";
import { nb, nbSouple, INSEC } from "../../../../plateforme/format";
import { Txt } from "../../../../plateforme/texte";
import { airePolygone, longueurPolyligne, pt, type Rect } from "../../../../geometrie/plan";
import {
  contourCouronne, aireCouronneExacte, grilleMHC, aireAuDessus, classe, nuageLidar, compterClasses, tinSurface, maillageArbre, volumeMaillage, volumeCouronneExact,
  altitudeSol, projeter, faceVisible, rayonDans, type Scene, type Point3, type Vue3D,
} from "./modele";
import type { DonneesRepresentations, FicheRepresentation, IdRepresentation } from "./types";
import "./ch06.css";

const VUE: Vue3D = { theta: (-22 * Math.PI) / 180, phi: (38 * Math.PI) / 180 };
const OPACITES = [0, 0.13, 0.3, 0.52, 0.8];

export function Representations({ donnees, mode }: FigureProps<DonneesRepresentations>) {
  const pres = mode === "presentation";
  const [comparer, setComparer] = useState(!pres);
  const [gauche, setGauche] = useState<IdRepresentation>(donnees.gauche);
  const [droite, setDroite] = useState<IdRepresentation>(donnees.droite);
  const init = (id: IdRepresentation) => Math.max(0, donnees.representations.find((r) => r.id === id)!.niveaux.indexOf(donnees.representations.find((r) => r.id === id)!.initial));
  const [niveaux, setNiveaux] = useState<Record<IdRepresentation, number>>(() => Object.fromEntries(donnees.representations.map((r) => [r.id, init(r.id)])) as Record<IdRepresentation, number>);
  const [niveauxD, setNiveauxD] = useState<Record<IdRepresentation, number>>(niveaux);
  return (
    <div className={"ch06-repr" + (pres ? " ch06-repr--pres" : "")}>
      {!pres && (
        <div className="ch06-repr__haut">
          <Bascule actif={comparer} onChange={setComparer} libelle={donnees.textes.comparer} />
        </div>
      )}
      <div className="ch06-repr__panneaux" data-deux={comparer || undefined}>
        <Panneau donnees={donnees} n={1} id={gauche} setId={setGauche} niveau={niveaux[gauche]} setNiveau={(v) => setNiveaux((s) => ({ ...s, [gauche]: v }))} pres={pres} />
        {comparer && <Panneau donnees={donnees} n={2} id={droite} setId={setDroite} niveau={niveauxD[droite]} setNiveau={(v) => setNiveauxD((s) => ({ ...s, [droite]: v }))} pres={pres} />}
      </div>
    </div>
  );
}

// ───────────────────────────────────────────── un panneau

function Glyphe({ id }: { id: IdRepresentation }) {
  const tr = { fill: "none", stroke: "currentColor", strokeWidth: 1.4 } as const;
  return (
    <svg className="ch06-glyphe-repr" viewBox="0 0 28 20" aria-hidden="true">
      {id === "point" && <circle cx="14" cy="10" r="3" fill="currentColor" />}
      {id === "ligne" && <path d="M7 10 C7 4 13 3 16 4 S22 7 21 11 S15 17 11 16 S7 13 7 10" {...tr} />}
      {id === "polygone" && (
        <>
          <path d="M7 10 C7 4 13 3 16 4 S22 7 21 11 S15 17 11 16 S7 13 7 10Z" {...tr} />
          {[[11, 8], [15, 8], [13, 11], [17, 11], [11, 13]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="0.9" fill="currentColor" />)}
        </>
      )}
      {id === "maillage" && <path d="M14 3 L20 7 L20 13 L14 17 L8 13 L8 7 Z M14 3 L14 17 M8 7 L20 13 M20 7 L8 13" {...tr} strokeWidth={1.1} />}
      {id === "matrice" && (
        <>
          <path d="M5 3H23V17H5Z M11 3V17 M17 3V17 M5 10H23" {...tr} strokeWidth={1.1} />
          <rect x="11" y="3" width="6" height="7" fill="currentColor" opacity="0.6" />
          <rect x="11" y="10" width="6" height="7" fill="currentColor" opacity="0.3" />
        </>
      )}
      {id === "tin" && <path d="M4 16 L10 4 L16 14 Z M10 4 L22 6 L16 14 L25 16 Z M22 6 L25 16" {...tr} strokeWidth={1.1} />}
      {id === "nuage" && [[6, 14], [9, 9], [12, 12], [13, 6], [16, 10], [18, 5], [19, 13], [22, 9], [9, 16], [15, 15]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.1" fill="currentColor" />)}
    </svg>
  );
}

function libelleNiveau(f: FicheRepresentation, i: number) {
  const v = f.niveaux[i];
  return f.unite ? `${nbSouple(v, 2)}${INSEC}${f.unite}` : nb(v);
}

function Panneau({ donnees, n, id, setId, niveau, setNiveau, pres }: { donnees: DonneesRepresentations; n: number; id: IdRepresentation; setId: (id: IdRepresentation) => void; niveau: number; setNiveau: (v: number) => void; pres: boolean }) {
  const t = donnees.textes;
  const f = donnees.representations.find((r) => r.id === id)!;
  const familles = (["entite", "champ", "echantillon"] as const).map((fa) => ({ fa, reps: donnees.representations.filter((r) => r.famille === fa) }));
  const valeur = f.niveaux.length ? f.niveaux[Math.min(niveau, f.niveaux.length - 1)] : 0;
  return (
    <section className="ch06-panneau" aria-label={`${t.panneau} ${n} : ${f.nom}`} data-representation={id}>
      <div className="ch06-repr-choix" role="radiogroup" aria-label={`${t.representation} (${t.panneau.toLowerCase()} ${n})`}>
        {familles.map(({ fa, reps }) => (
          <div key={fa} className="ch06-repr-famille">
            <span className="pl-capitales">{donnees.familles[fa]}</span>
            <div>
              {reps.map((r) => (
                <button key={r.id} type="button" role="radio" aria-checked={r.id === id} className="ch06-repr-bouton" onClick={() => setId(r.id)}>
                  <Glyphe id={r.id} />
                  <span>{r.nom}</span>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="ch06-panneau__param">
        {f.parametre ? (
          <Curseur libelle={f.parametre} valeur={Math.min(niveau, f.niveaux.length - 1)} min={0} max={f.niveaux.length - 1} onChange={setNiveau} format={(i) => libelleNiveau(f, i)} />
        ) : (
          <p className="ch06-sans-param">
            <span className="pl-capitales">Résolution</span> <span className="pl-gris">{f.sansParametre}</span>
          </p>
        )}
      </div>
      <Dessin donnees={donnees} id={id} valeur={valeur} pres={pres} />
      <dl className="ch06-fiche-repr">
        <div>
          <dt className="pl-capitales">{f.implantation}</dt>
          <dd className="pl-gris">{donnees.familles[f.famille]}</dd>
        </div>
        <div>
          <dt className="pl-capitales">{t.conserve}</dt>
          <dd>
            <Txt texte={f.conserve} />
          </dd>
        </div>
        <div>
          <dt className="pl-capitales">{t.omet}</dt>
          <dd>
            <Txt texte={f.omet} />
          </dd>
        </div>
        <div>
          <dt className="pl-capitales">{t.usage}</dt>
          <dd>
            <Txt texte={f.usage} />
          </dd>
        </div>
      </dl>
    </section>
  );
}

// ───────────────────────────────────────────── calculs mémorisés par représentation

function useCalcul(scene: Scene, id: IdRepresentation, valeur: number, seuils: number[]) {
  return useMemo(() => {
    switch (id) {
      case "ligne":
      case "polygone": {
        const contours = scene.arbres.map((a) => contourCouronne(a, valeur));
        return { contours, fins: scene.arbres.map((a) => contourCouronne(a, 240)) };
      }
      case "matrice":
        return { grille: grilleMHC(scene, scene.fenetre, valeur), fins: scene.arbres.map((a) => contourCouronne(a, 240)) };
      case "nuage":
        return { nuage: nuageLidar(scene, valeur) };
      case "tin":
        return { tin: tinSurface(scene, valeur) };
      case "maillage":
        return { maillages: scene.arbres.map((a) => maillageArbre(a, altitudeSol(scene, a.position), valeur)) };
      default:
        return {};
    }
  }, [scene, id, valeur, seuils]);
}

// ───────────────────────────────────────────── le dessin

function Dessin({ donnees, id, valeur, pres }: { donnees: DonneesRepresentations; id: IdRepresentation; valeur: number; pres: boolean }) {
  const [ref, { largeur, hauteur: hDispo }] = useTaille<HTMLDivElement>();
  const uid = useId().replace(/:/g, "");
  const s = donnees.scene;
  const t = donnees.textes;
  const fs = corps(largeur || 600, pres ? "presentation" : "exploration");
  const hauteur = pres ? hDispo : Math.round(Math.min(Math.max(largeur * 0.86, 300), 560));
  const calc = useCalcul(s, id, valeur, donnees.seuils);
  const en3D = id === "nuage" || id === "tin" || id === "maillage";
  const mesures: [ReactNode, ReactNode][] = [];
  let svg: ReactNode = null;

  if (largeur > 0 && hauteur > 0) {
    if (!en3D) {
      const r = repere(s.fenetre, largeur, hauteur, { g: fs * 2.8, d: fs * 0.6, h: fs * 1.7, b: fs * 4.5 });
      const contenu: ReactNode[] = [];
      const ref2D = (p: { x: number; y: number }) => r.pt(p);
      const chemin = (pts: { x: number; y: number }[], ferme = true) => pts.map((p, i) => `${i ? "L" : "M"}${ref2D(p).join(" ")}`).join("") + (ferme ? "Z" : "");
      if (id === "point") {
        s.arbres.forEach((a) => {
          const [x, y] = r.pt(a.position);
          contenu.push(
            <g key={a.id}>
              <circle cx={x} cy={y} r={fs * 0.38} className="pl-plein" />
              <text x={x + fs * 0.7} y={y + fs * 0.35} fontSize={fs} className="pl-fort pl-masque">
                {a.id} · {nbSouple(a.hauteur)}{INSEC}m
              </text>
            </g>,
          );
        });
        mesures.push([t.entites, <span className="pl-info">{s.arbres.length}</span>]);
      }
      if (id === "ligne" || id === "polygone") {
        const contours = calc.contours!;
        let total = 0;
        contours.forEach((c, i) => {
          const a = s.arbres[i];
          const ferme = [...c, c[0]];
          const val = id === "ligne" ? longueurPolyligne(ferme) : airePolygone(c);
          total += val;
          contenu.push(
            <g key={a.id}>
              <path d={chemin(calc.fins![i])} className="ch06-reference-fine" />
              {id === "polygone" && <path d={chemin(c)} style={{ fill: `url(#${uid}-points)` }} />}
              <path d={chemin(c)} className={id === "ligne" ? "pl-trait pl-trait--fort ch06-ligne-egout" : "pl-trait"} fill={id === "ligne" ? "none" : undefined} />
              {c.map((p, k) => {
                const [x, y] = r.pt(p);
                return <circle key={k} cx={x} cy={y} r={id === "ligne" ? 2.4 : 2} className="pl-plein" />;
              })}
              <circle cx={r.x(a.position.x)} cy={r.y(a.position.y)} r={1.6} className="pl-gris" fill="currentColor" />
              <text x={r.x(a.position.x)} y={id === "ligne" ? r.y(a.position.y + rayonDans(a, Math.PI / 2)) - fs * 0.5 : r.y(a.position.y) + fs * 0.35} textAnchor="middle" fontSize={fs * 0.95} className="pl-derive-texte pl-fort pl-masque">
                {id === "ligne" ? `${nb(val, 1)}${INSEC}m` : `${nb(val, 1)}${INSEC}m²`}
              </text>
            </g>,
          );
        });
        const ref = s.arbres.reduce((acc, a) => acc + aireCouronneExacte(a), 0);
        if (id === "ligne") mesures.push([t.longueur, <span className="pl-info">{nb(total, 1)}{INSEC}m</span>]);
        else {
          mesures.push([t.aire, <span className="pl-info">{nb(total, 1)}{INSEC}m²</span>]);
          mesures.push([t.aireReference, <span>{nb(ref, 1)}{INSEC}m² · {t.ecart} <span className="pl-info">{signe(((total - ref) / ref) * 100)}{INSEC}%</span></span>]);
        }
      }
      if (id === "matrice") {
        const g = calc.grille!;
        const px = g.taille * r.k;
        const parClasse: string[] = OPACITES.map(() => "");
        for (let rang = 0; rang < g.ny; rang++)
          for (let col = 0; col < g.nx; col++) {
            const v = g.valeurs[rang * g.nx + col];
            const k = classe(v, donnees.seuils);
            if (!k) continue;
            const x = r.x(g.x0 + col * g.taille), y = r.y(g.y0 - rang * g.taille);
            parClasse[k] += `M${x} ${y}h${px}v${px}h${-px}z`;
          }
        parClasse.forEach((d, k) => d && contenu.push(<path key={"c" + k} d={d} className="ch06-cellules" style={{ opacity: OPACITES[k] }} />));
        if (px >= 7) {
          let d = "";
          for (let c = 0; c <= g.nx; c++) d += `M${r.x(g.x0 + c * g.taille)} ${r.y(g.y0)}V${r.y(g.y0 - g.ny * g.taille)}`;
          for (let k = 0; k <= g.ny; k++) d += `M${r.x(g.x0)} ${r.y(g.y0 - k * g.taille)}H${r.x(g.x0 + g.nx * g.taille)}`;
          contenu.push(<path key="q" d={d} className="pl-quadrillage" />);
        }
        if (px >= fs * 2.4) {
          for (let rang = 0; rang < g.ny; rang++)
            for (let col = 0; col < g.nx; col++) {
              const v = g.valeurs[rang * g.nx + col];
              if (v < 0.05) continue;
              const k = classe(v, donnees.seuils);
              contenu.push(
                <text key={`v${col}-${rang}`} x={r.x(g.x0 + (col + 0.5) * g.taille)} y={r.y(g.y0 - (rang + 0.5) * g.taille) + fs * 0.3} textAnchor="middle" fontSize={fs * 0.82} className={k >= 3 ? "ch06-valeur-claire" : undefined}>
                  {nb(v, 0)}
                </text>,
              );
            }
        }
        calc.fins!.forEach((c, i) => contenu.push(<path key={"f" + i} d={chemin(c)} className="ch06-reference-fine" />));
        const aire = aireAuDessus(g, donnees.seuilCanopee);
        const ref = s.arbres.reduce((acc, a) => acc + aireCouronneExacte(a), 0);
        mesures.push([t.cellules, <span>{g.nx} × {g.ny} = {nb(g.nx * g.ny)}</span>]);
        mesures.push([t.aireGrille, <span><span className="pl-info">{nb(aire, 0)}{INSEC}m²</span> · {t.ecart} <span className="pl-info">{signe(((aire - ref) / ref) * 100)}{INSEC}%</span></span>]);
        mesures.push([t.hauteurMax, <span className="pl-info">{nb(Math.max(...g.valeurs), 1)}{INSEC}m</span>]);
      }
      svg = (
        <svg width={largeur} height={hauteur} role="img" aria-label={`${t.vuePlan} : ${donnees.representations.find((x) => x.id === id)!.nom}`}>
          <Motifs id={uid} />
          <Cadre r={r} f={s.fenetre} fs={fs} />
          <rect x={r.x(s.batiment.emprise.xmin)} y={r.y(s.batiment.emprise.ymax)} width={(s.batiment.emprise.xmax - s.batiment.emprise.xmin) * r.k} height={(s.batiment.emprise.ymax - s.batiment.emprise.ymin) * r.k} className="pl-contexte" strokeDasharray="5 4" />
          <text x={r.x((s.batiment.emprise.xmin + s.batiment.emprise.xmax) / 2)} y={r.y(s.batiment.emprise.ymin) - fs * 0.5} textAnchor="middle" fontSize={fs * 0.82} className="pl-gris pl-masque">
            {t.contexte}
          </text>
          {contenu}
          {id === "matrice" && <LegendeHauteur x={r.x(s.fenetre.xmin)} y={r.y(s.fenetre.ymin) + fs * 3.3} fs={fs} seuils={donnees.seuils} titre={t.legendeHauteur} largeur={largeur} />}
          {(id === "polygone" || id === "ligne" || id === "matrice") && (
            <g className="ch06-legende-ref">
              <path d={`M${r.x(s.fenetre.xmax) - fs * 8.4} ${r.y(s.fenetre.ymax) - fs * 0.62}h${fs * 1.4}`} className="ch06-reference-fine" />
              <text x={r.x(s.fenetre.xmax)} y={r.y(s.fenetre.ymax) - fs * 0.38} textAnchor="end" fontSize={fs * 0.82} className="pl-gris">
                {t.contourReel}
              </text>
            </g>
          )}
          <Echelle r={r} metres={10} x={r.x(s.fenetre.xmin)} y={r.y(s.fenetre.ymax) - fs * 0.45} fs={fs} />
        </svg>
      );
    } else {
      const v3 = vue3D(s, largeur, hauteur, fs);
      const contenu: ReactNode[] = [];
      if (id === "nuage") {
        const n = calc.nuage!;
        const d: Record<number, string> = { 2: "", 5: "", 6: "" };
        for (const q of n) {
          const [x, y] = v3.p({ x: q.x, y: q.y, z: q.z });
          d[q.classe] += `M${x.toFixed(1)} ${y.toFixed(1)}h0`;
        }
        contenu.push(<path key="2" d={d[2]} className="ch06-retour ch06-retour--sol" />);
        contenu.push(<path key="6" d={d[6]} className="ch06-retour ch06-retour--bati" />);
        contenu.push(<path key="5" d={d[5]} className="ch06-retour ch06-retour--veg" />);
        const c = compterClasses(n);
        mesures.push([t.retours, <span className="pl-info">{nb(n.length)}</span>]);
        for (const k of [2, 5, 6] as const)
          mesures.push([
            <span className="ch06-classe-retour" key={k}>
              <svg viewBox="0 0 12 12" aria-hidden="true">
                <path d="M6 6h0" className={`ch06-retour ch06-retour--${k === 2 ? "sol" : k === 5 ? "veg" : "bati"}`} />
              </svg>
              {t.classes[String(k) as "2" | "5" | "6"]}
            </span>,
            <span>{nb(c[k])}</span>,
          ]);
      }
      if (id === "tin") {
        const { noeuds, triangles } = calc.tin!;
        const P = noeuds.map((q) => v3.p(q));
        const prof = triangles.map((tr) => (v3.prof(noeuds[tr[0]]) + v3.prof(noeuds[tr[1]]) + v3.prof(noeuds[tr[2]])) / 3);
        const ordre = triangles.map((_, i) => i).sort((a, b) => prof[b] - prof[a]);
        contenu.push(
          <g key="tin" className="ch06-faces">
            {ordre.map((i) => {
              const [a, b, c] = triangles[i];
              return <path key={i} d={`M${P[a][0]} ${P[a][1]}L${P[b][0]} ${P[b][1]}L${P[c][0]} ${P[c][1]}Z`} />;
            })}
          </g>,
        );
        mesures.push([t.noeuds, <span className="pl-info">{nb(noeuds.length)}</span>]);
        mesures.push([t.triangles, <span className="pl-info">{nb(triangles.length)}</span>]);
      }
      if (id === "maillage") {
        type Face = { pts: [number, number][]; prof: number; ctx?: boolean };
        const faces: Face[] = [];
        let nF = 0;
        for (const { couronne, tronc } of calc.maillages!)
          for (const m of [couronne, tronc])
            m.faces.forEach((fa) => {
              nF++;
              if (!faceVisible(VUE, m.sommets, fa)) return;
              faces.push({ pts: fa.map((k) => v3.p(m.sommets[k])), prof: fa.reduce((acc, k) => acc + v3.prof(m.sommets[k]), 0) / fa.length });
            });
        // le bâtiment, en contexte : une boîte posée sur le sol
        const e = s.batiment.emprise;
        const z0 = altitudeSol(s, pt((e.xmin + e.xmax) / 2, (e.ymin + e.ymax) / 2));
        const B: Point3[] = [];
        for (const z of [z0, z0 + s.batiment.hauteur]) for (const [x, y] of [[e.xmin, e.ymin], [e.xmax, e.ymin], [e.xmax, e.ymax], [e.xmin, e.ymax]]) B.push({ x, y, z });
        const boite = [[0, 3, 2, 1], [4, 5, 6, 7], [0, 1, 5, 4], [1, 2, 6, 5], [2, 3, 7, 6], [3, 0, 4, 7]];
        boite.forEach((fa) => {
          if (!faceVisible(VUE, B, fa)) return;
          faces.push({ pts: fa.map((k) => v3.p(B[k])), prof: fa.reduce((acc, k) => acc + v3.prof(B[k]), 0) / fa.length, ctx: true });
        });
        faces.sort((a, b) => b.prof - a.prof);
        contenu.push(
          <g key="m" className="ch06-faces">
            {faces.map((fa, i) => (
              <path key={i} d={fa.pts.map(([x, y], k) => `${k ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("") + "Z"} className={fa.ctx ? "ch06-face-contexte" : undefined} />
            ))}
          </g>,
        );
        const vA = volumeMaillage(calc.maillages![0].couronne);
        const vRef = volumeCouronneExact(s.arbres[0]);
        mesures.push([t.faces, <span className="pl-info">{nb(nF)}</span>]);
        mesures.push([t.volume, <span><span className="pl-info">{nb(vA, 0)}{INSEC}m³</span> · {t.volumeReference} {nb(vRef, 0)}{INSEC}m³</span>]);
      }
      svg = (
        <svg width={largeur} height={hauteur} role="img" aria-label={`${t.vue3D} : ${donnees.representations.find((x) => x.id === id)!.nom}`}>
          <Sol3D s={s} v3={v3} visible={id !== "nuage"} />
          {contenu}
          <Triedre v3={v3} s={s} fs={fs} titre={t.vue3D} />
        </svg>
      );
    }
  }

  return (
    <>
      <div className="ch06-dessin" ref={ref} style={pres ? { flex: 1, minHeight: 0 } : { height: hauteur }}>
        {svg}
      </div>
      <div className="ch06-mesures">
        <p className="pl-capitales">{t.mesures}</p>
        <dl>
          {mesures.map(([a, b], i) => (
            <div key={i}>
              <dt>{a}</dt>
              <dd>{b}</dd>
            </div>
          ))}
        </dl>
      </div>
    </>
  );
}

const signe = (v: number) => (v >= 0 ? "+" : "−") + nb(Math.abs(v), 0);

/** Cadre du plan : graduations du repère local tous les 10 m. */
function Cadre({ r, f, fs }: { r: Repere; f: Rect; fs: number }) {
  const xs = graduations(f.xmin, f.xmax, 10), ys = graduations(f.ymin, f.ymax, 10);
  return (
    <g className="ch06-cadre">
      <rect x={r.x(f.xmin)} y={r.y(f.ymax)} width={(f.xmax - f.xmin) * r.k} height={(f.ymax - f.ymin) * r.k} className="pl-axe" fill="none" />
      {xs.map((x) => (
        <g key={"x" + x}>
          <path d={`M${r.x(x)} ${r.y(f.ymin)}v${fs * 0.35}`} className="pl-axe" />
          <text x={r.x(x)} y={r.y(f.ymin) + fs * 1.3} textAnchor="middle" fontSize={fs * 0.82} className="pl-gris">
            {x}
          </text>
        </g>
      ))}
      {ys.map((y) => (
        <g key={"y" + y}>
          <path d={`M${r.x(f.xmin)} ${r.y(y)}h${-fs * 0.35}`} className="pl-axe" />
          <text x={r.x(f.xmin) - fs * 0.5} y={r.y(y) + fs * 0.3} textAnchor="end" fontSize={fs * 0.82} className="pl-gris">
            {y}
          </text>
        </g>
      ))}
      <text x={r.x(f.xmin) - fs * 0.5} y={r.y(f.ymin) + fs * 1.3} textAnchor="end" fontSize={fs * 0.82} className="pl-gris">
        m
      </text>
    </g>
  );
}

function LegendeHauteur({ x, y, fs, seuils, titre, largeur }: { x: number; y: number; fs: number; seuils: number[]; titre: string; largeur: number }) {
  const w = fs * 2.2;
  const bornes = [0, ...seuils];
  const etroit = largeur < 520;
  return (
    <g className="ch06-legende">
      {!etroit && (
        <text x={x} y={y + fs * 0.1} fontSize={fs * 0.82} className="pl-gris">
          {titre} (m)
        </text>
      )}
      {bornes.map((b, k) => {
        const x0 = x + (etroit ? 0 : fs * 9.6) + k * (w + fs * 0.25);
        return (
          <g key={k}>
            <rect x={x0} y={y - fs * 0.75} width={w} height={fs * 0.6} className="ch06-cellules" style={{ opacity: Math.max(OPACITES[k], 0.02) }} />
            <rect x={x0} y={y - fs * 0.75} width={w} height={fs * 0.6} className="pl-trait pl-trait--fin" fill="none" />
            <text x={x0} y={y + fs * 0.45} fontSize={fs * 0.82}>
              {k === 0 ? "0" : `≥${INSEC}${b}`}
            </text>
          </g>
        );
      })}
    </g>
  );
}

// ───────────────────────────────────────────── vue axonométrique

interface V3 {
  p: (q: Point3) => [number, number];
  prof: (q: Point3) => number;
  k: number;
  centre: Point3;
  hauteur: number;
}
function vue3D(s: Scene, largeur: number, hauteur: number, fs: number): V3 {
  const f = s.fenetre;
  const sol = (x: number, y: number) => altitudeSol(s, pt(x, y));
  const zmin = Math.min(sol(f.xmin, f.ymin), sol(f.xmax, f.ymin), sol(f.xmin, f.ymax), sol(f.xmax, f.ymax));
  const centre: Point3 = { x: (f.xmin + f.xmax) / 2, y: (f.ymin + f.ymax) / 2, z: zmin };
  // ce qui doit tenir dans le cadre : le sol de la fenêtre, les couronnes, le toit
  const pts: Point3[] = [[f.xmin, f.ymin], [f.xmax, f.ymin], [f.xmin, f.ymax], [f.xmax, f.ymax]].map(([x, y]) => ({ x, y, z: sol(x, y) }));
  for (const a of s.arbres) {
    const r = a.rayonCouronne * 1.15;
    for (const [dx, dy] of [[-r, -r], [r, -r], [-r, r], [r, r]]) pts.push({ x: a.position.x + dx, y: a.position.y + dy, z: sol(a.position.x, a.position.y) + a.hauteur });
  }
  const e = s.batiment.emprise;
  for (const [x, y] of [[e.xmin, e.ymin], [e.xmax, e.ymin], [e.xmin, e.ymax], [e.xmax, e.ymax]]) pts.push({ x, y, z: sol(x, y) + s.batiment.hauteur });
  const pr = pts.map((q) => projeter(VUE, q, centre));
  const umin = Math.min(...pr.map((q) => q.u)), umax = Math.max(...pr.map((q) => q.u)), vmin = Math.min(...pr.map((q) => q.v)), vmax = Math.max(...pr.map((q) => q.v));
  const mg = fs * 1.2, mb = fs * 2.6, mh = fs * 0.8;
  const k = Math.min((largeur - 2 * mg) / (umax - umin), (hauteur - mh - mb) / (vmax - vmin));
  const ox = largeur / 2 - ((umin + umax) / 2) * k, oy = mh + (hauteur - mh - mb) / 2 + ((vmin + vmax) / 2) * k;
  return {
    p: (q) => {
      const r = projeter(VUE, q, centre);
      return [ox + r.u * k, oy - r.v * k];
    },
    prof: (q) => projeter(VUE, q, centre).p,
    k,
    centre,
    hauteur,
  };
}

function Sol3D({ s, v3, visible }: { s: Scene; v3: V3; visible: boolean }) {
  if (!visible) return null;
  const f = s.fenetre;
  const c = [[f.xmin, f.ymin], [f.xmax, f.ymin], [f.xmax, f.ymax], [f.xmin, f.ymax]].map(([x, y]) => v3.p({ x, y, z: altitudeSol(s, pt(x, y)) }));
  return <path d={c.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join("") + "Z"} className="pl-contexte" />;
}

/** Trièdre (x est, y nord, z haut) et barre verticale de 10 m. */
function Triedre({ v3, s, fs, titre }: { v3: V3; s: Scene; fs: number; titre: string }) {
  const f = s.fenetre;
  const o: Point3 = { x: f.xmin, y: f.ymin, z: altitudeSol(s, pt(f.xmin, f.ymin)) };
  const [ox, oy] = v3.p(o);
  const fin = (dx: number, dy: number, dz: number) => v3.p({ x: o.x + dx, y: o.y + dy, z: o.z + dz });
  const X = fin(10, 0, 0), Y = fin(0, 10, 0), Z = fin(0, 0, 10);
  return (
    <g className="ch06-triedre">
      <path d={`M${ox} ${oy}L${X[0]} ${X[1]}M${ox} ${oy}L${Y[0]} ${Y[1]}M${ox} ${oy}L${Z[0]} ${Z[1]}`} className="pl-axe" />
      <path d={`M${Z[0] - 4} ${Z[1]}h8`} className="pl-axe" />
      <text x={X[0] + fs * 0.3} y={X[1] + fs * 0.9} fontSize={fs * 0.82} className="pl-gris pl-masque">x</text>
      <text x={Y[0] - fs * 0.9} y={Y[1]} fontSize={fs * 0.82} className="pl-gris pl-masque">y</text>
      <text x={Z[0] + fs * 0.45} y={Z[1] + fs * 0.3} fontSize={fs * 0.82} className="pl-masque">
        z · 10{INSEC}m
      </text>
      <text x={0} y={v3.hauteur - fs * 0.3} fontSize={fs * 0.82} className="pl-gris">
        {titre}
      </text>
    </g>
  );
}
