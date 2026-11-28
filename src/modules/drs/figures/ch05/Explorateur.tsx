/**
 * Fig. « ch05-explorateur » — douze mécanismes de référencement, un seul arbre (l’érable A).
 *
 * En haut, les mécanismes rangés en deux familles (coordonnées : direct ; identifiants
 * géographiques : indirect) et trois mécanismes particuliers qui empruntent aux deux — un
 * regroupement pédagogique, pas une norme. Chaque bouton porte le glyphe de ce que la référence
 * désigne (point, zone, zone floue, cellule, mesure le long d’une ligne, vecteur).
 * Au centre, le dessin : ce que la référence permet de retrouver, sur le plan du site, en coupe
 * ou à l’échelle du quartier. Valeurs enregistrées à l’encre noire ; lieu retrouvé par une
 * source externe ou une convention (information dérivée) à l’encre d’accent, en tireté.
 */
import { useState, type ReactNode } from "react";
import type { FigureProps } from "../../../../plateforme/types";
import { Choix, Bascule } from "../../../../plateforme/ui";
import { Txt } from "../../../../plateforme/texte";
import { useTaille, corps } from "../../../../plateforme/interactions";
import { repere, pasRond, Motifs, Axes, Echelle, Cote, type Repere } from "../../../../plateforme/plan";
import { nb, nbSouple, m, degres, INSEC } from "../../../../plateforme/format";
import { distance, centroide, sommetsRect, abscisseCurviligne, longueurPolyligne, type Point, type Rect } from "../../../../geometrie/plan";
import { ERABLE, ORIGINE_MTM7, TERRAIN, ECOLE, ALLEE } from "../../contenu/site";
import { FondSite, chemin, rectChemin } from "./fond-site";
import { localVersGeo, localVersMTM7, localVersUTM, celluleArrondi, quadrillageUTM, graticuleLocale, pointDepuisMesure, identifiantMailleTaille, interpolerAdresse, mtm7VersLocal } from "./calculs";
import type { DonneesExplorateur, Famille, IdMecanisme, Implantation, Mecanisme } from "./types";
import "./ch05.css";

const A = ERABLE.position;
const remplir = (t: string, v: Record<string, string>) => t.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? `{${k}}`);

type Projection = "mtm" | "utm";
type Geocodage = "entree" | "centre" | "interpolation";
type Unite = "aire" | "municipalite";
interface Etat {
  comparer: boolean;
  decimales: number;
  projection: Projection;
  geocodage: Geocodage;
  unite: Unite;
  maille: number;
}

export function Explorateur({ donnees, mode }: FigureProps<DonneesExplorateur>) {
  const D = donnees;
  const [id, setId] = useState<IdMecanisme>(D.mecanismes[0].id);
  const [etat, setEtat] = useState<Etat>({ comparer: true, decimales: 5, projection: "mtm", geocodage: "entree", unite: "aire", maille: D.reglages.maille.convention });
  const maj = (p: Partial<Etat>) => setEtat((e) => ({ ...e, ...p }));
  const mec = D.mecanismes.find((x) => x.id === id) ?? D.mecanismes[0];
  const v = valeurs(mec, etat, D);
  const numero = D.mecanismes.indexOf(mec) + 1;
  const famille = D.familles[mec.famille];

  return (
    <div className={"ch05" + (mode === "presentation" ? " ch05--projete" : "")}>
      <Familles D={D} courant={id} onChange={setId} />

      <div className="ch05-detail" aria-live="polite">
        <div className="ch05-dessin-cadre">
          <Reglages mec={mec} etat={etat} maj={maj} D={D} />
          <Dessin mec={mec} etat={etat} D={D} v={v} mode={mode} />
        </div>
        <div className="ch05-fiche">
          <p className="pl-capitales ch05-fiche__famille">
            <GlypheImplantation type={mec.implantation} /> {famille.titre} · {famille.sousTitre}
          </p>
          <h4 className="ch05-fiche__titre">
            <i>{numero}</i> {mec.nom}
          </h4>
          {mec.norme && (
            <p className="ch05-fiche__norme">
              <Txt texte={mec.norme} />
            </p>
          )}
          {mec.emprunte && (
            <p className="ch05-fiche__emprunte">
              <Txt texte={mec.emprunte} />
            </p>
          )}
          <div className="ch05-enregistre">
            <p className="pl-capitales">{D.rubriques.enregistre}</p>
            <p className="ch05-enregistre__valeur" data-testid="ch05-valeur">
              <Txt texte={remplir(mec.enregistre, v)} />
            </p>
            <p className="ch05-enregistre__precision">
              <Txt texte={remplir(mec.precision, v)} />
            </p>
          </div>
          <Rubrique titre={D.rubriques.designe} texte={remplir(mec.designe, v)} derive={mec.famille !== "directe"} />
          <Rubrique titre={D.rubriques.retrouver} texte={remplir(mec.retrouver, v)} />
        </div>
      </div>
      <div className="ch05-rubriques">
        <Rubrique titre={D.rubriques.necessaire} texte={remplir(mec.necessaire, v)} />
        <Rubrique titre={D.rubriques.analyses} texte={remplir(mec.analyses, v)} />
        <Rubrique titre={D.rubriques.limites} texte={remplir(mec.limites, v)} />
      </div>
    </div>
  );
}

function Rubrique({ titre, texte, derive }: { titre: string; texte: string; derive?: boolean }) {
  return (
    <div className="ch05-rubrique" data-derive={derive || undefined}>
      <p className="pl-capitales">{titre}</p>
      <p>
        <Txt texte={texte} />
      </p>
    </div>
  );
}

// ───────────────────────────────────────────── valeurs calculées

const decimalesSecondes = (n: number) => Math.max(0, n - 4);

