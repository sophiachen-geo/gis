/**
 * Salle 1 — vitrine « Mesures » : « 4,38 quoi ? »
 *
 * L’objet exposé est une échelle limnimétrique qui lit 4,38, avec les documents de sa station.
 * Sept boutons numérotés, dans n’importe quel ordre : chacun pose une PIÈCE de l’objet
 * (graduations, eau et zéro, table des marées, plaque de station, repère géodésique…) et
 * porte le même numéro que la pièce et que le blanc correspondant de la phrase.
 * La carte dit ce qu’un SIG peut dessiner à chaque état.
 */
import { useMemo, useState, type ReactNode } from "react";
import { AMBIGUITE_GEO, ETAPES, MAREE, MESURE, VALEUR, capacites, degres, distanceLisible, maree, nb, type EtapeId } from "../contenu/content";
import { SALLE1 } from "../contenu/textes";
import { REGION, cadre, chemin, cheminEau, port, region, stations, vue } from "../moteur/geo";
import { Cartel, Objet, Repere, Teintes, Verdict } from "./commun";

const ORDRE: EtapeId[] = ["unite", "grandeur", "temps", "lieu", "coordonnees", "scr", "contexte"];
const NUMERO = Object.fromEntries(ORDRE.map((id, i) => [id, i + 1])) as Record<EtapeId, number>;
const BOUTON: Record<EtapeId, string> = SALLE1.boutons;
const T = SALLE1;
const ETAPE = Object.fromEntries(ETAPES.map((e, i) => [e.id, { ...e, rang: i }])) as Record<EtapeId, (typeof ETAPES)[number] & { rang: number }>;
const majuscule = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
type Pose = (id: EtapeId) => boolean;

/** Un mot de la phrase : présent, ou remplacé par un blanc qui porte le numéro de sa pièce. */
function Trou({ id, plein, nom, large, children }: { id: EtapeId; plein: boolean; nom: string; large: number; children: ReactNode }) {
  if (plein) return <span className="d-musee__trou d-musee__trou--plein">{children}</span>;
  return (
    <span className="d-musee__trou" style={{ minWidth: `${large}ch` }}>
      <span className="d-musee__trou-num" aria-hidden="true">
        {NUMERO[id]}
      </span>
      <span className="d-musee__sr">[{nom} : inconnu]</span>
    </span>
  );
}

// ───────────────────────────────────────────── A. l’échelle limnimétrique (coupe schématique)
const Y0 = 420, PX_M = 51.67; // 0 m (zéro des cartes) et pixels par mètre : l’échelle des hauteurs est juste
const yM = (m: number) => Y0 - m * PX_M;
const GRADUATIONS = Array.from({ length: 31 }, (_, i) => i); // un trait tous les 0,2 m, de 0 à 6 m

