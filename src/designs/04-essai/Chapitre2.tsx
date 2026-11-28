/**
 * Chapitre II — Mêmes coordonnées, deux endroits.
 * Le défilement est un zoom continu : de la région (les deux bouées se confondent) jusqu’au quai
 * (224 m les séparent), puis très loin (la troisième lecture sort de la carte), et retour au port,
 * où le lecteur déplace lui-même la bouée verte.
 */
import { memo, useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { COORD, EXPERIENCES, LECTURES, NOTIONS_SCR, lectures, distanceLisible, metres, nb } from "../../core/content";
import { PORT, stationVQ, vue, interpolerEmprise, type Emprise } from "../../core/geo";
import { SCR, type EN } from "../../core/geodesy";
import { pasClavier, useGlisser } from "../../core/hooks";
import { TEINTES, borne, pl, traces, transfoMonde, empriseAncree, empriseRegion, largeurVue, detailPort, echelleGraphique, type PropsChapitre } from "./outils";
import { Bouee, Echelle, ListePas, typo, type PasDef } from "./pieces";

const REF = lectures();
const ECART = distanceLisible(REF.B.ecart);
const paire = (c: EN) => `${metres(c.E)} E, ${metres(c.N)} N`;

const PAS: PasDef[] = [
  {
    dit: (
      <>
        Voici deux nombres{" "}: <span className="d-essai__chiffres">{paire(COORD)}</span>
      </>
    ),
    texte: "Sur la carte de la région, ils désignent un seul point : la station.",
  },
  { dit: "Approchez.", texte: NOTIONS_SCR.echelle },
  {
    dit: `${ECART}.`,
    ton: "grand",
    texte: (
      <>
        Les mêmes chiffres, lus dans deux systèmes, ne tombent pas au même endroit.
        <span className="d-essai__alinea">
          <b>Bouée verte, NAD83.</b> {typo(LECTURES[0].ou)}
        </span>
        <span className="d-essai__alinea">
          <b>Bouée rouge, NAD27.</b> {typo(LECTURES[1].ou)}
        </span>
      </>
    ),
  },
  { dit: "Pourquoi ?", notion: "Référentiel géodésique (datum)", texte: NOTIONS_SCR.referentiel },
  { dit: "Et si vous vous trompiez de projection ?", notion: "Projection cartographique", texte: NOTIONS_SCR.projection },
  { dit: NOTIONS_SCR.lecon, notion: "Dans un SIG", texte: NOTIONS_SCR.sig.replace(/^Dans un SIG : /, "").replace(/^./, (c) => c.toUpperCase()) },
];
export const N2 = PAS.length + 1; // + le pas final, « à vous »
const DERNIER = PAS.length; // indice du pas final
const MILIEU = { eau: "dans l’eau", terre: "sur la terre ferme" } as const;

export const Chapitre2 = memo(function Chapitre2({ t, W, H, aller }: PropsChapitre) {
  const T = traces();
  const portrait = W / H < 0.95;
  const fs = Math.max(13, Math.min(portrait ? 20 : 26, (portrait ? 0.036 : 0.0122) * W));
  const sB0 = Math.max(26, (portrait ? 0.09 : 0.034) * W); // taille des bouées
  const refSvg = useRef<SVGSVGElement | null>(null);

  // ── les caméras
  const cam = useMemo(() => {
    const milieu = { x: (REF.A.x + REF.B.x) / 2, y: (REF.A.y + REF.B.y) / 2 };
    return {
      region: empriseRegion(W, H),
      pres: empriseAncree(milieu, portrait ? 640 : 1000, W, H, portrait ? 0.45 : 0.66, portrait ? 0.66 : 0.52),
      loin: empriseAncree(REF.A, (REF.C.x - REF.A.x) / (portrait ? 0.7 : 0.54), W, H, portrait ? 0.14 : 0.35, portrait ? 0.68 : 0.72),
      port: empriseAncree(stationVQ, portrait ? 760 : 1400, W, H, portrait ? 0.42 : 0.62, portrait ? 0.84 : 0.6),
    };
  }, [W, H, portrait]);

  const tv = Math.min(t, DERNIER);
  const z1 = pl(tv, 0.22, 1.9), z2 = pl(tv, 3.3, 3.92), z3 = pl(tv, 4.3, 4.95);
  const e: Emprise = tv <= 3.3 ? interpolerEmprise(cam.region, cam.pres, z1) : tv <= 4.3 ? interpolerEmprise(cam.pres, cam.loin, z2) : interpolerEmprise(cam.loin, cam.port, z3);
  const v = vue(e, W, H);
  const large = largeurVue(e);
  const oPort = detailPort(large);
  const oRegion = pl(Math.log(large), Math.log(9000), Math.log(30000)); // habillage de petite échelle
  const horsCarte = pl(Math.log(large), Math.log(75000), Math.log(100000));

  // ── à vous : la paire de coordonnées devient réglable au dernier pas
  const [coord, setCoord] = useState<EN>(COORD);
  const actif = t > DERNIER - 0.45;
  useEffect(() => {
    if (t < DERNIER - 1.2) setCoord((c) => (c === COORD ? c : COORD));
  }, [t]);
  const L = useMemo(() => (coord === COORD ? REF : lectures(coord)), [coord]);
  const limiter = (c: EN): EN => ({
    E: Math.round(borne(c.E, Math.max(PORT.xmin, cam.port.xmin) + 40, Math.min(PORT.xmax, cam.port.xmax) - 110)),
    N: Math.round(borne(c.N, Math.max(PORT.ymin, cam.port.ymin) + 40, Math.min(PORT.ymax, cam.port.ymax) - 300)),
  });
  const prise = useRef({ dx: 0, dy: 0 });
  const { actif: enMain, ...poignee } = useGlisser(
    ({ x, y }) => {
      const r = refSvg.current!.getBoundingClientRect();
      const p = v.inv(x - r.left - prise.current.dx, y - r.top - prise.current.dy);
      setCoord(limiter({ E: p.E, N: p.N }));
    },
    {
      surDebut: (ev) => {
        const r = refSvg.current!.getBoundingClientRect();
        const [px, py] = v.pt(coord.E, coord.N);
        prise.current = { dx: ev.clientX - r.left - px, dy: ev.clientY - r.top - py };
      },
    },
  );
  const auClavier = (ev: KeyboardEvent) => {
    const d = pasClavier(ev, 5);
    if (!d || !actif) return;
    ev.preventDefault();
    setCoord((c) => limiter({ E: c.E + d.dx, N: c.N - d.dy }));
  };

  // ── positions à l’écran
  const [ax, ay] = v.pt(L.A.x, L.A.y);
  const [bx, by] = v.pt(L.B.x, L.B.y);
  const [cx, cy] = v.pt(REF.C.x, REF.C.y);
  const sB = sB0 * (1 - 0.4 * horsCarte); // plus petites quand la carte entière tient à l’écran
  const ecartPx = Math.hypot(bx - ax, by - ay);
  const oSepare = pl(ecartPx, sB0 * 1.5, sB0 * 3) * (1 - horsCarte);
  const oTriangle = pl(tv, 2.45, 2.9) * (1 - pl(tv, 3.3, 3.5)) * (portrait ? 0 : 1);
  const oLoin = pl(tv, 3.7, 3.98) * (1 - pl(tv, 4.3, 4.5));
  const ech = echelleGraphique(v.k, W * (portrait ? 0.3 : 0.16));
  // Étiquettes longues (les chiffres répétés sur chaque bouée) pendant le récit ; courtes en portrait et au dernier pas.
  const court = portrait ? 1 : pl(tv, 4.5, 4.9);
  const xEtq = (x: number) => x - sB * 0.62;

  return (
    <section className="d-essai__section" style={{ ["--n" as string]: N2 }} aria-labelledby="essai-titre-2">
      <ListePas
        pas={PAS}
        numero="II"
        titre={EXPERIENCES[2].titre}
        idTitre="essai-titre-2"
        mode={() => "halo"}
        surFocusFin={() => { if (!actif) aller(DERNIER, false); }}
        fin={
          <div className="d-essai__avous">
            <p className="d-essai__dit">À vous. Déplacez la bouée verte.</p>
            <p className="d-essai__expl">Au doigt, à la souris ou avec les flèches du clavier (Maj pour aller dix fois plus vite). La bouée rouge porte toujours les mêmes chiffres.</p>
            <dl className="d-essai__releve" aria-live="polite">
              <div>
                <dt>Coordonnées</dt>
                <dd className="d-essai__chiffres">{paire(coord)}</dd>
              </div>
              <div>
                <dt>Lues en NAD83 (SCRS)</dt>
                <dd>bouée verte, {L.A.milieu ? MILIEU[L.A.milieu] : "hors du port"}</dd>
              </div>
              <div>
                <dt>Lues en NAD27</dt>
                <dd>
                  bouée rouge, {distanceLisible(L.B.ecart)} plus au {L.B.direction}, {L.B.milieu ? MILIEU[L.B.milieu] : "hors du port"}
                </dd>
              </div>
              <div>
                <dt>Lues en MTM fuseau 7</dt>
                <dd>
                  à {distanceLisible(L.C.ecart)} vers l’{L.C.direction}, hors de la carte
                </dd>
              </div>
            </dl>
            <p className="d-essai__expl d-essai__plus">Où que vous alliez, l’écart vous suit{" "}: c’est une erreur systématique, pas une imprécision.</p>
            {coord !== COORD && (
              <button type="button" className="d-essai__bouton" onClick={() => setCoord(COORD)}>
                Revenir à la station
              </button>
            )}
          </div>
        }
      />
      <div className="d-essai__scene">
        <svg ref={refSvg} className="d-essai__svg" width={W} height={H} viewBox={`0 0 ${W} ${H}`} role="group" aria-label={`Carte : les coordonnées ${paire(coord)} lues dans deux systèmes de référence.`}>
          <g transform={transfoMonde(v)}>
            <path d={T.eau} className="d-essai__eau" fillRule="evenodd" />
            {oRegion > 0.01 && <path d={T.rivieres} className="d-essai__riviere" opacity={oRegion} />}
            {oPort > 0.01 && (
              <g opacity={oPort}>
                <rect x={T.portCadre.x} y={T.portCadre.y} width={T.portCadre.l} height={T.portCadre.h} className="d-essai__terre" />
                <path d={T.portEau} className="d-essai__eau" fillRule="evenodd" />
                <path d={T.portBati} className="d-essai__bati" />
                <path d={T.portRues} className="d-essai__rue" />
              </g>
            )}
            {horsCarte > 0.01 && <rect x={T.regionCadre.x} y={T.regionCadre.y} width={T.regionCadre.l} height={T.regionCadre.h} className="d-essai__feuille" opacity={horsCarte} />}
          </g>

          {/* habillage : quelques noms selon l’échelle */}
          {oRegion * (1 - horsCarte) > 0.01 && (
            <g opacity={oRegion * (1 - horsCarte)}>
              <text {...pt(v.pt(338200, 5184500))} fontSize={fs} className="d-essai__etq d-essai__etq--lieu">
                Lévis
              </text>
              <text transform={`translate(${v.pt(349000, 5197800).join(" ")}) rotate(-33)`} fontSize={fs} textAnchor="middle" className="d-essai__etq d-essai__etq--lieu">
                île d’Orléans
              </text>
            </g>
          )}
          {oPort > 0.01 && (
            <text transform={`translate(${v.x(332345).toFixed(1)} ${v.y(5186560).toFixed(1)}) rotate(-72)`} fontSize={fs * 1.05} className="d-essai__etq--eau d-essai__etq--large" textAnchor="middle" opacity={oPort}>
              fleuve Saint-Laurent
            </text>
          )}
          {horsCarte > 0.01 && (
            <text x={v.x(368000) - fs * 0.5} y={v.y(5166000) - fs * 0.6} textAnchor="end" fontSize={Math.max(13, fs * 0.9)} className="d-essai__etq d-essai__etq--it" opacity={horsCarte}>
              bord de la carte
            </text>
          )}

          {/* le décalage, décomposé : tant vers l’est, tant vers le nord */}
          {oTriangle > 0 && (
            <g opacity={oTriangle}>
              <path d={`M${ax} ${ay} H${bx} V${by}`} className="d-essai__lien" />
              <text x={bx + fs * 0.7} y={(ay + by) / 2 + fs * 2.2} fontSize={fs} className="d-essai__etq--eau">
                {nb(Math.abs(REF.B.dN))} m vers le nord
              </text>
              <text x={bx + fs * 0.7} y={ay + fs * 0.35} fontSize={fs} className="d-essai__etq--eau">
                {nb(Math.abs(REF.B.dE))} m vers l’est
              </text>
            </g>
          )}

          {/* l’écart */}
          {oSepare > 0 && (
            <g opacity={oSepare}>
              <line x1={ax} y1={ay} x2={bx} y2={by} className="d-essai__cote" />
              <text x={(ax + bx) / 2 - fs * 0.9} y={(ay + by) / 2 + fs * 0.6} textAnchor="end" fontSize={fs * 1.7} className="d-essai__etq d-essai__etq--valeur">
                {distanceLisible(L.B.ecart)}
              </text>
            </g>
          )}

          {/* la troisième lecture, hors de la carte */}
          {oLoin > 0 && (
            <g opacity={oLoin}>
              <line x1={ax + sB * 0.6} y1={ay} x2={cx - sB * 0.5} y2={cy} className="d-essai__cote" markerEnd="url(#essai-pointe-encre)" />
              <text x={(ax + cx) / 2 + (portrait ? 0 : 0.1 * W)} y={(ay + cy) / 2 - fs * 0.8} textAnchor="middle" fontSize={fs * 1.7} className="d-essai__etq d-essai__etq--valeur">
                {distanceLisible(REF.C.ecart)}
              </text>
              <path d={`M${cx} ${cy - sB * 0.3} L${cx + sB * 0.26} ${cy} L${cx} ${cy + sB * 0.3} L${cx - sB * 0.26} ${cy} Z`} className="d-essai__losange" />
              {[`les mêmes coordonnées,`, `lues en ${SCR.MTM7_NAD83.court.replace(" · ", ", ")}`, portrait ? "" : typo(LECTURES[2].ou)].map((ligne, i) => (
                <text key={i} x={Math.min(cx + 0.09 * W, W - 0.03 * W)} y={cy + sB * 0.3 + fs * (1.5 + 1.35 * i)} textAnchor="end" fontSize={fs} className={"d-essai__etq" + (i === 1 ? " d-essai__etq--fort" : " d-essai__etq--it")}>
                  {ligne}
                </text>
              ))}
            </g>
          )}

          {/* les deux bouées : mêmes chiffres, deux systèmes */}
          <Bouee x={bx} y={by} s={sB} genre="rouge" />
          <g
            className={"d-essai__prise" + (actif ? " d-essai__prise--active" : "") + (enMain ? " d-essai__prise--tenue" : "")}
            {...(actif ? poignee : {})}
            onKeyDown={auClavier}
            onFocus={() => { if (!actif) aller(DERNIER, false); }}
            tabIndex={0}
            role="slider"
            aria-roledescription="bouée déplaçable"
            aria-label="Bouée verte : déplacer les coordonnées (flèches du clavier)"
            aria-valuenow={coord.E}
            aria-valuetext={`${paire(coord)} ; lues en NAD83 : ${L.A.milieu ? MILIEU[L.A.milieu] : ""} ; lues en NAD27 : ${distanceLisible(L.B.ecart)} plus loin, ${L.B.milieu ? MILIEU[L.B.milieu] : ""}`}
          >
            <circle cx={ax} cy={ay - sB * 0.55} r={sB * 0.95} className="d-essai__prise-zone" />
            <Bouee x={ax} y={ay} s={sB} genre="verte" />
          </g>

          {/* étiquettes longues : les mêmes chiffres, deux fois */}
          {court < 1 && (
            <g opacity={(1 - court) * (1 - horsCarte)}>
              <g opacity={oSepare}>
                <text x={xEtq(bx)} y={by - sB * 0.78} textAnchor="end" fontSize={fs} className="d-essai__etq d-essai__chiffres-svg">
                  {paire(coord)}
                </text>
                <text x={xEtq(bx)} y={by - sB * 0.78 + fs * 1.35} textAnchor="end" fontSize={fs} className="d-essai__etq d-essai__etq--it">
                  lues en {SCR.UTM19_NAD27.datumNom}
                </text>
              </g>
              <text x={xEtq(ax)} y={ay - sB * 0.78} textAnchor="end" fontSize={fs} className="d-essai__etq d-essai__chiffres-svg">
                {paire(coord)}
              </text>
              <text x={xEtq(ax)} y={ay - sB * 0.78 + fs * 1.35} textAnchor="end" fontSize={fs} className="d-essai__etq d-essai__etq--it" opacity={oSepare}>
                lues en {SCR.UTM19_NAD83.datumNom}
              </text>
            </g>
          )}
          {/* étiquettes courtes */}
          {court > 0 && (
            <g opacity={court * oSepare}>
              <text x={xEtq(bx)} y={by - sB * 0.62} textAnchor="end" fontSize={fs * 1.1} className="d-essai__etq d-essai__etq--fort">
                {SCR.UTM19_NAD27.datumNom}
              </text>
              <text x={xEtq(ax)} y={ay - sB * 0.62} textAnchor="end" fontSize={fs * 1.1} className="d-essai__etq d-essai__etq--fort">
                {SCR.UTM19_NAD83.datumNom}
              </text>
            </g>
          )}

          <Echelle x={W - (portrait ? 0.06 : 0.035) * W} y={H - 0.045 * H} px={ech.px} texte={ech.texte} taille={fs} />

          <defs>
            <marker id="essai-pointe-encre" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="9" markerHeight="9" orient="auto">
              <path d="M0 0 L10 5 L0 10" fill="none" stroke={TEINTES.encre} strokeWidth="1.4" />
            </marker>
          </defs>
        </svg>
      </div>

    </section>
  );
});

const pt = (p: [number, number]) => ({ x: Number(p[0].toFixed(1)), y: Number(p[1].toFixed(1)) });
