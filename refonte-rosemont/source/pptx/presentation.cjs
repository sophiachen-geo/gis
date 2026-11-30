/* Présentation PowerPoint du cours 1 (7 min), construite sur le texte de l'enseignante.
   Les diapositives donnent les repères (mots-clés, schémas) ; le texte à dire est dans les notes.
   Code de couleur du cours : noir = donnée, bleu = référence spatiale, violet = SIG, rouge = information.
   Scénario et distances fictifs (deux commerces, une école secondaire), comme dans le texte.
   Lancer : NODE_PATH=<dossier où pptxgenjs, react, react-dom, react-icons et sharp sont installés>
            node presentation.cjs   → ../../presentation/cours1-donnees-reference-spatiale.pptx */
const path = require('path');
const fs = require('fs');
const pptxgen = require('pptxgenjs');
const React = require('react');
const { renderToStaticMarkup } = require('react-dom/server');
const sharp = require('sharp');
const TB = require('react-icons/tb');

const ASSETS = path.join(__dirname, '..', '..', 'cours', 'assets');
const SORTIE = path.join(__dirname, '..', '..', 'presentation', 'cours1-donnees-reference-spatiale.pptx');
const img = (f) => path.join(ASSETS, f);

const INK = '0C0C0C', GRIS = '5B5B5B', PALE = '9A968D', SURF = 'F6F4EF', SURF2 = 'ECE8DF', BLANC = 'FFFFFF';
const BLEU = '2251C9', BLEUP = 'EEF2FC', VIO = '6A3D9A', VIOP = 'F3EFFA', ROUGE = 'C9321D', ROUGEP = 'FCEFEC', VERT = '1D6B4F';
const RUE = 'E3DED3', BATI = 'D6D2C8';
const TON = { 0: INK, 1: INK, 2: BLEU, 3: VIO, 4: ROUGE };
const ETAPES = [['Représenter', 1], ['Localiser et modéliser', 2], ['Intégrer et exploiter', 3], ['Produire et interpréter', 4]];
const PIED = 'Cours 1 · Les données à référence spatiale dans un contexte de SIG';

const THEME = {
  name: 'Cours 1 DRS', headFontFace: 'Arial', bodyFontFace: 'Arial',
  colors: { dk1: INK, lt1: BLANC, dk2: GRIS, lt2: SURF, accent1: BLEU, accent2: VIO, accent3: ROUGE, accent4: INK, accent5: VERT, accent6: PALE, hlink: BLEU, folHlink: VIO },
};

// ── icônes (Tabler) rendues en PNG
const cacheIcones = {};
async function icone(nom, couleur) {
  const k = nom + couleur;
  if (!cacheIcones[k]) {
    const svg = renderToStaticMarkup(React.createElement(TB[nom], { color: '#' + couleur, size: 256 }));
    const png = await sharp(Buffer.from(svg)).png().toBuffer();
    cacheIcones[k] = 'image/png;base64,' + png.toString('base64');
  }
  return cacheIcones[k];
}

