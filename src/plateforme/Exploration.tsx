/** Mode exploration : accueil, chapitres, glossaire, références, résumé imprimable. */
import { useEffect, type ReactNode } from "react";
import { useModule } from "./contexte";
import { Blocs } from "./Blocs";
import { Txt, sansBalises } from "./texte";
import { useParcours } from "./Presentation";
import { duree } from "./format";
import type { Route } from "./routeur";
import type { Reference, ImageModule } from "./types";
import { DefinitionOfficielleVue } from "./Officielle";
export { DefinitionOfficielleVue };

/** En-tête commun : titre du module et axe de la leçon, de la donnée à l’information. */
export function EnTete({ route }: { route: Route }) {
  const module = useModule();
  const courant = route.vue === "chapitre" ? route.n : 0;
  return (
    <header className="pl-entete">
      <div className="pl-entete__haut">
        <a className="pl-entete__module" href="#/">
          {module.titre}
        </a>
        <nav className="pl-entete__liens" aria-label="Ressources">
          <a href="#/glossaire" aria-current={route.vue === "glossaire" ? "page" : undefined}>Glossaire</a>
          <a href="#/references" aria-current={route.vue === "references" ? "page" : undefined}>Références</a>
          {module.pages?.map((pg) => (
            <a key={pg.id} href={`#/page/${pg.id}`} aria-current={route.vue === "page" && route.id === pg.id ? "page" : undefined}>
              {pg.titreCourt}
            </a>
          ))}
          <a href="#/resume" aria-current={route.vue === "resume" ? "page" : undefined} title="Résumé imprimable">Résumé</a>
          <a href="#/presenter/1" className="pl-entete__presenter">Présenter</a>
        </nav>
      </div>
      <nav className="pl-axe" aria-label="Chapitres">
        <ol>
          {module.chapitres.map((c) => (
            <li key={c.numero}>
              <a href={`#/chapitre/${c.numero}`} aria-current={c.numero === courant ? "page" : undefined} data-fait={(courant && c.numero < courant) || undefined} title={c.titre}>
                <i>{c.numero}</i>
                <span>{c.titreCourt}</span>
              </a>
            </li>
          ))}
        </ol>
        <p className="pl-axe__bornes" aria-hidden="true">
          <span>Donnée</span>
          <span>Information</span>
        </p>
      </nav>
    </header>
  );
}

export function PiedDePage() {
  const module = useModule();
  return (
    <footer className="pl-pied">
      <p>
        <Txt texte={module.avertissement} />
      </p>
      <p>
        {module.public} · <a href="#/references">Références</a> · <a href="#/glossaire">Glossaire</a>
      </p>
    </footer>
  );
}

function Document({ route, children, titre }: { route: Route; children: ReactNode; titre: string }) {
  useEffect(() => {
    document.title = titre;
  }, [titre]);
  return (
    <div className="pl-doc">
      <EnTete route={route} />
      <main className="pl-doc__corps" id="contenu">
        {children}
      </main>
      <PiedDePage />
    </div>
  );
}

// ───────────────────────────────────────────── accueil

/** Image avec son crédit (lien vers la source). */
export function ImageCreditee({ image, className = "", children }: { image: ImageModule; className?: string; children?: ReactNode }) {
  return (
    <figure className={`pl-image ${className}`}>
      <img src={image.src} alt={image.alt} style={image.position ? { objectPosition: image.position } : undefined} />
      {children}
      <figcaption className="pl-image__credit">{image.source ? <a href={image.source} target="_blank" rel="noreferrer">{image.credit}</a> : image.credit}</figcaption>
    </figure>
  );
}

