/**
 * Feuille G-01 — COUPE A–A′.
 * Un niveau d’eau est d’abord une affaire de coupe : la valeur n’existe que
 * mesurée depuis un zéro vertical. Le plan et l’axonométrie viennent ensuite,
 * reliés à la coupe par une ligne de rappel.
 *
 * La coupe est schématique (quai et fond non relevés) ; l’échelle des hauteurs
 * d’eau est exacte, comptée depuis le zéro des cartes.
 */
import { useEffect, useId, useMemo, useState } from "react";
import { ETAPES, MAREE, VALEUR, degres, maree, nb } from "../../core/content";
import { REGION, chemin, cheminEau, cheminPolygones, graduations, port, stationVQ, stations, vue } from "../../core/geo";
import { versPlan } from "../../core/geodesy";
import { useTaille } from "../../core/hooks";
import { Bulle, Cap, Cote, EchelleGraphique, Hachures, Nord, Note, RepereCoupe, TitreVue, Txt, dansControle, matriceAxo, vueLibre, type Tailles } from "./outils";

// Géométrie de la coupe, en mètres au-dessus du zéro des cartes (schématique, sauf l’échelle des niveaux).
const ZMIN = -6;
const ZMAX = 9.7;
const QUAI = 7.2;
const MUR = 1.4;
const BASE = -4.3;
const FOND: [number, number][] = [[0, -3.2], [2.5, -3.45], [7, -4.1], [14, -4.6], [24, -5.0], [80, -5.6]];
const fondA = (m: number) => {
  for (let i = 0; i < FOND.length - 1; i++) if (m <= FOND[i + 1][0]) return FOND[i][1] + ((m - FOND[i][0]) / (FOND[i + 1][0] - FOND[i][0])) * (FOND[i + 1][1] - FOND[i][1]);
  return FOND[FOND.length - 1][1];
};
const INSEC = " ";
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

  // ── disposition des trois vues sur la feuille
  const L = useMemo(() => {
    if (!t.compact) {
      const Hd = Math.max(420, dim.hauteur || 700);
      const hHaut = Hd * 0.43;
      const sec = { y0: Hd * 0.475, y1: Hd - hTitre };
      return {
        H: Hd,
        plan: { x: margeG, y: margeH, w: Wd * 0.565 - margeG, h: hHaut - margeH - hTitre },
        sec,
        s: (sec.y1 - sec.y0) / (ZMAX - ZMIN),
        xG: Wd * 0.34,
        axo: { x: Wd * 0.6, y: 2, w: Wd * 0.4 - 2, h: hHaut - 2 },
      };
    }
    let y = 0;
    const plan = { x: margeG, y: margeH, w: Wd - margeG - 2, h: Wd * 0.56 };
    if (etape >= 4) y = plan.y + plan.h + hTitre + 18;
    const s = Wd / 17.5;
    const sec = { y0: y, y1: y + (ZMAX - ZMIN) * s };
    y = sec.y1 + hTitre + 14;
    const axo = { x: 1, y, w: Wd - 2, h: Wd * 0.74 };
    if (etape >= 7) y += axo.h + 6;
    return { H: y, plan, sec, s, xG: Wd * 0.36, axo };
  }, [t.compact, dim.hauteur, Wd, hTitre, margeG, margeH, etape]);

  const { s, xG } = L;
  const yBas = L.sec.y1;
  const zy = (z: number) => yBas - (z - ZMIN) * s;
  const sx = (m: number) => xG + m * s;
  const xSt = sx(0.22);
  const niveau = etape >= 3 ? maree(heure) : VALEUR;
  const mDroite = (Wd - xG) / s;
  const mGauche = -xG / s;
  const xCote = sx(t.compact ? 3.4 : 9.5);
  const surEau = etape >= 2;

  // ── la coupe
  const fondPts = [...FOND.filter(([m]) => m < mDroite), [mDroite, fondA(mDroite)] as [number, number]];
  const fondD = fondPts.map(([m, z], i) => `${i ? "L" : "M"}${sx(m).toFixed(1)} ${zy(z).toFixed(1)}`).join("");
  const terrainD = `M0 ${zy(QUAI)}L${sx(-MUR)} ${zy(QUAI)}L${sx(-MUR)} ${zy(BASE)}L${sx(0)} ${zy(BASE)}${fondD.replace("M", "L")}L${Wd} ${yBas}L0 ${yBas}Z`;
  const eauD = `M${sx(0)} ${zy(niveau)}L${Wd} ${zy(niveau)}${[...fondPts].reverse().map(([m, z]) => `L${sx(m).toFixed(1)} ${zy(z).toFixed(1)}`).join("")}Z`;

  // ── le plan de situation, ancré sur l’axe de la station
  const kPlan = L.plan.w / (t.compact ? 340 : 520);
  const pyS = L.plan.y + L.plan.h * 0.57;
  const vP = useMemo(() => vueLibre(kPlan, stationVQ.x, stationVQ.y, xSt, pyS, L.plan.w, L.plan.h, L.plan.x, L.plan.y), [kPlan, xSt, pyS, L.plan.w, L.plan.h, L.plan.x, L.plan.y]);
  const planD = useMemo(
    () => ({ eau: cheminPolygones(port.eau, vP), bati: chemin(port.batiments, vP, true), rues: chemin([...port.rues.principale, ...port.rues.collectrice, ...port.rues.locale], vP) }),
    [vP],
  );
  const xPlanCoupe = (m: number) => xSt + (m - 0.22) * kPlan;
  const lats = useMemo(() => graduations(46.805, 46.82, 0.001).map((lat) => ({ lat, y: vP.y(versPlan({ lon: stationVQ.lon, lat }).N) })).filter((g) => g.y > L.plan.y + 6 && g.y < L.plan.y + L.plan.h - 6), [vP, L.plan.y, L.plan.h]);
  const lons = useMemo(() => graduations(-71.215, -71.19, 0.001).map((lon) => ({ lon, x: vP.x(versPlan({ lon, lat: stationVQ.lat }).E) })).filter((g) => g.x > L.plan.x + 6 && g.x < L.plan.x + L.plan.w - 6), [vP, L.plan.x, L.plan.w]);

  // ── l’axonométrie des cinq stations
  const barMax = t.compact ? 80 : Math.min(120, L.axo.h * 0.3);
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

  return (
    <>
      <div className="geo-dessin" ref={ref} style={t.compact ? { height: L.H } : undefined}>
        <svg width={Wd} height={L.H} viewBox={`0 0 ${Wd} ${L.H}`} role="img" aria-label={`Coupe A–A′, étape ${etape + 1} sur 8. ${E.lecture}`}>
          <defs>
            <Hachures id={`h${uid}`} pas={7 * t.ep} ep={0.7 * t.ep} />
            <clipPath id={`cs${uid}`}>
              <rect x={0} y={zy(ZMAX)} width={Wd} height={yBas - zy(ZMAX)} />
            </clipPath>
            <clipPath id={`cp${uid}`}>
              <rect x={L.plan.x} y={L.plan.y} width={L.plan.w} height={L.plan.h} />
            </clipPath>
          </defs>

          {/* ═══════════ PLAN DE SITUATION (étape 5 et suivantes) */}
          {etape >= 4 && (
            <g>
              <g clipPath={`url(#cp${uid})`}>
                <path d={planD.rues} fill="none" stroke="#111110" strokeWidth={0.6 * t.ep} opacity={0.55} />
                <path d={planD.eau} fill="#6a9bbb" fillRule="evenodd" stroke="#111110" strokeWidth={1.2 * t.ep} />
                <path d={planD.bati} fill="#111110" />
                {etape >= 5 && (
                  <g>
                    <line x1={L.plan.x} y1={pyS} x2={xSt} y2={pyS} stroke="#111110" strokeWidth={0.7 * t.ep} strokeDasharray="5 4" />
                    <line x1={xSt} y1={L.plan.y} x2={xSt} y2={pyS} stroke="#111110" strokeWidth={0.7 * t.ep} strokeDasharray="5 4" />
                    <Txt x={L.plan.x + 8} y={t.compact ? pyS + t.lab + 5 : pyS - 7} taille={t.lab} gras={600} fond chiffres>
                      {degres(stationVQ.lat, "lat")}
                    </Txt>
                    {/* masquée si la note de référence horizontale occupe la place */}
                    {!(etape >= 6 && L.plan.x + 28 + 21 * t.min * 0.76 > xSt - 6) && (
                      <Txt x={xSt + 8} y={L.plan.y + t.lab + 6} taille={t.lab} gras={600} fond chiffres>
                        {degres(stationVQ.lon, "lon")}
                      </Txt>
                    )}
                  </g>
                )}
                {/* trait de coupe : il a la longueur réelle de la coupe dessinée dessous */}
                <line x1={xPlanCoupe(mGauche)} y1={pyS} x2={xPlanCoupe(mDroite)} y2={pyS} stroke="#b3261a" strokeWidth={1.3 * t.ep} strokeDasharray="12 4 2 4" />
                <RepereCoupe x={xPlanCoupe(mGauche)} y={pyS} lettre="A" t={t} />
                <RepereCoupe x={xPlanCoupe(mDroite)} y={pyS} lettre="A′" t={t} />
                <circle cx={xSt} cy={pyS} r={4.6 * t.ep} fill="#f6f4ec" stroke="#111110" strokeWidth={1.8 * t.ep} />
                {L.plan.x + L.plan.w - xSt > t.lab * 13 ? (
                  <g>
                    <path d={`M${xSt + 4} ${pyS + 4}L${xSt + 30} ${pyS + 30 + t.min * 0.2}H${xSt + 42}`} fill="none" stroke="#111110" strokeWidth={0.8 * t.ep} />
                    <Cap x={xSt + 47} y={pyS + 30 + t.min * 0.55} taille={t.lab} gras={600} fond="eau">
                      Station
                    </Cap>
                    <Cap x={xSt + 47} y={pyS + 30 + t.min * 0.55 + t.lab * 1.25} taille={t.lab} gras={600} fond="eau">
                      Vieux-Québec
                    </Cap>
                  </g>
                ) : (
                  <g>
                    <path d={`M${xSt - 4} ${pyS + 4}L${xSt - 22} ${pyS + 30 + t.min * 0.2}H${xSt - 30}`} fill="none" stroke="#111110" strokeWidth={0.8 * t.ep} />
                    <Cap x={xSt - 34} y={pyS + 30 + t.min * 0.55} taille={t.lab} gras={600} ancre="end" fond>
                      Station
                    </Cap>
                    <Cap x={xSt - 34} y={pyS + 30 + t.min * 0.55 + t.lab * 1.25} taille={t.lab} gras={600} ancre="end" fond>
                      Vieux-Québec
                    </Cap>
                  </g>
                )}
                {!t.compact && L.plan.x + L.plan.w - xSt > t.lab * 15 && (
                  <Cap x={L.plan.x + L.plan.w - 14} y={L.plan.y + L.plan.h - 14} taille={t.min} ancre="end" gras={400} fond="eau">
                    Fleuve Saint-Laurent
                  </Cap>
                )}
              </g>
              <rect x={L.plan.x} y={L.plan.y} width={L.plan.w} height={L.plan.h} fill="none" stroke="#111110" strokeWidth={1.3 * t.ep} />
              <Nord x={L.plan.x + L.plan.w - t.min * 1.6} y={L.plan.y + t.min * 2.7} r={t.min * 0.72} t={t} />
              {etape >= 5 && (
                <g>
                  {lats.map((g) => (
                    <g key={g.lat}>
                      <line x1={L.plan.x - 6} y1={g.y} x2={L.plan.x} y2={g.y} stroke="#111110" strokeWidth={1} />
                      <text x={L.plan.x - 9} y={g.y + t.min * 0.34} fontSize={t.min} textAnchor="end" className="geo-chiffres">
                        {nb(g.lat, 3)}°
                      </text>
                    </g>
                  ))}
                  {lons.map((g, i) => (
                    <g key={g.lon}>
                      <line x1={g.x} y1={L.plan.y - 6} x2={g.x} y2={L.plan.y} stroke="#111110" strokeWidth={1} />
                      {i % 2 === 0 && (
                        <text x={g.x} y={L.plan.y - 9} fontSize={t.min} textAnchor="middle" className="geo-chiffres">
                          {nb(Math.abs(g.lon), 3)}°
                        </text>
                      )}
                    </g>
                  ))}
                </g>
              )}
              {etape >= 6 && (
                <>
                  <Note x={L.plan.x + 8} y={L.plan.y + 8} lignes={["Référence horizontale", "NAD83 (SCRS) · EPSG:4617"]} t={t} n={B ? 7 : undefined} actif={etape === 6} />
                </>
              )}
              <TitreVue x={L.plan.x} y={L.plan.y + L.plan.h + t.cote + 12} titre="Plan de situation" sous={t.compact ? "Vieux-Port de Québec" : "Vieux-Port de Québec · fond OpenStreetMap"} t={t} />
              <EchelleGraphique x={L.plan.x + L.plan.w} y={L.plan.y + L.plan.h + t.min + 16} pxParUnite={kPlan} pas={50} n={2} unite="m" t={t} droite />
              {B && <Bulle x={L.plan.x + 17 * t.cote * 0.78 + t.min * 1.6} y={L.plan.y + L.plan.h + t.cote + 6} n={5} t={t} actif={etape === 4} />}
              {B && etape >= 5 && <Bulle x={L.plan.x + 8 + t.lab * 7.6} y={pyS - 7 - t.lab * 0.36} n={6} t={t} actif={etape === 5} />}
            </g>
          )}

          {/* ═══════════ LIGNE DE RAPPEL : du point du plan à l’échelle de la coupe */}
          {etape >= 5 && (
            <g>
              <line x1={xSt} y1={pyS + 6} x2={xSt} y2={zy(7)} stroke="#111110" strokeWidth={0.8 * t.ep} strokeDasharray="6 4" />
              <Txt x={xSt + 9} y={zy(QUAI) - t.min * 2.6} taille={t.min} fond>
                ligne de rappel
              </Txt>
            </g>
          )}

          {/* ═══════════ COUPE A–A′ */}
          <g clipPath={`url(#cs${uid})`}>
            {etape >= 2 && (
              <g>
                <path d={eauD} fill="#6a9bbb" />
                <path d={terrainD} fill={`url(#h${uid})`} />
                <path d={`M0 ${zy(QUAI)}H${sx(-MUR)}`} stroke="#111110" strokeWidth={2.8 * t.ep} fill="none" />
                <path d={fondD} stroke="#111110" strokeWidth={2.8 * t.ep} fill="none" strokeLinejoin="round" />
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
                <line x1={sx(0.44)} y1={zy(niveau)} x2={Wd} y2={zy(niveau)} stroke="#111110" strokeWidth={1.1 * t.ep} />
                <g transform={`translate(${sx(t.compact ? 9.4 : 20)} ${zy(niveau)})`}>
                  <path d="M0 0 L-6.5 -10.5 L6.5 -10.5 Z" fill="#f6f4ec" stroke="#111110" strokeWidth={1.2} />
                  <path d="M-6 4.5 H6 M-3.6 8.5 H3.6" stroke="#111110" strokeWidth={1.1} />
                </g>
              </g>
            )}
            {etape >= 3 && (
              <g>
                <line x1={sx(0.6)} y1={zy(MAREE.pleineMer)} x2={Wd} y2={zy(MAREE.pleineMer)} stroke="#111110" strokeWidth={0.8 * t.ep} strokeDasharray="7 4" />
                <line x1={sx(0.6)} y1={zy(MAREE.basseMer)} x2={Wd} y2={zy(MAREE.basseMer)} stroke="#111110" strokeWidth={0.8 * t.ep} strokeDasharray="7 4" />
                <Txt x={Wd - 8} y={zy(MAREE.pleineMer) - 8} taille={t.min} ancre="end" fond chiffres>
                  {t.compact ? "PM" : "pleine mer"} {nb(MAREE.pleineMer, 2)}{INSEC}m{t.compact ? "" : ` · ${heureTexte(MAREE.heurePleineMer)}`}
                </Txt>
                <Txt x={Wd - 8} y={zy(MAREE.basseMer) - 8} taille={t.min} ancre="end" fond="eau" chiffres>
                  {t.compact ? "BM" : "basse mer"} {nb(MAREE.basseMer, 2)}{INSEC}m{t.compact ? "" : ` · ${heureTexte(MAREE.heurePleineMer + 6.21)}`}
                </Txt>
                <Txt x={sx(t.compact ? 9.4 : 20) + 13} y={zy(niveau) - 11 - (Math.abs(niveau - MAREE.pleineMer) < 0.7 ? t.min * 1.5 : 0)} taille={t.lab} gras={600} fond chiffres>
                  {heureTexte(heure)}
                </Txt>
              </g>
            )}
            {/* zéro des cartes : trait d’axe */}
            {etape >= 2 && (
              <g>
                <line x1={0} y1={zy(0)} x2={Wd} y2={zy(0)} stroke="#111110" strokeWidth={1 * t.ep} strokeDasharray="16 4 2 4" />
                <Cap x={8} y={zy(0) - 7} taille={t.min} gras={600} fond>
                  Zéro des cartes
                </Cap>
              </g>
            )}
            {etape >= 6 && (
              <>
                <Note x={8} y={zy(0) + 9} lignes={t.compact ? ["Réf. verticale", "zéro des cartes"] : ["Référence verticale", "hauteurs comptées depuis", "le zéro des cartes"]} t={t} n={B ? 7 : undefined} actif={etape === 6} />
              </>
            )}
          </g>

          {/* la cote : d’abord une ligne sans extrémités, puis une mesure */}
          {etape === 0 ? (
            <g>
              <line x1={xCote} y1={L.sec.y0 - (t.compact ? 0 : L.H * 0.3)} x2={xCote} y2={yBas} stroke="#111110" strokeWidth={1.5 * t.ep} />
              <line x1={xCote} y1={L.sec.y0 - (t.compact ? 0 : L.H * 0.3) - 46} x2={xCote} y2={L.sec.y0 - (t.compact ? 0 : L.H * 0.3)} stroke="#111110" strokeWidth={1.5 * t.ep} strokeDasharray="2 6" />
              <line x1={xCote} y1={yBas} x2={xCote} y2={yBas + 40} stroke="#111110" strokeWidth={1.5 * t.ep} strokeDasharray="2 6" />
              <text x={xCote + t.hero * 0.45} y={yMilieu + t.hero * 0.62} fontSize={t.hero * 1.75} fontWeight={400} className="geo-chiffres">{cotePrincipale}</text>
            </g>
          ) : (
            <Cote x1={xCote} y1={zy(0)} x2={xCote} y2={zy(niveau)} texte={cotePrincipale} t={t} taille={etape === 1 ? t.hero * 1.75 : t.hero} gras={etape === 1 ? 400 : 500} ecartTexte={t.hero * (etape === 1 ? 0.45 : 0.3)} lourd halo={surEau ? "eau" : "carton"} />
          )}
          {B && <Bulle x={xCote - t.min * 1.5} y={yMilieu} n={1} t={t} actif={etape === 0} />}
          {B && etape >= 1 && <Bulle x={xCote - t.min * 1.5} y={zy(niveau) + t.min * 1.6} n={2} t={t} actif={etape === 1} />}
          {B && etape >= 2 && <Bulle x={sx(0.44) + t.min * 1.3} y={zy(6.35)} n={3} t={t} actif={etape === 2} />}
          {B && etape >= 3 && <Bulle x={sx(t.compact ? 10.5 : 20) - t.min * 1.5} y={zy(niveau) - t.min * 1.9} n={4} t={t} actif={etape === 3} />}

          {/* titre de la coupe, repères A et A′, échelle */}
          {etape >= 2 && (
            <>
              <TitreVue x={0} y={yBas + t.cote + 12} titre="Coupe A–A′" sous={t.compact ? "schématique · niveaux d’eau à l’échelle" : "coupe schématique : quai et fond non relevés · niveaux d’eau à l’échelle"} t={t} />
              <EchelleGraphique x={Wd - 2} y={yBas + t.min + 16} pxParUnite={s} pas={1} n={5} unite="m" t={t} droite />
            </>
          )}
          {etape === 1 && <EchelleGraphique x={Wd - 2} y={yBas + t.min + 16} pxParUnite={s} pas={1} n={5} unite="m" t={t} droite />}
          {etape >= 4 && (
            <>
              <Cap x={4} y={zy(ZMAX) + t.cote} taille={t.cote} gras={600}>A</Cap>
              <Cap x={Wd - 4} y={zy(ZMAX) + t.cote} taille={t.cote} gras={600} ancre="end">A′</Cap>
            </>
          )}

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
              <TitreVue x={L.axo.x} y={L.axo.y + L.axo.h - hTitre + t.cote + 12} titre="Axonométrie" sous={`cinq stations, ${heureTexte(7.5)} · hauteurs d’eau exagérées`} t={t} />
              {B && <Bulle x={L.axo.x + t.cote * 9.6} y={L.axo.y + L.axo.h - hTitre + t.cote + 6} n={8} t={t} actif={etape === 7} />}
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
