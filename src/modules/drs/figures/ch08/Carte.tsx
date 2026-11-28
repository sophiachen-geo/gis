/**
 * Canevas du laboratoire : le plan du site dans le repère local (m), les couches dessinées de bas
 * en haut (bâtiment, zones tampons, résultats, mesures, arbres), le glisser-déposer des arbres et
 * l’outil de mesure. Noir = données ; encre d’accent tiretée = information calculée.
 */
import { useRef, useState, type Dispatch, type RefObject, type PointerEvent as RPointerEvent, type KeyboardEvent as RKeyboardEvent } from "react";
import { Quadrillage, Motifs, Cote, graduations, type Repere } from "../../../../plateforme/plan";
import { useGlisser, pasClavier } from "../../../../plateforme/interactions";
import { m, couple, nbSouple, INSEC } from "../../../../plateforme/format";
import { Bouton } from "../../../../plateforme/ui";
import type { Mode } from "../../../../plateforme/types";
import type { Arbre } from "../../../../geometrie/exposition";
import { type Point, distance, pointLePlusProcheRect, dansRect } from "../../../../geometrie/plan";
import { type EtatLabo, type Action, type Production, segmentMesure, accrocher, modifications, contactExact, ETAPE_ANALYSE } from "./labo";
import type { DonneesLabo } from "./types";

interface Props {
  r: Repere;
  fs: number;
  mode: Mode;
  id: string;
  etat: EtatLabo;
  prod: Production;
  envoyer: Dispatch<Action>;
  d: DonneesLabo;
  refCanevas: RefObject<HTMLDivElement | null>;
}

/** Signe explicite : +4, −13, 0. */
export const signe = (v: number) => (Math.abs(v) < 1e-9 ? "0" : (v > 0 ? "+" : "") + nbSouple(v, 2));

