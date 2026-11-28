"""
Définitions officielles ISO/TC 211 : télécharge les fiches du glossaire multilingue (Geolexica)
et écrit leur texte exact, avec la norme et l’article, dans un fichier JSON de travail.

    python3 scripts/build-definitions.py [dossier-cache]

Le fichier src/modules/drs/contenu/definitions-officielles.ts reprend ces textes tels quels.
"""
import json, os, sys, time, urllib.request
CACHE = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.environ.get("TMPDIR", "/tmp"), "geolexica")
os.makedirs(CACHE, exist_ok=True)
UA = "Mozilla/5.0 (X11; Linux x86_64) geomatique-cours/1.0"
CHOIX = [
 ("donnee",104),("information",241),("donnee-geographique",202),("information-geographique",205),("sig",207),
 ("reference-spatiale",421),("systeme-reference-spatial",422),("coordonnee",88),("src",703),("systeme-coordonnees",93),
 ("referentiel",704),("referentiel-geodesique",708),("referentiel-vertical",629),("identifiant-geographique",204),
 ("repertoire-geographique",193),("localisation",276),("geocodage",195),("projection",618),("latitude-geodesique",200),
 ("longitude-geodesique",201),("src-projete",765),("entite",168),("entite-geographique",203),("attribut-entite",170),
 ("metadonnees",289),("metadonnees-2014",1650),("jeu-donnees",124),("qualite",359),("qualite-donnees",2818),
 ("exactitude",8),("precision-position",348),("tampon",30),("couche",267),("objet-geometrique",214),
 ("primitive-geometrique",215),("point",336),("courbe",101),("surface",437),("polygone",695),("grille",221),
 ("raster",2858),("pixel",619),("couverture",99),("nuage-points",1408),("referencement-lineaire",1172),
 ("adresse",1698),("position-directe",135),("ellipsoide",149),
]
out = {}
for cle, cid in CHOIX:
    f = os.path.join(CACHE, f"c{cid}.json")
    if not os.path.exists(f):
        req = urllib.request.Request(f"https://isotc211.geolexica.org/data/isotc211/concepts/{cid}.json", headers={"User-Agent": UA})
        open(f, "wb").write(urllib.request.urlopen(req, timeout=30).read()); time.sleep(0.3)
    d = json.load(open(f, encoding="utf8"))
    L = d["gl:localizedConcept"]
    lang = "fra" if "fra" in L and L["fra"].get("gl:definition") else "eng"
    lc = L[lang]; eng = L["eng"]
    src = [s for s in eng.get("gl:source", []) if s.get("gl:sourceType") == "authoritative"] or eng.get("gl:source", [])
    o = src[0]["gl:origin"] if src else {}
    norme = (o.get("gl:ref") or {}).get("gl:source", "")
    loc = o.get("gl:locality") or {}
    article = loc.get("gl:referenceFrom")
    out[cle] = {
        "id": cid,
        "terme": lc["gl:designation"][0]["gl:term"],
        "texte": lc["gl:definition"][0]["gl:content"],
        "langue": "fr" if lang == "fra" else "en",
        "termeAnglais": eng["gl:designation"][0]["gl:term"],
        "texteAnglais": eng["gl:definition"][0]["gl:content"],
        "norme": norme, "article": article, "lienNorme": o.get("gl:link"),
        "url": f"https://isotc211.geolexica.org/dataset/isotc211/concept/{cid}",
        "notes": [n["gl:content"] for n in lc.get("gl:notes", [])][:2],
    }
json.dump(out, open(os.path.join(CACHE, "definitions-officielles.json"), "w", encoding="utf8"), ensure_ascii=False, indent=1)
for k, v in out.items():
    print(f"{k:26} {v['langue']} | {v['terme']} | {v['norme']} {('art. '+v['article']) if v['article'] else ''}")
