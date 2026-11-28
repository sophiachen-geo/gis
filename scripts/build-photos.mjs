/**
 * Télécharge les photographies du diaporama depuis Wikimedia Commons, avec leur licence.
 *
 *   node scripts/build-photos.mjs
 *
 * Pour chaque image : la page de description Commons (auteur, licence) et une vignette
 * standard (1920 ou 1280 px), recadrée et compressée par ImageMagick (`convert`).
 * Résultat : src/modules/drs/images/photos/<id>.jpg et src/modules/drs/images/credits.json.
 * Seules des images du domaine public, CC0, CC BY ou CC BY-SA sont retenues ; chacune est
 * créditée dans le module (légende courte sur la diapo, notice complète dans « Références »).
 */
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync, readFileSync, existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";

const RACINE = new URL("..", import.meta.url).pathname;
const SORTIE = join(RACINE, "src/modules/drs/images/photos");
const CREDITS = join(RACINE, "src/modules/drs/images/credits.json");
const UA = "Mozilla/5.0 (X11; Linux x86_64) geomatique-cours/1.0";

/** id → fichier Commons, largeur finale, recadrage ImageMagick facultatif (géométrie sur l’image finale), titre français. */
const PHOTOS = [
  { id: "quebec-aerien", fichier: "Quebec_City_in_September_2026.jpg", largeur: 1920, titre: "Québec vue du ciel, septembre" },
  { id: "erable", fichier: "Acer_saccharum_UL_01.jpg", largeur: 1600, titre: "Érable à sucre, campus de l’Université Laval, Québec" },
  { id: "feuilles", fichier: "Acer_saccharum_-_panoramio.jpg", largeur: 1280, titre: "Feuilles d’érable à sucre à l’automne" },
  { id: "gnss", fichier: "Surveyor_Using_GNSS_Receiver_with_RTK_Solution.jpg", largeur: 1280, titre: "Arpenteur et récepteur GNSS (positionnement RTK)" },
  { id: "gps-main", fichier: "Garmin_eTrex10.jpg", largeur: 1000, titre: "Récepteur GPS de poche" },
  { id: "plaque", fichier: "Coin_St-Joseph_et_de_la_Couronne.jpg", largeur: 1280, titre: "Coin des rues Saint-Joseph Est et de la Couronne, Québec" },
  { id: "plaque-champlain", fichier: "Québec_-_Rue_du_Petit-Champlain_20241030-01.jpg", largeur: 1280, titre: "Plaque de la rue du Petit-Champlain, Québec" },
  { id: "borne", fichier: "Fire_hydrant_and_truck_Ottawa.JPG", largeur: 1280, titre: "Borne d’incendie, Ottawa" },
  { id: "route", fichier: "Le_pont_de_Québec_et_le_pont_Pierre-Laporte_vus_du_boulevard_Champlain.jpg", largeur: 1280, titre: "Boulevard Champlain, pont de Québec et pont Pierre-Laporte" },
  { id: "frontenac", fichier: "Chateau_Frontenac_in_Quebec_City_(3875826553).jpg", largeur: 1280, titre: "Le Château Frontenac, Québec" },
  { id: "lidar", fichier: "Ouster_OS1-64_lidar_point_cloud_of_intersection_of_Folsom_and_Dore_St,_San_Francisco.png", largeur: 1280, titre: "Nuage de points lidar d’une intersection" },
  { id: "snow", fichier: "Snow-cholera-map.jpg", largeur: 1920, titre: "Carte du choléra de John Snow, Londres, 1854" },
  { id: "gps-faux", fichier: "Your_GPS_Is_Wrong.jpg", largeur: 1000, titre: "Panneau « Your GPS is wrong »" },
];

