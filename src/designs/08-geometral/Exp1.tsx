/**
 * Feuille AT-01 — COUPE A–A′, PLAN ET DÉTAIL.
 *
 * Un niveau d’eau est d’abord une affaire de coupe : la valeur n’existe que mesurée
 * depuis un zéro vertical. La feuille se dessine en trois temps.
 *   – LE DÉTAIL (schématique, à l’échelle des niveaux d’eau) : c’est là que se lit la mesure.
 *   – LE PLAN et LA COUPE A–A′ du territoire réel : le sol vient du modèle numérique de
 *     terrain, les rives des polygones d’eau. Le trait de coupe se déplace ; le profil
 *     se redessine. Plan et coupe ont la même échelle des longueurs et le même axe :
 *     les lignes de rappel sont de vraies verticales.
 *   – L’AXONOMÉTRIE des cinq stations.
 * Seul le fond du fleuve n’existe dans aucune couche : il est dessiné en tirets et dit « non levé ».
 */
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent as RKeyboardEvent } from "react";
import { ETAPES, MAREE, VALEUR, degres, distanceLisible, maree, metres, nb } from "../../core/content";
import { REGION, chemin, cheminEau, graduations, region, relief, stationVQ, stations, vue } from "../../core/geo";
import { depuisPlan, versPlan } from "../../core/geodesy";
import { pasClavier, useGlisser, useTaille } from "../../core/hooks";
import { fondConventionnel, profilTerrain, type PointSol } from "./coupes";
import { Bulle, Cap, Cote, EchelleGraphique, Hachures, Nord, Note, RepereCoupe, TitreVue, Txt, borne, dansControle, matriceAxo, vueLibre, type Tailles } from "./outils";

// ── le détail : mètres au-dessus du zéro des cartes (schématique, sauf l’échelle des niveaux)
const ZMIN = -4.6;
const ZMAX = 9.3;
const QUAI = 7.2;
const MUR = 1.4;
const BASE = -4.3;
const FOND: [number, number][] = [[0, -3.2], [2.5, -3.45], [7, -4.1], [14, -4.6], [24, -5.0], [80, -5.6]];
const fondA = (m: number) => {
  for (let i = 0; i < FOND.length - 1; i++) if (m <= FOND[i + 1][0]) return FOND[i][1] + ((m - FOND[i][0]) / (FOND[i + 1][0] - FOND[i][0])) * (FOND[i + 1][1] - FOND[i][1]);
  return FOND[FOND.length - 1][1];
};
// ── la coupe du territoire
const LARG = 9000; // longueur du trait de coupe (m)
const LARG_COMPACT = 5200;
const FRAC = 0.27; // abscisse de la station, en fraction de la longueur du trait
const FRAC_COMPACT = 0.42;
const Z_HAUT = 120; // altitude du haut de la coupe (m)
const COURSE = 700; // course du trait de part et d’autre de la station (m)

const INSEC = " ";
const heureTexte = (h: number) => {
  const m = Math.round(h * 60);
  return `${Math.floor(m / 60)}${INSEC}h${INSEC}${String(m % 60).padStart(2, "0")}`;
};
const NOMS_COURTS: Record<string, string> = { "neuville": "Neuville", "saint-nicolas": "Saint-Nicolas", "vieux-quebec": "Vieux-Québec", "lauzon": "Lauzon", "saint-francois": "Saint-François" };
const TH = -Math.PI / 6;
const Q = 0.45;

