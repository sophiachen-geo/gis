from gen_parts import *

def ch(ton, titre, items):
    li = ''.join(f'<li>{x}</li>' for x in items)
    return f'<section class="pl-resume__chapitre" style="--ton:var({ton});--ton-pale:var({ton}-pale)"><h2 class="pl-intertitre">{titre}</h2><ul class="pl-liste">{li}</ul></section>'

def resume():
    s = ('<article class="pl-resume" data-route="/resume"><header class="pl-chapitre__tete"><p class="pl-surtitre">Résumé d’apprentissage · Technologie de la géomatique · niveau collégial</p>'
         '<h1>Cours 1 : Les données à référence spatiale dans un contexte de SIG</h1>'
         '<p class="pl-resume__imprimer"><button type="button" class="pl-bouton" data-imprimer>Imprimer ou enregistrer en PDF</button></p></header>'
         '<section class="pl-resume__objectifs"><h2 class="pl-intertitre">À la fin de ce cours, vous serez en mesure de :</h2><ol class="pl-liste">'
         '<li><strong>Distinguer</strong> une donnée à référence spatiale d’une donnée qui n’en a pas, et une propriété spatiale d’une référence spatiale.</li>'
         '<li><strong>Décrire</strong> comment une donnée à référence spatiale est constituée : ses quatre axes, ses modes de référencement, son système de référence et ses modèles de représentation.</li>'
         '<li><strong>Expliquer</strong> ce que cette particularité permet dans un SIG : relier des données, mesurer selon une règle, produire de nouvelles données et de l’information.</li></ol></section>'
         '<div class="pl-resume__chapitres">')
    s += ch('--donnee', 'Introduction : le mandat', [
        'La SQDC évalue trois adresses près du <strong>Collège de Rosemont</strong> (6400, 16e Avenue) et de l’<strong>École secondaire Rosemont</strong> (3737, rue Beaubien Est).',
        'La loi (RLRQ, c. C-5.3, art. 33) interdit un point de vente si le trajet le plus court <strong>par une voie publique</strong>, depuis les <strong>limites du terrain</strong>, fait moins de <strong>150 m</strong> à Montréal.',
        'Chaque mot de la loi est une exigence sur les données : un réseau, des voies publiques, des terrains, un territoire.'])
    s += ch('--donnee', '1. De la réalité aux données', [
        '<strong>Abstraction</strong> : retenir les établissements visés, les limites des terrains, les adresses, les voies publiques ; écarter le reste. Vérifié avec le fichier du ministère de l’Éducation : aucun autre établissement visé à moins de 150 m.',
        '<strong>Acquisition</strong> : huit sources publiques (loi, ministère, rôle, Géobase, voirie, bâtiments, adresses, locaux commerciaux).',
        '<strong>Information</strong> → <strong>donnée</strong> : « le Collège offre l’enseignement collégial » devient <code>CODE_UTILISATION = 6823</code> au rôle et <code>ORDRE_ENS = Collégial</code> au ministère.'])
    s += ch('--reference', '2. Des données aux données à référence spatiale', [
        '<strong>Quatre axes</strong> d’une même donnée : contenu, référencement, représentation, documentation.',
        'Une valeur (70) devient une donnée à référence spatiale en gagnant une unité, une direction, un repère, un ancrage géographique, une date et un contenu : le local C.',
        '<strong>Modes</strong> : coordonnées (adresses ponctuelles), identifiants (adresse, matricule), repère (intersection), référencement linéaire (plages d’adresses de la Géobase).',
        '<strong>Système de référence</strong> : les mêmes nombres lus en NAD27 désignent un point à ≈ 220 m, dans le fuseau MTM 7 à 234 km. Composantes minimales : coordonnées, unité, projection, référentiel ; un code EPSG les réunit (32188).',
        '<strong>Propriété</strong> ≠ <strong>référence</strong> : 45 947 m² ne situe pas le terrain ; son polygone, si.',
        '<strong>Représentation</strong> : avec des points, trois adresses paraissent conformes ; avec les terrains, aucune à vol d’oiseau. La loi exige le terrain.'])
    s += ch('--sig', '3. Dans un SIG', [
        '<strong>Intégrer</strong> : structurer (CSV → points, axes → îlots → terrains), harmoniser (tout en NAD83 / MTM 8, encodage, dates, noms), superposer sept couches sans champ commun.',
        '<strong>Voie directe</strong> : le seuil de 150 m et la liste des ordres visés entrent sans position.',
        '<strong>Analyser</strong> : inclusion, distance, intersection, connectivité. Trajet le plus court calculé sur une grille de 0,5 m des voies publiques.'])
    s += ch('--info', '4. De l’exploitation à l’information', [
        '<strong>Données dérivées</strong> : zones, grilles, trajets, distances, elles-mêmes spatiales.',
        '<strong>Information dérivée</strong> : seule <strong>A</strong> respecte le critère (205 m et 163 m). B : 32 m du Collège. C : 78 m et 23 m.',
        '<strong>Réutilisation</strong> : les mêmes grilles classent 17 des 27 locaux du secteur au-delà de 150 m des deux terrains.',
        '<strong>Qualité</strong> : terrain du Collège estimé, marges de 8 m et 13 m, deux réalisations de NAD83, une adresse à deux positions (3,9 m).'])
    s += ch('--info', 'Conclusion', [
        'Onze des treize données du projet sont des données à référence spatiale, dont quatre produites par l’analyse.',
        'La référence spatiale a permis de <strong>situer</strong>, de <strong>relier</strong>, de <strong>mesurer selon la règle</strong>, d’<strong>intégrer le non spatial</strong> et de <strong>produire</strong> de nouvelles données réutilisables.'])
    s += '</div>'
    s += pleine(fig('R.1', 'La réponse', '<div class="dz-resume-carte"><div id="carte-resume"></div>' +
        tableau(['Adresse', 'Vol d’oiseau (école / collège)', 'Voies publiques (école / collège)', 'Conclusion'], [
            ['A · 6556-6558, 15e Avenue', '116 m / 145 m', '205 m / 163 m', 'Respecte le critère'],
            ['B · 3539-3543, rue Beaubien Est', '143 m / 32 m', '158 m / 32 m', 'Trop près du Collège'],
            ['C · 3585, rue Beaubien Est', '73 m / 22 m', '78 m / 23 m', 'Trop près des deux']], titre='Les trois adresses') + '</div>',
        'Zones de voies publiques à moins de 150 m des terrains et trajets les plus courts. Ville de Montréal, données ouvertes ; NAD83 / MTM 8.'))
    s += ('<section class="pl-resume__conclusion"><h2 class="pl-intertitre">Le message à retenir</h2><p>Les données à référence spatiale se distinguent par leur capacité à situer des représentations de la réalité dans l’espace. Leur exploitation dans un SIG permet de mettre ces représentations en relation et de tirer parti de leurs propriétés spatiales pour produire de nouvelles données et de l’information.</p></section>'
          '<p class="pl-resume__avertissement">Exemple réel, à des fins d’apprentissage : les limites des terrains sont estimées et ne remplacent pas le cadastre ni une vérification officielle.</p></article>')
    return s

