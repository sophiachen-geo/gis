/**
 * Salle 2 — vitrine « Documents » : « Mêmes coordonnées. Même endroit ? »
 *
 * Deux objets : une carte (un document, avec sa note de marge qui dit dans quel système elle est
 * établie) et un récepteur GNSS (un instrument, avec son réglage de système géodésique).
 * On relève les coordonnées de la station sur la carte, on les saisit dans le récepteur :
 * selon son réglage, les mêmes chiffres mènent à la station, 224 m plus loin, ou à 80,8 km.
 * On répond d’abord (OUI / NON), puis la carte tranche.
 */
import { useId, useMemo, useRef, useState } from "react";
import { COORD, LECTURES, NOTIONS_SCR, distanceLisible, lectures, metres, nb, type LectureId } from "../../core/content";
import { SCR } from "../../core/geodesy";
import { PORT, REGION, cadre, interpolerEmprise, port, region } from "../../core/geo";
import { Cartel, Objet, Teintes } from "./commun";
import { cheminLocal, mesureDuCorps, typo } from "./plan";

// La feuille : un cadre de carte et, dessous, sa marge (échelle graphique, note de système).
const W = 880, H = 438, MX = 14, MY = 14, MW = 852, MH = 356;
const CHOIX: { id: LectureId; l1: string; l2: string }[] = [
  { id: "A", l1: "NAD83", l2: "UTM 19N" },
  { id: "B", l1: "NAD27", l2: "UTM 19N" },
  { id: "C", l1: "NAD83", l2: "MTM 7" },
];
const BARRES = [50, 100, 200, 500, 1000, 2000, 5000, 10000, 20000];
const formatDe = (id: LectureId) => {
  const s = SCR[LECTURES.find((l) => l.id === id)!.scr];
  return { systeme: s.datum, format: `${s.id.startsWith("MTM") ? "MTM" : "UTM"}, fuseau ${s.projection!.fuseau}` };
};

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