function valeurs(mec: Mecanisme, e: Etat, D: DonneesExplorateur): Record<string, string> {
  const geo = localVersGeo(A, ORIGINE_MTM7);
  switch (mec.id) {
    case "geographiques": {
      const c = celluleArrondi(geo, e.decimales, ORIGINE_MTM7);
      return {
        lat: degres(c.ecrit.lat, "lat", e.decimales),
        lon: degres(c.ecrit.lon, "lon", e.decimales),
        n: String(e.decimales),
        ns: m(c.nordSud, c.nordSud < 1 ? 2 : 1),
        eo: m(c.estOuest, c.estOuest < 1 ? 2 : 1),
        ecart: m(distance(c.ecrit_local, A), distance(c.ecrit_local, A) < 1 ? 2 : 0),
        sec: String(decimalesSecondes(e.decimales)),
      };
    }
    case "projetees": {
      const en = e.projection === "mtm" ? localVersMTM7(A, ORIGINE_MTM7) : localVersUTM(A, ORIGINE_MTM7);
      const dec = e.projection === "mtm" ? 0 : 1;
      return {
        E: nb(en.E, dec),
        N: nb(en.N, dec),
        systeme: e.projection === "mtm" ? "MTM fuseau 7" : "UTM fuseau 19N",
        epsg: e.projection === "mtm" ? "2949" : "2960",
      };
    }
    case "adresse": {
      const p = pointAdresse(e.geocodage, D);
      const lib = D.reglages.geocodage[e.geocodage];
      return { methode: lib.charAt(0).toLowerCase() + lib.slice(1), distance: m(distance(p, A), 0) };
    }
    case "administratif": {
      const u = e.unite === "aire" ? "aire" : "municipalite";
      return { unite: D.reglages.unite[u], code: mec.dessin[`code_${u}`] ?? "", precision: mec.dessin[`precision_${u}`] ?? "", designe: mec.dessin[`designe_${u}`] ?? "" };
    }
    case "maille": {
      const c = identifiantMailleTaille(A, e.maille);
      return { limite: surLimite(e.maille) ? mec.dessin.limite ?? "" : "", id: c.id, taille: nbSouple(e.maille), aire: nb(e.maille * e.maille) + INSEC + "m²", xmin: nbSouple(c.xmin), xmax: nbSouple(c.xmin + e.maille), ymin: nbSouple(c.ymin), ymax: nbSouple(c.ymin + e.maille) };
    }
    case "relative": {
      const q = pointRelatif(D);
      return { ecart: m(distance(q, A), 1), secteur: nb(D.scene.relatif.azimut) };
    }
    default:
      return {};
  }
}

/** L’arbre est-il exactement sur une limite de mailles ? */
const surLimite = (t: number) => Math.abs(A.x / t - Math.round(A.x / t)) < 1e-9 || Math.abs(A.y / t - Math.round(A.y / t)) < 1e-9;

/** Position retrouvée à partir de la description relative enregistrée (distance, direction notée). */
function pointRelatif(D: DonneesExplorateur): Point {
  const { repere: o, distance: d, azimut: az } = D.scene.relatif;
  const a = (az * Math.PI) / 180;
  return { x: o.x + d * Math.sin(a), y: o.y + d * Math.cos(a) };
}

function pointAdresse(g: Geocodage, D: DonneesExplorateur): Point {
  const t = D.scene.troncon;
  if (g === "entree") return D.scene.entree;
  if (g === "centre") return centroide(sommetsRect(TERRAIN));
  return interpolerAdresse(t.debut, t.fin, t.numDebut, t.numFin, D.scene.numero);
}

// ───────────────────────────────────────────── familles et sélection

function Familles({ D, courant, onChange }: { D: DonneesExplorateur; courant: IdMecanisme; onChange: (id: IdMecanisme) => void }) {
  const groupe = (f: Famille) => D.mecanismes.map((mm, i) => ({ mm, i })).filter((x) => x.mm.famille === f);
  const bouton = ({ mm, i }: { mm: Mecanisme; i: number }, detail?: ReactNode) => (
    <li key={mm.id}>
      <button type="button" className="ch05-meca" aria-pressed={mm.id === courant} onClick={() => onChange(mm.id)} data-mecanisme={mm.id}>
        <GlypheImplantation type={mm.implantation} />
        <i>{i + 1}</i>
        <span className="ch05-meca__nom">{mm.nom}</span>
        {detail && <small>{detail}</small>}
      </button>
    </li>
  );
  return (
    <div className="ch05-familles" role="group" aria-label="Mécanismes de référencement">
      <div className="ch05-familles__deux">
        {(["directe", "indirecte"] as const).map((f) => (
          <section key={f} className="ch05-famille" data-famille={f}>
            <h4 className="pl-capitales">{D.familles[f].titre}</h4>
            <p className="ch05-famille__sous">{D.familles[f].sousTitre}</p>
            <ol>{groupe(f).map((x) => bouton(x))}</ol>
          </section>
        ))}
      </div>
      <section className="ch05-particuliers" data-famille="particulier">
        <div className="ch05-particuliers__tete">
          <h4 className="pl-capitales">{D.familles.particulier.titre}</h4>
          <p className="ch05-famille__sous">{D.familles.particulier.sousTitre}</p>
        </div>
        <ol>{groupe("particulier").map((x) => bouton(x, <Txt texte={x.mm.emprunte ?? ""} />))}</ol>
      </section>
      <p className="ch05-avertissement">
        <Txt texte={D.avertissement} />
      </p>
      <p className="ch05-legende-glyphes" aria-hidden="true">
        {(Object.keys(D.implantations) as Implantation[]).map((k) => (
          <span key={k}>
            <GlypheImplantation type={k} /> {D.implantations[k]}
          </span>
        ))}
      </p>
    </div>
  );
}

/** Glyphe de l’implantation : ce que la référence désigne. */
function GlypheImplantation({ type }: { type: Implantation }) {
  return (
    <svg className="ch05-glyphe" viewBox="0 0 24 16" aria-hidden="true">
      {type === "point" && <circle cx="12" cy="8" r="3.4" className="pl-plein" />}
      {type === "zone" && <rect x="4" y="2.5" width="16" height="11" className="ch05-glyphe__zone" />}
      {type === "zone-floue" && (
        <g className="pl-plein">
          {[[6, 6], [10, 4], [14, 6], [18, 8], [8, 10], [12, 9], [16, 12], [11, 13], [5, 12]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="1.1" />
          ))}
        </g>
      )}
      {type === "cellule" && (
        <>
          <path d="M3 2.5H21V13.5H3ZM9 2.5V13.5M15 2.5V13.5M3 8H21" className="ch05-glyphe__trait" />
          <rect x="9" y="2.5" width="6" height="5.5" className="ch05-glyphe__fort" />
        </>
      )}
      {type === "ligne" && (
        <>
          <path d="M2 11H22M6 9V13M12 9V13M18 9V13" className="ch05-glyphe__trait" />
          <circle cx="15" cy="5" r="2.4" className="pl-plein" />
        </>
      )}
      {type === "vecteur" && (
        <>
          <rect x="2" y="10" width="5" height="5" className="pl-plein" />
          <path d="M5 11L17 4" className="ch05-glyphe__trait" />
          <circle cx="19" cy="3.5" r="2.4" className="pl-plein" />
        </>
      )}
    </svg>
  );
}

// ───────────────────────────────────────────── réglages propres à un mécanisme

