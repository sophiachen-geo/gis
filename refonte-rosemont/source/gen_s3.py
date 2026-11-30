from gen_parts import *
from gen_s2 import h3

TABLE_DIST = tableau(['Adresse', 'École', 'Collège', 'École', 'Collège'], [
    ['<span class="dz-k">A</span>', '116 m', '145 m', '<span class="ok">205 m</span>', '<span class="ok">163 m</span>'],
    ['<span class="dz-k">B</span>', '143 m', '32 m', '<span class="ok">158 m</span>', '<span class="no">32 m</span>'],
    ['<span class="dz-k">C</span>', '73 m', '22 m', '<span class="no">78 m</span>', '<span class="no">23 m</span>']],
    num=(1, 2, 3, 4), groupes=[('', 1), ('À vol d’oiseau', 2), ('Par les voies publiques', 2)], titre='Distances aux terrains', sous='au mètre près', cls='dz-dist')

def section3():
    s = ouverture('Section 3 · SIG', 'Des données à référence spatiale à leur exploitation dans un SIG',
        'Comment des jeux de données sans aucun champ commun deviennent-ils une seule analyse ?', 'snow', '50% 40%')
    s += '<div class="pl-article">'
    s += rangee(p('<strong>But de la section :</strong> comprendre pourquoi la dimension spatiale des données constitue une capacité particulière d’un SIG.'),
        note('La carte de l’ouverture est celle de John Snow (Londres, 1854) : des décès du choléra et des pompes à eau, deux listes sans lien, superposées sur un même plan. Le principe n’a pas changé.'))
    s += pleine(etape_schema(3, [
        (1, 'Intégration', 'Structurer, harmoniser (tout en NAD83 / MTM 8), superposer ; y joindre le seuil de 150 m.', 's3-1'),
        (2, 'Base de données géographiques', 'Sept couches : voies publiques, axes, bâtiments, terrains, adresses, locaux, établissements.', 's3-2'),
        (3, 'Analyse spatiale', 'Inclusion, distance, intersection, connectivité : le trajet le plus court par les voies publiques.', 's3-3')],
        'Fig. 3.1 — L’étape 3 appliquée à Rosemont'))
    s += pleine(minisig(3))
    s += rangee(inter('', 'Présence ou exploitation', 's3-0') +
        p('Il faut distinguer la <strong>présence</strong> de données à référence spatiale de leur <strong>exploitation</strong>. Un tableur peut contenir les coordonnées des locaux commerciaux ; il ne sait pas dire lesquels sont à moins de 150 m d’un terrain par les trottoirs. Pire : dans un tableur, le rôle d’évaluation et l’occupation commerciale ne se relient pas. Le rôle écrit « rue Beaubien Est (ANJ+MTL) », l’occupation commerciale « rue Beaubien E » ; aucun identifiant n’est commun.') +
        p('Un SIG relie ces données par ce qu’elles partagent toutes : leur position. Sa particularité est de traiter l’espace comme une dimension de l’analyse.'),
        defi('Système d’information géographique (SIG)', 'Système qui permet notamment de gérer, d’intégrer, d’interroger, d’analyser et de représenter des données géographiques et leurs informations associées.', 'D’après l’OQLF et ISO 19101-1 ; voir le glossaire.'))

    # 1 Intégration
    s += rangee(inter(1, 'L’intégration', 's3-1') +
        p('Avant d’analyser, il faut rendre les données utilisables ensemble. Trois opérations, toutes faites dans ce projet.') +
        h3('Structurer', 's3-1-structurer') +
        '<ul class="pl-liste"><li>Les adresses arrivent dans un tableau CSV : ses colonnes X et Y deviennent des <strong>points</strong>.</li>'
        '<li>Les axes de la Géobase sont des lignes ; en refermant les lignes, on obtient des faces : les <strong>îlots</strong>.</li>'
        '<li>Le terrain de l’école occupe tout son îlot (entre la rue Saint-Zotique Est, la 18e Avenue, la rue Beaubien Est et la 16e Avenue) : îlot moins chaussées et trottoirs, <strong>49 000 m²</strong>. Le rôle indique 46 389 m².</li>'
        '<li>Le Collège partage son îlot avec cinq autres unités du rôle. On a placé chaque unité par son adresse, rattaché chaque bâtiment à l’unité la plus proche, puis découpé l’îlot selon le bâtiment le plus proche : <strong>43 122 m²</strong>, pour 45 947 m² au rôle.</li></ul>',
        defi('Structuration', 'Organisation des géométries et des attributs sous une forme exploitable.', 'Définition du cours.') +
        note('Les deux terrains sont des <strong>données dérivées</strong> : on les a construits à partir de la Géobase, de la voirie, des bâtiments et du rôle. Les limites officielles se trouvent au cadastre.'))
    s += rangee(h3('Harmoniser', 's3-1-harmoniser') +
        tableau(['Jeu', 'Reçu en', 'Ce qu’on a fait'], [
            ['Voirie, Géobase', 'Latitude, longitude (degrés)', 'Converti en NAD83 / MTM 8'],
            ['Établissements (ministère)', 'Latitude, longitude (degrés)', 'Converti en NAD83 / MTM 8'],
            ['Adresses ponctuelles', 'X, Y en MTM 8', 'Gardé'],
            ['Bâtiments 2D', 'NAD83 (SCRS) / MTM 8', 'Gardé'],
            ['Occupation commerciale 2024', 'NAD83 (SCRS) / MTM 8, EPSG:2950', 'Gardé'],
            ['Rôle d’évaluation', 'Aucune coordonnée', 'Géocodé par les adresses']], titre='Six systèmes en entrée, un seul en sortie', sous='NAD83 / MTM 8') +
        p('Harmoniser, ce n’est pas seulement le système de référence. Les bâtiments étaient encodés en Latin-1 et non en UTF-8 : lus en UTF-8, leurs accents (« Mercator transverse modifiée ») provoquent une erreur de lecture. Les dates diffèrent aussi : bâtiments de 2016, établissements et locaux de 2024, voirie de janvier 2025. Et les noms : « Cégep de Rosemont » au ministère, « Collège de Rosemont » dans l’usage.'),
        defi('Harmonisation', 'Mise en compatibilité des données, notamment de leurs systèmes de référence, de leurs encodages et de leurs conventions.', 'Définition du cours.') +
        note('NAD83 et NAD83 (SCRS) sont deux réalisations du même référentiel. Nous les avons superposées sans correction : l’écart, faible devant 150 m, s’ajoute à l’incertitude des marges serrées (section 4).'))
    s += rangee(h3('Intégrer spatialement', 's3-1-integrer') +
        p('Une fois dans le même système, les sept couches se superposent. Aucune n’a de champ commun avec les autres ; leurs références spatiales suffisent à les relier : le local C tombe à 3,6 m de la voie publique la plus proche, le terrain du Collège touche la 16e Avenue, l’école est dans son îlot.') +
        p('Des données <strong>non spatiales</strong> entrent aussi dans l’analyse, par la voie directe du grand schéma : le seuil de 150 m, la liste des ordres d’enseignement visés, la règle « depuis les limites du terrain ».'),
        defi('Intégration spatiale', 'Exploitation conjointe de données selon leurs localisations et leurs relations spatiales.', 'Définition du cours.'))

    # 2 BDG
    s += rangee(inter(2, 'La base de données géographiques', 's3-2') +
        p('Le résultat de l’intégration est la base de données géographiques du projet. Cochez et décochez les couches : chacune vient d’une source différente, dans un système et une géométrie qui lui sont propres.'),
        defi('Base de données géographiques', 'Base de données constituée de données géographiques, souvent organisée en couches ; composante importante d’un SIG.', 'D’après l’OQLF ; voir le glossaire.'))
    s += pleine(fig('3.2', 'La base de données géographiques du projet', '<div id="fig-couches"></div>',
        'Sept couches réelles superposées dans NAD83 / MTM 8. Triangles : établissements d’enseignement du ministère ; petits points : adresses ; cercles : locaux commerciaux 2024 (plus gros quand vacants). Sources : Ville de Montréal ; ministère de l’Éducation.'))

    # 3 Analyse spatiale
    s += rangee(inter(3, 'L’analyse spatiale', 's3-3') +
        p('L’analyse exploite les propriétés et les relations spatiales des données pour répondre à la question. Chaque relation de l’analyse correspond à un mot de la loi.') +
        tableau(['Propriété ou relation', 'Mot de la loi', 'Exploitation dans notre SIG'], [
            ['Inclusion', '« sur le territoire de la Ville de Montréal »', 'Les trois adresses sont à Montréal : le seuil est de 150 m, et non de 250 m'],
            ['Distance', '« moins de 150 m »', 'Distance à vol d’oiseau entre chaque adresse et chaque terrain'],
            ['Intersection', '« à partir des limites du terrain »', 'Les voies publiques qui touchent la limite de chaque terrain : les points de départ des trajets'],
            ['Connectivité', '« le trajet le plus court par une voie publique »', 'Le chemin le plus court dans la surface connexe des voies publiques'],
            ['Position', '« un point de vente »', 'Chaque adresse rattachée à la voie publique la plus proche']], titre='Chaque mot de la loi, une relation spatiale', sous='ce que le SIG exploite'),
        defi('Analyse spatiale', 'Exploitation des propriétés et des relations spatiales des données pour répondre à une question.', 'Définition du cours.') +
        defi('Relation spatiale', 'Relation entre des éléments fondée sur leur configuration dans l’espace : distance, inclusion, intersection, connectivité.', 'Définition du cours.'))
    s += pleine(fig('3.3', 'À vol d’oiseau ou par les voies publiques ?', carte_cote('carte-analyse', TABLE_DIST + '<p class="dz-aside-note">Basculez la carte : à vol d’oiseau, les trois adresses seraient refusées ; par les voies publiques, A passe.</p>'),
        'À vol d’oiseau (tirets) : les trois adresses sont dans les deux bandes de 150 m. Par les voies publiques : en couleur, les voies à moins de 150 m d’un terrain par le trajet le plus court ; en traits pleins, les six trajets. Il faut contourner les îlots : les distances s’allongent.'))
    s += rangee(p('Comment calcule-t-on « le trajet le plus court par une voie publique » ? On a converti la surface des voies publiques (chaussées, trottoirs, intersections, ruelles) en une grille de cellules de 0,5 m, sur 1 100 m × 1 000 m : 4,4 millions de cellules. On part des cellules du terrain, puis on propage la distance de cellule en cellule, seulement dans les voies publiques. Chaque cellule reçoit la longueur du trajet le plus court jusqu’au terrain : c’est une donnée <strong>matricielle</strong> dérivée.'),
        note('Chaque adresse est rattachée à la cellule de voie publique la plus proche : le local C est à 3,6 m de la voie publique la plus proche. La méthode de propagation employée est la marche rapide (<em>fast marching</em>).'))
    s += pleine(fig('3.4', 'La grille des distances', '<div id="fig-grille"></div>',
        'À gauche, la distance au terrain du Collège dans chaque cellule de voie publique : plus la couleur est foncée, plus le terrain est proche (paliers de 50 m, jusqu’à 300 m). À droite, l’agrandissement du carré noir, près du local C, avec la valeur de chaque cellule.', 'Données dérivées'))
    s += rangee(p('Le SIG exploite donc non seulement la localisation des éléments, mais aussi leur organisation et leurs connexions dans l’espace.'),
        retenir('Le SIG relie des données qui n’ont rien en commun, sauf leur position, et il mesure selon la règle : par un réseau, depuis une limite. C’est ce que permet la référence spatiale.'))
    s += rangee('<div class="dz-trans"><p class="pl-encadre__etiquette">Transition</p><p>En exploitant les propriétés spatiales de nos données initiales, nous avons obtenu de nouvelles données : des zones, des trajets, des distances, des grilles. Il reste à comprendre ce qu’elles répondent à notre question de départ, et ce qu’elles valent.</p></div>')
    s += '</div>' + suite(('#/section/2', 'Section 2 · Référence spatiale', 'Des données aux données à référence spatiale', '--reference'), ('#/section/4', 'Section 4 · Information', 'De l’exploitation à l’information', '--info'))
    return f'<article class="pl-chapitre" data-route="/section/3" style="--ton:var(--sig);--ton-pale:var(--sig-pale)">{s}</article>'
