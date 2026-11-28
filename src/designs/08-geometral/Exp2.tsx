/**
 * Feuille G-02 — COUPE TERRESTRE ET PLAN.
 * En haut, le pourquoi : une coupe le long du méridien (référentiel) ou le long
 * du parallèle (projection). En bas, la conséquence, en plan et à l’échelle.
 *
 * La coupe méridienne est SCHÉMATIQUE : les écarts de forme et de centre entre
 * les deux ellipsoïdes sont multipliés par un facteur réglable, annoncé sur le
 * dessin. Les paramètres de départ sont réels (a, 1/f ; translation moyenne
 * NAD27 → WGS 84 pour l’est du Canada, NIMA TR 8350.2 : −22, +160, +190 m).
 */
import { useId, useMemo, useRef, useState, type KeyboardEvent as RKeyboardEvent } from "react";
import { COORD, LECTURES, NOTIONS_SCR, distanceLisible, dms, lectures, metres, nb } from "../../core/content";
import { PORT, chemin, cheminPolygones, port } from "../../core/geo";
import { CLARKE1866, GRS80, SCR, distance, lireGeo, tmInverse, versPlan, type EN } from "../../core/geodesy";
import { pasClavier, useGlisser, useTaille } from "../../core/hooks";
import { Bulle, Cap, Cote, EchelleGraphique, Hachures, Nord, Plaque, TitreVue, Txt, borne, vueLibre, type Tailles } from "./outils";

const RAD = Math.PI / 180;
const INSEC = "\u00a0";
const EXAG = [1, 10, 100, 500, 1000, 2000, 3000, 4000, 5000];
/** Translation moyenne NAD27 → WGS 84, est du Canada (NIMA TR 8350.2), en mètres. */
const T_NAD27 = [-22, 160, 190];
const ECART_CENTRES = Math.hypot(T_NAD27[0], T_NAD27[1], T_NAD27[2]);

const e2de = (f: number) => 2 * f - f * f;
/** Longueur d’arc de méridien de l’équateur à la latitude phi (Simpson). */
function arc(a: number, e2: number, phi: number): number {
  const n = 240;
  let s = 0;
  for (let i = 0; i <= n; i++) {
    const x = (phi * i) / n;
    s += (i === 0 || i === n ? 1 : i % 2 ? 4 : 2) * Math.pow(1 - e2 * Math.sin(x) ** 2, -1.5);
  }
  return (a * (1 - e2) * s * phi) / n / 3;
}
/** Latitude atteinte après un arc de longueur s depuis l’équateur. */
function latitudeApresArc(a: number, e2: number, s: number): number {
  let lo = 0, hi = Math.PI / 2;
  for (let i = 0; i < 44; i++) {
    const m = (lo + hi) / 2;
    if (arc(a, e2, m) < s) lo = m; else hi = m;
  }
  return (lo + hi) / 2;
}
const surEllipse = (a: number, e2: number, phi: number) => {
  const N = a / Math.sqrt(1 - e2 * Math.sin(phi) ** 2);
  return { p: N * Math.cos(phi), z: N * (1 - e2) * Math.sin(phi) };
};