export function Carte({ r, fs: fsBrut, mode, id, etat, prod, envoyer, d, refCanevas }: Props) {
  const svg = useRef<SVGSVGElement>(null);
  // corps de base ; les étiquettes secondaires ne descendent jamais sous 13,5 px (16 px en projection)
  const fmin = mode === "presentation" ? 16 : 13.5;
  const fs = Math.max(fsBrut, fmin / 0.82);
  const [survol, setSurvol] = useState<Point | null>(null);
  const pres = mode === "presentation";
  const { vue, batiment: bat } = etat.scenario;
  const mesure = etat.outil === "mesure" && !pres;
  const tolerance = 14 / Math.max(r.k, 0.01);
  const versPlan = (e: { clientX: number; clientY: number }): Point => {
    const b = svg.current!.getBoundingClientRect();
    return r.inv(e.clientX - b.left, e.clientY - b.top);
  };
  const pret = r.largeur > 10 && r.hauteur > 10;
  const visible = etat.couches;
  const res = prod.resultats;

  // ── placement des étiquettes : chaque étiquette évite les points et les étiquettes déjà posés
  const rp = Math.max(5, fs * 0.34);
  const occupes: { b: Boite; id?: string }[] = [];
  const compte = (o: { id?: string }, sauf?: string) => sauf === undefined || o.id !== sauf;
  const libre = (b: Boite, sauf?: string) => !occupes.some((o) => compte(o, sauf) && chevauche(o.b, b));
  /** Surface de chevauchement avec ce qui est déjà posé (px²). */
  const gene = (b: Boite, sauf?: string) => occupes.reduce((t, o) => (compte(o, sauf) ? t + recouvrement(o.b, b) : t), 0);
  const montrerVerdict = !!res && visible.resultats;
  const cotesArbres: Record<string, boolean> = {};
  if (pret && visible.arbres) {
    for (const a of etat.arbres) {
      const [x, y] = r.pt(a.position);
      occupes.push({ b: [x - rp * 1.6, y - rp * 1.6, x + rp * 1.6, y + rp * 1.6], id: a.id });
    }
    for (const a of etat.arbres) {
      const mod = modifications(etat, a.id);
      if (!mod.position || !mod.initial) continue;
      const [x, y] = r.pt(mod.initial.position);
      occupes.push({ b: [x - rp * 1.3, y - rp * 1.3, x + rp * 1.3, y + rp * 1.3] });
    }
    // marques de contact et nom du bâtiment
    if (montrerVerdict) for (const z of res!.filter((z) => z.atteintePossible)) {
      const [qx, qy] = r.pt(z.pointProche);
      occupes.push({ b: [qx - fs * 0.5, qy - fs * 0.5, qx + fs * 0.5, qy + fs * 0.5] });
    }
    if (visible.batiment) {
      const cx = r.x((bat.xmin + bat.xmax) / 2), by = r.y(bat.ymin), w = largeur(d.batiment.libelle, fs) * 1.08;
      occupes.push({ b: [cx - w / 2, by + fs * 0.35, cx + w / 2, by + fs * 1.5] });
    }
    const ordre = [...etat.arbres].sort((p, q) => Number(q.id === etat.selection) - Number(p.id === etat.selection));
    for (const a of ordre) {
      const [x, y] = r.pt(a.position);
      const choisi = a.id === etat.selection;
      const v = res?.find((z) => z.id === a.id)?.atteintePossible;
      const w = Math.max(
        largeur(`${a.id} · ${m(a.hauteur, 1)}`, fs),
        choisi ? largeur(couple(a.position.x, a.position.y), fs * 0.86) : 0,
        montrerVerdict && v !== undefined ? largeur(v ? d.textes.verdictOui : d.textes.verdictNon, fs * 0.86) : 0,
      );
      const y0 = y - rp * 0.9 - fs * (montrerVerdict ? 2.05 : 0.95), y1 = y - rp * 0.9 + (choisi ? fs * 1.3 : fs * 0.3);
      const dr: Boite = [x + rp * 1.8, y0, x + rp * 1.8 + w, y1], ga: Boite = [x - rp * 1.8 - w, y0, x - rp * 1.8, y1];
      const horsCadre = (b: Boite) => Math.max(0, b[2] - (r.x(vue.xmax) + fs * 3)) + Math.max(0, r.x(vue.xmin) - fs * 0.5 - b[0]);
      const cout = (b: Boite) => gene(b, a.id) + horsCadre(b) * fs * 4;
      const gauche = cout(ga) < cout(dr);
      cotesArbres[a.id] = gauche;
      occupes.push({ b: gauche ? ga : dr, id: a.id });
    }
  }
  /** Étiquette d’un segment [a, b] : première position (le long, d’un côté ou de l’autre) qui ne chevauche rien. */
  const placerSurSegment = (a: Point, b: Point, texte: string, f: number, ts: number[], prefere: "gauche" | "droite", ecart = 0.9) => {
    const [x1, y1] = r.pt(a), [x2, y2] = r.pt(b);
    const ang = Math.atan2(y2 - y1, x2 - x1);
    const w = largeur(texte, f);
    const essais: [number, number][] = [];
    // demi-étendue de l’étiquette dans la direction perpendiculaire au segment
    const nx = -Math.sin(ang), ny = Math.cos(ang);
    const decal = Math.abs(nx) * (w / 2) + Math.abs(ny) * (f * 0.55) + f * 0.3 * ecart;
    for (const t of ts) for (const sens of prefere === "gauche" ? [-1, 1] : [1, -1]) {
      essais.push([x1 + (x2 - x1) * t + nx * decal * sens, y1 + (y2 - y1) * t + ny * decal * sens]);
    }
    const boite = ([cx, cy]: [number, number]): Boite => [cx - w / 2, cy - f * 0.55, cx + w / 2, cy + f * 0.5];
    const choix = essais.find((p) => libre(boite(p))) ?? essais.reduce((m, p) => (gene(boite(p)) < gene(boite(m)) ? p : m), essais[0]);
    occupes.push({ b: boite(choix) });
    return { x: choix[0], y: choix[1] + f * 0.34 };
  };
  const etiquettesDistance: Record<string, { x: number; y: number }> = {};
  if (pret && res && visible.mesures) {
    for (const x of res) {
      if (x.distance <= 1e-9) continue;
      const a = etat.arbres.find((y) => y.id === x.id)!;
      etiquettesDistance[x.id] = placerSurSegment(a.position, x.pointProche, m(x.distance, 2), fs * 0.92, [0.5, 0.32, 0.68, 0.2, 0.8], coteLibre(a.position, x.pointProche));
    }
  }
  let etiquetteMarge: { x: number; y: number } | undefined;
  const xs = res?.find((z) => z.id === etat.selection), as = etat.arbres.find((z) => z.id === etat.selection);
  if (pret && xs && as && visible.resultats && xs.distance > 1e-6 && Math.abs(xs.marge) > 1e-9) {
    const u = { x: (xs.pointProche.x - as.position.x) / xs.distance, y: (xs.pointProche.y - as.position.y) / xs.distance };
    const H = { x: as.position.x + u.x * as.hauteur, y: as.position.y + u.y * as.hauteur };
    etiquetteMarge = placerSurSegment(xs.pointProche, H, `${d.textes.marge} ${signe(xs.marge)} m`, fs * 0.92, [0.5, 0.2, 0.8], coteLibre(as.position, xs.pointProche) === "gauche" ? "droite" : "gauche", 1);
  }
  const etiquettesInconnues: Record<string, { x: number; y: number }> = {};
  if (pret && !res && etat.etape >= 1 && visible.arbres) {
    for (const a of etat.arbres) {
      const q = pointLePlusProcheRect(a.position, bat);
      if (distance(a.position, q) < 1) continue;
      const lg = distance(a.position, q) * r.k;
      const t0 = Math.min(0.5, (fs * 3) / lg);
      etiquettesInconnues[a.id] = placerSurSegment(a.position, q, d.textes.inconnu, fs, [t0, 0.5, Math.min(0.75, t0 * 2)], "gauche", 1.1);
    }
  }

  /** Étiquette autour d’un point : à gauche, à droite, dessous, dessus — la moins gênante. */
  const placerAutour = (x: number, y: number, texte: string, f: number, ecart: number, facultatif = false) => {
    const w = largeur(texte, f);
    const essais: { x: number; y: number; ancre: "start" | "end" | "middle"; b: Boite }[] = [
      { x: x - ecart, y: y + f * 0.34, ancre: "end", b: [x - ecart - w, y - f * 0.55, x - ecart, y + f * 0.5] },
      { x: x + ecart, y: y + f * 0.34, ancre: "start", b: [x + ecart, y - f * 0.55, x + ecart + w, y + f * 0.5] },
      { x, y: y + ecart + f * 0.85, ancre: "middle", b: [x - w / 2, y + ecart, x + w / 2, y + ecart + f * 1.05] },
      { x, y: y - ecart - f * 0.2, ancre: "middle", b: [x - w / 2, y - ecart - f * 1.05, x + w / 2, y - ecart] },
    ];
    const libreE = essais.find((e) => libre(e.b));
    if (!libreE && facultatif) return undefined;
    const choix = libreE ?? essais.reduce((m, e) => (gene(e.b) < gene(m.b) ? e : m), essais[0]);
    occupes.push({ b: choix.b });
    return choix;
  };
  const etiquettesFantomes: Record<string, { x: number; y: number; ancre: "start" | "end" | "middle" }> = {};
  if (pret && visible.arbres) {
    for (const a of etat.arbres) {
      const mod = modifications(etat, a.id);
      if (!mod.position || !mod.initial) continue;
      const [x, y] = r.pt(mod.initial.position);
      const e = placerAutour(x, y, `${a.id} ${couple(mod.initial.position.x, mod.initial.position.y)}`, fs * 0.82, fs * 0.5, true);
      if (e) etiquettesFantomes[a.id] = e;
    }
  }
  const etiquettesContact: Record<string, { x: number; y: number; ancre: "start" | "end" | "middle" } | undefined> = {};
  if (pret && res && visible.resultats) {
    for (const x of res.filter((z) => z.atteintePossible && contactExact(z))) {
      const [qx, qy] = r.pt(x.pointProche);
      etiquettesContact[x.id] = placerAutour(qx, qy, d.textes.contact, fs * 0.9, fs * 0.6);
    }
  }

  const surFond = (e: RPointerEvent) => {
    if (e.button !== 0) return;
    const p = versPlan(e);
    if (mesure) envoyer({ type: "pointMesure", p: accrocher(p, etat, tolerance).point });
    else envoyer({ type: "selectionner", id: dansRect(p, bat) && visible.batiment ? d.batiment.id : null });
  };

  return (
    <div className="ch08-carte" data-outil={mesure ? "mesure" : "selection"}>
      {!pres && (
        <div className="ch08-carte__outils" role="toolbar" aria-label="Outils de la carte">
          <Bouton aria-pressed={etat.outil === "selection"} onClick={() => envoyer({ type: "outil", outil: "selection" })}>
            Sélectionner, déplacer
          </Bouton>
          <Bouton aria-pressed={etat.outil === "mesure"} onClick={() => envoyer({ type: "outil", outil: "mesure" })}>
            Mesurer
          </Bouton>
          <Bouton discret className="ch08-carte__reinit" onClick={() => envoyer({ type: "reinitialiser" })}>
            Revenir au scénario initial
          </Bouton>
          {mesure && (
            <div className="ch08-carte__mesure" role="group" aria-label="Mesures rapides">
              {etat.arbres.map((a) => (
                <Bouton key={a.id} discret onClick={() => envoyer({ type: "mesureArbre", id: a.id })}>
                  {d.textes.mesureArbre.replace("{id}", a.id)}
                </Bouton>
              ))}
              <Bouton discret onClick={() => envoyer({ type: "effacerMesures" })} disabled={!etat.mesures.length && !etat.debutMesure}>
                Effacer les mesures
              </Bouton>
            </div>
          )}
        </div>
      )}
      <div className="ch08-carte__canevas" ref={refCanevas}>
        {pret && (
          <svg
            ref={svg}
            width={r.largeur}
            height={r.hauteur}
            className="ch08-carte__svg"
            role="group"
            aria-label={`${d.couches.batiment.nom}, ${d.couches.arbres.nom} — ${d.repere}`}
            onPointerMove={(e) => setSurvol(versPlan(e))}
            onPointerLeave={() => setSurvol(null)}
          >
            <Motifs id={id} />
            <defs>
              <pattern id={`${id}-hachures-info`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
                <path d="M0 0V6" className="ch08-hachures-info" />
              </pattern>
              <clipPath id={`${id}-cadre`}>
                <rect x={r.x(vue.xmin)} y={r.y(vue.ymax)} width={(vue.xmax - vue.xmin) * r.k} height={(vue.ymax - vue.ymin) * r.k} />
              </clipPath>
              <clipPath id={`${id}-bat`}>
                <rect x={r.x(bat.xmin)} y={r.y(bat.ymax)} width={(bat.xmax - bat.xmin) * r.k} height={(bat.ymax - bat.ymin) * r.k} />
              </clipPath>
            </defs>

            <Cadre r={r} fs={fs} vue={vue} id={id} />
            <rect className="ch08-fond" x={r.x(vue.xmin)} y={r.y(vue.ymax)} width={(vue.xmax - vue.xmin) * r.k} height={(vue.ymax - vue.ymin) * r.k} onPointerDown={surFond} />

            {/* ── bâtiment (donnée) */}
            {visible.batiment && <Batiment r={r} fs={fs} id={id} etat={etat} d={d} envoyer={envoyer} />}

            <g clipPath={`url(#${id}-cadre)`}>
              {/* ── zones tampons (information) */}
              {prod.tampons && visible.tampons && (
                <g className="ch08-tampons">
                  {prod.tampons.map((t) => {
                    const [cx, cy] = r.pt(t.centre);
                    return (
                      <circle key={t.id} cx={cx} cy={cy} r={t.rayon * r.k} className="pl-derive-zone ch08-tampon" data-arbre={t.id}
                        onPointerDown={(e) => { if (!mesure && e.button === 0) envoyer({ type: "selectionner", id: t.id }); }} />
                    );
                  })}
                </g>
              )}
              {/* ── résultats de l’intersection (information) */}
              {res && visible.resultats && (
                <g className="ch08-resultats">
                  <g clipPath={`url(#${id}-bat)`}>
                    {res.filter((x) => x.atteintePossible && !contactExact(x)).map((x) => {
                      const a = etat.arbres.find((y) => y.id === x.id)!;
                      const [cx, cy] = r.pt(a.position);
                      return <circle key={x.id} cx={cx} cy={cy} r={a.hauteur * r.k} fill={`url(#${id}-hachures-info)`} className="ch08-intersection" />;
                    })}
                  </g>
                  {res.filter((x) => x.atteintePossible).map((x) => {
                    const [qx, qy] = r.pt(x.pointProche);
                    return (
                      <g key={x.id} className="ch08-contact">
                        <circle cx={qx} cy={qy} r={fs * 0.42} className="ch08-contact__anneau" />
                        <circle cx={qx} cy={qy} r={fs * 0.16} className="pl-derive-plein" />
                        {etiquettesContact[x.id] && (
                          <text x={etiquettesContact[x.id]!.x} y={etiquettesContact[x.id]!.y} textAnchor={etiquettesContact[x.id]!.ancre} fontSize={fs * 0.9} className="pl-derive-texte pl-masque">
                            {d.textes.contact}
                          </text>
                        )}
                      </g>
                    );
                  })}
                </g>
              )}
            </g>

            {/* ── la question, avant tout calcul : la distance n’est enregistrée nulle part */}
            {!res && etat.etape >= 1 && visible.arbres && (
              <g className="ch08-inconnues" aria-hidden="true">
                {etat.arbres.map((a) => {
                  const q = pointLePlusProcheRect(a.position, bat);
                  const e = etiquettesInconnues[a.id];
                  if (!e) return null;
                  const [x1, y1] = r.pt(a.position), [x2, y2] = r.pt(q);
                  return (
                    <g key={a.id}>
                      <path d={`M${x1} ${y1}L${x2} ${y2}`} className="pl-rappel" />
                      <text x={e.x} y={e.y} fontSize={fs} textAnchor="middle" className="pl-fort pl-masque">
                        {d.textes.inconnu}
                      </text>
                    </g>
                  );
                })}
              </g>
            )}

            {/* ── mesures (information) : distances de l’analyse, puis mesures de l’outil */}
            {visible.mesures && (
              <g className="ch08-mesures">
                {res?.filter((x) => x.distance > 1e-9).map((x) => {
                  const a = etat.arbres.find((y) => y.id === x.id)!;
                  return <CoteDistance key={"d" + x.id} r={r} a={a.position} b={x.pointProche} texte={m(x.distance, 2)} fs={fs * 0.92} etiquette={etiquettesDistance[x.id]} />;
                })}
                {etat.mesures.map((mes) => {
                  const s = segmentMesure(mes, etat);
                  if (!s || s.longueur < 1e-9) return null;
                  return (
                    <g key={mes.id} className="ch08-mesure">
                      <Cote r={r} a={s.a} b={s.b} texte={m(s.longueur, 2)} fs={fs * 0.92} derivee decalage={mes.type === "arbre" && res ? fs * 1.3 : 0} cote={coteLibre(s.a, s.b)} />
                      {[s.a, s.b].map((p, i) => <Croix key={i} p={p} r={r} />)}
                    </g>
                  );
                })}
                {mesure && etat.debutMesure && <Croix p={etat.debutMesure} r={r} />}
                {mesure && etat.debutMesure && survol && (() => {
                  const b = accrocher(survol, etat, tolerance).point;
                  const [x1, y1] = r.pt(etat.debutMesure!), [x2, y2] = r.pt(b);
                  return (
                    <g className="ch08-elastique">
                      <path d={`M${x1} ${y1}L${x2} ${y2}`} className="pl-derive-trait pl-tirete" />
                      <text x={x2 + fs * 0.6} y={y2 - fs * 0.5} fontSize={fs * 0.92} className="pl-derive-texte pl-fort pl-masque">
                        {m(distance(etat.debutMesure!, b), 2)}
                      </text>
                    </g>
                  );
                })()}
              </g>
            )}

            {/* ── marge de l’arbre choisi : hauteur reportée le long de la plus courte distance */}
            {res && visible.resultats && <Marge r={r} fs={fs} etat={etat} prod={prod} d={d} etiquette={etiquetteMarge} />}

            {/* ── arbres (données) */}
            {visible.arbres && (
              <g className="ch08-arbres">
                {etat.arbres.map((a) => {
                  const mod = modifications(etat, a.id);
                  if (!mod.position || !mod.initial) return null;
                  const [x0, y0] = r.pt(mod.initial.position), [x1, y1] = r.pt(a.position);
                  return (
                    <g key={"f" + a.id} className="ch08-fantome" aria-hidden="true">
                      <path d={`M${x0} ${y0}L${x1} ${y1}`} className="ch08-fantome__trait" />
                      <circle cx={x0} cy={y0} r={fs * 0.3} className="ch08-fantome__point" />
                      {etiquettesFantomes[a.id] && (
                        <text x={etiquettesFantomes[a.id].x} y={etiquettesFantomes[a.id].y} fontSize={fs * 0.82} textAnchor={etiquettesFantomes[a.id].ancre} className="pl-gris pl-masque">
                          {a.id}
                          {INSEC}
                          {couple(mod.initial.position.x, mod.initial.position.y)}
                        </text>
                      )}
                    </g>
                  );
                })}
                {etat.arbres.map((a) => (
                  <MarqueArbre key={a.id} arbre={a} r={r} fs={fs} etat={etat} envoyer={envoyer} verdict={res?.find((x) => x.id === a.id)?.atteintePossible} d={d} mesure={mesure} montrerVerdict={montrerVerdict} gauche={!!cotesArbres[a.id]} />
                ))}
              </g>
            )}

            {mesure && <Reticule r={r} fs={fs} etat={etat} envoyer={envoyer} tolerance={tolerance} />}
          </svg>
        )}
      </div>
      {!pres && (
        <p className="ch08-carte__etat" aria-live="off">
          <span>{d.repere}</span>
          <span className="ch08-carte__curseur">curseur{INSEC}: {survol ? couple(survol.x, survol.y, 1) : "—"}</span>
          {mesure && <span>{etat.debutMesure ? "Cliquez le second point (ou Entrée sur le réticule)." : "Cliquez un premier point, ou placez le réticule au clavier."}</span>}
        </p>
      )}
    </div>
  );
}

/** Côté de l’étiquette d’une cote : à droite pour une cote qui descend, à gauche sinon (lisible). */
const coteLibre = (a: Point, b: Point): "gauche" | "droite" => (Math.abs(b.y - a.y) >= Math.abs(b.x - a.x) ? (b.y < a.y ? "gauche" : "droite") : b.x > a.x ? "gauche" : "droite");

/** Cadre gradué de la vue (coordonnées absolues du repère local) et quadrillage de 10 m. */
function Cadre({ r, fs, vue, id }: { r: Repere; fs: number; vue: EtatLabo["scenario"]["vue"]; id: string }) {
  const g = r.x(vue.xmin), dr = r.x(vue.xmax), h = r.y(vue.ymax), b = r.y(vue.ymin);
  const tg = fs * 0.4, ft = Math.max(13.5, fs * 0.82);
  return (
    <g className="ch08-cadre">
      <g clipPath={`url(#${id}-cadre)`}>
        <Quadrillage r={r} pas={10} />
      </g>
      <rect x={g} y={h} width={dr - g} height={b - h} className="ch08-cadre__trait" />
      {graduations(vue.xmin, vue.xmax, 10).map((v) => (
        <g key={"x" + v}>
          <path d={`M${r.x(v)} ${b}v${tg}`} className="pl-axe" />
          <text x={r.x(v)} y={b + tg + ft * 1.05} textAnchor="middle" fontSize={ft}>
            {nbSouple(v)}
          </text>
        </g>
      ))}
      {graduations(vue.ymin, vue.ymax, 10).map((v) => (
        <g key={"y" + v}>
          <path d={`M${g} ${r.y(v)}h${-tg}`} className="pl-axe" />
          <text x={g - tg - ft * 0.3} y={r.y(v) + ft * 0.34} textAnchor="end" fontSize={ft}>
            {nbSouple(v)}
          </text>
        </g>
      ))}
      <text x={dr + ft * 0.45} y={b + ft * 0.35} textAnchor="start" fontSize={ft} className="pl-gris ch08-cadre__axe">
        x (m)
      </text>
      <text x={g - tg - ft * 0.3} y={h - ft * 0.55} textAnchor="start" fontSize={ft} className="pl-gris">
        y (m)
      </text>
    </g>
  );
}

function Batiment({ r, fs, id, etat, d, envoyer }: { r: Repere; fs: number; id: string; etat: EtatLabo; d: DonneesLabo; envoyer: Dispatch<Action> }) {
  const b = etat.scenario.batiment;
  const x = r.x(b.xmin), y = r.y(b.ymax), w = (b.xmax - b.xmin) * r.k, h = (b.ymax - b.ymin) * r.k;
  const choisi = etat.selection === d.batiment.id;
  const o = fs * 0.35;
  return (
    <g className="ch08-batiment" data-choisi={choisi || undefined}
      onPointerDown={(e) => { if (e.button === 0 && etat.outil !== "mesure") { e.stopPropagation(); envoyer({ type: "selectionner", id: d.batiment.id }); } }}>
      <rect x={x} y={y} width={w} height={h} fill={`url(#${id}-hachures)`} className="ch08-batiment__emprise" />
      {choisi && <rect x={x - o} y={y - o} width={w + 2 * o} height={h + 2 * o} className="pl-rappel" />}
      <text x={x + w / 2} y={y + h + fs * 1.25} textAnchor="middle" fontSize={fs} className="pl-fort pl-masque">
        {d.batiment.libelle}
      </text>
    </g>
  );
}

/**
 * La marge de l’arbre choisi, dessinée sur la ligne de plus courte distance : le cercle de rayon h
 * coupe cette ligne au point H. Marge positive : la portée entre dans le bâtiment de Q à H (trait
 * plein épais) ; négative : il manque le segment H → Q (pointillé épais). Même test que d ≤ h.
 */
function Marge({ r, fs, etat, prod, d, etiquette }: { r: Repere; fs: number; etat: EtatLabo; prod: Production; d: DonneesLabo; etiquette?: { x: number; y: number } }) {
  const x = prod.resultats?.find((y) => y.id === etat.selection);
  const a = etat.arbres.find((y) => y.id === etat.selection);
  if (!x || !a || x.distance < 1e-6 || Math.abs(x.marge) < 1e-9 || !etiquette) return null;
  const P = a.position, Q = x.pointProche;
  const u = { x: (Q.x - P.x) / x.distance, y: (Q.y - P.y) / x.distance };
  const H = { x: P.x + u.x * a.hauteur, y: P.y + u.y * a.hauteur };
  const [qx, qy] = r.pt(Q), [hx, hy] = r.pt(H);
  const ang = Math.atan2(qy - hy, qx - hx);
  return (
    <g className="ch08-marge" aria-hidden="true">
      <path d={`M${qx} ${qy}L${hx} ${hy}`} className={"ch08-marge__ecart" + (x.marge > 0 ? "" : " ch08-marge__ecart--manque")} />
      <path d={`M${hx - Math.sin(ang) * 7} ${hy + Math.cos(ang) * 7}l${Math.sin(ang) * 14} ${-Math.cos(ang) * 14}`} className="pl-derive-trait" />
      <text x={etiquette.x} y={etiquette.y} fontSize={fs * 0.92} textAnchor="middle" className="pl-derive-texte pl-fort pl-masque">
        {d.textes.marge} {signe(x.marge)}{INSEC}m
      </text>
    </g>
  );
}

/** Cote d’une distance calculée (accent), étiquette posée par le placement de la carte. */
function CoteDistance({ r, a, b, texte, fs, etiquette }: { r: Repere; a: Point; b: Point; texte: string; fs: number; etiquette?: { x: number; y: number } }) {
  const [x1, y1] = r.pt(a), [x2, y2] = r.pt(b);
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const tick = (X: number, Y: number) => `M${X - Math.sin(ang) * 5} ${Y + Math.cos(ang) * 5}l${Math.sin(ang) * 10} ${-Math.cos(ang) * 10}`;
  const e = etiquette ?? { x: (x1 + x2) / 2, y: (y1 + y2) / 2 };
  return (
    <g className="pl-cote pl-derive">
      <path d={`M${x1} ${y1}L${x2} ${y2}${tick(x1, y1)}${tick(x2, y2)}`} className="pl-cote__trait" />
      <text x={e.x} y={e.y} textAnchor="middle" fontSize={fs} className="pl-fort pl-masque">
        {texte}
      </text>
    </g>
  );
}

type Boite = [number, number, number, number];
const chevauche = (a: Boite, b: Boite) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];
const recouvrement = (a: Boite, b: Boite) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
/** Largeur approchée d’un texte en Archivo (chasse 88 %). */
const largeur = (t: string, f: number) => t.length * f * 0.54;