function Echelle({ a }: { a: Pose }) {
  const ys = yM(VALEUR);
  const yPM = yM(MAREE.pleineMer), yBM = yM(MAREE.basseMer);
  const E = T.echelle;
  const decrit = [
    a("unite") ? E.unite : E.sansUnite,
    a("grandeur") ? E.grandeur : E.sansGrandeur,
    a("temps") ? E.temps(nb(MAREE.basseMer, 2), nb(MAREE.pleineMer, 2)) : "",
    a("lieu") ? E.lieu : E.sansLieu,
  ]
    .filter(Boolean)
    .join(" ; ");
  return (
    <svg viewBox="0 0 360 480" role="img" aria-label={E.aria(decrit)}>
      {/* le quai (terre) */}
      <path d="M0 74H150V480H0Z" className="d-musee__terre" />
      <text x="67" y="462" textAnchor="middle" className="d-musee__gravure">
        {E.gravures.quai}
      </text>

      {/* 2 — la grandeur : l’eau, le fond, le zéro des cartes */}
      {a("grandeur") && (
        <>
          <path d={`M150 ${ys}H360V468L150 450Z`} className="d-musee__eau" />
          <path d="M150 450L360 468V480H150Z" className="d-musee__terre" />
          <line x1="118" y1={Y0} x2="360" y2={Y0} className="d-musee__zero" />
          <text x="212" y={Y0 - 9} className="d-musee__gravure">
            {E.gravures.zero}
          </text>
          <text x="246" y={ys + 33} className="d-musee__gravure">
            {E.gravures.niveau}
          </text>
        </>
      )}
      <Repere x={224} y={ys + 26} n={2} pose={a("grandeur")} />

      {/* 3 — la date et l’heure : la zone que la marée du jour couvre et découvre (vert des cartes marines) */}
      {a("temps") && (
        <>
          <rect x="134" y={yPM} width="16" height={yBM - yPM} className="d-musee__estran" />
          <text x="126" y={yPM + 8} textAnchor="end" className="d-musee__gravure">
            {E.gravures.pleineMer}
          </text>
          <text x="126" y={yPM + 31} textAnchor="end" className="d-musee__gravure d-musee__gravure--forte">
            {nb(MAREE.pleineMer, 2)} m
          </text>
          <text x="126" y={yBM - 20} textAnchor="end" className="d-musee__gravure">
            {E.gravures.basseMer}
          </text>
          <text x="126" y={yBM + 3} textAnchor="end" className="d-musee__gravure d-musee__gravure--forte">
            {nb(MAREE.basseMer, 2)} m
          </text>
        </>
      )}

      {/* la règle : toujours là, nue tant que l’unité manque */}
      <rect x="150" y="98" width="52" height="332" className="d-musee__regle" />
      {GRADUATIONS.map((i) => {
        const y = yM(i * 0.2), long = i % 5 === 0;
        return <line key={i} x1={long ? 182 : 192} x2="202" y1={y} y2={y} className={long ? "d-musee__trait d-musee__trait--fort" : "d-musee__trait"} />;
      })}
      {/* 1 — l’unité : les graduations reçoivent leurs chiffres */}
      {a("unite") && (
        <>
          {[0, 1, 2, 3, 4, 5, 6].map((m) => (
            <text key={m} x="166" y={yM(m) + 8} textAnchor="middle" className="d-musee__gravure d-musee__gravure--forte">
              {m}
            </text>
          ))}
          <text x="176" y="91" textAnchor="middle" className="d-musee__gravure d-musee__gravure--forte">
            m
          </text>
        </>
      )}
      <Repere x={232} y={86} n={1} pose={a("unite")} />

      {/* l’index et la valeur lue */}
      <line x1="150" x2="202" y1={ys} y2={ys} className="d-musee__index-trait" />
      <path d={`M204 ${ys}l20 -11v22Z`} className="d-musee__index" />
      <text x="232" y={ys - 13} className="d-musee__valeur">
        {MESURE.valeurTexte}
        {a("unite") ? " m" : ""}
      </text>

      {/* 4 — le lieu : la plaque de la station, sur ses deux potelets */}
      <path d="M26 60V74M124 60V74" className="d-musee__trait d-musee__trait--fort" />
      <rect x="6" y="4" width="138" height="56" className={a("lieu") ? "d-musee__plaquette" : "d-musee__plaquette d-musee__plaquette--vide"} />
      {a("lieu") && (
        <>
          <text x="75" y="27" textAnchor="middle" className="d-musee__gravure">
            {E.gravures.station}
          </text>
          <text x="75" y="50" textAnchor="middle" className="d-musee__gravure d-musee__gravure--forte">
            {MESURE.station}
          </text>
        </>
      )}
      <Repere x={170} y={32} n={4} pose={a("lieu")} />
    </svg>
  );
}

// ───────────────────────────────────────────── B. les documents : table des marées, repère géodésique
const HEURES = SALLE1.documents.heures;
const heureTxt = (h: number) => `${Math.floor(h)} h ${h % 1 ? "30" : "00"}`;

