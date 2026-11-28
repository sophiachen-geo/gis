/**
 * II — systeme.prj
 * Une paire de coordonnées, un système déclaré, deux opérations qu'on confond :
 * « assigner » (les chiffres restent, l'endroit change) et « reprojeter »
 * (les chiffres changent, l'endroit reste). Le journal garde la trace.
 */
import { useEffect, useMemo, useState } from "react";
import { COORD, EXPERIENCES, NOTIONS_SCR, degres, distanceLisible, lectures, nb } from "../../core/content";
import { PORT, REGION, cadre, chemin, cheminPolygones, dansEauPort, graduations, port, region, vue, type Emprise, type Vue } from "../../core/geo";
import { SCR, distance, exprimer, lire, versPlan, type EN, type ScrId } from "../../core/geodesy";
import { useTaille } from "../../core/hooks";
import { BarreEchelle, BarreEtat, Carre, Chaine, Enonce, Hachure, Marque, PROJET, Partie, curseur, etagesEcran, useIdSvg, usePolice, type Etage } from "./commun";
import { useFil } from "./fil";

type Projete = "UTM19_NAD83" | "UTM19_NAD27" | "MTM7_NAD83";
const CIBLES: Projete[] = ["UTM19_NAD83", "UTM19_NAD27", "MTM7_NAD83"];
const COURT: Record<Projete, string> = { UTM19_NAD83: "NAD83/UTM19", UTM19_NAD27: "NAD27/UTM19", MTM7_NAD83: "NAD83/MTM7" };
const ORIGINE: Projete = "UTM19_NAD83";
/** La position de référence : la paire COORD lue dans le système du levé (c'est la station, au mètre près). */
const STATION = lire(COORD, ORIGINE);
const SP = { x: versPlan(STATION).E, y: versPlan(STATION).N };

interface Op {
  n: number;
  type: "initial" | "assigner" | "reprojeter";
  coord: EN;
  scr: Projete;
}
interface OpCalc extends Op {
  x: number;
  y: number;
  /** Position sur l'ellipsoïde du NAD83, telle que le système déclaré la donne. */
  lon: number;
  lat: number;
  ecart: number;
  horsPort: boolean;
}

// ───────────────────────────────────────────── WKT abrégé, à partir des paramètres réels
const WKT_DATUM = {
  NAD83: { geogcs: "NAD83(CSRS)", datum: "NAD83_Canadian_Spatial_Reference_System", spheroid: "GRS 1980" },
  NAD27: { geogcs: "NAD27", datum: "North_American_Datum_1927", spheroid: "Clarke 1866" },
};
interface LigneWkt {
  id: string;
  avant: string;
  valeur: string;
  apres: string;
}
function wkt(id: Projete): LigneWkt[] {
  const s = SCR[id as ScrId];
  const p = s.projection!;
  const d = WKT_DATUM[s.datum];
  const nom = id === "MTM7_NAD83" ? `${d.geogcs} / MTM zone 7` : `${d.geogcs} / UTM zone 19N`;
  return [
    { id: "nom", avant: 'PROJCS["', valeur: nom, apres: '",' },
    { id: "geogcs", avant: ' GEOGCS["', valeur: d.geogcs, apres: '",' },
    { id: "datum", avant: '  DATUM["', valeur: d.datum, apres: '",' },
    { id: "spheroid", avant: '   SPHEROID["', valeur: d.spheroid, apres: '",' },
    { id: "ellipse", avant: "    ", valeur: `${s.ellipsoide.a}, ${s.ellipsoide.invF}`, apres: "]]]," },
    { id: "projection", avant: ' PROJECTION["', valeur: "Transverse_Mercator", apres: '"],' },
    { id: "lon0", avant: ' PARAMETER["central_meridian", ', valeur: String(p.lon0), apres: "]," },
    { id: "k0", avant: ' PARAMETER["scale_factor", ', valeur: String(p.k0), apres: "]," },
    { id: "E0", avant: ' PARAMETER["false_easting", ', valeur: String(p.E0), apres: "]," },
    { id: "epsg", avant: ' AUTHORITY["EPSG", "', valeur: String(s.epsg), apres: '"]]' },
  ];
}
const WKT_ORIGINE = wkt(ORIGINE);

