/**
 * I — mesure.geojson
 * L'enregistrement se construit clé par clé (dans n'importe quel ordre) ;
 * la table et le rendu montrent, à chaque instant, ce qu'un SIG peut en faire.
 */
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { ETAPES, EXPERIENCES, MESURE, capacites, degres, distanceLisible, type Etape, type EtapeId } from "../../core/content";
import { REGION, cadre, chemin, cheminPolygones, port, region, stations, stationVQ, vue, type Station } from "../../core/geo";
import { distance, lireGeo, versPlan } from "../../core/geodesy";
import { useTaille } from "../../core/hooks";
import { BarreEchelle, Carre, Col, Enonce, Etat, Hachure, Marque, useIdSvg, usePolice } from "./commun";
import { useFil, type Ancre, type Nature } from "./fil";

const ET = Object.fromEntries(ETAPES.map((e) => [e.id, e])) as Record<EtapeId, Etape>;
const ORDRE: EtapeId[] = ["unite", "grandeur", "temps", "lieu", "coordonnees", "scr", "contexte"];
const NAT: Partial<Record<EtapeId, Nature>> = { valeur: "D", unite: "D", grandeur: "D", temps: "T", lieu: "G", coordonnees: "G", scr: "S" };
const CLE: Record<EtapeId, string> = { valeur: "valeur", unite: "unite", grandeur: "grandeur", temps: "date", lieu: "station", coordonnees: "geometry", scr: "crs", contexte: "4 voisines" };
const NB = " ";
const court = (nom: string) => nom.replace(/\s*\(.*\)$/, "");
const voisines = stations.filter((s) => s.id !== stationVQ.id);

const CHAMPS: { id: EtapeId; nom: string; type: string }[] = [
  { id: "valeur", nom: "valeur", type: "réel" },
  { id: "unite", nom: "unite", type: "texte" },
  { id: "grandeur", nom: "grandeur", type: "texte" },
  { id: "temps", nom: "date", type: "date" },
  { id: "lieu", nom: "station", type: "texte" },
  { id: "coordonnees", nom: "geom", type: "point" },
];
function cellule(id: EtapeId, s: Station): string {
  switch (id) {
    case "valeur": return s.niveau.toFixed(2);
    case "unite": return "m";
    case "grandeur": return "niveau d’eau";
    case "temps": return "2024-05-14 07:30";
    case "lieu": return court(s.nom);
    default: return "POINT";
  }
}

/** La valeur telle qu'elle s'écrit avec les clés présentes (ordre libre). */
function lecture(c: ReadonlySet<EtapeId>): string {
  // Quand les clés forment un préfixe de l'ordre canonique, on reprend la formulation du contenu commun.
  const n = ORDRE.findIndex((id) => !c.has(id));
  const prefixe = (n < 0 ? ORDRE : ORDRE.slice(0, n)).length === c.size - 1;
  if (prefixe) return ETAPES[c.size - 1].lecture;
  const V = MESURE.valeurTexte;
  let s = c.has("unite") ? `${V}${NB}m` : V;
  if (c.has("grandeur")) s = `Niveau d’eau : ${s}`;
  if (c.has("temps")) s += `, le ${MESURE.date} à ${MESURE.heure.replace(/ /g, NB)}`;
  if (c.has("lieu")) s += `, station ${MESURE.station}`;
  if (c.has("coordonnees")) s += ` (${degres(MESURE.lat, "lat")}, ${degres(MESURE.lon, "lon")}${c.has("scr") ? " ; NAD83 SCRS" : " ; système inconnu"})`;
  else if (c.has("scr")) s += ` [NAD83 SCRS, sans coordonnées]`;
  return s;
}

