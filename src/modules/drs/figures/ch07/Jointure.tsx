/**
 * Fig. ch07-jointure — deux jeux de données sans attribut commun (arbres, bâtiments), leurs
 * tables et leurs géométries ; requêtes et jointures, attributaires et spatiales, calculées.
 * Chaque entité est à la fois une ligne de table et une géométrie, reliées par une ligne de
 * rappel. La jointure attributaire relie deux tables directement ; la jointure spatiale ne peut
 * relier arbres et bâtiments qu’en passant par le plan : l’espace est la dimension commune.
 */
import { useId, useMemo, useRef, useState, type ReactNode } from "react";
import type { FigureProps } from "../../../../plateforme/types";
import { Choix, Curseur } from "../../../../plateforme/ui";
import { repere, Motifs, Echelle, Cote } from "../../../../plateforme/plan";
import { useTaille } from "../../../../plateforme/interactions";
import { nb, m } from "../../../../plateforme/format";
import { tamponRect } from "../../../../geometrie/plan.ts";
import { ARBRES_7, BATIMENTS, ESSENCES, COLONNES, TERRAIN_7, ETIQUETTE_ARBRE } from "./donnees.ts";
import { colonnesCommunes, requeteEssence, requeteProximite, jointureEssences, jointurePlusProche, jointureDenombrement, distanceArbreBatiment } from "./analyse.ts";
import { useAncres, centre, remplir, RectPlan, Etiquette, placeEtiquette, activable, cheminPolygone, type Boite, corps7 } from "./commun";
import "./ch07.css";

export type Operation = "requete-attributaire" | "requete-spatiale" | "jointure-attributaire" | "jointure-spatiale";
type Sens = "plus-proche" | "denombrement";

export interface DonneesJointure {
  /** Opération affichée au départ (exploration). */
  operation?: Operation;
  /** Arbre inspecté au départ. */
  inspecte?: string;
  matrice: {
    legende: string;
    requete: [string, string];
    jointure: [string, string];
    attributaire: [string, string];
    spatiale: [string, string];
  };
  /** Libellé court de chaque case, expression (gabarit) et résultat (gabarit). */
  operations: Record<Operation, { libelle: string; expression: string; resultat: string }>;
  /** Variante de la jointure spatiale : les bâtiments reçoivent le nombre d’arbres à N m ou moins. */
  denombrement: { expression: string; resultat: string };
  sens: { legende: string; plusProche: string; denombrement: string };
  parametres: { valeur: string; distance: string };
  tables: { arbres: string; batiments: string; essences: string; unites: string };
  /** Titres courts des tables en présentation. */
  titresCourts?: { arbres: string; batiments: string };
  communes: { titre: string; arbresBatiments: string; arbresEssences: string; aucune: string };
  /** Légende des marques du plan. */
  legende: { donnees: string; resultat: string };
}

const OPS: Operation[] = ["requete-attributaire", "requete-spatiale", "jointure-attributaire", "jointure-spatiale"];

