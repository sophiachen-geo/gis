"""
Imagerie réelle pour le diaporama, dans le plan des données vectorielles du dépôt
(UTM fuseau 19N, NAD83 (SCRS), EPSG:2960).

    python3 scripts/build-imagerie.py

1. Mosaïque Sentinel-2 sans nuages 2016 (EOX, CC BY 4.0) téléchargée en tuiles Web Mercator,
   puis rééchantillonnée (bilinéaire) sur une grille UTM 19N : la carte raster se superpose
   exactement aux routes, à l'eau et aux bâtiments OpenStreetMap de src/core/data.
2. Relief ombré tiré de src/core/data/relief.json (grille de 300 m).

Sorties : src/modules/drs/images/cartes/*.jpg et cartes.json (emprises, sources).
Attribution : « Sentinel-2 cloudless 2016 – https://s2maps.eu, EOX IT Services GmbH
(contient des données Copernicus Sentinel 2016 modifiées) », CC BY 4.0.
"""
import io
import json
import math
import os
import time
import urllib.request

import numpy as np
from PIL import Image, ImageDraw
from pyproj import Transformer

RACINE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SORTIE = os.path.join(RACINE, "src/modules/drs/images/cartes")
CACHE = os.path.join(os.environ.get("TMPDIR", "/tmp"), "tuiles-eox")
URL = "https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y}/{x}.jpg"
UA = "Mozilla/5.0 (X11; Linux x86_64) geomatique-cours/1.0"

VERS_GEO = Transformer.from_crs(2960, 4326, always_xy=True)

EMPRISES = {
    # nom: (xmin, ymin, xmax, ymax, largeur px, zoom des tuiles)
    "region-s2": (296000, 5166000, 368000, 5214000, 2400, 12),
    "ville-s2": (323000, 5180500, 335000, 5188500, 1800, 14),
}


def tuile(z, x, y):
    os.makedirs(CACHE, exist_ok=True)
    f = os.path.join(CACHE, f"{z}-{x}-{y}.jpg")
    if not os.path.exists(f):
        req = urllib.request.Request(URL.format(z=z, x=x, y=y), headers={"User-Agent": UA})
        for essai in range(4):
            try:
                with urllib.request.urlopen(req, timeout=30) as r:
                    data = r.read()
                break
            except Exception:
                time.sleep(2 * (essai + 1))
        else:
            raise RuntimeError(f"tuile {z}/{x}/{y} inaccessible")
        with open(f, "wb") as o:
            o.write(data)
        time.sleep(0.15)
    return Image.open(f).convert("RGB")


def merc(lon, lat, z):
    n = 256 * 2**z
    px = (lon + 180) / 360 * n
    lat_r = np.radians(lat)
    py = (1 - np.log(np.tan(lat_r) + 1 / np.cos(lat_r)) / math.pi) / 2 * n
    return px, py