function Documents({ a }: { a: Pose }) {
  const D = T.documents;
  const repere = a("coordonnees") || a("scr");
  const decrit = [
    a("temps") ? D.temps : D.sansTemps,
    repere
      ? D.repere(a("coordonnees") ? D.coordonnees : D.sansCoordonnees, a("scr") ? D.systeme : D.sansSysteme)
      : D.sansRepere,
  ].join(" ; ");
  return (
    <svg viewBox="0 0 500 172" role="img" aria-label={D.aria(decrit)}>
      {/* 3 — la table des marées (valeurs d’exemple) */}
      <rect x="6" y="6" width="174" height="160" className={a("temps") ? "d-musee__plaquette" : "d-musee__plaquette d-musee__plaquette--vide"} />
      {a("temps") ? (
        <>
          <text x="16" y="33" className="d-musee__gravure d-musee__gravure--forte">
            {MESURE.date}
          </text>
          <line x1="6" x2="180" y1="43" y2="43" className="d-musee__trait d-musee__trait--fort" />
          {HEURES.map((h, i) => {
            const y = 65 + i * 23.5, ici = h === D.heureMesure;
            return (
              <g key={h} className={ici ? "d-musee__ligne-ici" : undefined}>
                {ici && <rect x="7" y={y - 18} width="172" height="23.5" />}
                <text x="16" y={y} className={"d-musee__gravure" + (ici ? " d-musee__gravure--forte" : "")}>
                  {heureTxt(h)}
                </text>
                <text x="170" y={y} textAnchor="end" className={"d-musee__gravure" + (ici ? " d-musee__gravure--forte" : "")}>
                  {nb(maree(h), 2)} m
                </text>
              </g>
            );
          })}
        </>
      ) : (
        <text x="93" y="94" textAnchor="middle" className="d-musee__gravure d-musee__gravure--absente">
          {D.gravures.tableVide}
        </text>
      )}
      <Repere x={159} y={25} n={3} pose={a("temps")} />

      {/* 5 et 6 — le repère géodésique : son médaillon, puis sa fiche (coordonnées, système) */}
      <circle cx="246" cy="86" r="58" className={repere ? "d-musee__medaille" : "d-musee__medaille d-musee__medaille--vide"} />
      {repere && (
        <>
          <circle cx="246" cy="86" r="38" className="d-musee__medaille-cercle" />
          <path id="musee-arc-haut" d="M205 86A41 41 0 0 1 287 86" fill="none" />
          <path id="musee-arc-bas" d="M190 86A56 56 0 0 0 302 86" fill="none" />
          <text className="d-musee__gravure d-musee__gravure--forte d-musee__gravure--ronde">
            <textPath href="#musee-arc-haut" startOffset="50%" textAnchor="middle">
              {D.gravures.repereHaut}
            </textPath>
          </text>
          <text className="d-musee__gravure d-musee__gravure--forte d-musee__gravure--ronde">
            <textPath href="#musee-arc-bas" startOffset="50%" textAnchor="middle">
              {D.gravures.repereBas}
            </textPath>
          </text>
          <path d="M246 69L260.7 94.5H231.3Z" className="d-musee__medaille-cercle" />
          <circle cx="246" cy="86" r="3.6" className="d-musee__index" />
        </>
      )}
      <rect x="314" y="16" width="180" height="140" className={repere ? "d-musee__plaquette" : "d-musee__plaquette d-musee__plaquette--vide"} />
      <line x1="314" x2="494" y1="96" y2="96" className={repere ? "d-musee__trait" : "d-musee__trait d-musee__trait--absent"} />
      {a("coordonnees") ? (
        <>
          <text x="356" y="48" className="d-musee__gravure">
            {degres(MESURE.lat, "lat")}
          </text>
          <text x="356" y="76" className="d-musee__gravure">
            {degres(MESURE.lon, "lon")}
          </text>
        </>
      ) : (
        <text x="356" y="63" className="d-musee__gravure d-musee__gravure--absente">
          {D.gravures.coordonneesVides}
        </text>
      )}
      {a("scr") ? (
        <text x="356" y="134" className="d-musee__gravure d-musee__gravure--forte">
          {MESURE.scr.datumNom}
        </text>
      ) : (
        <text x="356" y="134" className="d-musee__gravure d-musee__gravure--absente">
          {D.gravures.systemeVide}
        </text>
      )}
      <Repere x={335} y={56} n={5} pose={a("coordonnees")} />
      <Repere x={335} y={127} n={6} pose={a("scr")} />
    </svg>
  );
}