const calculer = (o: Op): OpCalc => {
  const pos = lire(o.coord, o.scr);
  const p = versPlan(pos);
  return { ...o, x: p.E, y: p.N, lon: pos.lon, lat: pos.lat, ecart: distance(STATION, pos), horsPort: p.E < PORT.xmin || p.E > PORT.xmax || p.N < PORT.ymin || p.N > PORT.ymax };
};

/** Les trois lectures canoniques de la paire COORD (contenu commun) : on leur emprunte la phrase « où ça tombe ». */
const CANON = Object.values(lectures(COORD));

const INITIAL: Op[] = [{ n: 0, type: "initial", coord: COORD, scr: ORIGINE }];
const MAX = 9;

const chiffres = (o: Op) => `[${o.coord.E.toFixed(o.type === "reprojeter" ? 2 : 0)}, ${o.coord.N.toFixed(o.type === "reprojeter" ? 2 : 0)}]`.replace(/\.00/g, "");

export function Exp2() {
  const { lier, epingler, actif } = useFil();
  const [ops, setOps] = useState<Op[]>(INITIAL);
  const [compteur, setCompteur] = useState(1);
  const [v, setV] = useState<Vue | null>(null);
  useEffect(() => {
    epingler("op-0");
    return () => curseur.poser(null);
  }, [epingler]);
  const calc = useMemo(() => ops.map(calculer), [ops]);
  const cur = calc[calc.length - 1];
  const prec = calc.length > 1 ? calc[calc.length - 2] : null;

  const ajouter = (type: "assigner" | "reprojeter", cible: Projete) => {
    const c = ops[ops.length - 1];
    const coord = type === "assigner" ? c.coord : exprimer(lire(c.coord, c.scr), cible);
    const op: Op = { n: compteur, type, coord, scr: cible };
    setOps((o) => {
      const suite = [...o, op];
      return suite.length > MAX ? [suite[0], ...suite.slice(suite.length - MAX + 1)] : suite;
    });
    setCompteur((k) => k + 1);
    epingler(`op-${op.n}`);
  };
  const reinitialiser = () => {
    setOps(INITIAL);
    setCompteur(1);
    epingler("op-0");
  };

  const lignes = wkt(cur.scr);
  const nDiff = lignes.filter((l, i) => l.valeur !== WKT_ORIGINE[i].valeur).length;
  const milieu = cur.horsPort ? null : dansEauPort(cur.x, cur.y) ? "dans le fleuve" : "sur la terre ferme";
  const zero = cur.ecart < 1;
  const canon = Math.abs(cur.coord.E - COORD.E) < 0.5 && Math.abs(cur.coord.N - COORD.N) < 0.5 ? CANON.find((l) => l.scr === cur.scr) : undefined;
  const s = SCR[cur.scr as ScrId];

  const verdict =
    cur.type === "initial"
      ? "état initial : les chiffres sont lus dans le système du levé"
      : cur.type === "assigner"
        ? `assigner : mêmes chiffres, autre système → le point s’est déplacé de ${distanceLisible(Math.hypot(cur.x - prec!.x, cur.y - prec!.y))}`
        : `reprojeter : autres chiffres, même endroit → écart à la station : ${distanceLisible(cur.ecart)}`;

  // ── la chaîne de rendu suit l'état désigné (une ligne du journal survolée), sinon l'état courant
  const iSuivi = actif?.startsWith("op-") ? calc.findIndex((o) => `op-${o.n}` === actif) : -1;
  const o = iSuivi >= 0 ? calc[iSuivi] : cur;
  const avant = (iSuivi >= 0 ? iSuivi : calc.length - 1) > 0 ? calc[(iSuivi >= 0 ? iSuivi : calc.length - 1) - 1] : null;
  const so = SCR[o.scr as ScrId];
  const eff = (change: boolean): Etage["effet"] => (avant ? (change ? "change" : "egal") : undefined);
  const chgChiffres = !!avant && (Math.abs(o.coord.E - avant.coord.E) > 0.005 || Math.abs(o.coord.N - avant.coord.N) > 0.005);
  const chgPos = !!avant && Math.hypot(o.x - avant.x, o.y - avant.y) > 0.5;
  const cle = `op-${o.n}`;
  const [eCanevas, ePixel] = etagesEcran(v, { E: o.x, N: o.y }, { cle, symbole: "symbole : un carré" });
  const etages: Etage[] = [
    {
      nom: "données",
      etat: "passe",
      lignes: [<b data-n="G">{chiffres(o)}</b>, "abscisse, ordonnée (m)"],
      note: "les chiffres stockés · reprojeter les recalcule",
      cle,
      nature: "G",
      vers: "gauche",
      effet: eff(chgChiffres),
      dit: `Chiffres stockés : ${chiffres(o)}.`,
    },
    {
      nom: "SCR de la couche",
      etat: "passe",
      lignes: [<b data-n="S">{COURT[o.scr]} · EPSG:{so.epsg}</b>, so.datum === "NAD27" ? `${so.ellipsoide.nom} + grille NTv2` : `ellipsoïde ${so.ellipsoide.nom}`, `→ ${degres(o.lat, "lat")} ; ${degres(o.lon, "lon")}`],
      note: "le système déclaré · assigner ne change que lui",
      cle: "scr-declare",
      nature: "S",
      vers: "gauche",
      effet: eff(!!avant && o.scr !== avant.scr),
      dit: `Système déclaré : ${so.nom}. Il place ces chiffres à ${degres(o.lat, "lat")}, ${degres(o.lon, "lon")}.`,
    },
    {
      nom: "projection",
      etat: "passe",
      lignes: [<>E <b data-n="G">{nb(o.x, 2)}</b>{" "}m</>, <>N <b data-n="G">{nb(o.y, 2)}</b>{" "}m</>],
      note: `la position dans EPSG:${PROJET.epsg} · reprojeter la conserve`,
      cle: "projet",
      nature: "S",
      vers: "bas",
      effet: eff(chgPos),
      dit: `Position dans le système du projet : E ${Math.round(o.x)}, N ${Math.round(o.y)}.`,
    },
    eCanevas,
    { ...ePixel, effet: eff(chgPos) },
  ];

  return (
    <>
      <Enonce titre={EXPERIENCES[2].titre} nom="position">
        ({nb(Math.round(cur.coord.E))} ; {nb(Math.round(cur.coord.N))}) lu en {s.nom} →{" "}
        {zero ? "sur la station." : `à ${distanceLisible(cur.ecart)} de la station${milieu ? `, ${milieu}` : ""}.`}
      </Enonce>

      <div className="an-cols an-cols--2">
        <Partie i={0} titre="liste des couches" sous="1 couche, et sa source">
          <ol className="an-couches" aria-label="Couches du projet">
            <li className="an-couche" data-sel="">
              <div className="an-couche__l1">
                <span className="an-couche__nom">position</span>
                <span className="an-couche__scr" data-n="S">
                  <Marque n="S" /> {COURT[cur.scr]}
                </span>
              </div>
              <div className="an-couche__l2">
                <span>points · 1 entité</span>
                <span>source : des chiffres + systeme.prj</span>
              </div>
            </li>
          </ol>
          <div className="an-code" aria-label="Coordonnées">
            <div className="an-ligne" tabIndex={0} {...lier(`op-${cur.n}`, { nature: "G" })}>
              <span />
              <span className="an-ligne__marque">
                <Marque n="G" />
              </span>
              <code>
                <span className="an-k">coordonnées</span>: <span className="an-v">{chiffres(cur)}</span> <span className="an-com">E, N en m</span>
              </code>
            </div>
          </div>

          <div className="an-code an-code--wkt" tabIndex={0} {...lier("scr-declare", { nature: "S" })} aria-label={`Définition du système déclaré : ${s.nom}`}>
            <div className="an-ligne an-ligne--titre">
              <span />
              <span className="an-ligne__marque">
                <Marque n="S" />
              </span>
              <code className="an-com">
                systeme.prj{nDiff > 0 ? ` · ${nDiff} ligne${nDiff > 1 ? "s" : ""} ≠ levé` : " · celui du levé"}
              </code>
            </div>
            {lignes.map((l, i) => {
              const diff = l.valeur !== WKT_ORIGINE[i].valeur;
              return (
                <div key={l.id} className="an-ligne" data-diff={diff ? "" : undefined} title={diff ? `à l’origine : ${WKT_ORIGINE[i].valeur}` : undefined}>
                  <span className="an-ligne__case" aria-hidden="true">
                    {diff ? "≠" : ""}
                  </span>
                  <span />
                  <code>
                    {l.avant}
                    <span className={diff ? "an-v an-diff" : undefined}>{l.valeur}</span>
                    {l.apres}
                    {diff && <span className="an-sr"> (à l’origine : {WKT_ORIGINE[i].valeur})</span>}
                  </code>
                </div>
              );
            })}
          </div>

          <div className="an-ops">
            <div className="an-ops__groupe" role="group" aria-label="Assigner un système de référence">
              <p>
                <b>assigner un SCR</b> <span>agit sur l’étage 4.2 · chiffres inchangés</span>
              </p>
              <div>
                {CIBLES.map((c) => (
                  <button key={c} className="an-btn" disabled={c === cur.scr} data-courant={c === cur.scr ? "" : undefined} onClick={() => ajouter("assigner", c)} aria-label={`Assigner ${SCR[c as ScrId].nom}`}>
                    {COURT[c]}
                  </button>
                ))}
              </div>
            </div>
            <div className="an-ops__groupe" role="group" aria-label="Reprojeter vers un autre système">
              <p>
                <b>reprojeter vers</b> <span>recalcule 4.1 pour conserver 4.3</span>
              </p>
              <div>
                {CIBLES.map((c) => (
                  <button key={c} className="an-btn" disabled={c === cur.scr} onClick={() => ajouter("reprojeter", c)} aria-label={`Reprojeter vers ${SCR[c as ScrId].nom}`}>
                    {COURT[c]}
                  </button>
                ))}
                <button className="an-btn an-btn--discret" onClick={reinitialiser} disabled={ops.length === 1}>
                  réinitialiser
                </button>
              </div>
            </div>
          </div>
        </Partie>

        <Partie i={1} titre="table d’attributs" sous={`position · journal de ${calc.length} état${calc.length > 1 ? "s" : ""}`}>
          <div className="an-defile">
            <table className="an-table an-table--journal">
              <thead>
                <tr>
                  <th scope="col">n°</th>
                  <th scope="col">opération</th>
                  <th scope="col">
                    <Marque n="G" /> E
                  </th>
                  <th scope="col">
                    <Marque n="G" /> N
                  </th>
                  <th scope="col">
                    <Marque n="S" /> SCR
                  </th>
                  <th scope="col">écart</th>
                </tr>
              </thead>
              <tbody>
                {calc.map((op, i) => {
                  const p = i > 0 ? calc[i - 1] : null;
                  const chf = !p || Math.abs(op.coord.E - p.coord.E) > 0.005 || Math.abs(op.coord.N - p.coord.N) > 0.005;
                  const sys = !p || op.scr !== p.scr;
                  const ec = !p || Math.abs(op.ecart - p.ecart) > 0.5;
                  return (
                    <tr key={op.n} tabIndex={0} aria-current={i === calc.length - 1 ? "true" : undefined} data-suivie={op.n === o.n ? "" : undefined} {...lier(`op-${op.n}`, { nature: "G" })}>
                      <td>{op.n}</td>
                      <td>{op.type}</td>
                      <td className="an-num" data-change={chf ? "" : undefined} data-n="G">
                        {nb(Math.round(op.coord.E))}
                      </td>
                      <td className="an-num" data-change={chf ? "" : undefined} data-n="G">
                        {nb(Math.round(op.coord.N))}
                      </td>
                      <td data-change={sys ? "" : undefined} data-n="S">
                        {COURT[op.scr]}
                      </td>
                      <td className="an-num" data-change={ec ? "" : undefined}>
                        {distanceLisible(op.ecart)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <p className="an-table__note">en gras : ce que l’opération a changé · écart : distance à la station</p>
          <div className="an-notes">
            <h3>{cur.type === "reprojeter" ? "Les chiffres changent, l’endroit reste." : cur.type === "assigner" ? "Les chiffres restent, l’endroit change." : "Assigner ou reprojeter ?"}</h3>
            {canon && <p className="an-notes__ou">{canon.ou}</p>}
            <p>{NOTIONS_SCR.sig}</p>
            <p className="an-notes__suite">{s.datum !== SCR[ORIGINE as ScrId].datum ? NOTIONS_SCR.referentiel : cur.scr === "MTM7_NAD83" ? NOTIONS_SCR.projection : NOTIONS_SCR.lecon}</p>
          </div>
        </Partie>

        <Partie i={2} titre="canevas" sous={cur.horsPort ? "vue régionale : le point a quitté le port" : "le port de Québec"}>
          <Rendu2 calc={calc} surVue={setV} />
        </Partie>
      </div>

      <Chaine entite={<><b>état n° {o.n}</b> · {o.type}</>} etages={etages} legende={avant ? "≠ changé par l’opération · = inchangé" : undefined} />

      <BarreEtat v={v} repli={{ E: cur.x, N: cur.y }} niveau={zero ? "ok" : "alerte"}>
        <b>{verdict}</b>
      </BarreEtat>
    </>
  );
}

// ───────────────────────────────────────────── rendu

function Rendu2({ calc, surVue }: { calc: OpCalc[]; surVue: (v: Vue | null) => void }) {
  const [ref, t] = useTaille<HTMLDivElement>();
  const { lier, actif } = useFil();
  const hid = useIdSvg("an-h2");
  const W = t.largeur, H = t.hauteur;
  const fs = usePolice(ref, W);
  const cur = calc[calc.length - 1];
  const loin = cur.horsPort;

  // Emprise : au port, on cadre la station et les points proches ; sinon, la station et le point lointain.
  const cle = calc.map((o) => `${Math.round(o.x)}:${Math.round(o.y)}`).join("|");
  const v = useMemo(() => {
    if (!W || !H) return null;
    const ratio = W / H;
    let e: Emprise;
    if (loin) {
      // La station à 20 % d'un bord, le point à 14 % de l'autre.
      const dx = Math.abs(cur.x - SP.x), dy = Math.abs(cur.y - SP.y);
      const larg = Math.max(dx / 0.66, dy * ratio * 1.4, 70000);
      const sens = cur.x >= SP.x ? 1 : -1;
      e = cadre({ x: SP.x + sens * (0.5 - 0.2) * larg, y: (cur.y + SP.y) / 2 + (larg / ratio) * 0.1 }, larg, ratio);
    } else {
      const pts = [{ x: SP.x, y: SP.y }, ...calc.filter((o) => !o.horsPort)];
      const xs = pts.map((p) => p.x), ys = pts.map((p) => p.y);
      const dx = Math.max(...xs) - Math.min(...xs), dy = Math.max(...ys) - Math.min(...ys);
      const larg = Math.max(620, dx * 2.4, dy * ratio * 1.9);
      e = cadre({ x: (Math.max(...xs) + Math.min(...xs)) / 2 + larg * 0.06, y: (Math.max(...ys) + Math.min(...ys)) / 2 }, larg, ratio);
    }
    return vue(e, W, H);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [W, H, loin, cle]);
  // Le canevas dit à la chaîne et à la barre d'état quelle vue il affiche.
  useEffect(() => {
    surVue(v);
  }, [v, surVue]);

  const fond = useMemo(() => {
    if (!v) return null;
    if (loin)
      return {
        eau: region.eau.map((p) => chemin(p.anneaux, v, true)).join(""),
        rues: chemin(region.routes.filter((r) => r.classe === "autoroute" && r.ref).flatMap((r) => r.lignes), v),
        bati: "",
      };
    return { eau: cheminPolygones(port.eau, v), bati: chemin(port.batiments, v, true), rues: chemin([...port.rues.principale, ...port.rues.collectrice, ...port.rues.locale], v) };
  }, [v, loin]);

  if (!v || !fond) return <div className="an-carte an-carte--haute" ref={ref} />;

  const sx = v.x(SP.x), sy = v.y(SP.y);
  const visibles = calc.filter((o) => loin || !o.horsPort);
  // Regroupe les états qui tombent au même endroit (au mètre) : une seule étiquette « n° 1 · 2 ».
  const lieux = new Map<string, OpCalc[]>();
  for (const o of visibles) {
    const k = `${Math.round(o.x)}:${Math.round(o.y)}`;
    lieux.set(k, [...(lieux.get(k) ?? []), o]);
  }
  const piste = visibles.map((o, i) => `${i ? "L" : "M"}${v.x(o.x).toFixed(1)} ${v.y(o.y).toFixed(1)}`).join("");
  const cx = v.x(cur.x), cy = v.y(cur.y);
  const cote = cur.ecart >= 1;

  return (
    <>
      <div
        className="an-carte an-carte--haute"
        ref={ref}
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          curseur.poser(v.inv(e.clientX - r.left, e.clientY - r.top));
        }}
        onPointerLeave={() => curseur.poser(null)}
      >
        <svg width={W} height={H} role="img" aria-label={`Carte : la station et l’état n° ${cur.n}, à ${distanceLisible(cur.ecart)} de la station`}>
          <defs>
            <Hachure id={hid} />
          </defs>
          <path d={fond.eau} fill={`url(#${hid})`} className="an-eau" fillRule="evenodd" />
          {fond.rues && <path d={fond.rues} className="an-rues" />}
          {fond.bati && <path d={fond.bati} className="an-bati" />}
          <Quadrillage v={v} fs={fs} />
          {loin && (
            <g>
              <rect x={v.x(REGION.xmin)} y={v.y(REGION.ymax)} width={(REGION.xmax - REGION.xmin) * v.k} height={(REGION.ymax - REGION.ymin) * v.k} className="an-limite" />
              <text className="an-txt an-txt--gris an-txt--halo" x={v.x(REGION.xmax) + 10} y={v.y(REGION.ymin) - fs * 0.6}>
                hors du fond de carte →
              </text>
            </g>
          )}

          {!loin && dansEauPort(v.inv(W * 0.8, H * 0.2).E, v.inv(W * 0.8, H * 0.2).N) && (
            <text className="an-txt an-txt--halo an-txt--gris an-txt--eau" x={W * 0.8} y={H * 0.2} textAnchor="middle">
              fleuve Saint-Laurent
            </text>
          )}
          {visibles.length > 1 && <path d={piste} className="an-piste" />}
          {cote && (
            <g>
              <path className="an-cote" d={`M${sx} ${sy}L${cx} ${cy}`} />
              {loin && <path className="an-fleche" transform={`translate(${cx} ${cy}) rotate(${(Math.atan2(cy - sy, cx - sx) * 180) / Math.PI})`} d="M-22 -6L-10 0L-22 6" />}
              <text className="an-txt an-txt--halo an-txt--fort" x={(sx + cx) / 2 + (loin ? 0 : fs * 0.8)} y={(sy + cy) / 2 + (loin ? -fs * 0.7 : fs * 0.35)} textAnchor={loin ? "middle" : "start"}>
                {distanceLisible(cur.ecart)}
              </text>
            </g>
          )}

          {/* la station : la vérité du terrain */}
          <g className="an-station">
            <path d={`M${sx - 11} ${sy}H${sx + 11}M${sx} ${sy - 11}V${sy + 11}`} />
            <Carre x={sx} y={sy} c={13} />
            <text className="an-txt an-txt--halo" x={sx < 110 ? sx + 12 : sx - 12} y={sy + fs * 1.7} textAnchor={sx < 110 ? "start" : "end"}>
              station
            </text>
          </g>

          {[...lieux.values()].map((gr) => {
            const o = gr[gr.length - 1];
            const x = v.x(o.x), y = v.y(o.y);
            const courant = gr.some((g) => g.n === cur.n);
            const surStation = o.ecart < 1;
            return (
              <g key={gr.map((g) => g.n).join("-")}>
                {gr.map((g) => (
                  <g key={g.n} {...lier(`op-${g.n}`, { ancre: "centre", nature: "G", xy: [x, y] })}>
                    <Carre x={x} y={y} c={actif === `op-${g.n}` ? 15 : courant ? 11 : 9} className={"an-pt " + (courant ? "an-pt--g" : "an-pt--creux")} />
                  </g>
                ))}
                <text className="an-txt an-txt--halo" data-n={courant ? "G" : undefined} x={x + 11} y={y - fs * 0.55 + (surStation ? -fs * 0.3 : 0)}>
                  n° {gr.map((g) => g.n).join(" · ")}
                </text>
              </g>
            );
          })}
          <BarreEchelle v={v} x={12} y={H - 12} />
        </svg>
      </div>
      <p className="an-carte__leg">
        <span className="an-leg-pt an-leg-pt--station" aria-hidden="true" /> station <span className="an-leg-pt an-leg-pt--g" aria-hidden="true" /> état courant <span className="an-leg-pt" aria-hidden="true" /> états précédents · quadrillage EPSG:2960 (m)
      </p>
    </>
  );
}

const PAS = [50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000, 50000];
/** Quadrillage du plan d'affichage (UTM 19N NAD83), gradué en mètres. */
function Quadrillage({ v, fs }: { v: Vue; fs: number }) {
  const bas = v.inv(0, v.hauteur), haut = v.inv(v.largeur, 0);
  const pas = PAS.find((p) => (haut.E - bas.E) / p <= 5.5) ?? 50000;
  const xs = graduations(bas.E, haut.E, pas), ys = graduations(bas.N, haut.N, pas);
  return (
    <g className="an-grille" aria-hidden="true">
      {xs.map((x) => (
        <g key={"x" + x}>
          <path d={`M${v.x(x).toFixed(1)} 0V${v.hauteur}`} />
          {v.x(x) > fs * 5.5 && v.x(x) < v.largeur - fs * 4.5 && (
            <text x={v.x(x) + 4} y={fs * 1.15}>
              {nb(x)}
            </text>
          )}
        </g>
      ))}
      {ys.map((y) => (
        <g key={"y" + y}>
          <path d={`M0 ${v.y(y).toFixed(1)}H${v.largeur}`} />
          {v.y(y) > fs * 2.6 && v.y(y) < v.hauteur - fs * 3 && (
            <text x={4} y={v.y(y) - 4}>
              {nb(y)}
            </text>
          )}
        </g>
      ))}
    </g>
  );
}
