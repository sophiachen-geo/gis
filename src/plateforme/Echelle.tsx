/**
 * L’échelle du cours : de la DONNÉE à l’INFORMATION, en passant par la RÉFÉRENCE SPATIALE et le
 * SIG. Une barre continue en dégradé suit le code de couleur du cours (noir → bleu → violet →
 * rouge) ; chaque étape occupe une longueur proportionnelle à son nombre de chapitres ; chaque
 * chapitre est un point sur la barre. Les chapitres passés sont pleins, le chapitre courant est
 * marqué, la suite est atténuée.
 */
import type { CSSProperties } from "react";
import { useModule } from "./contexte";
import { COULEUR_TON, styleTon } from "./etapes";
import type { Etape } from "./types";

/** Dégradé de la barre : chaque étape garde sa couleur pleine au centre, les transitions se font aux frontières. */
function degrade(etapes: Etape[], total: number): string {
  const arrets: string[] = [];
  let cumul = 0;
  etapes.forEach((e, k) => {
    const debut = cumul / total;
    cumul += e.chapitres.length;
    const fin = cumul / total;
    const marge = Math.min(0.06, (fin - debut) / 3);
    const c = COULEUR_TON[e.ton].fort;
    arrets.push(`${c} ${((k === 0 ? debut : debut + marge) * 100).toFixed(2)}%`);
    arrets.push(`${c} ${((k === etapes.length - 1 ? fin : fin - marge) * 100).toFixed(2)}%`);
  });
  return `linear-gradient(90deg, ${arrets.join(", ")})`;
}

export function Echelle({ courant }: { courant: number }) {
  const module = useModule();
  const etapes: Etape[] = module.etapes?.length
    ? module.etapes
    : [{ id: "tout", nom: "", ton: "donnee", chapitres: module.chapitres.map((c) => c.numero), role: "" }];
  const ordre = etapes.flatMap((e) => e.chapitres);
  const total = ordre.length;
  const iCourant = courant ? ordre.indexOf(courant) : -1;
  const etapeCourante = etapes.find((e) => e.chapitres.includes(courant));
  const chapCourant = module.chapitres.find((c) => c.numero === courant);
  const style = { "--degrade": degrade(etapes, total), "--total": String(total) } as CSSProperties;
  return (
    <nav className="pl-echelle" aria-label="Chapitres, de la donnée à l’information" data-avec-courant={iCourant >= 0 || undefined} style={style}>
      <ol className="pl-echelle__etapes" style={{ gridTemplateColumns: etapes.map((e) => `minmax(0, ${e.chapitres.length}fr)`).join(" ") }}>
        {etapes.map((e, k) => (
          <li
            key={e.id}
            className="pl-echelle__etape"
            style={styleTon(e.ton) as CSSProperties}
            data-courante={e === etapeCourante || undefined}
            data-position={k === 0 ? "debut" : k === etapes.length - 1 ? "fin" : undefined}
          >
            <span className="pl-echelle__nom" title={e.role}>
              {e.nom}
            </span>
            <ol className="pl-echelle__chapitres" style={{ gridTemplateColumns: `repeat(${e.chapitres.length}, minmax(0, 1fr))` }}>
              {e.chapitres.map((n) => {
                const c = module.chapitres.find((x) => x.numero === n);
                if (!c) return null;
                const i = ordre.indexOf(n);
                const etat = iCourant < 0 ? "tout" : i < iCourant ? "fait" : i === iCourant ? "courant" : "suite";
                return (
                  <li key={n}>
                    <a
                      href={`#/chapitre/${n}`}
                      aria-current={n === courant ? "page" : undefined}
                      data-etat={etat}
                      data-fin={i === total - 1 || undefined}
                      title={`${n}. ${c.titre}`}
                      style={{ "--i": String(i) } as CSSProperties}
                    >
                      <span className="pl-echelle__point" aria-hidden="true" />
                      <span className="pl-echelle__libelle">
                        <i>{n}</i> <span className="pl-echelle__titre">{c.titreCourt}</span>
                      </span>
                    </a>
                  </li>
                );
              })}
            </ol>
          </li>
        ))}
      </ol>
      {chapCourant && etapeCourante && (
        <p className="pl-echelle__courant" style={styleTon(etapeCourante.ton) as CSSProperties}>
          <b>{etapeCourante.nom}</b>
          <span>
            Chapitre {chapCourant.numero} · {chapCourant.titreCourt}
          </span>
        </p>
      )}
    </nav>
  );
}