export function Exp2({ t }: { t: Tailles }) {
  const [coord, setCoord] = useState<EN>(COORD);
  const [mode, setMode] = useState<"B" | "C">("B");
  const [cran, setCran] = useState(6);
  const [ref, dim] = useTaille<HTMLDivElement>();
  const svgRef = useRef<SVGSVGElement | null>(null);
  const uid = useId().replace(/:/g, "");
  const Lc = useMemo(() => lectures(coord), [coord]);
  const k = EXAG[cran];
  const deplace = coord.E !== COORD.E || coord.N !== COORD.N;

  const Wd = Math.max(280, dim.largeur || 900);
  const hTitre = t.cote + t.min * 1.3 + 22;

  // ── disposition : coupe en haut, plan en bas, alignés sur le point A
  const L = useMemo(() => {
    if (!t.compact) {
      const Hd = Math.max(420, dim.hauteur || 700);
      const hHaut = Hd * 0.535;
      const R = Math.min((Wd * 0.6) / 2.2, hHaut - t.min * 5.2);
      return { H: Hd, hHaut, R, ox: Wd - R * 1.2, oy: hHaut - t.min * 1.6, plan: { x: 1, y: Hd * 0.59, w: Wd - 2, h: Hd * 0.41 - hTitre }, sur: { w: Wd * 0.345 } };
    }
    const R = (Wd - 8) / 2.4;
    const hHaut = R + t.min * 5.4;
    const plan = { x: 1, y: hHaut + hTitre + t.cote * 1.4 + 22, w: Wd - 2, h: Wd * 0.7 };
    return { H: plan.y + plan.h + hTitre + 8, hHaut, R, ox: R + 4, oy: hHaut - t.min * 1.6, plan, sur: { w: Wd } };
  }, [t.compact, t.min, dim.hauteur, Wd, hTitre]);
  const { R, ox, oy } = L;

  // ── géométrie de la coupe méridienne (réelle, puis exagérée)
  const G = useMemo(() => {
    const f83 = 1 / GRS80.invF, f27 = 1 / CLARKE1866.invF;
    const phiA = Lc.A.position.lat * RAD;
    const lam = Lc.A.position.lon * RAD;
    const s = arc(GRS80.a, e2de(f83), phiA);
    const aK = GRS80.a + k * (CLARKE1866.a - GRS80.a);
    const fK = Math.min(0.3, f83 + k * (f27 - f83));
    const phiK = latitudeApresArc(aK, e2de(fK), s);
    // centre de l’ellipsoïde de Clarke dans le plan méridien de la station (p : vers Québec ; z : vers le nord)
    const dP = (T_NAD27[0] * Math.cos(lam) + T_NAD27[1] * Math.sin(lam)) * k;
    const dZ = T_NAD27[2] * k;
    // valeurs vraies, non exagérées
    const phi27 = latitudeApresArc(CLARKE1866.a, e2de(f27), s);
    const ecartArc = arc(GRS80.a, e2de(f83), phiA) - arc(CLARKE1866.a, e2de(f27), phiA);
    return { f83, phiA, s, aK, fK, phiK, dP, dZ, phi27, ecartArc };
  }, [Lc.A.position.lat, Lc.A.position.lon, k]);

  const sc = R / GRS80.a;
  const X = (p: number) => ox - p * sc; // Québec à gauche de l’axe
  const Y = (z: number) => oy - z * sc;
  const ellipse = (a: number, f: number, cp: number, cz: number, retrait = 0) => {
    let d = "";
    for (let i = 0; i <= 120; i++) {
      const b = (i / 120) * Math.PI * 2;
      d += `${i ? "L" : "M"}${(X(cp + (a - retrait) * Math.cos(b))).toFixed(1)} ${(Y(cz + (a * (1 - f) - retrait) * Math.sin(b))).toFixed(1)}`;
    }
    return d + "Z";
  };
  const troncon = (a: number, f: number, cp: number, cz: number, phiMax: number) => {
    let d = "";
    for (let i = 0; i <= 40; i++) {
      const q = surEllipse(a, e2de(f), (phiMax * i) / 40);
      d += `${i ? "L" : "M"}${X(cp + q.p).toFixed(1)} ${Y(cz + q.z).toFixed(1)}`;
    }
    return d;
  };
  const q83 = surEllipse(GRS80.a, e2de(G.f83), G.phiA);
  const q27 = surEllipse(G.aK, e2de(G.fK), G.phiK);
  const P83 = { x: X(q83.p), y: Y(q83.z) };
  const P27 = { x: X(G.dP + q27.p), y: Y(G.dZ + q27.z) };
  const O2 = { x: X(G.dP), y: Y(G.dZ) };
  // pied de chaque normale sur le plan de l’équateur de son ellipsoïde
  const pied83 = { x: X(q83.p - q83.z / Math.tan(G.phiA)), y: oy };
  const pied27 = { x: X(G.dP + q27.p - q27.z / Math.tan(G.phiK)), y: O2.y };

  // ── le plan du port, à l’échelle ; A par défaut à l’aplomb du point de la coupe
  const P83defaut = useMemo(() => {
    const q = surEllipse(GRS80.a, e2de(1 / GRS80.invF), tmInverse(COORD, SCR.UTM19_NAD83.projection!, GRS80).lat * RAD);
    return ox - q.p * sc;
  }, [ox, sc]);
  const kPlan = L.plan.h / (t.compact ? 470 : 400);
  const yA0 = L.plan.y + L.plan.h * 0.74;
  const xA0 = t.compact ? L.plan.x + L.plan.w * 0.42 : P83defaut;
  const vP = useMemo(() => vueLibre(kPlan, COORD.E, COORD.N, xA0, yA0, L.plan.w, L.plan.h, L.plan.x, L.plan.y), [kPlan, xA0, yA0, L.plan.w, L.plan.h, L.plan.x, L.plan.y]);
  const planD = useMemo(
    () => ({ eau: cheminPolygones(port.eau, vP), bati: chemin(port.batiments, vP, true), rues: chemin([...port.rues.principale, ...port.rues.collectrice, ...port.rues.locale], vP) }),
    [vP],
  );
  const A = { x: vP.x(Lc.A.x), y: vP.y(Lc.A.y) };
  const B = { x: vP.x(Lc.B.x), y: vP.y(Lc.B.y) };

  const limiter = (c: EN): EN => ({
    E: Math.round(borne(Math.max(PORT.xmin + 60, vP.emprise.xmin + 30), c.E, Math.min(PORT.xmax - 80, vP.emprise.xmax - 60))),
    N: Math.round(borne(Math.max(PORT.ymin + 40, vP.emprise.ymin + 20), c.N, Math.min(PORT.ymax - 260, vP.emprise.ymax - 250))),
  });
  const glisser = useGlisser(({ x, y }) => {
    const r = svgRef.current?.getBoundingClientRect();
    if (!r) return;
    setCoord(limiter(vP.inv(x - r.left, y - r.top)));
  });
  const auClavier = (e: RKeyboardEvent) => {
    const d = pasClavier(e, 5);
    if (!d) return;
    e.preventDefault();
    e.stopPropagation();
    setCoord((c) => limiter({ E: c.E + d.dx, N: c.N - d.dy }));
  };

  // ── bande le long du parallèle (mode projection)
  const utm = SCR.UTM19_NAD83.projection!, mtm = SCR.MTM7_NAD83.projection!;
  const mcMtm = versPlan({ lon: mtm.lon0, lat: Lc.A.position.lat }).E;
  const entreMeridiens = distance({ lon: mtm.lon0, lat: Lc.A.position.lat }, { lon: utm.lon0, lat: Lc.A.position.lat });
  const xBande0 = t.compact ? 26 : A.x;
  const kBande = (Wd - t.min * 2.2 - xBande0) / (utm.E0 - Lc.A.x);
  const xb = (E: number) => xBande0 + (E - Lc.A.x) * kBande;
  const yS = t.compact ? L.hHaut * 0.66 : L.hHaut * 0.7;

  const lectB = LECTURES[1], lectC = LECTURES[2];
  const cible = mode === "B" ? Lc.B : Lc.C;
  const ouTexte = !deplace ? (mode === "B" ? lectB.ou : lectC.ou) : mode === "B" ? (Lc.B.milieu === "eau" ? "Ici, la lecture NAD27 tombe dans l’eau." : "Ici, la lecture NAD27 tombe sur la terre ferme.") : "Le décalage reste le même : il suit le point.";
  const lat27 = tmInverse(coord, SCR.UTM19_NAD27.projection!, CLARKE1866).lat;
  const memeLatLon = distance(Lc.A.position, lireGeo(Lc.A.position, "NAD27"));

  const choisir = (e: RKeyboardEvent) => {
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
      e.preventDefault();
      e.stopPropagation();
      setMode((m) => (m === "B" ? "C" : "B"));
    }
  };

  const tableau = (
    <div className={"geo-sur" + (t.compact ? " geo-sur--flux" : "")} style={t.compact ? undefined : { width: L.sur.w }}>
      {mode === "B" ? (
        <>
          <table className="geo-table">
            <caption>Deux ellipsoïdes de référence</caption>
            <thead>
              <tr>
                <th scope="col">Ellipsoïde</th>
                <th scope="col">Demi-grand axe a</th>
                <th scope="col">1 / f</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row"><i className="geo-pt geo-pt--noir" />GRS 80 · NAD83</th>
                <td>{nb(GRS80.a, 1)}{INSEC}m</td>
                <td>{nb(GRS80.invF, 3)}</td>
              </tr>
              <tr>
                <th scope="row"><i className="geo-pt geo-pt--blanc" />Clarke 1866 · NAD27</th>
                <td>{nb(CLARKE1866.a, 1)}{INSEC}m</td>
                <td>{nb(CLARKE1866.invF, 3)}</td>
              </tr>
            </tbody>
          </table>
          <ol className="geo-renvois">
            <li><span className="geo-bulle">1</span><span>Ni la même forme, ni le même centre : {nb(CLARKE1866.a - GRS80.a, 1)}{INSEC}m d’écart sur a, centres distants d’environ {nb(Math.round(ECART_CENTRES / 10) * 10)}{INSEC}m.</span></li>
            <li><span className="geo-bulle">2</span><span>L’ordonnée N est une longueur d’arc de méridien, comptée depuis l’équateur de chaque ellipsoïde.</span></li>
            <li><span className="geo-bulle">3</span><span>Le même arc ne s’arrête pas au même endroit : {nb(G.ecartArc, 0)}{INSEC}m plus au nord sur Clarke 1866. Même N, deux latitudes : {dms(Lc.A.position.lat, "lat", 1)} et {dms(lat27, "lat", 1)}.</span></li>
          </ol>
        </>
      ) : (
        <>
          <table className="geo-table">
            <caption>Deux Mercator transverses</caption>
            <thead>
              <tr>
                <th scope="col">Projection</th>
                <th scope="col">Méridien central</th>
                <th scope="col">Faux est</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row"><i className="geo-pt geo-pt--noir" />UTM fuseau 19</th>
                <td>{dms(utm.lon0, "lon").replace(/ 00″/, "").replace(/ 00′/, "")}</td>
                <td>{metres(utm.E0)}</td>
              </tr>
              <tr>
                <th scope="row"><i className="geo-pt geo-pt--blanc" />MTM fuseau 7</th>
                <td>{dms(mtm.lon0, "lon").replace(/ 00″/, "")}</td>
                <td>{metres(mtm.E0)}</td>
              </tr>
            </tbody>
          </table>
          <p className="geo-sur__texte">{NOTIONS_SCR.projection}</p>
        </>
      )}
    </div>
  );

  return (
    <>
      <div className="geo-dessin" ref={ref} style={t.compact ? { height: "auto" } : undefined}>
        {t.compact && tableau}
        <svg ref={svgRef} width={Wd} height={L.H} viewBox={`0 0 ${Wd} ${L.H}`} role="group" aria-label={`Les coordonnées E ${metres(coord.E)}, N ${metres(coord.N)} lues dans deux systèmes : écart de ${distanceLisible(cible.ecart)}.`}>
          <defs>
            <Hachures id={`h${uid}`} pas={6 * t.ep} ep={0.7 * t.ep} />
            <clipPath id={`ch${uid}`}>
              <rect x={0} y={0} width={Wd} height={oy} />
            </clipPath>
            <clipPath id={`cp${uid}`}>
              <rect x={L.plan.x} y={L.plan.y} width={L.plan.w} height={L.plan.h} />
            </clipPath>
          </defs>

          {/* ═══════════ PLAN, à l’échelle */}
          <g clipPath={`url(#cp${uid})`}>
            <path d={planD.rues} fill="none" stroke="#111110" strokeWidth={0.6 * t.ep} opacity={0.55} />
            <path d={planD.eau} fill="#6a9bbb" fillRule="evenodd" stroke="#111110" strokeWidth={1.2 * t.ep} />
            <path d={planD.bati} fill="#111110" />
            {!t.compact && (
              <Cap x={L.plan.x + L.plan.w - 16} y={L.plan.y + L.plan.h - 14} taille={t.min} ancre="end" gras={400} fond="eau">
                Fleuve Saint-Laurent
              </Cap>
            )}
          </g>
          <rect x={L.plan.x} y={L.plan.y} width={L.plan.w} height={L.plan.h} fill="none" stroke="#111110" strokeWidth={1.3 * t.ep} />
          <Nord x={L.plan.x + L.plan.w - t.min * 1.7} y={L.plan.y + t.min * 2.8} r={t.min * 0.74} t={t} />
          <TitreVue x={L.plan.x} y={L.plan.y + L.plan.h + t.cote + 12} titre="Plan" sous={t.compact ? "Vieux-Port de Québec, à l’échelle" : "Vieux-Port de Québec, à l’échelle · les mêmes coordonnées, lues dans deux systèmes"} t={t} />
          <EchelleGraphique x={L.plan.x + L.plan.w - 1} y={L.plan.y + L.plan.h + t.min + 16} pxParUnite={kPlan} pas={50} n={2} unite="m" t={t} droite />

          {mode === "B" ? (
            <g>
              {/* ═══════════ COUPE MÉRIDIENNE (schématique, exagérée) */}
              <g clipPath={`url(#ch${uid})`}>
                <path d={ellipse(GRS80.a, G.f83, 0, 0) + ellipse(GRS80.a, G.f83, 0, 0, 9 * t.ep / sc)} fill={`url(#h${uid})`} fillRule="evenodd" />
                {/* axes de l’ellipsoïde de Clarke */}
                <line x1={X(G.dP + G.aK) - 16} y1={O2.y} x2={X(G.dP - G.aK) + 16} y2={O2.y} stroke="#111110" strokeWidth={0.8 * t.ep} strokeDasharray="14 4 2 4" opacity={k > 1 ? 1 : 0} />
                <line x1={O2.x} y1={Y(G.dZ + G.aK * (1 - G.fK)) - 14} x2={O2.x} y2={oy} stroke="#111110" strokeWidth={0.8 * t.ep} strokeDasharray="14 4 2 4" opacity={k > 1 ? 1 : 0} />
                {/* Clarke 1866 : double trait à âme blanche */}
                <path d={ellipse(G.aK, G.fK, G.dP, G.dZ)} fill="none" stroke="#111110" strokeWidth={3.6 * t.ep} />
                <path d={ellipse(G.aK, G.fK, G.dP, G.dZ)} fill="none" stroke="#f6f4ec" strokeWidth={1.5 * t.ep} />
                <path d={troncon(G.aK, G.fK, G.dP, G.dZ, G.phiK)} fill="none" stroke="#111110" strokeWidth={7 * t.ep} />
                <path d={troncon(G.aK, G.fK, G.dP, G.dZ, G.phiK)} fill="none" stroke="#f6f4ec" strokeWidth={3.4 * t.ep} />
                {/* GRS 80 : trait noir */}
                <path d={ellipse(GRS80.a, G.f83, 0, 0)} fill="none" stroke="#111110" strokeWidth={1.7 * t.ep} />
                <path d={troncon(GRS80.a, G.f83, 0, 0, G.phiA)} fill="none" stroke="#111110" strokeWidth={4.6 * t.ep} />
                {/* normales */}
                <line x1={P83.x} y1={P83.y} x2={pied83.x} y2={pied83.y} stroke="#111110" strokeWidth={0.8 * t.ep} />
                <line x1={P27.x} y1={P27.y} x2={pied27.x} y2={pied27.y} stroke="#111110" strokeWidth={0.8 * t.ep} strokeDasharray="1 3" strokeLinecap="round" />
                {/* axe des pôles de GRS 80 */}
                <line x1={ox} y1={Y(GRS80.a * (1 - G.f83)) - 16} x2={ox} y2={oy} stroke="#111110" strokeWidth={0.9 * t.ep} strokeDasharray="14 4 2 4" />
              </g>
              {/* plan de l’équateur de GRS 80 */}
              <line x1={X(GRS80.a) - 22} y1={oy} x2={X(-GRS80.a) + 22} y2={oy} stroke="#111110" strokeWidth={1 * t.ep} strokeDasharray="14 4 2 4" />
              <Cap x={X(-GRS80.a) + 22} y={oy + t.min * 1.25} taille={t.min} ancre="end" gras={400}>Équateur</Cap>
              <Cap x={Math.max(ox, O2.x) + 9} y={Y(GRS80.a * (1 - G.f83)) - 7} taille={t.min} gras={400}>Pôle Nord</Cap>
              {/* centres */}
              <circle cx={ox} cy={oy} r={4 * t.ep} fill="#111110" />
              <Txt x={ox - 9} y={oy - 8} taille={t.lab} gras={600} ancre="end">O</Txt>
              {k > 1 && (
                <>
                  <circle cx={O2.x} cy={O2.y} r={4 * t.ep} fill="#f6f4ec" stroke="#111110" strokeWidth={1.6 * t.ep} />
                  <Txt x={O2.x + 9} y={O2.y - 7} taille={t.lab} gras={600} fond>O′</Txt>
                </>
              )}
              <Bulle x={ox + (O2.x - ox) / 2 + t.min * 3.6} y={oy - t.min * 3.4} n={1} t={t} />
              <Bulle x={X(GRS80.a) + t.min * 1.6} y={oy - t.min * 1.5} n={2} t={t} />
              {/* les deux points */}
              <circle cx={P27.x} cy={P27.y} r={5.5 * t.ep} fill="#f6f4ec" stroke="#111110" strokeWidth={2 * t.ep} />
              <circle cx={P83.x} cy={P83.y} r={5.5 * t.ep} fill="#111110" />
              <Bulle x={Math.min(P83.x, P27.x) - t.min * 2.2} y={Math.min(P83.y, P27.y) - t.min * 1.6} n={3} t={t} />
              <Txt x={P83.x - 16} y={P83.y + t.lab * 1.5} taille={t.lab} gras={600} ancre="end" fond>GRS 80</Txt>
              {k > 1 && <Txt x={P27.x + 11} y={P27.y - 9} taille={t.lab} gras={600} fond>Clarke 1866</Txt>}
              {k > 1 && !t.compact && (
                <g>
                  <Txt x={X(GRS80.a * 0.8)} y={Y(GRS80.a * 0.36)} taille={t.min} fond>ici, les deux surfaces</Txt>
                  <Txt x={X(GRS80.a * 0.8)} y={Y(GRS80.a * 0.36) + t.min * 1.25} taille={t.min} fond>se suivent : NAD27 est</Txt>
                  <Txt x={X(GRS80.a * 0.8)} y={Y(GRS80.a * 0.36) + t.min * 2.5} taille={t.min} fond>ajusté à l’Amérique du Nord</Txt>
                  <Txt x={X(-GRS80.a * 0.86)} y={Y(GRS80.a * 0.36)} taille={t.min} ancre="end" fond>à l’opposé du globe,</Txt>
                  <Txt x={X(-GRS80.a * 0.86)} y={Y(GRS80.a * 0.36) + t.min * 1.25} taille={t.min} ancre="end" fond>elles s’écartent</Txt>
                </g>
              )}
              {/* titre de la vue et annonce de l’exagération */}
              <TitreVue
                x={0}
                y={t.compact ? oy + t.cote * 1.7 : oy + t.min * 0.4}
                titre="Coupe méridienne"
                sous={k === 1 ? (t.compact ? "à l’échelle : les deux tracés se confondent" : "à l’échelle (× 1) : les deux tracés se confondent dans l’épaisseur du trait") : t.compact ? `schématique · écarts exagérés × ${nb(k)}` : `figure schématique · écarts de forme et de centre exagérés × ${nb(k)}`}
                t={t}
              />
              {/* report sur le plan */}
              <line x1={P83.x} y1={P83.y + 7} x2={A.x} y2={A.y - 8} stroke="#111110" strokeWidth={0.8 * t.ep} strokeDasharray="6 4" />
              <line x1={P27.x} y1={P27.y + 7} x2={B.x} y2={B.y - 8} stroke="#111110" strokeWidth={0.8 * t.ep} strokeDasharray="6 4" />
              {!t.compact && (
                <Txt x={Math.max(P83.x, P27.x) + 12} y={L.plan.y - t.min * 0.7} taille={t.min} fond>
                  lignes de rappel vers le plan
                </Txt>
              )}
              {/* dans le plan : B, la cote, les deux composantes */}
              <path d={`M${A.x} ${A.y}H${B.x}V${B.y}`} fill="none" stroke="#111110" strokeWidth={0.8 * t.ep} strokeDasharray="2 3" />
              <Cote x1={A.x} y1={A.y} x2={B.x} y2={B.y} t={t} lourd />
              <circle cx={B.x} cy={B.y} r={6.5 * t.ep} fill="#f6f4ec" stroke="#111110" strokeWidth={2.2 * t.ep} />
              <Plaque x={B.x + 14} y={B.y - t.lab * 0.5} texte="B · lue en NAD27" t={t} />
              <g transform={`translate(${Math.min(Math.max(A.x, B.x) + 16, Wd - t.min * 16.5 - 3)} ${(A.y + B.y) / 2 - t.cote * 1.35})`}>
                <rect x={0} y={0} width={t.min * 16.5} height={t.cote * 1.95 + t.min * 1.5} fill="#b9b7af" stroke="#111110" strokeWidth={0.9} />
                <text x={10} y={t.cote * 1.65} fontSize={t.cote * 1.6} fontWeight={600} className="geo-chiffres">{distanceLisible(Lc.B.ecart)}</text>
                <text x={10} y={t.cote * 1.65 + t.min * 1.45} fontSize={t.min} className="geo-chiffres">
                  + {nb(Lc.B.dN, 0)}{INSEC}m nord · + {nb(Lc.B.dE, 0)}{INSEC}m est
                </text>
              </g>
            </g>
          ) : (
            <g>
              {/* ═══════════ COUPE LE LONG DU PARALLÈLE */}
              <rect x={xb(Lc.A.x) - 34} y={yS} width={Wd - xb(Lc.A.x) + 34} height={11 * t.ep} fill={`url(#h${uid})`} />
              <line x1={xb(Lc.A.x) - 34} y1={yS} x2={Wd} y2={yS} stroke="#111110" strokeWidth={2.8 * t.ep} />
              {[
                { x: xb(mcMtm), l1: "Méridien central · MTM 7", l2: `${dms(mtm.lon0, "lon").replace(/ 00″/, "")} · abscisse ${metres(mtm.E0)}`, ancre: "middle" as const },
                { x: xb(utm.E0), l1: "Méridien central · UTM 19", l2: `${dms(utm.lon0, "lon").replace(/ 00″/, "").replace(/ 00′/, "")} · abscisse ${metres(utm.E0)}`, ancre: "end" as const },
              ].map((m) => (
                <g key={m.l1}>
                  <line x1={m.x} y1={t.min * 3.4} x2={m.x} y2={yS + 30} stroke="#b3261a" strokeWidth={1.3 * t.ep} strokeDasharray="14 4 2 4" />
                  <Cap x={m.x + (m.ancre === "end" ? 6 : 0)} y={t.min * 1.1} taille={t.min} gras={600} ancre={m.ancre}>{m.l1}</Cap>
                  <Txt x={m.x + (m.ancre === "end" ? 6 : 0)} y={t.min * 2.5} taille={t.min} ancre={m.ancre} chiffres>{m.l2}</Txt>
                </g>
              ))}
              <Cote x1={xb(mcMtm)} y1={yS - t.cote * 8.2} x2={xb(utm.E0)} y2={yS - t.cote * 8.2} texte={`${nb(entreMeridiens / 1000, 1)}${INSEC}km entre les deux méridiens`} t={t} taille={t.min} gras={400} />
              <Cote x1={xb(Lc.A.x)} y1={yS - t.cote * 5.6} x2={xb(utm.E0)} y2={yS - t.cote * 5.6} texte={t.compact ? `E − ${nb(utm.E0)} = ${nb(coord.E - utm.E0)}${INSEC}m` : `UTM 19 : ${nb(coord.E)} − ${nb(utm.E0)} = ${nb(coord.E - utm.E0)}${INSEC}m, donc à l’ouest de 69° O`} t={t} taille={t.lab} attache={t.cote * 5.6 - 8} />
              <Cote x1={xb(mcMtm)} y1={yS - t.cote * 2.6} x2={xb(Lc.C.x)} y2={yS - t.cote * 2.6} texte={t.compact ? `+ ${nb(coord.E - mtm.E0)}${INSEC}m` : `MTM 7 : ${nb(coord.E)} − ${nb(mtm.E0)} = + ${nb(coord.E - mtm.E0)}${INSEC}m, donc à l’est de 70° 30′ O`} t={t} taille={t.lab} attache={t.cote * 2.6 - 8} />
              <Cote x1={xb(Lc.A.x)} y1={yS + t.cote * 3.1} x2={xb(Lc.C.x)} y2={yS + t.cote * 3.1} texte={distanceLisible(Lc.C.ecart)} t={t} taille={t.cote * 1.5} gras={600} cote={-1} lourd attache={0} />
              <line x1={xb(Lc.C.x)} y1={yS} x2={xb(Lc.C.x)} y2={yS + t.cote * 3.1} stroke="#111110" strokeWidth={0.6 * t.ep} />
              <circle cx={xb(Lc.C.x)} cy={yS} r={6.5 * t.ep} fill="#f6f4ec" stroke="#111110" strokeWidth={2.2 * t.ep} />
              <Plaque x={xb(Lc.C.x) + 13} y={yS + t.lab * 1.9} texte="C · lue en MTM 7" t={t} />
              <circle cx={xb(Lc.A.x)} cy={yS} r={6.5 * t.ep} fill="#111110" />
              <Plaque x={xb(Lc.A.x) - 13} y={yS - t.lab * 1.1} texte="A · lue en UTM 19" t={t} ancre="end" />
              {!t.compact && <TitreVue x={0} y={L.hHaut - t.min * 2.6} titre="Coupe le long du parallèle" sous="de la station aux deux méridiens centraux · vraie grandeur" t={t} />}
              <EchelleGraphique x={Wd - 2} y={L.hHaut - t.min * 0.6} pxParUnite={kBande * 1000} pas={10} n={2} unite="km" t={t} droite />
              {/* rappel vers le plan, et C hors de la feuille */}
              <line x1={xb(Lc.A.x)} y1={yS + 8} x2={A.x} y2={A.y - 8} stroke="#111110" strokeWidth={0.8 * t.ep} strokeDasharray="6 4" />
              <g>
                <path d={`M${A.x + 16} ${A.y}H${L.plan.x + L.plan.w - 26}`} fill="none" stroke="#111110" strokeWidth={1.2 * t.ep} strokeDasharray="10 5" />
                <path d={`M${L.plan.x + L.plan.w - 8} ${A.y}l-20 -8v16z`} fill="#111110" />
                <Txt x={L.plan.x + L.plan.w - 34} y={A.y - 12} taille={t.lab} gras={600} ancre="end" fond="eau">
                  C est à {distanceLisible(Lc.C.ecart)} vers l’est, hors de la feuille
                </Txt>
              </g>
            </g>
          )}

          {/* point A : la poignée */}
          <g
            className="geo-poignee"
            tabIndex={0}
            role="slider"
            aria-label="Point A : déplacer la paire de coordonnées (flèches ; Maj pour aller plus vite)"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(((coord.E - vP.emprise.xmin) / (vP.emprise.xmax - vP.emprise.xmin)) * 100)}
            aria-valuetext={`E ${metres(coord.E)}, N ${metres(coord.N)}`}
            onKeyDown={auClavier}
            onPointerDown={glisser.onPointerDown}
            onPointerMove={glisser.onPointerMove}
            onPointerUp={glisser.onPointerUp}
            onPointerCancel={glisser.onPointerCancel}
          >
            <circle cx={A.x} cy={A.y} r={22} fill="transparent" />
            <circle className="geo-poignee-focus" cx={A.x} cy={A.y} r={15 * t.ep} />
            <path d={`M${A.x - 15 * t.ep} ${A.y}H${A.x + 15 * t.ep}M${A.x} ${A.y - 15 * t.ep}V${A.y + 15 * t.ep}`} stroke="#111110" strokeWidth={1 * t.ep} />
            <circle cx={A.x} cy={A.y} r={6.5 * t.ep} fill="#111110" stroke="#b9b7af" strokeWidth={1.2} />
          </g>
          <Plaque x={A.x - 18} y={A.y + t.lab * 0.36} texte="A · lue en NAD83" t={t} ancre="end" />
        </svg>
        {!t.compact && tableau}
      </div>

      <aside className="geo-notes">
        <p className="geo-n-rang">Une seule paire de coordonnées</p>
        <dl className="geo-coord" aria-live="polite">
          <dt>E</dt>
          <dd>{metres(coord.E)}</dd>
          <dt>N</dt>
          <dd>{metres(coord.N)}</dd>
        </dl>
        <div className="geo-choix" role="radiogroup" aria-label="Second système de lecture" onKeyDown={choisir}>
          <button type="button" className="geo-bouton" role="radio" aria-checked={mode === "B"} tabIndex={mode === "B" ? 0 : -1} onClick={() => setMode("B")}>
            Lue en NAD27
            <small>même projection, autre référentiel</small>
          </button>
          <button type="button" className="geo-bouton" role="radio" aria-checked={mode === "C"} tabIndex={mode === "C" ? 0 : -1} onClick={() => setMode("C")}>
            Lue en MTM 7
            <small>même référentiel, autre projection</small>
          </button>
        </div>
        <p className="geo-resultat" aria-live="polite">
          <b>{distanceLisible(cible.ecart)}</b> vers {cible.direction === "est" || cible.direction === "ouest" ? "l’" : "le "}
          {cible.direction}. {ouTexte}
        </p>
        {mode === "B" ? (
          <>
            <div className="geo-regle geo-regle--crans">
              <div className="geo-regle__tete">
                <label htmlFor={`ex${uid}`}>Exagération de la coupe</label>
                <output htmlFor={`ex${uid}`}>× {nb(k)}</output>
              </div>
              <input id={`ex${uid}`} type="range" min={0} max={EXAG.length - 1} step={1} value={cran} onChange={(e) => setCran(Number(e.target.value))} aria-valuetext={`fois ${k}`} />
              <div className="geo-regle__bornes" aria-hidden="true">
                <span>× 1</span>
                <span>× 1 000</span>
                <span>× 5 000</span>
              </div>
            </div>
            <p className="geo-n-petit">{NOTIONS_SCR.referentiel}</p>
            <p className="geo-n-source">
              À latitude et longitude égales, l’écart serait de {nb(memeLatLon, 0)}{INSEC}m. Transformation{INSEC}: grille NTv2 (RNCan). Décalage des centres{INSEC}: valeur moyenne pour l’est du Canada (NIMA TR 8350.2).
            </p>
          </>
        ) : (
          <p className="geo-n-petit">Une abscisse se compte à partir du méridien central de SA projection, auquel on attribue un faux est. Changer de projection, c’est changer d’origine : les mêmes chiffres partent d’ailleurs.</p>
        )}
        <div className="geo-n-pousse">
          <p className="geo-n-expl">{NOTIONS_SCR.lecon}</p>
          <button type="button" className="geo-bouton" disabled={!deplace} onClick={() => setCoord(COORD)}>
            Replacer A sur la station
          </button>
        </div>
      </aside>
    </>
  );
}
