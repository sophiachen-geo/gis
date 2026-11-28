/**
 * II. Mêmes coordonnées, deux endroits.
 * À gauche, des lignes au crayon qui portent les MÊMES chiffres et un système différent ;
 * à droite, le croquis du Vieux-Port où chaque ligne devient une croix.
 * « Convertir » est l’étape d’analyse : son résultat n’est pas une lecture mais un CALCUL,
 * et il s’écrit comme tel — en frappe sur papier blanc, comme toute donnée saisie.
 */
import { useMemo, useRef, useState, type KeyboardEvent } from "react";
import { COORD, EXPERIENCES, NOTIONS_SCR, distanceLisible, lectures, nb, type Lecture } from "../contenu/content";
import { port, stationVQ, vue, cadre, chemin } from "../moteur/geo";
import { SCR, distance, exprimer, lire, type EN } from "../moteur/geodesy";
import { useGlisser, pasClavier } from "../moteur/hooks";
import { BOUTONS_2, CADRE_2, CROQUIS_2, NOTES_2, REPERES_2, TABLE_2, TAMPONS_2, TETE_2 } from "../contenu/textes";
import { Double, Ecrit, Frappe, Tampon, case_, gx, gy } from "./commun";
import { aire, cadreMain, cercle, cote, croix, croquis, fleche, hachures, touche, trait, type P } from "./crayon";

// cadre du croquis : 1 000 m de large
const F = { x: gx(0), y: gy(1), l: gx(40) - gx(0), h: gy(43) - gy(1) };
const CENTRE = { x: stationVQ.x + CADRE_2.centre.dx, y: stationVQ.y + CADRE_2.centre.dy };
const VP = vue(cadre(CENTRE, CADRE_2.largeur, F.l / F.h), F.l, F.h);
const pg = (E: number, N: number): P => [F.x + VP.x(E), F.y + VP.y(N)];

function fond() {
  const e = VP.emprise;
  const rivage = croquis(port.eau.flat(), VP, { graine: 500, ox: F.x, oy: F.y, tol: 0.7, amp: 0.7, ferme: true });
  const eauClip = port.eau.map((poly) => chemin(poly, VP, true)).join("");
  const eau = hachures(F.x, F.y, F.l, F.h, { angle: -30, espacement: 12, graine: 510, amp: 0.8 });
  const dedans = (t: number[]) => touche(t, e);
  const ruesFortes = croquis([...port.rues.principale, ...port.rues.collectrice].filter(dedans), VP, { graine: 520, ox: F.x, oy: F.y, tol: 0.7, amp: 0.55 });
  const ruesFines = croquis(port.rues.locale.filter(dedans), VP, { graine: 530, ox: F.x, oy: F.y, tol: 0.7, amp: 0.5 });
  const bati = croquis(port.batiments.filter((b) => dedans(b) && aire(b) > CADRE_2.aireBatimentMin), VP, { graine: 540, ox: F.x, oy: F.y, tol: 1.1, amp: 0.35, pas: 14, ferme: true });
  const filet = cadreMain(F.x, F.y, F.l, F.h, 550);
  const nord = fleche([F.x + 20, F.y + 52], [F.x + 20, F.y + 16], 560, 7);
  // échelle graphique : 0 – 100 – 200 m
  const y0 = F.y + F.h + 20, x0 = F.x + 6, c = CROQUIS_2.echelle.pas * VP.k;
  const echelle = trait([x0, y0], [x0 + 2 * c, y0], 570, 0.3) + [0, 1, 2].map((i) => trait([x0 + i * c, y0 - 5], [x0 + i * c, y0 + 5], 571 + i, 0.2)).join("");
  return { rivage, eauClip, eau, ruesFortes, ruesFines, bati, filet, nord, echelle, xEch: x0, yEch: y0, cEch: c };
}

const Tr = ({ d, c = "graphite", e = 1.3, tirets = false, o }: { d: string; c?: "graphite" | "bleu" | "rouge"; e?: number; tirets?: boolean; o?: number }) => (
  <path d={d} className={`d-carnet__trait d-carnet__trait--${c}${tirets ? " d-carnet__trait--tirets" : ""}`} strokeWidth={e} opacity={o} />
);

const memeCoord = (a: EN, b: EN) => a.E === b.E && a.N === b.N;

