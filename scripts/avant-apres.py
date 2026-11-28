"""Assemble des planches avant / après pour la revue (une image par direction et par expérience).
   python3 scripts/avant-apres.py            → docs/revue/<id>-<exp>.jpg
"""
import os, sys
from PIL import Image, ImageDraw, ImageFont

RACINE = os.path.join(os.path.dirname(__file__), "..")
PAIRES = [("atlas", "atlas", "Atlas vivant"), ("laboratoire", "instrument", "Laboratoire spatial"), ("territoire", "geometral", "Anatomie du territoire"),
          ("cabinet", "musee", "Cabinet de géomatique"), ("sig", "anatomie", "SIG déconstruit"), ("carnet", "carnet", "Carnet de terrain"),
          ("essai", "essai", "Essai visuel"), ("grammaire", "registre", "Grammaire de l’espace")]
EXPS = {1: "I · Une valeur prend son sens", 2: "II · Mêmes coordonnées, deux endroits", 3: "III · Une carte, des couches"}

def police(taille, gras=False):
    for chemin in ["/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if gras else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
                   "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf" if gras else "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf"]:
        if os.path.exists(chemin):
            return ImageFont.truetype(chemin, taille)
    return ImageFont.load_default()

L, H, MARGE, TETE = 1100, 688, 20, 64   # chaque capture ramenée à 1100 × 688
for nouveau, ancien, nom in PAIRES:
    for exp, titre in EXPS.items():
        a = os.path.join(RACINE, "public", "revue", "avant", f"{ancien}-{exp}-bureau.jpg")
        b = os.path.join(RACINE, "public", "captures", f"{nouveau}-{exp}-bureau.jpg")
        if not (os.path.exists(a) and os.path.exists(b)):
            continue
        planche = Image.new("RGB", (2 * L + 3 * MARGE, H + TETE + MARGE), "white")
        d = ImageDraw.Draw(planche)
        d.text((MARGE, 14), f"{nom} — {titre}", fill="#111", font=police(26, True))
        for i, (chemin, etat) in enumerate([(a, "AVANT"), (b, "APRÈS")]):
            im = Image.open(chemin).convert("RGB").resize((L, H), Image.LANCZOS)
            x = MARGE + i * (L + MARGE)
            planche.paste(im, (x, TETE))
            d.rectangle([x, TETE, x + L - 1, TETE + H - 1], outline="#111", width=1)
            f = police(18, True)
            w = d.textlength(etat, font=f)
            d.rectangle([x, TETE, x + w + 20, TETE + 30], fill="#111" if i else "white", outline="#111")
            d.text((x + 10, TETE + 5), etat, fill="white" if i else "#111", font=f)
        planche.save(os.path.join(RACINE, "docs", "revue", f"{nouveau}-{exp}.jpg"), quality=86)
        print("→", f"docs/revue/{nouveau}-{exp}.jpg")
