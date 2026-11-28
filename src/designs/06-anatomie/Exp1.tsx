/**
 * I — mesure.geojson
 * La couche se construit clé par clé (dans n'importe quel ordre). La table, le canevas et la
 * chaîne de rendu montrent à chaque instant ce qu'un SIG peut en faire — et, quand rien ne se
 * dessine, à quel étage de la chaîne la donnée s'arrête.
 */
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { AMBIGUITE_GEO, ETAPES, EXPERIENCES, MESURE, capacites, degres, distanceLisible, dms, nb, type Etape, type EtapeId } from "../../core/content";
import { REGION, cadre, chemin, cheminPolygones, port, region, stations, stationVQ, vue, type Station, type Vue } from "../../core/geo";
import { GRS80, lireGeo, versPlan } from "../../core/geodesy";
import { useTaille } from "../../core/hooks";
import { BarreEchelle, BarreEtat, Carre, Chaine, Enonce, Hachure, Marque, PROJET, Partie, curseur, etagesEcran, useIdSvg, usePolice, type Etage } from "./commun";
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
  const { lier, epingler, actif } = useFil();
  const [cles, setCles] = useState<ReadonlySet<EtapeId>>(() => new Set<EtapeId>(["valeur"]));
  const [vu, setVu] = useState<EtapeId>("valeur");
  const [v, setV] = useState<Vue | null>(null);
  useEffect(() => {
    epingler("valeur");
    return () => curseur.poser(null);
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
  const kv = (k: string, val: string, id: EtapeId) => (
    <>
      {"  "}
      <span className="an-k">"{k}"</span>: <span className="an-v">{val}</span>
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
  const geo = a("coordonnees"), scr = a("scr");
  const manque = [!a("unite") && "unité", !a("grandeur") && "grandeur", !a("temps") && "date"].filter(Boolean).join(", ");
  const verdict = cap.complete
    ? "entité valide : une donnée à référence spatiale"
    : cap.cartographiable
      ? `entité dessinée, description incomplète (manque : ${manque})`
      : cap.ambigue
        ? "géométrie sans SCR : la chaîne s’arrête à l’étage 4.2"
        : cles.size === 1
          ? "nombre isolé : ni table utile, ni géométrie"
          : "entité sans géométrie : la table l’affiche, le canevas non";

  // ── la chaîne de rendu suit l'entité désignée : la station, ou une voisine survolée
  const suivie: Station = (a("contexte") && actif?.startsWith("st-") && stations.find((s) => `st-${s.id}` === actif)) || stationVQ;
  const cleEntite = suivie.id === stationVQ.id ? "coordonnees" : `st-${suivie.id}`;
  const p83 = useMemo(() => versPlan({ lon: suivie.lon, lat: suivie.lat }), [suivie]);
  const p27 = useMemo(() => versPlan(lireGeo({ lon: suivie.lon, lat: suivie.lat }, "NAD27")), [suivie]);
  const ecart27 = suivie.id === stationVQ.id ? AMBIGUITE_GEO.ecart : Math.hypot(p27.E - p83.E, p27.N - p83.N);
  const stocke = `[${suivie.lon.toFixed(5)}, ${suivie.lat.toFixed(5)}]`;
  const nEtq = [a("lieu"), true, a("grandeur"), a("temps")].filter(Boolean).length;

  const etages: Etage[] = [
    geo
      ? { nom: "données", etat: "passe", lignes: [<b data-n="G">{stocke}</b>, "longitude, latitude (°)"], note: "← clé « geometry » de la source", cle: cleEntite, nature: "G", vers: "gauche", dit: `Coordonnées stockées : ${stocke}.` }
      : { nom: "données", etat: "bloque", lignes: ["aucune coordonnée"], note: "clé « geometry » absente : rien à placer", cle: "coordonnees", nature: "G", vers: "gauche", dit: "Aucune coordonnée stockée : rien à placer." },
    !geo
      ? { nom: "SCR de la couche", etat: "attente", lignes: [scr ? <b data-n="S">EPSG:4617 déclaré</b> : "—"], note: scr ? "mais aucune coordonnée à y lire" : "← clé « crs » de la source", cle: "scr", nature: "S", vers: "gauche", dit: scr ? "Un système est déclaré, sans coordonnée à y lire." : "Aucun système déclaré." }
      : !scr
        ? { nom: "SCR de la couche", etat: "bloque", lignes: [<b data-n="S">SCR ?</b>, "NAD83 · GRS 80 ?", "NAD27 · Clarke 1866 ?"], note: "clé « crs » absente : deux lectures possibles", cle: "scr", nature: "S", vers: "gauche", dit: "Aucun système déclaré : les mêmes degrés peuvent se lire en NAD83 ou en NAD27." }
        : { nom: "SCR de la couche", etat: "passe", lignes: [<b data-n="S">EPSG:4617 · NAD83 (SCRS)</b>, `ellipsoïde ${GRS80.nom}`, `a = ${nb(GRS80.a)} m`], note: "← clé « crs » : des degrés sur cet ellipsoïde", cle: "scr", nature: "S", vers: "gauche", dit: "Les degrés se lisent sur l’ellipsoïde GRS 80 du NAD83." },
    cap.cartographiable
      ? { nom: "projection", etat: "passe", lignes: [<>E <b data-n="G">{nb(p83.E, 2)}</b>{" "}m</>, <>N <b data-n="G">{nb(p83.N, 2)}</b>{" "}m</>], note: `vers le SCR du projet, EPSG:${PROJET.epsg} (UTM 19N)`, cle: "projet", nature: "S", vers: "bas", dit: `Projetée dans le système du projet : E ${Math.round(p83.E)}, N ${Math.round(p83.N)}.` }
      : cap.ambigue
        ? { nom: "projection", etat: "attente", lignes: [`NAD83 → ${nb(Math.round(p83.E))} ; ${nb(Math.round(p83.N))}`, `NAD27 → ${nb(Math.round(p27.E))} ; ${nb(Math.round(p27.N))}`], note: `${distanceLisible(ecart27)} d’écart : laquelle dessiner ?`, cle: "projet", nature: "S", vers: "bas", dit: `Deux résultats possibles, à ${distanceLisible(ecart27)} l’un de l’autre.` }
        : { nom: "projection", etat: "attente", lignes: ["—"], note: `vers le SCR du projet, EPSG:${PROJET.epsg}`, cle: "projet", nature: "S", vers: "bas", dit: "Rien à projeter." },
    ...etagesEcran(v, geo ? p83 : null, { bloque: !cap.cartographiable, alt: cap.ambigue ? p27 : null, cle: cleEntite, symbole: `symbole : un carré · étiquette : ${nEtq} attribut${nEtq > 1 ? "s" : ""}` }),
  ];

  return (
    <>
      <Enonce titre={EXPERIENCES[1].titre} nom="mesure" corps={cles.size === 1 ? "geant" : lecture(cles).length < 40 ? "grand" : undefined}>
        {lecture(cles)}
      </Enonce>

      <div className="an-cols an-cols--1">
        <Partie i={0} titre="liste des couches" sous="1 couche, et sa source">
          <ol className="an-couches" aria-label="Couches du projet">
            <li className="an-couche" data-sel="">
              <div className="an-couche__l1">
                <span className="an-couche__nom">mesure</span>
                <span className="an-couche__scr" data-n="S" {...lier("scr", { nature: "S" })}>
                  <Marque n="S" /> {scr ? "EPSG:4617" : "SCR ?"}
                </span>
              </div>
              <div className="an-couche__l2">
                <span>
                  {geo ? "points" : "table seule, sans géométrie"} · {nEnr} entité{nEnr > 1 ? "s" : ""}
                </span>
                <span>source : mesure.geojson</span>
              </div>
            </li>
          </ol>
          <div className="an-code" role="group" aria-label="Source de la couche : cochez les clés à inclure">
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
            {ligne("coordonnees", <>{"  "}<span className="an-k">"geometry"</span>: {"{ "}<span className="an-k">"type"</span>: <span className="an-v">"Point"</span>,</>, true, "g0")}
            {ligne("coordonnees", <>{"    "}<span className="an-k">"coordinates"</span>: <span className="an-v">[{MESURE.lon.toFixed(5)}, {MESURE.lat.toFixed(5)}]</span>{" }"}{virg("coordonnees")}</>, false, "g1")}
            {ligne("scr", kv("crs", '"EPSG:4617"', "scr"), true, "scr")}
            <div className="an-ligne an-ligne--nue">
              <span />
              <span />
              <code>{a("contexte") ? "}," : "}"}</code>
            </div>
            {ligne("contexte", <>+ 4 entités voisines{!cap.cartographiable && <i> — exige geometry et crs</i>}</>, true, "ctx")}
            {a("contexte") &&
              voisines.map((s) => (
                <div key={s.id} className="an-ligne an-ligne--voisine" tabIndex={0} {...lier(`st-${s.id}`, { nature: "G" })}>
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
        </Partie>

        <Partie i={1} titre="table d’attributs" sous={`mesure · ${nEnr} ligne${nEnr > 1 ? "s" : ""} · ${champs.length} champ${champs.length > 1 ? "s" : ""}`}>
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
                <tr data-suivie={suivie.id === stationVQ.id ? "" : undefined}>
                  {champs.map((c) => (
                    <td key={c.id} tabIndex={0} data-n={NAT[c.id]} {...lien(c.id, "colonne")}>
                      {cellule(c.id, stationVQ)}
                    </td>
                  ))}
                </tr>
              </tbody>
              {a("contexte") && (
                <tbody data-fil="contexte">
                  {voisines.map((s) => (
                    <tr key={s.id} tabIndex={0} data-suivie={suivie.id === s.id ? "" : undefined} {...lier(`st-${s.id}`, { nature: "G" })}>
                      {champs.map((c) => (
                        <td key={c.id} data-n={NAT[c.id]}>
                          {cellule(c.id, s)}
                        </td>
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
        </Partie>

        <Partie i={2} titre="canevas" sous="ce que le SIG peut dessiner">
          <Rendu1 cles={cles} regarder={regarder} surVue={setV} />
        </Partie>
      </div>

      <Chaine entite={<><b>{court(suivie.nom)}</b>{!geo && " (sans géométrie)"}</>} etages={etages} />

      <BarreEtat v={v} repli={cap.cartographiable ? p83 : null} niveau={cap.complete ? "ok" : cap.ambigue ? "alerte" : "info"}>
        <b>{verdict}</b>
      </BarreEtat>
    </>
  );
}

// ───────────────────────────────────────────── rendu

function Rendu1({ cles, regarder, surVue }: { cles: ReadonlySet<EtapeId>; regarder: (id: EtapeId) => void; surVue: (v: Vue | null) => void }) {
  const [ref, t] = useTaille<HTMLDivElement>();
  const { lier, actif } = useFil();
  const hid = useIdSvg("an-h1");
  const a = (id: EtapeId) => cles.has(id);
  const mode: "vide" | "ambigu" | "port" | "region" = !a("coordonnees") ? "vide" : !a("scr") ? "ambigu" : a("contexte") ? "region" : "port";
  const W = t.largeur, H = t.hauteur;
  const fs = usePolice(ref, W);

  // Les deux lectures possibles d'une latitude/longitude sans système : NAD83 ou NAD27 (contenu commun).
  const ambi = { bx: AMBIGUITE_GEO.nad27.x, by: AMBIGUITE_GEO.nad27.y, d: AMBIGUITE_GEO.ecart };

  const v = useMemo(() => {
    if (!W || !H || mode === "vide") return null;
    if (mode === "region") return vue(REGION, W, H, "contain");
    if (mode === "ambigu") return vue(cadre({ x: (stationVQ.x + ambi.bx) / 2 + 20, y: (stationVQ.y + ambi.by) / 2 + 10 }, 230, W / H), W, H);
    return vue(cadre({ x: stationVQ.x + 150, y: stationVQ.y + 120 }, 1250, W / H), W, H);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [W, H, mode]);
  // Le canevas dit à la chaîne et à la barre d'état quelle vue il affiche.
  useEffect(() => {
    surVue(v);
  }, [v, surVue]);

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
      <div
        className="an-carte an-carte--haute"
        data-mode={mode}
        ref={ref}
        onPointerMove={(e) => {
          if (!v) return;
          const r = e.currentTarget.getBoundingClientRect();
          curseur.poser(v.inv(e.clientX - r.left, e.clientY - r.top));
        }}
        onPointerLeave={() => curseur.poser(null)}
      >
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
              <rect x={8} y={8} width={(mode === "ambigu" ? 14 : 18) * fs * 0.6 + 14} height={fs * 1.8} className="an-plaque" />
              <text className="an-txt" x={15} y={8 + fs * 1.25} data-n="S">
                couche : {mode === "ambigu" ? "SCR ?" : "EPSG:4617"}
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
