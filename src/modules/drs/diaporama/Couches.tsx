/**
 * Un SIG superpose des couches : cinq jeux de données réels de la région de Québec, dans le
 * même système (UTM fuseau 19N, NAD83 (SCRS)), empilés en perspective. Révélation 1 : une
 * verticale traverse toutes les couches au même lieu, et chaque couche répond.
 */
import { useEffect, useState } from "react";
import type { DiapoProps, DefinitionOfficielle } from "../../../plateforme/types";
import { useTaille } from "../../../plateforme/interactions";
import { region, vue, chemin, cheminEau, altitude, planEau, routeProche, lieuProche, type Emprise, type Vue } from "../../../core/geo";
import { nb } from "../../../plateforme/format";
import { T, DefCarte, montre } from "./commun";
import { ImageGeo } from "./cartes";
import { CARTES, CREDIT_OSM } from "./images";

type Genre = "points" | "lignes" | "polygones" | "raster";
export interface DonneesCouches {
  sur: string;
  titre: string;
  texte: string;
  couches: { id: "lieux" | "routes" | "eau" | "relief" | "image"; nom: string; genre: Genre }[];
  lieu: { x: number; y: number; nom: string };
  lecture: string;
  definition?: DefinitionOfficielle;
}

const CARRE: Emprise = { xmin: 309000, xmax: 351000, ymin: 5166500, ymax: 5208500 };
const ECRASEMENT = 0.5;

function Contenu({ id, v }: { id: DonneesCouches["couches"][number]["id"]; v: Vue }) {
  switch (id) {
    case "image":
      return <ImageGeo carte={CARTES.region} v={v} />;
    case "relief":
      return <ImageGeo carte={CARTES.relief} v={v} />;
    case "eau":
      return (
        <>
          <path className="dpm-couche__eau" d={cheminEau(v)} fillRule="evenodd" />
          <path className="dpm-couche__riviere" d={chemin(region.rivieres.flatMap((r) => r.lignes), v)} />
        </>
      );
    case "routes":
      return (
        <>
          <path className="dpm-couche__route" d={chemin(region.routes.filter((r) => r.classe !== "autoroute").flatMap((r) => r.lignes), v)} />
          <path className="dpm-couche__autoroute" d={chemin(region.routes.filter((r) => r.classe === "autoroute").flatMap((r) => r.lignes), v)} />
        </>
      );
    case "lieux":
      return (
        <>
          {region.lieux
            .filter((l) => l.rang <= 3 && l.x > CARRE.xmin && l.x < CARRE.xmax && l.y > CARRE.ymin && l.y < CARRE.ymax)
            .map((l) => (
              <circle key={l.nom} className="dpm-couche__lieu" data-rang={l.rang} cx={v.x(l.x)} cy={v.y(l.y)} r={l.rang === 1 ? 11 : l.rang === 2 ? 8 : 6} />
            ))}
        </>
      );
  }
}

/** Couleur moyenne de l’image satellite autour d’un point (lue dans l’image elle-même). */
function useCouleur(x: number, y: number): string | null {
  const [c, setC] = useState<string | null>(null);
  useEffect(() => {
    const carte = CARTES.region;
    const img = new Image();
    img.onload = () => {
      try {
        const cv = document.createElement("canvas");
        cv.width = img.naturalWidth;
        cv.height = img.naturalHeight;
        const ctx = cv.getContext("2d");
        if (!ctx) return;
        ctx.drawImage(img, 0, 0);
        const e = carte.emprise;
        const px = Math.round(((x - e.xmin) / (e.xmax - e.xmin)) * img.naturalWidth);
        const py = Math.round(((e.ymax - y) / (e.ymax - e.ymin)) * img.naturalHeight);
        const d = ctx.getImageData(px - 1, py - 1, 3, 3).data;
        let r = 0, g = 0, b = 0;
        for (let i = 0; i < d.length; i += 4) (r += d[i]), (g += d[i + 1]), (b += d[i + 2]);
        const n = d.length / 4;
        setC(`rgb(${Math.round(r / n)}, ${Math.round(g / n)}, ${Math.round(b / n)})`);
      } catch {
        /* lecture impossible : on n’affiche pas la pastille */
      }
    };
    img.src = carte.src;
  }, [x, y]);
  return c;
}