async function main() {
  const pres = new pptxgen();
  pres.layout = 'LAYOUT_WIDE'; // 13,33 × 7,5 po
  pres.title = 'Cours 1 : Les données à référence spatiale dans un contexte de SIG';
  pres.subject = 'Technologie de la géomatique, niveau collégial';
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };

  pres.defineSlideMaster({
    title: 'CONTENU', background: { color: BLANC },
    objects: [
      { text: { text: PIED, options: { x: 0.6, y: 7.0, w: 9, h: 0.3, fontSize: 10, color: PALE, margin: 0 } } },
      { placeholder: { options: { name: 'title', type: 'title', x: 0.6, y: 0.78, w: 8.6, h: 0.95, fontSize: 30, bold: true, color: INK, valign: 'top', align: 'left', margin: 0 }, text: '' } },
    ],
    slideNumber: { x: 12.2, y: 7.0, w: 0.55, h: 0.3, fontSize: 10, color: PALE, align: 'right' },
  });
  pres.defineSlideMaster({
    title: 'SOMBRE', background: { color: INK },
    objects: [{ placeholder: { options: { name: 'title', type: 'title', x: 0.8, y: 2.3, w: 8.4, h: 2.0, fontSize: 40, bold: true, color: BLANC, valign: 'top', align: 'left', margin: 0 }, text: '' } }],
  });
  pres.defineSlideMaster({
    title: 'FIN', background: { color: INK },
    objects: [{ placeholder: { options: { name: 'title', type: 'title', x: 0.8, y: 0.8, w: 7.2, h: 0.4, fontSize: 13, bold: true, color: 'CFCAC0', valign: 'top', align: 'left', margin: 0 }, text: '' } }],
  });

  // ── aides
  const T = (s, texte, o) => s.addText(texte, Object.assign({ isTextBox: true, fontSize: 15, color: INK, margin: 0, valign: 'top' }, o));
  const boite = (s, x, y, w, h, fill, o) => s.addShape(pres.shapes.ROUNDED_RECTANGLE, Object.assign({ x, y, w, h, fill: { color: fill }, line: { color: fill, width: 0 }, rectRadius: 0.1 }, o));
  const rond = (s, n, x, y, d, fill, couleur, taille) => s.addText(String(n), { isTextBox: true, shape: pres.shapes.OVAL, x, y, w: d, h: d, fill: { color: fill }, line: { color: fill, width: 0 }, color: couleur || BLANC, bold: true, fontSize: taille || 13, align: 'center', valign: 'middle', margin: 0 });
  function trait(s, x1, y1, x2, y2, o) {
    o = o || {};
    s.addShape(pres.shapes.LINE, { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.max(Math.abs(x2 - x1), 0.001), h: Math.max(Math.abs(y2 - y1), 0.001), flipH: x2 < x1, flipV: y2 < y1,
      line: { color: o.color || INK, width: o.width || 1.5, dashType: o.dash || 'solid', endArrowType: o.fleche ? 'triangle' : undefined } });
  }
  const surtitre = (s, texte, couleur) => T(s, texte.toUpperCase(), { x: 0.6, y: 0.42, w: 8.6, h: 0.3, fontSize: 12, bold: true, color: couleur, charSpacing: 1.5 });
  // fil conducteur : les quatre étapes, l'étape courante pleine
  function fil(s, cur) {
    const x0 = 9.45, y0 = 0.38, pas = 0.86;
    ETAPES.forEach(([nom, n], i) => {
      const actif = n === cur, c = TON[n];
      const x = x0 + i * pas;
      if (actif) rond(s, n, x + 0.27, y0, 0.32, c, BLANC, 12);
      else s.addText(String(n), { isTextBox: true, shape: pres.shapes.OVAL, x: x + 0.27, y: y0, w: 0.32, h: 0.32, fill: { color: BLANC }, line: { color: 'C9C5BC', width: 1.25 }, color: PALE, bold: true, fontSize: 12, align: 'center', valign: 'middle', margin: 0 });
      T(s, nom, { x, y: y0 + 0.38, w: pas, h: 0.42, fontSize: 9, align: 'center', color: actif ? c : PALE, bold: actif });
      if (i < 3) trait(s, x + 0.62, y0 + 0.16, x + pas + 0.24, y0 + 0.16, { color: 'D6D2C8', width: 1 });
    });
  }
  async function ic(s, nom, x, y, d, couleur) { s.addImage({ data: await icone(nom, couleur), x, y, w: d, h: d }); }
  const credit = (s, texte, x, y, w, sombre) => T(s, texte, { x, y, w, h: 0.25, fontSize: 9, color: sombre ? 'D6D2C8' : PALE, align: 'right' });
  const notes = (s, duree, texte) => s.addNotes(`[${duree}]\n\n${texte}`);

  // carte schématique du scénario (fictif) : boîte locale de 5,5 × 4,4 unités, mise à l'échelle k
  function carte(s, X, Y, k, o) {
    o = o || {};
    const R = (x, y, w, h, fill, opts) => s.addShape(pres.shapes.RECTANGLE, Object.assign({ x: X + x * k, y: Y + y * k, w: w * k, h: h * k, fill: { color: fill }, line: { color: fill, width: 0 } }, opts || {}));
    const P = (x, y) => [X + x * k, Y + y * k];
    boite(s, X, Y, 5.5 * k, 4.4 * k, 'FBFAF7', { rectRadius: 0.08 });
    // îlots bâtis (gris pâle) puis voies publiques
    [[0.3, 0.25, 0.6, 0.45], [1.1, 0.2, 0.7, 0.5], [2.75, 0.3, 0.9, 0.4], [3.85, 0.2, 0.5, 0.5], [5.05, 0.3, 0.35, 0.45], [3.35, 1.55, 0.8, 0.5], [3.2, 2.35, 0.95, 0.55], [5.05, 1.6, 0.35, 0.9], [0.35, 3.75, 0.8, 0.45], [2.75, 3.8, 1.1, 0.4], [5.05, 3.8, 0.35, 0.4]].forEach(([x, y, w, h]) => R(x, y, w, h, BATI));
    R(2.1, 0, 0.35, 4.4, RUE); R(4.55, 0, 0.35, 4.4, RUE); R(0, 0.95, 5.5, 0.35, RUE); R(0, 3.2, 5.5, 0.35, RUE);
    if (o.etiquettes !== false) {
      T(s, 'voie publique', { x: X + 0.05 * k, y: Y + 0.99 * k, w: 1.6 * k, h: 0.27 * k, fontSize: 9, italic: true, color: '7A766D' });
    }
    // terrain scolaire : un polygone (référence spatiale)
    s.addShape(pres.shapes.RECTANGLE, { x: X + 0.25 * k, y: Y + 1.5 * k, w: 1.6 * k, h: 1.5 * k, fill: { color: BLEUP }, line: { color: BLEU, width: 2 } });
    T(s, 'Terrain de l’école secondaire', { x: X + 0.32 * k, y: Y + 2.25 * k, w: 1.46 * k, h: 0.65 * k, fontSize: 10, bold: true, color: BLEU, align: 'center' });
    // trajets
    if (o.oiseau) {
      trait(s, ...P(2.8, 1.75), ...P(1.85, 1.75), { color: GRIS, width: 1.5, dash: 'dash' });
      trait(s, ...P(2.8, 2.75), ...P(1.85, 2.75), { color: GRIS, width: 1.5, dash: 'dash' });
    }
    if (o.reseau) {
      const chemin = (pts, c) => { for (let i = 0; i < pts.length - 1; i++) trait(s, ...P(...pts[i]), ...P(...pts[i + 1]), { color: c, width: 3.25 }); };
      chemin([[2.8, 1.75], [2.8, 1.12], [2.27, 1.12], [2.27, 1.6], [1.85, 1.6]], o.couleurA || VIO);
      chemin([[2.8, 2.75], [4.72, 2.75], [4.72, 3.37], [2.27, 3.37], [1.55, 3.37], [1.55, 3.0]], o.couleurB || VIO);
    }
    // commerces A et B
    [['A', 2.8, 1.75], ['B', 2.8, 2.75]].forEach(([l, x, y]) => {
      const c = o.verdict ? (o.verdict[l] ? INK : ROUGE) : INK;
      rond(s, l, X + x * k - 0.19, Y + y * k - 0.19, 0.38, c, BLANC, 13);
    });
  }

  // ════════════ 1 · titre
  pres.addSection({ title: 'Introduction' });
  let s = pres.addSlide({ masterName: 'SOMBRE', sectionTitle: 'Introduction' });
  s.addImage({ path: img('quebec-aerien-BD8i_aBF.jpg'), x: 0, y: 0, w: 13.333, h: 7.5, sizing: { type: 'cover', w: 13.333, h: 7.5 }, transparency: 55 });
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 8.2, h: 7.5, fill: { color: INK, transparency: 25 }, line: { color: INK, width: 0 } });
  T(s, 'TECHNOLOGIE DE LA GÉOMATIQUE · NIVEAU COLLÉGIAL', { x: 0.8, y: 1.6, w: 7, h: 0.35, fontSize: 12, bold: true, color: 'D6D2C8', charSpacing: 1.5 });
  s.addText('Cours 1 : Les données à référence spatiale dans un contexte de SIG', { placeholder: 'title' });
  T(s, [{ text: 'Qu’est-ce qui rend une donnée spatialement référencée ?', options: { breakLine: true } }, { text: 'Qu’est-ce que cela permet dans un SIG ?' }], { x: 0.8, y: 4.75, w: 7, h: 0.9, fontSize: 18, color: BLANC, paraSpaceAfter: 6 });
  credit(s, 'Photo : Hayden Soloviev, CC BY 4.0', 8.6, 7.05, 4.4, true);
  notes(s, '≈ 5 s · total 0:05', 'Deux questions pour tout le cours : qu’est-ce qui confère à une donnée son caractère spatialement référencé ? Et qu’est-ce que cette particularité permet lorsqu’elle est exploitée dans un SIG ?');

  // ════════════ 2 · mise en situation
  s = pres.addSlide({ masterName: 'CONTENU', sectionTitle: 'Introduction' });
  surtitre(s, 'Introduction · mise en situation', INK); fil(s, 0);
  s.addText('Deux emplacements pour une SQDC', { placeholder: 'title' });
  carte(s, 0.6, 1.95, 1.0, { oiseau: false });
  T(s, 'Scénario fictif · schéma, pas à l’échelle', { x: 0.6, y: 6.4, w: 5.5, h: 0.3, fontSize: 10, color: PALE });
  boite(s, 6.6, 1.95, 6.15, 2.45, SURF);
  T(s, '150 m', { x: 6.95, y: 2.15, w: 2.4, h: 1.0, fontSize: 54, bold: true, color: INK });
  T(s, [{ text: 'le plus court trajet', options: { bold: true, breakLine: true } }, { text: 'empruntant une voie publique', options: { breakLine: true } }, { text: 'depuis les limites du terrain scolaire' }], { x: 9.35, y: 2.3, w: 3.25, h: 1.1, fontSize: 15 });
  T(s, 'Critère réglementaire à Montréal · Loi encadrant le cannabis, RLRQ, c. C-5.3, art. 33', { x: 6.95, y: 3.55, w: 5.6, h: 0.6, fontSize: 11, color: GRIS });
  boite(s, 6.6, 4.6, 6.15, 1.95, INK);
  T(s, 'LA QUESTION', { x: 6.95, y: 4.8, w: 5.5, h: 0.3, fontSize: 11, bold: true, color: 'CFCAC0', charSpacing: 1.5 });
  T(s, 'De quelles données avons-nous besoin pour répondre à ce mandat, et qu’est-ce qui caractérise ces données ?', { x: 6.95, y: 5.15, w: 5.5, h: 1.25, fontSize: 19, bold: true, color: BLANC });
  notes(s, '≈ 15 s · total 0:20', 'Situation professionnelle : évaluer deux emplacements potentiels pour une SQDC, à proximité d’une école secondaire, à Montréal.\nLe critère réglementaire : 150 mètres, selon le plus court trajet empruntant une voie publique, depuis les limites du terrain scolaire.\nLa question : de quelles données avons-nous besoin pour répondre à ce mandat, et qu’est-ce qui caractérise ces données ?');

  // ════════════ 3 · deux questions, précours, objectifs
  s = pres.addSlide({ masterName: 'CONTENU', sectionTitle: 'Introduction' });
  surtitre(s, 'Introduction · précours et objectifs', INK); fil(s, 0);
  s.addText('Deux questions pour tout le cours', { placeholder: 'title' });
  boite(s, 0.6, 1.95, 6.0, 1.75, BLEUP);
  rond(s, 'Q1', 0.85, 2.2, 0.62, BLEU, BLANC, 15);
  T(s, 'Qu’est-ce qui confère à une donnée son caractère spatialement référencé ?', { x: 1.65, y: 2.17, w: 4.75, h: 1.4, fontSize: 19, bold: true, color: BLEU });
  boite(s, 6.75, 1.95, 6.0, 1.75, VIOP);
  rond(s, 'Q2', 7.0, 2.2, 0.62, VIO, BLANC, 15);
  T(s, 'Qu’est-ce que cette particularité permet lorsqu’elle est exploitée dans un SIG ?', { x: 7.8, y: 2.17, w: 4.75, h: 1.4, fontSize: 19, bold: true, color: VIO });
  T(s, 'LIEN AVEC LE PRÉCOURS', { x: 0.6, y: 4.0, w: 6, h: 0.3, fontSize: 11, bold: true, color: GRIS, charSpacing: 1.5 });
  [['Donnée', INK], ['Information', ROUGE], ['Référence spatiale', BLEU], ['SIG', VIO]].forEach(([t, c], i) => {
    const x = 0.6 + i * 1.5;
    boite(s, x, 4.4, 1.38, 0.62, SURF);
    T(s, t, { x: x + 0.08, y: 4.4, w: 1.22, h: 0.62, fontSize: 13, bold: true, color: c, align: 'center', valign: 'middle' });
  });
  T(s, 'OBJECTIFS D’APPRENTISSAGE', { x: 6.75, y: 4.0, w: 6, h: 0.3, fontSize: 11, bold: true, color: GRIS, charSpacing: 1.5 });
  [['Distinguer', 'une donnée à référence spatiale d’une donnée qui n’en a pas'], ['Décrire', 'comment elle est constituée : axes, référencement, SCR, modèles'], ['Expliquer', 'ce que cette particularité permet dans un SIG']].forEach(([v, t], i) => {
    rond(s, i + 1, 6.75, 4.42 + i * 0.72, 0.42, INK, BLANC, 13);
    T(s, [{ text: v + ' ', options: { bold: true } }, { text: t }], { x: 7.35, y: 4.42 + i * 0.72, w: 5.4, h: 0.62, fontSize: 14, valign: 'middle' });
  });
  T(s, 'L’exemple de la SQDC illustre ces deux questions : ce n’est pas un cours sur l’analyse de réseau ni sur la réglementation.', { x: 0.6, y: 5.45, w: 5.9, h: 0.9, fontSize: 13, italic: true, color: GRIS });
  notes(s, '≈ 15 s · total 0:35', 'Nous consacrerons l’essentiel du cours à deux questions : qu’est-ce qui confère à une donnée son caractère spatialement référencé ? Et qu’est-ce que cette particularité permet lorsqu’elle est exploitée dans un SIG ?\nLien avec les questions du précours : les données, l’information, la référence spatiale et les SIG.\nLes objectifs d’apprentissage : distinguer, décrire, expliquer.\nL’exemple de la SQDC sert à illustrer ces deux questions, sans devenir un cours sur l’analyse de réseau ou la réglementation.');

  // ════════════ 4 · grand schéma
  s = pres.addSlide({ masterName: 'CONTENU', sectionTitle: 'Introduction' });
  surtitre(s, 'Introduction · fil conducteur', INK); fil(s, 0);
  s.addText('Le grand schéma situe notre objet d’étude', { placeholder: 'title' });
  const noeuds = [['Réalité', INK, BLANC], ['Données', INK, BLANC], ['Données à référence spatiale', BLEU, BLEUP], ['Exploitation dans un SIG', VIO, VIOP], ['Information', ROUGE, ROUGEP]];
  noeuds.forEach(([t, c, f], i) => {
    const x = 0.6 + i * 2.5, larg = 2.0;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 3.0, w: larg, h: 1.2, fill: { color: f }, line: { color: c, width: i === 2 ? 3.5 : 1.75 }, rectRadius: 0.12 });
    T(s, t, { x: x + 0.1, y: 3.0, w: larg - 0.2, h: 1.2, fontSize: i === 2 ? 16 : 15, bold: true, color: c, align: 'center', valign: 'middle' });
    if (i < 4) {
      const [nom, n] = ETAPES[i];
      trait(s, x + larg + 0.04, 3.6, x + 2.46, 3.6, { color: TON[n], width: 2, fleche: true });
      rond(s, n, x + 2.06, 3.43, 0.34, TON[n], BLANC, 12);
      T(s, nom, { x: x + 1.65, y: 4.35, w: 1.2, h: 0.7, fontSize: 11, bold: true, color: TON[n], align: 'center' });
    }
  });
  T(s, 'OBJET D’ÉTUDE', { x: 5.6, y: 2.55, w: 2.0, h: 0.3, fontSize: 11, bold: true, color: BLEU, align: 'center', charSpacing: 1.5 });
  boite(s, 0.6, 5.45, 12.15, 0.95, SURF);
  T(s, [{ text: 'Le cours porte sur les données à référence spatiale. ', options: { bold: true } }, { text: 'Le reste du processus (décision, connaissances, autres boucles) sert à situer cet objet : il ne sera pas approfondi.' }], { x: 0.85, y: 5.45, w: 11.7, h: 0.95, fontSize: 15, valign: 'middle' });
  notes(s, '≈ 10 s · total 0:45', 'Le grand schéma est notre fil conducteur. Il sert à situer notre objet d’étude, les données à référence spatiale, dans un processus plus large : de la réalité aux données, des données aux données à référence spatiale, de leur exploitation dans un SIG à l’information. Les quatre étapes structurent le cours.');

  // ════════════ 5 · section 1 : réalité, abstraction, acquisition
  pres.addSection({ title: '1 · De la réalité aux données' });
  s = pres.addSlide({ masterName: 'CONTENU', sectionTitle: '1 · De la réalité aux données' });
  surtitre(s, '1 · De la réalité aux données', INK); fil(s, 1);
  s.addText('Réalité, abstraction, acquisition', { placeholder: 'title' });
  T(s, 'Comprendre ce que représente une donnée et comment elle est produite.', { x: 0.6, y: 1.55, w: 8.6, h: 0.35, fontSize: 14, italic: true, color: GRIS });
  const col = (x, titre, def, iconNom) => { boite(s, x, 2.05, 3.95, 4.7, SURF); T(s, titre, { x: x + 0.3, y: 2.25, w: 3.4, h: 0.45, fontSize: 20, bold: true }); T(s, def, { x: x + 0.3, y: 2.75, w: 3.4, h: 0.95, fontSize: 12.5, color: GRIS }); };
  col(0.6, 'Réalité', 'Les objets, phénomènes et relations qui existent indépendamment de leur représentation.');
  s.addImage({ path: img('frontenac-Dq72NKGc.jpg'), x: 0.9, y: 3.7, w: 3.35, h: 1.7, sizing: { type: 'cover', w: 3.35, h: 1.7 } });
  T(s, 'Bâtiments, commerces, école, terrains, rues, arbres, infrastructures, personnes', { x: 0.9, y: 5.55, w: 3.35, h: 0.8, fontSize: 13 });
  credit(s, 'Photo : Allen McGregor, CC BY 2.0', 0.9, 6.38, 3.35);
  col(4.69, 'Abstraction', 'Sélectionner les éléments et caractéristiques pertinents selon un objectif.');
  await ic(s, 'TbCheck', 4.99, 3.78, 0.32, VERT);
  T(s, [{ text: 'On retient', options: { bold: true, breakLine: true } }, { text: 'emplacements commerciaux, limites du terrain scolaire, voies publiques et leurs connexions' }], { x: 5.4, y: 3.75, w: 3.0, h: 1.3, fontSize: 13 });
  await ic(s, 'TbX', 4.99, 5.22, 0.32, ROUGE);
  T(s, [{ text: 'On écarte', options: { bold: true, breakLine: true } }, { text: 'couleur des bâtiments, nombre d’élèves, matériaux de construction' }], { x: 5.4, y: 5.19, w: 3.0, h: 1.2, fontSize: 13 });
  col(8.78, 'Acquisition', 'Obtenir les données par observation, mesure ou collecte.');
  s.addImage({ path: img('gnss-CUUqMEdc.jpg'), x: 9.08, y: 3.7, w: 3.35, h: 1.7, sizing: { type: 'cover', w: 3.35, h: 1.7 } });
  T(s, 'Relevés GNSS · données cadastrales · données municipales · réglementation', { x: 9.08, y: 5.55, w: 3.35, h: 0.8, fontSize: 13 });
  credit(s, 'Photo : SweetCanadianMullet, CC BY 4.0', 9.08, 6.38, 3.35);
  notes(s, '≈ 30 s · total 1:15', 'Section 1 : comprendre ce que représente une donnée et comment elle est produite.\nLa réalité : l’ensemble des objets, phénomènes et relations qui existent indépendamment de leur représentation. Notre quartier comprend des bâtiments, des commerces, une école, des terrains, des rues, des arbres, des infrastructures et des personnes.\nL’abstraction : la sélection des éléments et des caractéristiques pertinents en fonction d’un objectif. Pour notre mandat, nous retenons les emplacements commerciaux, les limites du terrain scolaire, les voies publiques et leurs connexions. Nous écartons la couleur des bâtiments, le nombre d’élèves et les matériaux de construction.\nL’acquisition : l’obtention des données par observation, mesure ou collecte. Relevés GNSS, données cadastrales, données municipales et consultation de la réglementation.');

  // ════════════ 6 · information → donnée
  s = pres.addSlide({ masterName: 'CONTENU', sectionTitle: '1 · De la réalité aux données' });
  surtitre(s, '1 · De la réalité aux données', INK); fil(s, 1);
  s.addText('De l’information aux données', { placeholder: 'title' });
  [['Information', 'Contenu porteur de sens dans un contexte donné.', ROUGE], ['Donnée', 'Représentation conventionnelle de l’information, pour la stocker, la transmettre ou la traiter.', INK], ['Formalisation et encodage', 'Définir des conventions, puis inscrire l’information sous une forme exploitable.', GRIS]].forEach(([t, d, c], i) => {
    const y = 1.95 + i * 1.3;
    boite(s, 0.6, y, 4.3, 1.15, SURF);
    T(s, t, { x: 0.85, y: y + 0.14, w: 3.9, h: 0.35, fontSize: 15, bold: true, color: c });
    T(s, d, { x: 0.85, y: y + 0.5, w: 3.9, h: 0.6, fontSize: 12.5, color: GRIS });
  });
  const ligne = (a, b) => [{ text: a, options: { color: INK } }, { text: b, options: { fontFace: 'Courier New', bold: true, color: INK } }];
  s.addTable([
    [{ text: 'Information', options: { bold: true, color: ROUGE, fill: { color: BLANC } } }, { text: 'Donnée', options: { bold: true, color: INK, fill: { color: BLANC } } }],
    ligne('L’établissement est une école secondaire.', 'type = secondaire'),
    ligne('La rue est une voie publique.', 'statut = public'),
    ligne('La distance minimale applicable est de 150 mètres.', 'seuil = 150 ; unité : m'),
    ligne('Le commerce A possède une superficie de 200 m².', 'superficie = 200 ; unité : m²'),
  ], { x: 5.2, y: 1.95, w: 7.55, colW: [4.35, 3.2], fontSize: 14, rowH: 0.62, valign: 'middle', border: { type: 'solid', pt: 0.75, color: 'D6D2C8' }, margin: [0.06, 0.12, 0.06, 0.12] });
  boite(s, 5.2, 5.4, 7.55, 1.3, BLEUP);
  await ic(s, 'TbMapPin', 5.45, 5.62, 0.45, BLEU);
  T(s, [{ text: 'Décrire n’est pas situer. ', options: { bold: true, color: BLEU } }, { text: 'Connaître les caractéristiques des commerces et de l’école ne suffit pas : il faut aussi leur localisation et leur configuration spatiale.' }], { x: 6.1, y: 5.5, w: 6.45, h: 1.1, fontSize: 14, valign: 'middle' });
  notes(s, '≈ 30 s · total 1:45', 'L’information : un contenu porteur de sens dans un contexte donné. La donnée : la représentation conventionnelle de l’information, qui permet son stockage, sa transmission ou son traitement. La formalisation et l’encodage : définir des conventions et inscrire l’information sous une forme exploitable. Par exemple : « l’établissement est une école secondaire » devient type = secondaire ; la distance minimale de 150 mètres devient seuil = 150, unité : m.\nTransition : ces données décrivent les éléments de notre réalité, mais elles ne permettent pas nécessairement de les situer. Pour notre mandat, il faut aussi connaître leurs localisations et leur configuration spatiale.');

  // ════════════ 7 · section 2 : quatre axes
  pres.addSection({ title: '2 · Des données aux DRS' });
  s = pres.addSlide({ masterName: 'CONTENU', sectionTitle: '2 · Des données aux DRS' });
  surtitre(s, '2 · Des données aux données à référence spatiale · section principale', BLEU); fil(s, 2);
  s.addText('Une donnée, quatre axes', { placeholder: 'title' });
  s.addText('Donnée\nun commerce', { isTextBox: true, shape: pres.shapes.OVAL, x: 5.42, y: 3.2, w: 2.5, h: 2.1, fill: { color: INK }, line: { color: INK, width: 0 }, color: BLANC, bold: true, fontSize: 17, align: 'center', valign: 'middle', margin: 0 });
  [['Contenu', 'Que représente-t-elle ?', 'Un commerce', 0.6, 1.95, INK], ['Référencement', 'Selon quels repères ou conventions ?', 'Coordonnées, unité de mesure, date', 8.15, 1.95, BLEU], ['Représentation', 'Sous quelle forme ?', 'Point, tableau, polygone', 0.6, 4.6, INK], ['Documentation', 'Que savons-nous sur cette donnée ?', 'Source, précision, date d’acquisition', 8.15, 4.6, INK]].forEach(([t, q, e, x, y, c]) => {
    boite(s, x, y, 4.6, 1.95, c === BLEU ? BLEUP : SURF);
    T(s, t, { x: x + 0.3, y: y + 0.2, w: 4.0, h: 0.45, fontSize: 20, bold: true, color: c });
    T(s, q, { x: x + 0.3, y: y + 0.7, w: 4.0, h: 0.4, fontSize: 14, italic: true, color: GRIS });
    T(s, e, { x: x + 0.3, y: y + 1.15, w: 4.0, h: 0.6, fontSize: 15 });
  });
  trait(s, 5.2, 2.92, 5.75, 3.45, { color: PALE }); trait(s, 8.15, 2.92, 7.6, 3.45, { color: PALE }); trait(s, 5.2, 5.57, 5.75, 5.05, { color: PALE }); trait(s, 8.15, 5.57, 7.6, 5.05, { color: PALE });
  T(s, 'Pas des étapes : quatre propriétés d’une même donnée', { x: 5.35, y: 1.95, w: 2.65, h: 0.95, fontSize: 13, bold: true, color: GRIS, align: 'center' });
  notes(s, '≈ 20 s · total 2:05', 'Section 2, la section principale : comprendre ce qui distingue ces données, comment elles sont constituées et comment elles représentent l’espace. C’est le zoom sur le bloc « Données » du grand schéma.\nUne donnée se caractérise selon quatre axes complémentaires : le contenu (que représente-t-elle ? un commerce), le référencement (selon quels repères ou conventions ? coordonnées, unité de mesure, date), la représentation (sous quelle forme ? point, tableau, polygone) et la documentation (que savons-nous sur cette donnée ? source, précision, date d’acquisition). Ces axes ne sont pas des étapes successives : ce sont des propriétés d’une même donnée.');

  // ════════════ 8 · les références d'une donnée
  s = pres.addSlide({ masterName: 'CONTENU', sectionTitle: '2 · Des données aux DRS' });
  surtitre(s, '2 · Des données aux données à référence spatiale', BLEU); fil(s, 2);
  s.addText('Ce que chaque référence ajoute', { placeholder: 'title' });
  const marches = [
    ['100', 'Valeur numérique', INK], ['100 m', 'Unité de mesure', INK], ['100 m vers le nord', 'Direction spatiale', BLEU], ['100 m au nord du point A', 'Repère spatial relatif', BLEU],
    ['100 m au nord d’un point géoréférencé', 'Ancrage géographique, si la direction est définie', BLEU], ['À cette position, le 28 novembre 2026', 'Référence temporelle', VERT], ['Commerce A situé à cette position', 'Identification et contenu sémantique', INK],
  ];
  marches.forEach(([v, e, c], i) => {
    const y = 1.85 + i * 0.66, x = 0.6 + i * 0.32;
    boite(s, x, y, 4.75, 0.56, c === BLEU ? BLEUP : c === VERT ? 'EAF3EE' : SURF);
    T(s, v, { x: x + 0.18, y, w: 4.5, h: 0.56, fontSize: 15, bold: true, color: INK, valign: 'middle' });
    T(s, e, { x: x + 4.9, y, w: 9.8 - (x + 4.9), h: 0.56, fontSize: 12.5, color: c, bold: c !== INK, valign: 'middle' });
  });
  boite(s, 10.0, 1.85, 2.75, 4.5, SURF);
  T(s, [{ text: 'Combinables indépendamment', options: { bold: true, breakLine: true } }, { text: 'Une donnée peut avoir une référence temporelle sans référence spatiale, ou les deux à la fois.' }], { x: 10.2, y: 2.05, w: 2.35, h: 2.75, fontSize: 13.5 });
  T(s, [{ text: 'bleu', options: { bold: true, color: BLEU } }, { text: ' : ce qui situe dans l’espace' }], { x: 10.2, y: 5.25, w: 2.4, h: 0.45, fontSize: 12, color: GRIS });
  T(s, [{ text: 'vert', options: { bold: true, color: VERT } }, { text: ' : ce qui situe dans le temps' }], { x: 10.2, y: 5.72, w: 2.4, h: 0.45, fontSize: 12, color: GRIS });
  notes(s, '≈ 30 s · total 2:35', 'Une référence est un repère ou une convention qui permet de situer ou d’interpréter une donnée. Partons de 100 : une valeur numérique. 100 m : une unité de mesure. 100 m vers le nord : une direction spatiale. 100 m au nord du point A : un repère spatial relatif. 100 m au nord d’un point géoréférencé : un ancrage géographique, si la direction est définie. À cette position, le 28 novembre 2026 : une référence temporelle. Commerce A situé à cette position : identification et contenu sémantique.\nCes composantes sont combinables indépendamment : une donnée peut posséder une référence temporelle sans référence spatiale, ou posséder les deux simultanément.');

  // ════════════ 9 · définition des DRS, propriété spatiale ≠ référence spatiale
  s = pres.addSlide({ masterName: 'CONTENU', sectionTitle: '2 · Des données aux DRS' });
  surtitre(s, '2 · Des données aux données à référence spatiale', BLEU); fil(s, 2);
  s.addText('Donnée à référence spatiale', { placeholder: 'title' });
  boite(s, 0.6, 1.95, 5.2, 2.2, BLEU);
  T(s, 'DONNÉE À RÉFÉRENCE SPATIALE (DRS)', { x: 0.9, y: 2.15, w: 4.7, h: 0.3, fontSize: 11.5, bold: true, color: 'DCE4FA', charSpacing: 1 });
  T(s, 'Donnée dont la localisation est définie, directement ou indirectement, dans un espace de référence.', { x: 0.9, y: 2.52, w: 4.7, h: 1.5, fontSize: 18, bold: true, color: BLANC });
  boite(s, 0.6, 4.3, 5.2, 1.5, BLEUP);
  T(s, 'DONNÉE GÉOGRAPHIQUE', { x: 0.9, y: 4.45, w: 4.7, h: 0.3, fontSize: 11.5, bold: true, color: BLEU, charSpacing: 1 });
  T(s, 'Une DRS dont la localisation est rattachée à la Terre.', { x: 0.9, y: 4.8, w: 4.7, h: 0.9, fontSize: 16, bold: true, color: BLEU });
  const oui = { text: 'Oui', options: { bold: true, color: BLEU, align: 'center' } }, non = { text: 'Non', options: { bold: true, color: ROUGE, align: 'center' } };
  s.addTable([
    [{ text: 'Donnée', options: { bold: true } }, { text: 'Propriété spatiale', options: { bold: true, align: 'center' } }, { text: 'Localisation géographique', options: { bold: true, align: 'center' } }],
    ['Commerce de 200 m²', oui, non].map((c) => (typeof c === 'string' ? { text: c } : c)),
    [{ text: 'Route de 300 m de longueur' }, oui, non],
    [{ text: 'Commerce situé à une adresse municipale' }, oui, oui],
    [{ text: 'Commerce localisé par des coordonnées géoréférencées' }, oui, oui],
  ], { x: 6.15, y: 1.95, w: 6.6, colW: [3.5, 1.45, 1.65], fontSize: 14, rowH: 0.62, valign: 'middle', border: { type: 'solid', pt: 0.75, color: 'D6D2C8' }, margin: [0.06, 0.12, 0.06, 0.12] });
  boite(s, 6.15, 5.3, 6.6, 1.4, SURF);
  T(s, [{ text: 'Une grandeur spatiale n’est pas une référence spatiale. ', options: { bold: true } }, { text: 'Connaître la superficie d’un commerce ne dit pas où il se trouve.' }], { x: 6.4, y: 5.3, w: 6.15, h: 1.4, fontSize: 15, valign: 'middle' });
  notes(s, '≈ 30 s · total 3:05', 'Donnée à référence spatiale : donnée dont la localisation est définie, directement ou indirectement, dans un espace de référence. Donnée géographique : donnée à référence spatiale dont la localisation est rattachée à la Terre.\nDistinguer une propriété spatiale d’une référence spatiale : un commerce de 200 m² ou une route de 300 m ont une propriété spatiale, mais pas de localisation. Un commerce situé à une adresse ou localisé par des coordonnées géoréférencées a les deux. Une grandeur spatiale ne constitue pas nécessairement une référence spatiale : connaître la superficie d’un commerce ne nous permet pas de savoir où il se trouve.');

  // ════════════ 10 · modes de référencement, SCR
  s = pres.addSlide({ masterName: 'CONTENU', sectionTitle: '2 · Des données aux DRS' });
  surtitre(s, '2 · Des données aux données à référence spatiale', BLEU); fil(s, 2);
  s.addText('Quatre façons de situer une donnée', { placeholder: 'title' });
  const modes = [['TbCurrentLocation', 'Par coordonnées', 'Position du commerce mesurée par GNSS'], ['TbTag', 'Par identifiants géographiques', 'Adresse du commerce, identifiant cadastral du terrain scolaire'], ['TbTarget', 'Par rapport à un repère', 'Position du commerce relativement à une intersection connue'], ['TbRoad', 'Par référencement linéaire', 'Position d’un élément le long d’une voie identifiée']];
  for (let i = 0; i < 4; i++) {
    const [nm, t, e] = modes[i], x = 0.6 + i * 3.08;
    boite(s, x, 1.95, 2.92, 2.75, BLEUP);
    s.addShape(pres.shapes.OVAL, { x: x + 0.3, y: 2.2, w: 0.75, h: 0.75, fill: { color: BLEU }, line: { color: BLEU, width: 0 } });
    await ic(s, nm, x + 0.44, 2.34, 0.47, BLANC);
    T(s, t, { x: x + 0.3, y: 3.1, w: 2.4, h: 0.65, fontSize: 15.5, bold: true, color: BLEU });
    T(s, e, { x: x + 0.3, y: 3.78, w: 2.4, h: 0.85, fontSize: 13, color: INK });
  }
  boite(s, 0.6, 4.95, 12.15, 1.75, INK);
  T(s, 'SYSTÈME DE COORDONNÉES DE RÉFÉRENCE (SCR)', { x: 0.95, y: 5.12, w: 7, h: 0.3, fontSize: 11.5, bold: true, color: 'CFCAC0', charSpacing: 1 });
  T(s, 'Le cadre qui permet d’interpréter les coordonnées et de les rattacher à un espace de référence.', { x: 0.95, y: 5.45, w: 6.8, h: 1.1, fontSize: 17, bold: true, color: BLANC });
  T(s, [{ text: 'X = ?   Y = ?', options: { fontFace: 'Courier New', bold: true, fontSize: 22, breakLine: true } }, { text: 'Deux nombres ne suffisent pas : sans leur système, impossible de situer ni de comparer.', options: { fontSize: 13 } }], { x: 8.15, y: 5.2, w: 4.4, h: 1.35, color: BLANC });
  notes(s, '≈ 25 s · total 3:30', 'Les modes de référencement spatial. Par coordonnées : la position du commerce mesurée par GNSS. Par identifiants géographiques : l’adresse du commerce ou l’identifiant cadastral du terrain scolaire. Par rapport à un repère : la position du commerce relativement à une intersection connue. Par référencement linéaire : la position d’un élément le long d’une voie identifiée.\nLe système de coordonnées de référence, le SCR : le cadre qui permet d’interpréter les coordonnées et de les rattacher à un espace de référence. Deux valeurs X et Y ne suffisent pas nécessairement à déterminer une localisation ; connaître leur système de référence permet de situer et de comparer correctement les éléments représentés.');

  // ════════════ 11 · modèles de représentation
  s = pres.addSlide({ masterName: 'CONTENU', sectionTitle: '2 · Des données aux DRS' });
  surtitre(s, '2 · Des données aux données à référence spatiale', BLEU); fil(s, 2);
  s.addText('Vectoriel ou matriciel', { placeholder: 'title' });
  // vectoriel
  boite(s, 0.6, 1.95, 3.1, 2.9, SURF);
  T(s, 'Vectoriel', { x: 0.85, y: 2.08, w: 2.6, h: 0.4, fontSize: 17, bold: true });
  T(s, 'points, lignes, polygones', { x: 0.85, y: 2.47, w: 2.6, h: 0.3, fontSize: 12, color: GRIS });
  s.addShape(pres.shapes.OVAL, { x: 0.95, y: 3.15, w: 0.24, h: 0.24, fill: { color: INK }, line: { color: INK, width: 0 } });
  trait(s, 1.0, 4.55, 1.35, 3.95, { color: INK, width: 2.5 }); trait(s, 1.35, 3.95, 1.7, 4.3, { color: INK, width: 2.5 }); trait(s, 1.7, 4.3, 2.0, 3.85, { color: INK, width: 2.5 });
  s.addShape(pres.shapes.PENTAGON, { x: 2.15, y: 3.85, w: 1.15, h: 0.8, fill: { color: BLEUP }, line: { color: BLEU, width: 2 } });
  // matriciel
  boite(s, 3.85, 1.95, 3.1, 2.9, SURF);
  T(s, 'Matriciel', { x: 4.1, y: 2.08, w: 2.6, h: 0.4, fontSize: 17, bold: true });
  T(s, 'grille de cellules qui portent des valeurs', { x: 4.1, y: 2.47, w: 2.7, h: 0.3, fontSize: 12, color: GRIS });
  s.addImage({ path: img('ville-s2-D4Ggpz4s.jpg'), x: 4.1, y: 2.95, w: 2.6, h: 1.55, sizing: { type: 'cover', w: 2.6, h: 1.55 } });
  for (let i = 1; i < 8; i++) trait(s, 4.1 + i * 0.325, 2.95, 4.1 + i * 0.325, 4.5, { color: BLANC, width: 0.5 });
  for (let j = 1; j < 5; j++) trait(s, 4.1, 2.95 + j * 0.31, 6.7, 2.95 + j * 0.31, { color: BLANC, width: 0.5 });
  credit(s, 'Sentinel-2 : EOX IT Services, données Copernicus, CC BY 4.0', 3.85, 4.53, 3.0);
  // définitions
  [['Modélisation spatiale', 'représentation abstraite des objets, phénomènes et relations dans l’espace'], ['Géométrie', 'position, forme ou étendue d’une entité'], ['Attribut', 'caractéristique descriptive associée à une entité']].forEach(([t, d], i) => {
    T(s, [{ text: t + ' : ', options: { bold: true } }, { text: d }], { x: 0.6, y: 5.05 + i * 0.55, w: 6.35, h: 0.5, fontSize: 13.5 });
  });
  s.addTable([
    [{ text: 'Réalité représentée', options: { bold: true } }, { text: 'Modèle', options: { bold: true } }, { text: 'Attributs possibles', options: { bold: true } }],
    [{ text: 'Commerces' }, { text: 'Points', options: { bold: true, color: BLEU } }, { text: 'Identifiant, adresse, superficie' }],
    [{ text: 'Terrain scolaire' }, { text: 'Polygone', options: { bold: true, color: BLEU } }, { text: 'Lot, catégorie d’établissement' }],
    [{ text: 'Voies publiques' }, { text: 'Lignes', options: { bold: true, color: BLEU } }, { text: 'Longueur, statut' }],
    [{ text: 'Photographie aérienne' }, { text: 'Raster', options: { bold: true, color: BLEU } }, { text: 'Valeurs radiométriques' }],
  ], { x: 7.25, y: 1.95, w: 5.5, colW: [1.95, 1.2, 2.35], fontSize: 13.5, rowH: 0.7, valign: 'middle', border: { type: 'solid', pt: 0.75, color: 'D6D2C8' }, margin: [0.05, 0.1, 0.05, 0.1] });
  notes(s, '≈ 25 s · total 3:55', 'Les modèles de représentation spatiale. La modélisation spatiale : une représentation abstraite des objets, phénomènes et relations dans l’espace. La géométrie représente la position, la forme ou l’étendue d’une entité ; l’attribut, une caractéristique descriptive associée à une entité.\nModèle vectoriel : des points, des lignes et des polygones. Modèle matriciel : une grille de cellules contenant des valeurs. Les commerces en points (identifiant, adresse, superficie), le terrain scolaire en polygone (lot, catégorie d’établissement), les voies publiques en lignes (longueur, statut), une photographie aérienne en raster (valeurs radiométriques).');

  // ════════════ 12 · une réalité, trois représentations
  s = pres.addSlide({ masterName: 'CONTENU', sectionTitle: '2 · Des données aux DRS' });
  surtitre(s, '2 · Des données aux données à référence spatiale', BLEU); fil(s, 2);
  s.addText('Une même école, trois représentations', { placeholder: 'title' });
  const reps = [['Un point', 'la position de l’établissement'], ['Le polygone du bâtiment', 'son emprise au sol'], ['Le polygone du terrain', 'ses limites : celles que vise la réglementation']];
  reps.forEach(([t, d], i) => {
    const x = 0.6 + i * 4.1, bon = i === 2;
    boite(s, x, 1.95, 3.85, 3.3, bon ? BLEUP : SURF, bon ? { line: { color: BLEU, width: 2.5 } } : {});
    s.addShape(pres.shapes.RECTANGLE, { x: x + 0.55, y: 2.25, w: 2.75, h: 1.85, fill: { color: BLANC }, line: { color: bon ? BLEU : 'C9C5BC', width: bon ? 2.5 : 1, dashType: bon ? 'solid' : 'dash' } });
    if (i === 0) s.addShape(pres.shapes.OVAL, { x: x + 1.78, y: 3.03, w: 0.3, h: 0.3, fill: { color: INK }, line: { color: INK, width: 0 } });
    if (i >= 1) { s.addShape(pres.shapes.RECTANGLE, { x: x + 1.25, y: 2.7, w: 1.35, h: 0.55, fill: { color: i === 1 ? INK : BATI }, line: { color: i === 1 ? INK : BATI, width: 0 } }); s.addShape(pres.shapes.RECTANGLE, { x: x + 1.25, y: 3.25, w: 0.5, h: 0.5, fill: { color: i === 1 ? INK : BATI }, line: { color: i === 1 ? INK : BATI, width: 0 } }); }
    T(s, t, { x: x + 0.3, y: 4.25, w: 3.3, h: 0.4, fontSize: 16, bold: true, color: bon ? BLEU : INK });
    T(s, d, { x: x + 0.3, y: 4.65, w: 3.3, h: 0.55, fontSize: 13, color: GRIS });
  });
  boite(s, 0.6, 5.45, 12.15, 1.25, SURF);
  await ic(s, 'TbArrowRight', 0.85, 5.82, 0.45, VIO);
  T(s, [{ text: 'Transition. ', options: { bold: true, color: VIO } }, { text: 'Nos données situent maintenant les éléments dans l’espace. Leur particularité : elles peuvent être mises en relation grâce à leurs localisations. Comment exploiter cette propriété dans un SIG ?' }], { x: 1.5, y: 5.45, w: 11.05, h: 1.25, fontSize: 15, valign: 'middle' });
  notes(s, '≈ 20 s · total 4:15', 'Une même réalité peut faire l’objet de différentes représentations spatiales. L’école peut être représentée par un point, par le polygone de son bâtiment ou par le polygone de son terrain. Dans notre exemple, le terrain est la représentation pertinente, puisque la réglementation fait référence à ses limites.\nTransition : nous disposons maintenant de données qui représentent différents éléments de notre réalité et qui permettent de les situer dans l’espace. Leur particularité est qu’elles peuvent également être mises en relation grâce à leurs localisations. Comment exploiter cette propriété dans un SIG ?');

  // ════════════ 13 · section 3 : le SIG
  pres.addSection({ title: '3 · Exploitation dans un SIG' });
  s = pres.addSlide({ masterName: 'CONTENU', sectionTitle: '3 · Exploitation dans un SIG' });
  surtitre(s, '3 · Des données à référence spatiale à leur exploitation dans un SIG', VIO); fil(s, 3);
  s.addText('Contenir des coordonnées ou les exploiter', { placeholder: 'title' });
  boite(s, 0.6, 1.95, 12.15, 1.1, VIOP);
  T(s, [{ text: 'SIG · ', options: { bold: true, color: VIO } }, { text: 'système qui permet notamment de gérer, d’intégrer, d’interroger, d’analyser et de représenter des données géographiques et leurs informations associées.' }], { x: 0.9, y: 1.95, w: 11.6, h: 1.1, fontSize: 16, valign: 'middle' });
  boite(s, 0.6, 3.3, 5.9, 2.5, SURF);
  await ic(s, 'TbTable', 0.9, 3.55, 0.55, GRIS);
  T(s, 'Un tableur', { x: 1.6, y: 3.6, w: 4.5, h: 0.45, fontSize: 19, bold: true, color: GRIS });
  T(s, 'peut contenir les coordonnées des commerces.', { x: 0.9, y: 4.3, w: 5.3, h: 0.5, fontSize: 16 });
  T(s, 'Présence de données à référence spatiale', { x: 0.9, y: 5.05, w: 5.3, h: 0.5, fontSize: 13, italic: true, color: GRIS });
  boite(s, 6.85, 3.3, 5.9, 2.5, VIO);
  await ic(s, 'TbStack2', 7.15, 3.55, 0.55, BLANC);
  T(s, 'Un SIG', { x: 7.85, y: 3.6, w: 4.5, h: 0.45, fontSize: 19, bold: true, color: BLANC });
  T(s, 'exploite leurs géométries, leurs référentiels et leurs relations spatiales.', { x: 7.15, y: 4.3, w: 5.3, h: 0.75, fontSize: 16, color: BLANC });
  T(s, 'Exploitation de données à référence spatiale', { x: 7.15, y: 5.05, w: 5.3, h: 0.5, fontSize: 13, italic: true, color: 'E6DDF2' });
  T(s, 'La particularité du SIG : traiter l’espace comme une dimension de l’analyse.', { x: 0.6, y: 6.1, w: 12.15, h: 0.5, fontSize: 18, bold: true, color: VIO, align: 'center' });
  notes(s, '≈ 30 s · total 4:45', 'Section 3 : comprendre pourquoi la dimension spatiale des données constitue une capacité particulière d’un SIG.\nUn système d’information géographique permet notamment de gérer, d’intégrer, d’interroger, d’analyser et de représenter des données géographiques et leurs informations associées.\nDistinguer la présence de données à référence spatiale de leur exploitation : un tableau Excel peut contenir les coordonnées des commerces ; un SIG permet d’exploiter leurs géométries, leurs référentiels et leurs relations spatiales. La particularité du SIG réside dans sa capacité à traiter l’espace comme une dimension de l’analyse.');

  // ════════════ 14 · intégration
  s = pres.addSlide({ masterName: 'CONTENU', sectionTitle: '3 · Exploitation dans un SIG' });
  surtitre(s, '3 · Exploitation dans un SIG', VIO); fil(s, 3);
  s.addText('Relier des jeux sans identifiant commun', { placeholder: 'title' });
  [['Structuration', 'organiser géométries et attributs sous une forme exploitable'], ['Harmonisation', 'rendre les données compatibles, notamment leurs référentiels'], ['Intégration spatiale', 'exploiter les données ensemble, selon leurs localisations et leurs relations']].forEach(([t, d], i) => {
    const y = 1.95 + i * 1.18;
    rond(s, i + 1, 0.6, y + 0.08, 0.46, VIO, BLANC, 14);
    T(s, t, { x: 1.25, y, w: 4.6, h: 0.4, fontSize: 16, bold: true, color: VIO });
    T(s, d, { x: 1.25, y: y + 0.4, w: 4.6, h: 0.65, fontSize: 13.5, color: GRIS });
  });
  boite(s, 0.6, 5.6, 5.3, 1.1, SURF);
  T(s, [{ text: 'Le seuil de 150 m ', options: { bold: true } }, { text: 'n’a pas de position : cette donnée non spatiale participe aussi à l’analyse.' }], { x: 0.85, y: 5.6, w: 4.9, h: 1.1, fontSize: 13.5, valign: 'middle' });
  // trois couches superposées
  const couches = [['Commerces', 'points', INK], ['Terrain scolaire', 'polygone', BLEU], ['Voies publiques', 'polygones ou lignes', GRIS]];
  couches.forEach(([t, d, c], i) => {
    const y = 2.0 + i * 1.35;
    s.addShape(pres.shapes.PARALLELOGRAM, { x: 6.5, y, w: 3.8, h: 1.05, fill: { color: i === 1 ? BLEUP : SURF }, line: { color: c, width: 1.5 } });
    T(s, t, { x: 7.0, y: y + 0.18, w: 3.0, h: 0.4, fontSize: 15, bold: true, color: c });
    T(s, d, { x: 7.0, y: y + 0.55, w: 3.0, h: 0.35, fontSize: 12, color: GRIS });
  });
  trait(s, 10.5, 2.5, 10.5, 5.2, { color: VIO, width: 2.5 });
  trait(s, 10.3, 2.5, 10.5, 2.5, { color: VIO, width: 2.5 }); trait(s, 10.3, 3.85, 10.5, 3.85, { color: VIO, width: 2.5 }); trait(s, 10.3, 5.2, 10.5, 5.2, { color: VIO, width: 2.5 });
  T(s, [{ text: 'Superposer', options: { breakLine: true } }, { text: 'Comparer', options: { breakLine: true } }, { text: 'Mettre en relation' }], { x: 10.7, y: 3.15, w: 2.1, h: 1.4, fontSize: 15, bold: true, color: VIO });
  T(s, 'Trois jeux de sources différentes, sans identifiant commun, reliés par leur référence spatiale', { x: 6.5, y: 6.1, w: 6.25, h: 0.6, fontSize: 12.5, italic: true, color: GRIS });
  notes(s, '≈ 35 s · total 5:20', 'Intégration des données. La structuration : organiser les géométries et les attributs sous une forme exploitable. L’harmonisation : rendre les données compatibles, notamment leurs référentiels. L’intégration spatiale : exploiter conjointement des données en fonction de leurs localisations et de leurs relations spatiales.\nDes données de sources différentes peuvent être mises en relation grâce à leur référencement spatial. Les commerces, le terrain scolaire et les voies publiques sont trois jeux distincts, sans identifiant commun ; leurs références spatiales permettent néanmoins de les superposer, de les comparer et d’exploiter leurs relations. Les données non spatiales, comme le seuil de 150 mètres, participent aussi à l’analyse.');

  // ════════════ 15 · propriétés et relations spatiales
  s = pres.addSlide({ masterName: 'CONTENU', sectionTitle: '3 · Exploitation dans un SIG' });
  surtitre(s, '3 · Exploitation dans un SIG', VIO); fil(s, 3);
  s.addText('Exploiter les relations spatiales', { placeholder: 'title' });
  s.addTable([
    [{ text: 'Propriété ou relation', options: { bold: true } }, { text: 'Exploitation dans notre SIG', options: { bold: true } }],
    [{ text: 'Position', options: { bold: true, color: VIO } }, { text: 'Localiser les commerces' }],
    [{ text: 'Distance', options: { bold: true, color: VIO } }, { text: 'Mesurer leur éloignement du terrain scolaire' }],
    [{ text: 'Inclusion', options: { bold: true, color: VIO } }, { text: 'Déterminer leur appartenance à une municipalité' }],
    [{ text: 'Intersection', options: { bold: true, color: VIO } }, { text: 'Identifier les voies qui rencontrent les limites du terrain' }],
    [{ text: 'Connectivité', options: { bold: true, color: VIO } }, { text: 'Déterminer les parcours possibles entre les éléments' }],
  ], { x: 0.6, y: 1.95, w: 6.1, colW: [2.0, 4.1], fontSize: 14, rowH: 0.62, valign: 'middle', border: { type: 'solid', pt: 0.75, color: 'D6D2C8' }, margin: [0.05, 0.12, 0.05, 0.12] });
  T(s, [{ text: 'Relation spatiale : ', options: { bold: true } }, { text: 'relation fondée sur la configuration des éléments dans l’espace.', options: { breakLine: true } }, { text: 'Analyse spatiale : ', options: { bold: true } }, { text: 'exploitation des propriétés et relations spatiales pour répondre à une question.' }], { x: 0.6, y: 5.85, w: 6.1, h: 0.9, fontSize: 12.5, color: GRIS, paraSpaceAfter: 4 });
  carte(s, 7.05, 1.95, 1.0, { oiseau: true, reseau: true, etiquettes: false });
  const etiq = (t, x, y, w, c) => T(s, t, { x: 7.05 + x, y: 1.95 + y, w, h: 0.26, fontSize: 10.5, bold: true, color: c, align: 'center', fill: { color: BLANC }, valign: 'middle' });
  etiq('100 m', 1.92, 1.82, 0.62, GRIS); etiq('100 m', 1.92, 2.82, 0.62, GRIS);
  etiq('A · 120 m', 2.9, 1.36, 1.05, VIO); etiq('B · 240 m', 3.2, 2.42, 1.05, VIO);
  T(s, [{ text: 'Tirets : à vol d’oiseau · ', options: { color: GRIS } }, { text: 'trait plein : par les voies publiques', options: { color: VIO, bold: true } }, { text: ' · scénario fictif, pas à l’échelle', options: { color: PALE } }], { x: 7.05, y: 6.42, w: 5.7, h: 0.3, fontSize: 10.5 });
  notes(s, '≈ 40 s · total 6:00', 'Une relation spatiale : une relation entre des éléments fondée sur leur configuration dans l’espace. L’analyse spatiale : l’exploitation des propriétés et des relations spatiales des données pour répondre à une question. La position permet de localiser les commerces ; la distance, de mesurer leur éloignement du terrain scolaire ; l’inclusion, de déterminer leur appartenance à une municipalité ; l’intersection, d’identifier les voies qui rencontrent les limites du terrain ; la connectivité, de déterminer les parcours possibles.\nÀ vol d’oiseau, les deux commerces sont à 100 mètres du terrain. Par le réseau de voies publiques, ils sont respectivement à 120 et à 240 mètres. Le SIG exploite donc non seulement la localisation des éléments, mais aussi leur organisation et leurs connexions dans l’espace.\nTransition : en exploitant les propriétés spatiales de nos données initiales, nous avons obtenu de nouvelles données. Que nous apportent-elles par rapport à notre question de départ ?');

  // ════════════ 16 · section 4 : production d'information
  pres.addSection({ title: '4 · Production d’information' });
  s = pres.addSlide({ masterName: 'CONTENU', sectionTitle: '4 · Production d’information' });
  surtitre(s, '4 · De l’exploitation à la production d’information', ROUGE); fil(s, 4);
  s.addText('Des données dérivées à l’information', { placeholder: 'title' });
  const flux = [
    ['Donnée dérivée', 'produite par le traitement ou l’analyse de données existantes', 'Itinéraires et distances calculées, eux-mêmes spatialement référencés (des lignes)', INK, SURF],
    ['Information dérivée', 'signification obtenue en interprétant les résultats dans un contexte', '', ROUGE, ROUGEP],
    ['Réutilisation', 'les nouvelles données retournent dans le SIG', 'Les distances calculées ajoutées aux attributs des commerces', INK, SURF],
  ];
  flux.forEach(([t, d, e, c, f], i) => {
    const x = 0.6 + i * 4.15;
    boite(s, x, 1.95, 3.85, 3.15, f);
    T(s, t, { x: x + 0.28, y: 2.1, w: 3.3, h: 0.45, fontSize: 18, bold: true, color: c });
    T(s, d, { x: x + 0.28, y: 2.58, w: 3.3, h: 0.75, fontSize: 12.5, color: GRIS });
    if (e) T(s, e, { x: x + 0.28, y: 3.45, w: 3.3, h: 1.4, fontSize: 14 });
    if (i < 2) trait(s, x + 3.88, 3.5, x + 4.12, 3.5, { color: ROUGE, width: 2.25, fleche: true });
  });
  T(s, [{ text: 'A · 120 m : ', options: { bold: true, color: ROUGE } }, { text: 'ne satisfait pas au critère', options: { breakLine: true } }, { text: 'B · 240 m : ', options: { bold: true, color: INK } }, { text: 'y satisfait, dans notre scénario' }], { x: 5.03, y: 3.45, w: 3.3, h: 1.4, fontSize: 14, paraSpaceAfter: 8 });
  boite(s, 0.6, 5.3, 12.15, 1.4, INK);
  await ic(s, 'TbAlertTriangle', 0.9, 5.6, 0.55, 'F2C14E');
  T(s, [{ text: 'Qualité des données : une condition transversale. ', options: { bold: true } }, { text: 'Une localisation incorrecte, un terrain mal représenté ou un réseau incomplet peuvent modifier les résultats.' }], { x: 1.65, y: 5.3, w: 7.4, h: 1.4, fontSize: 14.5, color: BLANC, valign: 'middle' });
  T(s, 'Décision, simulation, optimisation, connaissances : le processus se poursuit, hors de cette séance.', { x: 9.3, y: 5.3, w: 3.25, h: 1.4, fontSize: 12, italic: true, color: 'CFCAC0', valign: 'middle' });
  notes(s, '≈ 30 s · total 6:30', 'Section 4 : la finalité de l’exploitation dans un SIG. Une donnée dérivée est produite à partir du traitement ou de l’analyse de données existantes : les itinéraires et les distances calculées sont de nouvelles données, elles-mêmes spatialement référencées, par exemple sous forme de lignes.\nL’information dérivée : la signification obtenue en interprétant les résultats dans un contexte. Le commerce A, à 120 mètres par le réseau, ne satisfait pas au critère ; le commerce B, à 240 mètres, y satisfait dans les conditions de notre scénario.\nLa réutilisation : les distances calculées peuvent être ajoutées aux attributs des commerces.\nLa qualité des données est une condition transversale : une localisation incorrecte, un terrain mal représenté ou un réseau incomplet peuvent modifier les résultats. Le processus se poursuit (décision, simulation, connaissances), mais cela dépasse cette séance.');

  // ════════════ 17 · synthèse du fil conducteur
  pres.addSection({ title: 'Conclusion' });
  s = pres.addSlide({ masterName: 'CONTENU', sectionTitle: 'Conclusion' });
  surtitre(s, 'Synthèse du fil conducteur', INK); fil(s, 0);
  s.addText('Quatre étapes, un objet d’étude', { placeholder: 'title' });
  const syn = [['Représenter', 'Réalité → Données', 'Sélectionner et formaliser les caractéristiques pertinentes du quartier.'], ['Localiser et modéliser', 'Données → Données à référence spatiale', 'Associer des références spatiales et choisir des représentations adaptées.'], ['Intégrer et exploiter', 'Données à référence spatiale → SIG', 'Mettre en relation les représentations et exploiter leurs propriétés spatiales.'], ['Produire et interpréter', 'Exploitation dans un SIG → Information', 'Obtenir de nouvelles données et répondre à la question initiale ; les réutiliser.']];
  syn.forEach(([t, de, d], i) => {
    const x = 0.6 + i * 3.08, c = TON[i + 1], f = [SURF, BLEUP, VIOP, ROUGEP][i];
    boite(s, x, 1.95, 2.92, 4.6, f);
    rond(s, i + 1, x + 0.28, 2.2, 0.55, c, BLANC, 17);
    T(s, t, { x: x + 0.28, y: 2.95, w: 2.4, h: 0.8, fontSize: 18, bold: true, color: c });
    T(s, de, { x: x + 0.28, y: 3.8, w: 2.4, h: 0.85, fontSize: 13, bold: true, color: GRIS });
    T(s, d, { x: x + 0.28, y: 4.7, w: 2.4, h: 1.6, fontSize: 14 });
    if (i < 3) trait(s, x + 2.95, 4.25, x + 3.05, 4.25, { color: PALE, width: 2, fleche: true });
  });
  notes(s, '≈ 10 s · total 6:40', 'Synthèse du fil conducteur. 1, représenter : de la réalité aux données. 2, localiser et modéliser : des données aux données à référence spatiale. 3, intégrer et exploiter : dans un SIG. 4, produire et interpréter : obtenir de nouvelles données et répondre à la question initiale, avec une réutilisation possible des données produites.');

  // ════════════ 18 · conclusion et devoir
  s = pres.addSlide({ masterName: 'FIN', sectionTitle: 'Conclusion' });
  s.addImage({ path: img('route-BmQmqv6q.jpg'), x: 8.4, y: 0, w: 4.933, h: 7.5, sizing: { type: 'cover', w: 4.933, h: 7.5 }, transparency: 35 });
  s.addText('À RETENIR', { placeholder: 'title', charSpacing: 1.5 });
  s.addText([{ text: 'Les données à référence spatiale situent des représentations de la réalité dans l’espace. ', options: {} }, { text: 'Exploitées dans un SIG, elles se mettent en relation et produisent de nouvelles données et informations.', options: { color: 'B9C9F5' } }], { isTextBox: true, x: 0.8, y: 1.3, w: 7.2, h: 3.0, fontSize: 25, bold: true, color: BLANC, valign: 'top', margin: 0 });
  boite(s, 0.8, 4.55, 7.2, 2.15, '1F1F1F');
  T(s, 'DEVOIR', { x: 1.1, y: 4.72, w: 6.6, h: 0.3, fontSize: 11.5, bold: true, color: 'F2C14E', charSpacing: 1.5 });
  T(s, 'Choisissez une situation professionnelle et identifiez :', { x: 1.1, y: 5.05, w: 6.6, h: 0.35, fontSize: 14.5, bold: true, color: BLANC });
  T(s, [{ text: 'les données à référence spatiale nécessaires', options: { bullet: true, breakLine: true } }, { text: 'leurs modes de référencement et leurs représentations', options: { bullet: true, breakLine: true } }, { text: 'une exploitation possible dans un SIG', options: { bullet: true } }], { x: 1.1, y: 5.45, w: 6.6, h: 1.15, fontSize: 13.5, color: BLANC, paraSpaceAfter: 3 });
  credit(s, 'Photo : Musidoz, CC BY-SA 3.0', 8.6, 7.05, 4.4, true);
  notes(s, '≈ 20 s · total 7:00', 'Revenons à la définition : une donnée à référence spatiale est une donnée dont la localisation est définie, directement ou indirectement, dans un espace de référence. Sa particularité est de permettre la localisation et la mise en relation spatiale des éléments représentés ; le SIG fournit les moyens d’exploiter cette particularité.\nÀ retenir : les données à référence spatiale se distinguent par leur capacité à situer des représentations de la réalité dans l’espace. Leur exploitation dans un SIG permet de mettre ces représentations en relation et de tirer parti de leurs propriétés spatiales pour produire de nouvelles données et informations.\nDevoir : choisissez une situation professionnelle et identifiez les données à référence spatiale nécessaires, leurs modes de référencement, leurs représentations et une exploitation possible dans un SIG.');

  fs.mkdirSync(path.dirname(SORTIE), { recursive: true });
  await pres.writeFile({ fileName: SORTIE });
  const { applyTheme } = require(process.env.PPTX_SKILL + '/scripts/apply_theme.js');
  await applyTheme(SORTIE, THEME);
  console.log('écrit', SORTIE);
}
main().catch((e) => { console.error(e); process.exit(1); });