/** Le récepteur : son écran affiche les chiffres saisis et, surtout, son réglage. */
function Recepteur({ choix }: { choix: LectureId }) {
  const { systeme, format } = formatDe(choix);
  return (
    <svg viewBox="0 0 220 370" role="img" aria-label={`Récepteur GNSS. Aller au point : abscisse ${metres(COORD.E)}, ordonnée ${metres(COORD.N)}. Réglage : système ${systeme}, format ${format}.`}>
      <rect x="32" y="6" width="34" height="52" rx="8" className="d-musee__boitier" />
      <rect x="12" y="44" width="196" height="318" rx="20" className="d-musee__boitier" />
      <rect x="28" y="62" width="164" height="236" className="d-musee__ecran" />
      <text x="38" y="90" className="d-musee__affichage d-musee__affichage--titre">
        ALLER AU POINT
      </text>
      <text x="38" y="126" className="d-musee__affichage">
        E
      </text>
      <text x="182" y="126" textAnchor="end" className="d-musee__affichage d-musee__affichage--chiffres">
        {nb(COORD.E)}
      </text>
      <text x="38" y="158" className="d-musee__affichage">
        N
      </text>
      <text x="182" y="158" textAnchor="end" className="d-musee__affichage d-musee__affichage--chiffres">
        {nb(COORD.N)}
      </text>
      <line x1="28" x2="192" y1="174" y2="174" className="d-musee__trait d-musee__trait--fort" />
      <text x="38" y="199" className="d-musee__affichage">
        Système
      </text>
      {/* le réglage : c’est lui que le pupitre commande */}
      <rect x="28" y="208" width="164" height="36" className="d-musee__reglage" />
      <text x="38" y="235" className="d-musee__affichage d-musee__affichage--chiffres d-musee__affichage--inverse">
        {systeme}
      </text>
      <text x="38" y="272" className="d-musee__affichage d-musee__affichage--titre">
        {format}
      </text>
      <text x="110" y="337" textAnchor="middle" className="d-musee__affichage d-musee__affichage--titre d-musee__affichage--inverse">
        RÉCEPTEUR GNSS
      </text>
    </svg>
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
      quai: cadre({ x: (L.A.x + L.B.x) / 2, y: (L.A.y + L.B.y) / 2 + 40 }, 980, MW / MH),
      // Toute la largeur de la région (le fond de carte s’arrête là).
      large: cadre({ x: (REGION.xmin + REGION.xmax) / 2, y: (REGION.ymin + REGION.ymax) / 2 }, REGION.xmax - REGION.xmin, MW / MH),
    }),
    [L],
  );
  const e = interpolerEmprise(bornes.quai, bornes.large, recul / 100);
  const largeurM = e.xmax - e.xmin;
  const largeurTxt = largeurM < 1000 ? `${nb(Math.round(largeurM / 10) * 10)} m` : `${nb(largeurM / 1000, largeurM < 10000 ? 1 : 0)} km`;
  const k = MW / largeurM;
  const cx = (e.xmin + e.xmax) / 2, cy = (e.ymin + e.ymax) / 2;
  const ecran = (x: number, y: number): [number, number] => [MW / 2 + (x - cx) * k, MH / 2 + (cy - y) * k];
  const [ax, ay] = ecran(A.x, A.y);
  const [bx, by] = ecran(B.x, B.y);
  const bDehors = bx < -20 || bx > MW + 20 || by < -20 || by > MH + 20;
  const ecartPx = Math.hypot(bx - ax, by - ay);
  const barre = BARRES.find((b) => b * k >= 110) ?? 20000;
  const detail = largeurM < 4200;
  // Le trait de rive s’efface en reculant : à l’échelle de la région il noierait les rivières.
  const trait = Math.max(0, Math.min(2.5, 2.5 * (1 - (largeurM - 2500) / 9000)));

  const revele = prediction !== null;
  const corps = mesureDuCorps(B.ecart);
  const def = LECTURES.find((l) => l.id === choix)!;
  const reglage = formatDe(choix);
  const cartel =
    choix === "B"
      ? { titre: def.titre, txt: NOTIONS_SCR.referentiel }
      : choix === "C"
        ? { titre: def.titre, txt: NOTIONS_SCR.projection }
        : { titre: "Le même système des deux côtés", txt: NOTIONS_SCR.sig };

  const ecartTxt = distanceLisible(B.ecart);
  const verdict =
    choix === "A"
      ? "Récepteur réglé comme la carte : il mène à la station. C’est le seul cas où la réponse est OUI."
      : prediction === "oui"
        ? `Vous aviez répondu OUI. Eh non : les mêmes chiffres mènent à ${ecartTxt} de la station.`
        : `Vous aviez répondu NON. Bien vu : les mêmes chiffres mènent à ${ecartTxt} de la station.`;
  const annonce = !revele
    ? "Le récepteur mène-t-il à la station ? Répondez d’abord, à main levée."
    : recul > 55 && choix !== "A"
      ? choix === "C"
        ? `Même en reculant jusqu’à la région, B reste hors de la carte : il est à ${ecartTxt} de A, et la carte ne couvre que ${largeurTxt}.`
        : NOTIONS_SCR.echelle
      : verdict;

  function choisir(dir: 1 | -1) {
    const i = CHOIX.findIndex((c) => c.id === choix);
    const id = CHOIX[(i + dir + CHOIX.length) % CHOIX.length].id;
    setChoix(id);
    radios.current[id]?.focus();
  }

  return (
    <>
      <div className="d-musee__gauche">
        <h2 className="d-musee__question">Mêmes coordonnées. Même endroit&nbsp;?</h2>
        <p className="d-musee__releve" aria-label={`Coordonnées relevées sur la carte : abscisse ${metres(COORD.E)}, ordonnée ${metres(COORD.N)}`}>
          <small>Relevé sur la carte</small>
          <span>
            <i>E</i>
            {nb(COORD.E)} m
          </span>
          <span>
            <i>N</i>
            {nb(COORD.N)} m
          </span>
        </p>
        {revele ? (
          <Cartel numero={`2.${CHOIX.findIndex((c) => c.id === choix) + 1}`} titre={cartel.titre}>
            {cartel.txt}
          </Cartel>
        ) : (
          <Cartel numero="2.0" titre="Une carte, un récepteur, les mêmes chiffres">
            On relève sur la carte les coordonnées de la station. On les saisit dans un récepteur réglé sur un autre système géodésique, le NAD27, puis on le suit. Arrive-t-on à la station ?
          </Cartel>
        )}
        <Teintes />
      </div>

      <div className="d-musee__mur">
        <div className="d-musee__vitrine d-musee__vitrine--2">
          <Objet
            nom="Carte"
            etat={
              <>
                {revele ? "— A : le point reporté sur la carte. B : là où mène le récepteur." : "— A : la station, là où ses coordonnées ont été relevées."}
                {/* sur petit écran la note de marge devient illisible : on la répète dans l’étiquette */}
                <span className="d-musee__etroit"> Note de marge : système géodésique NAD83 (SCRS), projection UTM, fuseau 19N.</span>
              </>
            }
          >
            <svg
              viewBox={`0 0 ${W} ${H}`}
              role="img"
              aria-label={
                `Carte du port, large de ${largeurTxt}, établie en NAD83 (SCRS), projection UTM fuseau 19N. Point A : les coordonnées reportées sur la carte, à la station.` +
                (revele ? ` Point B : là où mène le récepteur réglé sur ${reglage.systeme}, ${reglage.format}, à ${ecartTxt} de A${bDehors ? ", hors de la carte" : ""}.` : "")
              }
            >
              <rect width={W} height={H} className="d-musee__feuille-vierge" />
              <svg x={MX} y={MY} width={MW} height={MH} viewBox={`0 0 ${MW} ${MH}`}>
                <defs>
                  <clipPath id={`${uid}-dedans`}>
                    <rect x={geo.port.x} y={geo.port.y} width={geo.port.w} height={geo.port.h} />
                  </clipPath>
                  <clipPath id={`${uid}-dehors`}>
                    <path clipRule="evenodd" d={`M-200000 -200000H200000V200000H-200000Z M${geo.port.x} ${geo.port.y}h${geo.port.w}v${geo.port.h}h${-geo.port.w}Z`} />
                  </clipPath>
                </defs>
                <rect width={MW} height={MH} className="d-musee__terre d-musee__terre--fond" />
                <g transform={`translate(${MW / 2} ${MH / 2}) scale(${k}) translate(${-(cx - O.x)} ${-(O.y - cy)})`}>
                  {detail && <path d={geo.bati} className="d-musee__bati" style={{ opacity: Math.min(1, (4200 - largeurM) / 1500) }} />}
                  <path d={geo.eauRegion} className="d-musee__eau" style={{ strokeWidth: trait }} fillRule="evenodd" clipPath={`url(#${uid}-dehors)`} />
                  <path d={geo.eauPort} className="d-musee__eau" style={{ strokeWidth: trait }} fillRule="evenodd" clipPath={`url(#${uid}-dedans)`} />
                </g>

                {revele && !bDehors && ecartPx > 30 && (
                  <>
                    <line x1={ax} y1={ay} x2={bx} y2={by} stroke="#fff" strokeWidth="12" strokeLinecap="round" />
                    <line x1={ax} y1={ay} x2={bx} y2={by} stroke="#111" strokeWidth="5" strokeDasharray="2 13" strokeLinecap="round" />
                  </>
                )}
                {revele &&
                  (bDehors ? (
                    (() => {
                      const px = Math.max(70, Math.min(MW - 70, bx)), py = Math.max(70, Math.min(MH - 70, by));
                      const ang = (Math.atan2(by - ay, bx - ax) * 180) / Math.PI;
                      return (
                        <g>
                          <line x1={ax} y1={ay} x2={px} y2={py} stroke="#fff" strokeWidth="12" strokeLinecap="round" />
                          <line x1={ax} y1={ay} x2={px} y2={py} stroke="#111" strokeWidth="5" strokeDasharray="2 13" strokeLinecap="round" />
                          <g transform={`translate(${px} ${py}) rotate(${ang})`}>
                            <path d="M-34 -30 L34 0 L-34 30 Z" fill="#fff" stroke="#111" strokeWidth="7" strokeLinejoin="round" />
                          </g>
                          <g transform={`translate(${px - 350} ${py - 92})`}>
                            <rect width="310" height="50" fill="#111" />
                            <text x="155" y="35" textAnchor="middle" className="d-musee__hors">
                              B est hors de la carte
                            </text>
                          </g>
                        </g>
                      );
                    })()
                  ) : (
                    <Epingle x={bx} y={by} lettre="B" cote={1} pleine={false} />
                  ))}
                <Epingle x={ax} y={ay} lettre="A" cote={-1} pleine />
              </svg>
              <rect x={MX} y={MY} width={MW} height={MH} className="d-musee__cadre-carte" />

              {/* la marge : échelle graphique à gauche, note de système à droite */}
              <rect x={MX} y="386" width={barre * k} height="11" fill="#111" />
              <text x={MX} y="424" className="d-musee__marge">
                {barre < 1000 ? `${barre} m` : `${barre / 1000} km`}
              </text>
              <text x={MX + MW} y="398" textAnchor="end" className="d-musee__marge d-musee__marge--forte">
                Système géodésique : NAD83 (SCRS)
              </text>
              <text x={MX + MW} y="424" textAnchor="end" className="d-musee__marge">
                Projection UTM, fuseau 19N
              </text>
            </svg>
          </Objet>
          <Objet nom="Récepteur GNSS" etat={`— réglé sur ${reglage.systeme}, ${reglage.format}.`}>
            <Recepteur choix={choix} />
          </Objet>
        </div>

        <div className="d-musee__resultat" aria-live="polite">
          <p className="d-musee__ecart">
            <span>Entre A et B</span>
            <b>{revele ? ecartTxt : "?"}</b>
          </p>
          {revele ? (
            <>
              <p className="d-musee__corps">
                <b>{corps.texte}</b>
                {corps.hypothese && <small>{corps.hypothese}</small>}
              </p>
              <p className="d-musee__ou">{typo(def.ou)}</p>
            </>
          ) : (
            <p className="d-musee__ou d-musee__ou--large">La carte est établie en NAD83. Le récepteur est réglé sur NAD27. Les chiffres, eux, sont les mêmes.</p>
          )}
        </div>
        <p className="d-musee__annonce" role="status">
          {typo(annonce)}
        </p>
      </div>

      {!revele ? (
        <div className="d-musee__pupitre">
          <p className="d-musee__pupitre-titre d-musee__vote-titre" id={`${uid}-vote`}>
            Votre réponse <span>— les mêmes chiffres, le même endroit ?</span>
          </p>
          <div className="d-musee__vote" role="group" aria-labelledby={`${uid}-vote`}>
            <button className="d-musee__vote-btn" onClick={() => setPrediction("oui")}>
              OUI
              <small>même endroit</small>
            </button>
            <button className="d-musee__vote-btn" onClick={() => setPrediction("non")}>
              NON
              <small>deux endroits</small>
            </button>
          </div>
        </div>
      ) : (
        <div className="d-musee__pupitre">
          <div className="d-musee__selecteur-bloc">
            <p id={`${uid}-sel`} className="d-musee__pupitre-titre">
              Réglage du récepteur <span>— système et format</span>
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
                  <span>{c.id === "A" ? "comme la carte" : "\u00a0"}</span>
                </button>
              ))}
            </div>
          </div>
          <div className="d-musee__levier-bloc">
            <label htmlFor={`${uid}-recul`} className="d-musee__pupitre-titre">
              Reculer <span>— carte de {largeurTxt}</span>
            </label>
            <div className="d-musee__levier">
              <span aria-hidden="true">le quai</span>
              <input id={`${uid}-recul`} type="range" min={0} max={100} step={1} value={recul} onChange={(ev) => setRecul(Number(ev.target.value))} aria-valuetext={`carte large de ${largeurTxt}`} />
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
      )}
    </>
  );
}
