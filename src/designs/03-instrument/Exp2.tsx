/**
 * Expérience 2 — deux graduations sur les mêmes règles.
 * Gravure blanche : NAD83 (SCRS) / UTM 19N. Gravure jaune : NAD27 / UTM 19N, ou NAD83 / MTM 7.
 * On règle UNE paire (E, N) ; chaque graduation la place à un endroit différent de la feuille.
 * Sur la feuille : aiguille ronde et fil plein pour la blanche, aiguille carrée et fil tireté pour la jaune.
 */
import { useMemo, useState } from "react";
import { COORD, EXPERIENCES, NOTIONS_SCR, distanceLisible, dms, lectures, metres, nb, type Lecture as Lec } from "../../core/content";
import { REGION, planEau, vue } from "../../core/geo";
import { SCR, depuisPlan, exprimer, type EN } from "../../core/geodesy";
import { Table, useLit, type Echelle, type Rail } from "./Table";
import { Crans, EchelleGraphique, Lecture } from "./Pieces";
import { FondPort, FondRegion, Station } from "./Cartes";
import { borne, couvrir, fenetre, pasMetres, pxParMetre } from "./outils";

type SysJaune = "UTM19_NAD27" | "MTM7_NAD83";
const DENOMINATEURS = [5000, 25000];
const CENTRE0 = { x: COORD.E + 20, y: COORD.N + 110 };

const lin = (a0: number, a1: number, v0: number, v1: number) => ({
  de: (u: number) => v0 + ((u - a0) * (v1 - v0)) / (a1 - a0),
  vers: (val: number) => a0 + ((val - v0) * (a1 - a0)) / (v1 - v0),
});
const signe = (n: number) => (n >= 0 ? "+" : "−") + nb(Math.abs(Math.round(n)));
const vers = (direction: string) => (/^[eo]/.test(direction) ? `vers l’${direction}` : `vers le ${direction}`);

