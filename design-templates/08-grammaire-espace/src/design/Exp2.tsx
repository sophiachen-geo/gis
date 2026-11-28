/**
 * II — LA LIGNE. Deux repères, deux quadrillages ; la même paire (E, N) y désigne
 * deux points. Le sujet de la figure est le VECTEUR qui les sépare : sa longueur,
 * son gisement, ses deux composantes. D’un quadrillage à l’autre : une translation
 * (NAD27), ou une translation et une rotation (MTM 7). L’échelle du plan décide
 * si le vecteur se voit.
 */
import { useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { COORD, NOTIONS_SCR, lectures, distanceLisible, nb, type LectureId } from "../contenu/content";
import { PORT, REGION, cadre, chemin, cheminEau, port, vue, type Emprise, type Vue } from "../moteur/geo";
import { SCR, depuisPlan, exprimer, lire, versPlan, type EN, type ScrId } from "../moteur/geodesy";
import { pasClavier, useTaille } from "../moteur/hooks";
import { ETENDUE_II, LIBELLES_II, REPERES_B_II, REPERE_A_II, descriptionII } from "../contenu/textes";
import { borne, decouper, dedans, grain, longueur, pasRond, r1 } from "./util";

const L_MIN = ETENDUE_II.largeurMin, L_MAX = ETENDUE_II.largeurMax;
const largeurDe = (z: number) => L_MIN * Math.pow(L_MAX / L_MIN, z / 1000);
const zoomDe = (l: number) => Math.round((1000 * Math.log(l / L_MIN)) / Math.log(L_MAX / L_MIN));
const Z0 = zoomDe(ETENDUE_II.largeurInitiale);
/** Le plan reste centré entre la station et sa lecture en NAD27. */
const CENTRE = { x: COORD.E + ETENDUE_II.decalageCentre.E, y: COORD.N + ETENDUE_II.decalageCentre.N };

const aire = (r: number[]) => { let a = 0; for (let i = 0; i < r.length - 2; i += 2) a += r[i] * r[i + 3] - r[i + 2] * r[i + 1]; return Math.abs(a / 2); };
const FLEUVE_PORT = [port.eau.reduce((m, p) => (aire(p[0]) > aire(m[0]) ? p : m), port.eau[0])[0]]; // contour extérieur seul : ni quais ni bassins

interface Ligne {
  seg: [number, number, number, number];
  val: number;
  axe: "E" | "N";
}

/** Lignes d’un quadrillage (système `scr`) visibles dans la vue, au pas donné. */
function quadrillage(scr: ScrId, e: Emprise, pas: number, v: Vue, w: number, h: number): Ligne[] {
  const coins = [[e.xmin, e.ymin], [e.xmax, e.ymin], [e.xmin, e.ymax], [e.xmax, e.ymax]].map(([x, y]) => exprimer(depuisPlan({ E: x, N: y }), scr));
  const eMin = Math.min(...coins.map((c) => c.E)), eMax = Math.max(...coins.map((c) => c.E));
  const nMin = Math.min(...coins.map((c) => c.N)), nMax = Math.max(...coins.map((c) => c.N));
  const ecran = (c: EN) => { const p = versPlan(lire(c, scr)); return v.pt(p.E, p.N); };
  const out: Ligne[] = [];
  for (let c = Math.ceil(eMin / pas) * pas; c <= eMax; c += pas) {
    const a = ecran({ E: c, N: nMin - pas }), b = ecran({ E: c, N: nMax + pas });
    const seg = decouper(a[0], a[1], b[0], b[1], 0, 0, w, h);
    if (seg) out.push({ seg, val: c, axe: "E" });
  }
  for (let c = Math.ceil(nMin / pas) * pas; c <= nMax; c += pas) {
    const a = ecran({ E: eMin - pas, N: c }), b = ecran({ E: eMax + pas, N: c });
    const seg = decouper(a[0], a[1], b[0], b[1], 0, 0, w, h);
    if (seg) out.push({ seg, val: c, axe: "N" });
  }
  return out;
}

/** Translation, rotation et facteur d’échelle qui font passer, localement, du quadrillage `scr` au plan (UTM 19N NAD83). */
function similitude(scr: ScrId, coord: EN) {
  const p = (c: EN) => versPlan(lire(c, scr));
  const a = p(coord), n = p({ E: coord.E, N: coord.N + 1000 });
  return {
    rotation: (Math.atan2(n.E - a.E, n.N - a.N) * 180) / Math.PI, // sens horaire, en degrés
    echelle: Math.hypot(n.E - a.E, n.N - a.N) / 1000,
  };
}

const signe = (m: number) => (m >= 0 ? "+" : "−") + (Math.abs(m) < 10000 ? `${nb(Math.abs(Math.round(m)))} m` : `${nb(Math.abs(m) / 1000, 1)} km`);

export function Exp2({ fs }: { fs: number }) {
  const [coord, setCoord] = useState<EN>(COORD);
  const [second, setSecond] = useState<Extract<LectureId, "B" | "C">>("B");
  const [zoom, setZoom] = useState(Z0);
  const [refFig, { largeur: W, hauteur: H }] = useTaille<HTMLDivElement>();
  const refSvg = useRef<SVGSVGElement | null>(null);
  const glisse = useRef(false);
  const pret = W > 40 && H > 40;
  const fsP = fs * 0.82;

  // ── le plan et ses marges : graduations noires en haut et à gauche, d’accent en bas et à droite
  const mG = fs * 4.9, mD = fs * 4.9, mH = fs * 1.8, mB = fs * 1.9;
  const w = Math.max(10, W - mG - mD), h = Math.max(10, H - mH - mB);
  const largeurM = largeurDe(zoom);
  const v = useMemo(() => vue(cadre(CENTRE, largeurM, w / h), w, h), [largeurM, w, h]);
  const e = v.emprise;
  const pas = pasRond(largeurM, 6);
  const scr2: ScrId = REPERES_B_II[second].scr;

  const L = useMemo(() => lectures(coord), [coord]);
  const A = L.A, S = L[second];
  const sim = useMemo(() => similitude(scr2, coord), [scr2, coord]);
  const gisement = ((Math.atan2(S.dE, S.dN) * 180) / Math.PI + 360) % 360;

  // ── fond : le rivage (ligne) et l’eau (grain)
  const detail = largeurM <= ETENDUE_II.largeurDetail && dedans(PORT, e.xmin, e.ymin) && dedans(PORT, e.xmax, e.ymax);
  const eau = useMemo(() => (pret ? (detail ? chemin(FLEUVE_PORT, v, true) : cheminEau(v)) : ""), [pret, detail, v]);
  const limite = !detail && (e.xmin < REGION.xmin || e.xmax > REGION.xmax) ? [v.x(REGION.xmin), v.y(REGION.ymax), (REGION.xmax - REGION.xmin) * v.k, (REGION.ymax - REGION.ymin) * v.k] : null;

  // ── les deux quadrillages
  const noir = useMemo(() => {
    const out: Ligne[] = [];
    for (let c = Math.ceil(e.xmin / pas) * pas; c <= e.xmax; c += pas) out.push({ seg: [v.x(c), 0, v.x(c), h], val: c, axe: "E" });
    for (let c = Math.ceil(e.ymin / pas) * pas; c <= e.ymax; c += pas) out.push({ seg: [0, v.y(c), w, v.y(c)], val: c, axe: "N" });
    return out;
  }, [e, pas, v, w, h]);
  const accent = useMemo(() => (pret ? quadrillage(scr2, e, pas, v, w, h) : []), [pret, scr2, e, pas, v, w, h]);

  // ── les deux points et le vecteur
  const [ax, ay] = v.pt(A.x, A.y);
  const [bx, by] = v.pt(S.x, S.y);
  const bDedans = bx >= 0 && bx <= w && by >= 0 && by <= h;
  const hyp = Math.hypot(bx - ax, by - ay);
  const lisible = bDedans && hyp >= fs * 4.2;
  const coupe = bDedans ? null : decouper(ax, ay, bx, by, fs * 0.6, fs * 0.6, w - fs * 0.6, h - fs * 0.6);
  const [fx, fy] = bDedans ? [bx, by] : coupe ? [coupe[2], coupe[3]] : [ax, ay];
  const dir = hyp > 0 ? [(bx - ax) / hyp, (by - ay) / hyp] : [1, 0];
  const pointe = (x: number, y: number) => {
    const t = fs * 0.75, l = fs * 0.34;
    return `${r1(x)},${r1(y)} ${r1(x - dir[0] * t - dir[1] * l)},${r1(y - dir[1] * t + dir[0] * l)} ${r1(x - dir[0] * t + dir[1] * l)},${r1(y - dir[1] * t - dir[0] * l)}`;
  };
  const raide = Math.abs(by - ay) >= Math.abs(bx - ax);

  // construction de la rotation : par A, le nord de chaque quadrillage (son axe des ordonnées)
  const rot = useMemo(() => {
    if (Math.abs(sim.rotation) < 0.05) return null;
    const a2 = exprimer(depuisPlan({ E: A.x, N: A.y }), scr2);
    const p = versPlan(lire({ E: a2.E, N: a2.N + 1000 }, scr2));
    const d = Math.hypot(p.E - A.x, p.N - A.y);
    return { ux: (p.E - A.x) / d, uy: -(p.N - A.y) / d };
  }, [sim.rotation, scr2, A.x, A.y]);
  const finRot = rot && rot.uy < 0 ? (ay - fs * 0.5) / -rot.uy : 0;

  // ── interaction : glisser le point A, ou flèches
  const versCoord = (ev: PointerEvent) => {
    const r = refSvg.current!.getBoundingClientRect();
    const p = v.inv(borne(ev.clientX - r.left - mG, fs, w - fs), borne(ev.clientY - r.top - mH, fs, h - fs));
    setCoord({ E: Math.round(p.E), N: Math.round(p.N) });
  };
  const pasM = Math.max(1, Math.round(largeurM / 240));
  const surTouche = (ev: KeyboardEvent) => {
    const d = pasClavier(ev, pasM);
    if (!d) return;
    ev.preventDefault();
    setCoord((c) => ({ E: Math.round(borne(c.E + d.dx, e.xmin + 1 / v.k, e.xmax - 1 / v.k)), N: Math.round(borne(c.N - d.dy, e.ymin + 1 / v.k, e.ymax - 1 / v.k)) }));
  };
  const deplace = coord.E !== COORD.E || coord.N !== COORD.N;
  const nomSecond = REPERES_B_II[second].nom;
  const ou = !deplace ? S.ou : S.milieu === "eau" ? LIBELLES_II.milieu.eau : S.milieu === "terre" ? LIBELLES_II.milieu.terre : LIBELLES_II.milieu.hors;
  const pasGrain = Math.max(5, fs * 0.42);
  const etq = (n: number) => nb(n);

  return (
    <main className="gr-corps">
      <div className="gr-planche">
        <div ref={refFig} className="gr-figure">
          {pret && (
            <svg
              ref={refSvg}
              width={W}
              height={H}
              viewBox={`0 0 ${W} ${H}`}
              style={{ fontSize: fsP }}
              role="group"
              aria-label={`Figure II — ${descriptionII(coord.E, coord.N, nomSecond, S.ecart)}`}
              onPointerMove={(ev) => { if (glisse.current) versCoord(ev); }}
              onPointerUp={() => { glisse.current = false; }}
              onPointerCancel={() => { glisse.current = false; }}
            >
              <defs>
                <clipPath id="gr2-plan">
                  <rect x={0} y={0} width={w} height={h} />
                </clipPath>
                <clipPath id="gr2-eau">
                  <path d={eau} clipRule="evenodd" />
                </clipPath>
              </defs>

              <g transform={`translate(${mG} ${mH})`}>
                <g clipPath="url(#gr2-plan)" aria-hidden="true">
                  <g clipPath="url(#gr2-eau)">
                    <path d={grain(0, 0, w, h, pasGrain)} className="gr-grain" />
                  </g>
                  <path d={eau} className="gr-rive gr-rive--fine" fillRule="evenodd" />
                  {limite && <rect x={limite[0]} y={limite[1]} width={limite[2]} height={limite[3]} className="gr-limite" />}
                  {noir.map((l, i) => (
                    <line key={`n${i}`} x1={l.seg[0]} y1={l.seg[1]} x2={l.seg[2]} y2={l.seg[3]} className="gr-quadri" />
                  ))}
                  {accent.map((l, i) => (
                    <line key={`a${i}`} x1={l.seg[0]} y1={l.seg[1]} x2={l.seg[2]} y2={l.seg[3]} className="gr-quadri gr-quadri--accent" />
                  ))}
                </g>
                <rect x={0} y={0} width={w} height={h} className="gr-trait gr-trait--axe" />

                {/* graduations noires : en haut (E) et à gauche (N) */}
                <g aria-hidden="true">
                  {noir.map((l, i) =>
                    l.axe === "E" ? (
                      l.seg[0] > fs * 1.6 && l.seg[0] < w - fs * 1.6 && (
                        <text key={i} x={l.seg[0]} y={-fs * 0.5} textAnchor="middle">
                          {etq(l.val)}
                        </text>
                      )
                    ) : (
                      l.seg[1] > fs * 0.6 && l.seg[1] < h - fs * 0.3 && (
                        <text key={i} x={-fs * 0.45} y={l.seg[1] + fsP * 0.35} textAnchor="end">
                          {etq(l.val)}
                        </text>
                      )
                    ),
                  )}
                  {/* graduations d’accent : là où chaque ligne sort du plan, en bas (E) et à droite (N) */}
                  {accent.map((l, i) => {
                    const [x1, y1, x2, y2] = l.seg;
                    if (l.axe === "E") {
                      const [xb, yb] = y1 > y2 ? [x1, y1] : [x2, y2];
                      return Math.abs(yb - h) < 1.5 && xb > fs * 1.6 && xb < w - fs * 1.6 ? (
                        <text key={i} x={xb} y={h + fs * 1.25} textAnchor="middle" className="gr-encre-accent">
                          {etq(l.val)}
                        </text>
                      ) : null;
                    }
                    const [xd, yd] = x1 > x2 ? [x1, y1] : [x2, y2];
                    return Math.abs(xd - w) < 1.5 && yd > fs * 0.6 && yd < h - fs * 0.3 ? (
                      <text key={i} x={w + fs * 0.45} y={yd + fsP * 0.35} className="gr-encre-accent">
                        {etq(l.val)}
                      </text>
                    ) : null;
                  })}
                </g>

                <g clipPath="url(#gr2-plan)">
                  {/* la rotation : les deux nords du quadrillage, issus du même point */}
                  {rot && finRot > fs * 6 && (
                    <g aria-hidden="true">
                      <line x1={ax} y1={ay} x2={ax} y2={ay - finRot} className="gr-rappel" />
                      <line x1={ax} y1={ay} x2={ax + finRot * rot.ux} y2={ay + finRot * rot.uy} className="gr-rappel gr-rappel--accent" />
                      <text x={ax - fs * 0.6} y={fs * 1.5} textAnchor="end" className="gr-masque">
                        {REPERE_A_II.nord}
                      </text>
                      <text x={ax + finRot * rot.ux + fs * 0.6} y={fs * 1.5} className="gr-encre-accent gr-masque">
                        {LIBELLES_II.nordB}
                      </text>
                      <text x={ax + finRot * rot.ux + fs * 0.6} y={fs * 2.9} className="gr-fort gr-masque">
                        rotation {nb(Math.abs(sim.rotation), 2)}°
                      </text>
                    </g>
                  )}

                  {/* le vecteur et ses composantes */}
                  {lisible && (
                    <g aria-hidden="true">
                      <path d={`M${r1(ax)} ${r1(ay)}H${r1(bx)}V${r1(by)}`} className="gr-cote" fill="none" />
                      {Math.abs(bx - ax) > fs * 0.9 && Math.abs(by - ay) > fs * 0.9 && (
                        <path d={`M${r1(bx - Math.sign(bx - ax) * fs * 0.5)} ${r1(ay)}v${r1(Math.sign(by - ay) * fs * 0.5)}h${r1(Math.sign(bx - ax) * fs * 0.5)}`} className="gr-cote" fill="none" />
                      )}
                      {Math.abs(bx - ax) > fs * 1.4 && (
                        <text x={(ax + bx) / 2} y={by < ay ? ay + fs * 2.1 : ay - fs * 1.4} textAnchor="middle" className="gr-masque">
                          ΔE {signe(S.dE)}
                        </text>
                      )}
                      {Math.abs(by - ay) > fs * 1.4 && (
                        <text x={bx + (bx >= ax ? fs * 0.6 : -fs * 0.6)} y={(ay + by) / 2 + fsP * 0.35} textAnchor={bx >= ax ? "start" : "end"} className="gr-masque">
                          ΔN {signe(S.dN)}
                        </text>
                      )}
                      {raide && hyp > fs * 6 && (
                        <>
                          <line x1={ax} y1={ay} x2={ax} y2={ay - Math.min(hyp * 0.42, fs * 4.4)} className="gr-rappel" />
                          <path
                            d={(() => {
                              const r = Math.min(hyp * 0.3, fs * 3.2), t = (gisement * Math.PI) / 180;
                              return `M${r1(ax)} ${r1(ay - r)}A${r1(r)} ${r1(r)} 0 ${gisement > 180 ? 1 : 0} 1 ${r1(ax + r * Math.sin(t))} ${r1(ay - r * Math.cos(t))}`;
                            })()}
                            className="gr-cote"
                            fill="none"
                          />
                          <text x={ax - fs * 0.5} y={ay - Math.min(hyp * 0.42, fs * 4.4) + fsP * 0.8} textAnchor="end" className="gr-masque">
                            gisement {nb(gisement, 1)}°
                          </text>
                        </>
                      )}
                    </g>
                  )}
                  {(bDedans || coupe) && hyp > 2 && (
                    <g aria-hidden="true">
                      <line x1={ax} y1={ay} x2={fx - dir[0] * fs * 0.6} y2={fy - dir[1] * fs * 0.6} className="gr-vecteur" />
                      {hyp > fs * 1.6 && <polygon points={pointe(fx, fy)} className="gr-plein" />}
                    </g>
                  )}
                  {lisible ? (
                    <text
                      x={raide ? ax + (bx - ax) * 0.66 - Math.sign(bx - ax || 1) * fs * 0.9 : (ax + bx) / 2}
                      y={raide ? ay + (by - ay) * 0.66 : (ay + by) / 2 + (by <= ay ? -fs * 0.7 : fs * 1.5)}
                      textAnchor={raide ? (bx >= ax ? "end" : "start") : "middle"}
                      className="gr-fort gr-masque gr-masque--large"
                      fontSize={fs * 1.5}
                    >
                      {distanceLisible(S.ecart)}
                    </text>
                  ) : bDedans ? (
                    <text x={ax + fs * 1.1} y={ay - fs * 1.1} className="gr-fort gr-masque gr-masque--large" fontSize={fs * 1.15}>
                      {distanceLisible(S.ecart)} — un seul point à cette échelle
                    </text>
                  ) : (
                    <text x={fx - fs * 0.9} y={fy - fs * 0.8} textAnchor="end" className="gr-fort gr-masque gr-masque--large" fontSize={fs * 1.5}>
                      {distanceLisible(S.ecart)}
                      <tspan className="gr-normal" fontSize={fsP} dx={fs * 0.5}>
                        B est hors du plan
                      </tspan>
                    </text>
                  )}

                  {/* B (encre d’accent, creux) */}
                  {bDedans && (
                    <g aria-hidden="true">
                      <circle cx={bx} cy={by} r={fs * 0.42} className="gr-creux gr-creux--accent" />
                      {hyp >= fs * 2.4 && (
                        <text x={bx + (bx >= ax ? fs * 0.9 : -fs * 0.9)} y={by + (by <= ay ? -fs * 0.7 : fs * 1.5)} textAnchor={bx >= ax ? "start" : "end"} className="gr-fort gr-encre-accent gr-masque">
                          B · lu en {REPERES_B_II[second].court}
                        </text>
                      )}
                    </g>
                  )}
                </g>

                {/* A (noir, plein) : la poignée */}
                <g
                  className="gr-poignee"
                  role="slider"
                  tabIndex={0}
                  aria-label="Point A : déplacer la paire de coordonnées (flèches ; Maj = dix fois plus vite)"
                  aria-valuetext={`E ${nb(coord.E)} m, N ${nb(coord.N)} m. Écart avec B : ${distanceLisible(S.ecart)}.`}
                  aria-valuenow={coord.E}
                  aria-valuemin={Math.round(e.xmin)}
                  aria-valuemax={Math.round(e.xmax)}
                  onKeyDown={surTouche}
                  onPointerDown={(ev) => { glisse.current = true; refSvg.current?.setPointerCapture(ev.pointerId); ev.preventDefault(); (ev.currentTarget as SVGGElement).focus(); }}
                >
                  <circle cx={ax} cy={ay} r={fs * 1.4} className="gr-poignee__zone" />
                  <circle cx={ax} cy={ay} r={fs * 0.95} className="gr-poignee__halo" />
                  <circle cx={ax} cy={ay} r={fs * 0.42} className="gr-plein gr-detoure" />
                </g>
                <text x={ax - fs * 1.35} y={ay + fsP * 0.35} textAnchor="end" className="gr-fort gr-masque" aria-hidden="true">
                  {REPERE_A_II.etiquette}
                </text>
              </g>
            </svg>
          )}
        </div>

        <div className="gr-echelle">
          <label htmlFor="gr2-zoom">Échelle du plan</label>
          <span aria-hidden="true">{LIBELLES_II.echelleMin}</span>
          <input
            id="gr2-zoom"
            type="range"
            min={0}
            max={1000}
            step={5}
            value={zoom}
            onChange={(ev) => setZoom(Number(ev.target.value))}
            aria-valuetext={`Plan large de ${longueur(Math.round(largeurM / (largeurM < 3000 ? 10 : 1000)) * (largeurM < 3000 ? 10 : 1000))} ; un carreau vaut ${longueur(pas)}.`}
          />
          <span aria-hidden="true">{LIBELLES_II.echelleMax}</span>
          <output htmlFor="gr2-zoom">
            largeur du plan <b>{longueur(Math.round(largeurM / (largeurM < 3000 ? 10 : 1000)) * (largeurM < 3000 ? 10 : 1000))}</b> · un carreau <b>{longueur(pas)}</b>
          </output>
        </div>
      </div>

      <aside className="gr-marge">
        <p className="gr-fig">{`Fig. II — ${LIBELLES_II.legende}`}</p>
        <p className="gr-coord">
          <span>E</span>
          <b>{nb(coord.E)}</b> m
          <br />
          <span>N</span>
          <b>{nb(coord.N)}</b> m
        </p>

        <div className="gr-reperes">
          <p className="gr-repere">
            <svg viewBox="0 0 40 12" aria-hidden="true">
              <line x1="0" y1="6" x2="40" y2="6" className="gr-quadri gr-quadri--legende" />
            </svg>
            <span>
              <b>A</b> — {SCR[REPERE_A_II.scr].court}
              {` : ${REPERE_A_II.role}`}
            </span>
          </p>
          <div role="radiogroup" aria-label="Second repère, pour le point B" className="gr-choix">
            {(["B", "C"] as const).map((id) => (
              <button key={id} type="button" role="radio" aria-checked={second === id} onClick={() => setSecond(id)}>
                <svg viewBox="0 0 40 12" aria-hidden="true">
                  <line x1="0" y1="6" x2="40" y2="6" className="gr-quadri gr-quadri--accent gr-quadri--legende" />
                </svg>
                <span>
                  <b>B</b> — {SCR[L[id].scr].court}
                  <small>{L[id].titre}</small>
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="gr-mesures" aria-live="polite">
          <p className="gr-fig">Le vecteur de A vers B</p>
          <p className="gr-grand">
            {distanceLisible(S.ecart)}
            <span>{ou}</span>
          </p>
          <dl>
            <div>
              <dt>gisement</dt>
              <dd>{nb(gisement, 1)}°</dd>
            </div>
            <div>
              <dt>translation</dt>
              <dd>
                ΔE {signe(S.dE)} · ΔN {signe(S.dN)}
              </dd>
            </div>
            <div>
              <dt>rotation</dt>
              <dd>{nb(Math.abs(sim.rotation), 2)}°</dd>
            </div>
            <div>
              <dt>échelle</dt>
              <dd>× {nb(sim.echelle, 5)}</dd>
            </div>
          </dl>
        </div>

        <p className="gr-expl gr-expl--court">{bDedans && !lisible ? NOTIONS_SCR.echelle : second === "B" ? NOTIONS_SCR.referentiel : NOTIONS_SCR.projection}</p>
        <p className="gr-lecture">
          {NOTIONS_SCR.lecon}
          {deplace && (
            <button type="button" className="gr-lien" onClick={() => setCoord(COORD)}>
              {LIBELLES_II.replacer}
            </button>
          )}
        </p>
      </aside>
    </main>
  );
}
