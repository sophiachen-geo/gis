/* Mini-SIG « SIG déconstruit », appliqué à l'exemple de Rosemont.
   Le format de la direction « SIG déconstruit » : un écorché de logiciel dont chaque organe est
   numéroté et reste au même endroit — 1 liste des couches, 2 table d'attributs, 3 canevas,
   4 chaîne de traitement, 5 barre d'état. Ici, une vue par étape du grand schéma, en cycle :
   représenter → localiser et modéliser → intégrer et exploiter → produire et interpréter → ↻.
   Les natures de l'information : D descriptif, T temporel, G géométrie, S système de référence,
   I information dérivée. Toutes les valeurs viennent de map.json et du README (aucun chiffre inventé).
   Coordonnées de page : x = X − 297 930 ; y = 5 046 900 − Y (NAD83 / MTM 8, en mètres). */
function MiniSIG(el, M, opts) {
  opts = opts || {};
  const uid = 'ms' + (MiniSIG.n = (MiniSIG.n || 0) + 1);
  const esc = (s) => String(s);
  const nb = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  const P = (a) => a.map((p) => p[0] + ',' + p[1]).join(' ');
  const ring = (r) => 'M' + r.map((p) => p.join(',')).join('L') + 'Z';
  const X0 = 297930, Y0 = 5046900;
  const NAT = { D: 'descriptif', T: 'temporel', G: 'géométrie', S: 'système de référence', I: 'information dérivée' };
  const nat = (n) => (n ? `<span class="ms-n" data-n="${n}" title="${NAT[n]}">${n}</span>` : '');
  const TER = { ESR: 'École secondaire Rosemont', CdR: 'Collège de Rosemont' };
  const ROUTE = { A: { ESR: 205, CdR: 163 }, B: { ESR: 158, CdR: 32 }, C: { ESR: 78, CdR: 23 } }; // README
  const VOL = { A: { ESR: 116, CdR: 145 }, B: { ESR: 143, CdR: 32 }, C: { ESR: 73, CdR: 22 } }; // README
  const ADR = { A: '6556-6558, 15e Avenue', B: '3539-3543, rue Beaubien Est', C: '3585, rue Beaubien Est' };
  const SRC = { A: 'Adresses ponctuelles', B: 'Adresses ponctuelles', C: 'Occupation commerciale 2024' };
  const VERD = { A: ['oui', 'respecte le critère'], B: ['non', 'trop près du Collège'], C: ['non', 'trop près des deux'] };
  const ETAB = [[259.4, 258.0, 'ESR'], [456.4, 545.9, 'CdR']]; // positions du ministère de l'Éducation
  const LECTURE = ['Ce qu’on fait', 'Le rôle de la référence spatiale', 'Ce que son exploitation permet', 'Ce qui distingue ces données'];

  // ── couches du canevas (coordonnées de page)
  const L = {
    row: () => `<path class="c-row" fill-rule="evenodd" d="${M.row.map((p) => p.map(ring).join('')).join('')}"/>`,
    axes: () => `<g class="c-axes">${M.lines.map(([c, p]) => `<polyline points="${P(p)}"/>`).join('')}</g>`,
    bld: () => `<g class="c-bld">${M.bld.map((b) => `<polygon points="${P(b)}"/>`).join('')}</g>`,
    lots: () => `<g class="c-lots">${['ESR', 'CdR'].map((s) => `<polygon data-k="${s}" class="l-${s}" fill="url(#${uid}-h-${s})" points="${P(M.lot[s])}"/>`).join('')}</g>`,
    reach: () => `<g class="c-reach">${['ESR', 'CdR'].map((s) => `<path class="r-${s}" fill-rule="evenodd" d="${M.reach[s].map(ring).join('')}"/>`).join('')}</g>`,
    straight: () => `<g class="c-straight">${'ABC'.split('').map((k) => ['ESR', 'CdR'].map((s) => `<line data-k="${k}_${s}" class="s-${s}" x1="${M.cand[k].p[0]}" y1="${M.cand[k].p[1]}" x2="${M.cand[k].near[s][0]}" y2="${M.cand[k].near[s][1]}"/>`).join('')).join('')}</g>`,
    routes: () => `<g class="c-routes">${Object.entries(M.path).map(([k, p]) => `<polyline data-k="${k}" class="p-${k.split('_')[1]}" points="${P(p)}"/>`).join('')}</g>`,
    com: () => `<g class="c-com">${M.com.filter((c) => c.a !== '3585 rue Beaubien E').map((c) => `<circle class="${c.ok ? 'ok' : 'no'}" cx="${c.p[0]}" cy="${c.p[1]}" r="4"><title>${c.a}${c.v ? ' (vacant)' : ''}</title></circle>`).join('')}</g>`,
    meq: () => `<g class="c-meq">${ETAB.map(([x, y, s]) => `<path data-k="${s}" d="M${x} ${y - 8}L${x + 7} ${y + 5}L${x - 7} ${y + 5}Z"/>`).join('')}</g>`,
    labels: (o) => `<g class="c-lab">${M.labels.map(([n, x, y, a]) => { let r = a; while (r > 90) r -= 180; while (r <= -90) r += 180; return `<text x="${x}" y="${y}" transform="rotate(${r} ${x} ${y})" text-anchor="middle" dy="3" style="font-size:${o.fs * 10}px">${n}</text>`; }).join('')}</g>`,
    cand: (o) => `<g class="c-cand">${'ABC'.split('').map((k) => { const [x, y] = M.cand[k].p; const v = o.verdict ? VERD[k][0] : ''; return `<g data-k="${k}" data-v="${v}" transform="translate(${x} ${y}) scale(${o.fs})"><circle r="10"/><text y="4.6" text-anchor="middle">${k}</text></g>`; }).join('')}</g>`,
  };
  // graticule MTM 8 : un trait tous les 100 m, étiquettes sur deux bords
  function graticule(vb, fs) {
    const [x, y, w, h] = vb;
    let g = '<g class="c-grat">';
    for (let X = Math.ceil((x + X0) / 100) * 100; X - X0 <= x + w; X += 100) { const px = X - X0; g += `<line x1="${px}" y1="${y}" x2="${px}" y2="${y + h}"/><text x="${px + 3 * fs}" y="${y + 11 * fs}" style="font-size:${fs * 10}px">${nb(X)}</text>`; }
    for (let Y = Math.floor((Y0 - y) / 100) * 100; Y0 - Y <= y + h; Y -= 100) { const py = Y0 - Y; g += `<line x1="${x}" y1="${py}" x2="${x + w}" y2="${py}"/><text x="${x + 3 * fs}" y="${py - 3 * fs}" style="font-size:${fs * 10}px">${nb(Y)}</text>`; }
    return g + '</g>';
  }
  // repères numérotés et lignes de rappel (étape 1)
  function rappel(n, from, to, fs) {
    const [x1, y1] = from, [x2, y2] = to;
    return `<g class="c-rappel"><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/><circle cx="${x2}" cy="${y2}" r="${2.4 * fs}" class="c-rappel__pt"/><g transform="translate(${x1} ${y1}) scale(${fs})"><circle r="10"/><text y="4.4" text-anchor="middle">${n}</text></g></g>`;
  }

  // ── les quatre vues
  const E = [
    {
      n: 1, nom: 'Représenter', sous: 'De la réalité aux données', ton: 'var(--encre)',
      lecture: [
        'On choisit dans la réalité ce que la loi mesure : les terrains, les adresses, les voies publiques. On réunit huit sources publiques, puis on encode chaque information en données : des champs, des codes, des unités.',
        'Elle n’est pas encore exploitée. Les jeux contiennent déjà des adresses ou des coordonnées, mais rien ne les relie : le Collège est « 6823 » au rôle d’évaluation et « Collégial » au ministère.',
        'Rien encore : sans position commune, on ne peut pas dire quelle adresse est près de quel terrain. Un tableur liste les données ; il ne les met pas en relation dans l’espace.',
        'Une donnée à référence spatiale porte une localisation : une adresse, des coordonnées. Le seuil de 150 m n’en a pas : c’est une valeur, sans position.',
      ],
      expr: ['mandat', '« 150 m par une voie publique, depuis les limites du terrain »'], exprNote: 'Loi encadrant le cannabis, art. 33',
      couches: {
        t: 'sources retenues', s: 'l’abstraction garde ce que la loi mesure',
        l: [
          ['Loi encadrant le cannabis, art. 33', 'texte · le critère et le seuil', null],
          ['Établissements d’enseignement', 'ministère de l’Éducation · points', 'meq'],
          ['Rôle d’évaluation foncière', 'Ville · table, sans coordonnées', null],
          ['Géobase, réseau routier', 'Ville · lignes', 'axes'],
          ['Voirie : chaussées, trottoirs', 'Ville · polygones', 'row'],
          ['Bâtiments 2D', 'Ville · polygones', 'bld'],
          ['Adresses ponctuelles', 'Ville · points (A et B)', 'cand'],
          ['Occupation commerciale 2024', 'Ville · points (C)', null],
        ],
        ecartes: ['les arbres', 'la hauteur des bâtiments', 'le nombre d’élèves'],
      },
      table: {
        t: 'formalisation', s: 'une information, plusieurs encodages',
        cols: [['information', ''], ['donnée encodée', 'D'], ['jeu', '']],
        rows: [
          ['seuil', ['« À Montréal, 150 m »', '<code>seuil = 150</code> · <code>unité = m</code>', 'tiré de la loi']],
          ['CdR', ['« Le Collège offre l’enseignement collégial »', '<code>CODE_UTILISATION = 6823</code><br><code>ORDRE_ENS = Collégial</code>', 'rôle d’évaluation<br>ministère']],
          ['ESR', ['« L’école offre l’enseignement secondaire »', '<code>CODE_UTILISATION = 6813</code><br><code>ORDRE_ENS = Secondaire</code>', 'rôle d’évaluation<br>ministère']],
          ['C', ['« Le local du 3585 est vacant »', '<code>USAGE1 = VACANT</code>', 'occupation commerciale 2024']],
        ],
        sel: 'C',
        lecture: 'Le Collège est « 6823 » dans un jeu et « Collégial » dans l’autre : aucun code commun ne relie les jeux. Il faudra les relier par leur position.',
      },
      canevas: {
        t: 'canevas', s: 'chaque mot de la loi devient une couche', vb: [60, 110, 600, 600],
        couches: ['row', 'bld', 'axes', 'lots', 'meq', 'cand'],
        extra: (fs) => rappel(1, [118, 175], [190, 230], fs) + rappel(1, [600, 650], [560, 620], fs) + rappel(2, [455, 300], [393, 355], fs) + rappel(3, [130, 520], [176, 444], fs) + rappel(4, [215, 150], [255, 250], fs),
        legende: [
          ['1', '« limites du terrain »', 'terrains : des polygones'],
          ['2', '« par une voie publique »', 'chaussées, trottoirs, intersections'],
          ['3', '« point de vente »', 'adresses A, B et C'],
          ['4', '« établissement d’enseignement »', 'établissements du ministère'],
          ['—', '« 150 m »', 'une valeur, sans position'],
        ],
      },
      chaine: [['réalité', 'le secteur Beaubien / 16e Avenue'], ['abstraction et acquisition', '8 sources publiques ; rien mesuré sur le terrain'], ['information', '« à Montréal, 150 m »'], ['formalisation et encodage', '<code>seuil = 150</code> · <code>USAGE1 = VACANT</code>']],
      barre: [['sources', '8, toutes publiques'], ['identifiant commun', 'aucun']],
      msg: ['!', 'des données, mais aucune n’est encore située dans un même système'],
    },
    {
      n: 2, nom: 'Localiser et modéliser', sous: 'Des données aux données à référence spatiale', ton: 'var(--reference)',
      lecture: [
        'On rattache chaque donnée à une position dans un même système, NAD83 / MTM 8 : directement (X et Y reçus) ou indirectement (une adresse, géocodée). Puis on choisit sa forme : point, polygone ou grille.',
        'C’est l’étape qui fait d’une donnée une donnée à référence spatiale. Le local C n’est plus seulement « 3585, rue Beaubien Est » : il est à X 298 245, Y 5 046 452.',
        'Toutes les couches se placent dans le même espace : elles pourront se superposer. Et la forme compte : jusqu’au point du ministère, A serait à 194 m de l’école ; jusqu’aux limites du terrain, à 116 m.',
        'Des coordonnées n’ont de sens qu’avec leur système. Lus en NAD27, les mêmes nombres tombent à environ 220 m du local C ; dans le fuseau MTM 7, à 234 km.',
      ],
      expr: ['C', '« 3585, rue Beaubien Est » → X 298 245 · Y 5 046 452'], exprNote: 'NAD83 / MTM 8 · EPSG:32188',
      couches: {
        t: 'liste des couches', s: 'chaque donnée reçoit une position et une forme',
        l: [
          ['adresses candidates', 'points · 3 entités', 'cand', 'EPSG:32188'],
          ['terrains scolaires', 'polygones · 2 entités (estimés)', 'lots', 'EPSG:32188'],
          ['voies publiques', 'polygones · chaussées, trottoirs', 'row', 'EPSG:32188'],
          ['grille des voies', 'cellules de 0,5 m · matriciel', null, 'EPSG:32188'],
        ],
      },
      table: {
        t: 'table d’attributs', s: 'adresses candidates · 3 entités',
        cols: [['id', 'D'], ['adresse', 'D'], ['source', 'D'], ['X (m)', 'G'], ['Y (m)', 'G']],
        rows: 'ABC'.split('').map((k) => [k, [`<b>${k}</b>`, ADR[k], SRC[k], nb(Math.round(M.cand[k].mtm[0])), nb(Math.round(M.cand[k].mtm[1]))]]),
        sel: 'C', num: [3, 4],
        lecture: 'Pourquoi des polygones pour les écoles ? Mesurée jusqu’au point du ministère, A serait à 194 m de l’école ; jusqu’aux limites du terrain, à 116 m. La loi mesure depuis les limites.',
      },
      canevas: {
        t: 'canevas', s: 'NAD83 / MTM 8 · un trait tous les 100 m', vb: [60, 110, 600, 600], grat: true,
        couches: ['row', 'lots', 'cand'],
        aplomb: true,
      },
      identifier: (k) => [['entité', `${k} · ${ADR[k]}`], ['X', nb(Math.round(M.cand[k].mtm[0])) + ' m'], ['Y', nb(Math.round(M.cand[k].mtm[1])) + ' m'], ['latitude, longitude', `${String(M.cand[k].lat).replace('.', ',')} ; ${String(M.cand[k].lon).replace('.', ',').replace('-', '−')}`], ['représentation', 'un point']],
      chaine: [['donnée', '« 3585, rue Beaubien Est », 2024'], ['référencement spatial', 'adresse → position (géocodage), ou X et Y reçus'], ['donnée à référence spatiale', 'X 298 245 · Y 5 046 452'], ['modélisation spatiale', 'adresses → points · terrains → polygones · voies → grille de 0,5 m']],
      barre: [['SCR du projet', 'EPSG:32188 · NAD83 / MTM 8'], ['curseur', (k) => `X ${nb(Math.round(M.cand[k].mtm[0]))}  Y ${nb(Math.round(M.cand[k].mtm[1]))}`]],
      msg: ['✓', 'chaque donnée a une position : les couches peuvent se superposer'],
    },
    {
      n: 3, nom: 'Intégrer et exploiter', sous: 'Des données à référence spatiale à leur exploitation dans un SIG', ton: 'var(--sig)',
      lecture: [
        'On superpose sept jeux dans un seul système, on convertit ceux qui arrivaient en latitude et longitude, puis on calcule, pour chaque adresse, le trajet le plus court par les voies publiques jusqu’à chaque terrain.',
        'La position remplace l’identifiant commun qui manque : des jeux de producteurs différents se relient parce qu’ils occupent le même espace.',
        'Des relations spatiales impossibles dans un tableur : distance, intersection, connectivité. Ici, un trajet qui suit les chaussées, les trottoirs et les intersections, calculé sur une grille de 0,5 m.',
        'Leur géométrie se calcule. À vol d’oiseau, A est à 116 m de l’école ; par les voies publiques, à 205 m. Une donnée sans position ne permet aucun de ces calculs.',
      ],
      expr: ['trajet', 'le plus court, de chaque adresse à chaque terrain, par les voies publiques'], exprNote: 'connectivité',
      couches: {
        t: 'liste des couches', s: 'superposées dans un seul SCR',
        l: [
          ['adresses candidates', 'points · 3', 'cand', 'EPSG:32188'],
          ['trajets', 'lignes · 6 (calculés)', 'routes', 'EPSG:32188'],
          ['vol d’oiseau', 'lignes · 6 (calculées)', 'straight', 'EPSG:32188'],
          ['terrains scolaires', 'polygones · 2', 'lots', 'EPSG:32188'],
          ['bâtiments 2D', 'polygones', 'bld', 'EPSG:32188'],
          ['voies publiques', 'polygones', 'row', 'EPSG:32188'],
        ],
      },
      table: {
        t: 'table d’attributs', s: 'trajets · 6 entités',
        cols: [['adresse', 'D'], ['terrain', 'D'], ['vol d’oiseau (m)', 'G'], ['voies publiques (m)', 'G']],
        rows: 'ABC'.split('').flatMap((k) => ['ESR', 'CdR'].map((s) => [`${k}_${s}`, [`<b>${k}</b>`, s === 'ESR' ? 'École' : 'Collège', VOL[k][s], ROUTE[k][s]]])),
        sel: 'A_ESR', num: [2, 3],
        lecture: 'Les jeux n’ont aucun identifiant commun : le SIG les relie par leur position. Par les voies publiques, un trajet n’est jamais plus court qu’à vol d’oiseau.',
      },
      canevas: {
        t: 'canevas', s: 'zoom · trait plein : voies publiques ; pointillé : vol d’oiseau', vb: [150, 300, 260, 250],
        couches: ['row', 'bld', 'lots', 'straight', 'routes', 'cand'],
      },
      identifier: (k) => { const [a, s] = k.split('_'); return [['trajet', `${a} → ${TER[s]}`], ['par les voies publiques', ROUTE[a][s] + ' m'], ['à vol d’oiseau', VOL[a][s] + ' m'], ['méthode', 'marche rapide sur une grille de 0,5 m']]; },
      chaine: [['structurer', 'CSV → points · îlots → terrains'], ['harmoniser', 'latitude, longitude → MTM 8'], ['intégrer', '7 jeux superposés, sans identifiant commun'], ['analyse spatiale', 'trajet le plus court par les voies publiques']],
      barre: [['jeux superposés', '7, en EPSG:32188'], ['analyse', 'connectivité']],
      msg: ['✓', 'six trajets, six distances : des données dérivées'],
    },
    {
      n: 4, nom: 'Produire et interpréter', sous: 'De l’exploitation à l’information', ton: 'var(--info)',
      lecture: [
        'On compare chaque distance au seuil de 150 m, pour chaque adresse et chaque terrain, et on en tire la réponse au mandat.',
        'Les résultats sont eux-mêmes des données à référence spatiale : des trajets (des lignes), des zones (des polygones). On peut les cartographier, les vérifier et les réutiliser.',
        'Répondre : seule A respecte le critère. Réutiliser : les mêmes grilles évaluent d’un coup les 27 locaux commerciaux de la carte ; 17 sont à 150 m ou plus des deux terrains.',
        'C’est la mesure par les voies publiques, rendue possible par la position, qui change la réponse : à vol d’oiseau, aucune adresse ne passerait.',
      ],
      expr: ['respecte', 'trajet jusqu’à l’école ≥ 150 m  et  trajet jusqu’au collège ≥ 150 m'], exprNote: 'interprétation',
      couches: {
        t: 'liste des couches', s: 'données dérivées, puis réutilisées',
        l: [
          ['adresses évaluées', 'points · 3', 'cand', 'EPSG:32188'],
          ['locaux commerciaux', 'points · 27 (réutilisation)', 'com', 'EPSG:32188'],
          ['zones à moins de 150 m', 'polygones · par les voies publiques', 'reach', 'EPSG:32188'],
          ['terrains scolaires', 'polygones · 2', 'lots', 'EPSG:32188'],
          ['voies publiques', 'polygones', 'row', 'EPSG:32188'],
        ],
      },
      table: {
        t: 'table d’attributs', s: 'adresses évaluées · seuil de 150 m',
        cols: [['adresse', 'D'], ['école (m)', 'G'], ['collège (m)', 'G'], ['résultat', 'I']],
        rows: 'ABC'.split('').map((k) => [k, [`<b>${k}</b>`, ROUTE[k].ESR, ROUTE[k].CdR, `<span class="ms-verdict" data-v="${VERD[k][0]}">${VERD[k][1]}</span>`]]),
        sel: 'A', num: [1, 2],
        lecture: 'Interpréter, c’est comparer chaque distance au seuil : le résultat est une information dérivée, la réponse au mandat. Réutilisées, les mêmes grilles évaluent d’un coup les 27 locaux commerciaux de la carte : 17 respectent le critère.',
      },
      canevas: {
        t: 'canevas', s: 'en couleur : à moins de 150 m par les voies publiques', vb: [60, 110, 600, 600],
        couches: ['row', 'reach', 'lots', 'com', 'cand'], verdict: true,
      },
      identifier: (k) => [['adresse', `${k} · ${ADR[k]}`], ['jusqu’à l’école', ROUTE[k].ESR + ' m'], ['jusqu’au collège', ROUTE[k].CdR + ' m'], ['résultat', VERD[k][1]]],
      chaine: [['données dérivées', '6 trajets · 6 distances · 2 zones'], ['interprétation', 'comparer à 150 m'], ['information dérivée', 'seule A respecte le critère'], ['réutilisation ↻', '27 locaux évalués : 17 respectent le critère']],
      barre: [['seuil', '150 m, Montréal'], ['locaux évalués', '17 sur 27 à 150 m ou plus']],
      msg: ['✓', 'seule A respecte le critère · ↻ décision (hors du cours), puis le cycle recommence'],
    },
  ];

  let i = Math.min(3, Math.max(0, (opts.etape || 1) - 1)), sel = null;
  const compact = !!opts.compact;
  const lien = opts.lien === undefined ? (n) => ({ href: '#etape-' + n, texte: `Voir l’étape ${n} dans le grand schéma →` }) : opts.lien;
  const masques = {};

  function canevas(e) {
    // taille du texte et des repères en pixels d'écran, quelle que soit la largeur du canevas
    const larg = el.clientWidth || 900, dw = compact ? larg * 0.5 : innerWidth >= 1180 ? larg * 0.42 : larg - 34;
    const c = e.canevas, vb = c.vb, fs = vb[2] / Math.max(dw, 280) * (dw < 500 ? 1.15 : 1) * (compact ? Math.max(1, larg / 1150) : 1);
    const o = { fs, verdict: c.verdict };
    let s = `<svg class="ms-svg" viewBox="${vb.join(' ')}" role="img" aria-label="Canevas, étape ${e.n} : ${c.s}"><defs><pattern id="${uid}-h-ESR" class="ms-h ms-h--ESR" patternUnits="userSpaceOnUse" width="${5 * fs}" height="${5 * fs}" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="${5 * fs}"/></pattern><pattern id="${uid}-h-CdR" class="ms-h ms-h--CdR" patternUnits="userSpaceOnUse" width="${5 * fs}" height="${5 * fs}" patternTransform="rotate(-45)"><line x1="0" y1="0" x2="0" y2="${5 * fs}"/></pattern></defs>`;
    s += `<rect class="c-fond" x="${vb[0] - 50}" y="${vb[1] - 50}" width="${vb[2] + 100}" height="${vb[3] + 100}"/>`;
    if (c.grat) s += graticule(vb, fs);
    c.couches.forEach((k) => { s += `<g data-l="${k}"${masques[e.n + k] ? ' hidden' : ''}>${L[k](o)}</g>`; });
    s += `<g data-l="labels">${L.labels(o)}</g>`;
    if (c.extra) s += c.extra(fs);
    if (c.aplomb && sel && M.cand[sel]) {
      const [x, y] = M.cand[sel].p;
      s += `<g class="c-aplomb"><line x1="${x}" y1="${y}" x2="${x}" y2="${vb[1]}"/><line x1="${x}" y1="${y}" x2="${vb[0]}" y2="${y}"/><text x="${x + 4 * fs}" y="${vb[1] + 24 * fs}" style="font-size:${fs * 10.5}px">X ${nb(Math.round(M.cand[sel].mtm[0]))}</text><text x="${vb[0] + 4 * fs}" y="${y - 5 * fs}" style="font-size:${fs * 10.5}px">Y ${nb(Math.round(M.cand[sel].mtm[1]))}</text></g>`;
    }
    // échelle : 100 m
    const ex = vb[0] + 14 * fs, ey = vb[1] + vb[3] - 14 * fs, lg = c.vb[2] > 400 ? 100 : 50;
    s += `<g class="c-echelle"><path d="M${ex} ${ey}H${ex + lg}M${ex} ${ey - 4 * fs}V${ey}M${ex + lg} ${ey - 4 * fs}V${ey}"/><text x="${ex + lg + 5 * fs}" y="${ey + 3.5 * fs}" style="font-size:${fs * 10}px">${lg} m</text></g>`;
    return s + '</svg>';
  }

  function render() {
    const e = E[i];
    if (!sel || !e.table.rows.some((r) => r[0] === sel)) sel = e.table.sel;
    const t = e.table;
    const nav = E.map((x, j) => `<li><button type="button" data-i="${j}" aria-current="${j === i ? 'step' : 'false'}" style="--t:${x.ton}"><i>${x.n}</i><span><b>${x.nom}</b><small>${x.sous}</small></span></button></li>`).join('');
    const couches = e.couches.l.map((c) => {
      const lk = c[2], on = lk && !masques[e.n + lk];
      return `<li data-l="${lk || ''}"><button type="button" class="ms-case" ${lk ? `aria-pressed="${on}"` : 'disabled aria-pressed="true"'} aria-label="Afficher la couche ${c[0]}"><svg viewBox="0 0 14 14" aria-hidden="true"><rect x="1" y="1" width="12" height="12"/>${on || !lk ? '<path d="M3.5 3.5L10.5 10.5M10.5 3.5L3.5 10.5"/>' : ''}</svg></button><span class="ms-couche"><b>${c[0]}</b><small>${c[1]}</small></span>${c[3] ? `<span class="ms-epsg">${c[3]}</span>` : lk ? '' : '<span class="ms-epsg ms-epsg--non">hors canevas</span>'}</li>`;
    }).join('') + (e.couches.ecartes ? `<li class="ms-ecartes"><span class="ms-case" aria-hidden="true"><svg viewBox="0 0 14 14"><rect x="1" y="1" width="12" height="12"/></svg></span><span class="ms-couche"><b>écartés</b><small>${e.couches.ecartes.join(' · ')}</small></span></li>` : '');
    const table = `<div class="ms-table-cadre"><table class="ms-table"><thead><tr>${t.cols.map(([c, n], j) => `<th${(t.num || []).includes(j) ? ' class="ms-num"' : ''}>${nat(n)}${c}</th>`).join('')}</tr></thead><tbody>${t.rows.map(([k, cells]) => `<tr data-k="${k}" tabindex="0"${k === sel ? ' aria-selected="true"' : ''}>${cells.map((v, j) => `<td${(t.num || []).includes(j) ? ' class="ms-num"' : ''}>${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    const ident = e.identifier ? `<dl class="ms-ident"><dt class="ms-ident__t">identifier · entité choisie</dt>${e.identifier(sel).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>` : '';
    const leg = e.canevas.legende ? `<dl class="ms-ident ms-ident--leg"><dt class="ms-ident__t">légende · la loi, mot à mot</dt>${e.canevas.legende.map(([n, a, b]) => `<div><dt><i class="ms-rond">${n}</i>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>` : '';
    const barre = e.barre.map(([a, b]) => `<div><span>${a}</span><b>${typeof b === 'function' ? b(sel) : b}</b></div>`).join('');
    const lecture = `<section class="ms-lect" aria-label="Lecture de l’étape ${e.n}">${e.lecture.map((x, j) => `<div><h5>${LECTURE[j]}</h5><p>${x}</p></div>`).join('')}</section>`;
    el.style.setProperty('--t', e.ton);
    el.classList.toggle('ms--compact', compact);
    if (compact) {
      // présentation : le canevas à gauche, l'explication et la table à droite
      el.innerHTML = `
<header class="ms-tete"><p class="ms-nom">SIG déconstruit <span>Rosemont</span></p>
<nav class="ms-cycle" aria-label="Le cycle, une vue par étape"><ol>${nav}</ol><span class="ms-boucle" aria-hidden="true">↻</span></nav></header>
<div class="ms-titre"><h3><span>Étape ${e.n}</span> ${e.sous}</h3><p class="ms-expr"><span>${e.expr[0]} =</span> ${e.expr[1]}</p></div>
<div class="ms-corps"><section class="ms-p ms-p--canevas"><h4><i>3</i> ${e.canevas.t} <small>${e.canevas.s}</small></h4><div class="ms-canevas">${canevas(e)}</div></section>
<div class="ms-droite">${lecture}<section class="ms-p ms-p--table"><h4><i>2</i> ${t.t} <small>${t.s}</small></h4>${table}</section></div></div>
<footer class="ms-barre"><p class="ms-msg" data-m="${e.msg[0] === '!' ? 'alerte' : 'ok'}"><b>${e.msg[0]}</b> ${e.msg[1]}</p><div class="ms-pas"><button type="button" data-pas="-1" ${i === 0 ? 'disabled' : ''} aria-label="Étape précédente">‹</button><button type="button" data-pas="1" aria-label="${i === E.length - 1 ? 'Recommencer le cycle' : 'Étape suivante'}">${i === E.length - 1 ? '↻' : '›'}</button></div></footer>`;
      marquer();
      return;
    }
    el.innerHTML = `
<header class="ms-tete"><p class="ms-nom">SIG déconstruit <span>Rosemont</span></p>
<nav class="ms-cycle" aria-label="Le cycle, une vue par étape"><ol>${nav}</ol><span class="ms-boucle" title="Le cycle recommence : réutilisation et décision" aria-hidden="true">↻</span></nav>
<ul class="ms-natures" aria-label="Natures de l’information">${Object.entries(NAT).map(([k, v]) => `<li>${nat(k)}${v}</li>`).join('')}</ul></header>
<div class="ms-titre"><h3><span>Étape ${e.n}</span> ${e.sous}</h3><p class="ms-expr"><span>${e.expr[0]} =</span> ${e.expr[1]} <small>${e.exprNote}</small></p>${lien && lien(e.n) ? `<a class="ms-schema" href="${lien(e.n).href}" data-etape="${e.n}">${lien(e.n).texte}</a>` : ''}</div>
${lecture}
<div class="ms-corps">
<section class="ms-p ms-p--couches"><h4><i>1</i> ${e.couches.t} <small>${e.couches.s}</small></h4><ul class="ms-couches">${couches}</ul></section>
<section class="ms-p ms-p--table"><h4><i>2</i> ${t.t} <small>${t.s}</small></h4>${table}<p class="ms-lecture">${t.lecture}</p></section>
<section class="ms-p ms-p--canevas"><h4><i>3</i> ${e.canevas.t} <small>${e.canevas.s}</small></h4><div class="ms-canevas">${canevas(e)}</div>${ident}${leg}</section>
</div>
<ol class="ms-chaine" aria-label="Chaîne de traitement de l’étape ${e.n}"><li class="ms-chaine__tete"><b><i>4</i> chaîne de traitement</b><span>${e.nom.toLowerCase()}</span></li>${e.chaine.map(([a, b], j) => `<li><span class="ms-chaine__n">${e.n}.${j + 1}</span><b>${a}</b><span>${b}</span></li>`).join('')}</ol>
<footer class="ms-barre"><div class="ms-barre__tete"><b><i>5</i> barre d’état</b></div>${barre}<p class="ms-msg" data-m="${e.msg[0] === '!' ? 'alerte' : 'ok'}"><b>${e.msg[0]}</b> ${e.msg[1]}</p><div class="ms-pas"><button type="button" data-pas="-1" ${i === 0 ? 'disabled' : ''} aria-label="Étape précédente">‹</button><button type="button" data-pas="1" aria-label="${i === E.length - 1 ? 'Recommencer le cycle' : 'Étape suivante'}">${i === E.length - 1 ? '↻' : '›'}</button></div></footer>`;
    marquer();
  }
  // le fil : la ligne de table et l'entité du canevas représentent la même chose
  function marquer() {
    el.querySelectorAll('.ms-table tbody tr').forEach((tr) => tr.setAttribute('aria-selected', String(tr.dataset.k === sel)));
    const [a, t] = (sel || '').split('_');
    el.querySelectorAll('.ms-svg [data-k]').forEach((g) => g.classList.toggle('sel', !!(g.dataset.k === sel || (t && (g.dataset.k === a || g.dataset.k === t)))));
  }
  function choisir(k) {
    sel = k;
    const e = E[i];
    if (e.identifier || e.canevas.aplomb || e.barre.some((b) => typeof b[1] === 'function')) render(); else marquer();
  }
  el.addEventListener('click', (ev) => {
    const b = ev.target.closest('[data-i]');
    if (b) { i = +b.dataset.i; sel = null; render(); return; }
    const p = ev.target.closest('[data-pas]');
    if (p) { i = (i + +p.dataset.pas + E.length) % E.length; sel = null; render(); if (!compact) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
    const cs = ev.target.closest('.ms-case[aria-pressed]:not([disabled])');
    if (cs) { const lk = cs.closest('li').dataset.l; masques[E[i].n + lk] = !masques[E[i].n + lk]; const keep = sel; render(); sel = keep; return; }
    const tr = ev.target.closest('.ms-table tbody tr');
    if (tr) { choisir(tr.dataset.k); return; }
    const f = ev.target.closest('.ms-svg [data-k]');
    if (f) {
      const k = f.dataset.k, rows = E[i].table.rows.map((r) => r[0]);
      if (rows.includes(k)) choisir(k);
      else { const r = rows.find((x) => x.startsWith(k + '_')); if (r) choisir(r); }
      return;
    }
    const a = ev.target.closest('.ms-schema');
    if (a && opts.versSchema) { ev.preventDefault(); opts.versSchema(+a.dataset.etape); }
  });
  el.addEventListener('keydown', (ev) => {
    const tr = ev.target.closest('.ms-table tbody tr');
    if (tr && (ev.key === 'Enter' || ev.key === ' ')) { ev.preventDefault(); choisir(tr.dataset.k); }
  });
  el.classList.add('ms');
  render();
  // le canevas se redessine si sa largeur change (fenêtre, rotation, section cachée puis affichée)
  let largeur = el.clientWidth, minuterie = 0;
  if (window.ResizeObserver) new ResizeObserver(() => { clearTimeout(minuterie); minuterie = setTimeout(() => { const w = el.clientWidth; if (w && Math.abs(w - largeur) > 40) { largeur = w; const keep = sel; render(); sel = keep; } }, 150); }).observe(el);
  return { aller: (n) => { i = n - 1; sel = null; render(); } };
}
