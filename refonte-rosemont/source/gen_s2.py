from gen_parts import *

def mode(k, titre, texte, ex):
    return (f'<li class="dz-mode">{img(k, "50% 50%", "dz-mode__img")}<div class="dz-mode__t"><b>{titre}</b><span>{texte}</span>'
            f'<span class="dz-mode__ex">{ex}</span></div></li>')

def section2():
    s = ouverture('Section 2 · Référence spatiale', 'Des données aux données à référence spatiale',
        'Qu’est-ce qui permet de situer nos données, selon quel système, et sous quelle forme les représenter ?', 'gnss', '50% 30%')
    s += '<div class="pl-article">'
    s += rangee(p('<strong>But de la section :</strong> comprendre ce qui distingue ces données, comment elles sont constituées et comment elles représentent l’espace. C’est la section principale du cours : tout le reste en dépend.'))
    s += pleine(etape_schema(2, [
        (1, 'Donnée', 'Quatre axes d’une même donnée : le local C, le terrain du Collège, la 16e Avenue.', 's2-1'),
        (2, 'Référencement spatial', 'Adresses, coordonnées, repères ; un système de référence : NAD83 / MTM 8.', 's2-2'),
        (3, 'Donnée à référence spatiale', 'Le local C en X 298 245, Y 5 046 452 ; pas la superficie d’un terrain.', 's2-3'),
        (4, 'Modélisation spatiale', 'Les établissements représentés par leurs terrains : des polygones.', 's2-4'),
        (5, 'Données vectorielles et matricielles', 'Points, lignes, polygones ; une grille de 0,5 m pour les trajets.', 's2-5')],
        'Fig. 2.1 — L’étape 2 appliquée à Rosemont'))
    s += pleine(minisig(2))

    # 1 Donnée : 4 axes
    s += rangee(inter(1, 'Une donnée, quatre axes', 's2-1') +
        p('Une donnée peut être caractérisée selon quatre axes complémentaires. Ce ne sont pas des étapes successives : ce sont des propriétés d’une même donnée, présentes en même temps.'))
    s += pleine(tableau(['Donnée du projet', 'Contenu<br><small>que représente-t-elle ?</small>', 'Référencement<br><small>selon quels repères ?</small>', 'Représentation<br><small>sous quelle forme ?</small>', 'Documentation<br><small>que sait-on d’elle ?</small>'], [
            ['Le local C', 'Un local commercial vacant', 'Adresse, X et Y en NAD83 (SCRS) / MTM 8, année 2024', 'Un point', 'Ville de Montréal, occupation commerciale 2024, fiche du 17 août 2024'],
            ['Le terrain du Collège au rôle', 'Une unité d’évaluation : un cégep', 'Adresse, matricule, superficie en m²', 'Une ligne de tableau, sans géométrie', 'Ville de Montréal, rôle d’évaluation foncière'],
            ['Le pavillon principal du Collège', 'Un bâtiment', 'NAD83 (SCRS) / MTM 8 ; altitudes en CGVD28', 'Un polygone', 'Photogrammétrie, photo aérienne 2016, ± 30 à 40 cm'],
            ['Le tronçon 1170214', 'Un segment de la 16e Avenue, rue locale', 'Latitude et longitude ; adresses 6400 à 6407', 'Une ligne', 'Ville de Montréal, Géobase'],
            ['Le seuil', 'La distance minimale', 'Le mètre ; la loi ; le territoire de Montréal', 'Un nombre', '<em>Loi encadrant le cannabis</em>, art. 33']], cls='dz-axes', titre='Quatre axes, cinq données du projet', sous='une ligne par donnée, une colonne par axe'))
    s += rangee(note('L’axe <strong>Référencement</strong> regroupe tous les repères qui permettent d’interpréter la donnée : une unité, une date, un code, et parfois une position. Ce sont ces repères spatiaux qui nous intéressent maintenant.'),
        note('L’axe <strong>Documentation</strong> est souvent porté par les métadonnées : la méthode et l’exactitude du pavillon (± 30 à 40 cm) en sont un exemple réel.'))

    # 2 Référencement spatial
    s += rangee(inter(2, 'Le référencement spatial', 's2-2') +
        p('Une <strong>référence</strong> est un repère ou une convention qui permet de situer ou d’interpréter une donnée. Partons d’une seule valeur et ajoutons-lui, une à une, les références qui en font une donnée à référence spatiale. La figure le fait avec un vrai nombre de l’exemple : <strong>70</strong>, la distance entre l’intersection Beaubien / 16e Avenue et le local C.'),
        defi('Référencement spatial', 'Association d’une donnée à une localisation dans un espace de référence, lorsque cette localisation n’est pas déjà définie.', 'Définition du cours ; voir aussi « référence spatiale », ISO 19111, au glossaire.'))
    s += pleine(fig('2.2', 'Une valeur prend son sens', '<div id="fig-valeur"></div>',
        'Avancez état par état. Hors du plan, la valeur n’a pas de place. L’unité en fait une longueur, la direction une relation qui se dessine n’importe où (copies grises), le repère ne laisse qu’une position, l’ancrage la rattache à la Terre et donne des coordonnées, la date la situe dans le temps, le contenu en fait une entité. Sous la figure, l’enregistrement gagne un champ à chaque état : en bleu, les champs de la référence spatiale. Encre rouge, au dernier état : l’information.', 'Données réelles'))
    s += rangee(tableau(['Exemple', 'Ce qui s’ajoute', 'Type de donnée obtenu'], [
            ['<code>70</code>', 'Une valeur', 'Une valeur, pas encore exploitable'],
            ['<code>70 m</code>', 'Une unité de mesure', 'Une mesure'],
            ['<code>70 m vers le sud-ouest</code>', 'Une direction', 'Une relation spatiale (un déplacement)'],
            ['<code>70 m au sud-ouest de l’intersection Beaubien / 16e</code>', 'Un repère spatial', 'Une référence spatiale relative'],
            ['<code>… intersection en X 298 294, Y 5 046 503 (NAD83 / MTM 8)</code>', 'Un ancrage géographique', 'Une donnée géographique'],
            ['<code>À cette position, en 2024</code>', 'Une référence temporelle', 'Une donnée à référence spatiale et temporelle'],
            ['<code>Local commercial vacant, 3585, rue Beaubien Est</code>', 'Une identification et un contenu', 'Une entité géographique']], titre='De 70 au local C', sous='ce que chaque référence ajoute, et le type de donnée obtenu') +
        p('Ces composantes se combinent indépendamment. Le seuil de 150 m a une unité mais aucune position ; le local C a une position, une date et un contenu. Une donnée peut avoir une référence temporelle sans référence spatiale, ou les deux.'),
        note('Quel nord ? La direction est mesurée par rapport au nord du quadrillage MTM 8. Ici, il diffère du nord géographique de moins d’un dixième de degré : préciser la direction de référence fait partie de la référence spatiale.'))

    s += rangee(h3('Quatre façons de situer, toutes utilisées dans le projet', 's2-2-modes') +
        '<ul class="dz-bal dz-modes" data-min="250">' +
        mode('gps-main', 'Par coordonnées', 'Des nombres mesurés dans un système de référence.', 'Les adresses ponctuelles de A et B : X 298 109,61, Y 5 046 465,00 et X 298 200,14, Y 5 046 395,44 (MTM 8). Les établissements du ministère : une longitude et une latitude.') +
        mode('plaque-champlain', 'Par identifiant géographique', 'Un nom ou un code qui désigne un lieu : adresse, nom de rue, matricule, lot.', 'Le rôle d’évaluation situe le Collège par une adresse (6300 – 6400, 16e Avenue) et un matricule (9846-33-7962-2). Aucune coordonnée.') +
        mode('plaque', 'Par rapport à un repère', 'Une position décrite à partir d’un lieu connu.', 'Le local C est à 70 m au sud-ouest de l’intersection de la rue Beaubien Est et de la 16e Avenue.') +
        mode('route', 'Par référencement linéaire', 'Une position le long d’une voie identifiée.', 'Dans la Géobase, le tronçon 1170214 de la 16e Avenue porte les adresses 6400 à 6402 d’un côté, 6405 à 6407 de l’autre : une adresse se situe le long de la rue.') +
        '</ul>')
    s += rangee(p('Un identifiant géographique ne donne pas de position par lui-même. Pour placer le rôle d’évaluation sur la carte, on a apparié ses adresses aux adresses ponctuelles : c’est le <strong>géocodage</strong>. L’unité « 6300 – 6400, 16e Avenue » du rôle a ainsi été rattachée au point de l’adresse « 6300-400 16e », puis au terrain qui le contient.') +
        p('Le géocodage n’est pas neutre. La même adresse, 3585 rue Beaubien Est, a deux positions dans deux jeux de la Ville : le point de l’adresse ponctuelle et le point du local commercial sont à <strong>3,9 m</strong> l’un de l’autre. Les deux sont « justes » ; ils ne placent pas le point au même endroit du bâtiment.'),
        defi('Géocodage', 'Conversion d’un identifiant géographique, comme une adresse, en une position exprimée par des coordonnées.', 'Définition du cours ; voir ISO 19133 au glossaire.'))

    s += rangee(h3('Le système de référence : des coordonnées ne suffisent pas', 's2-2-scr') +
        p('Les nombres 298 245 et 5 046 452 désignent le local C. Mais seuls, ils ne désignent rien : il faut savoir dans quel système les lire. Lus dans un autre système, les mêmes nombres désignent un autre lieu ; et une même position s’écrit avec d’autres nombres dans un autre système.'),
        defi('Système de coordonnées de référence (SCR)', 'Système de coordonnées rattaché à la Terre par un référentiel géodésique ; il permet d’interpréter des coordonnées et de les comparer.', 'Définition du cours ; voir ISO 19111 au glossaire.'))
    s += pleine(fig('2.3', 'Mêmes nombres, autre système', '<div id="fig-scr"></div>',
        'Choisissez le système dans lequel lire les nombres enregistrés pour le local C. En gardant les nombres, la position désignée change : 220 m environ avec l’ancien référentiel NAD27, 234 km dans le fuseau MTM voisin, 312 km en UTM. En gardant la position, ce sont les nombres qui changent. Valeurs calculées avec la bibliothèque PROJ ; pour NAD27, calcul approché.', 'Données réelles · calculs'))
    s += rangee('<div class="dz-min"><p class="pl-encadre__etiquette">Les composantes minimales</p><p class="dz-min__t">Pour que des nombres désignent une position, il faut :</p><ol>'
        '<li><b>Des coordonnées</b>, dans un ordre connu : X puis Y (est, nord), ou latitude puis longitude.</li>'
        '<li><b>Une unité</b> : le mètre pour MTM, le degré pour la latitude et la longitude.</li>'
        '<li><b>Un système de coordonnées</b> : la projection et ses paramètres. Pour MTM fuseau 8 : Mercator transverse, méridien central 73,5° O, facteur d’échelle 0,9999, fausse abscisse 304 800 m.</li>'
        '<li><b>Un référentiel géodésique</b> qui rattache le tout à la Terre : NAD83, sur l’ellipsoïde GRS 80.</li>'
        '<li><b>Pour une altitude</b>, une référence verticale : CGVD28 dans les bâtiments 2D de la Ville.</li></ol>'
        '<p class="dz-min__epsg">Un code les réunit : <code>EPSG:32188</code> = NAD83 / MTM fuseau 8.</p></div>',
        tableau(['Système', 'Local C'], [
            ['NAD83 / MTM 8 · EPSG:32188', 'X 298 245 · Y 5 046 452 m'],
            ['NAD83 / UTM 18 N · EPSG:26918', 'E 610 517 · N 5 045 910 m'],
            ['NAD83 / Québec Lambert · EPSG:32198', 'X −396 979 · Y 187 708 m'],
            ['NAD83 · EPSG:4269', '45,55795° N · 73,58396° O'],
            ['Pseudo-Mercator · EPSG:3857 (cartes Web)', 'X −8 191 329 · Y 5 709 791 m']], cls='dz-compact', titre='Une position, cinq écritures', sous='le local C') +
        note('Une seule position physique, cinq écritures. Les paramètres de la projection se lisent dans le fichier <code>.prj</code> des bâtiments 2D de la Ville.'))
    s += rangee(p('Dans le projet, les jeux n’arrivaient pas tous dans le même système : la voirie, la Géobase et le ministère en latitude et longitude ; les adresses en MTM 8 ; les bâtiments et les locaux commerciaux en NAD83 (SCRS) / MTM 8, une réalisation plus récente de NAD83. La section 3 montre comment on les a harmonisés.'),
        defi('Référentiel géodésique', 'Référentiel qui décrit la relation entre un système de coordonnées et la Terre : forme de l’ellipsoïde, position, orientation.', 'D’après ISO 19111 ; voir le glossaire.'))

    # 3 DRS
    s += rangee(inter(3, 'La donnée à référence spatiale', 's2-3') +
        p('Nous pouvons maintenant définir notre objet d’étude.') +
        defi('Donnée à référence spatiale (DRS)', 'Donnée dont la localisation est définie, directement ou indirectement, dans un espace de référence.', 'Définition du cours. <em>Directement</em> : par des coordonnées. <em>Indirectement</em> : par une adresse, un identifiant, un repère.') +
        defi('Donnée géographique', 'Donnée à référence spatiale dont la localisation est rattachée à la Terre.', 'D’après ISO 19109 et l’OQLF ; synonyme : donnée géospatiale.'),
        note('Le plan d’un bâtiment en coordonnées locales est une donnée à référence spatiale qui n’est pas (encore) géographique : son espace de référence n’est pas rattaché à la Terre.'))
    s += rangee(h3('Propriété spatiale ou référence spatiale ?', 's2-3-prop') +
        tableau(['Donnée du projet', 'Propriété spatiale', 'Localisation'], [
            ['Superficie du terrain du Collège au rôle : 45 947 m²', 'Oui', 'Non'],
            ['Superficie du terrain de l’école au rôle : 46 389 m²', 'Oui', 'Non'],
            ['Longueur du tronçon 1170214 de la 16e Avenue : 319,4 m', 'Oui', 'Non'],
            ['Seuil de la loi : 150 m', '<span class="dz-pill oui">Oui</span> <small>une distance</small>', 'Non'],
            ['Local situé au 3585, rue Beaubien Est', 'Non', '<span class="dz-pill oui">Oui</span> <small>indirecte : une adresse</small>'],
            ['Local en X 298 245, Y 5 046 452 (NAD83 / MTM 8)', 'Non', '<span class="dz-pill oui">Oui</span> <small>directe : des coordonnées</small>'],
            ['Polygone du terrain du Collège (43 122 m², estimé)', '<span class="dz-pill oui">Oui</span> <small>sa superficie</small>', '<span class="dz-pill oui">Oui</span> <small>ses sommets</small>']], titre='Grandeur ou position ?', sous='sept données du projet'),
        retenir('Une grandeur spatiale n’est pas une référence spatiale. Connaître la superficie d’un terrain ne dit pas où il se trouve ; connaître son polygone, si.'))

    # 4 Modélisation
    s += rangee(inter(4, 'La modélisation spatiale', 's2-4') +
        p('Situer ne suffit pas : il faut aussi choisir sous quelle forme représenter chaque réalité. C’est la modélisation spatiale. Une même réalité peut être représentée de plusieurs façons, et le choix dépend de la question.'),
        defi('Modélisation spatiale', 'Représentation abstraite des objets, phénomènes et relations dans l’espace, par une géométrie et des attributs.', 'Définition du cours.') +
        defi('Géométrie et attribut', 'La géométrie représente la position, la forme ou l’étendue d’une entité ; l’attribut en décrit une caractéristique.', 'Définition du cours ; voir ISO 19101-1 au glossaire.'))
    s += pleine(fig('2.4', 'Une même réalité, trois représentations', '<div id="fig-rep"></div>',
        'Les deux établissements représentés par le point du ministère de l’Éducation, par l’emprise de leurs bâtiments (bâtiments 2D, 2016) ou par leur terrain. Les lignes relient chaque adresse au point le plus proche de chaque représentation ; vertes au-delà de 150 m, rouges en deçà. Distances à vol d’oiseau, pour isoler l’effet de la représentation.'))
    s += rangee(p('Avec des points, les trois adresses paraissent à 150 m ou plus des deux établissements : on conclurait qu’elles sont toutes conformes. Avec les bâtiments, aucune ne l’est, mais B paraît à 157 m de l’école alors que la limite du terrain est à 143 m. Avec les terrains, aucune ne l’est à vol d’oiseau. La loi tranche : elle mesure depuis les <strong>limites du terrain</strong>. Le terrain est donc la représentation pertinente, même s’il a fallu le construire (section 3).') +
        p('Même chose pour les voies publiques. Une ligne au centre de la rue (la Géobase) suffit pour un itinéraire en voiture. Pour un trajet qui part de la limite d’un terrain et longe les trottoirs, on a utilisé les <strong>polygones</strong> des chaussées, des trottoirs et des intersections, ruelles comprises.'),
        retenir('La représentation choisie peut changer la réponse. Ici, un point aurait donné trois adresses conformes ; le terrain, aucune à vol d’oiseau.'))

    # 5 Vectoriel / matriciel
    s += rangee(inter(5, 'Données vectorielles et matricielles', 's2-5') +
        p('Deux grandes familles de modèles. Le modèle <strong>vectoriel</strong> représente des entités par des points, des lignes et des polygones, auxquels on associe des attributs. Le modèle <strong>matriciel</strong> découpe l’espace en une grille de cellules qui contiennent chacune une valeur.') +
        tableau(['Réalité représentée', 'Modèle', 'Géométrie', 'Attributs utilisés'], [
            ['Locaux commerciaux, adresses, établissements', 'Vectoriel', 'Points', 'Adresse, usage, vacant, ordre d’enseignement'],
            ['Axes de rues, trajets calculés', 'Vectoriel', 'Lignes', 'Nom, classe, plage d’adresses ; longueur'],
            ['Terrains, bâtiments, chaussées, trottoirs', 'Vectoriel', 'Polygones', 'Matricule, superficie, catégorie (rue, ruelle)'],
            ['Voies publiques pour le calcul des trajets', 'Matriciel', 'Grille de 0,5 m', 'Voie publique : oui ou non'],
            ['Distance à chaque terrain', 'Matriciel', 'Grille de 0,5 m', 'Distance en mètres, dans chaque cellule']], titre='Les modèles du projet', sous='vectoriel pour les données reçues, matriciel pour le calcul'),
        note('Le projet utilise les deux. Les données reçues sont vectorielles ; pour calculer le trajet le plus court dans la surface des voies publiques, on les a converties en une grille de cellules de 0,5 m (section 3).'))
    s += pleine(photos([
        photo('borne', 'Une borne d’incendie : un objet ponctuel, qu’on représente par un point.', '60% 70%'),
        photo('ville-s2', 'Une image satellite : une grille de pixels d’environ 7 m, chacun avec une couleur.', '50% 50%'),
        photo('region-s2', 'La même source à 30 m : plus la cellule est grande, moins on voit de détails.', '50% 50%'),
        photo('region-relief', 'Le relief : un champ continu, qui a une valeur en tout point.', '50% 50%')], 220))
    s += rangee(retenir('Une <strong>donnée à référence spatiale</strong> se définit par sa localisation dans un espace de référence. Elle se situe par des coordonnées ou des identifiants, s’interprète dans un système de référence, et se représente par un modèle choisi selon la question.'),
        note('Dans les figures du cours, le bleu marque la référence spatiale : coordonnées, champs de position, chaine spatiale du grand schéma.'))
    s += rangee('<div class="dz-trans"><p class="pl-encadre__etiquette">Transition</p><p>Nous disposons maintenant de données qui représentent les éléments de notre réalité et qui permettent de les situer : des points, des lignes, des polygones, dans des systèmes connus. Leur particularité : elles peuvent être mises en relation grâce à leurs localisations. Comment un SIG exploite-t-il cette propriété ?</p></div>')
    s += '</div>' + suite(('#/section/1', 'Section 1 · Donnée', 'De la réalité aux données', '--donnee'), ('#/section/3', 'Section 3 · SIG', 'Des données à référence spatiale à leur exploitation dans un SIG', '--sig'))
    return f'<article class="pl-chapitre" data-route="/section/2" style="--ton:var(--reference);--ton-pale:var(--reference-pale)">{s}</article>'

