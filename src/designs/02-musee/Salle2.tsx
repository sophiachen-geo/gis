/**
 * Salle 2 — « Mêmes coordonnées. Même endroit ? »
 * On répond d’abord (OUI / NON), puis le plan au sol tranche : deux épingles,
 * un sélecteur à trois positions pour le système de l’équipe B, un levier pour reculer.
 */
import { useId, useMemo, useRef, useState } from "react";
import { COORD, LECTURES, NOTIONS_SCR, distanceLisible, lectures, metres, nb, type LectureId } from "../../core/content";
import { SCR } from "../../core/geodesy";
import { PORT, REGION, cadre, interpolerEmprise, port, region } from "../../core/geo";
import { Cartel } from "./commun";
import { cheminLocal, mesureDuCorps, typo } from "./plan";

const W = 880, H = 424;
const CHOIX: { id: LectureId; l1: string; l2: string }[] = [
  { id: "A", l1: "NAD83", l2: "UTM 19N" },
  { id: "B", l1: "NAD27", l2: "UTM 19N" },
  { id: "C", l1: "NAD83", l2: "MTM 7" },
];
const BARRES = [50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000];

function Epingle({ x, y, lettre, cote, pleine }: { x: number; y: number; lettre: string; cote: -1 | 1; pleine: boolean }) {
  const hx = x + cote * 40, hy = y - 86;
  return (
    <g>
      <line x1={x} y1={y} x2={hx} y2={hy} stroke="#fff" strokeWidth="15" strokeLinecap="round" />
      <line x1={x} y1={y} x2={hx} y2={hy} stroke="#111" strokeWidth="7" strokeLinecap="round" />
      <circle cx={x} cy={y} r="8" fill="#111" stroke="#fff" strokeWidth="4" />
      <circle cx={hx} cy={hy} r="34" fill={pleine ? "#111" : "#fff"} stroke={pleine ? "#fff" : "#111"} strokeWidth="7" />
      <text x={hx} y={hy + 15} textAnchor="middle" className="d-musee__epingle-lettre" fill={pleine ? "#fff" : "#111"}>
        {lettre}
      </text>
    </g>
  );
}