function Reglages({ mec, etat, maj, D }: { mec: Mecanisme; etat: Etat; maj: (p: Partial<Etat>) => void; D: DonneesExplorateur }) {
  const R = D.reglages;
  let choix: ReactNode = null;
  if (mec.id === "geographiques")
    choix = <Choix horizontal legende={R.decimales.legende} valeur={String(etat.decimales)} onChange={(x) => maj({ decimales: Number(x) })} options={R.decimales.options.map((n) => ({ valeur: String(n), libelle: String(n) }))} />;
  else if (mec.id === "projetees")
    choix = <Choix horizontal legende={R.projection.legende} valeur={etat.projection} onChange={(x) => maj({ projection: x })} options={[{ valeur: "mtm" as const, libelle: R.projection.mtm }, { valeur: "utm" as const, libelle: R.projection.utm }]} />;
  else if (mec.id === "adresse")
    choix = (
      <Choix
        horizontal
        legende={R.geocodage.legende}
        valeur={etat.geocodage}
        onChange={(x) => maj({ geocodage: x })}
        options={[
          { valeur: "entree" as const, libelle: R.geocodage.entree },
          { valeur: "centre" as const, libelle: R.geocodage.centre },
          { valeur: "interpolation" as const, libelle: R.geocodage.interpolation },
        ]}
      />
    );
  else if (mec.id === "administratif")
    choix = <Choix horizontal legende={R.unite.legende} valeur={etat.unite} onChange={(x) => maj({ unite: x })} options={[{ valeur: "aire" as const, libelle: R.unite.aire }, { valeur: "municipalite" as const, libelle: R.unite.municipalite }]} />;
  else if (mec.id === "maille")
    choix = <Choix horizontal legende={R.maille.legende} valeur={String(etat.maille)} onChange={(x) => maj({ maille: Number(x) })} options={R.maille.options.map((n) => ({ valeur: String(n), libelle: `${n}${INSEC}m` }))} />;
  return (
    <div className="ch05-reglages">
      {choix && <div className="ch05-reglages__choix">{choix}</div>}
      <div className="ch05-reglages__comparer" hidden={mec.id === "tridimensionnelles"}>
        <Bascule actif={etat.comparer} onChange={(c) => maj({ comparer: c })} libelle={D.comparer.libelle} detail={D.comparer.detail} echantillon={<EchantillonArbre />} />
      </div>
    </div>
  );
}

function EchantillonArbre() {
  return (
    <svg viewBox="0 0 26 15">
      <circle cx="13" cy="7.5" r="4" className="ch05-arbre-mesure" />
    </svg>
  );
}

// ───────────────────────────────────────────── le dessin

const ID = "ch05-d";
const SITE: Rect = { xmin: -12, xmax: 112, ymin: -20, ymax: 90 };

function Dessin({ mec, etat, D, v, mode }: { mec: Mecanisme; etat: Etat; D: DonneesExplorateur; v: Record<string, string>; mode: "exploration" | "presentation" }) {
  const [ref, { largeur, hauteur }] = useTaille<HTMLDivElement>();
  const fs = Math.max(mode === "presentation" ? 20 : 16.5, corps(largeur, mode));
  const vue = mec.id === "tridimensionnelles" ? "coupe" : mec.id === "code-postal" || mec.id === "administratif" ? "quartier" : "site";
  return (
    <div ref={ref} className="ch05-dessin" data-vue={vue}>
      {largeur > 0 && hauteur > 0 && (
        <svg width={largeur} height={hauteur} viewBox={`0 0 ${largeur} ${hauteur}`} role="img" aria-label={`${mec.nom} : ${sansGabarit(mec.dessin.titre ?? mec.nom, v)}`}>
          <Motifs id={ID} />
          <defs>
            <pattern id={`${ID}-points-derive`} width="7" height="7" patternUnits="userSpaceOnUse">
              <circle cx="3.5" cy="3.5" r="1.05" className="pl-derive-plein" />
            </pattern>
            <pattern id={`${ID}-points-derive-lache`} width="11" height="11" patternUnits="userSpaceOnUse">
              <circle cx="5.5" cy="5.5" r="1" className="pl-derive-plein" />
            </pattern>
            <pattern id={`${ID}-grain-derive`} width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)">
              <path d="M0 3H6" className="ch05-grain-derive" />
            </pattern>
          </defs>
          {vue === "coupe" ? (
            <VueCoupe l={largeur} h={hauteur} fs={fs} mec={mec} etat={etat} />
          ) : vue === "quartier" ? (
            <VueQuartier l={largeur} h={hauteur} fs={fs} mec={mec} etat={etat} D={D} v={v} />
          ) : (
            <VueSite l={largeur} h={hauteur} fs={fs} mec={mec} etat={etat} D={D} v={v} />
          )}
        </svg>
      )}
    </div>
  );
}
const sansGabarit = (t: string, v: Record<string, string>) => remplir(t, v);

/** Point d’une valeur enregistrée (noir) ou d’un lieu retrouvé (accent), avec son anneau. */
function Repere_({ r, p, derive, rayon = 5 }: { r: Repere; p: Point; derive?: boolean; rayon?: number }) {
  return (
    <g>
      <circle cx={r.x(p.x)} cy={r.y(p.y)} r={rayon * 1.9} className={derive ? "pl-derive-trait" : "pl-trait"} />
      <circle cx={r.x(p.x)} cy={r.y(p.y)} r={rayon} className={derive ? "pl-derive-plein" : "pl-plein"} />
    </g>
  );
}

/** Position mesurée de l’érable A (pour comparer) : cercle noir creux, étiquette « A ». */
function ArbreMesure({ r, fs, libelle, cote = "droite" }: { r: Repere; fs: number; libelle: string; cote?: "droite" | "gauche" }) {
  const [x, y] = r.pt(A);
  return (
    <g className="ch05-comparer">
      <circle cx={x} cy={y} r={fs * 0.42} className="ch05-arbre-mesure" />
      <text x={cote === "droite" ? x + fs * 0.75 : x - fs * 0.75} y={y - fs * 0.55} textAnchor={cote === "droite" ? "start" : "end"} fontSize={fs * 0.82} className="pl-masque">
        {libelle}
      </text>
    </g>
  );
}

function Etiquette({ x, y, fs, children, ancre = "start", classe = "", taille = 1 }: { x: number; y: number; fs: number; children: ReactNode; ancre?: "start" | "middle" | "end"; classe?: string; taille?: number }) {
  return (
    <text x={x} y={y} fontSize={fs * taille} textAnchor={ancre} className={"pl-masque " + classe}>
      {children}
    </text>
  );
}

// ── vue du site (la plupart des mécanismes)