export function Exp2({ e }: { e: number }) {
  const [coord, setCoord] = useState<EN>(COORD);
  const [ech, setEch] = useState<0 | 1 | 2>(0);
  const [sys, setSys] = useState<SysJaune>("UTM19_NAD27");
  const [centre, setCentre] = useState(CENTRE0);
  const [refTable, lit] = useLit(e, 2, 2, 96);
  const l = Math.max(1, lit.l), h = Math.max(1, lit.h);

  const emprise = useMemo(
    () => (ech === 2 ? couvrir(REGION, l, h) : fenetre(centre.x, centre.y, l / (pxParMetre(DENOMINATEURS[ech]) * e), l, h, ech === 1 ? REGION : undefined)),
    [ech, centre, l, h, e],
  );
  const v = useMemo(() => vue(emprise, l, h, "contain"), [emprise, l, h]);
  const L = useMemo(() => lectures(coord), [coord]);
  const J: Lec = sys === "UTM19_NAD27" ? L.B : L.C;
  const jDedans = J.x >= emprise.xmin && J.x <= emprise.xmax && J.y >= emprise.ymin && J.y <= emprise.ymax;

  // Échelle nominale de la vue régionale (pixel de référence : 1/96 po), arrondie.
  const cr = couvrir(REGION, l, h);
  const denRegion = Math.round(1 / ((l / (cr.xmax - cr.xmin) / e) * (0.0254 / 96)) / 10000) * 10000;

  const pas = pasMetres(v.k, 96 * e);
  // Graduation jaune : valeurs du second système le long des fils de l’aiguille blanche.
  const jx = useMemo(
    () => lin(emprise.xmin, emprise.xmax, exprimer(depuisPlan({ E: emprise.xmin, N: L.A.y }), sys).E, exprimer(depuisPlan({ E: emprise.xmax, N: L.A.y }), sys).E),
    [emprise, L.A.y, sys],
  );
  const jy = useMemo(
    () => lin(emprise.ymin, emprise.ymax, exprimer(depuisPlan({ E: L.A.x, N: emprise.ymin }), sys).N, exprimer(depuisPlan({ E: L.A.x, N: emprise.ymax }), sys).N),
    [emprise, L.A.x, sys],
  );
  const nomB = SCR.UTM19_NAD83.nom, nomJ = SCR[sys].nom;
  const courtJ = sys === "UTM19_NAD27" ? "NAD27" : "MTM 7";
  // Table étroite : on ne grave que les quatre derniers chiffres (la plaquette du fil donne la valeur entière).
  const abrege = (val: number) => nb(Math.round(val) % 10000);
  const blanc = (axe: "E" | "N"): Echelle => ({ ton: "blanc", titre: `${axe} · ${nomB}`, court: `${axe} · NAD83`, de: (u) => u, vers: (val) => val, ...pas, texte: (val) => nb(val), texteCourt: abrege });
  const jaune = (axe: "E" | "N"): Echelle => ({ ton: "jaune", titre: `${axe} · ${nomJ}`, court: `${axe} · ${courtJ}`, ...(axe === "E" ? jx : jy), ...pas, texte: (val) => nb(val), texteCourt: abrege });

  const marge = 10 / v.k;
  const b = { xmin: Math.ceil(emprise.xmin + marge), xmax: Math.floor(emprise.xmax - marge), ymin: Math.ceil(emprise.ymin + marge), ymax: Math.floor(emprise.ymax - marge) };
  const petit = [1, 5, 50][ech], grand = [100, 500, 5000][ech];
  const haut: Rail = {
    echelles: [blanc("E"), jaune("E")],
    curseur: { u: coord.E, lecture: `E ${nb(coord.E)}`, nom: "Abscisse E", valeurTexte: `${nb(coord.E)} mètres`, min: b.xmin, max: b.xmax, pas: petit, grandPas: grand, surChange: (u) => setCoord((c) => ({ ...c, E: Math.round(u) })) },
    suiveur: jDedans ? { u: J.x, lecture: `E ${nb(coord.E)}` } : undefined,
    fuite: !jDedans && (J.x > emprise.xmax || J.x < emprise.xmin) ? { texte: nb(coord.E), sens: J.x > emprise.xmax ? 1 : -1 } : undefined,
  };
  const gauche: Rail = {
    echelles: [blanc("N"), jaune("N")],
    curseur: { u: coord.N, lecture: `N ${nb(coord.N)}`, nom: "Ordonnée N", valeurTexte: `${nb(coord.N)} mètres`, min: b.ymin, max: b.ymax, pas: petit, grandPas: grand, surChange: (u) => setCoord((c) => ({ ...c, N: Math.round(u) })) },
    suiveur: jDedans ? { u: J.y, lecture: `N ${nb(coord.N)}` } : undefined,
    fuite: !jDedans && sys === "UTM19_NAD27" && (J.y > emprise.ymax || J.y < emprise.ymin) ? { texte: nb(coord.N), sens: J.y > emprise.ymax ? 1 : -1 } : undefined,
  };

  const choisirEchelle = (n: 0 | 1 | 2) => {
    setEch(n);
    if (n < 2) setCentre({ x: coord.E + 20, y: coord.N + 110 }); // on remonte la table autour de l’aiguille
  };
  const station = coord.E === COORD.E && coord.N === COORD.N;
  const milieu = (lec: Lec) => {
    if (lec.milieu === "eau") return "Dans l’eau.";
    if (lec.milieu === "terre") return "Sur la terre ferme.";
    if (lec.x < REGION.xmin || lec.x > REGION.xmax || lec.y < REGION.ymin || lec.y > REGION.ymax) return `Hors de la carte, à ${distanceLisible(lec.ecart)} ${vers(lec.direction)}.`;
    const pe = planEau(lec.x, lec.y);
    return pe ? `Dans l’eau${pe.nom ? ` (${pe.nom.toLowerCase()})` : ""}.` : "Sur la terre ferme.";
  };
  const R = exprimer(L.A.position, sys);

  return (
    <>
      <header className="i-tete">
        <h1>{EXPERIENCES[2].titre}</h1>
        <p className="i-tete__geste">Tirez un chariot ou l’aiguille ronde : la carrée lit les mêmes chiffres sur la jaune.</p>
      </header>

      <div className="i-zone">
        <Table
          refTable={refTable}
          lit={lit}
          e={e}
          axeX={[emprise.xmin, emprise.xmax]}
          axeY={[emprise.ymin, emprise.ymax]}
          haut={haut}
          gauche={gauche}
          second={{ ux: J.x, uy: J.y, hors: distanceLisible(J.ecart) }}
          cote={distanceLisible(J.ecart)}
          surLit={(ux, uy) => setCoord({ E: Math.round(borne(ux, b.xmin, b.xmax)), N: Math.round(borne(uy, b.ymin, b.ymax)) })}
          etiquette={`Plan ${ech === 0 ? "du port de Québec" : "de la région de Québec"}. Les coordonnées E ${nb(coord.E)}, N ${nb(coord.N)} désignent deux positions distantes de ${distanceLisible(J.ecart)} selon qu’on les lit en ${nomB} ou en ${nomJ}.`}
        >
          {() => (
            <>
              {ech === 0 ? <FondPort v={v} e={e} /> : <FondRegion v={v} e={e} fin={ech === 1} noms={ech === 1 ? 3 : 2} />}
              <Station v={v} e={e} id="vieux-quebec" nom={ech === 0 && l > 520} ancre="fin" bas />
              <EchelleGraphique v={v} e={e} />
            </>
          )}
        </Table>
      </div>

      <div className="i-regl">
        <Crans<0 | 1 | 2>
          titre="Échelle de la table"
          options={[
            { cle: 0, label: "1:5 000", aria: "Échelle 1 : 5 000" },
            { cle: 1, label: "1:25 000", aria: "Échelle 1 : 25 000" },
            { cle: 2, label: `1:${nb(denRegion)}`, aria: `Échelle 1 : ${nb(denRegion)}` },
          ]}
          valeur={ech}
          surChange={choisirEchelle}
        />
        <Crans<SysJaune>
          titre="Graduation jaune"
          ton="jaune"
          options={[
            { cle: "UTM19_NAD27", label: "NAD27 / UTM 19N" },
            { cle: "MTM7_NAD83", label: "NAD83 / MTM 7" },
          ]}
          valeur={sys}
          surChange={setSys}
        />
        <div className="i-regl__boutons">
          {!station && <button type="button" className="i-bouton" onClick={() => { setCoord(COORD); if (ech < 2) setCentre(CENTRE0); }}>Revenir à la station</button>}
        </div>
      </div>

      <section className="i-lect" aria-label="Lectures et notice">
        {/* 1. ce que la main règle */}
        <div className="i-reglage">
          <span className="i-cap">Réglé · une seule paire de coordonnées</span>
          <p className="i-reglage__val i-reglage__val--paire"><span aria-hidden="true">E</span> {metres(coord.E)}</p>
          <p className="i-reglage__val i-reglage__val--paire"><span aria-hidden="true">N</span> {metres(coord.N)}</p>
        </div>
        {/* 2. ce que l’instrument lit : une plaque par grandeur */}
        <dl className="i-lectures">
          <Lecture nom={<>Lue sur la blanche · {SCR.UTM19_NAD83.court}</>} note={station ? L.A.ou : milieu(L.A)}>
            {dms(L.A.position.lat, "lat", 1)}<br />{dms(L.A.position.lon, "lon", 1)}
          </Lecture>
          <Lecture ton="jaune" nom={<>Lue sur la jaune · {SCR[sys].court}</>} note={station ? J.ou : milieu(J)}>
            {dms(J.position.lat, "lat", 1)}<br />{dms(J.position.lon, "lon", 1)}
          </Lecture>
          <Lecture ton="rouge" grand nom="Écart entre les deux aiguilles" note={`ΔE ${signe(J.dE)} m · ΔN ${signe(J.dN)} m · ${vers(J.direction)}`}>
            {distanceLisible(J.ecart)}
          </Lecture>
          <Lecture ton="jaune" mono nom="L’aiguille ronde, lue sur la jaune" note="Reprojeter, c’est cela : lire l’autre graduation.">
            E {nb(Math.round(R.E))}<br />N {nb(Math.round(R.N))}
          </Lecture>
        </dl>
        {/* 3. la notice */}
        <div className="i-notice">
          <span className="i-cap">Notice · {ech > 0 ? "l’échelle" : sys === "UTM19_NAD27" ? "le référentiel géodésique" : "la projection"}</span>
          <p>{ech > 0 ? NOTIONS_SCR.echelle : sys === "UTM19_NAD27" ? NOTIONS_SCR.referentiel : NOTIONS_SCR.projection}</p>
          <p className="i-notice__lecon">{NOTIONS_SCR.lecon}</p>
        </div>
      </section>
    </>
  );
}