export function Exp1({ t }: { t: Tailles }) {
  const [etape, setEtape] = useState(0);
  const [heure, setHeure] = useState(7.5);
  const [coupeN, setCoupeN] = useState(stationVQ.y);
  const [ref, dim] = useTaille<HTMLDivElement>();
  const uid = useId().replace(/:/g, "");
  const E = ETAPES[etape];
  const B = !t.compact; // repères numérotés : seulement quand il y a la place

  useEffect(() => {
    const f = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const suivant = e.key === "PageDown" || ((e.key === " " || e.key === "Enter") && !dansControle(e));
      const precedent = e.key === "PageUp" || (e.key === "Backspace" && !dansControle(e));
      if ((e.target as HTMLElement | null)?.closest?.("input")) return;
      if (suivant) { setEtape((n) => Math.min(ETAPES.length - 1, n + 1)); e.preventDefault(); }
      else if (precedent) { setEtape((n) => Math.max(0, n - 1)); e.preventDefault(); }
    };
    window.addEventListener("keydown", f);
    return () => window.removeEventListener("keydown", f);
  }, []);

  const Wd = Math.max(280, dim.largeur || 900);
  const hTitre = t.cote + t.min * 1.3 + 22;
  const margeG = t.min * 4.4, margeH = t.min * 1.7;
  const sous = 22 * t.ep; // sous le zéro : la place du fond du fleuve

  // ── disposition des vues sur la feuille
  const L = useMemo(() => {
    const xL = margeG, wL = Wd - xL - 2;
    if (!t.compact) {
      const Hd = Math.max(480, dim.hauteur || 700);
      const k = wL / LARG, xSt = xL + FRAC * wL;
      const gap = 6;
      const hTop = Hd * 0.43;
      const det = { x0: 0, x1: Wd * 0.6, y0: 0, y1: hTop - hTitre };
      const s = (det.y1 - det.y0) / (ZMAX - ZMIN);
      const utile = Hd - hTop - 2 * gap - 2 * hTitre - margeH;
      const exag = [15, 12, 10, 8, 6, 5, 4, 3].find((e) => Z_HAUT * k * e + sous <= utile * 0.52) ?? 3;
      const hProf = Z_HAUT * k * exag + sous;
      const plan = { x: xL, y: hTop + gap + margeH, w: wL, h: utile - hProf };
      const y0 = plan.y + plan.h + hTitre + gap;
      return { H: Hd, det, s, xG: xSt - 0.22 * s, plan, k, xSt, prof: { y0, yZero: y0 + Z_HAUT * k * exag, y1: y0 + hProf, exag }, axo: { x: Wd * 0.62, y: 2, w: Wd * 0.38 - 2, h: hTop - 2 }, aligne: true };
    }
    const s = Wd / 15.5;
    const det = { x0: 0, x1: Wd, y0: 0, y1: (ZMAX - ZMIN) * s };
    let y = det.y1 + hTitre + 14;
    const k = wL / LARG_COMPACT, xSt = xL + FRAC_COMPACT * wL;
    const plan = { x: xL, y: y + margeH, w: wL, h: wL * 0.46 };
    const exag = [15, 12, 10, 8, 6, 5].find((e) => Z_HAUT * k * e <= 124) ?? 5;
    if (etape >= 4) y = plan.y + plan.h + hTitre + 14;
    const prof = { y0: y, yZero: y + Z_HAUT * k * exag, y1: y + Z_HAUT * k * exag + sous, exag };
    if (etape >= 4) y = prof.y1 + hTitre + 14;
    const axo = { x: 1, y, w: Wd - 2, h: Wd * 0.74 };
    if (etape >= 7) y += axo.h + 6;
    return { H: y, det, s, xG: Wd * 0.36, plan, k, xSt, prof, axo, aligne: false };
  }, [t.compact, t.min, dim.hauteur, Wd, hTitre, margeG, margeH, sous, etape]);

  const { s, xG, det, k, xSt, prof } = L;
  const zy = (z: number) => det.y1 - (z - ZMIN) * s;
  const sx = (m: number) => xG + m * s;
  const xStD = sx(0.22); // axe de la station dans le détail
  const niveau = etape >= 3 ? maree(heure) : VALEUR;
  const mDroite = (det.x1 - xG) / s;
  const xCote = sx(t.compact ? 3.4 : 1.5);
  const hero = t.compact ? t.hero : t.hero * 0.86; // la cote du détail
  const surEau = etape >= 2;

  // ── le détail
  const fondPts = [...FOND.filter(([m]) => m < mDroite), [mDroite, fondA(mDroite)] as [number, number]];
  const fondD = fondPts.map(([m, z], i) => `${i ? "L" : "M"}${sx(m).toFixed(1)} ${zy(z).toFixed(1)}`).join("");
  const terrainD = `M${det.x0} ${zy(QUAI)}L${sx(-MUR)} ${zy(QUAI)}L${sx(-MUR)} ${zy(BASE)}L${sx(0)} ${zy(BASE)}${fondD.replace("M", "L")}L${det.x1} ${det.y1}L${det.x0} ${det.y1}Z`;
  const eauD = `M${sx(0)} ${zy(niveau)}L${det.x1} ${zy(niveau)}${[...fondPts].reverse().map(([m, z]) => `L${sx(m).toFixed(1)} ${zy(z).toFixed(1)}`).join("")}Z`;
  const xSymbole = sx(mDroite * (t.compact ? 0.62 : 0.74));

  // ── le plan : une bande nord en haut, à l’échelle des longueurs de la coupe
  const pyS = L.plan.y + L.plan.h / 2;
  const vP = useMemo(() => vueLibre(k, stationVQ.x, stationVQ.y, xSt, pyS, L.plan.w, L.plan.h, L.plan.x, L.plan.y), [k, xSt, pyS, L.plan.w, L.plan.h, L.plan.x, L.plan.y]);
  const planD = useMemo(
    () => ({
      eau: cheminEau(vP),
      rivieres: chemin(region.rivieres.flatMap((r) => r.lignes), vP),
      courbes: chemin(relief.courbes.flatMap((c) => c.lignes), vP),
      routes: chemin(region.routes.filter((r) => r.classe === "principale").flatMap((r) => r.lignes), vP),
      autoroutes: chemin(region.routes.filter((r) => r.classe === "autoroute").flatMap((r) => r.lignes), vP),
      traverse: chemin(region.traverse.flatMap((r) => r.lignes), vP),
    }),
    [vP],
  );
  // amorces de latitude (bord gauche) et de longitude (bord haut), calculées AU BORD : le plan est
  // en projection UTM, les parallèles y sont légèrement inclinés (convergence des méridiens).
  const grad = useMemo(() => {
    const lonBord = depuisPlan({ E: vP.emprise.xmin, N: stationVQ.y }).lon;
    const latBord = depuisPlan({ E: stationVQ.x, N: vP.emprise.ymax }).lat;
    const pasLon = t.compact ? 0.02 : 0.02;
    return {
      lats: graduations(46.79, 46.83, 0.005).map((lat) => ({ lat, y: vP.y(versPlan({ lon: lonBord, lat }).N) })).filter((g) => g.y > L.plan.y + 8 && g.y < L.plan.y + L.plan.h - 8),
      lons: graduations(-71.3, -71.1, pasLon).map((lon) => ({ lon, x: vP.x(versPlan({ lon, lat: latBord }).E) })).filter((g) => g.x > L.plan.x + 24 && g.x < L.plan.x + L.plan.w - 24),
      // le parallèle de la station, suivi jusqu’au bord gauche
      yParallele: vP.y(versPlan({ lon: lonBord, lat: stationVQ.lat }).N),
      xMeridien: vP.x(versPlan({ lon: stationVQ.lon, lat: latBord }).E),
    };
  }, [vP, L.plan.x, L.plan.y, L.plan.w, L.plan.h, t.compact]);

  // ── le trait de coupe et le profil du territoire
  const course = Math.min(COURSE, Math.max(100, Math.floor((L.plan.h / 2 - 14) / k / 25) * 25));
  const nCoupe = borne(stationVQ.y - course, coupeN, stationVQ.y + course);
  const dN = nCoupe - stationVQ.y;
  const surStation = Math.abs(dN) < 13;
  const yC = vP.y(nCoupe);
  const P = useMemo(() => profilTerrain(nCoupe, vP.emprise.xmin, vP.emprise.xmax, niveau), [nCoupe, vP.emprise.xmin, vP.emprise.xmax, niveau]);
  const zp = (z: number) => prof.yZero - z * k * prof.exag;
  const profilD = useMemo(() => {
    const X = (p: PointSol) => `${vP.x(p.E).toFixed(1)} ${(prof.yZero - p.z * k * prof.exag).toFixed(1)}`;
    const morceaux = [...P.terres.map((pts) => ({ E: pts[0].E, pts, eau: false })), ...P.eaux.map((e) => ({ E: e.a, pts: fondConventionnel(e, niveau), eau: true }))].sort((a, b) => a.E - b.E);
    const haut = morceaux.flatMap((m) => m.pts).map((p, i) => `${i ? "L" : "M"}${X(p)}`).join("");
    const yBas = prof.y1;
    return {
      hachure: `${haut}L${vP.x(P.E1).toFixed(1)} ${yBas}L${vP.x(P.E0).toFixed(1)} ${yBas}Z`,
      terres: morceaux.filter((m) => !m.eau).map((m) => m.pts.map((p, i) => `${i ? "L" : "M"}${X(p)}`).join("")).join(""),
      fonds: morceaux.filter((m) => m.eau).map((m) => m.pts.map((p, i) => `${i ? "L" : "M"}${X(p)}`).join("")).join(""),
      eaux: morceaux.filter((m) => m.eau).map((m) => `M${X(m.pts[0])}L${X(m.pts[m.pts.length - 1])}${[...m.pts].reverse().map((p) => `L${X(p)}`).join("")}Z`).join(""),
    };
  }, [P, vP, k, prof.yZero, prof.y1, prof.exag, niveau]);
  const solStation = useMemo(() => {
    // altitude du profil à l’abscisse de la station (eau ou sol)
    if (P.eaux.some((e) => stationVQ.x >= e.a && stationVQ.x <= e.b)) return niveau;
    let z = niveau;
    for (const pts of P.terres) for (let i = 0; i < pts.length - 1; i++) if (stationVQ.x >= pts[i].E && stationVQ.x <= pts[i + 1].E) z = pts[i].z + ((stationVQ.x - pts[i].E) / (pts[i + 1].E - pts[i].E || 1)) * (pts[i + 1].z - pts[i].z);
    return z;
  }, [P, niveau]);

  const depart = useRef<number | null>(null);
  const { actif: _glisse, ...glisser } = useGlisser(
    ({ dy }) => { if (depart.current != null) setCoupeN(borne(stationVQ.y - course, Math.round(depart.current - dy / k), stationVQ.y + course)); },
    { surDebut: () => { depart.current = nCoupe; }, surFin: () => { depart.current = null; } },
  );
  const coupeClavier = (e: RKeyboardEvent) => {
    if (e.key === "Home") { setCoupeN(stationVQ.y); e.preventDefault(); e.stopPropagation(); return; }
    const d = pasClavier(e, 25);
    if (!d || d.dy === 0) return;
    e.preventDefault();
    e.stopPropagation();
    setCoupeN(borne(stationVQ.y - course, nCoupe - d.dy, stationVQ.y + course));
  };
  const positionCoupe = surStation ? "passe par la station" : `à ${distanceLisible(Math.abs(dN))} au ${dN > 0 ? "nord" : "sud"} de la station`;

  // ── l’axonométrie des cinq stations
  const barMax = t.compact ? 80 : Math.min(110, L.axo.h * 0.3);
  const SI = Math.abs(Math.sin(TH)), CO = Math.cos(TH);
  const h0 = Math.max(60, Math.min((L.axo.w - 16) / (1.5 * CO + SI), (L.axo.h - barMax - hTitre - 30) / (Q * (1.5 * SI + CO))));
  const w0 = h0 * 1.5;
  const vA = useMemo(() => vue(REGION, Math.round(w0), Math.round(h0), "contain"), [w0, h0]);
  const axoEau = useMemo(() => cheminEau(vA), [vA]);
  const hAxo = Q * (w0 * SI + h0 * CO);
  const M = matriceAxo(TH, Q, L.axo.x + L.axo.w / 2, L.axo.y + barMax + 18 + hAxo / 2, w0 / 2, h0 / 2, 0);
  const coins = [M.pt(0, 0), M.pt(w0, 0), M.pt(w0, h0), M.pt(0, h0)];
  const hz = barMax / 4.8;

  const cotePrincipale = `${nb(niveau, 2)}${etape >= 1 ? INSEC + "m" : ""}`;
  const yMilieu = (zy(0) + zy(niveau)) / 2;
  const territoire = etape >= 4;
  const hauteurs = `hauteurs × ${prof.exag}`;

  /** Cadre réservé : la vue viendra, la feuille le dit d’avance. */
  const reserve = (x: number, y: number, w: number, h: number, texte: string) => (
    <g aria-hidden="true">
      <rect x={x} y={y} width={w} height={h} fill="none" stroke="#111110" strokeWidth={0.7 * t.ep} strokeDasharray="2 6" />
      <text x={x + w / 2} y={y + h / 2 + t.min * 0.35} fontSize={t.min} textAnchor="middle" className="geo-cap">
        {texte}
      </text>
    </g>
  );

  return (
    <>
      <div className="geo-dessin" ref={ref} style={t.compact ? { height: L.H } : undefined}>
        <svg width={Wd} height={L.H} viewBox={`0 0 ${Wd} ${L.H}`} role="group" aria-label={`Feuille de coupe, étape ${etape + 1} sur 8. ${E.lecture}`}>
          <defs>
            <Hachures id={`h${uid}`} pas={7 * t.ep} ep={0.7 * t.ep} />
            <clipPath id={`cs${uid}`}>
              <rect x={det.x0} y={det.y0} width={det.x1 - det.x0} height={det.y1 - det.y0} />
            </clipPath>
            <clipPath id={`cp${uid}`}>
              <rect x={L.plan.x} y={L.plan.y} width={L.plan.w} height={L.plan.h} />
            </clipPath>
            <clipPath id={`cf${uid}`}>
              <rect x={L.plan.x} y={prof.y0 - 4} width={L.plan.w} height={prof.y1 - prof.y0 + 4} />
            </clipPath>
          </defs>

          {/* ═══════════ vues à venir : la feuille est préparée */}
          {!t.compact && !territoire && (
            <>
              {reserve(L.plan.x, L.plan.y, L.plan.w, L.plan.h, "Plan · à l’étape 5")}
              {reserve(L.plan.x, prof.y0, L.plan.w, prof.y1 - prof.y0, "Coupe A–A′ du territoire · à l’étape 5")}
            </>
          )}
          {!t.compact && etape < 7 && reserve(L.axo.x, det.y0, L.axo.w, det.y1 - det.y0, "Axonométrie · à l’étape 8")}

          {/* ═══════════ LIGNES DE RAPPEL : mêmes abscisses dans le plan et dans la coupe */}
          {territoire && (
            <g>
              {P.eaux.flatMap((e) => [e.a, e.b]).filter((x) => x > P.E0 + 1 && x < P.E1 - 1).map((x, i) => (
                <line key={i} x1={vP.x(x)} y1={yC} x2={vP.x(x)} y2={zp(niveau)} stroke="#111110" strokeWidth={0.6 * t.ep} strokeDasharray="2 4" />
              ))}
              {etape >= 5 && (
                <>
                  {L.aligne && <line x1={xSt} y1={det.y1 + 4} x2={xSt} y2={pyS - 7} stroke="#111110" strokeWidth={0.8 * t.ep} strokeDasharray="6 4" />}
                  <line x1={xSt} y1={pyS + 7} x2={xSt} y2={zp(solStation)} stroke="#111110" strokeWidth={0.8 * t.ep} strokeDasharray="6 4" />
                </>
              )}
            </g>
          )}

          {/* ═══════════ PLAN (étape 5 et suivantes) */}
          {territoire && (
            <g>
              <g clipPath={`url(#cp${uid})`}>
                <path d={planD.courbes} fill="none" stroke="#111110" strokeWidth={0.75 * t.ep} opacity={0.8} />
                <path d={planD.routes} fill="none" stroke="#111110" strokeWidth={0.55 * t.ep} opacity={0.5} />
                <path d={planD.autoroutes} fill="none" stroke="#111110" strokeWidth={1.1 * t.ep} opacity={0.75} />
                <path d={planD.rivieres} fill="none" stroke="#111110" strokeWidth={0.8 * t.ep} />
                <path d={planD.eau} fill="#6a9bbb" fillRule="evenodd" stroke="#111110" strokeWidth={1.2 * t.ep} />
                <path d={planD.traverse} fill="none" stroke="#111110" strokeWidth={0.8 * t.ep} strokeDasharray="1 4" />
                <Cap x={L.plan.x + L.plan.w * (t.compact ? 0.05 : 0.12)} y={L.plan.y + t.cote * 1.5} taille={t.cote} gras={500} fond>
                  Québec
                </Cap>
                <Cap x={L.plan.x + L.plan.w * (t.compact ? 0.95 : 0.8)} y={L.plan.y + L.plan.h - t.cote * 0.8} taille={t.cote} gras={500} ancre={t.compact ? "end" : "start"} fond>
                  Lévis
                </Cap>
                {etape >= 5 && (
                  <g>
                    <line x1={L.plan.x} y1={grad.yParallele} x2={xSt - 7} y2={pyS} stroke="#111110" strokeWidth={0.7 * t.ep} strokeDasharray="5 4" />
                    <Txt x={L.plan.x + t.min * 5.4} y={grad.yParallele + (grad.yParallele < yC ? -7 : t.lab + 5)} taille={t.lab} gras={600} fond chiffres>
                      {degres(stationVQ.lat, "lat")}
                    </Txt>
                    <Txt x={xSt + 9} y={L.plan.y + t.lab + 6} taille={t.lab} gras={600} fond="eau" chiffres>
                      {degres(stationVQ.lon, "lon")}
                    </Txt>
                  </g>
                )}
                {/* la station */}
                <circle cx={xSt} cy={pyS} r={4.8 * t.ep} fill="#f6f4ec" stroke="#111110" strokeWidth={1.8 * t.ep} />
                <path d={`M${xSt + 5} ${pyS + 4}L${xSt + 26} ${pyS + 24 + t.min * 0.2}H${xSt + 36}`} fill="none" stroke="#111110" strokeWidth={0.8 * t.ep} />
                <Cap x={xSt + 41} y={pyS + 24 + t.min * 0.55} taille={t.min} gras={600} fond="eau">
                  Station Vieux-Québec
                </Cap>
              </g>
              <rect x={L.plan.x} y={L.plan.y} width={L.plan.w} height={L.plan.h} fill="none" stroke="#111110" strokeWidth={1.3 * t.ep} />
              <Nord x={L.plan.x + L.plan.w - t.min * 1.6} y={L.plan.y + t.min * 2.7} r={t.min * 0.72} t={t} />
              {etape >= 5 && (
                <g>
                  {grad.lats.map((g) => (
                    <g key={g.lat}>
                      <line x1={L.plan.x - 6} y1={g.y} x2={L.plan.x} y2={g.y} stroke="#111110" strokeWidth={1} />
                      <text x={L.plan.x - 9} y={g.y + t.min * 0.34} fontSize={t.min} textAnchor="end" className="geo-chiffres">
                        {nb(g.lat, 3)}°
                      </text>
                    </g>
                  ))}
                  {grad.lons.map((g) => (
                    <g key={g.lon}>
                      <line x1={g.x} y1={L.plan.y - 6} x2={g.x} y2={L.plan.y} stroke="#111110" strokeWidth={1} />
                      <text x={g.x} y={L.plan.y - 9} fontSize={t.min} textAnchor="middle" className="geo-chiffres geo-halo">
                        {nb(Math.abs(g.lon), 2)}°
                      </text>
                    </g>
                  ))}
                </g>
              )}
              {etape >= 6 && <Note x={L.plan.x + L.plan.w * (t.compact ? 0.02 : 0.47)} y={t.compact ? L.plan.y + L.plan.h - t.min * 2.6 - 18 : L.plan.y + 7} lignes={["Référence horizontale", "NAD83 (SCRS) · EPSG:4617"]} t={t} n={B ? 7 : undefined} actif={etape === 6} />}

              {/* le trait de coupe : un objet que l’on déplace */}
              <g
                className="geo-poignee geo-poignee--ns"
                tabIndex={0}
                role="slider"
                aria-orientation="vertical"
                aria-label="Trait de coupe A–A′ : le déplacer vers le nord ou le sud (flèches haut et bas ; Maj pour aller plus vite ; Origine pour revenir à la station)"
                aria-valuemin={-course}
                aria-valuemax={course}
                aria-valuenow={Math.round(dN)}
                aria-valuetext={`Ordonnée ${metres(nCoupe)}, ${positionCoupe}. ${P.principale ? `Fleuve large de ${distanceLisible(P.principale.b - P.principale.a)}.` : ""}`}
                onKeyDown={coupeClavier}
                {...glisser}
              >
                <rect className="geo-poignee-focus" x={L.plan.x + 3} y={yC - 11} width={L.plan.w - 6} height={22} />
                <line x1={L.plan.x} y1={yC} x2={L.plan.x + L.plan.w} y2={yC} stroke="transparent" strokeWidth={30} />
                <line x1={L.plan.x} y1={yC} x2={L.plan.x + L.plan.w} y2={yC} stroke="#b3261a" strokeWidth={1.5 * t.ep} strokeDasharray="14 4 2 4" />
                <RepereCoupe x={L.plan.x + t.min * 1.6} y={yC} lettre="A" t={t} vers={yC - L.plan.y < t.min * 4.2 ? 1 : -1} />
                <RepereCoupe x={L.plan.x + L.plan.w - t.min * 4.4} y={yC} lettre="A′" t={t} vers={yC - L.plan.y < t.min * 4.2 ? 1 : -1} />
              </g>
              {!surStation && <line x1={xSt} y1={pyS} x2={xSt} y2={yC} stroke="#111110" strokeWidth={0.8 * t.ep} strokeDasharray="6 4" />}

              <TitreVue x={L.plan.x} y={L.plan.y + L.plan.h + t.cote + 12} titre="Plan" sous={t.compact ? "Québec – Lévis · courbes de 50 m" : "Québec – Lévis · courbes de niveau de 50 m · le trait A–A′ se déplace : glissez-le, ou ↑ ↓"} t={t} />
              <EchelleGraphique x={L.plan.x + L.plan.w} y={L.plan.y + L.plan.h + t.min + 16} pxParUnite={k * 1000} pas={1} n={2} unite="km" t={t} droite />
              {B && <Bulle x={L.plan.x + 4 * t.cote * 0.78 + t.min * 1.9} y={L.plan.y + L.plan.h + t.cote + 6} n={5} t={t} actif={etape === 4} />}
              {B && etape >= 5 && <Bulle x={L.plan.x + t.min * 5.4 + t.lab * 7.9} y={grad.yParallele + (grad.yParallele < yC ? -7 : t.lab + 5) - t.lab * 0.36} n={6} t={t} actif={etape === 5} />}
            </g>
          )}

          {/* ═══════════ COUPE A–A′ : le territoire réel, coupé le long du trait */}
          {territoire && (
            <g>
              <g clipPath={`url(#cf${uid})`}>
                <path d={profilD.eaux} fill="#6a9bbb" />
                <path d={profilD.hachure} fill={`url(#h${uid})`} />
                <path d={profilD.fonds} fill="none" stroke="#111110" strokeWidth={1.1 * t.ep} strokeDasharray="5 4" />
                {P.eaux.map((e, i) => (
                  <line key={i} x1={vP.x(e.a)} y1={zp(niveau)} x2={vP.x(e.b)} y2={zp(niveau)} stroke="#111110" strokeWidth={1.1 * t.ep} />
                ))}
                <path d={profilD.terres} fill="none" stroke="#111110" strokeWidth={2.8 * t.ep} strokeLinejoin="round" />
              </g>
              {/* échelle des hauteurs : elle n’est pas celle des longueurs, le dessin le dit */}
              {[0, 50, 100].map((z) => (
                <g key={z}>
                  <line x1={L.plan.x} y1={zp(z)} x2={L.plan.x + L.plan.w} y2={zp(z)} stroke="#111110" strokeWidth={(z === 0 ? 0.9 : 0.5) * t.ep} strokeDasharray={z === 0 ? "16 4 2 4" : "2 5"} opacity={z === 0 ? 1 : 0.7} />
                  <line x1={L.plan.x - 6} y1={zp(z)} x2={L.plan.x} y2={zp(z)} stroke="#111110" strokeWidth={1} />
                  <text x={L.plan.x - 9} y={zp(z) + t.min * 0.34} fontSize={t.min} textAnchor="end" className="geo-chiffres">
                    {z}{z === 100 ? `${INSEC}m` : ""}
                  </text>
                </g>
              ))}
              <line x1={L.plan.x} y1={prof.y0} x2={L.plan.x} y2={prof.y1} stroke="#111110" strokeWidth={1 * t.ep} />
              <Cap x={L.plan.x + 7} y={prof.y0 + t.cote * 0.9} taille={t.cote} gras={600} fond>A</Cap>
              <Cap x={L.plan.x + L.plan.w - 5} y={prof.y0 + t.cote * 0.9} taille={t.cote} gras={600} ancre="end" fond>A′</Cap>
              {/* ce que la coupe rencontre : valeurs lues sur le modèle */}
              {P.hautOuest && P.hautOuest.z > niveau + 8 && (
                <Txt x={borne(L.plan.x + t.min * 8, vP.x(P.hautOuest.E), xSt - t.min * 5)} y={zp(P.hautOuest.z) - 8 - t.min > prof.y0 ? zp(P.hautOuest.z) - 8 : zp(P.hautOuest.z) + t.min * 1.7} taille={t.min} ancre="middle" gras={500} fond chiffres>
                  Québec · point haut {nb(P.hautOuest.z)}{INSEC}m
                </Txt>
              )}
              {P.hautEst && P.hautEst.z > niveau + 8 && (
                <Txt x={borne(xSt + t.min * 14, vP.x(P.hautEst.E), L.plan.x + L.plan.w - t.min * 8)} y={zp(P.hautEst.z) - 8 - t.min > prof.y0 ? zp(P.hautEst.z) - 8 : zp(P.hautEst.z) + t.min * 1.7} taille={t.min} ancre="middle" gras={500} fond chiffres>
                  Lévis · point haut {nb(P.hautEst.z)}{INSEC}m
                </Txt>
              )}
              {P.principale && (
                <>
                  <Txt x={(vP.x(P.principale.a) + vP.x(P.principale.b)) / 2} y={zp(niveau) - 9} taille={t.min} ancre="middle" gras={500} fond chiffres>
                    fleuve · {distanceLisible(P.principale.b - P.principale.a)}
                  </Txt>
                  {!t.compact && (
                    <Txt x={(vP.x(P.principale.a) + vP.x(P.principale.b)) / 2} y={prof.y1 - 5} taille={t.min} ancre="middle" fond>
                      fond non levé
                    </Txt>
                  )}
                </>
              )}
              {/* la station sur la coupe, et le renvoi au détail */}
              {etape >= 5 && <circle cx={xSt} cy={zp(solStation)} r={4.2 * t.ep} fill="#f6f4ec" stroke="#111110" strokeWidth={1.6 * t.ep} />}
              {surStation ? (
                <circle cx={xSt} cy={zp(niveau)} r={t.min * 1.05} fill="none" stroke="#111110" strokeWidth={0.9 * t.ep} strokeDasharray="3 3" />
              ) : (
                etape >= 5 && (
                  <Txt x={xSt + 9} y={prof.y0 - 5} taille={t.min} fond>
                    station projetée : le trait passe {distanceLisible(Math.abs(dN))} au {dN > 0 ? "nord" : "sud"}
                  </Txt>
                )
              )}
              {surStation && L.aligne && (
                <Txt x={xSt - t.min * 1.5} y={zp(niveau) + t.min * 0.34} taille={t.min} ancre="end" fond>
                  voir le détail
                </Txt>
              )}
              <TitreVue
                x={L.plan.x}
                y={prof.y1 + t.cote + 12}
                titre="Coupe A–A′"
                sous={t.compact ? `sol : modèle de terrain · ${hauteurs}` : `sol : modèle numérique de terrain, mailles de 300 m, altitudes depuis le niveau moyen des mers · ${hauteurs}`}
                t={t}
              />
              {!t.compact && <EchelleGraphique x={L.plan.x + L.plan.w} y={prof.y1 + t.min + 16} pxParUnite={k * 1000} pas={1} n={2} unite="km" t={t} droite />}
            </g>
          )}

          {/* ═══════════ DÉTAIL : la mesure, au droit du quai */}
          <g clipPath={`url(#cs${uid})`}>
            {etape >= 2 && (
              <g>
                <path d={eauD} fill="#6a9bbb" />
                <path d={terrainD} fill={`url(#h${uid})`} />
                <path d={`M${det.x0} ${zy(QUAI)}H${sx(-MUR)}`} stroke="#111110" strokeWidth={2.8 * t.ep} fill="none" />
                <path d={fondD} stroke="#111110" strokeWidth={1.2 * t.ep} strokeDasharray="5 4" fill="none" strokeLinejoin="round" />
                {/* mur de quai : poché noir */}
                <rect x={sx(-MUR)} y={zy(QUAI)} width={MUR * s} height={(QUAI - BASE) * s} fill="#111110" />
                <rect x={sx(-MUR - 0.35)} y={zy(QUAI + 0.02)} width={(MUR + 0.65) * s} height={0.42 * s} fill="#111110" />
                {/* échelle limnimétrique */}
                <rect x={sx(0)} y={zy(7)} width={0.44 * s} height={7 * s} fill="#f6f4ec" stroke="#111110" strokeWidth={1} />
                {Array.from({ length: 28 }, (_, i) => (
                  <rect key={i} x={sx(0) + (i % 2 ? 0.22 * s : 0)} y={zy((i + 1) * 0.25)} width={0.22 * s} height={0.25 * s} fill="#111110" />
                ))}
                {Array.from({ length: 8 }, (_, m) => (
                  <g key={m}>
                    <line x1={sx(-0.34)} y1={zy(m)} x2={sx(0)} y2={zy(m)} stroke="#f6f4ec" strokeWidth={1.2} />
                    <text x={sx(-MUR * 0.62)} y={zy(m) + t.min * 0.35} fontSize={t.min} fontWeight={500} textAnchor="middle" style={{ fill: "#f6f4ec" }} className="geo-chiffres">
                      {m}
                    </text>
                  </g>
                ))}
                {/* silhouette : 1,75 m, pour l’échelle humaine */}
                <g transform={`translate(${sx(t.compact ? -4.2 : -7)} ${zy(QUAI)}) scale(${s} ${-s})`} fill="#111110" aria-hidden="true">
                  <circle cx={0} cy={1.63} r={0.115} />
                  <path d="M-0.2 1.46 L0.2 1.46 L0.17 0.84 L0.13 0 L0.03 0 L0 0.8 L-0.03 0 L-0.13 0 L-0.17 0.84 Z" />
                </g>
                {/* surface de l’eau et son symbole de niveau */}
                <line x1={sx(0.44)} y1={zy(niveau)} x2={det.x1} y2={zy(niveau)} stroke="#111110" strokeWidth={1.1 * t.ep} />
                <g transform={`translate(${xSymbole} ${zy(niveau)})`}>
                  <path d="M0 0 L-6.5 -10.5 L6.5 -10.5 Z" fill="#f6f4ec" stroke="#111110" strokeWidth={1.2} />
                  <path d="M-6 4.5 H6 M-3.6 8.5 H3.6" stroke="#111110" strokeWidth={1.1} />
                </g>
              </g>
            )}
            {etape >= 3 && (
              <g>
                <line x1={sx(0.6)} y1={zy(MAREE.pleineMer)} x2={det.x1} y2={zy(MAREE.pleineMer)} stroke="#111110" strokeWidth={0.8 * t.ep} strokeDasharray="7 4" />
                <line x1={sx(0.6)} y1={zy(MAREE.basseMer)} x2={det.x1} y2={zy(MAREE.basseMer)} stroke="#111110" strokeWidth={0.8 * t.ep} strokeDasharray="7 4" />
                <Txt x={det.x1 - 8} y={zy(MAREE.pleineMer) - 8} taille={t.min} ancre="end" fond chiffres>
                  {t.compact ? "PM" : "pleine mer"} {nb(MAREE.pleineMer, 2)}{INSEC}m
                </Txt>
                <Txt x={det.x1 - 8} y={zy(MAREE.basseMer) - 8} taille={t.min} ancre="end" fond="eau" chiffres>
                  {t.compact ? "BM" : "basse mer"} {nb(MAREE.basseMer, 2)}{INSEC}m
                </Txt>
                <Txt x={xSymbole + 13} y={zy(niveau) + t.lab * 1.25} taille={t.lab} gras={600} fond="eau" chiffres>
                  {heureTexte(heure)}
                </Txt>
              </g>
            )}
            {/* zéro des cartes : trait d’axe */}
            {etape >= 2 && (
              <g>
                <line x1={det.x0} y1={zy(0)} x2={det.x1} y2={zy(0)} stroke="#111110" strokeWidth={1 * t.ep} strokeDasharray="16 4 2 4" />
                <Cap x={det.x0 + 8} y={zy(0) - 7} taille={t.min} gras={600} fond>
                  Zéro des cartes
                </Cap>
              </g>
            )}
            {etape >= 6 && <Note x={det.x0 + 8} y={zy(0) + 9} lignes={t.compact ? ["Réf. verticale", "zéro des cartes"] : ["Référence verticale", "hauteurs comptées depuis", "le zéro des cartes"]} t={t} n={B ? 7 : undefined} actif={etape === 6} />}
          </g>
          {etape >= 2 && <rect x={det.x0} y={det.y0} width={det.x1 - det.x0} height={det.y1 - det.y0} fill="none" stroke="#111110" strokeWidth={1.3 * t.ep} />}

          {/* la cote : d’abord une ligne sans extrémités, puis une mesure */}
          {etape === 0 ? (
            <g>
              <line x1={xCote} y1={det.y0 + (det.y1 - det.y0) * 0.14} x2={xCote} y2={det.y1 - (det.y1 - det.y0) * 0.14} stroke="#111110" strokeWidth={1.5 * t.ep} />
              <line x1={xCote} y1={det.y0 - 6} x2={xCote} y2={det.y0 + (det.y1 - det.y0) * 0.14} stroke="#111110" strokeWidth={1.5 * t.ep} strokeDasharray="2 6" />
              <line x1={xCote} y1={det.y1 - (det.y1 - det.y0) * 0.14} x2={xCote} y2={det.y1 + 10} stroke="#111110" strokeWidth={1.5 * t.ep} strokeDasharray="2 6" />
              <text x={xCote - hero * 0.5} y={yMilieu + hero * 0.56} fontSize={hero * 1.6} fontWeight={400} textAnchor="end" className="geo-chiffres">{cotePrincipale}</text>
            </g>
          ) : (
            <Cote x1={xCote} y1={zy(0)} x2={xCote} y2={zy(niveau)} texte={cotePrincipale} t={t} taille={etape === 1 ? hero * 1.6 : hero} gras={etape === 1 ? 400 : 500} cote={etape === 1 ? -1 : 1} ecartTexte={hero * (etape === 1 ? 0.5 : 0.3)} lourd halo={surEau ? "eau" : "carton"} />
          )}
          {B && <Bulle x={etape < 2 ? xCote + t.min * 1.6 : xCote + hero * 0.3 + hero * 0.62} y={etape < 2 ? yMilieu - t.min * 1.2 : yMilieu - hero * 0.5 - t.min * 0.95} n={1} t={t} actif={etape === 0} />}
          {B && etape >= 1 && <Bulle x={etape < 2 ? xCote + t.min * 1.6 : xCote + hero * 0.3 + hero * 2.75} y={etape < 2 ? yMilieu + t.min * 1.2 : yMilieu - hero * 0.5 - t.min * 0.95} n={2} t={t} actif={etape === 1} />}
          {B && etape >= 2 && <Bulle x={sx(0.44) + t.min * 1.3} y={zy(6.35)} n={3} t={t} actif={etape === 2} />}
          {B && etape >= 3 && <Bulle x={xSymbole - t.min * 1.6} y={zy(niveau) + t.lab * 0.95} n={4} t={t} actif={etape === 3} />}

          {/* titre du détail, échelle */}
          {etape >= 2 && (
            <>
              <TitreVue x={det.x0} y={det.y1 + t.cote + 12} titre="Détail : le quai" sous={t.compact ? "schématique · niveaux d’eau à l’échelle" : "coupe de principe au droit de la station · quai et fond non relevés · niveaux d’eau à l’échelle"} t={t} />
              <EchelleGraphique x={det.x1 - 2} y={det.y1 + t.min + 16} pxParUnite={s} pas={1} n={5} unite="m" t={t} droite />
            </>
          )}
          {etape === 1 && <EchelleGraphique x={det.x1 - 2} y={det.y1 + t.min + 16} pxParUnite={s} pas={1} n={5} unite="m" t={t} droite />}

          {/* ═══════════ AXONOMÉTRIE : cinq stations, cinq niveaux */}
          {etape >= 7 && (
            <g>
              <polygon points={coins.map((c) => c.join(",")).join(" ")} fill="none" stroke="#111110" strokeWidth={0.8 * t.ep} />
              <g transform={M.css}>
                <path d={axoEau} fill="#6a9bbb" fillRule="evenodd" stroke="#111110" strokeWidth={0.8 * t.ep} vectorEffect="non-scaling-stroke" />
              </g>
              <polyline points={stations.map((st) => { const [x, y] = M.pt(vA.x(st.x), vA.y(st.y)); return `${x},${y - st.niveau * hz}`; }).join(" ")} fill="none" stroke="#111110" strokeWidth={0.8 * t.ep} strokeDasharray="5 4" />
              {stations.map((st) => {
                const [x, y] = M.pt(vA.x(st.x), vA.y(st.y));
                const vq = st.id === "vieux-quebec";
                const ancre = vq ? "end" : st.id === "lauzon" ? "start" : "middle";
                const dx = vq ? -2 : st.id === "lauzon" ? 2 : 0;
                const rang = st.id === "saint-nicolas" || st.id === "lauzon" ? 2.45 : 1.25;
                return (
                  <g key={st.id}>
                    <ellipse cx={x} cy={y} rx={4 * t.ep} ry={1.9 * t.ep} fill="#111110" />
                    <line x1={x} y1={y} x2={x} y2={y - st.niveau * hz} stroke="#111110" strokeWidth={(vq ? 3.2 : 1.7) * t.ep} />
                    <line x1={x - 5} y1={y - st.niveau * hz} x2={x + 5} y2={y - st.niveau * hz} stroke="#111110" strokeWidth={1.7 * t.ep} />
                    <Txt x={x + dx} y={y - st.niveau * hz - 7} taille={vq ? t.lab : t.min} gras={vq ? 600 : 400} ancre={ancre} fond chiffres>
                      {nb(st.niveau, 2)}
                    </Txt>
                    <Txt x={x + dx * 3} y={y + t.min * rang} taille={t.min} gras={vq ? 600 : 400} ancre={ancre} fond>
                      {NOMS_COURTS[st.id]}
                    </Txt>
                  </g>
                );
              })}
              <g transform={M.css} aria-hidden="true">
                <path d={`M${w0 - h0 * 0.1} ${h0 * 0.95} V${h0 * 0.68} l${-h0 * 0.04} ${h0 * 0.09} M${w0 - h0 * 0.1} ${h0 * 0.68} l${h0 * 0.04} ${h0 * 0.09}`} fill="none" stroke="#111110" strokeWidth={1.3 * t.ep} vectorEffect="non-scaling-stroke" />
              </g>
              <Txt x={M.pt(w0 - h0 * 0.1, h0 * 0.68)[0] + 7} y={M.pt(w0 - h0 * 0.1, h0 * 0.68)[1] + 2} taille={t.min} gras={600}>N</Txt>
              <TitreVue x={L.axo.x} y={(t.compact ? L.axo.y + L.axo.h - hTitre : det.y1) + t.cote + 12} titre="Axonométrie" sous={`cinq stations, ${heureTexte(7.5)} · hauteurs d’eau exagérées`} t={t} />
              {B && <Bulle x={L.axo.x + t.cote * 9.6} y={det.y1 + t.cote + 6} n={8} t={t} actif={etape === 7} />}
            </g>
          )}
        </svg>
      </div>

      <aside className="geo-notes" aria-live="polite">
        <p className="geo-n-rang">
          <span className="geo-bulle" style={{ background: "#111110", color: "#f6f4ec" }}>{etape + 1}</span>
          {E.ajout}
        </p>
        <h2 className="geo-n-quest">{E.question}</h2>
        <p className="geo-n-lect">{etape >= 3 && Math.abs(heure - 7.5) > 0.01 ? `À ${heureTexte(heure)}, le niveau serait de ${nb(niveau, 2)}${INSEC}m. La valeur dépend de l’heure.` : E.lecture}</p>
        <p className="geo-n-concept">{E.concept}</p>
        <p className="geo-n-expl">{E.explication}</p>
        {etape >= 3 && (
          <div className="geo-regle">
            <div className="geo-regle__tete">
              <label htmlFor={`hr${uid}`}>Heure du relevé</label>
              <output htmlFor={`hr${uid}`}>
                {heureTexte(heure)} · {nb(niveau, 2)}{INSEC}m
              </output>
            </div>
            <input id={`hr${uid}`} type="range" min={0} max={24} step={0.25} value={heure} onChange={(e) => setHeure(Number(e.target.value))} aria-valuetext={`${heureTexte(heure)}, niveau ${nb(niveau, 2)} mètres`} />
            <div className="geo-regle__bornes" aria-hidden="true">
              <span>0 h</span>
              <span>6 h</span>
              <span>12 h</span>
              <span>18 h</span>
              <span>24 h</span>
            </div>
          </div>
        )}
        {territoire && (
          <p className="geo-n-coupe">
            <span>Trait de coupe A–A′</span>
            <b>N{INSEC}{metres(nCoupe)}</b>
            <em>{positionCoupe}</em>
            {!surStation && (
              <button type="button" className="geo-lien" onClick={() => setCoupeN(stationVQ.y)}>
                Replacer sur la station
              </button>
            )}
          </p>
        )}
        <div className="geo-n-pousse">
          <ol className="geo-etapes" aria-label="Étapes">
            {ETAPES.map((e, i) => (
              <li key={e.id}>
                <button type="button" aria-current={i === etape ? "step" : undefined} data-fait={i <= etape} onClick={() => setEtape(i)}>
                  <span className="geo-bulle">{i + 1}</span>
                  <span>{e.ajout}</span>
                </button>
              </li>
            ))}
          </ol>
          <div className="geo-pas">
            <button type="button" className="geo-bouton" disabled={etape === 0} onClick={() => setEtape((n) => Math.max(0, n - 1))}>
              Retirer
            </button>
            <button type="button" className="geo-bouton geo-bouton--plein" disabled={etape === ETAPES.length - 1} onClick={() => setEtape((n) => Math.min(ETAPES.length - 1, n + 1))}>
              {etape < ETAPES.length - 1 ? `Ajouter : ${ETAPES[etape + 1].ajout.toLowerCase()}` : "Donnée complète"}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
