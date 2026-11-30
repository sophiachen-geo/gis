from gen_parts import *

def accueil():
    return f'''<section class="pl-accueil" data-route="/">
<div class="pl-accueil__heros">{img('quebec-aerien','50% 62%','pl-accueil__image')}<div class="pl-accueil__voile" aria-hidden="true"></div>
<div class="pl-accueil__titre"><p class="pl-capitales">Technologie de la géomatique · niveau collégial</p><h1>Cours 1 : Les données à référence spatiale dans un contexte de SIG</h1>
<p class="pl-accueil__sous">Une succursale de la SQDC près de deux établissements d’enseignement de Rosemont : de quelles données a-t-on besoin, qu’est-ce qui les caractérise, et comment un SIG les exploite pour répondre ?</p>
<p class="pl-accueil__actions"><a class="pl-accueil__go" href="#/presenter/1" data-pres><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>Commencer la présentation<small>7 min · 13 diapositives</small></a><a class="pl-accueil__autre" href="#/section/0">Explorer le cours en détail →</a></p></div></div>
<div class="pl-accueil__objectifs"><h2 class="pl-accueil__intro">À la fin de ce cours, vous serez en mesure de :</h2>
<ol class="dz-bal dz-objectifs" data-min="280">
<li><i>1</i><span><strong>Distinguer</strong> une donnée à référence spatiale d’une donnée qui n’en a pas, et une propriété spatiale d’une référence spatiale.</span></li>
<li><i>2</i><span><strong>Décrire</strong> comment une donnée à référence spatiale est constituée : ses quatre axes, ses modes de référencement, son système de référence et ses modèles de représentation.</span></li>
<li><i>3</i><span><strong>Expliquer</strong> ce que cette particularité permet dans un SIG : relier des données, mesurer selon une règle, produire de nouvelles données et de l’information.</span></li>
</ol></div>
<div class="pl-accueil__explorer"><h2 class="pl-accueil__intro">Le grand schéma · le fil conducteur du cours</h2>
<p class="dz-chapeau">Tout le cours suit ce schéma : un élément devient l’élément suivant en passant par un processus. Basculez entre les concepts et l’exemple de Rosemont ; cliquez sur une étape, un encadré ou un processus pour le détail.</p>
<div id="schema-accueil"></div></div>
<div class="pl-accueil__explorer"><h2 class="pl-accueil__intro">Le cours en détail · 6 sections, en 4 étapes de la donnée à l’information</h2>
<ol class="pl-parcours">
<li class="pl-etape" style="--ton:var(--donnee);--ton-pale:var(--donnee-pale)"><div class="pl-etape__tete"><span class="pl-etape__rang">Étape 1</span><b class="pl-etape__nom">Donnée</b><span class="pl-etape__role">Représenter la réalité : retenir, acquérir, formaliser.</span></div>
<ol class="pl-etape__chapitres" data-n="2">
<li class="pl-chap"><a href="#/section/0"><img alt="" loading="lazy" src="./assets/plaque-DZt6O0Op.jpg"><span class="pl-chap__texte"><span class="pl-chap__num">Introduction</span><b>Une succursale de la SQDC près de deux écoles</b><span class="pl-chap__question">La question du mandat, la loi, le rappel du précours et les objectifs.</span></span></a></li>
<li class="pl-chap"><a href="#/section/1"><img alt="" loading="lazy" src="./assets/quebec-aerien-BD8i_aBF.jpg" style="object-position:50% 62%"><span class="pl-chap__texte"><span class="pl-chap__num">Section 1</span><b>De la réalité aux données</b><span class="pl-chap__question">Que retient-on du quartier, et sous quelle forme le consigne-t-on ?</span></span></a></li></ol></li>
<li class="pl-etape" style="--ton:var(--reference);--ton-pale:var(--reference-pale)"><div class="pl-etape__tete"><span class="pl-etape__rang">Étape 2</span><b class="pl-etape__nom">Référence spatiale</b><span class="pl-etape__role">Situer les données dans l’espace et choisir leur représentation.</span></div>
<ol class="pl-etape__chapitres" data-n="1">
<li class="pl-chap"><a href="#/section/2"><img alt="" loading="lazy" src="./assets/gnss-CUUqMEdc.jpg" style="object-position:50% 30%"><span class="pl-chap__texte"><span class="pl-chap__num">Section 2 · section principale</span><b>Des données aux données à référence spatiale</b><span class="pl-chap__question">Qu’est-ce qui permet de situer nos données, selon quel système, et sous quelle forme les représenter ?</span></span></a></li></ol></li>
<li class="pl-etape" style="--ton:var(--sig);--ton-pale:var(--sig-pale)"><div class="pl-etape__tete"><span class="pl-etape__rang">Étape 3</span><b class="pl-etape__nom">SIG</b><span class="pl-etape__role">Réunir les données par leurs positions et exploiter leurs relations.</span></div>
<ol class="pl-etape__chapitres" data-n="1">
<li class="pl-chap"><a href="#/section/3"><img alt="" loading="lazy" src="./assets/snow-BRtQtoAW.jpg"><span class="pl-chap__texte"><span class="pl-chap__num">Section 3</span><b>Des données à référence spatiale à leur exploitation dans un SIG</b><span class="pl-chap__question">Comment des jeux sans identifiant commun deviennent-ils une seule analyse ?</span></span></a></li></ol></li>
<li class="pl-etape" style="--ton:var(--info);--ton-pale:var(--info-pale)"><div class="pl-etape__tete"><span class="pl-etape__rang">Étape 4</span><b class="pl-etape__nom">Information</b><span class="pl-etape__role">Interpréter les résultats et répondre à la question.</span></div>
<ol class="pl-etape__chapitres" data-n="2">
<li class="pl-chap"><a href="#/section/4"><img alt="" loading="lazy" src="./assets/gps-faux-BM4NvcTu.jpg" style="object-position:50% 50%"><span class="pl-chap__texte"><span class="pl-chap__num">Section 4</span><b>De l’exploitation à l’information</b><span class="pl-chap__question">Que valent les distances calculées, et que répondent-elles ?</span></span></a></li>
<li class="pl-chap"><a href="#/section/5"><img alt="" loading="lazy" src="./assets/route-BmQmqv6q.jpg"><span class="pl-chap__texte"><span class="pl-chap__num">Conclusion</span><b>Comment la référence spatiale a résolu le problème</b><span class="pl-chap__question">Les données utilisées, leurs types, et ce que chacune a permis.</span></span></a></li></ol></li>
</ol></div></section>'''