export function Couches({ donnees: d, revelation: r }: DiapoProps<DonneesCouches>) {
  const [ref, { largeur, hauteur }] = useTaille<HTMLDivElement>();
  const portrait = largeur > 0 && largeur / Math.max(1, hauteur) < 1.05;
  const n = d.couches.length;
  // géométrie de la pile : losanges (carré tourné de 45°, écrasé), décalés verticalement
  const etiquette = portrait ? 120 : 210;
  const D = Math.max(0, Math.min((largeur - etiquette) * 0.98, hauteur / (ECRASEMENT + (n - 1) * 0.2 + 0.08)));
  const S = D / Math.SQRT2;
  const G = D * 0.2;
  const cx = portrait ? D / 2 + 4 : (largeur - etiquette) / 2;
  const haut = (hauteur - (D * ECRASEMENT + (n - 1) * G)) / 2 + (D * ECRASEMENT) / 2;
  const v = S > 0 ? vue(CARRE, S, S, "cover") : null;
  // projection d’un point du plan sur la couche i
  const projeter = (i: number, E: number, N: number): [number, number] => {
    if (!v) return [0, 0];
    const dx = v.x(E) - S / 2, dy = v.y(N) - S / 2;
    const c = Math.SQRT1_2;
    // même transformation que le CSS : rotate(-45deg) puis scaleY(ECRASEMENT)
    return [cx + c * (dx + dy), haut + i * G + c * (dy - dx) * ECRASEMENT];
  };
  const L = d.lieu;
  const couleur = useCouleur(L.x, L.y);
  const alt = altitude(L.x, L.y);
  const eau = planEau(L.x, L.y);
  const route = routeProche(L.x, L.y);
  const lieu = lieuProche(L.x, L.y, 3);
  const km = (m: number) => (m < 1000 ? `${nb(Math.round(m / 10) * 10, 0)} m` : `${nb(m / 1000, 1)} km`);
  const reponses: Record<string, string> = {
    lieux: `près de ${lieu.lieu.nom}`,
    routes: route ? `${route.route.classe === "autoroute" ? "autoroute" : "route principale"} à ${km(route.distance)}` : "aucune route proche",
    eau: eau ? (eau.nom ?? "plan d’eau") : "terre ferme",
    relief: alt != null ? `${nb(Math.round(alt), 0)} m d’altitude` : "—",
    image: "ce pixel",
  };
  const pts = d.couches.map((_, i) => projeter(i, L.x, L.y));

  return (
    <div className="dpm-couches" data-portrait={portrait || undefined}>
      <div className="dpm-couches__texte">
        <header className="dpm-entete">
          <p className="dp-sur dp-doux">{d.sur}</p>
          <h1 className="dp-titre">{d.titre}</h1>
        </header>
        <p className="dp-texte">
          <T t={d.texte} />
        </p>
        <p className="dp-petit dpm-couches__lecture" {...montre(r, 1)}>
          <span className="dp-ou">{d.lecture}</span>
        </p>
        {d.definition && !portrait && <DefCarte def={d.definition} className="dpm-def--compacte dpm-def--sombre" />}
      </div>
      <div className="dpm-couches__scene" ref={ref} data-r={r}>
        {v &&
          d.couches.map((c, i) => (
            <div
              key={c.id}
              className="dpm-couche"
              data-id={c.id}
              style={{ width: S, height: S, left: cx - S / 2, top: haut + i * G - S / 2, transform: `scaleY(${ECRASEMENT}) rotate(-45deg)`, zIndex: n - i }}
            >
              <svg width={S} height={S} viewBox={`0 0 ${S} ${S}`} aria-hidden="true">
                <rect className="dpm-couche__plaque" width={S} height={S} />
                <Contenu id={c.id} v={v} />
              </svg>
            </div>
          ))}
        {v && (
          <svg className="dpm-couches__fil" width={largeur} height={hauteur} aria-hidden="true">
            <g {...montre(r, 1, "fondu")}>
              <line className="dpm-couches__verticale" x1={pts[0][0]} y1={pts[0][1] - 34} x2={pts[n - 1][0]} y2={pts[n - 1][1]} />
              {pts.map(([x, y], i) => (
                <circle key={i} className="dpm-couches__point" cx={x} cy={y} r={i === 0 ? 7 : 5.5} />
              ))}
            </g>
          </svg>
        )}
        {v &&
          d.couches.map((c, i) => (
            <p key={c.id} className="dpm-couches__etiquette" style={{ left: cx + D / 2 + 14, top: haut + i * G }}>
              <b>{c.nom}</b>
              <span className="dpm-couches__genre">{c.genre}</span>
              <span className="dpm-couches__reponse" {...montre(r, 1, "gauche")}>
                {c.id === "image" && couleur && <i className="dpm-couches__pastille" style={{ background: couleur }} />}
                {reponses[c.id]}
              </span>
            </p>
          ))}
        <span className="dp-credit dpm-couches__credit">{CREDIT_OSM} · Sentinel-2 2016, EOX, CC BY 4.0 · relief Terrarium</span>
      </div>
    </div>
  );
}
