from gen_parts import *

def fiche(titre, src, champs):
    rows = ''.join(f'<tr><th scope="row">{k}</th><td>{v}</td></tr>' for k, v in champs)
    return (f'<div class="dz-fiche"><p class="dz-fiche__t">{titre}</p><p class="dz-fiche__s">{src}</p>'
            f'<table class="dz-fiche__tab"><tbody>{rows}</tbody></table></div>')

def section1():
    s = ouverture('Section 1 · Donnée', 'De la réalité aux données',
        'Que retient-on du quartier pour répondre au mandat, et sous quelle forme le consigne-t-on ?', 'quebec-aerien', '50% 62%')
    s += '<div class="pl-article">'
    s += rangee(p('<strong>But de la section :</strong> comprendre ce que représente une donnée et comment elle est produite. On part de la réalité du quartier et on arrive à des lignes de tableaux, en suivant l’étape 1 du grand schéma.'))
    s += pleine(etape_schema(1, [
        (1, 'Réalité', 'Le secteur Beaubien / 16e Avenue, tel qu’il existe.', 's1-1'),
        (2, 'Abstraction et acquisition', 'On retient les terrains, les adresses, les voies publiques ; on acquiert huit jeux de données.', 's1-2'),
        (3, 'Information', '« À Montréal, 150 m. » « Le Collège offre l’enseignement collégial. »', 's1-3'),
        (4, 'Formalisation et encodage', 'seuil = 150 ; CODE_UTILISATION = 6823 ; USAGE1 = VACANT.', 's1-4')],
        'Fig. 1.1 — L’étape 1 appliquée à Rosemont'))
    s += pleine(minisig(1))

    # 1 Réalité
    s += rangee(inter(1, 'La réalité', 's1-1') +
        p('La réalité, c’est tout ce qui existe autour de l’intersection de la rue Beaubien Est et de la 16e Avenue, avant qu’on ne le décrive : le pavillon du Collège et sa cour, l’école secondaire, construite en 1951, les commerces de la rue Beaubien, les logements des avenues, les rues, les trottoirs, les ruelles, les arbres, les personnes qui passent. Elle est infiniment détaillée et elle change sans cesse.'),
        defi('Réalité', 'Ensemble des objets, phénomènes et relations qui existent indépendamment de leur représentation.', 'Définition du cours.'))
    s += pleine(photos([
        photo('frontenac', 'Un bâtiment, des gens, un parterre : la réalité ne se présente pas en couches.', '50% 40%'),
        photo('erable', 'Un érable existe dans le secteur. Il ne sert pas à notre question : on l’écartera.', '50% 45%'),
        photo('feuilles', 'Chaque feuille aussi existe. Aucune représentation ne retient tout.', '50% 50%')]))

    # 2 Abstraction et acquisition
    s += rangee(inter(2, 'Abstraction et acquisition', 's1-2') +
        p('L’<strong>abstraction</strong> choisit, dans cette réalité, ce qui sert la question. La loi nous dit quoi chercher : des établissements d’enseignement d’un certain type, les limites de leurs terrains, des voies publiques et des trajets. Tout le reste peut attendre.') +
        tableau(['On retient', 'Pourquoi', 'On écarte'], [
            ['Les établissements d’enseignement et leur ordre (secondaire, collégial, etc.)', 'La loi vise certains types d’enseignement', 'Le nombre d’élèves, les programmes'],
            ['Les <strong>limites des terrains</strong> des établissements', 'La distance se mesure depuis ces limites', 'La couleur des bâtiments, leur hauteur'],
            ['Les trois adresses candidates', 'C’est ce qu’on évalue', 'Les commerces voisins, sauf pour la suite'],
            ['Les voies publiques et leurs connexions : rues, trottoirs, intersections, ruelles', 'La distance se mesure par une voie publique', 'Les arbres, le mobilier urbain, les matériaux'],
            ['Le territoire municipal', 'Le seuil est de 150 m à Montréal', 'Les limites de quartier']], titre='Ce que l’abstraction retient', sous='chaque choix découle d’un mot de la loi'),
        defi('Abstraction', 'Sélection des éléments et des caractéristiques de la réalité qui sont pertinents pour un objectif donné.', 'Définition du cours.'))
    s += rangee(p('L’abstraction se vérifie avec des données. La loi vise six ordres d’enseignement : le secteur pourrait cacher une troisième école. Le fichier du ministère de l’Éducation qui localise les établissements du Québec (mis à jour le 2 juillet 2024) recense, à moins de 600 m des trois adresses :') +
        tableau(['Établissement (ministère)', 'Ordre d’enseignement', 'Adresse', 'Pris en compte ?'], [
            ['École secondaire Rosemont', 'Secondaire', '3737, rue Beaubien Est', '<b>Oui</b> : terrain de l’école'],
            ['Centre de technologie Rosemont', 'Formation professionnelle', '3737, rue Beaubien Est', 'Même terrain que l’école'],
            ['Cégep de Rosemont (le Collège)', 'Collégial', '6400, 16e Avenue', '<b>Oui</b> : terrain du Collège'],
            ['Cégep à distance', 'Collégial', '6300, 16e Avenue', 'Même terrain que le Collège'],
            ['Métiers du commerce (ÉMICA), annexe', 'Formation professionnelle', '6255, 13e Avenue', 'Vérifié : son terrain (estimé) est à 183 m ou plus des trois adresses, à vol d’oiseau'],
            ['École Sainte-Bernadette-Soubirous', 'Préscolaire, primaire', '6855, 16e Avenue', 'Vérifié : son îlot est à 202 m ou plus'],
            ['Collège Jean-Eudes', 'Secondaire (privé)', '3535, boulevard Rosemont', 'Vérifié : son îlot est à 331 m ou plus']], titre='Les établissements d’enseignement à moins de 600 m', sous='ministère de l’Éducation, mise à jour du 2 juillet 2024'),
        note('Une distance à vol d’oiseau ne peut pas être plus longue qu’un trajet. Si un terrain est à plus de 150 m à vol d’oiseau, il l’est aussi par les voies publiques : on peut l’écarter sans calculer de trajet.') +
        note('Le Collège de Rosemont figure au ministère sous le nom « Cégep de Rosemont ». Deux noms, une même entité : ce n’est pas le nom qui relie les jeux de données, c’est l’adresse et la position.'))
    s += rangee(p('L’<strong>acquisition</strong> obtient ces éléments. On ne mesure rien soi-même : on réunit des données produites par d’autres, par observation, mesure ou collecte. Huit sources, toutes publiques :') +
        tableau(['Source', 'Producteur', 'Ce qu’on y prend', 'Comment elle a été produite'], [
            ['<em>Loi encadrant le cannabis</em>, art. 33', 'Gouvernement du Québec (LégisQuébec)', 'Le critère et le seuil', 'Texte de loi'],
            ['Localisation des établissements d’enseignement', 'Ministère de l’Éducation', 'Les établissements et leur ordre', 'Répertoire administratif, mis à jour le 2 juillet 2024'],
            ['Rôle d’évaluation foncière', 'Ville de Montréal', 'Utilisation, superficie et matricule des terrains', 'Inscription administrative (512 288 unités)'],
            ['Géobase, réseau routier', 'Ville de Montréal', 'Axes de rues, noms, classes, plages d’adresses', '47 890 tronçons'],
            ['Voirie : chaussées, trottoirs, intersections', 'Ville de Montréal', 'La surface des voies publiques, ruelles comprises', 'Version du 4 janvier 2025'],
            ['Bâtiments 2D', 'Ville de Montréal', 'L’emprise des bâtiments', 'Photogrammétrie, photo aérienne 2016'],
            ['Adresses ponctuelles', 'Ville de Montréal', 'La position des adresses A et B', '345 220 adresses'],
            ['Occupation commerciale 2024', 'Ville de Montréal', 'Le local C et les autres locaux', 'Relevé des locaux, 28 462 fiches']], titre='Les huit sources du projet', sous='toutes publiques'),
        '')
    s += pleine(photos([
        photo('gnss', 'D’autres façons d’acquérir : un relevé GNSS sur le terrain…', '50% 30%'),
        photo('lidar', '… ou un nuage de points lidar. Ici, les données existaient déjà : on les a réunies.', '50% 50%')], 420))
    # 3 Information
    s += rangee(inter(3, 'L’information', 's1-3') +
        p('De ces sources, on tire des énoncés qui ont un sens dans le contexte du mandat : ce sont des informations. Elles sont lisibles par une personne, pas encore par un logiciel.') +
        '<ul class="pl-liste"><li>« Sur le territoire de la Ville de Montréal, la distance minimale est de 150 mètres. »</li><li>« Le Collège de Rosemont offre l’enseignement collégial. »</li><li>« L’École secondaire Rosemont offre l’enseignement secondaire. »</li><li>« La 16e Avenue est une rue locale. »</li><li>« Le local du 3585, rue Beaubien Est est vacant. »</li></ul>',
        defi('Information', 'Contenu porteur de sens dans un contexte donné.', 'Définition du cours ; voir aussi ISO/IEC 2382-1 au glossaire.'))
    # 4 Formalisation
    s += rangee(inter(4, 'Formalisation et encodage', 's1-4') +
        p('Pour qu’un logiciel traite une information, il faut des <strong>conventions</strong> (quels champs, quels codes, quelles unités), puis l’<strong>inscription</strong> de l’information selon ces conventions. Chaque producteur a les siennes : la même idée s’encode différemment d’un jeu à l’autre.') +
        tableau(['Information', 'Donnée, telle qu’encodée dans le jeu', 'Jeu'], [
            ['« À Montréal, 150 m »', '<code>seuil = 150</code>, <code>unité = m</code>', 'Encodage du cours, tiré de la loi'],
            ['« Le Collège offre l’enseignement collégial »', '<span class="dz-pile"><span><code>CODE_UTILISATION = 6823</code> « C.E.G.E.P. »</span><span><code>ORDRE_ENS = Collégial</code></span></span>', '<span class="dz-pile"><span>Rôle d’évaluation</span><span>Ministère de l’Éducation</span></span>'],
            ['« L’école offre l’enseignement secondaire »', '<span class="dz-pile"><span><code>CODE_UTILISATION = 6813</code> « École secondaire »</span><span><code>ORDRE_ENS = Secondaire</code></span></span>', '<span class="dz-pile"><span>Rôle d’évaluation</span><span>Ministère de l’Éducation</span></span>'],
            ['« La 16e Avenue est une rue locale »', '<code>CLASSE = 0</code>', 'Géobase'],
            ['« Le local du 3585 est vacant »', '<code>NOM_ETAB = VACANT</code>, <code>USAGE1 = VACANT</code>', 'Occupation commerciale 2024']], titre='Une information, plusieurs encodages', sous='la même idée, selon les conventions de chaque producteur'),
        defi('Donnée', 'Représentation conventionnelle de l’information qui permet son stockage, sa transmission ou son traitement.', 'Définition du cours ; voir aussi ISO/IEC 2382-1 au glossaire.') +
        note('Le cégep est « 6823 » dans un jeu et « Collégial » dans l’autre. Deux encodages, une même information : pour les réunir, il faudra les relier par autre chose qu’un code commun.'))
    s += pleine(fig('1.2', 'Une ligne de chaque jeu', '<div class="dz-bal dz-fiches" data-min="300">' +
        fiche('Le Collège au rôle d’évaluation', 'Ville de Montréal · unités d’évaluation foncière', [('CIVIQUE_DEBUT – FIN', '6300 – 6400'), ('NOM_RUE', '16e Avenue (MTL)'), ('CODE_UTILISATION', '6823'), ('LIBELLE_UTILISATION', 'C.E.G.E.P. (collège d’enseignement général et professionnel)'), ('MATRICULE83', '9846-33-7962-2-000-0000'), ('SUPERFICIE_TERRAIN', '45947')]) +
        fiche('L’école au ministère de l’Éducation', 'Localisation des établissements d’enseignement', [('NOM_OFFCL_ORGNS', 'École secondaire Rosemont'), ('ADRS_GEO_L1_GDUNO_IMM', '3737, rue Beaubien Est'), ('ORDRE_ENS', 'Secondaire'), ('COORD_X_LL84_IMM', '-73.584678'), ('COORD_Y_LL84_IMM', '45.559658'), ('DT_MAJ_GDUNO', '20240702')]) +
        fiche('Le local C', 'Ville de Montréal · occupation commerciale 2024', [('ADRESSE', '3585 rue Beaubien E'), ('ETAGE', 'RC'), ('NOM_ETAB', 'VACANT'), ('USAGE1', 'VACANT'), ('T_COMMERCE', 'Commerce rue'), ('DATE_CREATION', '2024-08-17')]) +
        fiche('Le tronçon de la 16e Avenue', 'Ville de Montréal · Géobase', [('ID_TRC', '1170214'), ('CLASSE', '0'), ('DEB_GCH – FIN_GCH', '6400 – 6402'), ('DEB_DRT – FIN_DRT', '6405 – 6407'), ('Longueur calculée', '319,4 m')]) +
        fiche('Le pavillon principal du Collège', 'Ville de Montréal · bâtiments 2D', [('methode', 'photogrammétrie'), ('source', 'photo aérienne 2016, Communauté métropolitaine de Montréal'), ('EQM_plani', '± 30 à ± 40 cm'), ('reference', 'NAD83 SCRS / CGVD28'), ('superficie', '16801')]) +
        fiche('Une chaussée de la 16e Avenue', 'Ville de Montréal · voirie, chaussées', [('CATEGORIECHAUSSEE_REF', 'Rue'), ('MATERIAUCHAUSSEE_REF', 'Asphalte'), ('PROPRIETAIRE_REF', 'Rosemont - La Petite-Patrie'), ('DATE_VERSION', '20250104')]) + '</div>',
        'Des enregistrements tels qu’on les lit dans les fichiers (géométries omises). Chaque producteur a ses champs, ses codes et ses unités : aucun champ commun ne relie ces six lignes. Le pavillon principal a 16 801 m² d’emprise ; le Collège compte d’autres bâtiments.'))
    s += rangee(retenir('Une <strong>donnée</strong> est une représentation conventionnelle d’une information. Pour Rosemont, ce sont huit jeux produits par d’autres, chacun avec ses conventions. Formaliser, c’est déjà choisir : un code, une unité, un champ.'),
        note('Plusieurs de ces lignes contiennent déjà des positions (des coordonnées, une latitude et une longitude, une adresse). La section 2 explique ce qui en fait des données à référence spatiale.'))
    s += rangee('<div class="dz-trans"><p class="pl-encadre__etiquette">Transition</p><p>Ces données décrivent les éléments de notre réalité : un cégep, une école, un local vacant, une rue locale. Mais connaître leurs caractéristiques ne suffit pas pour notre mandat. Il faut savoir <strong>où</strong> ils sont, et comment ils s’agencent dans l’espace.</p></div>')
    s += '</div>' + suite(('#/section/0', 'Introduction', 'Une succursale de la SQDC près de deux écoles', '--donnee'), ('#/section/2', 'Section 2 · Référence spatiale', 'Des données aux données à référence spatiale', '--reference'))
    return f'<article class="pl-chapitre" data-route="/section/1" style="--ton:var(--donnee);--ton-pale:var(--donnee-pale)">{s}</article>'