def section0():
    s = ouverture('Introduction', 'Une succursale de la SQDC près de deux écoles',
        'De quelles données avons-nous besoin pour répondre à un mandat d’implantation, et qu’est-ce qui caractérise ces données ?', 'plaque', '50% 50%')
    s += '<div class="pl-article">'
    s += rangee(inter('', 'Mise en situation', 's0-mise') +
        p('Vous travaillez en géomatique. La Société québécoise du cannabis (SQDC) veut ouvrir une succursale dans Rosemont–La Petite-Patrie, près de deux établissements d’enseignement voisins : le <strong>Collège de Rosemont</strong>, un cégep public au 6400, 16e Avenue, et l’<strong>École secondaire Rosemont</strong>, au 3737, rue Beaubien Est. Leurs terrains se font face, de part et d’autre de l’intersection de la rue Beaubien Est et de la 16e Avenue, à 25 m l’un de l’autre.') +
        p('Trois adresses sont à l’étude. On vous demande lesquelles respectent la loi.'),
        defi('Le critère de la loi', 'La SQDC ne peut exploiter un point de vente à proximité d’un établissement qui offre l’enseignement préscolaire, primaire, secondaire, la formation professionnelle, l’éducation des adultes ou l’enseignement collégial. Il y a proximité quand le trajet le plus court <strong>par une voie publique</strong>, mesuré depuis les <strong>limites du terrain</strong> de l’établissement, fait moins de 250 m ; sur le territoire de la Ville de Montréal, <strong>moins de 150 m</strong>.',
             '<em>Loi encadrant le cannabis</em>, RLRQ, c. C-5.3, art. 33 (paraphrase). Texte exact : <a href="https://www.legisquebec.gouv.qc.ca/fr/document/lc/C-5.3" target="_blank" rel="noreferrer">LégisQuébec</a>.', 'Le cadre légal'))
    s += pleine(fig('0.1', 'Le secteur de l’exemple', carte_cote('carte-intro',
        tableau(['Adresse', 'Source', 'Ce qu’on en sait'], [
            ['<span class="dz-k">A</span> 6556-6558, 15e Avenue', 'Adresses ponctuelles', 'Une adresse et sa position'],
            ['<span class="dz-k">B</span> 3539-3543, rue Beaubien Est', 'Adresses ponctuelles', 'Une adresse et sa position'],
            ['<span class="dz-k">C</span> 3585, rue Beaubien Est', 'Occupation commerciale 2024', 'Un local commercial vacant, sa position, sa date']],
            titre='Les trois adresses à l’étude', sous='Ville de Montréal, données ouvertes') +
        '<div class="dz-chiffres"><div><b>25 m</b><span>entre les deux terrains, de part et d’autre de l’intersection Beaubien / 16e Avenue</span></div><div><b>150 m</b><span>le seuil de la loi sur le territoire de Montréal</span></div></div>'),
        'Les deux terrains, les trois adresses et, en tirets, la bande de 150 m à vol d’oiseau autour de chaque terrain. Les trois adresses sont toutes dans les deux bandes. Sources : Ville de Montréal (voirie, Géobase, bâtiments 2D, adresses ponctuelles, rôle d’évaluation, occupation commerciale 2024) ; projection NAD83 / MTM fuseau 8.'))
    s += rangee(p('La question paraît simple. Pourtant, chaque mot de la loi est une exigence sur les données : <strong>trajet</strong> demande un réseau, <strong>voie publique</strong> demande de savoir quelles voies sont publiques, <strong>limites du terrain</strong> demande la forme exacte des terrains, et <strong>sur le territoire de Montréal</strong> demande de savoir où l’on est.'),
        retenir('Le mandat ne se règle pas avec une adresse et une règle : il faut des données qui situent les adresses, les terrains et les voies, et un système qui sait les relier. C’est le sujet du cours.', 'La question du mandat'))
    s += rangee(inter('', 'Ce que vous avez vu dans le précours', 's0-rappel') + cartes([
        ('Donnée et information', 'Une donnée représente un fait sous une forme conventionnelle. L’information est le sens qu’on en tire dans un contexte.'),
        ('Référence spatiale', 'Ce qui permet de situer une donnée : des coordonnées, une adresse, un repère.'),
        ('Avec ou sans référence spatiale', 'Une superficie ou un seuil de 150 m n’a pas de position. Un local situé à une adresse en a une.'),
        ('SIG', 'Un système qui gère, intègre, interroge, analyse et représente des données géographiques.')]))
    s += rangee(inter('', 'Objectifs du cours', 's0-obj') +
        '<ol class="pl-liste"><li><strong>Distinguer</strong> une donnée à référence spatiale d’une donnée qui n’en a pas, et une propriété spatiale d’une référence spatiale.</li><li><strong>Décrire</strong> comment une donnée à référence spatiale est constituée : ses quatre axes, ses modes de référencement, son système de référence et ses modèles de représentation.</li><li><strong>Expliquer</strong> ce que cette particularité permet dans un SIG : relier des données, mesurer selon une règle, produire de nouvelles données et de l’information.</li></ol>',
        note('Chaque objectif est travaillé sur le même exemple, du début à la fin. À la conclusion, on refait le chemin complet et on dresse l’inventaire de toutes les données à référence spatiale utilisées.'))
    s += rangee(inter('', 'Le grand schéma : quatre transformations', 's0-schema') +
        p('Le cours suit quatre transformations, de la réalité à l’information. Chaque section explique une étape du schéma, puis l’applique à Rosemont, élément par élément et processus par processus. Basculez sur « L’exemple de Rosemont » pour voir ce que devient chaque encadré.'))
    s += pleine(fig('0.2', 'Le grand schéma', '<div id="schema-intro"></div>',
        'Un élément devient l’élément suivant en passant par un processus. En bleu, la chaine spatiale : les données à référence spatiale et leurs liens. Les quatre fonds sont les quatre étapes du cours ; cliquez sur le titre d’une étape pour son concept central et son exemple.', 'Interactif'))
    s += '</div>' + suite(None, ('#/section/1', 'Section 1 · Donnée', 'De la réalité aux données', '--donnee'))
    return f'<article class="pl-chapitre" data-route="/section/0" style="--ton:var(--donnee);--ton-pale:var(--donnee-pale)">{s}</article>'
