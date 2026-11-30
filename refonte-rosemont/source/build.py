import json, os, sys
sys.path.insert(0, os.path.dirname(__file__))
from gen_parts import PHOTOS
from gen_s0 import accueil, section0
from gen_s1 import section1
from gen_s2 import section2
from gen_s3 import section3
from gen_s4 import section4
from gen_s5 import section5
from gen_res import resume, glossaire, references

HERE = os.path.dirname(os.path.abspath(__file__))
R = lambda f: open(os.path.join(HERE, f), encoding='utf-8').read()
credits = [[t, a, l, u] for k, (f, t, a, l, u) in PHOTOS.items()]
main = accueil() + section0() + section1() + section2() + section3() + section4() + section5() + resume() + glossaire() + references()

html = f'''<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Cours 1 : Les données à référence spatiale dans un contexte de SIG</title>
<meta name="description" content="Technologie de la géomatique, niveau collégial : les données à référence spatiale et leur exploitation dans un SIG, appliquées à un mandat réel à Rosemont.">
<link rel="stylesheet" href="./assets/wdth-CC--clA5.css">
<link rel="stylesheet" href="./assets/module.css">
<style>{R('schema.css')}
{R('extra.css')}
{R('cycle.css')}</style>
</head>
<body>
<div id="racine"><div class="pl-doc">
<header class="pl-entete"><div class="pl-entete__haut"><a class="pl-entete__module" href="#/" title="Cours 1 : Les données à référence spatiale dans un contexte de SIG"><b>Cours 1</b><span class="pl-entete__sujet">Les données à référence spatiale dans un contexte de SIG</span></a>
<nav class="pl-entete__liens" aria-label="Ressources"><a href="#/glossaire" data-r="/glossaire">Glossaire</a><a href="#/references" data-r="/references">Références</a><a href="#/resume" data-r="/resume" title="Résumé imprimable">Résumé PDF</a><a href="#/presenter/1" class="pl-entete__presenter" data-pres>Présenter</a></nav></div>
<nav class="pl-echelle" aria-label="Sections, de la donnée à l’information"></nav></header>
<main class="pl-doc__corps" id="contenu">{main}</main>
<footer class="pl-pied"><p>Exemple réel : données ouvertes de la Ville de Montréal et du ministère de l’Éducation, loi en vigueur, calculs refaits pour le cours. Les terrains du Collège et de l’école sont estimés : ils ne remplacent pas le cadastre ni une vérification officielle.</p><p>Technologie de la géomatique · niveau collégial · <a href="#/references">Références</a> · <a href="#/glossaire">Glossaire</a></p></footer>
</div></div>
<div class="dp" data-theme="clair" tabindex="-1" hidden aria-roledescription="présentation" aria-label="Cours 1 : Les données à référence spatiale dans un contexte de SIG">
<header class="dp__tete"><button type="button" class="dp__quitter" aria-label="Quitter la présentation" title="Quitter la présentation"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button><ol class="dp__progres" aria-label="Diapositives"></ol><span class="dp__compteur" aria-hidden="true"></span></header>
<main class="dp__scene"></main>
<aside class="dp__notes" hidden></aside>
<footer class="dp__pied"><span class="dp__commandes"><button type="button" class="dp__outil" data-act="notes" aria-pressed="false" title="Notes de l’enseignant (N)">Notes</button><button type="button" class="dp__outil dp__outil--large" data-act="fenetre" title="Ouvrir les notes dans une autre fenêtre">Fenêtre des notes</button><button type="button" class="dp__outil dp__outil--large" data-act="fs" title="Plein écran (F)">Plein écran</button><button type="button" class="dp__fleche" data-d="-1" aria-label="Précédent"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg></button><button type="button" class="dp__fleche dp__fleche--suivant" data-d="1" aria-label="Suivant"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg></button></span></footer>
</div>
<script>const MAP={R('map.json')};
const ZOOMGRID={R('zoomgrid.json')};
const CREDITS={json.dumps(credits, ensure_ascii=False)};</script>
<script>{R('schema.js')}</script>
<script>{R('map.js')}</script>
<script>{R('cycle.js')}</script>
<script>{R('figs.js')}</script>
<script>{R('content.js')}</script>
<script>{R('slides.js')}</script>
<script>{R('app.js')}</script>
</body>
</html>'''
out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'cours', 'index.html')
open(out, 'w', encoding='utf-8').write(html)
print('built', len(html) // 1024, 'KB')

# Grand schéma seul : même schema.js et schema.css que le cours, plus le mini-SIG (cycle.js, cycle.css)
page = (R('schema_page.html').replace('/*@@SCHEMA_JS@@*/', R('schema.js').strip()).replace('/*@@SCHEMA_CSS@@*/', R('schema.css').strip())
        # mini-SIG « SIG déconstruit » : une vue par étape, sur les données réelles de map.json
        .replace('/*@@CYCLE_JS@@*/', R('cycle.js').strip()).replace('/*@@CYCLE_CSS@@*/', R('cycle.css').strip())
        .replace('/*@@MAP_JSON@@*/null', R('map.json').strip()))
open(os.path.join(HERE, '..', 'schema', 'index.html'), 'w', encoding='utf-8').write(page)
print('Schema', len(page.encode()) // 1024, 'KB')