export function Exp2() {
  const [coord, setCoord] = useState<EN>(COORD);
  const [mtm, setMtm] = useState(false);
  const [converti, setConverti] = useState(false);
  const [dernier, setDernier] = useState<"ref" | "proj" | "sig">("ref");
  const svg = useRef<SVGSVGElement | null>(null);
  const f = useMemo(fond, []);

  const L = useMemo(() => lectures(coord), [coord]);
  const origine = memeCoord(coord, COORD);
  // La conversion bien faite : mêmes lieux, autres chiffres.
  const vrai = useMemo(() => {
    const c = exprimer(L.A.position, "UTM19_NAD27");
    const arrondi = { E: Math.round(c.E), N: Math.round(c.N) };
    return { coord: arrondi, ecart: distance(L.A.position, lire(arrondi, "UTM19_NAD27")) };
  }, [L]);

  const borner = (c: EN): EN => {
    const e = VP.emprise;
    return { E: Math.round(Math.max(e.xmin + 40, Math.min(e.xmax - 40, c.E))), N: Math.round(Math.max(e.ymin + 40, Math.min(e.ymax - 280, c.N))) };
  };
  const glisser = useGlisser(({ x, y }) => {
    const r = svg.current?.getBoundingClientRect();
    if (!r) return;
    const p = VP.inv(((x - r.left) / r.width) * 500 - F.x, ((y - r.top) / r.height) * 667 - F.y);
    setCoord(borner(p));
  });
  const clavier = (e: KeyboardEvent) => {
    const d = pasClavier(e, 5);
    if (!d) return;
    e.preventDefault();
    setCoord((c) => borner({ E: c.E + d.dx, N: c.N - d.dy }));
  };

  const A = pg(L.A.x, L.A.y), B = pg(L.B.x, L.B.y);
  const mil: P = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
  // direction de la lecture MTM 7, hors de la page
  const angC = Math.atan2(-(L.C.y - L.A.y), L.C.x - L.A.x);
  const finC: P = [F.x + F.l - 8, A[1] + Math.tan(angC) * (F.x + F.l - 8 - A[0])];

  const ou = (l: Lecture): string => {
    if (origine) return l.ou;
    const milieu = l.milieu === "eau" ? NOTES_2.milieu.eau : l.milieu === "terre" ? NOTES_2.milieu.terre : NOTES_2.milieu.hors;
    return l.id === "A" ? NOTES_2.deplacee(milieu) : NOTES_2.ailleurs(distanceLisible(l.ecart), l.direction, milieu);
  };
  const remarque = dernier === "sig" ? NOTIONS_SCR.sig : dernier === "proj" ? NOTIONS_SCR.projection : NOTIONS_SCR.referentiel;
  const notion = dernier === "sig" ? TAMPONS_2.sig : dernier === "proj" ? TAMPONS_2.projection : TAMPONS_2.referentiel;

  const lignes: { n: string; c: "graphite" | "rouge" | "bleu"; coord: EN; scr: string; ecart: string; tombe: string; calcul?: boolean }[] = [
    { n: "1", c: "graphite", coord, scr: TABLE_2.scr.A, ecart: "—", tombe: L.A.milieu ? TABLE_2.milieu[L.A.milieu] : "—" },
    { n: "2", c: "rouge", coord, scr: TABLE_2.scr.B, ecart: distanceLisible(L.B.ecart), tombe: L.B.milieu ? TABLE_2.milieu[L.B.milieu] : TABLE_2.horsPage },
  ];
  if (mtm) lignes.push({ n: "3", c: "bleu", coord, scr: TABLE_2.scr.C, ecart: distanceLisible(L.C.ecart), tombe: TABLE_2.horsPage });
  // le résultat du calcul : frappé, sans séparateur de milliers, système désigné par son code
  if (converti) lignes.push({ n: "1 bis", c: "graphite", coord: vrai.coord, scr: TABLE_2.scrCalcul(SCR.UTM19_NAD27.epsg), ecart: distanceLisible(vrai.ecart), tombe: TABLE_2.memeLieu, calcul: true });

  const notes: { n: string; c: "graphite" | "rouge" | "bleu"; t: string }[] = [
    { n: "1", c: "graphite", t: ou(L.A) },
    { n: "2", c: "rouge", t: ou(L.B) },
  ];
  if (mtm) notes.push({ n: "3", c: "bleu", t: ou(L.C) });
  if (converti) notes.push({ n: "1 bis", c: "graphite", t: NOTES_2.calcul(vrai.coord.E - coord.E, vrai.coord.N - coord.N) });

  const gauche = (
    <div className="d-carnet__corps">
      <h2 className="d-carnet__titre" style={case_(1, 1, 6)}>
        <Ecrit>II. {EXPERIENCES[2].titre}</Ecrit>
      </h2>

      <div className="d-carnet__table" role="table" aria-label={TABLE_2.etiquette} style={{ gridRow: `2 / span ${1 + lignes.length}`, gridColumn: "1 / -1" }}>
        <div role="row" className="d-carnet__rang d-carnet__rang--tete">
          <span role="columnheader" className="d-carnet__marge"><Ecrit>n°</Ecrit></span>
          <span role="columnheader"><Ecrit>{TABLE_2.entetes.E}</Ecrit></span>
          <span role="columnheader"><Ecrit>{TABLE_2.entetes.N}</Ecrit></span>
          <span role="columnheader" style={{ gridColumn: "span 2" }}><Ecrit>{TABLE_2.entetes.scr}</Ecrit></span>
          <span role="columnheader"><Ecrit>{TABLE_2.entetes.ecart}</Ecrit></span>
          <span role="columnheader"><Ecrit>{TABLE_2.entetes.tombe}</Ecrit></span>
        </div>
        {lignes.map((l) =>
          l.calcul ? (
            <div role="row" key={l.n} className="d-carnet__rang d-carnet__rang--saisi">
              <span role="rowheader" className="d-carnet__marge"><Frappe>{l.n}</Frappe></span>
              <span role="cell" className="d-carnet__fort"><Frappe key={l.coord.E}>{l.coord.E}</Frappe></span>
              <span role="cell" className="d-carnet__fort"><Frappe key={l.coord.N}>{l.coord.N}</Frappe></span>
              <span role="cell" style={{ gridColumn: "span 2" }}><Frappe>{l.scr}</Frappe></span>
              <span role="cell" className="d-carnet__fort"><Frappe key={l.ecart}>{l.ecart}</Frappe></span>
              <span role="cell"><Frappe>{l.tombe}</Frappe></span>
            </div>
          ) : (
            <div role="row" key={l.n} className="d-carnet__rang">
              <span role="rowheader" className="d-carnet__marge"><Ecrit couleur={l.c}>{l.n}</Ecrit></span>
              <span role="cell" className="d-carnet__num"><Ecrit couleur={l.c}>{nb(l.coord.E)}</Ecrit></span>
              <span role="cell" className="d-carnet__num"><Ecrit couleur={l.c}>{nb(l.coord.N)}</Ecrit></span>
              <span role="cell" style={{ gridColumn: "span 2" }}><Ecrit couleur={l.c}>{l.scr}</Ecrit></span>
              <span role="cell" className="d-carnet__fort"><Ecrit couleur={l.c}>{l.ecart}</Ecrit></span>
              <span role="cell"><Ecrit couleur={l.c}>{l.tombe}</Ecrit></span>
            </div>
          ),
        )}
      </div>

      <div className="d-carnet__notes" style={case_(7, 1, 6, 6)} aria-live="polite">
        {notes.map((n) => (
          <p key={n.n + n.t} className="d-carnet__note">
            <Ecrit couleur={n.c} bloc><b>{n.n} —</b> {n.t}</Ecrit>
          </p>
        ))}
      </div>

      <div className="d-carnet__notion" style={case_(13, 1, 6)}>
        <Tampon key={notion}>{notion}</Tampon>
      </div>
      <p className="d-carnet__remarque" style={case_(14, 1, 6, 4)} aria-live="polite">
        <Ecrit key={dernier} couleur="rouge" bloc>Rem. : {remarque}</Ecrit>
      </p>
      <p className="d-carnet__lecon" style={case_(18, 1, 6, 2)}>
        <Ecrit bloc>{NOTIONS_SCR.lecon}</Ecrit>
      </p>

      <p className="d-carnet__consigne" style={case_(21, 1, 6)}>Glissez la croix n° 1 · clavier : flèches (Maj × 10)</p>
      <div className="d-carnet__actions" style={case_(22, 1, 6)}>
        <button className="d-carnet__bouton" aria-pressed={mtm} onClick={() => { setMtm(!mtm); setDernier(!mtm ? "proj" : "ref"); }}>
          {BOUTONS_2.mtm}
        </button>
        <button className="d-carnet__bouton" aria-pressed={converti} onClick={() => { setConverti(!converti); setDernier(!converti ? "sig" : "ref"); }}>
          {BOUTONS_2.convertir}
        </button>
        <button className="d-carnet__bouton" onClick={() => setCoord(COORD)} disabled={origine} aria-label={BOUTONS_2.replacer}>
          Replacer
        </button>
      </div>
    </div>
  );

  const droite = (
    <>
      <svg ref={svg} className="d-carnet__croquis" viewBox="0 0 500 667" role="img" aria-label={CROQUIS_2.etiquette(distanceLisible(L.B.ecart))}>
        <defs>
          <clipPath id="carnet2-cadre"><rect x={F.x} y={F.y} width={F.l} height={F.h} /></clipPath>
          <clipPath id="carnet2-eau"><path d={f.eauClip} transform={`translate(${F.x} ${F.y})`} clipRule="evenodd" /></clipPath>
        </defs>
        <g className="d-carnet__dessin">
          <g clipPath="url(#carnet2-cadre)">
            <g clipPath="url(#carnet2-eau)"><path d={f.eau} className="d-carnet__hach d-carnet__hach--bleu" /></g>
            <Tr d={f.bati} e={0.8} o={0.42} />
            <Tr d={f.ruesFines} e={0.8} o={0.5} />
            <Tr d={f.ruesFortes} e={1.3} o={0.62} />
            <Tr d={f.rivage} c="bleu" e={1.9} />
          </g>
          <Tr d={f.filet} e={1.3} />
          <Tr d={f.nord} e={1.3} />
          <text x={F.x + 20} y={F.y + 66} className="d-carnet__lettre d-carnet__lettre--petite" textAnchor="middle">N</text>
          <text transform={`translate(${F.x + F.l - CROQUIS_2.fleuve.droite} ${F.y + F.h - CROQUIS_2.fleuve.bas}) rotate(${CROQUIS_2.fleuve.angle})`} className="d-carnet__lettre d-carnet__lettre--bleu d-carnet__lettre--halo">{CROQUIS_2.fleuve.texte}</text>
          <text x={F.x + CROQUIS_2.cap.x} y={F.y + F.h - CROQUIS_2.cap.bas} className="d-carnet__lettre d-carnet__lettre--halo">{CROQUIS_2.cap.texte}</text>
          {REPERES_2.map((r) => {
            const p = pg(r.x, r.y);
            return (
              <text key={r.nom} x={p[0] + (r.dx ?? 0)} y={p[1] + (r.dy ?? 0)} textAnchor={r.ancre ?? "start"} className="d-carnet__lettre d-carnet__lettre--petite d-carnet__lettre--halo">
                {r.nom}
              </text>
            );
          })}
          <Tr d={f.echelle} e={1.2} />
          {CROQUIS_2.echelle.etiquettes.map((m, i) => (
            <text key={m} x={f.xEch + i * f.cEch} y={f.yEch + 20} textAnchor="middle" className="d-carnet__lettre d-carnet__lettre--petite">{m}{i === 2 ? CROQUIS_2.echelle.unite : ""}</text>
          ))}
          <text x={F.x + F.l} y={f.yEch + 6} textAnchor="end" className="d-carnet__lettre">{CROQUIS_2.titre}</text>
        </g>

        {/* les lectures : une croix par ligne du tableau */}
        <g clipPath="url(#carnet2-cadre)">
          {mtm && (
            <g className="d-carnet__dessin" key="mtm">
              <Tr d={fleche([A[0] + 16, A[1] + Math.tan(angC) * 16], finC, 640, 8)} c="bleu" e={1.6} />
              <text x={finC[0] - 6} y={finC[1] - 9} textAnchor="end" className="d-carnet__lettre d-carnet__lettre--bleu d-carnet__lettre--fort d-carnet__lettre--halo">{CROQUIS_2.horsCroquis(distanceLisible(L.C.ecart))}</text>
            </g>
          )}
          <Tr d={cote(A, B, 600)} c="rouge" e={1.2} />
          <text x={mil[0] + 11} y={mil[1] + 6} className="d-carnet__lettre d-carnet__lettre--rouge d-carnet__lettre--halo" style={{ fontSize: 19 }}>{distanceLisible(L.B.ecart)}</text>
          <Tr d={croix(B, 8, 610)} c="rouge" e={2.3} />
          <text x={B[0] + 12} y={B[1] - 8} className="d-carnet__lettre d-carnet__lettre--rouge d-carnet__lettre--halo" style={{ fontSize: 18 }}>2</text>
          <Tr d={croix(A, 8, 620)} e={2.4} />
          <text x={A[0] + 13} y={A[1] + 22} className="d-carnet__lettre d-carnet__lettre--fort d-carnet__lettre--halo" style={{ fontSize: 18 }}>
            1{converti && <tspan className="d-carnet__lettre--frappe d-carnet__lettre--fort" dx="5"> = 1 bis</tspan>}
          </text>
          {converti && (
            <g className="d-carnet__dessin" key="conv">
              <Tr d={cercle(A, 14, 630)} e={1.5} />
            </g>
          )}
        </g>
      </svg>
      <button
        className={"d-carnet__poignee" + (glisser.actif ? " d-carnet__poignee--active" : "")}
        style={{ left: `${(A[0] / 500) * 100}%`, top: `${(A[1] / 667) * 100}%` }}
        data-fleches
        aria-label={`Croix n° 1, E ${nb(coord.E)} m, N ${nb(coord.N)} m. Glisser pour déplacer ; flèches du clavier : 5 m, avec Maj : 50 m.`}
        onPointerDown={glisser.onPointerDown}
        onPointerMove={glisser.onPointerMove}
        onPointerUp={glisser.onPointerUp}
        onPointerCancel={glisser.onPointerCancel}
        onKeyDown={clavier}
      />
    </>
  );

  return <Double folio={3} gauche={gauche} droite={droite} teteDroite={TETE_2} />;
}
