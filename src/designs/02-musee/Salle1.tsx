/**
 * Salle 1 — « 4,38 quoi ? »
 * Sept boutons-poussoirs, dans n’importe quel ordre. La phrase au mur se complète,
 * trois voyants disent ce qu’on peut déjà faire de la valeur.
 */
import { useMemo, useState, type ReactNode } from "react";
import { AMBIGUITE_GEO, ETAPES, MESURE, capacites, degres, distanceLisible, nb, type EtapeId } from "../../core/content";
import { REGION, cadre, chemin, cheminEau, port, region, stations, vue } from "../../core/geo";
import { Cartel, Voyant } from "./commun";

const ORDRE: EtapeId[] = ["unite", "grandeur", "temps", "lieu", "coordonnees", "scr", "contexte"];
const BOUTON: Record<EtapeId, string> = {
  valeur: "Valeur",
  unite: "Unité",
  grandeur: "Grandeur",
  temps: "Date et heure",
  lieu: "Lieu",
  coordonnees: "Coordonnées",
  scr: "Système de référence",
  contexte: "Voisinage",
};
const ETAPE = Object.fromEntries(ETAPES.map((e, i) => [e.id, { ...e, rang: i }])) as Record<EtapeId, (typeof ETAPES)[number] & { rang: number }>;
const majuscule = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

/** Un mot de la phrase murale : présent, ou remplacé par un blanc qui porte son nom. */
function Trou({ plein, nom, large, children }: { plein: boolean; nom: string; large: number; children: ReactNode }) {
  return (
    <span className={"d-musee__trou" + (plein ? " d-musee__trou--plein" : "")} style={{ minWidth: plein ? undefined : `${large}ch` }}>
      {plein ? children : <span className="d-musee__sr">[{nom} : inconnu]</span>}
      {!plein && (
        <span className="d-musee__trou-nom" aria-hidden="true">
          {nom}
        </span>
      )}
    </span>
  );
}

type ModeCarte = "vide" | "nom" | "ambigue" | "point" | "voisinage";
const CW = 500, CH = 312;
const DECALAGE: Record<string, [number, number, "start" | "end"]> = {
  neuville: [0, -16, "start"],
  "saint-nicolas": [0, 34, "start"],
  "vieux-quebec": [-16, 30, "end"],
  lauzon: [16, -12, "start"],
  "saint-francois": [-14, -14, "end"],
};