export function Accueil() {
  const module = useModule();
  const parcours = useParcours();
  const total = parcours.reduce((s, e) => s + e.duree, 0);
  const minutes = Math.round(total / 60);
  return (
    <Document route={{ vue: "accueil" }} titre={module.titre}>
      <section className="pl-accueil">
        <div className="pl-accueil__heros">
          {module.imageAccueil && <ImageCreditee image={module.imageAccueil} className="pl-accueil__image" />}
          <div className="pl-accueil__voile" aria-hidden="true" />
          <div className="pl-accueil__titre">
            <p className="pl-capitales">{module.public}</p>
            <h1>{module.titre}</h1>
            {module.sousTitre && <p className="pl-accueil__sous">{module.sousTitre}</p>}
            <p className="pl-accueil__actions">
              <a className="pl-accueil__go" href="#/presenter/1">
                <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M6 4l10 6-10 6z" /></svg>
                Commencer la présentation
                <small>{minutes} min · {parcours.length} diapositives</small>
              </a>
              <a className="pl-accueil__autre" href="#/chapitre/1">
                Explorer le module en détail →
              </a>
            </p>
          </div>
        </div>

        <div className="pl-accueil__objectifs">
          <p className="pl-accueil__intro">{module.introObjectifs}</p>
          <ol>
            {module.objectifs.map((o, i) => (
              <li key={i}>
                <i>{i + 1}</i>
                <span>
                  <Txt texte={o} />
                </span>
              </li>
            ))}
          </ol>
        </div>

        <div className="pl-accueil__explorer">
          <h2 className="pl-capitales">Le module en détail · {module.chapitres.length} chapitres, simulations, exercices</h2>
          <ol className="pl-accueil__chapitres">
            {module.chapitres.map((c) => (
              <li key={c.numero}>
                <a href={`#/chapitre/${c.numero}`}>
                  {c.image && <img src={c.image.src} alt="" loading="lazy" style={c.image.position ? { objectPosition: c.image.position } : undefined} />}
                  <span className="pl-accueil__chap-texte">
                    <i>{c.numero}</i>
                    <b>{c.titre}</b>
                    {c.question && <span>{sansBalises(c.question)}</span>}
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </Document>
  );
}

// ───────────────────────────────────────────── chapitre

export function PageChapitre({ n }: { n: number }) {
  const module = useModule();
  const c = module.chapitres.find((x) => x.numero === n) ?? module.chapitres[0];
  const prec = module.chapitres.find((x) => x.numero === c.numero - 1);
  const suiv = module.chapitres.find((x) => x.numero === c.numero + 1);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [c.numero]);
  return (
    <Document route={{ vue: "chapitre", n: c.numero }} titre={`${c.numero}. ${c.titre} — ${module.titre}`}>
      <article className="pl-chapitre">
        {c.image && <ImageCreditee image={c.image} className="pl-chapitre__bandeau" />}
        <header className="pl-chapitre__tete">
          <p className="pl-capitales">Chapitre {c.numero}</p>
          <h1>{c.titre}</h1>
          {c.question && (
            <p className="pl-chapitre__question">
              <Txt texte={c.question} />
            </p>
          )}
          {c.objectifs && c.objectifs.length > 0 && (
            <p className="pl-chapitre__objectifs">
              <span className="pl-capitales">Objectif{c.objectifs.length > 1 ? "s" : ""}</span>{" "}
              {c.objectifs.map((o) => (
                <a key={o} href="#/chapitre/1" title={sansBalises(module.objectifs[o - 1] ?? "")}>
                  {o}
                </a>
              ))}
            </p>
          )}
        </header>
        <div className="pl-article">
          <Blocs blocs={c.blocs} />
        </div>
        <nav className="pl-suite" aria-label="Chapitres voisins">
          {prec ? (
            <a href={`#/chapitre/${prec.numero}`} rel="prev">
              <span className="pl-capitales">‹ Chapitre {prec.numero}</span>
              <b>{prec.titre}</b>
            </a>
          ) : (
            <span />
          )}
          {suiv && (
            <a href={`#/chapitre/${suiv.numero}`} rel="next" className="pl-suite__suivant">
              <span className="pl-capitales">Chapitre {suiv.numero} ›</span>
              <b>{suiv.titre}</b>
            </a>
          )}
        </nav>
      </article>
    </Document>
  );
}

// ───────────────────────────────────────────── glossaire

export function Glossaire({ terme }: { terme?: string }) {
  const module = useModule();
  const tries = [...module.glossaire].sort((a, b) => a.terme.localeCompare(b.terme, "fr", { sensitivity: "base" }));
  useEffect(() => {
    if (terme) document.getElementById(`terme-${terme}`)?.scrollIntoView({ block: "start" });
    else window.scrollTo(0, 0);
  }, [terme]);
  return (
    <Document route={{ vue: "glossaire", terme }} titre={`Glossaire — ${module.titre}`}>
      <article className="pl-ressource">
        <header className="pl-chapitre__tete">
          <p className="pl-capitales">Ressource</p>
          <h1>Glossaire</h1>
          <p className="pl-chapitre__question">
            {tries.length} notions. Pour chacune : une explication simple, puis la ou les définitions officielles (normes ISO, lois et règlements), citées mot pour mot avec leur source.
          </p>
        </header>
        <dl className="pl-glossaire">
          {tries.map((t) => (
            <div key={t.id} id={`terme-${t.id}`} data-cible={t.id === terme || undefined}>
              <dt>
                <b>{t.terme}</b>
                {t.anglais && <span lang="en"> · {t.anglais}</span>}
              </dt>
              <dd>
                <Txt texte={t.definition} />
                {t.officielles?.map((o, i) => (
                  <DefinitionOfficielleVue key={i} def={o} />
                ))}
                <span className="pl-glossaire__liens">
                  {t.chapitre && <a href={`#/chapitre/${t.chapitre}`}>Chapitre {t.chapitre}</a>}
                  {t.voir?.map((v) => {
                    const x = module.glossaire.find((g) => g.id === v);
                    return x ? (
                      <a key={v} href={`#/glossaire/${v}`}>
                        voir {x.terme}
                      </a>
                    ) : null;
                  })}
                  {t.source && <Txt texte={`[ref:${t.source}]`} />}
                </span>
              </dd>
            </div>
          ))}
        </dl>
      </article>
    </Document>
  );
}

// ───────────────────────────────────────────── pages de ressources

export function PageRessource({ id }: { id: string }) {
  const module = useModule();
  const pg = module.pages?.find((x) => x.id === id);
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);
  if (!pg) return <Accueil />;
  return (
    <Document route={{ vue: "page", id }} titre={`${pg.titre} — ${module.titre}`}>
      <article className="pl-chapitre pl-page">
        {pg.image && <ImageCreditee image={pg.image} className="pl-chapitre__bandeau" />}
        <header className="pl-chapitre__tete">
          <p className="pl-capitales">Ressource</p>
          <h1>{pg.titre}</h1>
          {pg.intro && (
            <p className="pl-chapitre__question">
              <Txt texte={pg.intro} />
            </p>
          )}
        </header>
        <div className="pl-page__corps">
          <Blocs blocs={pg.blocs} />
        </div>
      </article>
    </Document>
  );
}

// ───────────────────────────────────────────── références

const CATEGORIES: Record<Reference["categorie"], string> = {
  ouvrage: "Ouvrages et ressources pédagogiques",
  article: "Articles",
  norme: "Normes",
  loi: "Lois et règlements",
  documentation: "Documentation officielle et spécifications",
  terminologie: "Terminologie",
  donnees: "Données et outils utilisés",
};

export function References({ refId }: { refId?: string }) {
  const module = useModule();
  useEffect(() => {
    if (refId) document.getElementById(`ref-${refId}`)?.scrollIntoView({ block: "start" });
    else window.scrollTo(0, 0);
  }, [refId]);
  return (
    <Document route={{ vue: "references", ref: refId }} titre={`Références — ${module.titre}`}>
      <article className="pl-ressource">
        <header className="pl-chapitre__tete">
          <p className="pl-capitales">Ressource</p>
          <h1>Références</h1>
          <p className="pl-chapitre__question">Sources consultées pour ce module. Les classements proposés dans le module sont pédagogiques : ils ne sont pas des normes.</p>
        </header>
        {(Object.keys(CATEGORIES) as Reference["categorie"][]).map((cat) => {
          const refs = module.references.map((r, i) => ({ r, i })).filter(({ r }) => r.categorie === cat);
          if (!refs.length) return null;
          return (
            <section key={cat} className="pl-references">
              <h2 className="pl-intertitre">{CATEGORIES[cat]}</h2>
              <ol>
                {refs.map(({ r, i }) => (
                  <li key={r.id} id={`ref-${r.id}`} value={i + 1} data-cible={r.id === refId || undefined}>
                    <p>
                      <Txt texte={r.notice} />
                      {r.url && (
                        <>
                          {" "}
                          <a href={r.url} rel="noreferrer" target="_blank">
                            {r.url.replace(/^https?:\/\//, "")}
                          </a>
                        </>
                      )}
                    </p>
                    {r.usage && <p className="pl-references__usage">{r.usage}</p>}
                  </li>
                ))}
              </ol>
            </section>
          );
        })}
        {module.credits && module.credits.length > 0 && (
          <section className="pl-references" id="images">
            <h2 className="pl-intertitre">Images, imagerie et données cartographiques</h2>
            <ul className="pl-references__images">
              {module.credits.map((c) => (
                <li key={c.id}>
                  <p>
                    <b>{c.titre}</b> — {c.auteur}.{" "}
                    {c.licenceUrl ? (
                      <a href={c.licenceUrl} target="_blank" rel="noreferrer">
                        {c.licence}
                      </a>
                    ) : (
                      c.licence
                    )}
                    .{" "}
                    <a href={c.source} target="_blank" rel="noreferrer">
                      Source
                    </a>
                  </p>
                </li>
              ))}
            </ul>
          </section>
        )}
      </article>
    </Document>
  );
}

// ───────────────────────────────────────────── résumé imprimable

export function Resume() {
  const module = useModule();
  const essentiels = module.glossaire.filter((t) => t.chapitre).sort((a, b) => (a.chapitre ?? 0) - (b.chapitre ?? 0) || a.terme.localeCompare(b.terme, "fr"));
  return (
    <Document route={{ vue: "resume" }} titre={`Résumé — ${module.titre}`}>
      <article className="pl-resume">
        <header className="pl-chapitre__tete">
          <p className="pl-capitales">Résumé d’apprentissage · {module.public}</p>
          <h1>{module.titre}</h1>
          <p className="pl-resume__imprimer">
            <button type="button" className="pl-bouton" onClick={() => window.print()}>
              Imprimer ou enregistrer en PDF
            </button>
          </p>
        </header>
        <section>
          <h2 className="pl-intertitre">{module.introObjectifs}</h2>
          <ol className="pl-liste">
            {module.objectifs.map((o, i) => (
              <li key={i}>
                <Txt texte={o} />
              </li>
            ))}
          </ol>
        </section>
        {module.chapitres.map((c) => (
          <section key={c.numero} className="pl-resume__chapitre">
            <h2 className="pl-intertitre">
              {c.numero}. {c.titre}
            </h2>
            <ul className="pl-liste">
              {c.resume.map((p, i) => (
                <li key={i}>
                  <Txt texte={p} />
                </li>
              ))}
            </ul>
          </section>
        ))}
        <section className="pl-resume__conclusion">
          <h2 className="pl-intertitre">À retenir</h2>
          <p>
            <Txt texte={module.conclusion} />
          </p>
        </section>
        <section className="pl-resume__notions">
          <h2 className="pl-intertitre">Notions essentielles</h2>
          <dl className="pl-glossaire pl-glossaire--compact">
            {essentiels.map((t) => (
              <div key={t.id}>
                <dt>
                  <b>{t.terme}</b>
                </dt>
                <dd>
                  <Txt texte={t.definition} />
                </dd>
              </div>
            ))}
          </dl>
        </section>
        <section>
          <h2 className="pl-intertitre">Références principales</h2>
          <ol className="pl-liste pl-liste--refs">
            {module.references.map((r) => (
              <li key={r.id}>
                <Txt texte={r.notice} /> {r.url}
              </li>
            ))}
          </ol>
        </section>
        <p className="pl-resume__avertissement">
          <Txt texte={module.avertissement} />
        </p>
      </article>
    </Document>
  );
}