function VueSite({ l, h, fs, mec, etat, D, v }: { l: number; h: number; fs: number; mec: Mecanisme; etat: Etat; D: DonneesExplorateur; v: Record<string, string> }) {
  const geo = localVersGeo(A, ORIGINE_MTM7);
  const cellule = mec.id === "geographiques" ? celluleArrondi(geo, etat.decimales, ORIGINE_MTM7) : null;
  // l’emprise s’élargit si la cellule d’arrondi déborde du site (3 décimales)
  let emprise = SITE;
  if (mec.id === "adresse" && etat.geocodage === "interpolation") {
    const t = D.scene.troncon;
    emprise = { xmin: Math.min(t.debut.x, t.fin.x) - 8, xmax: Math.max(t.debut.x, t.fin.x) + 8, ymin: SITE.ymin, ymax: SITE.ymax };
  }
  if (cellule) {
    const xs = cellule.coins.map((p) => p.x), ys = cellule.coins.map((p) => p.y);
    emprise = { xmin: Math.min(SITE.xmin, Math.min(...xs) - 10), xmax: Math.max(SITE.xmax, Math.max(...xs) + 10), ymin: Math.min(SITE.ymin, Math.min(...ys) - 10), ymax: Math.max(SITE.ymax, Math.max(...ys) + 12) };
  }
  const avecLoupe = !!cellule && Math.max(cellule.nordSud, cellule.estOuest) < 6;
  const marges = { g: fs * (mec.id === "projetees" ? 5.2 : 1.2), d: avecLoupe ? tailleLoupe(l) + fs * 1.6 : fs * 1.2, h: fs * 1.6, b: fs * (mec.id === "projetees" ? 2.4 : 2.2) };
  const r = repere(emprise, l, h, marges);
  const S = D.site;
  const lib = mec.dessin;
  const fond = (
    <FondSite
      r={r}
      fs={fs}
      id={ID}
      rue={D.scene.rue}
      arbres={etat.comparer ? "autres" : "tous"}
      allee={mec.id !== "lineaire"}
      borne={mec.id === "locales"}
      etiquettes={{ ecole: S.ecole, allee: mec.id === "lineaire" ? undefined : S.allee, rue: mec.id === "adresse" && etat.geocodage === "interpolation" ? undefined : S.rue }}
    />
  );
  const echelle = <Echelle r={r} metres={emprise.xmax - emprise.xmin > 200 ? 50 : 20} x={r.zone.g + 4} y={r.zone.b + fs * 1.5} fs={fs} />;
  const comparer = (cote: "droite" | "gauche" = "droite") => etat.comparer && <ArbreMesure r={r} fs={fs} libelle={S.arbre} cote={cote} />;

  switch (mec.id) {
    case "geographiques": {
      const c = cellule!;
      const g = graticuleLocale(c.ecrit, 0.004, ORIGINE_MTM7);
      const p = c.ecrit_local;
      const [px, py] = r.pt(p);
      const loupe = avecLoupe;
      return (
        <g>
          <defs>
            <clipPath id={`${ID}-clip`}>
              <rect x={r.zone.g} y={r.zone.h} width={r.zone.d - r.zone.g} height={r.zone.b - r.zone.h} />
            </clipPath>
          </defs>
          {fond}
          <g clipPath={`url(#${ID}-clip)`}>
            <path d={chemin(r, g.meridien)} className="ch05-graticule" />
            <path d={chemin(r, g.parallele)} className="ch05-graticule" />
          </g>
          <Etiquette x={px + fs * 0.4} y={r.zone.h + fs * 0.9} fs={fs} taille={0.85} classe="pl-gris">
            {lib.meridien ? remplir(lib.meridien, v) : ""}
          </Etiquette>
          <Etiquette x={r.zone.g + 2} y={py + fs * 1.2} fs={fs} taille={0.85} classe="pl-gris">
            {lib.parallele ? remplir(lib.parallele, v) : ""}
          </Etiquette>
          {!loupe && <path d={chemin(r, c.coins, true)} className="pl-derive-zone" fill={`url(#${ID}-grain-derive)`} />}
          {comparer()}
          {etat.comparer && distance(p, A) * r.k > fs * 1.5 && <Cote r={r} a={p} b={A} texte={v.ecart} fs={fs} derivee decalage={0} cote="droite" />}
          <Repere_ r={r} p={p} />
          {!loupe && (
            <Etiquette x={r.x(Math.max(...c.coins.map((q) => q.x))) + fs * 0.4} y={r.y(Math.max(...c.coins.map((q) => q.y))) + fs * 0.9} fs={fs} classe="pl-derive-texte pl-fort" taille={0.9}>
              {remplir(lib.cellule, v)}
            </Etiquette>
          )}
          {loupe && <Loupe r={r} l={l} fs={fs} centre={p} coins={c.coins} cote={Math.max(c.nordSud, c.estOuest) * 1.7} etiquette={remplir(lib.cellule, v)} titre={lib.loupe} comparer={etat.comparer} />}
          {echelle}
        </g>
      );
    }
    case "projetees": {
      const pas = 20;
      const mtm = etat.projection === "mtm";
      const e = r.emprise;
      const lignesE: { valeur: number; ligne: Point[] }[] = [];
      const lignesN: { valeur: number; ligne: Point[] }[] = [];
      if (mtm) {
        const o = ORIGINE_MTM7;
        for (let E = Math.ceil((o.E + e.xmin) / pas) * pas; E <= o.E + e.xmax; E += pas) lignesE.push({ valeur: E, ligne: [mtm7VersLocal({ E, N: o.N + e.ymin }, o), mtm7VersLocal({ E, N: o.N + e.ymax }, o)] });
        for (let N = Math.ceil((o.N + e.ymin) / pas) * pas; N <= o.N + e.ymax; N += pas) lignesN.push({ valeur: N, ligne: [mtm7VersLocal({ E: o.E + e.xmin, N }, o), mtm7VersLocal({ E: o.E + e.xmax, N }, o)] });
      } else {
        const q = quadrillageUTM(e, pas, ORIGINE_MTM7);
        lignesE.push(...q.E);
        lignesN.push(...q.N);
      }
      const z = r.zone;
      // étiquettes : intersection de chaque ligne avec le bord bas (E) ou gauche (N)
      const auBord = (ligne: Point[], bord: "bas" | "gauche"): number | null => {
        const [a, b] = ligne.map((p) => r.pt(p));
        if (bord === "bas") {
          if (Math.min(a[1], b[1]) > z.b + 0.5 || Math.max(a[1], b[1]) < z.b - 0.5) return null;
          const t = (z.b - a[1]) / (b[1] - a[1]);
          return a[0] + t * (b[0] - a[0]);
        }
        if (Math.min(a[0], b[0]) > z.g + 0.5 || Math.max(a[0], b[0]) < z.g - 0.5) return null;
        const t = (z.g - a[0]) / (b[0] - a[0]);
        return a[1] + t * (b[1] - a[1]);
      };
      const [px, py] = r.pt(A);
      return (
        <g>
          <defs>
            <clipPath id={`${ID}-clip`}>
              <rect x={z.g} y={z.h} width={z.d - z.g} height={z.b - z.h} />
            </clipPath>
          </defs>
          {fond}
          <g clipPath={`url(#${ID}-clip)`}>
            {[...lignesE, ...lignesN].map((x, i) => (
              <path key={i} d={chemin(r, x.ligne)} className={mtm ? "ch05-quadrillage" : "ch05-quadrillage ch05-quadrillage--tirete"} />
            ))}
          </g>
          <rect x={z.g} y={z.h} width={z.d - z.g} height={z.b - z.h} className="ch05-cadre" />
          {lignesE.map((x) => {
            const bx = auBord(x.ligne, "bas");
            return bx == null || bx < z.g + fs * 2 || bx > z.d - fs * 2 ? null : (
              <text key={"e" + x.valeur} x={bx} y={z.b + fs * 1.05} textAnchor="middle" fontSize={fs * 0.82} className="pl-gris">
                {nb(x.valeur)}
              </text>
            );
          })}
          {lignesN.map((x) => {
            const by = auBord(x.ligne, "gauche");
            return by == null || by < z.h + fs || by > z.b - fs * 0.5 ? null : (
              <text key={"n" + x.valeur} x={z.g - fs * 0.35} y={by + fs * 0.3} textAnchor="end" fontSize={fs * 0.82} className="pl-gris">
                {nb(x.valeur)}
              </text>
            );
          })}
          <text x={z.d} y={z.b + fs * 2.15} textAnchor="end" fontSize={fs * 0.82} className="pl-gris">
            {remplir(lib.axes, v)}
          </text>
          <path d={`M${px} ${py}V${z.b}M${px} ${py}H${z.g}`} className="pl-rappel" />
          {comparer("gauche")}
          <Repere_ r={r} p={A} />
          <Etiquette x={px + fs * 0.9} y={py - fs * 0.7} fs={fs} classe="pl-fort" taille={0.92}>
            {remplir(lib.point, v)}
          </Etiquette>
        </g>
      );
    }
    case "locales": {
      const [px, py] = r.pt(A);
      const [ox, oy] = r.pt({ x: 0, y: 0 });
      return (
        <g>
          {fond}
          <Axes r={r} origine={{ x: 0, y: 0 }} pas={10} fs={fs} longueurX={105} longueurY={85} />
          <path d={`M${px} ${py}V${oy}M${px} ${py}H${ox}`} className="pl-rappel" />
          {comparer()}
          <Repere_ r={r} p={A} />
          <Etiquette x={px + fs * 0.9} y={py + fs * 1.4} fs={fs} classe="pl-fort" taille={0.95}>
            {remplir(lib.point, v)}
          </Etiquette>
          <Etiquette x={ox + fs * 0.6} y={oy - fs * 0.7} fs={fs} classe="pl-gris" taille={0.82}>
            {remplir(lib.origine, v)}
          </Etiquette>
        </g>
      );
    }
    case "adresse": {
      const p = pointAdresse(etat.geocodage, D);
      const t = D.scene.troncon;
      const [px, py] = r.pt(p);
      const surRue = etat.geocodage === "interpolation";
      return (
        <g>
          {fond}
          {surRue && (
            <g>
              <path d={chemin(r, [t.debut, t.fin])} className="ch05-troncon" />
              {[t.debut, t.fin].map((q, i) => (
                <g key={i}>
                  <path d={`M${r.x(q.x)} ${r.y(q.y) - 6}v12`} className="pl-trait" />
                  <text x={r.x(q.x) + (i ? -4 : 4)} y={r.y(q.y) + fs * 1.35} textAnchor={i ? "end" : "start"} fontSize={fs * 0.82} className="pl-masque">
                    {i ? t.numFin : t.numDebut}
                  </text>
                </g>
              ))}
            </g>
          )}
          <text x={r.x(D.scene.entree.x) + fs * 0.6} y={r.y(TERRAIN.ymin) - fs * 0.45} fontSize={fs * 0.9} className="pl-fort pl-masque">
            {remplir(lib.numero, v)}
          </text>
          {etat.comparer && <Cote r={r} a={p} b={A} texte={v.distance} fs={fs} derivee cote="droite" />}
          {comparer("gauche")}
          <Repere_ r={r} p={p} derive />
          <Etiquette x={px - fs * 0.9} y={py + (surRue ? -fs * 0.9 : fs * 0.35)} fs={fs} ancre="end" classe="pl-derive-texte pl-fort" taille={0.88}>
            {remplir(lib.point, v)}
          </Etiquette>
          {echelle}
        </g>
      );
    }
    case "cadastre": {
      const voisins: Point[][] = D.scene.quartier.lots;
      const [cx, cy] = r.pt({ x: TERRAIN.xmin, y: TERRAIN.ymax });
      return (
        <g>
          <defs>
            <clipPath id={`${ID}-clip`}>
              <rect x={r.zone.g} y={r.zone.h} width={r.zone.d - r.zone.g} height={r.zone.b - r.zone.h} />
            </clipPath>
          </defs>
          <g clipPath={`url(#${ID}-clip)`}>
            {voisins.map((lot, i) => (
              <path key={i} d={chemin(r, lot, true)} className="ch05-lot-voisin" />
            ))}
          </g>
          {fond}
          <path d={rectChemin(r, TERRAIN.xmin, TERRAIN.ymin, TERRAIN.xmax, TERRAIN.ymax)} className="pl-derive-zone" fill={`url(#${ID}-grain-derive)`} />
          <Etiquette x={cx + fs * 0.5} y={cy + fs * 1.3} fs={fs} classe="pl-fort" taille={0.95}>
            {remplir(lib.numero, v)}
          </Etiquette>
          <Etiquette x={cx + fs * 0.5} y={cy + fs * 2.45} fs={fs} classe="pl-derive-texte pl-fort" taille={0.85}>
            {remplir(lib.zone, v)}
          </Etiquette>
          {comparer()}
          {echelle}
        </g>
      );
    }
    case "toponyme": {
      const zone = D.scene.toponyme;
      const c = centroide(zone);
      const [zx, zy] = r.pt({ x: Math.max(...zone.map((q) => q.x)), y: Math.max(...zone.map((q) => q.y)) });
      return (
        <g>
          {fond}
          <path d={chemin(r, zone, true)} fill={`url(#${ID}-points-derive)`} stroke="none" />
          <Repere_ r={r} p={c} derive rayon={4} />
          <Etiquette x={zx + fs * 0.4} y={zy + fs * 0.2} fs={fs} classe="pl-fort" taille={0.92}>
            {remplir(lib.nom, v)}
          </Etiquette>
          <Etiquette x={zx + fs * 0.4} y={zy + fs * 1.35} fs={fs} classe="pl-derive-texte" taille={0.82}>
            {remplir(lib.zone, v)}
          </Etiquette>
          {comparer("gauche")}
          {echelle}
        </g>
      );
    }
    case "relative": {
      const o = D.scene.relatif.repere;
      const q = pointRelatif(D);
      const [ex, ey] = r.pt(o);
      const [qx, qy] = r.pt(q);
      const ang = Math.atan2(qy - ey, qx - ex);
      const fin = { x: qx - Math.cos(ang) * fs * 0.75, y: qy - Math.sin(ang) * fs * 0.75 };
      return (
        <g>
          {fond}
          <rect x={ex - fs * 0.32} y={ey - fs * 0.32} width={fs * 0.64} height={fs * 0.64} className="pl-plein" />
          <Etiquette x={ex - fs * 0.6} y={ey - fs * 0.6} fs={fs} ancre="end" classe="pl-fort" taille={0.85}>
            {remplir(lib.repere, v)}
          </Etiquette>
          <line x1={ex} y1={ey} x2={fin.x} y2={fin.y} className="ch05-vecteur" markerEnd={`url(#${ID}-fleche)`} />
          <Etiquette x={(ex + qx) / 2 - fs * 0.5} y={(ey + qy) / 2 - fs * 0.2} fs={fs} ancre="end" classe="pl-fort" taille={0.9}>
            {remplir(lib.vecteur, v)}
          </Etiquette>
          {comparer()}
          {etat.comparer && distance(q, A) * r.k > fs * 0.8 && <path d={`M${qx} ${qy}L${r.x(A.x)} ${r.y(A.y)}`} className="pl-derive-trait" />}
          <Repere_ r={r} p={q} derive rayon={4.5} />
          <Etiquette x={qx + fs * 0.9} y={qy - fs * 1.5} fs={fs} classe="pl-derive-texte pl-fort" taille={0.85}>
            {remplir(lib.point, v)}
          </Etiquette>
          {echelle}
        </g>
      );
    }
    case "lineaire": {
      const ac = abscisseCurviligne(ALLEE, A);
      const { pied, position } = pointDepuisMesure(ALLEE, ac.abscisse, ac.decalage);
      const L = longueurPolyligne(ALLEE);
      const ticks: Point[] = [];
      for (let s = 0; s <= L + 1e-6; s += 10) ticks.push(pointDepuisMesure(ALLEE, s, 0).pied);
      const [fx, fy] = r.pt(pied);
      const [qx, qy] = r.pt(position);
      const debut = r.pt(ALLEE[0]);
      return (
        <g>
          {fond}
          <path d={chemin(r, ALLEE)} className="ch05-allee-reference" />
          {ticks.map((t, i) => (
            <g key={i}>
              <path d={`M${r.x(t.x)} ${r.y(t.y) - 5}v10`} className="pl-trait" />
              {i % 2 === 0 && Math.abs(i * 10 - ac.abscisse) > 9 && (
                <text x={r.x(t.x)} y={r.y(t.y) - fs * 0.6} textAnchor="middle" fontSize={fs * 0.82} className="pl-masque">
                  {i * 10}
                </text>
              )}
            </g>
          ))}
          <Etiquette x={debut[0] + 2} y={debut[1] + fs * 1.35} fs={fs} classe="pl-gris" taille={0.82}>
            {remplir(lib.origine, v)}
          </Etiquette>
          <Etiquette x={r.x(ALLEE[ALLEE.length - 1].x)} y={r.y(ALLEE[ALLEE.length - 1].y) + fs * 1.35} fs={fs} ancre="end" classe="pl-gris" taille={0.82}>
            {S.allee}
          </Etiquette>
          <path d={`M${fx} ${fy}L${qx} ${qy}`} className="ch05-decalage" />
          <path d={`M${fx - 7} ${fy}h14`} className="pl-trait pl-trait--fort" />
          <Etiquette x={fx + fs * 0.6} y={fy - fs * 0.55} fs={fs} classe="pl-fort" taille={0.9}>
            {remplir(lib.mesure, v)}
          </Etiquette>
          <Etiquette x={fx + fs * 0.6} y={(fy + qy) / 2 + fs * 0.35} fs={fs} classe="pl-fort" taille={0.85}>
            {remplir(lib.decalage, v)}
          </Etiquette>
          {comparer("gauche")}
          <Repere_ r={r} p={position} derive />
          <Etiquette x={qx + fs * 0.9} y={qy + fs * 1.3} fs={fs} classe="pl-derive-texte pl-fort" taille={0.85}>
            {remplir(lib.point, v)}
          </Etiquette>
          {echelle}
        </g>
      );
    }
    case "maille": {
      const t = etat.maille;
      const c = identifiantMailleTaille(A, t);
      const cols = Math.round((TERRAIN.xmax - TERRAIN.xmin) / t), rangs = Math.round((TERRAIN.ymax - TERRAIN.ymin) / t);
      const d: string[] = [];
      for (let i = 0; i <= cols; i++) d.push(`M${r.x(i * t)} ${r.y(0)}V${r.y(TERRAIN.ymax)}`);
      for (let j = 0; j <= rangs; j++) d.push(`M${r.x(0)} ${r.y(j * t)}H${r.x(TERRAIN.xmax)}`);
      const pasLettre = t < 10 ? 2 : 1;
      const [mx, my] = r.pt({ x: c.xmin + t, y: c.ymin + t });
      return (
        <g>
          {fond}
          <path d={d.join("")} className="ch05-carroyage" />
          {Array.from({ length: cols }, (_, i) => i)
            .filter((i) => i % pasLettre === 0 || i === c.col)
            .map((i) => (
              <text key={"c" + i} x={r.x(i * t + t / 2)} y={r.y(TERRAIN.ymax) - fs * 0.45} textAnchor="middle" fontSize={fs * 0.82} className={i === c.col ? "pl-fort" : "pl-gris"}>
                {identifiantMailleTaille({ x: i * t + t / 2, y: 0 }, t).id.replace(/\d+$/, "")}
              </text>
            ))}
          {Array.from({ length: rangs }, (_, j) => j)
            .filter((j) => j % pasLettre === 0 || j === c.rang)
            .map((j) => (
              <text key={"r" + j} x={r.x(0) - fs * 0.35} y={r.y(j * t + t / 2) + fs * 0.3} textAnchor="end" fontSize={fs * 0.82} className={j === c.rang ? "pl-fort" : "pl-gris"}>
                {j + 1}
              </text>
            ))}
          <path d={rectChemin(r, c.xmin, c.ymin, c.xmin + t, c.ymin + t)} className="pl-derive-zone" fill={`url(#${ID}-grain-derive)`} />
          {comparer("gauche")}
          <Etiquette x={mx + fs * 0.4} y={my + fs * 0.1} fs={fs} classe="pl-fort" taille={1.05}>
            {remplir(lib.id, v)}
          </Etiquette>
          <Etiquette x={mx + fs * 0.4} y={my + fs * 1.2} fs={fs} classe="pl-derive-texte" taille={0.82}>
            {remplir(lib.zone, v)}
          </Etiquette>
          {echelle}
        </g>
      );
    }
    default:
      return fond;
  }
}

