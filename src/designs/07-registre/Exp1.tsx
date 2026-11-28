/**
 * I — LE POINT. Une valeur devient un point, primitive par primitive :
 * hors du plan → une longueur (taille) → une hauteur (orientation) → une place
 * sur l’axe du temps (position) → une zone (le toponyme) → deux points candidats
 * (deux repères) → un point → cinq points ordonnés (relation).
 */
import { useMemo, useRef, useState, type KeyboardEvent } from "react";
import { AMBIGUITE_GEO, ETAPES, MESURE, VALEUR, degres, distanceLisible, maree, nb } from "../../core/content";
import { REGION, cadre, chemin, cheminEau, port, region, stations, vue, type Vue } from "../../core/geo";
import { nad27VersNad83, versPlan } from "../../core/geodesy";
import { useTaille } from "../../core/hooks";
import { decouper, grain, longueur, pasRond, r1 } from "./util";

/** Ce que chaque étape ajoute à la grammaire. */
const GRAMMAIRE: { role: string; texte: string }[] = [
  { role: "Aucune implantation", texte: "Sans position, un nombre reste hors du plan." },
  { role: "Variable : la taille", texte: "Une longueur se dessine par une longueur : 4,38 unités le long d’un axe gradué." },
  { role: "Variable : l’orientation", texte: "Dressée sur une ligne de base — le zéro des cartes —, la longueur devient une hauteur." },
  { role: "Variable : la position", texte: "Sur l’axe du temps, la barre prend sa place parmi les vingt-quatre heures du jour." },
  { role: "Implantation : la zone", texte: "Un toponyme désigne une étendue au contour indéterminé, pas encore un point." },
  { role: "Implantation : le point", texte: `Deux axes se croisent en un point — mais dans quel repère ? Les deux candidats sont à ${distanceLisible(AMBIGUITE_GEO.ecart)} l’un de l’autre.` },
  { role: "Implantation : le point", texte: "Le repère nommé, il ne reste qu’un point : la mesure a une position." },
  { role: "Relation : l’ordre, le voisinage", texte: "Cinq points ordonnés le long du fleuve : leurs tailles se comparent, d’amont en aval." },
];

const DESCRIPTION: string[] = [
  "Un plan vide, avec son origine et ses deux axes. Le nombre 4,38 reste en dehors.",
  "Une barre horizontale de 4,38 unités posée sur un axe gradué de 0 à 6 mètres.",
  "La barre, dressée sur la ligne du zéro des cartes, atteint 4,38 mètres sur l’axe vertical.",
  "Vingt-quatre barres, une par heure ; celle de 7 h 30 atteint 4,38 mètres.",
  "Le rivage du Vieux-Port et une zone au contour indéterminé nommée Vieux-Québec, où se trouve la mesure.",
  "Deux paires d’axes portant la même latitude et la même longitude se croisent en deux points distants de 36 mètres.",
  "Un seul repère, NAD83 (SCRS) : un seul point, sur le quai, qui porte la mesure de 4,38 mètres.",
  "Le fleuve et cinq stations reliées d’amont en aval ; chaque station porte une barre proportionnelle à son niveau d’eau.",
];

/** Placement des étiquettes des cinq stations (côté de la barre). */
const COTE: Record<string, 1 | -1> = { neuville: 1, "saint-nicolas": 1, "vieux-quebec": -1, lauzon: 1, "saint-francois": -1 };
const NOM_COURT: Record<string, string> = { "saint-francois": "Saint-François" };

/** À l’échelle du port, on ne garde que le fleuve (la plus grande surface) : les bassins brouilleraient la figure. */
const aire = (r: number[]) => { let a = 0; for (let i = 0; i < r.length - 2; i += 2) a += r[i] * r[i + 3] - r[i + 2] * r[i + 1]; return Math.abs(a / 2); };
const FLEUVE_PORT = [port.eau.reduce((m, p) => (aire(p[0]) > aire(m[0]) ? p : m), port.eau[0])[0]]; // contour extérieur seul : ni quais ni bassins