const ACCEPTEES = /^(CC0|Public domain|PDM|CC BY(-SA)? [0-9.]+( igo)?)$/;
const attendre = (ms) => new Promise((r) => setTimeout(r, ms));
const texte = (h) =>
  h
    .replace(/<style[^>]*>.*?<\/style>/gs, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#0?39;/g, "’")
    .replace(/&quot;/g, "\"")
    .replace(/&#160;|&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

async function obtenir(url) {
  for (let essai = 0; essai < 4; essai++) {
    const r = await fetch(url, { headers: { "User-Agent": UA } });
    if (r.status !== 429) return r;
    await attendre(4000 * (essai + 1));
  }
  throw new Error(`429 persistant : ${url}`);
}

mkdirSync(SORTIE, { recursive: true });
const anciens = existsSync(CREDITS) ? JSON.parse(readFileSync(CREDITS, "utf8")) : {};
const credits = {};
const tmp = join(tmpdir(), "photos-commons");
mkdirSync(tmp, { recursive: true });

for (const p of PHOTOS) {
  const nom = p.fichier.replace(/ /g, "_");
  const page = `https://commons.wikimedia.org/wiki/File:${encodeURIComponent(nom)}`;
  const cible = join(SORTIE, `${p.id}.jpg`);
  let c = anciens[p.id];
  if (!c || c.fichier !== nom) {
    const html = (await (await obtenir(page)).text()).replaceAll("&#95;", "_");
    const licences = [...new Set([...html.matchAll(/class="licensetpl_short"[^>]*>([^<]+)</g)].map((m) => m[1].trim()))];
    const liens = [...new Set([...html.matchAll(/class="licensetpl_link"[^>]*>([^<]+)</g)].map((m) => m[1].trim()))];
    const aut = html.match(/id="fileinfotpl_aut"[^>]*>.*?<\/td>\s*<td[^>]*>(.*?)<\/td>/s);
    const licence = licences.find((l) => ACCEPTEES.test(l));
    if (!licence) throw new Error(`${nom} : licence non retenue (${licences.join(", ")})`);
    const i = licences.indexOf(licence);
    let auteur = aut ? texte(aut[1]) : "";
    auteur = auteur.replace(/\s*\(talk\)|\s*Other versions.*$/i, "").slice(0, 120);
    c = { fichier: nom, titre: p.titre, auteur, licence, licenceUrl: liens[i] ?? null, source: page };
    await attendre(800);
  }
  c.titre = p.titre;
  if (!existsSync(cible)) {
    const h = createHash("md5").update(nom).digest("hex");
    let tampon = null;
    for (const w of [1920, 1280, 960, 640]) {
      if (w > Math.max(p.largeur, 1280) && w !== 1920) continue;
      const url = `https://upload.wikimedia.org/wikipedia/commons/thumb/${h[0]}/${h.slice(0, 2)}/${encodeURIComponent(nom)}/${w}px-${encodeURIComponent(nom)}`;
      const r = await obtenir(url);
      if (r.ok) {
        tampon = Buffer.from(await r.arrayBuffer());
        break;
      }
      await attendre(500);
    }
    if (!tampon) {
      const r = await obtenir(`https://upload.wikimedia.org/wikipedia/commons/${h[0]}/${h.slice(0, 2)}/${encodeURIComponent(nom)}`);
      if (!r.ok) throw new Error(`${nom} : téléchargement impossible`);
      tampon = Buffer.from(await r.arrayBuffer());
    }
    const brut = join(tmp, `${p.id}.src`);
    writeFileSync(brut, tampon);
    const args = [`${brut}[0]`, "-auto-orient", "-colorspace", "sRGB", "-resize", `${p.largeur}x${p.largeur}>`];
    if (p.recadrage) args.push("-gravity", "center", "-crop", p.recadrage, "+repage");
    args.push("-background", "white", "-flatten", "-strip", "-interlace", "Plane", "-sampling-factor", "4:2:0", "-quality", "74", cible);
    execFileSync("convert", args);
    await attendre(800);
  }
  const dims = execFileSync("identify", ["-format", "%w %h", cible]).toString().split(" ").map(Number);
  c.largeur = dims[0];
  c.hauteur = dims[1];
  credits[p.id] = c;
  console.log(p.id.padEnd(16), c.licence.padEnd(14), dims.join("×").padEnd(10), c.auteur.slice(0, 60));
}
writeFileSync(CREDITS, JSON.stringify(credits, null, 2) + "\n");
