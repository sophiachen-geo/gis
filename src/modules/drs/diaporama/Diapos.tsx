/** Les diapositives simples du diaporama (une par gabarit). Les textes viennent de contenu/diaporama.ts. */
import type { DiapoProps, DefinitionOfficielle } from "../../../plateforme/types";
import { port } from "../../../core/geo";
import { chemin, type Emprise } from "../../../core/geo";
import { lire, versPlan, depuisPlan, distance } from "../../../core/geodesy";
import { nb } from "../../../plateforme/format";
import { Photo, T, Epingle, Etiquette, DefCarte, montre } from "./commun";
import { CarteSvg, ImageGeo, EpingleCarte } from "./cartes";
import { CARTES, CREDIT_SENTINEL, CREDIT_OSM, type IdPhoto } from "./images";

const ENTETE = ({ sur, titre, className = "" }: { sur: string; titre: string; className?: string }) => (
  <header className={`dpm-entete ${className}`}>
    <p className="dp-sur dp-doux">{sur}</p>
    <h1 className="dp-titre">
      <T t={titre} />
    </h1>
  </header>
);

// ───────────────────────────────────────── 1. titre
export function Titre({ donnees: d }: DiapoProps<{ sur: string; titre: string; sousTitre: string; objectifsTitre: string; objectifs: string[]; photo: IdPhoto }>) {
  return (
    <div className="dpm-titre">
      <Photo id={d.photo} className="dpm-plein" position="50% 62%" coin="hd" />
      <div className="dpm-titre__voile" aria-hidden="true" />
      <div className="dpm-titre__texte">
        <p className="dp-sur">{d.sur}</p>
        <h1 className="dp-titre dp-titre--geant">{d.titre}</h1>
        <p className="dpm-titre__sous">{d.sousTitre}</p>
        <div className="dpm-titre__objectifs">
          <p className="dp-sur">{d.objectifsTitre}</p>
          <ol>
            {d.objectifs.map((o, i) => (
              <li key={i}>
                <span aria-hidden="true">{i + 1}</span>
                {o}
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  );
}

// ───────────────────────────────────────── 3. « 12 »
const CLES: Record<string, string> = { quoi: "Quoi", quand: "Quand", ou: "Où" };
type Genre = "quoi" | "quand" | "ou";
export function Douze({
  donnees: d,
  revelation: r,
}: DiapoProps<{ sur: string; titre: string; valeur: string; unite: string; lignes: { texte: string; genre: Genre }[]; legendes: string[]; photo: IdPhoto; carte: { x: number; y: number; largeur: number; etiquette: string } }>) {
  const legende = d.legendes[Math.min(r, d.legendes.length - 1)];
  const c = d.carte;
  return (
    <div className="dpm-douze" data-r={r}>
      <div className="dpm-douze__texte">
        <ENTETE sur={d.sur} titre={d.titre} />
        <p className="dpm-douze__valeur" aria-label={r >= 1 ? d.valeur + d.unite : d.valeur}>
          <span>{d.valeur}</span>
          <span className="dpm-douze__unite" {...montre(r, 1, "gauche")}>
            {d.unite}
          </span>
        </p>
        <ul className="dpm-douze__lignes">
          {d.lignes.map((l, i) => (
            <li key={i} data-genre={l.genre} {...montre(r, i + 2, "gauche")}>
              <span className="dpm-douze__cle">
                {l.genre === "ou" && <Epingle />}
                {CLES[l.genre]}
              </span>
              <span>
                <T t={l.texte} />
              </span>
            </li>
          ))}
        </ul>
        <p className="dp-texte dpm-douze__legende" key={r}>
          <T t={legende} />
        </p>
      </div>
      <div className="dpm-douze__visuel">
        <p className="dpm-douze__mystere" aria-hidden="true" data-cache={r >= 2 || undefined}>
          ?
        </p>
        <div className="dpm-douze__photo" {...montre(r, 2, "zoom")}>
          <Photo id={d.photo} className="dpm-remplir" />
        </div>
        <div className="dpm-douze__carte" {...montre(r, 4, "zoom")}>
          <CarteSvg
            className="dpm-remplir"
            titre={`Image satellite : la position de ${c.etiquette}`}
            emprise={{ xmin: c.x - c.largeur / 2, xmax: c.x + c.largeur / 2, ymin: c.y - c.largeur / 3, ymax: c.y + c.largeur / 3 }}
          >
            {(v) => (
              <>
                <ImageGeo carte={CARTES.ville} v={v} />
                <circle className="dpm-halo" cx={v.x(c.x)} cy={v.y(c.y)} r={26} />
                <EpingleCarte x={v.x(c.x)} y={v.y(c.y)} taille={34} />
              </>
            )}
          </CarteSvg>
          <span className="dp-credit dpm-credit-carte">{CREDIT_SENTINEL}</span>
        </div>
      </div>
    </div>
  );
}

// ───────────────────────────────────────── 4. deux façons
export function DeuxFacons({
  donnees: d,
  revelation: r,
}: DiapoProps<{ sur: string; titre: string; cartes: { photo: IdPhoto; nom: string; texte: string; exemples: string[]; icone: "epingle" | "etiquette"; definition?: DefinitionOfficielle }[]; conclusion: string }>) {
  return (
    <div className="dpm-deux dpm-cadre">
      <ENTETE sur={d.sur} titre={d.titre} />
      <div className="dpm-deux__cartes">
        {d.cartes.map((c, i) => (
          <article key={c.nom} className="dpm-deux__carte" {...montre(r, i, "zoom")}>
            <Photo id={c.photo} className="dpm-deux__photo" position="50% 40%" />
            <div className="dpm-deux__corps">
              <h2>
                {c.icone === "epingle" ? <Epingle /> : <Etiquette />}
                {c.nom}
              </h2>
              <p className="dp-petit dp-doux">{c.texte}</p>
              <ul>
                {c.exemples.map((e) => (
                  <li key={e}>{e}</li>
                ))}
              </ul>
              {c.definition && <DefCarte def={c.definition} className="dpm-def--compacte" />}
            </div>
          </article>
        ))}
      </div>
      <p className="dp-texte dpm-deux__conclusion" {...montre(r, 2)}>
        <T t={d.conclusion} />
      </p>
    </div>
  );
}

// ───────────────────────────────────────── 5. mêmes chiffres, autre lieu (NAD83 / NAD27)
const P_SYS = { E: 331500, N: 5187200 };
const LU_27 = lire(P_SYS, "UTM19_NAD27");
const Q_SYS = versPlan(LU_27);
export const ECART_SYS = distance(depuisPlan(P_SYS), LU_27);
const FOCUS = { E: (P_SYS.E + Q_SYS.E) / 2, N: (P_SYS.N + Q_SYS.N) / 2 };

export function Systeme({
  donnees: d,
  revelation: r,
}: DiapoProps<{ sur: string; titre: string; coordonnees: string; lectures: { nom: string; texte: string }[]; morale: string; definition?: DefinitionOfficielle }>) {
  return (
    <div className="dpm-sys">
      <CarteSvg
        className="dpm-plein dpm-sys__carte"
        titre="Plan du Vieux-Port de Québec : le même couple de coordonnées lu dans deux référentiels"
        emprise={{ xmin: FOCUS.E - 650, xmax: FOCUS.E + 650, ymin: FOCUS.N - 450, ymax: FOCUS.N + 250 }}
        cadrer={(w, h) => {
          // paysage : le panneau occupe la gauche, le lieu se place aux deux tiers ; portrait : en haut, au centre
          const portrait = w / h < 1.1;
          const largeurM = portrait ? 620 : 1300;
          const hm = (h / w) * largeurM;
          const xmin = FOCUS.E - (portrait ? 0.5 : 0.66) * largeurM;
          const ymax = FOCUS.N + (portrait ? 0.24 : 0.3) * hm;
          return { xmin, xmax: xmin + largeurM, ymin: ymax - hm, ymax };
        }}
      >
        {(v) => {
          const [px, py] = v.pt(P_SYS.E, P_SYS.N);
          const [qx, qy] = v.pt(Q_SYS.E, Q_SYS.N);
          const mx = (px + qx) / 2, my = (py + qy) / 2;
          return (
            <>
              <rect className="dpm-plan__terre" width={v.largeur} height={v.hauteur} />
              <path className="dpm-plan__eau" d={port.eau.map((p) => chemin(p, v, true)).join("")} fillRule="evenodd" />
              <path className="dpm-plan__bati" d={chemin(port.batiments, v, true)} />
              <path className="dpm-plan__rue dpm-plan__rue--locale" d={chemin(port.rues.locale, v)} />
              <path className="dpm-plan__rue" d={chemin([...port.rues.collectrice, ...port.rues.principale], v)} />
              <g {...montre(r, 0, "zoom")}>
                <circle className="dpm-halo" cx={px} cy={py} r={30} />
                <circle className="dpm-sys__p83" cx={px} cy={py} r={11} />
              </g>
              <g {...montre(r, 1, "fondu")}>
                <line className="dpm-sys__ecart dpm-trace" x1={px} y1={py} x2={qx} y2={qy} pathLength={1} />
                <circle className="dpm-sys__p27" cx={qx} cy={qy} r={11} />
                <text className="dpm-sys__cote" x={mx + 16} y={my} dominantBaseline="middle">
                  {nb(Math.round(ECART_SYS), 0)} m
                </text>
              </g>
            </>
          );
        }}
      </CarteSvg>
      <span className="dp-credit dpm-sys__credit">{CREDIT_OSM}</span>
      <div className="dpm-sys__panneau">
        <ENTETE sur={d.sur} titre={d.titre} />
        <p className="dpm-sys__coord">
          <span className="dp-petit dp-doux">UTM fuseau 19N</span>
          {d.coordonnees}
        </p>
        <ol className="dpm-sys__lectures">
          {d.lectures.map((l, i) => (
            <li key={i} data-i={i} {...montre(r, i, "gauche")}>
              <b>
                <span className={i === 0 ? "dpm-sys__puce83" : "dpm-sys__puce27"} aria-hidden="true" />
                {l.nom}
              </b>
              <span>
                <T t={l.texte} />
              </span>
            </li>
          ))}
        </ol>
        <p className="dp-texte dpm-sys__morale" {...montre(r, 2)}>
          <T t={d.morale} />
        </p>
      </div>
      {d.definition && <DefCarte def={d.definition} className="dpm-sys__def" attrs={montre(r, 2)} />}
    </div>
  );
}

// ───────────────────────────────────────── 6. où, quoi, quand
export function Fiche({
  donnees: d,
  revelation: r,
}: DiapoProps<{ sur: string; titre: string; photo: IdPhoto; repere: { x: number; y: number }; lignes: { cle: string; valeur: string; genre: "ou" | "quoi" | "quand" | "meta" }[]; definition?: DefinitionOfficielle }>) {
  return (
    <div className="dpm-fiche">
      <Photo
        id={d.photo}
        className="dpm-fiche__photo"
        coin="bg"
        sur={
          <g {...montre(r, 1, "zoom")}>
            <circle className="dpm-halo" cx={d.repere.x} cy={d.repere.y} r={70} />
            <EpingleCarte x={d.repere.x} y={d.repere.y} taille={110} />
          </g>
        }
      />
      <div className="dpm-fiche__carte">
        <ENTETE sur={d.sur} titre={d.titre} />
        <dl>
          {d.lignes.map((l, i) => (
            <div key={l.cle} data-genre={l.genre} {...montre(r, i + 1, "gauche")}>
              <dt>
                {l.genre === "ou" && <Epingle />}
                {l.cle}
              </dt>
              <dd>{l.valeur}</dd>
            </div>
          ))}
        </dl>
        {d.definition && <DefCarte def={d.definition} className="dpm-def--compacte" attrs={montre(r, d.lignes.length)} />}
      </div>
    </div>
  );
}

// ───────────────────────────────────────── 7. représenter
type Tuile = { id: "point" | "ligne" | "polygone" | "raster" | "nuage"; photo?: IdPhoto; nom: string; exemple: string; groupe: "vecteur" | "matriciel" };

function Symbole({ id }: { id: Tuile["id"] }) {
  const cellules = [];
  if (id === "raster") {
    const teintes = ["#2f5d3a", "#43744a", "#7d8f6b", "#a9a28f", "#6f7f88", "#c9c3b4"];
    for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) cellules.push(<rect key={`${i}-${j}`} x={6 + i * 8} y={6 + j * 8} width={8} height={8} fill={teintes[(i * 7 + j * 3 + ((i * j) % 4)) % teintes.length]} />);
  }
  const points = [];
  if (id === "nuage") {
    let s = 7;
    for (let k = 0; k < 70; k++) {
      s = (s * 9301 + 49297) % 233280;
      const x = 6 + (s / 233280) * 48;
      s = (s * 9301 + 49297) % 233280;
      const y = 10 + (s / 233280) * 40 + Math.sin(x / 7) * 4;
      points.push(<circle key={k} cx={x} cy={y} r={1.3} />);
    }
  }
  return (
    <svg viewBox="0 0 60 60" className="dpm-symbole" data-id={id} aria-hidden="true">
      <rect x="1" y="1" width="58" height="58" rx="6" className="dpm-symbole__fond" />
      {id === "point" && (
        <>
          <path d="M6 40 L54 22" className="dpm-symbole__contexte" />
          <circle cx="30" cy="27" r="8" className="dpm-symbole__halo" />
          <circle cx="30" cy="27" r="4.6" className="dpm-symbole__plein" />
        </>
      )}
      {id === "ligne" && <path d="M5 47 C 18 46, 24 36, 32 30 S 46 15, 56 13" className="dpm-symbole__ligne" />}
      {id === "polygone" && <path d="M14 20 L40 13 L48 36 L33 41 L35 47 L18 50 Z" className="dpm-symbole__poly" />}
      {id === "raster" && <g>{cellules}</g>}
      {id === "raster" && <path d="M6 6h48v48H6zM14 6v48M22 6v48M30 6v48M38 6v48M46 6v48M6 14h48M6 22h48M6 30h48M6 38h48M6 46h48" className="dpm-symbole__grille" />}
      {id === "nuage" && <g className="dpm-symbole__nuage">{points}</g>}
    </svg>
  );
}

export function Representations({
  donnees: d,
  revelation: r,
}: DiapoProps<{ sur: string; titre: string; vecteur: { nom: string; texte: string }; matriciel: { nom: string; texte: string }; tuiles: Tuile[] }>) {
  return (
    <div className="dpm-rep dpm-cadre">
      <ENTETE sur={d.sur} titre={d.titre} />
      <div className="dpm-rep__grille">
        {d.tuiles.map((t) => {
          const k = t.groupe === "vecteur" ? 1 : 2;
          return (
            <figure key={t.id} className="dpm-rep__tuile" data-groupe={t.groupe} data-actif={r >= k || undefined}>
              <div className="dpm-rep__image">
                {t.photo ? (
                  <Photo id={t.photo} className="dpm-remplir" />
                ) : (
                  <>
                    <img className="dpm-remplir dpm-rep__raster" src={CARTES.pixels.src} alt={`Image satellite du Vieux-Québec en cellules de ${nb(CARTES.pixels.resolution, 0)} m`} draggable={false} />
                    <span className="dp-credit dpm-credit-carte">Sentinel-2 · EOX · CC BY 4.0</span>
                  </>
                )}
                <div className="dpm-rep__symbole" {...montre(r, k, "zoom")}>
                  <Symbole id={t.id} />
                </div>
              </div>
              <figcaption>
                <b>{t.nom}</b>
                <span>{t.exemple}</span>
              </figcaption>
            </figure>
          );
        })}
        <p className="dpm-rep__groupe" data-groupe="vecteur" {...montre(r, 1)}>
          <b>{d.vecteur.nom}</b> {d.vecteur.texte}
        </p>
        <p className="dpm-rep__groupe" data-groupe="matriciel" {...montre(r, 2)}>
          <b>{d.matriciel.nom}</b> {d.matriciel.texte}
        </p>
      </div>
    </div>
  );
}

// ───────────────────────────────────────── 11. esprit critique
export function Critique({ donnees: d, revelation: r }: DiapoProps<{ sur: string; titre: string; photo: IdPhoto; questions: { q: string; r: string }[]; morale: string; definition?: DefinitionOfficielle }>) {
  return (
    <div className="dpm-crit">
      <Photo id={d.photo} className="dpm-crit__photo" position="50% 45%" coin="bg" />
      <div className="dpm-crit__texte">
        <ENTETE sur={d.sur} titre={d.titre} />
        <ol>
          {d.questions.map((q, i) => (
            <li key={q.q} {...montre(r, i + 1, "gauche")}>
              <b>{q.q}</b>
              <span>
                <T t={q.r} />
              </span>
            </li>
          ))}
        </ol>
        <p className="dp-texte dpm-crit__morale" {...montre(r, d.questions.length)}>
          {d.morale}
        </p>
        {d.definition && <DefCarte def={d.definition} className="dpm-def--compacte dpm-def--sombre" attrs={montre(r, d.questions.length)} />}
      </div>
    </div>
  );
}

// ───────────────────────────────────────── 9. ce que la loi encadre
export function Loi({
  donnees: d,
}: DiapoProps<{ sur: string; titre: string; chapeau: string; regles: { titre: string; regle: string; source: string; url: string }[]; lien: { texte: string; href: string } }>) {
  return (
    <div className="dpm-loi dpm-cadre">
      <header className="dpm-entete">
        <p className="dp-sur dp-doux">{d.sur}</p>
        <h1 className="dp-titre">{d.titre}</h1>
        <p className="dp-texte dpm-loi__chapeau">
          <T t={d.chapeau} />
        </p>
      </header>
      <ul className="dpm-loi__grille" data-interactif>
        {d.regles.map((g) => (
          <li key={g.titre}>
            <b>{g.titre}</b>
            <span className="dpm-loi__regle">
              <T t={g.regle} />
            </span>
            <a className="dpm-loi__source" href={g.url} target="_blank" rel="noreferrer">
              {g.source}
            </a>
          </li>
        ))}
        <li className="dpm-loi__lien">
          <a href={d.lien.href}>
            {d.lien.texte} <span aria-hidden="true">→</span>
          </a>
        </li>
      </ul>
    </div>
  );
}

// ───────────────────────────────────────── 13. les définitions officielles
export function Definitions({ donnees: d }: DiapoProps<{ sur: string; titre: string; chapeau: string; definitions: DefinitionOfficielle[] }>) {
  return (
    <div className="dpm-defs dpm-cadre">
      <header className="dpm-entete">
        <p className="dp-sur dp-doux">{d.sur}</p>
        <h1 className="dp-titre">{d.titre}</h1>
        <p className="dp-petit dp-doux">
          <T t={d.chapeau} />
        </p>
      </header>
      <dl className="dpm-defs__liste" data-interactif>
        {d.definitions.map((x) => (
          <div key={x.terme}>
            <dt>{x.terme}</dt>
            <dd>
              <span lang={x.langue === "en" ? "en" : "fr"}>« {x.texte} »</span>
              {x.traduction && <span className="dpm-defs__trad"> Traduction libre : « {x.traduction} »</span>}
              <a href={x.url} target="_blank" rel="noreferrer">
                {x.source}
              </a>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

export type { Emprise };