function Croix({ p, r }: { p: Point; r: Repere }) {
  const [x, y] = r.pt(p);
  return <path d={`M${x - 4} ${y - 4}L${x + 4} ${y + 4}M${x + 4} ${y - 4}L${x - 4} ${y + 4}`} className="pl-trait ch08-croix" />;
}

function MarqueArbre({ arbre, r, fs, etat, envoyer, verdict, d, mesure, montrerVerdict, gauche }: {
  arbre: Arbre; r: Repere; fs: number; etat: EtatLabo; envoyer: Dispatch<Action>; verdict: boolean | undefined; d: DonneesLabo; mesure: boolean; montrerVerdict: boolean; gauche: boolean;
}) {
  const depart = useRef<Point | null>(null);
  const bouge = useRef(false);
  const { gestes, actif } = useGlisser(
    ({ dx, dy }) => {
      if (!depart.current) return;
      if (!bouge.current && Math.hypot(dx, dy) < 3) return;
      bouge.current = true;
      envoyer({ type: "deplacer", id: arbre.id, position: { x: depart.current.x + dx / r.k, y: depart.current.y - dy / r.k } });
    },
    {
      surDebut: () => {
        depart.current = { ...arbre.position };
        bouge.current = false;
        envoyer({ type: "selectionner", id: arbre.id });
      },
      surFin: () => {
        depart.current = null;
      },
    },
  );
  const [x, y] = r.pt(arbre.position);
  const choisi = etat.selection === arbre.id;
  const { x: X, y: Y } = arbre.position;
  const rp = Math.max(5, fs * 0.34);
  const ex = gauche ? -rp * 1.8 : rp * 1.8, ancre = gauche ? "end" : "start";
  const texteCoord = couple(X, Y);
  const clavier = (e: RKeyboardEvent) => {
    const p = pasClavier(e, 1);
    if (p) {
      e.preventDefault();
      envoyer({ type: "decaler", id: arbre.id, dx: p.dx, dy: p.dy });
    }
  };
  return (
    <g
      className="ch08-arbre"
      data-arbre={arbre.id}
      data-choisi={choisi || undefined}
      data-actif={actif || undefined}
      transform={`translate(${x} ${y})`}
      tabIndex={0}
      role="slider"
      aria-label={`${arbre.id} · ${arbre.essence} · ${m(arbre.hauteur, 1)}. Flèches : déplacer de 1 m ; Maj + flèches : 10 m.`}
      aria-valuetext={texteCoord}
      aria-valuenow={X}
      aria-valuemin={etat.scenario.vue.xmin}
      aria-valuemax={etat.scenario.vue.xmax}
      onFocus={() => envoyer({ type: "selectionner", id: arbre.id })}
      onKeyDown={clavier}
      onPointerDown={mesure ? undefined : gestes.onPointerDown}
      onPointerMove={gestes.onPointerMove}
      onPointerUp={gestes.onPointerUp}
      onPointerCancel={gestes.onPointerCancel}
      style={{ touchAction: "none" }}
    >
      <circle r={rp * 3} className="ch08-arbre__prise" />
      <rect x={-rp * 2.6} y={-rp * 2.6} width={rp * 5.2} height={rp * 5.2} className="ch08-arbre__focus" />
      {choisi && <circle r={rp * 2} className="ch08-arbre__choix" />}
      <circle r={rp} className="pl-plein" />
      <text x={ex} y={-rp * 0.9} fontSize={fs} textAnchor={ancre} className="pl-masque">
        <tspan className="pl-fort">{arbre.id}</tspan>
        <tspan>
          {" · "}
          {m(arbre.hauteur, 1)}
        </tspan>
      </text>
      {(choisi || actif) && (
        <text x={ex} y={-rp * 0.9 + fs * 1.1} fontSize={fs * 0.86} textAnchor={ancre} className="pl-masque ch08-arbre__coord">
          {texteCoord}
        </text>
      )}
      {montrerVerdict && verdict !== undefined && (
        <text x={ex} y={-rp * 0.9 - fs * 1.1} fontSize={fs * 0.86} textAnchor={ancre} className={"pl-derive-texte pl-masque" + (verdict ? " pl-fort" : "")}>
          {verdict ? d.textes.verdictOui : d.textes.verdictNon}
        </text>
      )}
    </g>
  );
}

