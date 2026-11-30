# Fragments HTML réutilisables, dans la structure de la version précédente (classes pl-*).
PHOTOS = {
 'quebec-aerien': ('quebec-aerien-BD8i_aBF.jpg', 'Québec vue du ciel, septembre', 'Hayden Soloviev', 'CC BY 4.0', 'https://commons.wikimedia.org/wiki/File:Quebec_City_in_September_2026.jpg'),
 'erable': ('erable-DW29w3UC.jpg', 'Érable à sucre, campus de l’Université Laval, Québec', 'Cephas', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Acer_saccharum_UL_01.jpg'),
 'feuilles': ('feuilles-pgGwYZmy.jpg', 'Feuilles d’érable à sucre à l’automne', 'Mario Hains', 'CC BY-SA 3.0', 'https://commons.wikimedia.org/wiki/File:Acer_saccharum_-_panoramio.jpg'),
 'gnss': ('gnss-CUUqMEdc.jpg', 'Arpenteur et récepteur GNSS (positionnement RTK)', 'SweetCanadianMullet', 'CC BY 4.0', 'https://commons.wikimedia.org/wiki/File:Surveyor_Using_GNSS_Receiver_with_RTK_Solution.jpg'),
 'gps-main': ('gps-main-CHk2EeCv.jpg', 'Récepteur GPS de poche', 'Kskhh', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Garmin_eTrex10.jpg'),
 'plaque': ('plaque-DZt6O0Op.jpg', 'Coin des rues Saint-Joseph Est et de la Couronne, Québec', 'Aquastephie', 'CC BY-SA 3.0', 'https://commons.wikimedia.org/wiki/File:Coin_St-Joseph_et_de_la_Couronne.jpg'),
 'plaque-champlain': ('plaque-champlain-CYQ5QpVM.jpg', 'Plaque de la rue du Petit-Champlain, Québec', 'Pymouss', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Qu%C3%A9bec_-_Rue_du_Petit-Champlain_20241030-01.jpg'),
 'borne': ('borne-CYyKMiHV.jpg', 'Borne d’incendie, Ottawa', 'RealGrouchy', 'Domaine public', 'https://commons.wikimedia.org/wiki/File:Fire_hydrant_and_truck_Ottawa.JPG'),
 'route': ('route-BmQmqv6q.jpg', 'Boulevard Champlain, pont de Québec et pont Pierre-Laporte', 'Musidoz', 'CC BY-SA 3.0', 'https://commons.wikimedia.org/wiki/File:Le_pont_de_Qu%C3%A9bec_et_le_pont_Pierre-Laporte_vus_du_boulevard_Champlain.jpg'),
 'frontenac': ('frontenac-Dq72NKGc.jpg', 'Le Château Frontenac, Québec', 'Allen McGregor', 'CC BY 2.0', 'https://commons.wikimedia.org/wiki/File:Chateau_Frontenac_in_Quebec_City_(3875826553).jpg'),
 'lidar': ('lidar-_P7HSmcZ.jpg', 'Nuage de points lidar d’une intersection', 'Daniel L. Lu', 'CC BY 4.0', 'https://commons.wikimedia.org/wiki/File:Ouster_OS1-64_lidar_point_cloud_of_intersection_of_Folsom_and_Dore_St,_San_Francisco.png'),
 'snow': ('snow-BRtQtoAW.jpg', 'Carte du choléra de John Snow, Londres, 1854', 'd’après John Snow', 'Domaine public', 'https://commons.wikimedia.org/wiki/File:Snow-cholera-map.jpg'),
 'gps-faux': ('gps-faux-BM4NvcTu.jpg', 'Panneau « Your GPS is wrong »', 'BBQboffin', 'CC BY-SA 4.0', 'https://commons.wikimedia.org/wiki/File:Your_GPS_Is_Wrong.jpg'),
 'ville-s2': ('ville-s2-D4Ggpz4s.jpg', 'Québec, image Sentinel-2 (mosaïque sans nuages 2016), pixels d’environ 7 m', 'EOX IT Services, données Copernicus Sentinel modifiées', 'CC BY 4.0', 'https://s2maps.eu'),
 'region-s2': ('region-s2-DIalamVy.jpg', 'Région de Québec, image Sentinel-2 (mosaïque sans nuages 2016), pixels de 30 m', 'EOX IT Services, données Copernicus Sentinel modifiées', 'CC BY 4.0', 'https://s2maps.eu'),
 'region-relief': ('region-relief-BNfLQ4Lf.jpg', 'Relief ombré de la région de Québec', 'Tuiles Terrarium (Mapzen) : RNCan, SRTM', 'Données ouvertes (attribution)', 'https://github.com/tilezen/joerd'),
}

def img(k, pos='', cls='', alt=None):
    f, t, a, l, u = PHOTOS[k]
    st = f' style="object-position:{pos}"' if pos else ''
    return (f'<figure class="pl-image {cls}"><img alt="{alt if alt is not None else t}" loading="lazy" src="./assets/{f}"{st}>'
            f'<figcaption class="pl-image__credit"><a href="{u}" target="_blank" rel="noreferrer" title="{t}, {a}, {l}">{a} · {l}</a></figcaption></figure>')

def photo(k, legende, pos='', ratio='4/3'):
    return (f'<figure class="dz-photo" style="--ratio:{ratio}">{img(k, pos)}<figcaption class="dz-photo__leg">{legende}</figcaption></figure>')

def photos(items, mini=260):
    return f'<div class="dz-bal" data-min="{mini}">' + ''.join(items) + '</div>'

def rangee(texte, marge='', cls=''):
    tete = ''
    if texte.startswith('<h2 class="pl-intertitre"'):
        k = texte.index('</h2>') + 5
        tete, texte = f'<div class="pl-rangee pl-rangee--pleine dz-tete">{texte[:k]}</div>', texte[k:]
    import re as _re
    parts = _re.split(r'(<!--T-->.*?<!--/T-->)', texte, flags=_re.S)
    out = tete
    first = True
    for part in parts:
        if part.startswith('<!--T-->'):
            out += f'<div class="pl-rangee pl-rangee--pleine">{part}</div>'
            continue
        if not part.strip() and not (first and marge):
            continue
        mg = marge if first else ''
        first = False
        m = f'<div class="pl-rangee__marge">{mg}</div>' if mg else ''
        seule = '' if mg else ' pl-rangee--seule'
        out += f'<div class="pl-rangee{seule}{(" " + cls) if cls else ""}"><div class="pl-rangee__texte">{part}</div>{m}</div>'
    if first and marge:
        out += f'<div class="pl-rangee"><div class="pl-rangee__texte"></div><div class="pl-rangee__marge">{marge}</div></div>'
    return out

def pleine(x):
    return f'<div class="pl-rangee pl-rangee--pleine">{x}</div>'

def fig(num, titre, corps, legende, nature='Données réelles', id_=''):
    i = f' id="{id_}"' if id_ else ''
    return (f'<figure class="pl-figure"{i}><div class="pl-figure__corps">{corps}</div><figcaption>'
            f'<span class="pl-fig">Fig. {num} — {titre}</span><span class="pl-fig pl-fig--nature">{nature}</span>'
            f'<span class="pl-figure__legende">{legende}</span></figcaption></figure>')

def defi(terme, texte, source='', etiquette='Définition'):
    s = f'<p class="pl-definition__source">{source}</p>' if source else ''
    return (f'<div class="pl-definition"><p class="pl-encadre__etiquette">{etiquette}</p><p class="pl-definition__terme"><dfn>{terme}</dfn></p>'
            f'<p class="pl-definition__texte">{texte}</p>{s}</div>')

def note(x):
    return f'<aside class="pl-note">{x}</aside>'

def retenir(x, etiquette='À retenir'):
    return f'<div class="pl-retenir"><p class="pl-encadre__etiquette">{etiquette}</p><p>{x}</p></div>'

def exemple(x, etiquette='Dans l’exemple de Rosemont'):
    return f'<div class="dz-ex"><p class="pl-encadre__etiquette">{etiquette}</p>{x}</div>'

def plusloin(titre, corps):
    return (f'<details class="pl-plusloin"><summary><span class="pl-plusloin__signe" aria-hidden="true"></span>'
            f'<span class="pl-encadre__etiquette">Pour aller plus loin</span> <span class="pl-plusloin__titre">{titre}</span></summary>'
            f'<div class="pl-plusloin__corps">{corps}</div></details>')

def inter(num, titre, id_):
    n = f'<span class="dz-n">{num}</span>' if num else ''
    return f'<h2 class="pl-intertitre" id="{id_}">{n}{titre}</h2>'

def p(x):
    return f'<p class="pl-p">{x}</p>'

PILLS = {'Oui': '<span class="dz-pill oui">Oui</span>', 'Non': '<span class="dz-pill non">Non</span>'}
TCOUNT = {'n': 0}

def tableau(entetes, lignes, num=(), caption='', cls='', ids=None, titre='', sous='', groupes=None, cle=True):
    th = ''.join(f'<th scope="col"{" class=\"pl-num\"" if i in num else ""}>{h}</th>' for i, h in enumerate(entetes))
    grp = ''
    if groupes:
        grp = '<tr class="dz-grp">' + ''.join(f'<th scope="colgroup" colspan="{n}"{" class=\"vide\"" if not l else ""}>{l}</th>' for l, n in groupes) + '</tr>'
    rows = ''
    for r in lignes:
        if isinstance(r, str):
            rows += f'<tr class="dz-sep"><th scope="rowgroup" colspan="{len(entetes)}">{r}</th></tr>'
            continue
        cells = ''
        for i, c in enumerate(r):
            c = PILLS.get(c, c)
            a = ' class="pl-num"' if i in num else ''
            cells += f'<th scope="row"{a}>{c}</th>' if (i == 0 and cle) else f'<td{a}>{c}</td>'
        rows += '<tr>' + cells + '</tr>'
    tete = ''
    if titre:
        tete = f'<div class="dz-tt"><b>{titre}</b>{f"<span>{sous}</span>" if sous else ""}</div>'
    cap = f'<p class="dz-tcap">{caption}</p>' if caption else ''
    return f'<!--T--><div class="dz-t{(" " + cls) if cls else ""}" style="--cols:{len(entetes)}">{tete}<div class="pl-tableau-cadre"><table class="pl-tableau"><thead>{grp}<tr>{th}</tr></thead><tbody>{rows}</tbody></table></div>{cap}</div><!--/T-->'

def cartes(items, mini=230):
    return (f'<ul class="dz-bal" data-min="{mini}">' +
            ''.join(f'<li class="pl-carte"><b class="pl-carte__titre">{t}</b><span class="pl-carte__texte">{x}</span></li>' for t, x in items) +
            '</ul>')

def etape_schema(n, items, titre):
    """Tranche du grand schéma + application numérotée à Rosemont."""
    li = ''.join(f'<li><a href="#{a}" data-ancre="{a}"><i>{k}</i><span><b>{t}</b><small>{x}</small></span></a></li>' for k, t, x, a in items)
    return (f'<figure class="pl-figure dz-etape" data-etape="{n}"><div class="pl-figure__corps dz-etape__corps">'
            f'<div class="sch dz-etape__schema" data-slice="{n}"></div><ol class="dz-etape__liste">{li}</ol></div>'
            f'<figcaption><span class="pl-fig">{titre}</span><span class="pl-fig pl-fig--nature">Grand schéma · étape {n}</span>'
            f'<span class="pl-figure__legende">La partie du grand schéma que cette section explique, avec ce que chaque élément et chaque processus devient dans l’exemple. Cliquez sur un encadré ou un numéro pour aller à la partie du texte qui en parle.</span></figcaption></figure>')

def minisig(n):
    """Le mini-SIG « SIG déconstruit » ouvert à l'étape n (cycle.js), avec la lecture de l'étape."""
    return (f'<figure class="pl-figure dz-ms-fig"><div class="pl-figure__corps"><div class="dz-ms" data-minisig="{n}"></div></div>'
            f'<figcaption><span class="pl-fig">L’étape {n} dans un SIG, décortiquée</span><span class="pl-fig pl-fig--nature">Données réelles · interactif</span>'
            f'<span class="pl-figure__legende">Un SIG déconstruit, ouvert à l’étape {n} : 1 la liste des couches, 2 la table d’attributs, 3 le canevas, 4 la chaîne de traitement, 5 la barre d’état. '
            f'Cliquez une ligne de la table ou une entité du canevas : les deux représentent la même chose. Les onglets parcourent le cycle complet.</span></figcaption></figure>')

def ouverture(surtitre, titre, question, photo_k, pos='', etape_tag=''):
    return (f'<header class="pl-ouverture"><div class="pl-chapitre__tete"><p class="pl-surtitre">{surtitre}</p><h1>{titre}</h1>'
            f'<p class="pl-chapitre__question">{question}</p>{etape_tag}</div>'
            f'{img(photo_k, pos, "pl-ouverture__image")}</header>')

def suite(prev, nxt):
    out = '<nav class="pl-suite" aria-label="Sections voisines">'
    if prev:
        out += f'<a href="{prev[0]}" rel="prev" style="--ton:var({prev[3]});--ton-pale:var({prev[3]}-pale)"><span class="pl-surtitre">‹ {prev[1]}</span><b>{prev[2]}</b></a>'
    else:
        out += '<span></span>'
    if nxt:
        out += f'<a href="{nxt[0]}" rel="next" class="pl-suite__suivant" style="--ton:var({nxt[3]});--ton-pale:var({nxt[3]}-pale)"><span class="pl-surtitre">{nxt[1]} ›</span><b>{nxt[2]}</b></a>'
    return out + '</nav>'


def carte_cote(id_, aside):
    return f'<div class="dz-mapside"><div class="dz-mapside__carte"><div id="{id_}"></div></div><div class="dz-mapside__aside">{aside}</div></div>'

def h3(t, id_):
    return f'<h3 class="dz-h3" id="{id_}">{t}</h3>'