def mosaique(nom, xmin, ymin, xmax, ymax, largeur, z):
    hauteur = round(largeur * (ymax - ymin) / (xmax - xmin))
    xs = xmin + (np.arange(largeur) + 0.5) * (xmax - xmin) / largeur
    ys = ymax - (np.arange(hauteur) + 0.5) * (ymax - ymin) / hauteur
    X, Y = np.meshgrid(xs, ys)
    lon, lat = VERS_GEO.transform(X, Y)
    px, py = merc(lon, lat, z)
    tx0, tx1 = int(px.min() // 256), int(px.max() // 256)
    ty0, ty1 = int(py.min() // 256), int(py.max() // 256)
    print(f"{nom}: {largeur}×{hauteur}, zoom {z}, {(tx1 - tx0 + 1) * (ty1 - ty0 + 1)} tuiles")
    grande = Image.new("RGB", ((tx1 - tx0 + 1) * 256, (ty1 - ty0 + 1) * 256))
    for tx in range(tx0, tx1 + 1):
        for ty in range(ty0, ty1 + 1):
            grande.paste(tuile(z, tx, ty), ((tx - tx0) * 256, (ty - ty0) * 256))
    a = np.asarray(grande).astype(np.float32)
    u = px - tx0 * 256 - 0.5
    v = py - ty0 * 256 - 0.5
    u0 = np.clip(np.floor(u).astype(int), 0, a.shape[1] - 2)
    v0 = np.clip(np.floor(v).astype(int), 0, a.shape[0] - 2)
    du = (u - u0)[..., None]
    dv = (v - v0)[..., None]
    res = (
        a[v0, u0] * (1 - du) * (1 - dv)
        + a[v0, u0 + 1] * du * (1 - dv)
        + a[v0 + 1, u0] * (1 - du) * dv
        + a[v0 + 1, u0 + 1] * du * dv
    )
    # éclaircir pour la projection : gamma, puis légère saturation
    res = 255 * (res / 255) ** 0.78
    gris = res.mean(axis=2, keepdims=True)
    res = gris + 1.12 * (res - gris)
    img = Image.fromarray(np.clip(res, 0, 255).astype(np.uint8))
    img.save(os.path.join(SORTIE, f"{nom}.jpg"), quality=82, optimize=True, progressive=True)
    return {"emprise": {"xmin": xmin, "ymin": ymin, "xmax": xmax, "ymax": ymax}, "largeur": largeur, "hauteur": hauteur,
            "resolution": (xmax - xmin) / largeur, "source": "sentinel2-eox-2016"}


def relief():
    with open(os.path.join(RACINE, "src/core/data/relief.json"), encoding="utf8") as f:
        r = json.load(f)
    nx, ny, pas = r["nx"], r["ny"], r["pas"]
    alt = np.array(r["altitudes"], dtype=np.float32).reshape(ny, nx)  # rangée 0 = nord
    facteur = 6
    grand = np.asarray(Image.fromarray(alt, mode="F").resize((nx * facteur, ny * facteur), Image.BICUBIC))
    cell = pas / facteur
    gy, gx = np.gradient(grand, cell)
    gy = -gy  # rangées vers le sud → dérivée vers le nord
    pente = np.arctan(2.2 * np.hypot(gx, gy))
    aspect = np.arctan2(-gx, gy)
    az, el = math.radians(315), math.radians(42)
    # azimut de la normale : vers le bas de la pente
    ombre = np.sin(el) * np.cos(pente) + np.cos(el) * np.sin(pente) * np.cos(az - aspect - math.pi)
    ombre = np.clip(ombre, 0, 1)
    h = np.clip(grand / 900, 0, 1)[..., None]
    bas = np.array([226, 232, 214], np.float32)
    haut = np.array([196, 178, 150], np.float32)
    teinte = bas * (1 - h) + haut * h
    img = teinte * (0.55 + 0.55 * ombre[..., None])
    out = Image.fromarray(np.clip(img, 0, 255).astype(np.uint8))
    # l'eau d'OpenStreetMap (src/core/data/region.json), dessinée par-dessus le relief
    with open(os.path.join(RACINE, "src/core/data/region.json"), encoding="utf8") as f:
        reg = json.load(f)
    e = r["emprise"]
    W, H = out.size
    def px(trace):
        return [((trace[i] - e["xmin"]) / (e["xmax"] - e["xmin"]) * W, (e["ymax"] - trace[i + 1]) / (e["ymax"] - e["ymin"]) * H) for i in range(0, len(trace), 2)]
    masque = Image.new("L", out.size, 0)
    dm = ImageDraw.Draw(masque)
    for pe in reg["eau"]:
        for k, an in enumerate(pe["anneaux"]):
            dm.polygon(px(an), fill=255 if k == 0 else 0)
    out.paste(Image.new("RGB", out.size, (196, 216, 230)), (0, 0), masque)
    out.save(os.path.join(SORTIE, "region-relief.jpg"), quality=84, optimize=True, progressive=True)
    return {"emprise": e, "largeur": nx * facteur, "hauteur": ny * facteur, "resolution": cell, "source": "relief-terrarium"}


def pixels(meta_ville, centre=(331300, 5186700), demi=360, cellules=36):
    """Extrait de l'image de la ville en grosses cellules (20 m) : le raster rendu visible."""
    e = meta_ville["emprise"]
    img = Image.open(os.path.join(SORTIE, "ville-s2.jpg"))
    W, H = img.size
    fx = lambda x: (x - e["xmin"]) / (e["xmax"] - e["xmin"]) * W
    fy = lambda y: (e["ymax"] - y) / (e["ymax"] - e["ymin"]) * H
    boite = (fx(centre[0] - demi), fy(centre[1] + demi), fx(centre[0] + demi), fy(centre[1] - demi))
    petit = img.resize((cellules, cellules), Image.BOX, box=boite)
    petit.save(os.path.join(SORTIE, "vieux-quebec-pixels.png"), optimize=True)
    return {"emprise": {"xmin": centre[0] - demi, "ymin": centre[1] - demi, "xmax": centre[0] + demi, "ymax": centre[1] + demi},
            "largeur": cellules, "hauteur": cellules, "resolution": 2 * demi / cellules, "source": "sentinel2-eox-2016"}


def main():
    os.makedirs(SORTIE, exist_ok=True)
    meta = {nom: mosaique(nom, *p) for nom, p in EMPRISES.items()}
    meta["region-relief"] = relief()
    meta["vieux-quebec-pixels"] = pixels(meta["ville-s2"])
    with open(os.path.join(SORTIE, "cartes.json"), "w", encoding="utf8") as f:
        json.dump(meta, f, ensure_ascii=False, indent=2)
        f.write("\n")


if __name__ == "__main__":
    import sys
    if "--pixels" in sys.argv:  # seulement l'extrait en cellules, à partir des images déjà produites
        with open(os.path.join(SORTIE, "cartes.json"), encoding="utf8") as f:
            meta = json.load(f)
        meta["vieux-quebec-pixels"] = pixels(meta["ville-s2"])
        with open(os.path.join(SORTIE, "cartes.json"), "w", encoding="utf8") as f:
            json.dump(meta, f, ensure_ascii=False, indent=2)
            f.write("\n")
    else:
        main()