/** Réticule de l’outil de mesure, pour placer les points au clavier. */
function Reticule({ r, fs, etat, envoyer, tolerance }: { r: Repere; fs: number; etat: EtatLabo; envoyer: Dispatch<Action>; tolerance: number }) {
  const p = etat.reticule;
  const [x, y] = r.pt(p);
  const a = accrocher(p, etat, tolerance);
  const [ax, ay] = r.pt(a.point);
  const clavier = (e: RKeyboardEvent) => {
    const k = pasClavier(e, 1);
    if (k) {
      e.preventDefault();
      envoyer({ type: "reticule", p: { x: p.x + k.dx, y: p.y + k.dy } });
    } else if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      envoyer({ type: "pointMesure", p: a.point });
    }
  };
  return (
    <g
      className="ch08-reticule"
      tabIndex={0}
      role="slider"
      aria-label="Réticule de mesure. Flèches : déplacer de 1 m (Maj : 10 m) ; Entrée : placer un point."
      aria-valuetext={couple(a.point.x, a.point.y)}
      aria-valuenow={a.point.x}
      aria-valuemin={etat.scenario.vue.xmin}
      aria-valuemax={etat.scenario.vue.xmax}
      onKeyDown={clavier}
    >
      <path d={`M${x - 14} ${y}H${x - 4}M${x + 4} ${y}H${x + 14}M${x} ${y - 14}V${y - 4}M${x} ${y + 4}V${y + 14}`} className="pl-trait pl-trait--fort" />
      {a.cible !== "grille" && <circle cx={ax} cy={ay} r={7} className="ch08-reticule__accroche" />}
      <rect x={x - 18} y={y - 18} width={36} height={36} className="ch08-reticule__focus" />
      <text x={x + 16} y={y + fs * 1.2} fontSize={fs * 0.86} className="pl-masque">
        {couple(a.point.x, a.point.y)}
      </text>
    </g>
  );
}
