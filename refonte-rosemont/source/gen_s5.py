from gen_parts import *
from gen_s2 import h3

def section5():
    s = ouverture('Conclusion', 'Comment la référence spatiale a résolu le problème',
        'Quelles données a-t-il fallu, qu’avaient-elles de spatial, et qu’est-ce que chacune a permis ?', 'route', '50% 60%')
    s += '<div class="pl-article">'
    s += rangee(inter('', 'La question et la réponse', 's5-0') +
        p('La SQDC demandait lesquelles de trois adresses respectent l’article 33 de la <em>Loi encadrant le cannabis</em> par rapport au Collège de Rosemont et à l’École secondaire Rosemont. <strong>Seule l’adresse A</strong>, au 6556-6558, 15e Avenue, est à 150 m ou plus des deux terrains par les voies publiques (205 m et 163 m). B est à 32 m du Collège ; C est à 78 m de l’école et à 23 m du Collège.') +
        p('Pour y arriver, il a fallu passer par les quatre étapes du grand schéma. Basculé sur l’exemple, il résume tout le chemin.'),
        note('Retour à la définition : une donnée à référence spatiale est une donnée dont la localisation est définie, directement ou indirectement, dans un espace de référence. Chaque étape du chemin a exploité cette particularité.'))
    s += pleine(fig('5.1', 'Le grand schéma, résolu pour Rosemont', '<div id="schema-conclusion"></div>',
        'Le même schéma qu’en introduction, affiché sur l’exemple. Cliquez sur une étape ou un encadré : le panneau rappelle le concept et ce qu’il est devenu à Rosemont, avec un lien vers la section correspondante.', 'Interactif'))
    s += rangee(inter('', 'Toutes les données du projet, et ce qu’elles avaient de spatial', 's5-inventaire') +
        p('Voici l’inventaire complet. Pour chaque donnée : sa référence spatiale (directe par des coordonnées, indirecte par une adresse ou un identifiant, ou aucune), son mode de référencement, sa représentation, le système dans lequel on l’a reçue, et ce qu’elle a permis.'))
    D = lambda: '<span class="dz-pill dir">Directe</span>'
    I = lambda: '<span class="dz-pill ind">Indirecte</span>'
    DI = lambda: '<span class="dz-pill dir">Directe</span> <span class="dz-pill ind">Indirecte</span>'
    A = lambda: '<span class="dz-pill aucune">Aucune</span>'
    def G(k, t):
        ic = {'pt': '<svg viewBox="0 0 16 16"><circle cx="8" cy="8" r="3.6"/></svg>',
              'li': '<svg viewBox="0 0 16 16"><path d="M2 12L6 6L10 9L14 3"/></svg>',
              'po': '<svg viewBox="0 0 16 16"><path d="M3 4L12 2L14 11L5 14Z"/></svg>',
              'gr': '<svg viewBox="0 0 16 16"><path d="M2 2H14V14H2ZM6 2V14M10 2V14M2 6H14M2 10H14"/></svg>',
              'ta': '<svg viewBox="0 0 16 16"><path d="M2 3H14V13H2ZM2 6.5H14M2 10H14M6 3V13"/></svg>',
              'tx': '<svg viewBox="0 0 16 16"><path d="M3 4H13M3 7H13M3 10H10M3 13H8"/></svg>'}[k]
        return f'<span class="dz-geo dz-geo--{k}">{ic}{t}</span>'
    s += pleine(tableau(['Donnée', 'Source', 'Référence spatiale', 'Mode de référencement', 'Représentation', 'Reçue en', 'Ce qu’elle a permis'], [
            'Données reçues · 9',
            ['Article 33 de la loi', 'LégisQuébec', A(), '—', G('tx', 'Texte'), '—', 'Le critère, le seuil, les ordres d’enseignement visés'],
            ['Seuil de 150 m', 'Tiré de la loi', A(), '— (une distance, pas une position)', G('tx', 'Un nombre'), '—', 'Interpréter les distances'],
            ['Établissements d’enseignement', 'Ministère de l’Éducation', DI(), 'Coordonnées ; adresse', G('pt', 'Points'), 'Latitude, longitude', 'Vérifier quels établissements comptent'],
            ['Rôle d’évaluation foncière', 'Ville de Montréal', I(), 'Adresse ; matricule', G('ta', 'Table sans géométrie'), '—', 'Utilisation et superficie des terrains ; découpage de l’îlot du Collège'],
            ['Géobase', 'Ville de Montréal', D(), 'Coordonnées ; référencement linéaire', G('li', 'Lignes'), 'Latitude, longitude', 'Les îlots, les noms et classes des rues'],
            ['Voirie : chaussées, trottoirs, intersections', 'Ville de Montréal', D(), 'Coordonnées', G('po', 'Polygones'), 'Latitude, longitude', 'La surface des voies publiques où se mesure le trajet'],
            ['Bâtiments 2D', 'Ville de Montréal', D(), 'Coordonnées', G('po', 'Polygones'), 'NAD83 (SCRS) / MTM 8', 'Découper l’îlot du Collège entre ses propriétés'],
            ['Adresses ponctuelles', 'Ville de Montréal', D(), 'Coordonnées (et l’adresse)', G('pt', 'Points'), 'MTM 8', 'Situer A et B ; géocoder le rôle'],
            ['Occupation commerciale 2024', 'Ville de Montréal', DI(), 'Coordonnées ; adresse', G('pt', 'Points'), 'NAD83 (SCRS) / MTM 8', 'Situer C ; évaluer les 27 locaux du secteur'],
            'Données produites par l’analyse · 4',
            ['Terrains des deux établissements', 'Dérivés', D(), 'Coordonnées', G('po', 'Polygones'), 'NAD83 / MTM 8', 'Le point de départ des distances, comme le veut la loi'],
            ['Bandes de 150 m', 'Dérivées', D(), 'Coordonnées', G('po', 'Polygones'), 'NAD83 / MTM 8', 'Montrer que le vol d’oiseau ne suffit pas'],
            ['Grilles de distances', 'Dérivées', D(), 'Grille géoréférencée', G('gr', 'Grille de 0,5 m'), 'NAD83 / MTM 8', 'Le trajet le plus court par les voies publiques'],
            ['Trajets et distances', 'Dérivés', D(), 'Coordonnées', G('li', 'Lignes et attributs'), 'NAD83 / MTM 8', 'La réponse, puis la réutilisation']],
        cls='dz-inventaire', titre='Inventaire des données du projet', sous='13 données, dont 11 à référence spatiale'))
    s += rangee(note('Sur treize données, onze sont des données à référence spatiale ; quatre ont été produites par l’analyse. Les deux autres (la loi et le seuil) n’ont pas de position, mais sans elles aucune distance n’aurait de sens.'))
    s += rangee(h3('Ce que la référence spatiale a permis', 's5-permis') +
        '<ol class="pl-liste">'
        '<li><strong>Situer</strong> : les adresses sont devenues des points, les établissements des terrains, les voies publiques une surface.</li>'
        '<li><strong>Relier</strong> : sept jeux sans aucun champ commun se sont superposés par leurs positions, une fois dans le même système.</li>'
        '<li><strong>Mesurer selon la règle</strong> : non pas une distance quelconque, mais le trajet le plus court par les voies publiques, depuis les limites des terrains.</li>'
        '<li><strong>Intégrer le non spatial</strong> : le seuil, la liste des ordres d’enseignement et la règle de la loi sont entrés dans l’analyse par la voie directe.</li>'
        '<li><strong>Produire et réutiliser</strong> : zones, trajets et grilles sont de nouvelles données spatiales, qui ont servi à évaluer 27 locaux d’un coup.</li></ol>',
        retenir('La particularité d’une donnée à référence spatiale, c’est sa capacité à <strong>situer</strong> une représentation de la réalité dans un espace de référence. C’est ce qui permet au SIG de <strong>relier</strong> des données qui n’ont rien en commun et d’en <strong>mesurer</strong> les relations.', 'Retour à la définition'))
    s += rangee(h3('Ce qui aurait mal tourné sans elle', 's5-sans') +
        tableau(['Si l’on avait…', 'On aurait conclu…', 'Section'], [
            ['lu les coordonnées du local C dans le fuseau MTM voisin', 'que le local est à 234 km de Rosemont', '2'],
            ['représenté les établissements par un point', 'que les trois adresses sont conformes', '2'],
            ['mesuré à vol d’oiseau', 'qu’aucune adresse n’est conforme, A comprise', '3'],
            ['oublié les autres établissements visés', 'sans le vérifier, que deux établissements suffisaient', '1'],
            ['pris la superficie au lieu du polygone', 'rien du tout : une superficie ne situe pas', '2']], titre='Cinq erreurs évitées', sous='chacune est une confusion du cours'),
        note('Chacune de ces erreurs est une confusion du cours : système de référence, représentation, relation spatiale, abstraction, propriété ou référence spatiale.'))
    s += rangee(retenir('Les données à référence spatiale se distinguent par leur capacité à situer des représentations de la réalité dans l’espace. Leur exploitation dans un SIG permet de mettre ces représentations en relation et de tirer parti de leurs propriétés spatiales pour produire de nouvelles données et de l’information. À Rosemont, c’est ce qui a permis de répondre : seule l’adresse A respecte la loi.', 'Le message à retenir'))
    s += '</div>' + suite(('#/section/4', 'Section 4 · Information', 'De l’exploitation à l’information', '--info'), ('#/', 'Accueil', 'Revenir au grand schéma et aux sections', '--donnee'))
    return f'<article class="pl-chapitre" data-route="/section/5" style="--ton:var(--info);--ton-pale:var(--info-pale)">{s}</article>'
