/**
 * Salle 3 — « De quoi est faite une carte ? »
 * Cinq plaques empilées en projection oblique. Chaque poignée retire ou repose une plaque ;
 * un grand interrupteur écrase la pile en carte vue de dessus ; une sonde traverse toutes
 * les plaques au même endroit.
 */
import { useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { COUCHES, distanceLisible, metres, nb, type CoucheId } from "../../core/content";
import { REGION, altitude, cellule, chemin, cheminEau, grilleRelief, lieuProche, planEau, region, routeProche, stationProche, stationVQ, stations, vue } from "../../core/geo";
import { pasClavier, useAnime, useCouches, useGlisser } from "../../core/hooks";
import { Cartel } from "./commun";
import { lerp } from "./plan";

// Géométrie de la pile (unités du viewBox).
const PW = 300, PH = 200; // une plaque = la carte de la région
const SK = 0.5, SY = 0.42; // projection oblique : glissement et écrasement
const DZ = 72; // écart vertical entre deux plaques
const W = PW + SK * PH, H = SY * PH + 4 * DZ;
const S = W / PW; // agrandissement en vue de dessus
const F_PLAT = (H - S * PH) / 2;
const M = 8; // marge du viewBox

interface Mat { a: number; c: number; d: number; e: number; f: number }
/** Transformation de la plaque de rang i ; t = 0 éclatée, t = 1 vue de dessus ; p = 1 plaque retirée. */
function matrice(i: number, t: number, p = 0): Mat {
  return { a: lerp(1, S, t), c: lerp(-SK, 0, t), d: lerp(SY, S, t), e: lerp(SK * PH, 0, t) + 56 * p * (1 - t), f: lerp((4 - i) * DZ, F_PLAT, t) };
}
const applique = (m: Mat, x: number, y: number): [number, number] => [m.a * x + m.c * y + m.e, m.d * y + m.f];
const inverse = (m: Mat, X: number, Y: number): [number, number] => {
  const y = (Y - m.f) / m.d;
  return [(X - m.e - m.c * y) / m.a, y];
};
const svgMat = (m: Mat) => `matrix(${m.a} 0 ${m.c} ${m.d} ${m.e} ${m.f})`;

const GEOMETRIE: Record<string, string> = { cellules: "cellules", polygones: "polygones et lignes", lignes: "lignes", points: "points" };
const GRIS = ["#ffffff", "#ededed", "#d9d9d9", "#bdbdbd", "#9c9c9c", "#7a7a7a"];
const classe = (h: number) => (h < 10 ? 0 : h < 75 ? 1 : h < 150 ? 2 : h < 300 ? 3 : h < 450 ? 4 : 5);

/** Une plaque : glisse hors de la pile quand elle est retirée. */
function Plaque({ rang, t, visible, children, fond }: { rang: number; t: number; visible: boolean; fond: boolean; children: ReactNode }) {
  const p = useAnime(visible ? 0 : 1, 0.2);
  if (p > 0.995) return null;
  return (
    <g transform={svgMat(matrice(rang, t, p))} opacity={1 - p}>
      {fond && <rect width={PW} height={PH} fill="#fff" fillOpacity={0.94 * (1 - t)} />}
      {children}
      <rect width={PW} height={PH} className="d-musee__plaque-bord" strokeOpacity={Math.max(0, 1 - t * 1.4)} />
    </g>
  );
}

export function Salle3() {
  const { etat, basculer } = useCouches();
  const [dessus, setDessus] = useState(false);
  const [choisie, setChoisie] = useState<CoucheId>("stations");
  const [sonde, setSonde] = useState({ E: stationVQ.x, N: stationVQ.y });
  const t = useAnime(dessus ? 1 : 0, 0.16);
  const svg = useRef<SVGSVGElement>(null);
  const idLecture = useId();

  // Contenu statique des cinq plaques, dessiné une fois.
  const v = useMemo(() => vue(REGION, PW, PH), []);
  const dessin = useMemo(() => {
    const g = grilleRelief(4);
    const c = document.createElement("canvas");
    c.width = g.nx;
    c.height = g.ny;
    const ctx = c.getContext("2d")!;
    for (let j = 0; j < g.ny; j++)
      for (let i = 0; i < g.nx; i++) {
        ctx.fillStyle = GRIS[classe(g.v[j * g.nx + i])];
        ctx.fillRect(i, j, 1, 1);
      }
    return {
      relief: c.toDataURL(),
      eau: cheminEau(v),
      rivieres: chemin(region.rivieres.filter((r) => r.nom).flatMap((r) => r.lignes), v),
      autoroutes: chemin(region.routes.filter((r) => r.classe === "autoroute" && r.ref).flatMap((r) => r.lignes), v),
      principales: chemin(region.routes.filter((r) => r.classe === "principale").flatMap((r) => r.lignes), v),
      lieux: region.lieux.filter((l) => l.rang <= 3).map((l) => ({ nom: l.nom, x: v.x(l.x), y: v.y(l.y), r: l.rang === 1 ? 9 : l.rang === 2 ? 7 : 4.2 })),
      stations: stations.map((s) => ({ id: s.id, x: v.x(s.x), y: v.y(s.y) })),
    };
  }, [v]);

  const contenu: Record<CoucheId, ReactNode> = useMemo(
    () => ({
      relief: <image href={dessin.relief} width={PW} height={PH} preserveAspectRatio="none" className="d-musee__c-relief" />,
      eau: (
        <>
          <path d={dessin.eau} fillRule="evenodd" className="d-musee__c-eau" />
          <path d={dessin.rivieres} className="d-musee__c-riviere" />
        </>
      ),
      routes: (
        <>
          <path d={dessin.principales + dessin.autoroutes} className="d-musee__c-route-fond" />
          <path d={dessin.principales} className="d-musee__c-route" />
          <path d={dessin.autoroutes} className="d-musee__c-route d-musee__c-route--auto" />
        </>
      ),
      lieux: (
        <>
          {dessin.lieux.map((l) => (
            <circle key={l.nom} cx={l.x} cy={l.y} r={l.r} className="d-musee__c-lieu" />
          ))}
        </>
      ),
      stations: (
        <>
          {dessin.stations.map((s) => (
            <g key={s.id}>
              <circle cx={s.x} cy={s.y} r="9" className="d-musee__c-station" />
              <circle cx={s.x} cy={s.y} r="2.6" className="d-musee__c-station-coeur" />
            </g>
          ))}
        </>
      ),
    }),
    [dessin],
  );

  // La sonde : même position (E, N) sur toutes les plaques.
  const sx = v.x(sonde.E), sy = v.y(sonde.N);
  const visibles = COUCHES.map((c, i) => ({ c, i })).filter(({ c }) => etat[c.id].visible);
  const rangHaut = visibles.length ? visibles[visibles.length - 1].i : 0;
  const rangBas = visibles.length ? visibles[0].i : 0;
  const [hx, hy] = applique(matrice(rangHaut, t), sx, sy);
  const [, byy] = applique(matrice(rangBas, t), sx, sy);

  function placer(clientX: number, clientY: number, rangs: number[]) {
    const el = svg.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const X = ((clientX - r.left) / r.width) * (W + 2 * M) - M;
    const Y = ((clientY - r.top) / r.height) * (H + 2 * M) - M;
    for (const i of rangs) {
      const [x, y] = inverse(matrice(i, t), X, Y);
      const dedans = x >= 0 && x <= PW && y >= 0 && y <= PH;
      if (dedans || rangs.length === 1) {
        const q = v.inv(Math.max(0, Math.min(PW, x)), Math.max(0, Math.min(PH, y)));
        setSonde({ E: q.E, N: q.N });
        return;
      }
    }
  }
  const glisser = useGlisser(({ x, y }) => placer(x, y, [rangHaut]));
  function clavierSonde(e: KeyboardEvent) {
    const d = pasClavier(e, 600);
    if (!d) return;
    e.preventDefault();
    setSonde((s) => ({
      E: Math.max(REGION.xmin, Math.min(REGION.xmax, s.E + d.dx)),
      N: Math.max(REGION.ymin, Math.min(REGION.ymax, s.N - d.dy)),
    }));
  }

  // Lecture sous la sonde, plaque par plaque.
  const lecture = useMemo(() => {
    const { E, N } = sonde;
    const alt = altitude(E, N) ?? cellule(E, N)?.altitude ?? null;
    const eau = planEau(E, N);
    const route = routeProche(E, N);
    const lieu = lieuProche(E, N, 3);
    const st = stationProche(E, N);
    return {
      relief: alt == null ? "hors de la grille" : `altitude de ${nb(Math.round(alt))} m`,
      eau: eau ? `dans l’eau — ${eau.nom ?? "plan d’eau"}` : "sur la terre ferme",
      routes: route ? `${route.route.classe === "autoroute" ? route.route.nom : "une route principale"}, à ${distanceLisible(route.distance)}` : "aucune route",
      lieux: `${lieu.lieu.nom}, à ${distanceLisible(lieu.distance)}`,
      stations: `${st.station.nom} : ${nb(st.station.niveau, 2)} m, à ${distanceLisible(st.distance)}`,
    } as Record<CoucheId, string>;
  }, [sonde]);

  const fiche = COUCHES.find((c) => c.id === choisie)!;
  const rangFiche = COUCHES.findIndex((c) => c.id === choisie);

  return (
    <>
      <div className="d-musee__gauche">
        <h2 className="d-musee__question d-musee__question--3">
          <span>De quoi</span>
          <span>est faite</span>
          <span>une carte ?</span>
        </h2>
        <Cartel numero={`3.${rangFiche + 1}`} titre={fiche.nom} note={`Mode ${fiche.modele} · ${GEOMETRIE[fiche.geometrie]} · ${nb(fiche.nb)} ${fiche.unite}`}>
          {fiche.description}
        </Cartel>
      </div>

      <div className="d-musee__mur d-musee__mur--3">
        <div className={"d-musee__pile" + (dessus ? " d-musee__pile--plat" : "")}>
          <div className="d-musee__pile-dessin">
            <svg
              ref={svg}
              viewBox={`${-M} ${-M} ${W + 2 * M} ${H + 2 * M}`}
              role="img"
              aria-label={`${dessus ? "Carte vue de dessus" : "Pile éclatée de cinq plaques"}. Plaques posées : ${visibles.map(({ c }) => c.nom).join(", ") || "aucune"}.`}
              onPointerDown={(e) => placer(e.clientX, e.clientY, visibles.map(({ i }) => i).reverse())}
            >
              {/* le socle : toujours là */}
              <g transform={svgMat(matrice(0, t))}>
                <rect width={PW} height={PH} className="d-musee__socle" />
              </g>
              {COUCHES.map((c, i) => (
                <Plaque key={c.id} rang={i} t={t} visible={etat[c.id].visible} fond={i > 0}>
                  {contenu[c.id]}
                </Plaque>
              ))}
              {/* tiges vers les poignées */}
              {t < 0.98 &&
                COUCHES.map((c, i) => {
                  const [x, y] = applique(matrice(i, 0), PW, PH / 2);
                  return <line key={c.id} x1={x + 3} y1={y} x2={W + M} y2={y} className="d-musee__tige" opacity={(1 - t) * (etat[c.id].visible ? 1 : 0.3)} />;
                })}
              {/* la sonde : une tige verticale, un repère sur chaque plaque posée */}
              {visibles.length > 1 && t < 0.98 && <line x1={hx} y1={hy} x2={hx} y2={byy} className="d-musee__sonde-tige" opacity={1 - t} />}
              {visibles.map(({ c, i }) => {
                const [x, y] = applique(matrice(i, t), sx, sy);
                return i === rangHaut ? null : <circle key={c.id} cx={x} cy={y} r="5" className="d-musee__sonde-repere" opacity={1 - t} />;
              })}
            </svg>
            <button
              className="d-musee__sonde"
              style={{ left: `${((hx + M) / (W + 2 * M)) * 100}%`, top: `${((hy + M) / (H + 2 * M)) * 100}%` }}
              aria-label="Sonde. Déplacez-la avec les flèches ; Maj pour aller plus vite."
              aria-describedby={idLecture}
              onKeyDown={clavierSonde}
              {...{ onPointerDown: glisser.onPointerDown, onPointerMove: glisser.onPointerMove, onPointerUp: glisser.onPointerUp, onPointerCancel: glisser.onPointerCancel }}
            >
              <span aria-hidden="true" />
            </button>
          </div>

          <ol className="d-musee__poignees" aria-label="Les cinq plaques, de haut en bas">
            {COUCHES.map((c, i) => ({ c, i }))
              .reverse()
              .map(({ c, i }) => {
              const cy = (4 - i) * DZ + (SY * PH) / 2;
              const on = etat[c.id].visible;
              return (
                <li key={c.id} style={{ top: `${((cy + M) / (H + 2 * M)) * 100}%` }}>
                  <button
                    className="d-musee__poignee"
                    aria-pressed={on}
                    data-choisie={choisie === c.id || undefined}
                    onClick={() => {
                      basculer(c.id);
                      setChoisie(c.id);
                    }}
                    onFocus={() => setChoisie(c.id)}
                    onPointerEnter={() => setChoisie(c.id)}
                  >
                    <span className="d-musee__poignee-prise" aria-hidden="true" />
                    <span className="d-musee__poignee-txt">
                      <b>{c.nom}</b>
                      <small>
                        {GEOMETRIE[c.geometrie]} — {on ? "posée" : "retirée"}
                      </small>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      <div className="d-musee__pupitre d-musee__pupitre--3">
        <div className="d-musee__bascule-bloc">
          <button className="d-musee__bascule" role="switch" aria-checked={dessus} onClick={() => setDessus((d) => !d)} aria-label="Vue de dessus">
            <i aria-hidden="true" />
            <span className="d-musee__bascule-noms" aria-hidden="true">
              <span data-actif={!dessus || undefined}>Vue éclatée</span>
              <span data-actif={dessus || undefined}>Vue de dessus</span>
            </span>
          </button>
        </div>
        <div className="d-musee__lecture" id={idLecture} aria-live="polite">
          <p className="d-musee__pupitre-titre">
            Sous la sonde <span>— {metres(Math.round(sonde.E))} E · {metres(Math.round(sonde.N))} N</span>
          </p>
          <dl>
            {COUCHES.slice()
              .reverse()
              .map((c) => (
                <div key={c.id} data-retiree={!etat[c.id].visible || undefined}>
                  <dt>{c.nom}</dt>
                  <dd>{etat[c.id].visible ? lecture[c.id] : "plaque retirée"}</dd>
                </div>
              ))}
          </dl>
        </div>
      </div>
    </>
  );
}