// ───────────────────────────────────────────── C. la carte : ce qu’un SIG peut dessiner
type ModeCarte = "vide" | "nom" | "ambigue" | "point" | "voisinage";
const CW = 500, CH = 232;
const C = SALLE1.carte;
const DECALAGE: Record<string, [number, number, "start" | "end"]> = C.decalages;
const ETAT_CARTE: Record<ModeCarte, string> = C.etats;

function CarteMurale({ mode }: { mode: ModeCarte }) {
  // Latitude et longitude sans système : NAD83 ou NAD27 ? Les deux lectures sont à 36 m l’une de l’autre
  // (les 224 m de la salle 2 concernent des coordonnées projetées).
  const A = AMBIGUITE_GEO.nad83, B = AMBIGUITE_GEO.nad27;
  const quai = useMemo(() => {
    const v = vue(cadre({ x: A.x + C.cadrageQuai.dx, y: A.y + C.cadrageQuai.dy }, C.cadrageQuai.largeur, CW / CH), CW, CH);
    return { v, eau: port.eau.map((p) => chemin(p, v, true)).join(""), bati: chemin(port.batiments, v, true) };
  }, [A]);
  // Vue rapprochée pour le doute : à l’échelle du quai entier, 36 m ne se verraient pas.
  const loupe = useMemo(() => {
    const v = vue(cadre({ x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 }, C.largeurLoupe, CW / CH), CW, CH);
    return { v, eau: port.eau.map((p) => chemin(p, v, true)).join(""), bati: chemin(port.batiments, v, true) };
  }, [A, B]);
  const pays = useMemo(() => {
    const v = vue(REGION, CW, CH, "contain");
    // À cette échelle, seul le fleuve : les petits plans d’eau brouilleraient la lecture.
    return { v, eau: cheminEau(v, region.eau.slice(0, 1)) };
  }, []);
  const repere = <Repere x={26} y={26} n={7} pose={mode === "voisinage"} />;

  if (mode === "vide" || mode === "nom")
    return (
      <svg viewBox={`0 0 ${CW} ${CH}`} role="img" aria-label={mode === "nom" ? C.nom.aria : C.vide.aria}>
        <rect width={CW} height={CH} className="d-musee__feuille-vierge" />
        <text x={CW / 2} y={CH / 2 - 6} textAnchor="middle" className="d-musee__valeur">
          {mode === "nom" ? C.nom.valeur : "?"}
        </text>
        <text x={CW / 2} y={CH / 2 + 36} textAnchor="middle" className="d-musee__cote d-musee__cote--nue">
          {mode === "nom" ? C.nom.texte : C.vide.texte}
        </text>
        {repere}
      </svg>
    );

  if (mode === "voisinage")
    return (
      <svg viewBox={`0 0 ${CW} ${CH}`} role="img" aria-label={C.region(stations.map((s) => C.stationRegion(s.nom, nb(s.niveau, 2))).join(" ; "))}>
        <rect width={CW} height={CH} className="d-musee__terre d-musee__terre--fond" />
        <path d={pays.eau} className="d-musee__eau" fillRule="evenodd" />
        {stations.map((s) => {
          const [x, y] = pays.v.pt(s.x, s.y);
          const [dx, dy, ancre] = DECALAGE[s.id] ?? [0, -14, "start"];
          const ici = s.id === C.stationIci;
          return (
            <g key={s.id}>
              <circle cx={x} cy={y} r={ici ? 11 : 8} className={ici ? "d-musee__pt d-musee__pt--ici" : "d-musee__pt"} />
              <text x={x + dx} y={y + dy} textAnchor={ancre} className={"d-musee__cote" + (ici ? " d-musee__cote--ici" : "")}>
                {nb(s.niveau, 2)}
              </text>
            </g>
          );
        })}
        {repere}
      </svg>
    );

  const fond = mode === "ambigue" ? loupe : quai;
  const [ax, ay] = fond.v.pt(A.x, A.y);
  const [bx, by] = fond.v.pt(B.x, B.y);
  return (
    <svg
      viewBox={`0 0 ${CW} ${CH}`}
      role="img"
      aria-label={
        mode === "ambigue"
          ? C.ambigue
          : C.point
      }
    >
      <rect width={CW} height={CH} className="d-musee__terre d-musee__terre--fond" />
      <path d={fond.bati} className="d-musee__bati" />
      <path d={fond.eau} className="d-musee__eau" fillRule="evenodd" />
      {mode === "ambigue" ? (
        <>
          <text x={(ax + bx) / 2} y={Math.min(ay, by) - 48} textAnchor="middle" className="d-musee__cote">
            {distanceLisible(AMBIGUITE_GEO.ecart)}
          </text>
          {[
            [ax, ay],
            [bx, by],
          ].map(([x, y], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r="27" className="d-musee__fantome" />
              <text x={x} y={y + 13} textAnchor="middle" className="d-musee__doute">
                ?
              </text>
            </g>
          ))}
        </>
      ) : (
        <>
          <circle cx={ax} cy={ay} r="22" className="d-musee__halo" />
          <circle cx={ax} cy={ay} r="12" className="d-musee__pt d-musee__pt--ici" />
          <text x={ax - 30} y={ay + 12} textAnchor="end" className="d-musee__cote d-musee__cote--ici">
            {MESURE.valeurTexte} m
          </text>
        </>
      )}
      {repere}
    </svg>
  );
}