const tailleLoupe = (l: number) => Math.min(210, Math.max(130, l * 0.25));

/** Loupe : agrandissement autour d’un point quand la cellule d’arrondi est trop petite pour le plan. */
function Loupe({ r, l, fs, centre, coins, cote, etiquette, titre, comparer }: { r: Repere; l: number; fs: number; centre: Point; coins: Point[]; cote: number; etiquette: string; titre?: string; comparer: boolean }) {
  const taille = tailleLoupe(l);
  const x0 = r.largeur - taille - 2, y0 = r.zone.h + fs * 2.2;
  const demi = cote / 2;
  const rl = repere({ xmin: centre.x - demi, xmax: centre.x + demi, ymin: centre.y - demi, ymax: centre.y + demi }, taille, taille);
  const tx = (p: Point): [number, number] => [x0 + rl.x(p.x), y0 + rl.y(p.y)];
  const poly = coins.map((p) => tx(p));
  const [cx, cy] = tx(centre);
  const [ax, ay] = tx(A);
  const visibleA = comparer && ax > x0 && ax < x0 + taille && ay > y0 && ay < y0 + taille;
  const [px, py] = r.pt(centre);
  const ech = pasRond(cote, 4);
  return (
    <g className="ch05-loupe">
      <rect x={px - 7} y={py - 7} width={14} height={14} className="ch05-loupe__mire" />
      <path d={`M${px + 7} ${py - 7}L${x0} ${y0 + taille}`} className="pl-rappel" />
      <rect x={x0} y={y0} width={taille} height={taille} className="ch05-loupe__cadre" />
      <path d={poly.map(([x, y], i) => `${i ? "L" : "M"}${x} ${y}`).join("") + "Z"} className="pl-derive-zone" fill={`url(#${ID}-grain-derive)`} />
      {visibleA && <circle cx={ax} cy={ay} r={fs * 0.42} className="ch05-arbre-mesure" />}
      <circle cx={cx} cy={cy} r={4} className="pl-plein" />
      <text x={x0 + 6} y={y0 + fs * 1.05} fontSize={fs * 0.82} className="pl-capitales-svg pl-gris pl-masque">
        {titre ?? ""}
      </text>
      <text x={x0 + taille} y={y0 + taille + fs * 1.15} textAnchor="end" fontSize={fs * 0.85} className="pl-derive-texte pl-fort">
        {etiquette.split(/(?<=:)\s/).map((ligne, i) => (
          <tspan key={i} x={x0 + taille} dy={i ? fs * 1.1 : 0}>
            {ligne}
          </tspan>
        ))}
      </text>
      <g>
        <path d={`M${x0 + 6} ${y0 + taille - 8}h${ech * rl.k}`} className="pl-axe" />
        <text x={x0 + 6} y={y0 + taille - 12} fontSize={fs * 0.82} className="pl-masque">
          {nbSouple(ech)}
          {INSEC}m
        </text>
      </g>
    </g>
  );
}