/** La petite carte murale : rien, un nom, deux endroits possibles, un point, puis cinq. */
function CarteMurale({ mode }: { mode: ModeCarte }) {
  // Latitude et longitude sans système : NAD83 ou NAD27 ? Les deux lectures sont à 36 m l’une de l’autre
  // (les 224 m de la salle 2 concernent des coordonnées projetées).
  const A = AMBIGUITE_GEO.nad83, B = AMBIGUITE_GEO.nad27;
  const quai = useMemo(() => {
    const v = vue(cadre({ x: A.x + 110, y: A.y + 60 }, 1050, CW / CH), CW, CH);
    return { v, eau: port.eau.map((p) => chemin(p, v, true)).join(""), bati: chemin(port.batiments, v, true) };
  }, [A]);
  // Vue rapprochée pour le doute : à l’échelle du quai entier, 36 m ne se verraient pas.
  const loupe = useMemo(() => {
    const v = vue(cadre({ x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 }, 210, CW / CH), CW, CH);
    return { v, eau: port.eau.map((p) => chemin(p, v, true)).join(""), bati: chemin(port.batiments, v, true) };
  }, [A, B]);
  const pays = useMemo(() => {
    const v = vue(REGION, CW, CH, "cover");
    // À cette échelle, seul le fleuve : les petits plans d’eau brouilleraient le pictogramme.
    return { v, eau: cheminEau(v, region.eau.slice(0, 1)) };
  }, []);

  if (mode === "vide" || mode === "nom")
    return (
      <div className="d-musee__plaque d-musee__plaque--muette" role="img" aria-label={mode === "nom" ? "Un nom de lieu, mais aucun point à dessiner." : "Aucune position : rien à dessiner."}>
        {mode === "nom" ? (
          <p>
            <b>« {MESURE.station} »</b>
            Un nom. Pas encore un point.
          </p>
        ) : (
          <p>
            <b>?</b>
            Aucune position : rien à dessiner.
          </p>
        )}
      </div>
    );

  if (mode === "voisinage")
    return (
      <div className="d-musee__plaque">
        <svg viewBox={`0 0 ${CW} ${CH}`} role="img" aria-label={`Carte de la région : ${stations.map((s) => `${s.nom}, ${nb(s.niveau, 2)} mètres`).join(" ; ")}.`}>
          <path d={pays.eau} className="d-musee__eau" fillRule="evenodd" />
          {stations.map((s) => {
            const [x, y] = pays.v.pt(s.x, s.y);
            const [dx, dy, ancre] = DECALAGE[s.id] ?? [0, -14, "start"];
            const ici = s.id === "vieux-quebec";
            return (
              <g key={s.id}>
                <circle cx={x} cy={y} r={ici ? 11 : 8} className={ici ? "d-musee__pt d-musee__pt--ici" : "d-musee__pt"} />
                <text x={x + dx} y={y + dy} textAnchor={ancre} className={"d-musee__cote" + (ici ? " d-musee__cote--ici" : "")}>
                  {nb(s.niveau, 2)}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );

  const fond = mode === "ambigue" ? loupe : quai;
  const [ax, ay] = fond.v.pt(A.x, A.y);
  const [bx, by] = fond.v.pt(B.x, B.y);
  return (
    <div className="d-musee__plaque">
      <svg
        viewBox={`0 0 ${CW} ${CH}`}
        role="img"
        aria-label={mode === "ambigue" ? `Vue rapprochée du quai : deux endroits possibles pour la même latitude et la même longitude, à ${distanceLisible(AMBIGUITE_GEO.ecart)} l’un de l’autre selon le système de référence.` : "Plan du port : la mesure est placée sur le quai, sans ambiguïté."}
      >
        <path d={fond.bati} className="d-musee__bati" />
        <path d={fond.eau} className="d-musee__eau" fillRule="evenodd" />
        {mode === "ambigue" ? (
          <>
            <text x={(ax + bx) / 2} y={Math.min(ay, by) - 46} textAnchor="middle" className="d-musee__cote">
              {distanceLisible(AMBIGUITE_GEO.ecart)}
            </text>
            {[
              [ax, ay],
              [bx, by],
            ].map(([x, y], i) => (
              <g key={i}>
                <circle cx={x} cy={y} r="26" className="d-musee__fantome" />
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
      </svg>
    </div>
  );
}

export function Salle1() {
  const [actifs, setActifs] = useState<Set<EtapeId>>(() => new Set<EtapeId>(["valeur"]));
  const [dernier, setDernier] = useState<EtapeId>("valeur");
  const [message, setMessage] = useState<string | null>(null);
  const a = (id: EtapeId) => actifs.has(id);
  const cap = useMemo(() => capacites(actifs), [actifs]);

  function basculer(id: EtapeId) {
    if (id === "contexte" && !a("contexte") && !cap.cartographiable) {
      setMessage("Voisinage : impossible pour l’instant. Il faut des coordonnées et un système de référence pour placer la mesure parmi ses voisines.");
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

  return (
    <>
      <div className="d-musee__gauche">
        <h2 className="d-musee__question d-musee__question--1">
          <span className="d-musee__question-nombre">{MESURE.valeurTexte}</span>
          <span>quoi ?</span>
        </h2>
        <Cartel numero={`1.${etape.rang}`} titre={etape.concept}>
          {etape.explication}
        </Cartel>
      </div>

      <div className="d-musee__mur d-musee__mur--1">
        <div className="d-musee__enonce-bloc">
          <p className="d-musee__consigne">Ce que l’on sait de la valeur — {nbPresentes} composante{nbPresentes > 1 ? "s" : ""} sur 7</p>
          <p className="d-musee__enonce" aria-live="polite">
            <Trou plein={a("grandeur")} nom="grandeur" large={7}>
              {majuscule(MESURE.grandeur)}
            </Trou>
            {"\u00a0: "}
            <b className="d-musee__enonce-valeur">{MESURE.valeurTexte}</b>{" "}
            <Trou plein={a("unite")} nom="unité" large={2.4}>
              {MESURE.unite}
            </Trou>
            {", le "}
            <Trou plein={a("temps")} nom="date et heure" large={9}>
              {MESURE.date} à {MESURE.heure}
            </Trou>
            {", à "}
            <Trou plein={a("lieu")} nom="lieu" large={8}>
              la station {MESURE.station}
            </Trou>
            {", par "}
            <Trou plein={a("coordonnees")} nom="coordonnées" large={10}>
              {degres(MESURE.lat, "lat")}, {degres(MESURE.lon, "lon")}
            </Trou>
            {", dans le système "}
            <span className="d-musee__nowrap">
              <Trou plein={a("scr")} nom="système de référence" large={9}>
                {MESURE.scr.datumNom}
              </Trou>
              {"."}
            </span>
          </p>
        </div>

        <div className="d-musee__cote-droit">
          <CarteMurale mode={mode} />
          <ul className="d-musee__voyants" aria-label="Ce que l’on peut faire de la valeur">
            <Voyant allume={cap.mesurable}>C’est une mesure</Voyant>
            <Voyant allume={cap.datee}>On peut la dater</Voyant>
            <Voyant allume={cap.cartographiable}>On peut la cartographier</Voyant>
          </ul>
        </div>
      </div>

      <div className="d-musee__pupitre d-musee__pupitre--1">
        <div className="d-musee__poussoirs" role="group" aria-label="Composantes de la donnée — appuyez dans l’ordre que vous voulez">
          {ORDRE.map((id) => {
            const bloque = id === "contexte" && !a("contexte") && !cap.cartographiable;
            return (
              <button key={id} className="d-musee__poussoir" aria-pressed={a(id)} aria-disabled={bloque || undefined} onClick={() => basculer(id)}>
                <span className="d-musee__capuchon" aria-hidden="true">
                  {a(id) ? "✓" : "+"}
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
                <small>{BOUTON[prochaine].toLowerCase()}</small>
              </>
            ) : (
              "Tout y est"
            )}
          </button>
          <button className="d-musee__touche" onClick={toutRetirer} disabled={nbPresentes === 0}>
            Tout retirer
          </button>
        </div>
        <p className="d-musee__pupitre-msg" role="status">
          {message ??
            (cap.complete
              ? "Décrite, datée, localisée, rattachée à un système : une donnée à référence spatiale."
              : cap.ambigue
                ? `Des coordonnées sans système de référence : deux endroits possibles, à ${distanceLisible(AMBIGUITE_GEO.ecart)} l’un de l’autre.`
                : "Appuyez dans l’ordre que vous voulez. Chaque bouton ajoute ou retire une composante.")}
        </p>
      </div>
    </>
  );
}