export function Exp1() {
  const { lier, epingler } = useFil();
  const [cles, setCles] = useState<ReadonlySet<EtapeId>>(() => new Set<EtapeId>(["valeur"]));
  const [vu, setVu] = useState<EtapeId>("valeur");
  useEffect(() => {
    epingler("valeur");
  }, [epingler]);
  const cap = capacites(cles);
  const a = (id: EtapeId) => cles.has(id);

  const regarder = (id: EtapeId) => {
    setVu(id);
    epingler(id);
  };
  const basculer = (id: EtapeId) => {
    setCles((prev) => {
      const n = new Set(prev);
      if (n.has(id)) {
        n.delete(id);
        if (id === "coordonnees" || id === "scr") n.delete("contexte");
      } else n.add(id);
      return n;
    });
    regarder(id);
  };
  const suivante = ORDRE.find((id) => !a(id));
  const suivantePossible = suivante && (suivante !== "contexte" || cap.cartographiable);

  /** Lien + regard : survoler ou atteindre au clavier un élément affiche sa note. */
  const lien = (id: EtapeId, ancre: Ancre = "ligne") => {
    const l = lier(id, { nature: NAT[id], ancre });
    return { ...l, onPointerEnter: () => { l.onPointerEnter(); regarder(id); }, onFocus: () => { l.onFocus(); regarder(id); } };
  };

  const dernierChamp = (["scr", "coordonnees", "lieu", "temps", "grandeur", "unite", "valeur"] as EtapeId[]).find(a)!;
  const virg = (id: EtapeId) => (a(id) && id !== dernierChamp ? "," : "");
  const kv = (k: string, v: string, id: EtapeId) => (
    <>
      {"  "}
      <span className="an-k">"{k}"</span>: <span className="an-v">{v}</span>
      {virg(id)}
    </>
  );
  const ligne = (id: EtapeId, contenu: ReactNode, tete: boolean, k: string) => {
    const on = a(id);
    const n = NAT[id];
    const bloque = id === "contexte" && !cap.cartographiable;
    const corps = (
      <>
        <span className="an-ligne__case">
          {tete &&
            (id === "valeur" ? (
              <input type="checkbox" checked disabled aria-label="Clé « valeur » — toujours présente" />
            ) : (
              <input type="checkbox" checked={on} disabled={bloque} onChange={() => basculer(id)} aria-label={`Clé « ${CLE[id]} » — ${ET[id].ajout}`} />
            ))}
        </span>
        <span className="an-ligne__marque">{tete && n && <Marque n={n} />}</span>
        <code>{contenu}</code>
      </>
    );
    const p = { className: "an-ligne", "data-absent": on ? undefined : "", ...lien(id) };
    return tete ? (
      <label key={k} {...p}>
        {corps}
      </label>
    ) : (
      <div key={k} {...p}>
        {corps}
      </div>
    );
  };

  const champs = CHAMPS.filter((c) => a(c.id));
  const nEnr = a("contexte") ? stations.length : 1;
  const maillons = [0, ...(a("scr") ? [1] : []), ...(cap.cartographiable ? [2, 3, 4] : [])];
  const manque = [!a("unite") && "unité", !a("grandeur") && "grandeur", !a("temps") && "date"].filter(Boolean).join(", ");
  const verdict = cap.complete
    ? "entité valide — donnée à référence spatiale"
    : cap.cartographiable
      ? `entité localisée, description incomplète (manque : ${manque})`
      : cap.ambigue
        ? "géométrie sans SCR : position indéterminée"
        : cles.size === 1
          ? "nombre isolé"
          : "entité non spatiale : table seule";
  const CAPS: [string, boolean, string][] = [
    ["mesurable", cap.mesurable, "une unité"],
    ["interprétable", cap.interpretable, "unité + grandeur"],
    ["datée", cap.datee, "date et heure"],
    ["situable", cap.situable, "lieu, ou coordonnées + SCR"],
    ["cartographiable", cap.cartographiable, "coordonnées + SCR"],
  ];

  return (
    <>
      <Enonce titre={EXPERIENCES[1].titre} nom="mesure" corps={cles.size === 1 ? "geant" : lecture(cles).length < 40 ? "grand" : undefined}>
        {lecture(cles)}
      </Enonce>

      <div className="an-cols an-cols--1">
        <Col i={0} titre="source" sous="l’enregistrement, clé par clé">
          <div className="an-code" role="group" aria-label="Enregistrement : cochez les clés à inclure">
            <div className="an-ligne an-ligne--nue">
              <span />
              <span />
              <code>{"{"}</code>
            </div>
            {ligne("valeur", kv("valeur", "4.38", "valeur"), true, "valeur")}
            {ligne("unite", kv("unite", '"m"', "unite"), true, "unite")}
            {ligne("grandeur", kv("grandeur", '"niveau d’eau"', "grandeur"), true, "grandeur")}
            {ligne("temps", kv("date", `"${MESURE.dateISO}"`, "temps"), true, "temps")}
            {ligne("lieu", kv("station", `"${MESURE.station}"`, "lieu"), true, "lieu")}
            {ligne("coordonnees", <>{"  "}<span className="an-k">"geometry"</span>: {"{"}</>, true, "g0")}
            {ligne("coordonnees", <>{"    "}<span className="an-k">"type"</span>: <span className="an-v">"Point"</span>,</>, false, "g1")}
            {ligne("coordonnees", <>{"    "}<span className="an-k">"coordinates"</span>: <span className="an-v">[{MESURE.lon.toFixed(5)}, {MESURE.lat.toFixed(5)}]</span></>, false, "g2")}
            {ligne("coordonnees", <>{"  }"}{virg("coordonnees")}</>, false, "g3")}
            {ligne("scr", kv("crs", '"EPSG:4617"', "scr"), true, "scr")}
            <div className="an-ligne an-ligne--nue">
              <span />
              <span />
              <code>{a("contexte") ? "}," : "}"}</code>
            </div>
            {ligne("contexte", <>+ 4 entités voisines{!cap.cartographiable && <i> — exige geometry et crs</i>}</>, true, "ctx")}
            {a("contexte") &&
              voisines.map((s) => (
                <div key={s.id} className="an-ligne an-ligne--voisine" tabIndex={0} {...lier(`st-${s.id}`)}>
                  <span />
                  <span />
                  <code>
                    {"{ "}
                    <span className="an-k">"station"</span>: "{court(s.nom)}", <span className="an-k">"valeur"</span>: {s.niveau.toFixed(2)} … {"}"}
                  </code>
                </div>
              ))}
          </div>
          <div className="an-actions">
            <button className="an-btn" onClick={() => suivante && basculer(suivante)} disabled={!suivantePossible}>
              pas à pas{suivante ? ` : + "${CLE[suivante]}"` : " : complet"}
            </button>
            <button className="an-btn" onClick={() => { setCles(new Set<EtapeId>(["valeur"])); regarder("valeur"); }} disabled={cles.size === 1}>
              tout retirer
            </button>
          </div>
        </Col>

        <Col i={1} titre="table" sous={`${nEnr} enregistrement${nEnr > 1 ? "s" : ""} · ${champs.length} champ${champs.length > 1 ? "s" : ""}`}>
          <dl className="an-meta">
            <div {...lien("scr")}>
              <dt>
                <Marque n="S" /> SCR de la couche
              </dt>
              <dd data-vide={a("scr") ? undefined : ""}>{a("scr") ? "EPSG:4617 · NAD83 (SCRS)" : "non défini"}</dd>
            </div>
            <div>
              <dt>
                <Marque n="G" /> géométrie
              </dt>
              <dd data-vide={a("coordonnees") ? undefined : ""}>{a("coordonnees") ? "Point" : "aucune"}</dd>
            </div>
          </dl>
          <div className="an-defile">
            <table className="an-table">
              <thead>
                <tr>
                  {champs.map((c) => (
                    <th key={c.id} scope="col" {...lien(c.id, "colonne")}>
                      <Marque n={NAT[c.id]!} /> {c.nom}
                    </th>
                  ))}
                </tr>
                <tr className="an-table__types">
                  {champs.map((c) => (
                    <td key={c.id} {...lien(c.id, "colonne")}>
                      {c.type}
                    </td>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  {champs.map((c) => (
                    <td key={c.id} tabIndex={0} {...lien(c.id, "colonne")}>
                      {cellule(c.id, stationVQ)}
                    </td>
                  ))}
                </tr>
              </tbody>
              {a("contexte") && (
                <tbody data-fil="contexte">
                  {voisines.map((s) => (
                    <tr key={s.id} tabIndex={0} {...lier(`st-${s.id}`)}>
                      {champs.map((c) => (
                        <td key={c.id}>{cellule(c.id, s)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              )}
            </table>
          </div>
          <div className="an-notes" aria-live="polite">
            <h3>{ET[vu].question}</h3>
            <p className="an-notes__concept">
              {NAT[vu] && <Marque n={NAT[vu]!} />} {ET[vu].concept}
              <span> — {vu === "contexte" ? "entités" : `clé « ${CLE[vu]} »`} {a(vu) ? (vu === "contexte" ? "présentes" : "présente") : vu === "contexte" ? "absentes" : "absente"}</span>
            </p>
            <p>{ET[vu].explication}</p>
          </div>
        </Col>

        <Col i={2} titre="rendu" sous="ce qu’un SIG peut dessiner">
          <Rendu1 cles={cles} regarder={regarder} />
          <ul className="an-capacites" aria-label="Ce que cette donnée permet">
            {CAPS.map(([nom, ok, il]) => (
              <li key={nom} data-ok={ok ? "" : undefined}>
                <span aria-hidden="true">[{ok ? "x" : NB}]</span> {nom}
                <span className="an-sr">{ok ? " : oui" : " : non"}</span> <small>← {il}</small>
              </li>
            ))}
          </ul>
        </Col>
      </div>

      <Etat maillons={maillons} niveau={cap.complete ? "ok" : cap.ambigue ? "alerte" : "info"}>
        <b>{verdict}</b>
      </Etat>
    </>
  );
}

// ───────────────────────────────────────────── rendu

function Rendu1({ cles, regarder }: { cles: ReadonlySet<EtapeId>; regarder: (id: EtapeId) => void }) {
  const [ref, t] = useTaille<HTMLDivElement>();
  const { lier, actif } = useFil();
  const hid = useIdSvg("an-h1");
  const a = (id: EtapeId) => cles.has(id);
  const mode: "vide" | "ambigu" | "port" | "region" = !a("coordonnees") ? "vide" : !a("scr") ? "ambigu" : a("contexte") ? "region" : "port";
  const W = t.largeur, H = t.hauteur;
  const fs = usePolice(ref, W);

  // Les deux lectures possibles d'une latitude/longitude sans système : NAD83 ou NAD27.
  const ambi = useMemo(() => {
    const p = { lon: stationVQ.lon, lat: stationVQ.lat };
    const g27 = lireGeo(p, "NAD27");
    const q = versPlan(g27);
    return { bx: q.E, by: q.N, d: distance(p, g27) };
  }, []);

  const v = useMemo(() => {
    if (!W || !H || mode === "vide") return null;
    if (mode === "region") return vue(REGION, W, H, "contain");
    if (mode === "ambigu") return vue(cadre({ x: (stationVQ.x + ambi.bx) / 2 + 20, y: (stationVQ.y + ambi.by) / 2 + 10 }, 230, W / H), W, H);
    return vue(cadre({ x: stationVQ.x + 150, y: stationVQ.y + 120 }, 1250, W / H), W, H);
  }, [W, H, mode, ambi]);

  const fond = useMemo(() => {
    if (!v) return null;
    if (mode === "region") return { eau: region.eau.slice(0, 1).map((p) => chemin(p.anneaux, v, true)).join(""), bati: "", rues: "" };
    return { eau: cheminPolygones(port.eau, v), bati: chemin(port.batiments, v, true), rues: chemin([...port.rues.principale, ...port.rues.collectrice, ...port.rues.locale], v) };
  }, [v, mode]);

  const lien = (id: EtapeId, nature: Nature, ancre: Ancre = "centre") => {
    const l = lier(id, { nature, ancre });
    return { ...l, onPointerEnter: () => { l.onPointerEnter(); regarder(id); } };
  };

  let legende: ReactNode;
  if (mode === "vide") legende = cles.size === 1 ? "0 entité dessinée" : "0 entité dessinée · 1 ligne de table";
  else if (mode === "ambigu") legende = `2 positions possibles · ${distanceLisible(ambi.d)} d’écart`;
  else legende = `${mode === "region" ? stations.length : 1} entité${mode === "region" ? "s" : ""} · Point · EPSG:4617`;

  return (
    <>
      <div className="an-carte an-carte--carree" data-mode={mode} ref={ref}>
        {mode === "vide" && (
          <div className="an-carte__vide">
            <span aria-hidden="true">∅</span>
            <p>
              {cles.size === 1
                ? "Un nombre n’a pas de position."
                : a("lieu")
                  ? "« Vieux-Québec » est un nom, pas une position : il faudrait le géocoder."
                  : a("scr")
                    ? "Un système de référence, mais aucune coordonnée à y lire."
                    : "Entité non spatiale : la table l’affiche, la carte non."}
            </p>
          </div>
        )}
        {v && fond && (
          <svg width={W} height={H} role="img" aria-label={mode === "ambigu" ? `Deux positions possibles pour les mêmes coordonnées, à ${distanceLisible(ambi.d)} l’une de l’autre` : mode === "region" ? "Les cinq stations le long du fleuve Saint-Laurent" : "La station Vieux-Québec, au bord du fleuve"}>
            <defs>
              <Hachure id={hid} />
            </defs>
            <path d={fond.eau} fill={`url(#${hid})`} className="an-eau" fillRule="evenodd" />
            {fond.rues && <path d={fond.rues} className="an-rues" />}
            {fond.bati && <path d={fond.bati} className="an-bati" />}

            {mode === "ambigu" && (
              <g>
                <path className="an-cote" d={`M${v.x(stationVQ.x)} ${v.y(stationVQ.y)}L${v.x(ambi.bx)} ${v.y(ambi.by)}`} />
                <text className="an-txt an-txt--halo" x={(v.x(stationVQ.x) + v.x(ambi.bx)) / 2} y={(v.y(stationVQ.y) + v.y(ambi.by)) / 2 - fs} textAnchor="middle">
                  {distanceLisible(ambi.d)}
                </text>
                <g {...lien("coordonnees", "G")} data-n="G">
                  <Carre x={v.x(stationVQ.x)} y={v.y(stationVQ.y)} c={13} className="an-pt an-pt--creux" />
                  <Carre x={v.x(ambi.bx)} y={v.y(ambi.by)} c={13} className="an-pt an-pt--creux" />
                </g>
                <text className="an-txt an-txt--halo" x={v.x(stationVQ.x) - 13} y={v.y(stationVQ.y) + fs * 0.35} textAnchor="end">
                  EPSG:4617 ?
                </text>
                <text className="an-txt an-txt--halo" x={v.x(ambi.bx) + 13} y={v.y(ambi.by) + fs * 0.35} textAnchor="start">
                  EPSG:4267 ?
                </text>
              </g>
            )}

            {(mode === "port" || mode === "region") && (
              <g>
                {mode === "region" && (
                  <g data-fil="contexte" data-fil-ancre="centre">
                    {voisines.map((s) => {
                      const gauche = v.x(s.x) > W * 0.7;
                      const haut = s.id === "lauzon";
                      return (
                        <g key={s.id} {...lier(`st-${s.id}`, { ancre: "centre", xy: [v.x(s.x), v.y(s.y)] })}>
                          <Carre x={v.x(s.x)} y={v.y(s.y)} c={actif === `st-${s.id}` ? 13 : 9} className="an-pt" />
                          <text className="an-txt an-txt--halo" x={v.x(s.x) + (gauche ? -10 : 10)} y={haut ? v.y(s.y) - fs * 0.6 : v.y(s.y) + fs * 1.25} textAnchor={gauche ? "end" : "start"}>
                            {s.niveau.toFixed(2).replace(".", ",")}
                          </text>
                        </g>
                      );
                    })}
                  </g>
                )}
                <g data-n="G" {...lien("coordonnees", "G")} data-fil-xy={`${v.x(stationVQ.x).toFixed(1)},${v.y(stationVQ.y).toFixed(1)}`}>
                  <Carre x={v.x(stationVQ.x)} y={v.y(stationVQ.y)} c={mode === "region" ? 11 : 13} className="an-pt an-pt--g" />
                </g>
                {mode === "region" ? (
                  <text className="an-txt an-txt--halo an-txt--fort" data-n="G" x={v.x(stationVQ.x) - 10} y={v.y(stationVQ.y) + fs * 1.25} textAnchor="end">
                    {MESURE.valeurTexte}
                  </text>
                ) : (
                  <Etiquette cles={cles} fs={fs} x={v.x(stationVQ.x) + 14} y={v.y(stationVQ.y) + fs * 0.35} lien={lien} />
                )}
              </g>
            )}

            <g className="an-carte__scr" {...lien("scr", "S", "ligne")}>
              <rect x={8} y={8} width={(mode === "ambigu" ? 8 : 16) * fs * 0.6 + 14} height={fs * 1.8} className="an-plaque" />
              <text className="an-txt" x={15} y={8 + fs * 1.25} data-n="S">
                SCR : {mode === "ambigu" ? "?" : "EPSG:4617"}
              </text>
            </g>
            <BarreEchelle v={v} x={12} y={H - 12} />
          </svg>
        )}
      </div>
      <p className="an-carte__leg">{legende}</p>
    </>
  );
}

/** L'étiquette du point : chaque morceau vient d'une clé de l'enregistrement. */
function Etiquette({ cles, x, y, fs, lien }: { cles: ReadonlySet<EtapeId>; x: number; y: number; fs: number; lien: (id: EtapeId, n: Nature, a?: Ancre) => Record<string, unknown> }) {
  const a = (id: EtapeId) => cles.has(id);
  const lignes: { id: EtapeId; n: Nature; t: string }[] = [];
  if (a("lieu")) lignes.push({ id: "lieu", n: "G", t: MESURE.station });
  lignes.push({ id: a("unite") ? "unite" : "valeur", n: "D", t: a("unite") ? `${MESURE.valeurTexte}${NB}m` : MESURE.valeurTexte });
  if (a("grandeur")) lignes.push({ id: "grandeur", n: "D", t: "niveau d’eau" });
  if (a("temps")) lignes.push({ id: "temps", n: "T", t: "07:30" });
  return (
    <g>
      {lignes.map((l, i) => (
        <text key={l.id} className="an-txt an-txt--halo" data-n={l.n} x={x} y={y + i * fs * 1.35} {...lien(l.id, l.n, "ligne")}>
          {l.t}
        </text>
      ))}
    </g>
  );
}