// ── vue en coupe (coordonnées tridimensionnelles)

function VueCoupe({ l, h, fs, mec, etat }: { l: number; h: number; fs: number; mec: Mecanisme; etat: Etat }) {
  const en = localVersMTM7(A, ORIGINE_MTM7);
  const H0 = ERABLE.altitudeSol, Ht = ERABLE.altitudeSol + ERABLE.hauteur;
  // repère de la coupe : x = E (m, MTM 7), y = altitude H (m) — même échelle sur les deux axes
  const emprise: Rect = { xmin: en.E - 13, xmax: en.E + 13, ymin: H0 - 3.5, ymax: Ht + 2.5 };
  const r = repere(emprise, l, h, { g: fs * 4.4, d: fs * 1, h: fs * 1.2, b: fs * 3 });
  const lib = mec.dessin;
  const sol = r.y(H0);
  const z = r.zone;
  const ticksH: number[] = [];
  for (let v = Math.ceil(r.emprise.ymin / 2) * 2; v <= r.emprise.ymax - 1; v += 2) ticksH.push(v);
  const ticksE: number[] = [];
  const pasE = r.emprise.xmax - r.emprise.xmin > 60 ? 10 : 5;
  for (let v = Math.ceil(r.emprise.xmin / pasE) * pasE; v <= r.emprise.xmax; v += pasE) ticksE.push(v);
  const centreCouronne = Ht - ERABLE.rayonCouronne;
  const [bx, by] = [r.x(en.E), sol];
  const [sx, sy] = [r.x(en.E), r.y(Ht)];
  return (
    <g>
      {/* sol schématique, sous la ligne de terrain */}
      <rect x={z.g} y={sol} width={z.d - z.g} height={Math.max(0, z.b - sol)} fill={`url(#${ID}-grain-h)`} />
      <path d={`M${z.g} ${sol}H${z.d}`} className="pl-trait" />
      <text x={z.d - 4} y={sol + fs * 1.3} textAnchor="end" fontSize={fs * 0.82} className="pl-gris pl-masque">
        {lib.sol}
      </text>
      {/* axe des altitudes */}
      <path d={`M${z.g} ${z.b}V${z.h}`} className="pl-axe" />
      {ticksH.map((v) => (
        <g key={v}>
          <path d={`M${z.g} ${r.y(v)}h-5`} className="pl-axe" />
          <text x={z.g - 8} y={r.y(v) + fs * 0.3} textAnchor="end" fontSize={fs * 0.82}>
            {nb(v)}
          </text>
        </g>
      ))}
      <text x={z.g + 6} y={z.h + fs * 0.7} fontSize={fs * 0.82} className="pl-gris">
        {lib.axeH}
      </text>
      {ticksE.map((v) => (
        <g key={v}>
          <path d={`M${r.x(v)} ${z.b}v5`} className="pl-axe" />
          <text x={r.x(v)} y={z.b + fs * 1.3} textAnchor="middle" fontSize={fs * 0.82} className="pl-gris">
            {nb(v)}
          </text>
        </g>
      ))}
      <path d={`M${z.g} ${z.b}H${z.d}`} className="pl-axe" />
      <text x={z.d} y={z.b + fs * 2.5} textAnchor="end" fontSize={fs * 0.82} className="pl-gris">
        {lib.axeE}
      </text>
      {/* l’arbre en coupe : contexte */}
      <path d={`M${bx} ${by}V${r.y(centreCouronne)}`} className="ch05-tronc" />
      <circle cx={bx} cy={r.y(centreCouronne)} r={ERABLE.rayonCouronne * r.k} className="ch05-couronne" />
      {/* hauteur mesurée (donnée) et sommet calculé (information) */}
      <path d={`M${bx + ERABLE.rayonCouronne * r.k + fs * 1.6} ${by}V${sy}`} className="pl-trait" />
      <path d={`M${bx + ERABLE.rayonCouronne * r.k + fs * 1.1} ${by}h${fs}M${bx + ERABLE.rayonCouronne * r.k + fs * 1.1} ${sy}h${fs}`} className="pl-trait" />
      <Etiquette x={bx + ERABLE.rayonCouronne * r.k + fs * 2.1} y={(by + sy) / 2 + fs * 0.3} fs={fs} taille={0.88}>
        {lib.hauteur}
      </Etiquette>
      <path d={`M${z.g} ${sy}H${sx}`} className="ch05-rappel-derive" />
      <Repere_ r={r} p={{ x: en.E, y: Ht }} derive rayon={4.5} />
      <Etiquette x={sx - fs * 0.9} y={sy - fs * 0.6} fs={fs} ancre="end" classe="pl-derive-texte pl-fort" taille={0.88}>
        {lib.sommet}
      </Etiquette>
      <path d={`M${z.g} ${by}H${bx}`} className="pl-rappel" />
      <Repere_ r={r} p={{ x: en.E, y: H0 }} rayon={5} />
      <Etiquette x={bx - fs * 0.9} y={by - fs * 0.7} fs={fs} ancre="end" classe="pl-fort" taille={0.9}>
        {lib.base}
      </Etiquette>
    </g>
  );
}