interface Fond {
  v: Vue;
  eau: string;
}

export function Exp1({ fs }: { fs: number }) {
  const [etape, setEtape] = useState(0);
  const [refFig, { largeur: W, hauteur: H }] = useTaille<HTMLDivElement>();
  const refPas = useRef<HTMLOListElement | null>(null);
  const E = ETAPES[etape];
  const G = GRAMMAIRE[etape];
  const pret = W > 40 && H > 40;

  // ── le plan : origine en bas à gauche, y vers le haut
  const mG = fs * 3.6, mB = fs * 3.5, mH = fs * 0.9, mD = fs * 0.9;
  const x0 = mG, yH = mH, w = Math.max(10, W - mG - mD), h = Math.max(10, H - mH - mB), yB = yH + h;
  const u = Math.min((h * 0.86) / 6, (w * 0.62) / 6); // px par mètre : le même sur les deux axes, pour que la rotation conserve la longueur
  const padT = w * 0.045;
  const xh = (hh: number) => x0 + padT + (hh / 24) * (w - 2 * padT);
  const tb = Math.max(8, ((w - 2 * padT) / 24) * 0.36); // épaisseur des barres
  const L = VALEUR * u;
  const xBarre = etape >= 3 ? xh(7.5) : x0 + w * 0.3;
  const transfo = etape <= 1 ? "translate(0px, 0px) rotate(0deg)" : `translate(${r1(xBarre - x0 + tb / 2)}px, 0px) rotate(-90deg)`;
  const fsP = fs * 0.82;

  // ── les trois fonds géographiques (étape 4 ; étapes 5-6 ; étape 7)
  const fonds = useMemo(() => {
    if (!pret) return null;
    const ratio = w / h;
    const v4 = vue(cadre({ x: 332000, y: 5186520 }, Math.min(1800, 1400 * ratio), ratio), w, h);
    const A = AMBIGUITE_GEO.nad83, B = AMBIGUITE_GEO.nad27;
    const v5 = vue(cadre({ x: (A.x + B.x) / 2, y: (A.y + B.y) / 2 + 18 }, Math.min(430, 1000 * ratio), ratio), w, h);
    const v7 = vue(REGION, w, h, ratio > 1.2 && ratio < 1.95 ? "cover" : "contain");
    const f = (v: Vue): Fond => ({ v, eau: chemin(FLEUVE_PORT, v, true) });
    return { f4: f(v4), f5: f(v5), f7: { v: v7, eau: cheminEau(v7, region.eau.slice(0, 1)) } as Fond };
  }, [pret, w, h]);

  // ── étapes 5-6 : les deux repères (mêmes latitude et longitude, lues en NAD83 puis en NAD27)
  const reperes = useMemo(() => {
    if (!fonds) return null;
    const { v } = fonds.f5;
    const lon = MESURE.lon, lat = MESURE.lat, d = 0.02;
    const ecran = (lo: number, la: number, n27: boolean) => {
      const g = n27 ? nad27VersNad83({ lon: lo, lat: la }) : { lon: lo, lat: la };
      const p = versPlan(g);
      return v.pt(p.E, p.N);
    };
    const droite = (a: [number, number], b: [number, number]) => decouper(a[0], a[1], b[0], b[1], 0, 0, w, h);
    const un = (n27: boolean) => ({
      par: droite(ecran(lon - d, lat, n27), ecran(lon + d, lat, n27)),
      mer: droite(ecran(lon, lat - d, n27), ecran(lon, lat + d, n27)),
      pt: ecran(lon, lat, n27),
    });
    return { a: un(false), b: un(true) };
  }, [fonds, w, h]);

  const allerA = (n: number, focus = false) => {
    const k = Math.min(ETAPES.length - 1, Math.max(0, n));
    setEtape(k);
    if (focus) requestAnimationFrame(() => refPas.current?.querySelectorAll("button")[k]?.focus());
  };
  const surPas = (e: KeyboardEvent) => {
    if (e.key === "ArrowRight") { e.preventDefault(); allerA(etape + 1, true); }
    else if (e.key === "ArrowLeft") { e.preventDefault(); allerA(etape - 1, true); }
    else if (e.key === "Home") { e.preventDefault(); allerA(0, true); }
    else if (e.key === "End") { e.preventDefault(); allerA(ETAPES.length - 1, true); }
  };

  const abstrait = etape <= 3;
  const fondActif = etape === 4 ? fonds?.f4 : etape === 5 || etape === 6 ? fonds?.f5 : etape === 7 ? fonds?.f7 : null;
  const pasGrain = Math.max(5, fs * 0.42);

  // graduations au sol le long de l’axe du bas (étapes géographiques)
  const sol = useMemo(() => {
    if (!fondActif) return [] as { x: number; t: string }[];
    const etendue = w / fondActif.v.k;
    const pas = pasRond(etendue, 5);
    const out: { x: number; t: string }[] = [];
    for (let dd = 0; dd <= etendue + 1e-6; dd += pas) out.push({ x: x0 + dd * fondActif.v.k, t: dd === 0 ? "0" : longueur(dd) });
    return out;
  }, [fondActif, w, x0]);

  // la zone du toponyme (étape 4) : une étendue, pas un point — contour indéterminé par nature
  const zone = fonds && { cx: fonds.f4.v.x(331700), cy: fonds.f4.v.y(5186700), rx: 380 * fonds.f4.v.k, ry: 320 * fonds.f4.v.k };
  const us = (h * 0.15) / VALEUR; // px par mètre pour la barre-symbole des étapes géographiques

  return (
    <main className="gr-corps" data-etape={etape}>
      <div className="gr-planche">
        <div ref={refFig} className="gr-figure">
          {pret && (
            <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Figure I.${etape} — ${DESCRIPTION[etape]}`} style={{ fontSize: fsP }}>
              <defs>
                <clipPath id="gr1-plan">
                  <rect x={0} y={0} width={w} height={h} />
                </clipPath>
                {fonds &&
                  (["f4", "f5", "f7"] as const).map((k) => (
                    <clipPath id={`gr1-eau-${k}`} key={k}>
                      <path d={fonds[k].eau} clipRule="evenodd" />
                    </clipPath>
                  ))}
                <pattern id="gr1-points" width={fs * 0.62} height={fs * 0.62} patternUnits="userSpaceOnUse">
                  <circle cx={fs * 0.31} cy={fs * 0.31} r={Math.max(0.9, fs * 0.062)} className="gr-plein" />
                </pattern>
              </defs>

              {/* ── fonds géographiques, dans le plan */}
              <g transform={`translate(${x0} ${yH})`} clipPath="url(#gr1-plan)">
                {fonds &&
                  (["f4", "f5", "f7"] as const).map((k) => {
                    const on = fondActif === fonds[k];
                    return (
                      <g key={k} className="gr-fondu" opacity={on ? 1 : 0} aria-hidden="true">
                        <g clipPath={`url(#gr1-eau-${k})`}>
                          <path d={grain(0, 0, w, h, pasGrain)} className="gr-grain" />
                        </g>
                        <path d={fonds[k].eau} className={k === "f5" ? "gr-rive gr-rive--fine" : "gr-rive"} fillRule="evenodd" />
                      </g>
                    );
                  })}

                {/* étape 4 : la zone */}
                {zone && (
                  <g className="gr-fondu" opacity={etape === 4 ? 1 : 0}>
                    <ellipse cx={zone.cx} cy={zone.cy} rx={zone.rx} ry={zone.ry} fill="url(#gr1-points)" className="gr-zone" />
                    <text x={zone.cx} y={zone.cy - zone.ry * 0.5} textAnchor="middle" className="gr-capitales gr-masque gr-masque--large" fontSize={fs}>
                      Vieux-Québec
                    </text>
                    <rect x={zone.cx - tb / 2} y={zone.cy + zone.ry * 0.42 - us * VALEUR} width={tb} height={us * VALEUR} className="gr-accent" />
                    <text x={zone.cx + tb} y={zone.cy + zone.ry * 0.42 - us * VALEUR + fs * 0.8} className="gr-fort gr-masque gr-masque--large" fontSize={fs}>
                      {MESURE.valeurTexte} m
                    </text>
                    <text x={zone.cx + tb} y={zone.cy + zone.ry * 0.42 - fsP * 0.15} className="gr-masque gr-masque--large">
                      où, dans la zone ?
                    </text>
                    <text x={w - fs * 0.6} y={h - fs * 0.7} textAnchor="end" className="gr-capitales gr-masque gr-masque--large">
                      fleuve Saint-Laurent
                    </text>
                  </g>
                )}

                {/* étapes 5-6 : deux repères, puis un seul */}
                {reperes && fonds && (
                  <g className="gr-fondu" opacity={etape === 5 || etape === 6 ? 1 : 0}>
                    {/* repère NAD27 (encre d’accent, tireté) */}
                    <g className="gr-fondu" opacity={etape === 5 ? 1 : 0}>
                      {reperes.b.par && <line x1={reperes.b.par[0]} y1={reperes.b.par[1]} x2={reperes.b.par[2]} y2={reperes.b.par[3]} className="gr-axe gr-axe--accent" />}
                      {reperes.b.mer && <line x1={reperes.b.mer[0]} y1={reperes.b.mer[1]} x2={reperes.b.mer[2]} y2={reperes.b.mer[3]} className="gr-axe gr-axe--accent" />}
                      {reperes.b.par && (
                        <text x={w - fs * 0.6} y={reperes.b.par[3] - fs * 0.55} textAnchor="end" className="gr-encre-accent gr-masque">
                          {degres(MESURE.lat, "lat")}
                        </text>
                      )}
                      {reperes.b.mer && (
                        <text x={(reperes.b.mer[1] < reperes.b.mer[3] ? reperes.b.mer[0] : reperes.b.mer[2]) + fs * 0.6} y={fs * 1.25} className="gr-encre-accent gr-masque">
                          {degres(MESURE.lon, "lon")}
                        </text>
                      )}
                      <line x1={reperes.a.pt[0]} y1={reperes.a.pt[1] - fs * 1.5} x2={reperes.b.pt[0]} y2={reperes.b.pt[1] - fs * 1.5} className="gr-cote" />
                      <line x1={reperes.a.pt[0]} y1={reperes.a.pt[1] - fs * 1.85} x2={reperes.a.pt[0]} y2={reperes.a.pt[1] - fs * 0.7} className="gr-cote" />
                      <line x1={reperes.b.pt[0]} y1={reperes.b.pt[1] - fs * 1.85} x2={reperes.b.pt[0]} y2={reperes.b.pt[1] - fs * 0.7} className="gr-cote" />
                      <text x={(reperes.a.pt[0] + reperes.b.pt[0]) / 2} y={reperes.a.pt[1] - fs * 2.2} textAnchor="middle" className="gr-fort" fontSize={fs}>
                        {distanceLisible(AMBIGUITE_GEO.ecart)}
                      </text>
                      <circle cx={reperes.b.pt[0]} cy={reperes.b.pt[1]} r={fs * 0.42} className="gr-creux gr-creux--accent" />
                      <text x={reperes.b.pt[0] + fs * 0.9} y={reperes.b.pt[1] + fs * 1.5} className="gr-encre-accent gr-fort gr-masque">
                        lu en NAD27 ?
                      </text>
                    </g>
                    {/* repère NAD83 (noir) */}
                    {reperes.a.par && <line x1={reperes.a.par[0]} y1={reperes.a.par[1]} x2={reperes.a.par[2]} y2={reperes.a.par[3]} className="gr-axe" />}
                    {reperes.a.mer && <line x1={reperes.a.mer[0]} y1={reperes.a.mer[1]} x2={reperes.a.mer[2]} y2={reperes.a.mer[3]} className="gr-axe" />}
                    {reperes.a.par && (
                      <text x={fs * 0.6} y={reperes.a.par[1] + fs * 1.25} className="gr-masque">
                        {degres(MESURE.lat, "lat")}
                      </text>
                    )}
                    {reperes.a.mer && (
                      <text x={reperes.a.mer[2] > reperes.a.mer[0] ? reperes.a.mer[0] - fs * 0.55 : reperes.a.mer[2] - fs * 0.55} y={h - fs * 0.7} textAnchor="end" className="gr-masque">
                        {degres(MESURE.lon, "lon")}
                      </text>
                    )}
                    {etape === 6 && (
                      <>
                        <rect x={reperes.a.pt[0] - tb / 2} y={reperes.a.pt[1] - us * VALEUR} width={tb} height={us * VALEUR} className="gr-accent" />
                        <text x={reperes.a.pt[0] + tb} y={reperes.a.pt[1] - us * VALEUR + fsP * 0.8} className="gr-fort">
                          {MESURE.valeurTexte} m
                        </text>
                      </>
                    )}
                    <circle cx={reperes.a.pt[0]} cy={reperes.a.pt[1]} r={fs * 0.42} className={etape === 6 ? "gr-plein gr-detoure" : "gr-creux"} />
                    <text x={reperes.a.pt[0] - fs * 0.9} y={reperes.a.pt[1] + fs * 1.5 + (etape === 6 ? 0 : 0)} textAnchor="end" className="gr-fort gr-masque">
                      {etape === 6 ? "NAD83 (SCRS) · EPSG:4617" : "lu en NAD83 ?"}
                    </text>
                    <text x={w - fs * 0.6} y={h - fs * 0.7} textAnchor="end" className="gr-capitales gr-masque gr-masque--large">
                      fleuve Saint-Laurent
                    </text>
                  </g>
                )}

                {/* étape 7 : cinq points ordonnés le long du fleuve */}
                {fonds && (
                  <g className="gr-fondu" opacity={etape === 7 ? 1 : 0}>
                    <polyline points={stations.map((s) => fonds.f7.v.pt(s.x, s.y).map(r1).join(",")).join(" ")} className="gr-ordre" />
                    {stations.map((s, i) => {
                      const [sx, sy] = fonds.f7.v.pt(s.x, s.y);
                      const c = COTE[s.id] ?? 1;
                      const bx = sx + c * (tb / 2 + fs * 0.4);
                      const hb = us * s.niveau;
                      return (
                        <g key={s.id}>
                          <rect x={sx - tb / 2} y={sy - hb} width={tb} height={hb} className="gr-accent" />
                          <circle cx={sx} cy={sy} r={fs * 0.26} className="gr-plein gr-detoure" />
                          <text x={bx} y={sy - hb + fs * 0.85} textAnchor={c > 0 ? "start" : "end"} className="gr-fort gr-masque" fontSize={fs * 1.1}>
                            {nb(s.niveau, 2)}
                          </text>
                          <text x={bx} y={sy + fs * 0.35} textAnchor={c > 0 ? "start" : "end"} className="gr-masque">
                            {NOM_COURT[s.id] ?? s.nom}
                          </text>
                          {(i === 0 || i === stations.length - 1) && (
                            <text x={bx} y={sy + fs * 1.5} textAnchor={c > 0 ? "start" : "end"} className="gr-capitales gr-masque">
                              {i === 0 ? "amont" : "aval"}
                            </text>
                          )}
                        </g>
                      );
                    })}
                  </g>
                )}
              </g>

              {/* ── le plan abstrait (étapes 0 à 3) */}
              <g className="gr-fondu" opacity={abstrait ? 1 : 0} aria-hidden="true">
                {/* étape 0 : deux axes sans grandeur, une origine, aucun signe */}
                <g className="gr-fondu" opacity={etape === 0 ? 1 : 0}>
                  <text x={x0 + w / 2} y={yH + h / 2} textAnchor="middle" fontSize={fs}>
                    plan vide — aucun signe n’y a de place
                  </text>
                  <text x={x0 + fs * 0.6} y={yB - fs * 0.6} className="gr-capitales">
                    origine
                  </text>
                  <text x={x0 + w} y={yB - fs * 0.6} textAnchor="end" className="gr-capitales">
                    axe sans grandeur
                  </text>
                  <text x={x0 + fs * 0.6} y={yH + fs * 0.9} className="gr-capitales">
                    axe sans grandeur
                  </text>
                </g>
                {/* étape 1 : l’axe gradué des longueurs */}
                <g className="gr-fondu" opacity={etape === 1 ? 1 : 0}>
                  {Array.from({ length: 13 }, (_, i) => i / 2).map((m) => (
                    <g key={m}>
                      <line x1={x0 + m * u} y1={yB} x2={x0 + m * u} y2={yB + (Number.isInteger(m) ? fs * 0.55 : fs * 0.3)} className="gr-trait" />
                      {Number.isInteger(m) && m > 0 && (
                        <text x={x0 + m * u} y={yB + fs * 1.55} textAnchor="middle">
                          {m}
                        </text>
                      )}
                    </g>
                  ))}
                  <text x={x0 + 6 * u + fs * 0.9} y={yB + fs * 1.55}>
                    mètres
                  </text>
                  <line x1={x0 + L} y1={yB - tb} x2={x0 + L} y2={yB - tb - fs * 1.3} className="gr-trait" />
                  <text x={x0 + L} y={yB - tb - fs * 1.75} textAnchor="middle" className="gr-fort" fontSize={fs * 1.25}>
                    {MESURE.valeurTexte} m
                  </text>
                </g>
                {/* étapes 2-3 : l’axe vertical des hauteurs, la ligne de base */}
                <g className="gr-fondu" opacity={etape === 2 || etape === 3 ? 1 : 0}>
                  {Array.from({ length: 7 }, (_, i) => i).map((m) => (
                    <g key={m}>
                      <line x1={x0 - fs * 0.55} y1={yB - m * u} x2={x0} y2={yB - m * u} className="gr-trait" />
                      {m > 0 && (
                        <text x={x0 - fs * 0.9} y={yB - m * u + fsP * 0.35} textAnchor="end">
                          {m}
                        </text>
                      )}
                    </g>
                  ))}
                  <text x={x0 - fs * 0.9} y={yB - 6 * u - fs * 1.1} textAnchor="end">
                    m
                  </text>
                  <line x1={x0} y1={yB - L} x2={xBarre + tb / 2} y2={yB - L} className="gr-rappel" />
                  {etape === 2 ? (
                    <text x={xBarre + tb / 2 + fs * 0.55} y={yB - L + fsP * 0.35} className="gr-fort gr-masque" fontSize={fs * 1.15}>
                      niveau d’eau · {MESURE.valeurTexte} m
                    </text>
                  ) : (
                    <text x={x0 + fs * 0.5} y={yB - L - fs * 0.5} className="gr-fort" fontSize={fs * 1.15}>
                      niveau d’eau · {MESURE.valeurTexte} m
                    </text>
                  )}
                  <text x={x0 + w} y={etape === 2 ? yB - fs * 0.55 : yB + fs * 2.85} textAnchor="end" className="gr-capitales">
                    ligne de base : zéro des cartes
                  </text>
                </g>
                {/* étape 3 : vingt-quatre heures */}
                <g className="gr-fondu" opacity={etape === 3 ? 1 : 0}>
                  {Array.from({ length: 24 }, (_, hh) => hh).map((hh) => (
                    <rect key={hh} x={xh(hh) - tb / 2} y={yB - maree(hh) * u} width={tb} height={maree(hh) * u} className="gr-valeur" />
                  ))}
                  {Array.from({ length: 25 }, (_, hh) => hh).map((hh) => (
                    <g key={hh}>
                      <line x1={xh(hh)} y1={yB} x2={xh(hh)} y2={yB + (hh % 3 === 0 ? fs * 0.55 : fs * 0.3)} className="gr-trait" />
                      {hh % 3 === 0 && (
                        <text x={xh(hh)} y={yB + fs * 1.55} textAnchor="middle">
                          {hh} h
                        </text>
                      )}
                    </g>
                  ))}
                  <line x1={xh(7.5)} y1={yB} x2={xh(7.5)} y2={yB + fs * 1.95} className="gr-trait gr-trait--fort" />
                  <text x={xh(7.5) + fs * 0.4} y={yB + fs * 2.85} className="gr-fort" fontSize={fs * 1.08}>
                    {MESURE.heure}
                    <tspan className="gr-normal" dx={fs * 0.5}>
                      {MESURE.date}
                    </tspan>
                  </text>
                </g>
              </g>

              {/* la barre : la même, de l’étape 1 à l’étape 3 — elle se dresse, puis prend sa place */}
              <rect x={x0} y={yB - tb} width={L} height={tb} className="gr-accent gr-barre" opacity={etape >= 1 && etape <= 3 ? 1 : 0} style={{ transform: transfo, transformOrigin: `${x0}px ${yB}px` }} aria-hidden="true" />

              {/* ── les deux axes du plan, toujours là */}
              <path d={`M${x0} ${yH}V${yB}H${x0 + w}`} className="gr-trait gr-trait--axe" />
              <circle cx={x0} cy={yB} r={fs * 0.2} className="gr-plein" />
              {!abstrait && (
                <g aria-hidden="true">
                  {sol.map((g, i) => (
                    <g key={i}>
                      <line x1={g.x} y1={yB} x2={g.x} y2={yB + fs * 0.5} className="gr-trait" />
                      <text x={g.x} y={yB + fs * 1.5} textAnchor={i === 0 ? "start" : "middle"}>
                        {g.t}
                      </text>
                    </g>
                  ))}
                  <text x={x0 + w} y={yB + fs * 2.75} textAnchor="end" className="gr-capitales gr-gris">
                    distances au sol
                  </text>
                </g>
              )}
            </svg>
          )}
        </div>

        {/* le pas à pas : un axe gradué de huit positions, dans la marge basse de la figure */}
        <div className="gr-pas" role="group" aria-label="Étapes de la figure">
          <button type="button" className="gr-pas__sens" onClick={() => allerA(etape - 1)} disabled={etape === 0} aria-label="Étape précédente">
            ‹
          </button>
          <ol ref={refPas} onKeyDown={surPas}>
            {ETAPES.map((e, i) => (
              <li key={e.id}>
                <button type="button" aria-current={i === etape ? "step" : undefined} data-fait={i < etape || undefined} onClick={() => allerA(i)} tabIndex={i === etape ? 0 : -1}>
                  <i>{i}</i>
                  <span>{e.ajout}</span>
                </button>
              </li>
            ))}
          </ol>
          <button type="button" className="gr-pas__sens" onClick={() => allerA(etape + 1)} disabled={etape === ETAPES.length - 1} aria-label="Étape suivante">
            ›
          </button>
        </div>
      </div>

      <aside className="gr-marge" aria-live="polite">
        <p className="gr-ecrit">
          <b>{MESURE.valeurTexte}</b>
          {etape >= 1 && <span> m</span>}
          <small>{etape === 0 ? "le signe écrit, hors du plan" : "le signe écrit"}</small>
        </p>
        <p className="gr-fig">
          Fig. I.{etape} — {E.ajout}
        </p>
        <h2>{E.question}</h2>
        <p className="gr-concept">{E.concept}</p>
        <p className="gr-expl">{E.explication}</p>
        <p className="gr-gram">
          <b>{G.role}</b>
          {G.texte}
        </p>
        <p className="gr-lecture">
          <span>S’écrit</span>
          {E.lecture}
        </p>
      </aside>
    </main>
  );
}
