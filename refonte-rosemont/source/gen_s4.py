from gen_parts import *
from gen_s2 import h3

def res(k, adr, e, c, verdict, ok):
    cls = 'dz-res ok' if ok else 'dz-res'
    def v(x): return f'<span class="{"ok" if x >= 150 else "no"}">{x} m</span>'
    return f'<li class="{cls}"><b>{k} · {adr}</b><span>École : {v(e)} · Collège : {v(c)}</span><span class="dz-res__v">{verdict}</span></li>'

def section4():
    s = ouverture('Section 4 · Information', 'De l’exploitation à l’information',
        'Que répondent les distances calculées, que valent-elles, et à quoi d’autre peuvent-elles servir ?', 'gps-faux', '50% 30%')
    s += '<div class="pl-article">'
    s += rangee(p('<strong>But de la section :</strong> comprendre la finalité de l’exploitation des données à référence spatiale dans un SIG : produire de nouvelles données, puis de l’information.'))
    s += pleine(etape_schema(4, [
        (1, 'Données dérivées', 'Zones de 150 m, zones atteintes, six trajets, six distances, deux grilles.', 's4-1'),
        (2, 'Interprétation', 'Chaque distance comparée au seuil de 150 m.', 's4-2'),
        (3, 'Information dérivée', 'Seule l’adresse A respecte le critère pour les deux établissements.', 's4-3'),
        (4, 'Réutilisation', 'Les grilles évaluent d’un coup les 27 locaux commerciaux de la carte.', 's4-4'),
        (5, 'Décision et action', 'Hors du cours : la SQDC décide, après vérification officielle.', 's4-5')],
        'Fig. 4.1 — L’étape 4 appliquée à Rosemont'))
    s += pleine(minisig(4))
    # 1 Données dérivées
    s += rangee(inter(1, 'Les données dérivées', 's4-1') +
        p('L’analyse a produit de nouvelles données. Elles sont elles-mêmes des données à référence spatiale : on peut les cartographier, les superposer, les réutiliser.') +
        tableau(['Donnée dérivée', 'Modèle', 'Produite par'], [
            ['Deux bandes de 150 m autour des terrains', 'Polygones', 'Zone tampon (distance à vol d’oiseau)'],
            ['Deux zones de voies publiques à moins de 150 m', 'Polygones', 'Seuil appliqué aux grilles de distances'],
            ['Deux grilles de distances', 'Matriciel, 0,5 m', 'Propagation dans les voies publiques'],
            ['Six trajets les plus courts', 'Lignes', 'Descente de la grille depuis chaque adresse'],
            ['Six distances par les voies publiques, six à vol d’oiseau', 'Attributs des adresses', 'Mesure'],
            ['Deux terrains', 'Polygones', 'Îlots, voirie, bâtiments et rôle (section 3)']], titre='Ce que l’analyse a produit', sous='six données dérivées, toutes spatiales'),
        defi('Donnée dérivée', 'Donnée produite par le traitement ou l’analyse de données existantes.', 'Définition du cours.'))
    # 2 Interprétation
    s += rangee(inter(2, 'L’interprétation', 's4-2') +
        p('Une distance n’est pas encore une réponse. Pour l’interpréter, on la compare au critère, dans le contexte de la loi : 150 m, mesurés par les voies publiques, depuis les limites du terrain, pour chacun des établissements.') +
        '<ul class="dz-bal dz-resultats" data-min="240">' +
        res('A', '6556-6558, 15e Avenue', 205, 163, 'Respecte le critère pour les deux établissements.', True) +
        res('B', '3539-3543, rue Beaubien Est', 158, 32, 'Ne le respecte pas : trop près du Collège.', False) +
        res('C', '3585, rue Beaubien Est', 78, 23, 'Ne le respecte pas, pour les deux établissements.', False) + '</ul>')
    # 3 Information dérivée
    s += rangee(inter(3, 'L’information dérivée', 's4-3') +
        p('Dans les conditions de notre scénario, <strong>seule l’adresse A respecte le critère</strong>. À vol d’oiseau, elle aurait été refusée (116 m de l’école, 145 m du Collège) ; par les voies publiques, il faut contourner les îlots, et elle passe à 205 m et 163 m.') +
        p('L’information ne vient d’aucune donnée seule. Elle naît de la mise en relation des terrains, des voies publiques et des adresses, interprétée selon la loi.'),
        defi('Information dérivée', 'Signification obtenue en interprétant les résultats d’une analyse dans un contexte donné.', 'Définition du cours.'))
    s += pleine(fig('4.2', 'La réponse sur la carte', carte_cote('carte-reponse',
        '<ul class="dz-lecture"><li><span class="dz-k">A</span><span><b>Hors des deux zones.</b> 205 m de l’école, 163 m du Collège par les voies publiques.</span></li>'
        '<li><span class="dz-k">B</span><span><b>Dans la zone du Collège.</b> 158 m de l’école, mais 32 m du Collège.</span></li>'
        '<li><span class="dz-k">C</span><span><b>Dans les deux zones.</b> 78 m de l’école, 23 m du Collège.</span></li></ul>'),
        'Les zones de voies publiques à moins de 150 m de chaque terrain et les six trajets les plus courts.'))
    # 4 Réutilisation
    s += rangee(inter(4, 'La réutilisation', 's4-4') +
        p('Les données dérivées peuvent être réintroduites dans le SIG pour une autre exploitation. Les deux grilles de distances ne servent pas qu’aux trois adresses : elles donnent, pour <em>tout</em> point du secteur, la distance par les voies publiques aux deux terrains.') +
        p('Appliquées aux <strong>27 locaux commerciaux</strong> de l’occupation commerciale 2024 situés dans la carte, elles en classent <strong>17</strong> au-delà de 150 m des deux terrains, dont trois locaux vacants : 3257, 3975 et 3985, rue Beaubien Est. À vol d’oiseau, on n’en aurait retenu que 13.'),
        note('Cette réutilisation ne vaut que par rapport à ces deux établissements. Pour la rue Beaubien en entier, il faudrait ajouter les autres établissements visés par la loi : écoles primaires, centres de formation, etc.'))
    s += pleine(fig('4.3', 'Les locaux commerciaux du secteur, évalués avec les mêmes grilles', carte_cote('carte-reuse',
        tableau(['Mesure', 'Locaux à 150 m ou plus des deux terrains'], [
            ['À vol d’oiseau', '13 sur 27'],
            ['Par les voies publiques', '<b>17 sur 27</b>'],
            ['Dont locaux vacants', '3 : 3257, 3975 et 3985, rue Beaubien Est']], titre='27 locaux évalués d’un coup', sous='occupation commerciale 2024')),
        'Cercles verts : à 150 m ou plus des deux terrains par les voies publiques ; cercles rouges : à moins de 150 m d’au moins un terrain. Gros cercles : locaux vacants en 2024. Source : Ville de Montréal, occupation commerciale 2024.'))
    # Qualité
    s += rangee(h3('La qualité des données, une condition transversale', 's4-qualite') +
        p('Une localisation incorrecte, un terrain mal représenté ou un réseau incomplet peuvent changer la réponse. Dans ce projet, six points sont à surveiller :') +
        '<ol class="pl-liste">'
        '<li><strong>Le terrain du Collège est estimé</strong> (43 122 m² contre 45 947 m² au rôle, 6 % d’écart). Les limites officielles se trouvent au cadastre.</li>'
        '<li><strong>Les marges sont minces</strong> : B ne dépasse 150 m que de 8 m pour l’école, et A de 13 m pour le Collège. Quelques mètres sur une limite de terrain changent la réponse.</li>'
        '<li><strong>Deux réalisations de NAD83</strong> superposées sans correction (section 3).</li>'
        '<li><strong>La même adresse, deux positions</strong> : le 3585, rue Beaubien Est est à 3,9 m de lui-même d’un jeu à l’autre.</li>'
        '<li><strong>Des dates différentes</strong> : bâtiments de 2016, locaux et établissements de 2024, voirie de 2025.</li>'
        '<li><strong>Les ruelles</strong> ont été traitées comme des voies publiques. Sans elles, les trois résultats restent les mêmes.</li></ol>',
                note('L’exactitude de position fait partie de la documentation d’une donnée : la Ville l’indique pour les bâtiments (± 30 à 40 cm).'))
    # 5 Décision
    s += rangee(inter(5, 'La décision et l’action', 's4-5') +
        p('La suite du cycle (décider, agir, transformer la réalité) dépasse les objectifs du cours. Notre analyse sert l’apprentissage : elle ne remplace pas une vérification officielle des limites des terrains, ni l’avis des autorités compétentes.'),
        retenir('Les distances calculées sont des <strong>données dérivées</strong>, elles-mêmes spatialement référencées. Interprétées selon la loi, elles deviennent une <strong>information</strong> : seule l’adresse A respecte le critère. Réutilisées, elles évaluent d’autres adresses. Leur valeur dépend de la qualité des données de départ.'))
    s += '</div>' + suite(('#/section/3', 'Section 3 · SIG', 'Des données à référence spatiale à leur exploitation dans un SIG', '--sig'), ('#/section/5', 'Conclusion', 'Comment la référence spatiale a résolu le problème', '--info'))
    return f'<article class="pl-chapitre" data-route="/section/4" style="--ton:var(--info);--ton-pale:var(--info-pale)">{s}</article>'