export function Salle1() {
  const [actifs, setActifs] = useState<Set<EtapeId>>(() => new Set<EtapeId>(["valeur"]));
  const [dernier, setDernier] = useState<EtapeId>("valeur");
  const [message, setMessage] = useState<string | null>(null);
  const a: Pose = (id) => actifs.has(id);
  const cap = useMemo(() => capacites(actifs), [actifs]);

  function basculer(id: EtapeId) {
    if (id === "contexte" && !a("contexte") && !cap.cartographiable) {
      setMessage(T.voisinageImpossible);
      return;
    }
    const n = new Set(actifs);
    if (n.has(id)) {
      n.delete(id);
      // Sans coordonnées ou sans système, plus de voisinage possible.
      if (id === "coordonnees" || id === "scr") n.delete("contexte");
      setDernier(id === dernier ? "valeur" : dernier);
    } else {
      n.add(id);
      setDernier(id);
    }
    setMessage(null);
    setActifs(n);
  }
  const prochaine = ORDRE.find((id) => !a(id));
  function suivant() {
    if (!prochaine) return;
    const n = new Set(actifs);
    if (prochaine === "contexte" && !capacites(n).cartographiable) return;
    n.add(prochaine);
    setActifs(n);
    setDernier(prochaine);
    setMessage(null);
  }
  function toutRetirer() {
    setActifs(new Set<EtapeId>(["valeur"]));
    setDernier("valeur");
    setMessage(null);
  }

  const mode: ModeCarte = a("contexte") ? "voisinage" : cap.cartographiable ? "point" : cap.ambigue ? "ambigue" : a("lieu") ? "nom" : "vide";
  const etape = ETAPE[dernier];
  const nbPresentes = ORDRE.filter(a).length;
  const P = T.enonce;

  const etatEchelle =
    a("unite") && a("grandeur")
      ? T.echelle.etat.complete
      : a("unite")
        ? T.echelle.etat.uniteSeule
        : a("grandeur")
          ? T.echelle.etat.grandeurSeule
          : T.echelle.etat.nue;
  const docs = [a("temps") && T.documents.etat.marees, (a("coordonnees") || a("scr")) && T.documents.etat.repere].filter(Boolean) as string[];

  return (
    <>
      <div className="d-musee__gauche">
        <h2 className="d-musee__question">{T.question}</h2>
        <Cartel numero={`1.${etape.rang}`} titre={etape.concept}>
          {etape.explication}
        </Cartel>
        <p className="d-musee__enonce" aria-live="polite">
          <Trou id="grandeur" plein={a("grandeur")} nom={P.trous.grandeur.nom} large={P.trous.grandeur.large}>
            {majuscule(MESURE.grandeur)}
          </Trou>
          {P.apresGrandeur}
          <b>{MESURE.valeurTexte}</b>{" "}
          <Trou id="unite" plein={a("unite")} nom={P.trous.unite.nom} large={P.trous.unite.large}>
            {MESURE.unite}
          </Trou>
          {P.apresUnite}
          <Trou id="temps" plein={a("temps")} nom={P.trous.temps.nom} large={P.trous.temps.large}>
            {P.temps}
          </Trou>
          {P.apresTemps}
          <Trou id="lieu" plein={a("lieu")} nom={P.trous.lieu.nom} large={P.trous.lieu.large}>
            {P.lieu}
          </Trou>
          {P.apresLieu}
          <Trou id="coordonnees" plein={a("coordonnees")} nom={P.trous.coordonnees.nom} large={P.trous.coordonnees.large}>
            {degres(MESURE.lat, "lat")}, {degres(MESURE.lon, "lon")}
          </Trou>
          {P.apresCoordonnees}
          <span className="d-musee__nowrap">
            <Trou id="scr" plein={a("scr")} nom={P.trous.scr.nom} large={P.trous.scr.large}>
              {MESURE.scr.datumNom}
            </Trou>
            {P.fin}
          </span>
        </p>
        <ul className="d-musee__verdicts" aria-label={T.verdicts.libelle}>
          <Verdict oui={cap.mesurable}>{T.verdicts.mesurable}</Verdict>
          <Verdict oui={cap.datee}>{T.verdicts.datee}</Verdict>
          <Verdict oui={cap.cartographiable}>{T.verdicts.cartographiable}</Verdict>
        </ul>
        <Teintes />
      </div>

      <div className="d-musee__mur">
        <div className="d-musee__vitrine d-musee__vitrine--1">
          <Objet nom={T.objets.echelle} etat={etatEchelle}>
            <Echelle a={a} />
          </Objet>
          <div className="d-musee__objet-colonne">
            <Objet nom={T.objets.carte} etat={ETAT_CARTE[mode]}>
              <CarteMurale mode={mode} />
            </Objet>
            <Objet nom={T.objets.documents} etat={docs.length ? `— ${docs.join(", ")}.` : T.documents.etat.vides}>
              <Documents a={a} />
            </Objet>
          </div>
        </div>
        <p className="d-musee__annonce" role="status">
          {message ??
            (cap.complete
              ? T.annonce.complete
              : T.annonce.consigne(nbPresentes))}
        </p>
      </div>

      <div className="d-musee__pupitre">
        <div className="d-musee__poussoirs" role="group" aria-label={T.poussoirs}>
          {ORDRE.map((id) => {
            const bloque = id === "contexte" && !a("contexte") && !cap.cartographiable;
            return (
              <button key={id} className="d-musee__poussoir" aria-pressed={a(id)} aria-disabled={bloque || undefined} onClick={() => basculer(id)}>
                <span className="d-musee__capuchon" aria-hidden="true">
                  {NUMERO[id]}
                </span>
                <span className="d-musee__poussoir-nom">{BOUTON[id]}</span>
              </button>
            );
          })}
        </div>
        <div className="d-musee__touches">
          <button className="d-musee__touche d-musee__touche--forte" onClick={suivant} disabled={!prochaine}>
            {prochaine ? (
              <>
                Suivant
                <small>
                  {NUMERO[prochaine]} · {BOUTON[prochaine].toLowerCase()}
                </small>
              </>
            ) : (
              "Tout y est"
            )}
          </button>
          <button className="d-musee__touche" onClick={toutRetirer} disabled={nbPresentes === 0}>
            Tout retirer
          </button>
        </div>
      </div>
    </>
  );
}