export function Salle2() {
  const uid = useId().replace(/:/g, "");
  const [prediction, setPrediction] = useState<null | "oui" | "non">(null);
  const [choix, setChoix] = useState<LectureId>("B");
  const [recul, setRecul] = useState(0); // 0 = le quai, 100 = la région
  const radios = useRef<Partial<Record<LectureId, HTMLButtonElement | null>>>({});

  const L = useMemo(() => lectures(), []);
  const A = L.A, B = L[choix];
  const O = A; // origine locale du dessin

  // Géométries en coordonnées locales, calculées une seule fois.
  const geo = useMemo(
    () => ({
      eauPort: port.eau.map((p) => cheminLocal(p, O.x, O.y, true, 1)).join(""),
      bati: cheminLocal(port.batiments, O.x, O.y, true, 1),
      // À l’échelle de la région : le fleuve et les grands lacs seulement.
      eauRegion: region.eau
        .filter((p, i) => i === 0 || (p.km2 >= 3 && !!p.nom?.startsWith("Lac")))
        .map((p) => cheminLocal(p.anneaux, O.x, O.y, true))
        .join(""),
      port: { x: PORT.xmin - O.x, y: O.y - PORT.ymax, w: PORT.xmax - PORT.xmin, h: PORT.ymax - PORT.ymin },
    }),
    [O.x, O.y],
  );
  const bornes = useMemo(
    () => ({
      quai: cadre({ x: (L.A.x + L.B.x) / 2, y: (L.A.y + L.B.y) / 2 + 40 }, 980, W / H),
      // Toute la largeur de la région (le fond de carte s’arrête là).
      large: cadre({ x: (REGION.xmin + REGION.xmax) / 2, y: (REGION.ymin + REGION.ymax) / 2 }, REGION.xmax - REGION.xmin, W / H),
    }),
    [L],
  );
  const e = interpolerEmprise(bornes.quai, bornes.large, recul / 100);
  const largeurM = e.xmax - e.xmin;
  const largeurTxt = largeurM < 1000 ? `${nb(Math.round(largeurM / 10) * 10)} m` : `${nb(largeurM / 1000, largeurM < 10000 ? 1 : 0)} km`;
  const k = W / largeurM;
  const cx = (e.xmin + e.xmax) / 2, cy = (e.ymin + e.ymax) / 2;
  const ecran = (x: number, y: number): [number, number] => [W / 2 + (x - cx) * k, H / 2 + (cy - y) * k];
  const [ax, ay] = ecran(A.x, A.y);
  const [bx, by] = ecran(B.x, B.y);
  const bDehors = bx < -20 || bx > W + 20 || by < -20 || by > H + 20;
  const ecartPx = Math.hypot(bx - ax, by - ay);
  const barre = BARRES.find((b) => b * k >= 110) ?? 20000;
  const detail = largeurM < 4200;
  // Le trait de rive s’efface en reculant : à l’échelle de la région il noierait les rivières.
  const trait = Math.max(0, Math.min(3, 3 * (1 - (largeurM - 2500) / 9000)));

  const corps = mesureDuCorps(B.ecart);
  const scrB = SCR[B.scr];
  const def = LECTURES.find((l) => l.id === choix)!;
  const cartel =
    choix === "B"
      ? { titre: def.titre, txt: NOTIONS_SCR.referentiel }
      : choix === "C"
        ? { titre: def.titre, txt: NOTIONS_SCR.projection }
        : { titre: "Le même système des deux côtés", txt: NOTIONS_SCR.sig };

  const ecartTxt = distanceLisible(B.ecart);
  const verdict =
    choix === "A"
      ? "Même système : même endroit. C’est le seul cas où la réponse est OUI."
      : prediction === "oui"
        ? `Vous aviez répondu OUI. Eh non : les mêmes chiffres tombent à ${ecartTxt} l’un de l’autre.`
        : `Vous aviez répondu NON. Bien vu : les mêmes chiffres tombent à ${ecartTxt} l’un de l’autre.`;

  function choisir(dir: 1 | -1) {
    const i = CHOIX.findIndex((c) => c.id === choix);
    const id = CHOIX[(i + dir + CHOIX.length) % CHOIX.length].id;
    setChoix(id);
    radios.current[id]?.focus();
  }

  return (
    <>
      <div className="d-musee__gauche">
        <h2 className="d-musee__question d-musee__question--2">
          <span>Mêmes</span>
          <span>coordonnées.</span>
          <span>Même</span>
          <span>endroit ?</span>
        </h2>
        <p className="d-musee__chiffres" aria-label={`Les coordonnées : abscisse ${metres(COORD.E)}, ordonnée ${metres(COORD.N)}`}>
          <span>
            <i>E</i>
            {nb(COORD.E)} m
          </span>
          <span>
            <i>N</i>
            {nb(COORD.N)} m
          </span>
        </p>
        {prediction ? (
          <Cartel numero={`2.${CHOIX.findIndex((c) => c.id === choix) + 1}`} titre={cartel.titre}>
            {cartel.txt}
          </Cartel>
        ) : (
          <Cartel numero="2.0" titre="Deux équipes, les mêmes chiffres">
            L’équipe A lit ces coordonnées dans le système NAD83. L’équipe B les lit sur une carte plus ancienne, en NAD27. Chacune plante son épingle. Avant de regarder : répondez.
          </Cartel>
        )}
      </div>

      {!prediction ? (
        <div className="d-musee__mur d-musee__mur--vote">
          <p className="d-musee__consigne d-musee__consigne--vote">Votre réponse, à main levée</p>
          <div className="d-musee__vote" role="group" aria-label="Les deux équipes arrivent-elles au même endroit ?">
            <button className="d-musee__vote-btn" onClick={() => setPrediction("oui")}>
              OUI
              <small>même endroit</small>
            </button>
            <button className="d-musee__vote-btn d-musee__vote-btn--non" onClick={() => setPrediction("non")}>
              NON
              <small>deux endroits</small>
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="d-musee__mur d-musee__mur--2">
            <div className="d-musee__plaque d-musee__plaque--plan">
              <svg
                viewBox={`0 0 ${W} ${H}`}
                role="img"
                aria-label={`Plan au sol, large de ${largeurTxt}. Épingle A : ${SCR.UTM19_NAD83.court}. Épingle B : ${scrB.court}, à ${ecartTxt} de A${bDehors ? ", hors du plan" : ""}.`}
              >
                <defs>
                  <clipPath id={`${uid}-dedans`}>
                    <rect x={geo.port.x} y={geo.port.y} width={geo.port.w} height={geo.port.h} />
                  </clipPath>
                  <clipPath id={`${uid}-dehors`}>
                    <path
                      clipRule="evenodd"
                      d={`M-200000 -200000H200000V200000H-200000Z M${geo.port.x} ${geo.port.y}h${geo.port.w}v${geo.port.h}h${-geo.port.w}Z`}
                    />
                  </clipPath>
                </defs>
                <g transform={`translate(${W / 2} ${H / 2}) scale(${k}) translate(${-(cx - O.x)} ${-(O.y - cy)})`}>
                  {detail && <path d={geo.bati} className="d-musee__bati" style={{ opacity: Math.min(1, (4200 - largeurM) / 1500) }} />}
                  <path d={geo.eauRegion} className="d-musee__eau" style={{ strokeWidth: trait }} fillRule="evenodd" clipPath={`url(#${uid}-dehors)`} />
                  <path d={geo.eauPort} className="d-musee__eau" style={{ strokeWidth: trait }} fillRule="evenodd" clipPath={`url(#${uid}-dedans)`} />
                </g>

                {/* trait entre les deux épingles */}
                {!bDehors && ecartPx > 30 && (
                  <>
                    <line x1={ax} y1={ay} x2={bx} y2={by} stroke="#fff" strokeWidth="12" strokeLinecap="round" />
                    <line x1={ax} y1={ay} x2={bx} y2={by} stroke="#111" strokeWidth="5" strokeDasharray="2 13" strokeLinecap="round" />
                  </>
                )}
                {bDehors ? (
                  (() => {
                    const px = Math.max(70, Math.min(W - 70, bx)), py = Math.max(70, Math.min(H - 70, by));
                    const ang = (Math.atan2(by - ay, bx - ax) * 180) / Math.PI;
                    return (
                      <g>
                        <line x1={ax} y1={ay} x2={px} y2={py} stroke="#fff" strokeWidth="12" strokeLinecap="round" />
                        <line x1={ax} y1={ay} x2={px} y2={py} stroke="#111" strokeWidth="5" strokeDasharray="2 13" strokeLinecap="round" />
                        <g transform={`translate(${px} ${py}) rotate(${ang})`}>
                          <path d="M-34 -30 L34 0 L-34 30 Z" fill="#fff" stroke="#111" strokeWidth="7" strokeLinejoin="round" />
                        </g>
                        <g transform={`translate(${px - 330} ${py - 92})`}>
                          <rect width="290" height="50" fill="#111" />
                          <text x="145" y="35" textAnchor="middle" className="d-musee__hors">
                            B est hors du plan
                          </text>
                        </g>
                      </g>
                    );
                  })()
                ) : (
                  <Epingle x={bx} y={by} lettre="B" cote={1} pleine={false} />
                )}
                <Epingle x={ax} y={ay} lettre="A" cote={-1} pleine />

                {/* échelle graphique */}
                <g transform={`translate(28 ${H - 30})`}>
                  <rect x="-12" y="-44" width={barre * k + 24} height="62" fill="#fff" />
                  <rect x="0" y="-8" width={barre * k} height="12" fill="#111" />
                  <text x="0" y="-18" className="d-musee__echelle">
                    {barre < 1000 ? `${barre} m` : `${barre / 1000} km`}
                  </text>
                </g>
              </svg>
            </div>

            <div className="d-musee__resultat" aria-live="polite">
              <p className="d-musee__ecart">
                <span className="d-musee__ecart-nom">Entre A et B</span>
                <b>{ecartTxt}</b>
              </p>
              <div className="d-musee__resultat-col">
                <p className="d-musee__corps">
                  {corps.texte}
                  {corps.hypothese && <small>{corps.hypothese}</small>}
                </p>
                <p className="d-musee__ou">{typo(def.ou)}</p>
              </div>
              <div className="d-musee__resultat-col">
                {recul > 55 && choix !== "A" ? (
                  <p className="d-musee__echelle-note">{choix === "C" ? `Même en reculant jusqu’à la région, B reste hors du plan : il est à ${ecartTxt} de A, et le plan n’a que ${largeurTxt} de large.` : typo(NOTIONS_SCR.echelle)}</p>
                ) : (
                  <p className="d-musee__verdict">{verdict}</p>
                )}
              </div>
            </div>
          </div>

          <div className="d-musee__pupitre d-musee__pupitre--2">
            <div className="d-musee__selecteur-bloc">
              <p id={`${uid}-sel`} className="d-musee__pupitre-titre">
                L’équipe B lit les chiffres en
              </p>
              <div
                className="d-musee__selecteur"
                role="radiogroup"
                aria-labelledby={`${uid}-sel`}
                onKeyDown={(ev) => {
                  if (ev.key === "ArrowRight" || ev.key === "ArrowDown") { choisir(1); ev.preventDefault(); }
                  else if (ev.key === "ArrowLeft" || ev.key === "ArrowUp") { choisir(-1); ev.preventDefault(); }
                }}
              >
                {CHOIX.map((c) => (
                  <button key={c.id} role="radio" aria-checked={choix === c.id} tabIndex={choix === c.id ? 0 : -1} onClick={() => setChoix(c.id)} ref={(el) => { radios.current[c.id] = el; }}>
                    <b>{c.l1}</b>
                    <span>{c.l2}</span>
                    {c.id === "A" && <small>comme A</small>}
                  </button>
                ))}
              </div>
            </div>
            <div className="d-musee__levier-bloc">
              <label htmlFor={`${uid}-recul`} className="d-musee__pupitre-titre">
                Reculer <span>— plan large de {largeurTxt}</span>
              </label>
              <div className="d-musee__levier">
                <span aria-hidden="true">le quai</span>
                <input id={`${uid}-recul`} type="range" min={0} max={100} step={1} value={recul} onChange={(ev) => setRecul(Number(ev.target.value))} aria-valuetext={`plan large de ${largeurTxt}`} />
                <span aria-hidden="true">la région</span>
              </div>
            </div>
            <div className="d-musee__touches">
              <button
                className="d-musee__touche"
                onClick={() => {
                  setPrediction(null);
                  setChoix("B");
                  setRecul(0);
                }}
              >
                Recommencer
              </button>
            </div>
          </div>
        </>
      )}
    </>
  );
}
