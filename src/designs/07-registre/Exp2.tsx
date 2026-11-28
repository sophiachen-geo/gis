/**
 * Page II — mêmes coordonnées, deux endroits.
 *
 * Deux plaques du même port, surimprimées. La plaque bleue porte le
 * quadrillage NAD83, composé de ses propres chiffres ; la plaque rouge porte
 * les MÊMES chiffres dans un autre système. Hors registre, elles ne tombent
 * pas au même endroit : on cale la rouge à la main, et le déplacement qu’il
 * faut lui donner est exactement l’écart entre les deux systèmes.
 *
 * Tout est calculé : chaque chiffre rouge est placé par `lire()` (grille NTv2
 * ou projection MTM), la plaque MTM est donc réellement tournée d’environ 1°.
 */
import { memo, useId, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { COORD, EXPERIENCES, NOTIONS_SCR, distanceLisible, lectures, metres, nb } from "../../core/content";
import { cadre, chemin, cheminPolygones, port, vue, type Vue } from "../../core/geo";
import { SCR, depuisPlan, exprimer, lire, versPlan, type EN, type ScrId } from "../../core/geodesy";
import { pasClavier, useGlisser, useTaille } from "../../core/hooks";
import { corps, useAnime2, type PageProps } from "./util";

type Sys = "UTM19_NAD27" | "MTM7_NAD83";
interface Pt { x: number; y: number }

/** Repère local d’un système : plan = p0 + M · (coordonnées − c0), linéarisé autour du point montré. */
interface Repere { c0: EN; p0: Pt; a: number; b: number; c: number; d: number }
function repere(scr: ScrId, centre: Pt): Repere {
  const P = (q: EN) => versPlan(lire(q, scr));
  const c0raw = exprimer(depuisPlan({ E: centre.x, N: centre.y }), scr);
  const c0 = { E: Math.round(c0raw.E), N: Math.round(c0raw.N) };
  const p0 = P(c0), pe = P({ E: c0.E + 400, N: c0.N }), pw = P({ E: c0.E - 400, N: c0.N }), pn = P({ E: c0.E, N: c0.N + 400 }), ps = P({ E: c0.E, N: c0.N - 400 });
  return { c0, p0: { x: p0.E, y: p0.N }, a: (pe.E - pw.E) / 800, c: (pe.N - pw.N) / 800, b: (pn.E - ps.E) / 800, d: (pn.N - ps.N) / 800 };
}
const planDe = (r: Repere, q: EN): Pt => ({ x: r.p0.x + r.a * (q.E - r.c0.E) + r.b * (q.N - r.c0.N), y: r.p0.y + r.c * (q.E - r.c0.E) + r.d * (q.N - r.c0.N) });
const coordDe = (r: Repere, p: Pt): EN => {
  const det = r.a * r.d - r.b * r.c, dx = p.x - r.p0.x, dy = p.y - r.p0.y;
  return { E: r.c0.E + (r.d * dx - r.b * dy) / det, N: r.c0.N + (-r.c * dx + r.a * dy) / det };
};

interface Signe { cle: string; x: number; y: number; txt: string; genre: "num" | "numV" | "croix" | "ligne" | "colonne" }
const MAJEUR = 500;

/**
 * Les chiffres d’une plaque : des règles horizontales graduées en abscisses, des règles
 * verticales graduées en ordonnées. Les étiquettes de la plaque bleue sont en tête et à
 * gauche, celles de la rouge en pied et à droite : elles ne se recouvrent jamais.
 */
function graduer(r: Repere, v: Vue, dep: Pt, W: number, H: number, petit: number, cote: "debut" | "fin"): { signes: Signe[]; rot: number; cote: "debut" | "fin" } {
  const coin = (px: number, py: number) => { const p = v.inv(px, py); return coordDe(r, { x: p.E - dep.x, y: p.N - dep.y }); };
  const cs = [coin(0, 0), coin(W, 0), coin(0, H), coin(W, H)];
  const Emin = Math.min(...cs.map((c) => c.E)), Emax = Math.max(...cs.map((c) => c.E)), Nmin = Math.min(...cs.map((c) => c.N)), Nmax = Math.max(...cs.map((c) => c.N));
  const ecran = (q: EN): Pt => { const p = planDe(r, q); return { x: v.x(p.x + dep.x), y: v.y(p.y + dep.y) }; };
  const signes: Signe[] = [];
  // le pas des chiffres s’adapte à l’échelle : jamais deux nombres qui se touchent
  const MINEUR = [100, 250].find((m) => m * v.k >= petit * 3.5) ?? 500;
  const haut = petit * 2.6, bas = H - petit * 2.6, gauche = petit * 1.4, droite = W - petit * 1.4;
  for (let N = Math.ceil(Nmin / MAJEUR) * MAJEUR; N <= Nmax; N += MAJEUR) {
    for (let E = Math.ceil(Emin / MINEUR) * MINEUR; E <= Emax; E += MINEUR) {
      const p = ecran({ E, N });
      if (p.x < gauche || p.x > droite || p.y < haut || p.y > bas) continue;
      if (E % MAJEUR === 0) signes.push({ cle: `x${E}_${N}`, ...p, txt: "+", genre: "croix" });
      else signes.push({ cle: `h${E}_${N}`, ...p, txt: nb(E), genre: "num" });
    }
    // l’étiquette de la règle, à son extrémité
    const xb = cote === "debut" ? petit * 0.3 : W - petit * 0.3;
    const g1 = coin(xb, H / 2), p1 = ecran({ E: g1.E, N });
    const g2 = coin(xb, p1.y), p2 = ecran({ E: g2.E, N });
    if (p2.y > haut + petit && p2.y < bas) signes.push({ cle: `l${N}`, x: xb, y: p2.y, txt: "N " + nb(N), genre: "ligne" });
  }
  for (let E = Math.ceil(Emin / MAJEUR) * MAJEUR; E <= Emax; E += MAJEUR) {
    for (let N = Math.ceil(Nmin / MINEUR) * MINEUR; N <= Nmax; N += MINEUR) {
      if (N % MAJEUR === 0) continue;
      const p = ecran({ E, N });
      if (p.x > gauche && p.x < droite && p.y > haut + petit * 1.6 && p.y < bas - petit * 1.6) signes.push({ cle: `v${E}_${N}`, ...p, txt: nb(N), genre: "numV" });
    }
    const yb = cote === "debut" ? petit * 1.15 : H - petit * 0.35;
    const h1 = coin(W / 2, yb), p1 = ecran({ E, N: h1.N });
    const h2 = coin(p1.x, yb), p2 = ecran({ E, N: h2.N });
    if (p2.x > petit * 4 && p2.x < W - petit * 4) signes.push({ cle: `c${E}`, x: p2.x, y: yb, txt: "E " + nb(E), genre: "colonne" });
  }
  return { signes, rot: (-Math.atan2(r.c, r.a) * 180) / Math.PI, cote };
}

/**
 * Une plaque s’imprime en deux passes : une réserve blanche qui dégage les caractères des
 * trames (eau, bâti), puis l’encre, en surimpression — c’est elle qui fonce quand les deux
 * plaques tombent en registre. Les étiquettes de règle, toujours seules, ne se multiplient pas.
 */
function Plaque({ signes, rot, cote, petit, encre, passe, masque }: { signes: Signe[]; rot: number; cote: "debut" | "fin"; petit: number; encre: "bleu" | "rouge"; passe: "reserve" | "encre" | "etiquettes"; masque?: { x0: number; x1: number; y0: number; y1: number } | null }) {
  const classe = passe === "reserve" ? "d-registre__reserve" : passe === "encre" ? `d-registre__${encre}` : `d-registre__${encre}-net d-registre__halo`;
  return (
    <g className={classe} style={{ fontVariantNumeric: "tabular-nums" }}>
      {signes.map((s) => {
        const etiquette = s.genre === "ligne" || s.genre === "colonne";
        if (etiquette !== (passe === "etiquettes")) return null;
        // on dégage la place de l’annonce « hors champ »
        if (masque && s.y > masque.y0 && s.y < masque.y1 && (etiquette || (s.x > masque.x0 && s.x < masque.x1))) return null;
        const tr = `translate(${s.x.toFixed(1)} ${s.y.toFixed(1)}) rotate(${(s.genre === "numV" ? rot - 90 : rot).toFixed(3)})`;
        if (s.genre === "croix") return <text key={s.cle} transform={tr} textAnchor="middle" y={petit * 0.72} fontSize={petit * 2.2} style={{ fontWeight: 400 }}>+</text>;
        if (s.genre === "ligne") return <text key={s.cle} transform={tr} y={-petit * 0.95} textAnchor={cote === "debut" ? "start" : "end"} fontSize={petit * 1.15} style={{ fontWeight: 900, letterSpacing: "0.04em" }}>{s.txt}</text>;
        if (s.genre === "colonne") return <text key={s.cle} transform={`translate(${s.x.toFixed(1)} ${s.y.toFixed(1)})`} textAnchor="middle" fontSize={petit * 1.15} style={{ fontWeight: 900, letterSpacing: "0.04em" }}>{s.txt}</text>;
        return <text key={s.cle} transform={tr} textAnchor="middle" y={petit * 0.36} fontSize={petit} style={{ fontWeight: 600, fontStretch: "70%" }}>{s.txt}</text>;
      })}
    </g>
  );
}

/** L’eau : son nom, répété, découpé par le rivage. Rien n’est tracé. */
const Eau = memo(function Eau({ v, W, H, petit, id }: { v: Vue; W: number; H: number; petit: number; id: string }) {
  const d = useMemo(() => cheminPolygones(port.eau, v), [v]);
  const c = petit * 1.1, interligne = c * 1.62;
  const motif = "fleuve Saint-Laurent    ";
  const rep = Math.ceil(W / (c * 10.6)) + 2;
  const lignes = [];
  for (let k = 0; k * interligne < H + interligne; k++) lignes.push(k);
  return (
    <g>
      <clipPath id={id}>
        <path d={d} clipRule="evenodd" />
      </clipPath>
      <g clipPath={`url(#${id})`} className="d-registre__bleu" fontSize={c} style={{ fontStyle: "italic", fontWeight: 300, letterSpacing: "0.03em", whiteSpace: "pre" }}>
        {lignes.map((k) => (
          <text key={k} x={-((k * 3.7) % 10.6) * c} y={k * interligne} xmlSpace="preserve">
            {motif.repeat(rep)}
          </text>
        ))}
      </g>
    </g>
  );
});

/** La ville : le mot « Québec », serré, découpé par l’emprise des bâtiments. */
const Bati = memo(function Bati({ v, W, H, petit, id }: { v: Vue; W: number; H: number; petit: number; id: string }) {
  const d = useMemo(() => chemin(port.batiments, v, true), [v]);
  const c = petit, interligne = c * 0.8;
  const motif = "QUÉBEC";
  const rep = Math.ceil(W / (c * 2.6)) + 2;
  const lignes = [];
  for (let k = 0; k * interligne < H + interligne; k++) lignes.push(k);
  return (
    <g>
      <clipPath id={id}>
        <path d={d} />
      </clipPath>
      <g clipPath={`url(#${id})`} fontSize={c} style={{ fontWeight: 250, fontStretch: "62%", letterSpacing: "0.02em" }}>
        {lignes.map((k) => (
          <text key={k} x={-((k * 1.3) % 2.6) * c} y={k * interligne}>
            {motif.repeat(rep)}
          </text>
        ))}
      </g>
    </g>
  );
});

export function Exp2({ u, reduit }: PageProps) {
  const [sys, setSys] = useState<Sys>("UTM19_NAD27");
  /** Déplacement donné à la plaque rouge, en mètres du plan (x vers l’est, y vers le nord). */
  const [cible, setCible] = useState<Pt>({ x: 0, y: 0 });
  const [glisse, setGlisse] = useState(false);
  const [direct, setDirect] = useState(false);
  const dep = useAnime2(cible, glisse || direct || reduit, 0.14);
  const [ref, { largeur: W, hauteur: H }] = useTaille<HTMLDivElement>();
  const { petit } = corps(u);
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");

  const L = useMemo(() => lectures(), []);
  const A = L.A, B = sys === "UTM19_NAD27" ? L.B : L.C;
  const ecart: Pt = { x: B.x - A.x, y: B.y - A.y };
  const reste: Pt = { x: ecart.x + dep.x, y: ecart.y + dep.y };
  const dReste = Math.hypot(reste.x, reste.y);
  const cale = Math.hypot(ecart.x + cible.x, ecart.y + cible.y) < 0.5;
  const hors = cible.x === 0 && cible.y === 0;
  const accrocher = (p: Pt): Pt => (Math.hypot(ecart.x + p.x, ecart.y + p.y) < 7 ? { x: -ecart.x, y: -ecart.y } : p);

  const v = useMemo(() => {
    if (W < 10 || H < 10) return null;
    const larg = Math.max(W < 520 ? 880 : 1180, (760 * W) / H);
    return vue(cadre({ x: L.A.x + 110, y: L.A.y + 105 }, larg, W / H), W, H);
  }, [W, H, L]);

  const bleue = useMemo(() => (v ? graduer(repere("UTM19_NAD83", { x: L.A.x, y: L.A.y }), v, { x: 0, y: 0 }, W, H, petit, "debut") : null), [v, W, H, petit, L]);
  const rouge = useMemo(() => {
    if (!v) return null;
    const c = v.inv(W / 2, H / 2);
    return graduer(repere(sys, { x: c.E - dep.x, y: c.N - dep.y }), v, dep, W, H, petit, "fin");
  }, [v, W, H, petit, sys, dep.x, dep.y]);
  const rotation = useMemo(() => { const r = repere(sys, { x: A.x, y: A.y }); return (Math.atan2(r.c, r.a) * 180) / Math.PI; }, [sys, A]);

  // ── glisser la plaque rouge
  const depart = useRef<Pt>({ x: 0, y: 0 });
  const { actif: _glisseActif, ...glisser } = useGlisser(
    ({ dx, dy }) => { if (v) setCible({ x: depart.current.x + dx / v.k, y: depart.current.y - dy / v.k }); },
    { surDebut: () => { depart.current = cible; setGlisse(true); }, surFin: () => { setGlisse(false); setCible((p) => accrocher(p)); } },
  );
  const clavier = (e: KeyboardEvent) => {
    const p = pasClavier(e, 2);
    if (p) { e.preventDefault(); setDirect(true); setCible((q) => accrocher({ x: q.x + p.dx, y: q.y - p.dy })); }
    else if (e.key === "Home") { e.preventDefault(); setDirect(false); setCible({ x: 0, y: 0 }); }
    else if (e.key === "End") { e.preventDefault(); setDirect(false); setCible({ x: -ecart.x, y: -ecart.y }); }
  };
  const action = (p: Pt, s: Sys = sys) => { setDirect(false); setSys(s); setCible(p); };

  // ── positions à l’écran
  const pA = v ? { x: v.x(A.x), y: v.y(A.y) } : { x: 0, y: 0 };
  const pB = v ? { x: v.x(B.x + dep.x), y: v.y(B.y + dep.y) } : { x: 0, y: 0 };
  const bDedans = pB.x > petit && pB.x < W - petit && pB.y > petit && pB.y < H - petit;
  const dPx = Math.hypot(pB.x - pA.x, pB.y - pA.y);
  let ang = (Math.atan2(pB.y - pA.y, pB.x - pA.x) * 180) / Math.PI;
  const angFleche = ang + 90; // « ↑ » pointe vers le haut : on le tourne vers la lecture rouge
  if (ang > 90 || ang < -90) ang += 180;
  // sortie de la fenêtre, quand la lecture rouge est hors champ
  const bord = (() => {
    const dx = pB.x - pA.x, dy = pB.y - pA.y, m = petit * 2.4;
    const ts = [dx > 0 ? (W - m - pA.x) / dx : dx < 0 ? (m - pA.x) / dx : Infinity, dy > 0 ? (H - m - pA.y) / dy : dy < 0 ? (m - pA.y) / dy : Infinity];
    const tt = Math.max(0, Math.min(...ts, 1));
    return { x: pA.x + dx * tt, y: pA.y + dy * tt };
  })();
  const masque = bDedans ? null : { x0: bord.x - petit * 17, x1: bord.x + petit * 3, y0: bord.y - petit * 4.6, y1: bord.y + petit * 3.4 };
  const cCote = petit * 1.9;
  const nPoints = Math.max(0, Math.floor((dPx - cCote * 5.2) / 2 / (cCote * 0.62)));

  // décalage du titre en deux encres : la même direction que le reste à rattraper
  const titreDec = (() => {
    const n = Math.min(1.7, dReste / 224) * 0.05;
    return dReste < 0.3 ? "translate(0,0)" : `translate(${((reste.x / dReste) * n).toFixed(4)}em, ${((-reste.y / dReste) * n).toFixed(4)}em)`;
  })();
  const sens = (val: number, pos: string, neg: string) => (Math.abs(val) < 0.5 ? "" : `${metres(Math.round(Math.abs(val)))} vers ${val > 0 ? pos : neg}`);
  const deplacement = [sens(dep.x, "l’est", "l’ouest"), sens(dep.y, "le nord", "le sud")].filter(Boolean).join(" et ");

  return (
    <div className="d-registre__p d-registre__p2">
      <header className="d-registre__tete">
        <h2 className="d-registre__titre">
          <span>II</span> {EXPERIENCES[2].titre}
        </h2>
        <p className="d-registre__chapo">{EXPERIENCES[2].idee}</p>
      </header>

      <div className="d-registre__gauche">
        <div className="d-registre__coord" role="group" aria-label={`Abscisse ${metres(COORD.E)}, ordonnée ${metres(COORD.N)}`}>
          <p className="d-registre__axe">abscisse E, en mètres</p>
          <p className="d-registre__geant" aria-hidden="true">
            <span className="d-registre__bleu">{nb(COORD.E)}</span>
            <span className="d-registre__rouge" style={{ transform: titreDec }}>{nb(COORD.E)}</span>
          </p>
          <p className="d-registre__axe">ordonnée N, en mètres</p>
          <p className="d-registre__geant" aria-hidden="true">
            <span className="d-registre__bleu">{nb(COORD.N)}</span>
            <span className="d-registre__rouge" style={{ transform: titreDec }}>{nb(COORD.N)}</span>
          </p>
        </div>

        <dl className="d-registre__encres">
          <div>
            <dt className="d-registre__bleu">× bleu — {SCR.UTM19_NAD83.nom}</dt>
            <dd>{A.ou}</dd>
          </div>
          <div>
            <dt className="d-registre__rouge">× rouge — {SCR[sys].nom}</dt>
            <dd>
              {B.ou} <b>{distanceLisible(B.ecart)}</b> plus {B.direction === "est" ? "à l’est" : "au " + B.direction}.
            </dd>
          </div>
        </dl>

        <div className="d-registre__actions" role="group" aria-label="Plaque rouge">
          <button type="button" aria-pressed={hors} onClick={() => action({ x: 0, y: 0 })}>Hors registre</button>
          <button type="button" aria-pressed={cale} onClick={() => action({ x: -ecart.x, y: -ecart.y })}>Caler</button>
          <button type="button" aria-pressed={sys === "MTM7_NAD83"} onClick={() => action({ x: 0, y: 0 }, sys === "MTM7_NAD83" ? "UTM19_NAD27" : "MTM7_NAD83")}>MTM 7</button>
        </div>

        <p className="d-registre__aide">Glissez la plaque rouge, ou flèches du clavier (2 m ; Maj : 20 m).</p>
        <p className="d-registre__releve" aria-live="polite" id={uid + "releve"}>
          {cale ? (
            <>
              <b>En registre.</b> Plaque rouge déplacée de {deplacement}.
            </>
          ) : (
            <>
              Plaque rouge {deplacement ? <>déplacée de {deplacement}</> : <>à sa place</>}. Reste à rattraper : <b>{distanceLisible(dReste)}</b>.
            </>
          )}
        </p>
      </div>

      <div
        className="d-registre__scene d-registre__plaque"
        ref={ref}
        tabIndex={0}
        role="application"
        data-clavier=""
        aria-label="Plaque rouge. Glissez-la, ou déplacez-la avec les flèches (2 m ; Maj : 20 m). Origine : hors registre. Fin : caler."
        aria-describedby={uid + "releve"}
        onKeyDown={clavier}
        {...glisser}
      >
        {v && bleue && rouge && (
          <svg width={W} height={H} viewBox={`0 0 ${W} ${H}`} aria-hidden="true">
            {/* les trames s’arrêtent avant la tête et le pied de la plaque, réservés aux étiquettes */}
            <clipPath id={uid + "champ"}>
              <rect x={0} y={petit * 1.9} width={W} height={Math.max(0, H - petit * 3.8)} />
            </clipPath>
            <g clipPath={`url(#${uid}champ)`}>
              <Bati v={v} W={W} H={H} petit={petit} id={uid + "bati"} />
              <Eau v={v} W={W} H={H} petit={petit} id={uid + "eau"} />
            </g>
            <g className="d-registre__halo" fontSize={petit * 1.1} style={{ letterSpacing: "0.14em" }}>
              <text x={v.x(331760)} y={v.y(5186330)} textAnchor="middle" style={{ fontWeight: 800 }}>CAP DIAMANT</text>
              <text x={v.x(L.B.x) - petit * 2.2} y={v.y(L.B.y) + petit * 0.4} textAnchor="end" style={{ fontWeight: 800 }}>PLACE DE PARIS</text>
            </g>
            <Plaque {...bleue} petit={petit} encre="bleu" passe="reserve" />
            <Plaque {...rouge} petit={petit} encre="rouge" passe="reserve" masque={masque} />
            <Plaque {...bleue} petit={petit} encre="bleu" passe="encre" />
            <Plaque {...rouge} petit={petit} encre="rouge" passe="encre" masque={masque} />
            <Plaque {...bleue} petit={petit} encre="bleu" passe="etiquettes" />
            <Plaque {...rouge} petit={petit} encre="rouge" passe="etiquettes" masque={masque} />

            {/* la cote : des points de conduite et un nombre, le long de l’écart */}
            {bDedans && dPx > cCote * 3.4 && (
              <text className="d-registre__halo" transform={`translate(${(pA.x + pB.x) / 2} ${(pA.y + pB.y) / 2}) rotate(${ang})`} textAnchor="middle" y={cCote * 1.5} fontSize={cCote} style={{ fontWeight: 900 }}>
                {"· ".repeat(nPoints)} {distanceLisible(dReste)} {" ·".repeat(nPoints)}
              </text>
            )}

            {/* les deux signes : les mêmes chiffres, lus sur chaque plaque */}
            <g textAnchor="middle" fontSize={petit * 3.6} style={{ fontWeight: 800 }}>
              <text className="d-registre__bleu" x={pA.x} y={pA.y + petit * 1.2}>×</text>
              {bDedans && <text className="d-registre__rouge" x={pB.x} y={pB.y + petit * 1.2}>×</text>}
            </g>
            <text className="d-registre__bleu-net d-registre__halo" x={pA.x - petit * 2.1} y={pA.y - petit * 0.5} textAnchor="end" fontSize={petit * 1.3} style={{ fontWeight: 900, letterSpacing: "0.06em" }}>NAD83</text>
            {bDedans && (
              <text className="d-registre__rouge-net d-registre__halo" x={pB.x + petit * 1.5} y={pB.y - petit * 0.9} fontSize={petit * 1.3} style={{ fontWeight: 900, letterSpacing: "0.06em" }}>
                {sys === "UTM19_NAD27" ? "NAD27" : "MTM 7"}
              </text>
            )}
            {!bDedans && (
              <g className="d-registre__rouge-net">
                <text className="d-registre__rouge" transform={`translate(${bord.x} ${bord.y}) rotate(${angFleche})`} textAnchor="middle" y={petit * 1.6} fontSize={petit * 4.6} style={{ fontWeight: 800 }}>↑</text>
                <text className="d-registre__halo" x={bord.x - petit * 2.6} y={bord.y - petit * 1.3} textAnchor="end" fontSize={petit * 3} style={{ fontWeight: 900, fontStretch: "80%", strokeWidth: petit * 1.1 }}>{distanceLisible(dReste)}</text>
                <text className="d-registre__halo" x={bord.x - petit * 2.6} y={bord.y + petit * 2.2} textAnchor="end" fontSize={petit * 1.3} style={{ fontWeight: 900, letterSpacing: "0.06em", strokeWidth: petit * 0.7 }}>
                  {sys === "UTM19_NAD27" ? "NAD27" : "MTM 7"}
                </text>
              </g>
            )}
          </svg>
        )}
      </div>

      <div className="d-registre__pied">
        <p>{sys === "UTM19_NAD27" ? NOTIONS_SCR.referentiel : NOTIONS_SCR.projection}</p>
        <p>
          {cale && sys === "UTM19_NAD27" && (
            <>
              Pour mettre les deux encres en registre, il a fallu déplacer la plaque de {distanceLisible(B.ecart)}. C’est la correction qu’un logiciel applique en passant du NAD27 au NAD83 : ici, +{"\u202f"}{metres(Math.round(ecart.x))} en abscisse et +{"\u202f"}{metres(Math.round(ecart.y))} en ordonnée.
            </>
          )}
          {cale && sys === "MTM7_NAD83" && (
            <>
              Les deux signes coïncident ; les deux quadrillages, non. Celui du MTM reste tourné de {nb(Math.abs(rotation), 1)}° : ses fuseaux n’ont pas le même méridien central. Une translation ne suffit pas, il faut reprojeter.
            </>
          )}
          {!cale && (sys === "UTM19_NAD27" ? NOTIONS_SCR.echelle : <>Ici, les chiffres rouges ne ressemblent même plus aux bleus : en MTM 7, ce quai s’écrit {nb(Math.round(exprimer(A.position, "MTM7_NAD83").E))} et {nb(Math.round(exprimer(A.position, "MTM7_NAD83").N))}.</>)}
        </p>
        <p>
          <b>{NOTIONS_SCR.lecon}</b> {NOTIONS_SCR.sig}
        </p>
      </div>
    </div>
  );
}