export function Jointure({ donnees: d, mode, revelation }: FigureProps<DonneesJointure>) {
  const pres = mode === "presentation";
  const [opChoisie, setOp] = useState<Operation>(d.operation ?? "requete-attributaire");
  const [valeur, setValeur] = useState("érable");
  const [n, setN] = useState(10);
  const [sensChoisi, setSens] = useState<Sens>("plus-proche");
  const [inspecte, setInspecte] = useState<{ type: "arbre" | "batiment"; id: string }>({ type: "arbre", id: d.inspecte ?? "A" });
  const nomRadio = useId();

  // En présentation, l’état suit la révélation : 0 données, 1 colonnes communes, 2 jointure spatiale.
  const op: Operation | null = pres ? (revelation >= 2 ? "jointure-spatiale" : null) : opChoisie;
  const sens: Sens = pres ? "plus-proche" : sensChoisi;
  const voirCommunes = !pres || revelation >= 1;

  // ── calculs (tout ce qui est affiché en accent vient d’ici)
  const communesAB = colonnesCommunes(COLONNES.arbres, COLONNES.batiments);
  const communesAE = colonnesCommunes(COLONNES.arbres, COLONNES.essences);
  const selection = useMemo(() => {
    if (op === "requete-attributaire") return requeteEssence(ARBRES_7, valeur);
    if (op === "requete-spatiale") return requeteProximite(ARBRES_7, BATIMENTS, n);
    return [];
  }, [op, valeur, n]);
  const ja = useMemo(() => jointureEssences(ARBRES_7, ESSENCES), []);
  const jp = useMemo(() => jointurePlusProche(ARBRES_7, BATIMENTS), []);
  const jd = useMemo(() => jointureDenombrement(BATIMENTS, ARBRES_7, n), [n]);
  const jsProche = op === "jointure-spatiale" && sens === "plus-proche";
  const jsCompte = op === "jointure-spatiale" && sens === "denombrement";
  const tampons = op === "requete-spatiale" || jsCompte;

  // ── disposition
  const [racine, { largeur, hauteur: hauteurRacine }] = useTaille<HTMLDivElement>();
  const large = largeur >= (pres ? 1000 : 1080);
  const ancres = useAncres(racine, large);
  const [cadre, taillePlan] = useTaille<HTMLDivElement>();
  const lp = taillePlan.largeur;
  const fs = pres ? Math.max(20, corps7(largeur * 1.3, mode)) : corps7(largeur, mode);
  const marges = { g: 12, d: 12, h: 12, b: fs * 2.6 };
  const hNaturelle = Math.min(large ? Infinity : 470, Math.max(240, (lp - marges.g - marges.d) * 0.8 + marges.h + marges.b));
  // présentation compacte (1280 × 720) : le plan occupe exactement sa rangée de grille, au-dessus de la table B
  const remplit = pres && !large;
  const hp = remplit ? taillePlan.hauteur : pres ? Math.min(hNaturelle, Math.max(200, hauteurRacine - fs * 3.2)) : hNaturelle;
  const r = lp > 0 && hp > 0 ? repere(TERRAIN_7, lp, hp, marges) : null;
  const motif = "ch07j";

  const inspArbre = inspecte.type === "arbre" ? ARBRES_7.find((a) => a.id === inspecte.id) ?? null : null;
  const inspBat = inspecte.type === "batiment" ? BATIMENTS.find((b) => b.id === inspecte.id) ?? null : null;
  const lienInsp = inspArbre ? jp.find((x) => x.id === inspArbre.id)! : null;
  const compteInsp = inspBat ? jd.find((x) => x.id === inspBat.id)! : null;

  // ── texte du résultat
  const total = ARBRES_7.length;
  const liste = (l: string[]) => (l.length ? l.join(", ") : "—");
  let expression = "", resultat = "";
  if (op) {
    const o = jsCompte ? d.denombrement : d.operations[op];
    const vals = {
      valeur,
      n: nb(n),
      k: selection.length,
      total,
      liste: liste(selection),
      cle: communesAE.join(", "),
      nbBat: BATIMENTS.length,
      compte: jd.reduce((s, x) => s + x.arbres.length, 0),
    };
    expression = remplir(o.expression, vals);
    resultat = remplir(o.resultat, vals);
  }

  // ── colonnes des tables
  const derivA: { cle: string; titre: string; valeur: (id: string) => string }[] =
    op === "jointure-attributaire"
      ? [
          { cle: "nom_latin", titre: "nom_latin", valeur: (id) => ja.find((x) => x.id === id)?.ligne?.nomLatin ?? "∅" },
          { cle: "feuillage", titre: "feuillage", valeur: (id) => ja.find((x) => x.id === id)?.ligne?.feuillage ?? "∅" },
        ]
      : jsProche || pres
        ? [
            { cle: "id_bat", titre: "id_bat", valeur: (id) => jp.find((x) => x.id === id)!.batiment.id },
            { cle: "distance", titre: "distance", valeur: (id) => nb(jp.find((x) => x.id === id)!.distance, 1) },
          ]
        : [];
  const derivB = jsCompte;
  /** Présentation : les colonnes de la jointure occupent leur place dès le départ (pas de saut de mise en page) mais restent invisibles avant la révélation. */
  const cacheDeriv = pres && !jsProche;

  const choisirArbre = (id: string) => setInspecte({ type: "arbre", id });
  const choisirBat = (id: string) => setInspecte({ type: "batiment", id });

  // ── tables
  const tableArbres = (
    <div className="ch07-table-bloc">
      <p className="pl-capitales ch07-table-titre">{pres && d.titresCourts ? d.titresCourts.arbres : d.tables.arbres}</p>
      <div className="pl-tableau-cadre">
        <table className="pl-tableau ch07-table" data-table="arbres">
          <thead>
            <tr>
              <th scope="col">{COLONNES.arbres[0]}</th>
              <th scope="col">{COLONNES.arbres[1]}</th>
              <th scope="col" className="pl-num">{COLONNES.arbres[2]}</th>
              {!pres && <th scope="col">{COLONNES.arbres[3]}</th>}
              {derivA.map((c) => (
                <th key={c.cle} scope="col" className="pl-derive-cellule" data-cache={cacheDeriv || undefined} aria-hidden={cacheDeriv || undefined}>
                  +{" "}{c.titre}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ARBRES_7.map((a) => {
              const sel = selection.includes(a.id);
              const vu = inspArbre?.id === a.id || (compteInsp?.arbres.includes(a.id) ?? false);
              return (
                <tr key={a.id} data-id={a.id} aria-selected={op === "requete-attributaire" || op === "requete-spatiale" ? sel : undefined} data-inspecte={vu || undefined} data-ancre={`ligne-arbre-${a.id}`}>
                  <th scope="row">
                    <button type="button" className="ch07-ligne-bouton" aria-pressed={inspArbre?.id === a.id} aria-label={`Inspecter l’arbre ${a.id}`} onClick={() => choisirArbre(a.id)}>
                      {a.id}
                    </button>
                  </th>
                  <td data-ancre={`cellule-essence-${a.id}`}>{a.essence}</td>
                  <td className="pl-num">{nb(a.hauteur)}</td>
                  {!pres && <td data-colonne="date">{a.date}</td>}
                  {derivA.map((c) => (
                    <td key={c.cle} className={"pl-derive-cellule" + (c.cle === "distance" ? " pl-num" : "")} data-colonne={c.cle} data-cache={cacheDeriv || undefined} aria-hidden={cacheDeriv || undefined}>
                      {c.valeur(a.id)}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
  const essenceLiee = inspArbre && op === "jointure-attributaire" ? inspArbre.essence : null;
  const tableEssences = pres ? null : (
    <div className="ch07-table-bloc" data-inactif={op !== "jointure-attributaire" || undefined}>
      <p className="pl-capitales ch07-table-titre">{d.tables.essences}</p>
      <div className="pl-tableau-cadre">
        <table className="pl-tableau ch07-table" data-table="essences">
          <thead>
            <tr>
              {COLONNES.essences.map((c) => (
                <th key={c} scope="col">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {ESSENCES.map((e) => (
              <tr key={e.essence} data-inspecte={essenceLiee === e.essence || undefined} data-ancre={`ligne-ess-${e.essence}`}>
                <th scope="row">{e.essence}</th>
                <td>
                  <i>{e.nomLatin}</i>
                </td>
                <td>{e.feuillage}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
  const batLie = jsProche && lienInsp ? lienInsp.batiment.id : null;
  const tableBatiments = (
    <div className="ch07-table-bloc">
      <p className="pl-capitales ch07-table-titre">{pres && d.titresCourts ? d.titresCourts.batiments : d.tables.batiments}</p>
      <div className="pl-tableau-cadre">
        <table className="pl-tableau ch07-table" data-table="batiments">
          <thead>
            <tr>
              <th scope="col">{COLONNES.batiments[0]}</th>
              <th scope="col">{COLONNES.batiments[1]}</th>
              {!pres && <th scope="col">{COLONNES.batiments[2]}</th>}
              {!pres && <th scope="col" className="pl-num">{COLONNES.batiments[3]}</th>}
              {derivB && (
                <>
                  <th scope="col" className="pl-derive-cellule pl-num">+{" "}nb_arbres</th>
                  <th scope="col" className="pl-derive-cellule">+{" "}arbres</th>
                </>
              )}
            </tr>
          </thead>
          <tbody>
            {BATIMENTS.map((b) => {
              const c = jd.find((x) => x.id === b.id)!;
              return (
                <tr key={b.id} data-id={b.id} data-inspecte={inspBat?.id === b.id || batLie === b.id || undefined} data-ancre={`ligne-bat-${b.id}`}>
                  <th scope="row">
                    <button type="button" className="ch07-ligne-bouton" aria-pressed={inspBat?.id === b.id} aria-label={`Inspecter le bâtiment ${b.id}`} onClick={() => choisirBat(b.id)}>
                      {b.id}
                    </button>
                  </th>
                  <td>{b.nom}</td>
                  {!pres && <td>{b.usage}</td>}
                  {!pres && <td className="pl-num">{nb(b.etages)}</td>}
                  {derivB && (
                    <>
                      <td className="pl-derive-cellule pl-num" data-colonne="nb_arbres">{nb(c.arbres.length)}</td>
                      <td className="pl-derive-cellule" data-colonne="arbres">{liste(c.arbres)}</td>
                    </>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );

  // ── plan
  const plan = r && (
    <svg width={lp} height={hp} className="ch07-plan" role="group" aria-label="Plan du site : arbres (points) et bâtiments (zones hachurées)">
      <Motifs id={motif} />
      <RectPlan r={r} rect={TERRAIN_7} className="pl-contexte" />
      {/* zones tampons (requête spatiale, dénombrement) : information produite */}
      {tampons && BATIMENTS.map((b) => (n > 0 ? <path key={"t" + b.id} d={cheminPolygone(r, tamponRect(b.emprise, n))} className="pl-derive-zone" /> : null))}
      {/* bâtiments : données (zones hachurées) */}
      {BATIMENTS.map((b) => {
        const [cx, cy] = r.pt({ x: (b.emprise.xmin + b.emprise.xmax) / 2, y: (b.emprise.ymin + b.emprise.ymax) / 2 });
        const vu = inspBat?.id === b.id || batLie === b.id;
        return (
          <g key={b.id} className="ch07-cible" {...activable(() => choisirBat(b.id), `Bâtiment ${b.id}, ${b.nom}`, inspBat?.id === b.id)}>
            <RectPlan r={r} rect={b.emprise} motif={`${motif}-hachures`} className={vu ? "pl-trait pl-trait--fort" : "pl-trait"} ancre={`geo-bat-${b.id}`} />
            <Etiquette x={cx} y={cy + fs * 0.35} fs={fs} ancre="middle">
              {b.id}
            </Etiquette>
          </g>
        );
      })}
      {/* jointure spatiale : liens arbre → bâtiment le plus proche */}
      {jsProche &&
        jp.map((l) => {
          const a = ARBRES_7.find((x) => x.id === l.id)!;
          const [x1, y1] = r.pt(a.position), [x2, y2] = r.pt(l.point);
          const fort = inspArbre?.id === l.id;
          return (
            <g key={"l" + l.id}>
              <path d={`M${x1} ${y1}L${x2} ${y2}`} className="pl-derive-trait" strokeWidth={fort ? 2.4 : 1.2} strokeDasharray={fort ? undefined : "5 4"} />
              <circle cx={x2} cy={y2} r={fort ? 3.6 : 2.4} className="pl-derive-plein" />
            </g>
          );
        })}
      {jsProche && inspArbre && lienInsp && lienInsp.distance > 0 && (() => {
        // valeur écrite à côté du milieu du lien, du côté opposé à l’étiquette de l’arbre
        const [x1, y1] = r.pt(inspArbre.position), [x2, y2] = r.pt(lienInsp.point);
        const l = Math.hypot(x1 - x2, y1 - y2) || 1;
        let nx = -(y2 - y1) / l, ny = (x2 - x1) / l;
        const etiquetteEst = !(ETIQUETTE_ARBRE[inspArbre.id] ?? "e").includes("o");
        if ((etiquetteEst && nx > 0) || (!etiquetteEst && nx < 0)) { nx = -nx; ny = -ny; }
        const tx = (x1 + x2) / 2 + nx * fs * 0.7, ty = (y1 + y2) / 2 + ny * fs * 0.7 + fs * 0.35;
        return (
          <text x={tx} y={ty} fontSize={fs} textAnchor={nx > 0.3 ? "start" : nx < -0.3 ? "end" : "middle"} className="pl-derive-texte pl-fort pl-masque" data-role="distance-plan">
            {m(lienInsp.distance, 1)}
          </text>
        );
      })()}
      {/* dénombrement : liens bâtiment → arbres à N m ou moins */}
      {jsCompte &&
        jd.flatMap((c) =>
          c.arbres.map((id) => {
            const a = ARBRES_7.find((x) => x.id === id)!;
            const b = BATIMENTS.find((x) => x.id === c.id)!;
            const q = { x: Math.min(Math.max(a.position.x, b.emprise.xmin), b.emprise.xmax), y: Math.min(Math.max(a.position.y, b.emprise.ymin), b.emprise.ymax) };
            const [x1, y1] = r.pt(a.position), [x2, y2] = r.pt(q);
            const fort = inspBat?.id === c.id;
            return <path key={c.id + id} d={`M${x1} ${y1}L${x2} ${y2}`} className="pl-derive-trait" strokeWidth={fort ? 2.4 : 1.2} strokeDasharray={fort ? undefined : "5 4"} />;
          }),
        )}
      {jsCompte &&
        jd.map((c) => {
          const b = BATIMENTS.find((x) => x.id === c.id)!;
          return (
            <text key={"n" + c.id} x={r.x(b.emprise.xmax) + fs * 0.3} y={r.y(b.emprise.ymax) - fs * 0.3} fontSize={fs} className="pl-derive-texte pl-fort pl-masque">
              {nb(c.arbres.length)}
            </text>
          );
        })}
      {/* arbres : données (points) */}
      {ARBRES_7.map((a) => {
        const [x, y] = r.pt(a.position);
        const sel = selection.includes(a.id);
        const vu = inspArbre?.id === a.id || (compteInsp?.arbres.includes(a.id) ?? false);
        const e = placeEtiquette(r, a.position, fs, ETIQUETTE_ARBRE[a.id]);
        return (
          <g key={a.id} className="ch07-cible" {...activable(() => choisirArbre(a.id), `Arbre ${a.id}, ${a.essence}`, inspArbre?.id === a.id)}>
            <circle cx={x} cy={y} r={fs * 0.9} fill="transparent" />
            {sel && <circle cx={x} cy={y} r={fs * 0.62} className="pl-derive-trait ch07-anneau" />}
            {vu && <circle cx={x} cy={y} r={fs * 0.62 + (sel ? 4 : 0)} className="pl-trait" strokeDasharray="2 2.5" />}
            <circle cx={x} cy={y} r={vu ? 5 : 4} className="pl-plein" data-ancre={`geo-arbre-${a.id}`} />
            <Etiquette x={e.x} y={e.y} fs={fs} ancre={e.ancre} className={sel ? "pl-fort pl-derive-texte" : "pl-fort"}>
              {a.id}
            </Etiquette>
          </g>
        );
      })}
      <Echelle r={r} metres={20} x={r.x(TERRAIN_7.xmin)} y={Math.min(hp - fs * 0.3, r.y(TERRAIN_7.ymin) + fs * 2.1)} fs={pres ? Math.max(fs, 19.6) : Math.max(fs, 16.5)} />
    </svg>
  );

  // ── lignes de rappel (disposition large seulement)
  const rappels: ReactNode[] = [];
  if (large) {
    const droite = (b: Boite): [number, number] => [b.x + b.l, b.y + b.h / 2];
    const gauche = (b: Boite): [number, number] => [b.x, b.y + b.h / 2];
    const ligne = (k: string, a: [number, number] | null, b: [number, number] | null, derive = false) =>
      a && b && rappels.push(<path key={k} d={`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`} className={derive ? "pl-derive-trait" : "pl-rappel"} />);
    const A = (k: string) => ancres[k] ?? null;
    if (inspArbre) {
      const ra = A(`ligne-arbre-${inspArbre.id}`), ga = A(`geo-arbre-${inspArbre.id}`);
      ligne("a", ra && droite(ra), ga && centre(ga));
      if (jsProche && lienInsp) {
        const gb = A(`geo-bat-${lienInsp.batiment.id}`), rb = A(`ligne-bat-${lienInsp.batiment.id}`);
        ligne("b", gb && droite(gb), rb && gauche(rb));
      }
      if (essenceLiee) {
        const re = A(`ligne-ess-${essenceLiee}`);
        if (ra && re) {
          // de table à table, par la gouttière : la jointure attributaire ne passe pas par le plan
          const x = (ra.x + ra.l + re.x) / 2;
          rappels.push(<path key="e" d={`M${ra.x + ra.l} ${ra.y + ra.h / 2}H${x}V${re.y + re.h / 2}H${re.x}`} className="pl-rappel ch07-rappel-table" />);
        }
      }
    }
    if (inspBat) {
      const gb = A(`geo-bat-${inspBat.id}`), rb = A(`ligne-bat-${inspBat.id}`);
      ligne("bb", gb && droite(gb), rb && gauche(rb));
      if (jsCompte && compteInsp)
        for (const id of compteInsp.arbres) {
          const ra = A(`ligne-arbre-${id}`), ga = A(`geo-arbre-${id}`);
          ligne("ba" + id, ra && droite(ra), ga && centre(ga));
        }
    }
  }

  // ── commandes (exploration)
  const commandes = !pres && (
    <div className="ch07-jointure__haut">
      <fieldset className="ch07-matrice">
        <legend className="pl-capitales">{d.matrice.legende}</legend>
        <div className="ch07-matrice__grille">
          <span aria-hidden="true" />
          <span className="ch07-matrice__tete" aria-hidden="true">
            <b>{d.matrice.attributaire[0]}</b>
            <small>{d.matrice.attributaire[1]}</small>
          </span>
          <span className="ch07-matrice__tete" aria-hidden="true">
            <b>{d.matrice.spatiale[0]}</b>
            <small>{d.matrice.spatiale[1]}</small>
          </span>
          {(["requete", "jointure"] as const).map((famille) => (
            <MatriceLigne key={famille} tete={d.matrice[famille]}>
              {OPS.filter((o) => o.startsWith(famille)).map((o) => (
                <label key={o} className="pl-choix__option ch07-matrice__case" data-choisi={opChoisie === o || undefined}>
                  <input type="radio" name={nomRadio} value={o} checked={opChoisie === o} onChange={() => setOp(o)} aria-label={`${d.matrice[famille][0]} ${(o.endsWith("attributaire") ? d.matrice.attributaire : d.matrice.spatiale)[0]} : ${d.operations[o].libelle}`} />
                  <svg viewBox="0 0 20 20" aria-hidden="true">
                    <circle cx="10" cy="10" r="7.5" />
                    {opChoisie === o && <circle cx="10" cy="10" r="4" className="pl-plein" />}
                  </svg>
                  <span>
                    <b>{d.operations[o].libelle}</b>
                  </span>
                </label>
              ))}
            </MatriceLigne>
          ))}
        </div>
      </fieldset>
      <div className="ch07-jointure__reglages">
        {opChoisie === "requete-attributaire" && (
          <Choix legende={d.parametres.valeur} horizontal valeur={valeur} onChange={setValeur} options={ESSENCES.map((e) => ({ valeur: e.essence, libelle: e.essence }))} />
        )}
        {opChoisie === "jointure-spatiale" && (
          <Choix legende={d.sens.legende} horizontal valeur={sensChoisi} onChange={(v) => setSens(v)} options={[{ valeur: "plus-proche", libelle: d.sens.plusProche }, { valeur: "denombrement", libelle: d.sens.denombrement }]} />
        )}
        {(opChoisie === "requete-spatiale" || (opChoisie === "jointure-spatiale" && sensChoisi === "denombrement")) && (
          <Curseur libelle={d.parametres.distance} valeur={n} min={0} max={30} onChange={setN} format={(v) => m(v)} />
        )}
        <div className="ch07-resultat" aria-live="polite">
          <p className="ch07-expression" data-role="expression">{expression}</p>
          <p className="ch07-resultat__texte pl-info" data-role="resultat">
            {resultat}
          </p>
        </div>
      </div>
    </div>
  );

  const communes = (
    <dl className="ch07-communes" data-visible={voirCommunes || undefined} aria-hidden={!voirCommunes || undefined}>
      <dt className="pl-capitales">{d.communes.titre}</dt>
      <dd>
        {d.communes.arbresBatiments}
        {" "}: <b className="pl-info" data-role="communes-ab">{communesAB.length ? communesAB.join(", ") : d.communes.aucune}</b>
      </dd>
      {!pres && (
        <dd>
          {d.communes.arbresEssences}
          {" "}: <b className="pl-info" data-role="communes-ae">{communesAE.length ? communesAE.join(", ") : d.communes.aucune}</b>
        </dd>
      )}
    </dl>
  );

  return (
    <div className="ch07-jointure" data-mode={mode} data-disposition={large ? "large" : "compacte"} data-operation={op ?? "aucune"} ref={racine}>
      {commandes}
      {communes}
      <div className="ch07-jointure__corps">
        <div className="ch07-jointure__gauche">{tableArbres}</div>
        {tableEssences && <div className="ch07-jointure__catalogue">{tableEssences}</div>}
        <div className="ch07-jointure__plan" ref={cadre} style={remplit ? undefined : { height: hp }}>
          {plan}
        </div>
        <div className="ch07-jointure__droite">
          {tableBatiments}
          {!pres && (
            <p className="ch07-unites">
              {d.tables.unites}
            </p>
          )}
          {!pres && (
            <ul className="ch07-legende" aria-label="Légende">
              <li>
                <svg width="34" height="16" aria-hidden="true">
                  <circle cx="8" cy="8" r="4" className="pl-plein" />
                  <rect x="17" y="2" width="15" height="12" className="pl-trait" />
                </svg>
                {d.legende.donnees}
              </li>
              <li>
                <svg width="34" height="16" aria-hidden="true">
                  <path d="M2 8H32" className="pl-derive-zone" />
                </svg>
                {d.legende.resultat}
              </li>
            </ul>
          )}
        </div>
      </div>
      {large && rappels.length > 0 && (
        <svg className="ch07-rappels" width={largeur} height={hauteurRacine} aria-hidden="true">
          {rappels}
        </svg>
      )}
    </div>
  );
}

function MatriceLigne({ tete, children }: { tete: [string, string]; children: ReactNode }) {
  return (
    <>
      <span className="ch07-matrice__tete ch07-matrice__tete--ligne" aria-hidden="true">
        <b>{tete[0]}</b>
        <small>{tete[1]}</small>
      </span>
      {children}
    </>
  );
}