def glossaire():
    return ('<article class="pl-ressource" data-route="/glossaire"><header class="pl-ouverture pl-ouverture--simple"><div class="pl-chapitre__tete"><p class="pl-surtitre">Ressource</p><h1>Glossaire</h1>'
            '<p class="pl-chapitre__question">Les notions du cours. Pour chacune : une explication simple, la section où elle est présentée et, quand elle existe, la définition officielle (normes ISO, OQLF) à consulter à sa source.</p></div></header>'
            '<div class="dz-glo-f"><input type="search" id="glo-q" placeholder="Chercher une notion" aria-label="Chercher une notion"><span id="glo-btns"></span></div>'
            '<dl class="pl-glossaire" id="glo"></dl></article>')

def references():
    return ('<article class="pl-ressource" data-route="/references"><header class="pl-ouverture pl-ouverture--simple"><div class="pl-chapitre__tete"><p class="pl-surtitre">Ressource</p><h1>Références</h1>'
            '<p class="pl-chapitre__question">Sources du cours, données de l’exemple de Rosemont, méthode des calculs et crédits des images.</p></div></header>'
            '<div id="refs"></div>'
            '<section class="pl-references"><h2 class="pl-intertitre">Méthode de l’exemple</h2><ol class="pl-liste">'
            '<li><strong>Terrains.</strong> École secondaire Rosemont : l’îlot complet (faces de la Géobase), moins les chaussées et les trottoirs. Collège de Rosemont : la part de son îlot la plus proche de ses bâtiments, après avoir situé les cinq autres unités du rôle par leurs adresses.</li>'
            '<li><strong>Voies publiques.</strong> Union des chaussées (rues et ruelles), des intersections et des trottoirs de la Ville de Montréal.</li>'
            '<li><strong>Distance par les voies publiques.</strong> Grille de 0,5 m sur 1 100 m × 1 000 m ; propagation de la distance depuis les cellules du terrain, dans les seules cellules de voie publique (marche rapide). Chaque adresse est rattachée à la cellule de voie publique la plus proche.</li>'
            '<li><strong>Distance à vol d’oiseau.</strong> Distance en ligne droite entre l’adresse et la limite du terrain.</li>'
            '<li><strong>Systèmes de référence.</strong> Calculs en NAD83 / MTM fuseau 8 (EPSG:32188) avec la bibliothèque PROJ. Les données en NAD83 (SCRS) / MTM 8 ont été superposées sans correction. Le cas NAD27 de la figure 2.3 est approché, la grille officielle de Ressources naturelles Canada n’étant pas disponible.</li>'
            '<li><strong>Autres établissements.</strong> Tous les établissements du fichier du ministère de l’Éducation à moins de 600 m ont été vérifiés : aucun autre établissement visé n’a son terrain (estimé) ou son îlot à moins de 150 m des adresses, à vol d’oiseau.</li></ol></section>'
            '<section class="pl-references"><h2 class="pl-intertitre">Crédits des images</h2><ol class="pl-liste" id="credits"></ol><p class="pl-p">Polices du mini-SIG : IBM Plex Sans et IBM Plex Mono, IBM, SIL Open Font License 1.1.</p></section></article>')
