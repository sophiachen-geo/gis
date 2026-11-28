/**
 * Fig. 3.3 — Laboratoire de coordonnées : deux repères cartésiens de même orientation et de
 * même unité, d’origines différentes (repère 1 en trait plein, repère 2 en tireté).
 *
 * On déplace une origine (glisser, ou flèches du clavier ; Maj = 10 m), on choisit un point
 * (clic ou clavier), on change de repère de lecture en conservant soit les coordonnées (la
 * position désignée change), soit la position physique (les coordonnées sont recalculées :
 * information, encre d’accent). Prédiction avant la révélation ; en présentation, la révélation
 * est la prochaine étape de l’enseignant. Calculs : ./labo.ts (coordonneesDans, positionDepuis).
 */
import { useCallback, useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import type { FigureProps } from "../../../../plateforme/types";
import { Bouton, Choix, Prediction } from "../../../../plateforme/ui";
import { Txt } from "../../../../plateforme/texte";
import { repere, Axes, Quadrillage, Motifs } from "../../../../plateforme/plan";
import { useTaille, useGlisser, pasClavier, corps } from "../../../../plateforme/interactions";
import { m, couple } from "../../../../plateforme/format";
import type { Point, Rect } from "../../../../geometrie/plan";
import { lireLabo, deplacerOrigine, remplir, type Conserver, type IndiceRepere, type LectureLabo } from "./labo";
import "./ch03.css";

export interface LaboDonnees {
  /** Emprise du plan (m, repère de dessin : celui du site). */
  emprise: Rect;
  /** Limites des origines déplaçables. */
  limites: Rect;
  terrain: Rect;
  ecole: Rect;
  borne: { id: string; position: Point };
  /** Points sélectionnables : des objets physiques (les arbres du site). `nom` : étiquette
   *  (« Érable A ») ; `designation` : complément employé dans les phrases (« de l’érable A »). */
  objets: { id: string; nom: string; designation: string; position: Point }[];
  objetDefaut: string;
  /** Origines initiales des repères 1 et 2 (dans le repère de dessin). */
  origines: [Point, Point];
  libelles: {
    reperes: [string, string];
    traits: [string, string];
    ecole: string;
    point: string;
    lecture: string;
    conserver: string;
    conserverOptions: Record<Conserver, string>;
    enregistrees: string;
    coordonnees: string;
    recalculees: string;
    position: string;
    /** Modèles : {nom} ; {d} {nom} {dx} {dy} ; {borne} — {nom} reçoit la désignation (« l’érable A »). */
    memePosition: string;
    ecart: string;
    origines: string;
    verrou: string;
    /** Modèle d’étiquette d’accessibilité d’une poignée : {repere} {c} {borne}. */
    poignee: string;
    plan: string;
  };
  prediction: {
    question: string;
    questionPresentation?: string;
    options: { id: string; texte: string }[];
    retroactions: Record<string, string>;
    sansChoix: string;
  };
  /** Phrases du résultat, mises à jour en direct. Modèles : {c} {d} {nom} {repere} ; {c1} {c2} {nom}. */
  resultats: { lecture1: string; coordonnees: string; position: string; confondus: string };
}

const signe = (v: number) => (v > 1e-9 ? "+" : "") + m(v);

export function Labo({ donnees: d, mode, revelation }: FigureProps<LaboDonnees>) {
  const pres = mode === "presentation";
  const [origines, setOrigines] = useState<[Point, Point]>(d.origines);
  const [objetId, setObjetId] = useState(d.objetDefaut);
  const [lectureChoisie, setLecture] = useState<IndiceRepere>(0);
  const [conserverChoisi, setConserver] = useState<Conserver>("coordonnees");
  const [libre, setLibre] = useState(false);
  const l = d.libelles;

  // présentation : l’état suit les révélations de l’enseignant
  const lecture: IndiceRepere = pres ? (revelation >= 1 ? 1 : 0) : libre ? lectureChoisie : 0;
  const conserver: Conserver = pres ? (revelation >= 2 ? "position" : "coordonnees") : conserverChoisi;
  const O = pres ? d.origines : origines;
  const objet = d.objets.find((o) => o.id === (pres ? d.objetDefaut : objetId)) ?? d.objets[0];
  const L = lireLabo(objet.position, O, lecture, conserver);

  const initial = useRef(d);
  const reinitialiser = useCallback((lect: IndiceRepere) => {
    setOrigines(initial.current.origines);
    setObjetId(initial.current.objetDefaut);
    setLecture(lect);
    setConserver("coordonnees");
  }, []);
  // exploration : la prédiction vérifiée déverrouille le changement de repère et montre son effet
  const surRevelation = useCallback((v: boolean) => {
    setLibre(v);
    reinitialiser(v ? 1 : 0);
  }, [reinitialiser]);

  const phrase = !L.deplacee && lecture === 1 && conserver === "coordonnees"
    ? d.resultats.confondus
    : lecture === 0
      ? d.resultats.lecture1
      : conserver === "coordonnees"
        ? remplir(d.resultats.coordonnees, { c: couple(L.lues.x, L.lues.y), d: m(L.ecart, 1), nom: objet.designation, repere: l.reperes[1] })
        : remplir(d.resultats.position, { c1: couple(L.enregistrees.x, L.enregistrees.y), c2: couple(L.lues.x, L.lues.y), nom: objet.designation });

  const releve = (
    <dl className="ch03-releve" data-lecture={lecture} data-conserver={conserver}>
      <div>
        <dt>{l.enregistrees}</dt>
        <dd>
          {objet.nom} <b className="ch03-releve__enregistrees">{couple(L.enregistrees.x, L.enregistrees.y)}</b>
        </dd>
      </div>
      <div>
        <dt>
          {l.coordonnees} · {l.reperes[lecture]}
        </dt>
        <dd data-derive={L.recalculees || undefined}>
          <b className="ch03-releve__lues">{couple(L.lues.x, L.lues.y)}</b>
          {L.recalculees && <span className="ch03-releve__mention"> {l.recalculees}</span>}
        </dd>
      </div>
      <div>
        <dt>{l.position}</dt>
        <dd data-derive={L.deplacee || undefined} className="ch03-releve__position">
          {L.deplacee ? remplir(l.ecart, { d: m(L.ecart, 1), nom: objet.designation, dx: signe(L.decalage.x), dy: signe(L.decalage.y) }) : remplir(l.memePosition, { nom: objet.designation })}
        </dd>
      </div>
      {!pres && (
        <div>
          <dt>{remplir(l.origines, { borne: d.borne.id })}</dt>
          <dd className="ch03-releve__origines">
            {l.reperes[0]} {couple(O[0].x, O[0].y)} · {l.reperes[1]} {couple(O[1].x, O[1].y)}
          </dd>
        </div>
      )}
    </dl>
  );

  const plan = (
    <Plan
      d={d}
      O={O}
      objet={objet}
      L={L}
      lecture={lecture}
      pres={pres}
      onOrigine={(k, p) => setOrigines((o) => (k === 0 ? [p, o[1]] : [o[0], p]))}
      onObjet={setObjetId}
    />
  );

  const corpsLabo: ReactNode = (
    <div className="ch03-labo__corps">
      <div className="ch03-labo__plan">{plan}</div>
      {pres ? (
        releve
      ) : (
        <div className="ch03-labo__panneau">
          <Choix legende={l.point} horizontal valeur={objetId} onChange={setObjetId} options={d.objets.map((o) => ({ valeur: o.id, libelle: o.nom }))} />
          <Choix
            legende={l.lecture}
            horizontal
            valeur={String(lecture) as "0" | "1"}
            onChange={(v) => setLecture(Number(v) as IndiceRepere)}
            options={(["0", "1"] as const).map((i) => ({ valeur: i, libelle: l.reperes[Number(i)], detail: l.traits[Number(i)], disabled: !libre }))}
          />
          <Choix
            legende={l.conserver}
            valeur={conserver}
            onChange={setConserver}
            options={(["coordonnees", "position"] as const).map((c) => ({ valeur: c, libelle: l.conserverOptions[c] }))}
          />
          {!libre && <p className="ch03-labo__verrou">{l.verrou}</p>}
          {releve}
          <div>
            <Bouton onClick={() => reinitialiser(libre ? 1 : 0)}>Réinitialiser</Bouton>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="ch03-labo" data-mode={mode} data-lecture={lecture} data-conserver={conserver} data-libre={libre || undefined}>
      <Prediction
        question={pres ? (d.prediction.questionPresentation ?? d.prediction.question) : d.prediction.question}
        options={d.prediction.options}
        revele={pres ? revelation >= 1 : undefined}
        retroaction={(c) => <Txt texte={c ? (d.prediction.retroactions[c] ?? "") : d.prediction.sansChoix} />}
        avant={corpsLabo}
        enfants={() => (
          <>
            {!pres && <Signal surMontage={surRevelation} />}
            <p className="ch03-labo__resultat" aria-live="polite">
              <Txt texte={phrase} />
            </p>
          </>
        )}
      />
    </div>
  );
}

/** Prévient le laboratoire quand le résultat de la prédiction s’affiche (et quand il disparaît). */
function Signal({ surMontage }: { surMontage: (v: boolean) => void }) {
  useEffect(() => {
    surMontage(true);
    return () => surMontage(false);
  }, [surMontage]);
  return null;
}

// ───────────────────────────────────────────── le plan

function Plan({ d, O, objet, L, lecture, pres, onOrigine, onObjet }: {
  d: LaboDonnees;
  O: [Point, Point];
  objet: LaboDonnees["objets"][number];
  L: LectureLabo;
  lecture: IndiceRepere;
  pres: boolean;
  onOrigine: (k: 0 | 1, p: Point) => void;
  onObjet: (id: string) => void;
}) {
  const [ref, { largeur: W, hauteur: H }] = useTaille<HTMLDivElement>();
  return (
    <div className="ch03-labo__dessin" ref={ref}>
      {W > 60 && H > 60 && <Dessin d={d} O={O} objet={objet} L={L} lecture={lecture} pres={pres} W={W} H={H} onOrigine={onOrigine} onObjet={onObjet} />}
    </div>
  );
}

function Dessin({ d, O, objet, L, lecture, pres, W, H, onOrigine, onObjet }: {
  d: LaboDonnees;
  O: [Point, Point];
  objet: LaboDonnees["objets"][number];
  L: LectureLabo;
  lecture: IndiceRepere;
  pres: boolean;
  W: number;
  H: number;
  onOrigine: (k: 0 | 1, p: Point) => void;
  onObjet: (id: string) => void;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const fs = pres ? Math.max(20, corps(W, "presentation")) : Math.max(16.5, corps(W, "exploration"));
  const fp = fs * 0.82;
  const r = repere(d.emprise, W, H, { g: fs * 2.2, d: fs * 0.6, h: fs * 0.6, b: fs * 2.2 });
  const pas = r.k * 10 >= fs * 2.6 ? 10 : 20;
  const l = d.libelles;

  // glisser une origine : on garde l’écart entre le pointeur et l’origine au moment de la prise
  const prise = useRef<Point>({ x: 0, y: 0 });
  const versMonde = (cx: number, cy: number): Point => {
    const b = svg.current!.getBoundingClientRect();
    return r.inv(cx - b.left, cy - b.top);
  };
  const glisser = (k: 0 | 1) => ({
    surDebut: (e: { clientX: number; clientY: number }) => {
      const p = versMonde(e.clientX, e.clientY);
      prise.current = { x: O[k].x - p.x, y: O[k].y - p.y };
    },
    bouger: ({ x, y }: { x: number; y: number }) => {
      const p = versMonde(x, y);
      onOrigine(k, deplacerOrigine({ x: p.x + prise.current.x, y: p.y + prise.current.y }, 0, 0, d.limites));
    },
  });
  const g0 = glisser(0), g1 = glisser(1);
  const p0 = useGlisser(g0.bouger, { surDebut: g0.surDebut });
  const p1 = useGlisser(g1.bouger, { surDebut: g1.surDebut });
  const clavierOrigine = (k: 0 | 1) => (e: KeyboardEvent) => {
    const s = pasClavier(e, 1);
    if (!s) return;
    e.preventDefault();
    onOrigine(k, deplacerOrigine(O[k], s.dx, s.dy, d.limites));
  };

  const [px, py] = r.pt(L.position);
  const [tx, ty] = r.pt(objet.position);
  const Ol = O[lecture];
  const [lx, ly] = r.pt(Ol);
  const [bx, by] = r.pt(d.borne.position);
  const sb = fs * 0.6;
  const rappel = L.recalculees ? "ch03-rappel-derive" : "pl-rappel";
  // étiquettes de la position désignée : du côté opposé à la flèche (écart au-dessus, coordonnées au-dessous)
  const cote = L.deplacee && px < tx ? -1 : 1;
  const E = d.ecole;

  return (
    <svg ref={svg} width={W} height={H} viewBox={`0 0 ${W} ${H}`} className="ch03-labo__svg" role="group" aria-label={l.plan} style={{ fontSize: fs }}>
      <Motifs id="ch03l" />
      {/* le quadrillage du repère de lecture (tireté pour le repère 2) */}
      <Quadrillage r={r} pas={10} origine={Ol} tirete={lecture === 1} />

      {/* le monde physique : terrain, bâtiment, borne */}
      <rect x={r.x(d.terrain.xmin)} y={r.y(d.terrain.ymax)} width={(d.terrain.xmax - d.terrain.xmin) * r.k} height={(d.terrain.ymax - d.terrain.ymin) * r.k} className="pl-contexte" />
      <rect x={r.x(E.xmin)} y={r.y(E.ymax)} width={(E.xmax - E.xmin) * r.k} height={(E.ymax - E.ymin) * r.k} fill="url(#ch03l-hachures)" className="ch03-ecole" />
      <text x={r.x((E.xmin + E.xmax) / 2)} y={r.y(E.ymin) - fs * 0.45} textAnchor="middle" fontSize={fp} className="pl-capitales-svg pl-gris pl-masque">
        {l.ecole}
      </text>

      {/* les deux repères */}
      <Axes r={r} origine={O[0]} pas={pas} fs={fs} />
      <Axes r={r} origine={O[1]} pas={pas} fs={fs} tirete />
      {([0, 1] as const).map((k) => {
        const [ox, oy] = r.pt(O[k]);
        return (
          <text key={k} x={ox + fs * 0.45} y={oy + fs * 2.45} fontSize={fp} className="pl-capitales-svg pl-masque" data-lecture={lecture === k || undefined}>
            {l.reperes[k]}
          </text>
        );
      })}

      <path d={`M${bx} ${by - sb}L${bx + sb * 0.87} ${by + sb * 0.5}L${bx - sb * 0.87} ${by + sb * 0.5}Z`} className="pl-creux" />
      <circle cx={bx} cy={by} r={fs * 0.12} className="pl-plein" />
      <text x={bx - fs * 0.6} y={by + fs * 1.45} textAnchor="end" fontSize={fp} className="pl-fort pl-masque">
        {d.borne.id}
      </text>

      {/* lecture : lignes de rappel vers les axes du repère de lecture */}
      <path d={`M${px} ${py}V${ly}M${px} ${py}H${lx}`} className={rappel} />

      {/* changement de position (coordonnées conservées) : information, encre d’accent */}
      {L.deplacee && (
        <g className="ch03-decalage">
          <path d={`M${tx} ${ty}L${px} ${py}`} className="pl-derive-trait ch03-fleche" markerEnd="url(#ch03l-fleche-derive)" />
          <text x={px + cote * fs * 0.85} y={py - fs * 0.7} textAnchor={cote > 0 ? "start" : "end"} fontSize={fs} className="pl-derive-texte pl-fort pl-masque">
            {m(L.ecart, 1)}
          </text>
        </g>
      )}

      {/* les objets physiques : des points (sélection : un anneau) */}
      <g role="radiogroup" aria-label={l.point}>
        {d.objets.map((o) => {
          const [ox, oy] = r.pt(o.position);
          const choisi = o.id === objet.id;
          return (
            <g
              key={o.id}
              className="ch03-objet"
              role="radio"
              aria-checked={choisi}
              aria-label={o.nom}
              tabIndex={pres ? -1 : 0}
              onClick={pres ? undefined : () => onObjet(o.id)}
              onKeyDown={pres ? undefined : (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); onObjet(o.id); } }}
              data-id={o.id}
            >
              <circle cx={ox} cy={oy} r={fs * 1.1} className="ch03-cible" />
              <circle cx={ox} cy={oy} r={fs * 0.34} className="pl-plein" />
              {choisi && <circle cx={ox} cy={oy} r={fs * 0.68} className="ch03-anneau" />}
              <text x={ox - fs * 0.75} y={oy + fs * 1.3} textAnchor="end" fontSize={fs} className="pl-fort pl-masque">
                {o.id}
              </text>
            </g>
          );
        })}
      </g>

      {/* la position désignée et ses coordonnées */}
      {L.deplacee && <circle cx={px} cy={py} r={fs * 0.55} className="pl-derive-zone ch03-designee" />}
      <text x={px + cote * fs * 0.75} y={py + fs * 1.4} textAnchor={cote > 0 ? "start" : "end"} fontSize={fs} className={"pl-fort pl-masque ch03-coord" + (L.recalculees ? " pl-derive-texte" : "")}>
        {couple(L.lues.x, L.lues.y)}
      </text>

      {/* les poignées des origines (exploration) */}
      {!pres &&
        ([0, 1] as const).map((k) => {
          const [ox, oy] = r.pt(O[k]);
          const g = k === 0 ? p0 : p1;
          const c = O[k];
          return (
            <g
              key={k}
              className="ch03-poignee"
              data-repere={k + 1}
              data-actif={g.actif || undefined}
              role="slider"
              tabIndex={0}
              aria-label={remplir(l.poignee, { repere: l.reperes[k], c: couple(c.x, c.y), borne: d.borne.id })}
              aria-valuetext={couple(c.x, c.y)}
              aria-valuenow={c.x}
              onKeyDown={clavierOrigine(k)}
              {...g.gestes}
            >
              <rect x={ox - fs * 0.95} y={oy - fs * 0.95} width={fs * 1.9} height={fs * 1.9} className="ch03-poignee__cible" />
              <rect x={ox - fs * 0.55} y={oy - fs * 0.55} width={fs * 1.1} height={fs * 1.1} className={"ch03-poignee__carre" + (k === 1 ? " ch03-poignee__carre--tirete" : "")} />
            </g>
          );
        })}
    </svg>
  );
}