// ── vue du quartier (code postal, unités administratives et statistiques)

function VueQuartier({ l, h, fs, mec, etat, D, v }: { l: number; h: number; fs: number; mec: Mecanisme; etat: Etat; D: DonneesExplorateur; v: Record<string, string> }) {
  const Q = D.scene.quartier;
  const r = repere(Q.emprise, l, h, { g: fs * 0.6, d: fs * 0.6, h: fs * 0.6, b: fs * 2.4 });
  const z = r.zone;
  const lib = mec.dessin;
  const rueAxe = Q.rues[0];
  const [lx, ly] = r.pt({ x: TERRAIN.xmin, y: TERRAIN.ymax });
  const municipal = mec.id === "administratif" && etat.unite === "municipalite";
  const zone = mec.id === "code-postal" ? Q.codePostal : mec.id === "administratif" && etat.unite === "aire" ? Q.aireDiffusion : null;
  const haut = zone ? r.pt({ x: Math.min(...zone.map((p) => p.x)), y: Math.max(...zone.map((p) => p.y)) }) : null;
  return (
    <g>
      <defs>
        <clipPath id={`${ID}-clipq`}>
          <rect x={z.g} y={z.h} width={z.d - z.g} height={z.b - z.h} />
        </clipPath>
      </defs>
      <g clipPath={`url(#${ID}-clipq)`}>
        {municipal && <rect x={z.g} y={z.h} width={z.d - z.g} height={z.b - z.h} fill={`url(#${ID}-points-derive-lache)`} />}
        {Q.lots.map((lot, i) => (
          <path key={i} d={chemin(r, lot, true)} className="ch05-lot-voisin" />
        ))}
        {Q.rues.map((rue, i) => (
          <path key={"b" + i} d={chemin(r, rue.axe)} className="ch05-rue-bord" strokeWidth={Q.largeurRue * r.k + 2} />
        ))}
        {Q.rues.map((rue, i) => (
          <path key={"f" + i} d={chemin(r, rue.axe)} className="ch05-rue-fond" strokeWidth={Q.largeurRue * r.k} />
        ))}
        <path d={rectChemin(r, ECOLE.xmin, ECOLE.ymin, ECOLE.xmax, ECOLE.ymax)} fill={`url(#${ID}-hachures)`} className="ch05-bati" />
        {zone && <path d={chemin(r, zone, true)} className="pl-derive-zone" fill={`url(#${ID}-grain-derive)`} />}
      </g>
      <path d={rectChemin(r, TERRAIN.xmin, TERRAIN.ymin, TERRAIN.xmax, TERRAIN.ymax)} className="pl-trait pl-trait--fort" />
      <rect x={z.g} y={z.h} width={z.d - z.g} height={z.b - z.h} className="ch05-cadre" />
      {rueAxe.nom && (
        <text x={r.x(rueAxe.axe[0].x) + fs * 0.8} y={r.y(rueAxe.axe[0].y) + fs * 0.3} fontSize={fs * 0.82} className="pl-gris ch05-italique">
          {rueAxe.nom}
        </text>
      )}
      {etat.comparer && <circle cx={r.x(A.x)} cy={r.y(A.y)} r={fs * 0.32} className="ch05-arbre-mesure" />}
      <Etiquette x={lx + 3} y={ly - fs * 0.45} fs={fs} taille={0.82} classe="pl-gris">
        {lib.site}
      </Etiquette>
      {zone && haut && (
        <g>
          <Etiquette x={haut[0] + fs * 0.4} y={haut[1] + fs * 1.25} fs={fs} classe="pl-fort" taille={1}>
            {remplir(lib.code, v)}
          </Etiquette>
          <Etiquette x={haut[0] + fs * 0.4} y={haut[1] + fs * 2.4} fs={fs} classe="pl-derive-texte" taille={0.82}>
            {remplir(lib.zone, v)}
          </Etiquette>
        </g>
      )}
      {municipal && (
        <g>
          <Etiquette x={z.g + fs * 0.6} y={z.h + fs * 1.4} fs={fs} classe="pl-fort" taille={1}>
            {remplir(lib.codeMunicipal, v)}
          </Etiquette>
          <Etiquette x={z.g + fs * 0.6} y={z.h + fs * 2.6} fs={fs} classe="pl-derive-texte" taille={0.82}>
            {remplir(lib.municipal, v)}
          </Etiquette>
          {[
            [z.g + 2, (z.h + z.b) / 2, 180],
            [z.d - 2, (z.h + z.b) / 2, 0],
            [(z.g + z.d) / 2, z.h + 2, -90],
            [(z.g + z.d) / 2, z.b - 2, 90],
          ].map(([x, y, a], i) => (
            <path key={i} d="M-14 0H0M-6 -5L0 0L-6 5" transform={`translate(${x} ${y}) rotate(${a})`} className="ch05-prolonge" />
          ))}
        </g>
      )}
      <Echelle r={r} metres={100} x={z.g + 4} y={z.b + fs * 1.6} fs={fs} />
      <text x={z.d} y={z.b + fs * 1.6} textAnchor="end" fontSize={fs * 0.82} className="pl-gris">
        {lib.schema}
      </text>
    </g>
  );
}
