/* Présentation PowerPoint du mini-cours (7 min), construite sur le discours oral de l'enseignante.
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
const PIED = 'Mini-cours · Les données à référence spatiale et leur exploitation dans un SIG';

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
  pres.title = 'Les données à référence spatiale et leur exploitation dans un SIG';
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

  // question posée aux étudiants : le repère de ce que l'on demande à voix haute
  async function question(s, texte, o) {
    o = o || {};
    const x = o.x || 0.6, y = o.y || 1.36, w = o.w || 8.6;
    boite(s, x, y, w, 0.44, o.fond || SURF2, { rectRadius: 0.22 });
    await ic(s, 'TbMessageQuestion', x + 0.14, y + 0.07, 0.3, INK);
    T(s, texte, { x: x + 0.55, y, w: w - 0.7, h: 0.44, fontSize: 14, bold: true, italic: true, valign: 'middle' });
  }

  // ════════════ 1 · titre
  pres.addSection({ title: 'Introduction' });
  let s = pres.addSlide({ masterName: 'SOMBRE', sectionTitle: 'Introduction' });
  s.addImage({ path: img('quebec-aerien-BD8i_aBF.jpg'), x: 0, y: 0, w: 13.333, h: 7.5, sizing: { type: 'cover', w: 13.333, h: 7.5 }, transparency: 55 });
  s.addShape(pres.shapes.RECTANGLE, { x: 0, y: 0, w: 8.2, h: 7.5, fill: { color: INK, transparency: 25 }, line: { color: INK, width: 0 } });
  T(s, 'TECHNOLOGIE DE LA GÉOMATIQUE · NIVEAU COLLÉGIAL', { x: 0.8, y: 1.6, w: 7, h: 0.35, fontSize: 12, bold: true, color: 'D6D2C8', charSpacing: 1.5 });
  s.addText('Les données à référence spatiale et leur exploitation dans un SIG', { placeholder: 'title' });
  T(s, 'Mini-cours · 7 minutes · DEC technique en géomatique', { x: 0.8, y: 4.75, w: 7, h: 0.5, fontSize: 18, color: BLANC });
  credit(s, 'Photo : Hayden Soloviev, CC BY 4.0', 8.6, 7.05, 4.4, true);
  notes(s, 'avant de commencer', '(Diapositive d’accueil. Passer aussitôt à la diapositive 2 pour lancer le mandat.)');

  // ════════════ 2 · le mandat
  s = pres.addSlide({ masterName: 'CONTENU', sectionTitle: 'Introduction' });
  surtitre(s, 'Introduction · le mandat professionnel', INK); fil(s, 0);
  s.addText('Deux emplacements pour une SQDC', { placeholder: 'title' });
  carte(s, 0.6, 1.95, 1.0, { oiseau: false });
  T(s, 'Scénario fictif · schéma, pas à l’échelle', { x: 0.6, y: 6.4, w: 5.5, h: 0.3, fontSize: 10, color: PALE });
  boite(s, 6.6, 1.95, 6.15, 2.45, SURF);
  T(s, '150 m', { x: 6.95, y: 2.15, w: 2.4, h: 1.0, fontSize: 54, bold: true, color: INK });
  T(s, [{ text: 'le plus court trajet', options: { bold: true, breakLine: true } }, { text: 'par une voie publique', options: { breakLine: true } }, { text: 'depuis les limites du terrain scolaire' }], { x: 9.35, y: 2.3, w: 3.25, h: 1.1, fontSize: 15 });
  T(s, 'Distance minimale à Montréal · Loi encadrant le cannabis, RLRQ, c. C-5.3, art. 33', { x: 6.95, y: 3.55, w: 5.6, h: 0.6, fontSize: 11, color: GRIS });
  boite(s, 6.6, 4.6, 6.15, 1.95, INK);
  T(s, 'LA QUESTION', { x: 6.95, y: 4.8, w: 5.5, h: 0.3, fontSize: 11, bold: true, color: 'CFCAC0', charSpacing: 1.5 });
  T(s, 'De quelles données auriez-vous besoin pour réaliser ce mandat ?', { x: 6.95, y: 5.15, w: 5.5, h: 1.25, fontSize: 21, bold: true, color: BLANC });
  notes(s, '0:00 – 0:25', '« Imaginez que vous êtes techniciens en géomatique et que la SQDC vous demande d’évaluer deux emplacements potentiels à Montréal, à proximité d’une école secondaire.\n\nLa loi impose une distance minimale de 150 mètres, mesurée selon le plus court trajet par une voie publique depuis les limites du terrain scolaire.\n\nDe quelles données auriez-vous besoin pour réaliser ce mandat ? »\n\n(Laisser quelques secondes pour les réponses.)');

  // ════════════ 3 · objectifs
  s = pres.addSlide({ masterName: 'CONTENU', sectionTitle: 'Introduction' });
  surtitre(s, 'Introduction · précours et objectifs', INK); fil(s, 0);
  s.addText('Aujourd’hui, nous allons apprendre à', { placeholder: 'title' });
  const objectifs = [['Distinguer', 'une donnée d’une information', INK, SURF], ['Reconnaître', 'ce qui confère à une donnée sa référence spatiale', BLEU, BLEUP], ['Identifier', 'ses modes de référencement et de représentation', BLEU, BLEUP], ['Expliquer', 'comment cette particularité est exploitée dans un SIG', VIO, VIOP]];
  objectifs.forEach(([v, t, c, f], i) => {
    const x = 0.6 + (i % 2) * 6.15, y = 1.95 + Math.floor(i / 2) * 1.75;
    boite(s, x, y, 6.0, 1.55, f);
    rond(s, i + 1, x + 0.3, y + 0.3, 0.55, c, BLANC, 16);
    T(s, v, { x: x + 1.1, y: y + 0.25, w: 4.7, h: 0.45, fontSize: 21, bold: true, color: c });
    T(s, t, { x: x + 1.1, y: y + 0.72, w: 4.7, h: 0.7, fontSize: 16 });
  });
  T(s, 'RETOUR SUR LE QUESTIONNAIRE PRÉCOURS', { x: 0.6, y: 5.6, w: 6, h: 0.3, fontSize: 11, bold: true, color: GRIS, charSpacing: 1.5 });
  [['Donnée', INK], ['Information', ROUGE], ['Référence spatiale', BLEU], ['SIG', VIO]].forEach(([t, c], i) => {
    const x = 0.6 + i * 3.06;
    boite(s, x, 5.98, 2.9, 0.62, SURF);
    T(s, t, { x, y: 5.98, w: 2.9, h: 0.62, fontSize: 14, bold: true, color: c, align: 'center', valign: 'middle' });
  });
  notes(s, '0:25 – 0:45', '« Ce mandat nous permettra de revenir sur les notions abordées dans votre questionnaire précours. Aujourd’hui, nous allons apprendre à :\n• distinguer une donnée d’une information ;\n• reconnaître ce qui confère à une donnée sa référence spatiale ;\n• identifier ses modes de référencement et de représentation ;\n• expliquer comment cette particularité est exploitée dans un SIG. »');

  // ════════════ 4 · grand schéma
  s = pres.addSlide({ masterName: 'CONTENU', sectionTitle: 'Introduction' });
  surtitre(s, 'Introduction · fil conducteur', INK); fil(s, 0);
  s.addText('Le grand schéma, fil conducteur', { placeholder: 'title' });
  const noeuds = [['Réalité', INK, BLANC], ['Données', INK, BLANC], ['Données à référence spatiale', BLEU, BLEUP], ['Exploitation dans un SIG', VIO, VIOP], ['Information', ROUGE, ROUGEP]];
  noeuds.forEach(([t, c, f], i) => {
    const x = 0.6 + i * 2.5, larg = 2.0, coeur = i === 2 || i === 3;
    s.addShape(pres.shapes.ROUNDED_RECTANGLE, { x, y: 3.0, w: larg, h: 1.2, fill: { color: coeur ? c : f }, line: { color: c, width: coeur ? 0 : 1.75 }, rectRadius: 0.12 });
    T(s, t, { x: x + 0.1, y: 3.0, w: larg - 0.2, h: 1.2, fontSize: 15, bold: true, color: coeur ? BLANC : c, align: 'center', valign: 'middle' });
    if (i < 4) {
      const [nom, n] = ETAPES[i];
      trait(s, x + larg + 0.04, 3.6, x + 2.46, 3.6, { color: TON[n], width: 2, fleche: true });
      rond(s, n, x + 2.06, 3.43, 0.34, TON[n], BLANC, 12);
      T(s, nom, { x: x + 1.65, y: 4.35, w: 1.2, h: 0.7, fontSize: 11, bold: true, color: TON[n], align: 'center' });
    }
  });
  trait(s, 5.6, 2.65, 10.1, 2.65, { color: INK, width: 1.25 }); trait(s, 5.6, 2.65, 5.6, 2.85, { color: INK, width: 1.25 }); trait(s, 10.1, 2.65, 10.1, 2.85, { color: INK, width: 1.25 });
  T(s, 'LE CŒUR DE LA SÉANCE', { x: 6.35, y: 2.25, w: 3.0, h: 0.3, fontSize: 11.5, bold: true, color: INK, align: 'center', charSpacing: 1.5 });
  boite(s, 0.6, 5.45, 12.15, 0.95, SURF);
  T(s, [{ text: 'Une version simplifiée du processus général. ', options: { bold: true } }, { text: 'Il reste visible tout au long du cours ; on zoome successivement sur chaque étape (en haut à droite).' }], { x: 0.85, y: 5.45, w: 11.7, h: 0.95, fontSize: 15, valign: 'middle' });
  notes(s, 'transition, 2 à 3 s', '(Sans texte : montrer le grand schéma, version simplifiée du processus général. Les deux blocs colorés, les données à référence spatiale et leur exploitation dans un SIG, sont le cœur de la séance. Il reste visible en haut à droite de chaque diapositive.)');

  // ════════════ 5 · section 1 : réalité, abstraction, acquisition
  pres.addSection({ title: '1 · De la réalité aux données' });
  s = pres.addSlide({ masterName: 'CONTENU', sectionTitle: '1 · De la réalité aux données' });
  surtitre(s, '1 · De la réalité aux données', INK); fil(s, 1);
  s.addText('Réalité, abstraction, acquisition', { placeholder: 'title' });
  await question(s, '« Avons-nous besoin de tout représenter ? »');
  const col = (x, titre, def) => { boite(s, x, 2.05, 3.95, 4.7, SURF); T(s, titre, { x: x + 0.3, y: 2.25, w: 3.4, h: 0.45, fontSize: 20, bold: true }); T(s, def, { x: x + 0.3, y: 2.75, w: 3.4, h: 0.95, fontSize: 12.5, color: GRIS }); };
  col(0.6, 'Réalité', 'Les objets, phénomènes et relations qui existent indépendamment de leur représentation.');
  s.addImage({ path: img('frontenac-Dq72NKGc.jpg'), x: 0.9, y: 3.7, w: 3.35, h: 1.7, sizing: { type: 'cover', w: 3.35, h: 1.7 } });
  T(s, 'Bâtiments, rues, arbres, personnes…', { x: 0.9, y: 5.55, w: 3.35, h: 0.8, fontSize: 13 });
  credit(s, 'Photo : Allen McGregor, CC BY 2.0', 0.9, 6.38, 3.35);
  col(4.69, 'Abstraction', 'Sélectionner les éléments pertinents selon l’objectif.');
  await ic(s, 'TbCheck', 4.99, 3.78, 0.32, VERT);
  T(s, [{ text: 'On retient', options: { bold: true, breakLine: true } }, { text: 'les commerces, le terrain scolaire, les voies publiques' }], { x: 5.4, y: 3.75, w: 3.0, h: 1.3, fontSize: 13 });
  await ic(s, 'TbX', 4.99, 5.22, 0.32, ROUGE);
  T(s, [{ text: 'On écarte', options: { bold: true, breakLine: true } }, { text: 'la couleur des bâtiments, le nombre d’élèves, les matériaux' }], { x: 5.4, y: 5.19, w: 3.0, h: 1.2, fontSize: 13 });
  col(8.78, 'Acquisition', 'Obtenir l’information par observation, mesure ou collecte.');
  s.addImage({ path: img('gnss-CUUqMEdc.jpg'), x: 9.08, y: 3.7, w: 3.35, h: 1.7, sizing: { type: 'cover', w: 3.35, h: 1.7 } });
  T(s, 'Relevés GNSS · données cadastrales · données municipales', { x: 9.08, y: 5.55, w: 3.35, h: 0.8, fontSize: 13 });
  credit(s, 'Photo : SweetCanadianMullet, CC BY 4.0', 9.08, 6.38, 3.35);
  notes(s, '0:45 – 1:20', '« Commençons par notre quartier. Dans la réalité, il existe une multitude d’éléments : des bâtiments, des rues, des arbres, des personnes…\n\nAvons-nous besoin de tout représenter ?\n\nNon. Nous sélectionnons les éléments pertinents : les commerces, le terrain scolaire et les voies publiques. C’est ce qu’on appelle l’abstraction.\n\nNous procédons ensuite à l’acquisition de l’information, par exemple à partir de relevés GNSS, de données cadastrales ou municipales. »');

  // ════════════ 6 · information → donnée
  s = pres.addSlide({ masterName: 'CONTENU', sectionTitle: '1 · De la réalité aux données' });
  surtitre(s, '1 · De la réalité aux données', INK); fil(s, 1);
  s.addText('De l’information à la donnée', { placeholder: 'title' });
  await question(s, '« Comment rendre cette information exploitable ? »');
  boite(s, 0.6, 2.05, 5.45, 2.55, ROUGEP);
  T(s, 'INFORMATION', { x: 0.9, y: 2.25, w: 5, h: 0.3, fontSize: 11.5, bold: true, color: ROUGE, charSpacing: 1.5 });
  T(s, 'Ce commerce possède une superficie de 200 m².', { x: 0.9, y: 2.65, w: 4.9, h: 1.2, fontSize: 22, bold: true });
  T(s, 'Contenu porteur de sens dans un contexte donné.', { x: 0.9, y: 3.95, w: 4.9, h: 0.5, fontSize: 12.5, color: GRIS });
  trait(s, 6.15, 3.32, 6.95, 3.32, { color: INK, width: 2.5, fleche: true });
  T(s, 'formaliser et encoder', { x: 5.95, y: 3.45, w: 1.2, h: 0.5, fontSize: 10, color: GRIS, align: 'center' });
  boite(s, 7.05, 2.05, 5.7, 2.55, SURF);
  T(s, 'DONNÉE', { x: 7.35, y: 2.25, w: 5, h: 0.3, fontSize: 11.5, bold: true, color: INK, charSpacing: 1.5 });
  T(s, [{ text: 'superficie = 200', options: { breakLine: true } }, { text: 'unité = m²' }], { x: 7.35, y: 2.65, w: 5.1, h: 1.2, fontSize: 26, bold: true, fontFace: 'Courier New' });
  T(s, 'Représentation conventionnelle de l’information, qui permet son stockage et son traitement.', { x: 7.35, y: 3.95, w: 5.1, h: 0.5, fontSize: 12.5, color: GRIS });
  boite(s, 0.6, 4.95, 12.15, 1.75, BLEUP);
  await ic(s, 'TbMapPinOff', 0.9, 5.35, 0.6, BLEU);
  T(s, [{ text: '« Est-ce que je sais où il se trouve ? »', options: { bold: true, italic: true, breakLine: true } }, { text: 'Non : il manque une composante essentielle, ', options: {} }, { text: 'sa référence spatiale.', options: { bold: true, color: BLEU } }], { x: 1.75, y: 4.95, w: 10.8, h: 1.75, fontSize: 18, valign: 'middle', paraSpaceAfter: 4 });
  notes(s, '1:20 – 1:45', '« Cette information doit être formalisée et encodée pour devenir une donnée exploitable. »\n\n(Montrer : « Ce commerce possède une superficie de 200 m² » → superficie = 200, unité = m².)\n\n« Une donnée est donc une représentation conventionnelle de l’information, permettant notamment son stockage et son traitement.\n\nMais maintenant que je connais la superficie du commerce, est-ce que je sais où il se trouve ?\n\nNon. Il nous manque une composante essentielle : sa référence spatiale. »');

  // ════════════ 7 · section 2 A : ce que chaque référence ajoute
  pres.addSection({ title: '2 · Des données aux DRS' });
  s = pres.addSlide({ masterName: 'CONTENU', sectionTitle: '2 · Des données aux DRS' });
  surtitre(s, '2 · Des données aux données à référence spatiale · section principale', BLEU); fil(s, 2);
  s.addText('Qu’est-ce qu’une référence spatiale ?', { placeholder: 'title' });
  await question(s, '« 100 : que représente cette donnée ? »');
  const marches = [
    ['100', 'Valeur numérique', INK, true], ['100 m', 'Unité de mesure', INK, true], ['100 m vers le nord', 'Direction', BLEU, true], ['100 m au nord du point A', 'Repère spatial relatif', BLEU, true],
    ['100 m au nord du point A géoréférencé', 'Ancrage géographique', BLEU, true], ['…le 28 novembre 2026', 'Référence temporelle', VERT, false], ['Commerce A, à cette position', 'Identification et contenu', GRIS, false],
  ];
  marches.forEach(([v, e, c, dit], i) => {
    const y = 2.0 + i * 0.64, x = 0.6 + i * 0.32;
    boite(s, x, y, 4.75, 0.54, dit ? (c === BLEU ? BLEUP : SURF) : BLANC, dit ? {} : { line: { color: 'D6D2C8', width: 1, dashType: 'dash' } });
    T(s, v, { x: x + 0.18, y, w: 4.5, h: 0.54, fontSize: 15, bold: dit, color: dit ? INK : GRIS, valign: 'middle' });
    T(s, e, { x: x + 4.9, y, w: 9.8 - (x + 4.9), h: 0.54, fontSize: 13, color: c, bold: dit && c !== INK, valign: 'middle' });
  });
  boite(s, 10.0, 2.0, 2.75, 4.4, SURF);
  T(s, [{ text: 'En ajoutant des références,', options: { bold: true, breakLine: true } }, { text: 'on interprète la valeur, puis on la rattache à une localisation.', options: { breakLine: true } }, { text: ' ', options: { breakLine: true } }, { text: 'En pointillé : d’autres références possibles, combinables (le temps, l’identification).', options: { color: GRIS, fontSize: 12 } }], { x: 10.2, y: 2.2, w: 2.35, h: 4.0, fontSize: 14 });
  notes(s, '1:45 – 2:20', '« Prenons une donnée très simple : 100. Que représente-t-elle ? Pour l’instant, nous ne le savons pas. »\n\n(Montrer la progression : 100 → 100 m → 100 m vers le nord → 100 m au nord du point A → point A géoréférencé.)\n\n« En ajoutant progressivement des références, nous pouvons interpréter cette valeur, puis la rattacher à une localisation. »\n\n(Les lignes en pointillé, temps et identification, restent en appui visuel : mention rapide ou aucune.)');

  // ════════════ 8 · définition des DRS, propriété spatiale ≠ référence spatiale
  s = pres.addSlide({ masterName: 'CONTENU', sectionTitle: '2 · Des données aux DRS' });
  surtitre(s, '2 · Des données aux données à référence spatiale', BLEU); fil(s, 2);
  s.addText('Donnée à référence spatiale', { placeholder: 'title' });
  boite(s, 0.6, 1.95, 5.2, 2.2, BLEU);
  T(s, 'DONNÉE À RÉFÉRENCE SPATIALE (DRS)', { x: 0.9, y: 2.15, w: 4.7, h: 0.3, fontSize: 11.5, bold: true, color: 'DCE4FA', charSpacing: 1 });
  T(s, 'Donnée dont la localisation est définie, directement ou indirectement, dans un espace de référence.', { x: 0.9, y: 2.52, w: 4.7, h: 1.5, fontSize: 18, bold: true, color: BLANC });
  boite(s, 0.6, 4.3, 5.2, 1.5, BLEUP);
  T(s, 'DONNÉE GÉOGRAPHIQUE', { x: 0.9, y: 4.45, w: 4.7, h: 0.3, fontSize: 11.5, bold: true, color: BLEU, charSpacing: 1 });
  T(s, 'Une DRS dont l’espace de référence est rattaché à la Terre.', { x: 0.9, y: 4.8, w: 4.7, h: 0.9, fontSize: 16, bold: true, color: BLEU });
  const oui = { text: 'Oui', options: { bold: true, color: BLEU, align: 'center' } }, non = { text: 'Non', options: { bold: true, color: ROUGE, align: 'center' } };
  s.addTable([
    [{ text: 'Donnée', options: { bold: true } }, { text: 'Propriété spatiale', options: { bold: true, align: 'center' } }, { text: 'Localisation', options: { bold: true, align: 'center' } }],
    [{ text: 'Commerce de 200 m²', options: { bold: true } }, oui, non],
    [{ text: 'Route de 300 m de longueur' }, oui, non],
    [{ text: 'Commerce situé à une adresse' }, oui, oui],
    [{ text: 'Commerce localisé par des coordonnées' }, oui, oui],
  ], { x: 6.15, y: 1.95, w: 6.6, colW: [3.6, 1.5, 1.5], fontSize: 14, rowH: 0.62, valign: 'middle', border: { type: 'solid', pt: 0.75, color: 'D6D2C8' }, margin: [0.06, 0.12, 0.06, 0.12] });
  boite(s, 6.15, 5.3, 6.6, 1.4, SURF);
  T(s, [{ text: 'Attention : ', options: { bold: true, color: ROUGE } }, { text: '200 m² décrit une propriété spatiale, mais ne localise pas le commerce. Son adresse ou ses coordonnées, oui.' }], { x: 6.4, y: 5.3, w: 6.15, h: 1.4, fontSize: 15, valign: 'middle' });
  notes(s, '2:20 – 2:50', '« Une donnée à référence spatiale est une donnée dont la localisation est définie, directement ou indirectement, dans un espace de référence. Lorsque cet espace est rattaché à la Terre, on parle de donnée géographique.\n\nAttention : une superficie de 200 mètres carrés décrit une propriété spatiale, mais ne localise pas le commerce. Son adresse ou ses coordonnées, en revanche, permettent de le situer. »');

  // ════════════ 9 · section 2 B : référencer, SCR
  s = pres.addSlide({ masterName: 'CONTENU', sectionTitle: '2 · Des données aux DRS' });
  surtitre(s, '2 · Des données aux données à référence spatiale', BLEU); fil(s, 2);
  s.addText('Comment référencer une donnée ?', { placeholder: 'title' });
  const modes = [['TbCurrentLocation', 'Des coordonnées', 'Position du commerce mesurée par GNSS'], ['TbTag', 'Une adresse', 'L’adresse civique du commerce'], ['TbLayoutGrid', 'Un numéro de lot', 'L’identifiant cadastral du terrain scolaire'], ['TbRoad', 'Une position le long d’une route', 'Le référencement linéaire']];
  for (let i = 0; i < 4; i++) {
    const [nm, t, e] = modes[i], x = 0.6 + i * 3.08;
    boite(s, x, 1.95, 2.92, 2.6, BLEUP);
    s.addShape(pres.shapes.OVAL, { x: x + 0.3, y: 2.2, w: 0.75, h: 0.75, fill: { color: BLEU }, line: { color: BLEU, width: 0 } });
    await ic(s, nm, x + 0.44, 2.34, 0.47, BLANC);
    T(s, t, { x: x + 0.3, y: 3.1, w: 2.4, h: 0.65, fontSize: 16, bold: true, color: BLEU });
    T(s, e, { x: x + 0.3, y: 3.78, w: 2.4, h: 0.65, fontSize: 13, color: INK });
  }
  boite(s, 0.6, 4.8, 12.15, 1.9, INK);
  T(s, '« Deux coordonnées X et Y suffisent-elles pour situer le commerce ? »', { x: 0.95, y: 4.98, w: 6.9, h: 0.75, fontSize: 16, bold: true, italic: true, color: 'CFCAC0' });
  T(s, [{ text: 'Il faut le système de coordonnées de référence (SCR) ', options: { bold: true } }, { text: 'pour interpréter correctement ces coordonnées.' }], { x: 0.95, y: 5.72, w: 6.9, h: 0.85, fontSize: 16, color: BLANC });
  T(s, [{ text: 'X = ?   Y = ?', options: { fontFace: 'Courier New', bold: true, fontSize: 26, breakLine: true } }, { text: 'sans leur système : impossible de situer ni de comparer', options: { fontSize: 13 } }], { x: 8.2, y: 5.05, w: 4.35, h: 1.45, color: BLANC });
  notes(s, '2:50 – 3:15', '« Plusieurs méthodes sont possibles : des coordonnées, une adresse, un numéro de lot cadastral ou encore une position le long d’une route.\n\nToutefois, si je vous donne uniquement deux coordonnées X et Y, pouvez-vous nécessairement situer le commerce ?\n\nIl faut connaître le système de coordonnées de référence, qui permet d’interpréter correctement ces coordonnées. »');

  // ════════════ 10 · section 2 C : représenter (vectoriel, matriciel)
  s = pres.addSlide({ masterName: 'CONTENU', sectionTitle: '2 · Des données aux DRS' });
  surtitre(s, '2 · Des données aux données à référence spatiale', BLEU); fil(s, 2);
  s.addText('Comment représenter cette réalité ?', { placeholder: 'title' });
  const formes = [['Points', 'Emplacements commerciaux'], ['Lignes', 'Réseau de voies publiques'], ['Polygones', 'Terrain de l’école'], ['Raster', 'Image aérienne']];
  formes.forEach(([t, d], i) => {
    const x = 0.6 + i * 3.08, mat = i === 3;
    boite(s, x, 1.95, 2.92, 3.25, mat ? SURF : BLEUP);
    T(s, t, { x: x + 0.3, y: 2.12, w: 2.4, h: 0.45, fontSize: 20, bold: true, color: mat ? INK : BLEU });
    T(s, d, { x: x + 0.3, y: 2.57, w: 2.4, h: 0.4, fontSize: 13.5 });
    const cx = x + 0.3, cy = 3.15;
    if (i === 0) [[0.5, 0.5], [1.4, 0.25], [1.9, 1.15], [0.9, 1.35]].forEach(([dx, dy]) => s.addShape(pres.shapes.OVAL, { x: cx + dx, y: cy + dy, w: 0.26, h: 0.26, fill: { color: INK }, line: { color: INK, width: 0 } }));
    if (i === 1) { trait(s, cx + 0.2, cy + 1.6, cx + 0.9, cy + 0.6, { color: INK, width: 3 }); trait(s, cx + 0.9, cy + 0.6, cx + 1.6, cy + 1.1, { color: INK, width: 3 }); trait(s, cx + 1.6, cy + 1.1, cx + 2.25, cy + 0.2, { color: INK, width: 3 }); trait(s, cx + 0.9, cy + 0.6, cx + 1.1, cy + 0.05, { color: INK, width: 3 }); }
    if (i === 2) s.addShape(pres.shapes.PENTAGON, { x: cx + 0.35, y: cy + 0.2, w: 1.7, h: 1.4, fill: { color: BLANC }, line: { color: BLEU, width: 2.5 } });
    if (i === 3) {
      s.addImage({ path: img('ville-s2-D4Ggpz4s.jpg'), x: cx, y: cy, w: 2.32, h: 1.7, sizing: { type: 'cover', w: 2.32, h: 1.7 } });
      for (let k = 1; k < 7; k++) trait(s, cx + k * 0.331, cy, cx + k * 0.331, cy + 1.7, { color: BLANC, width: 0.5 });
      for (let k = 1; k < 5; k++) trait(s, cx, cy + k * 0.34, cx + 2.32, cy + k * 0.34, { color: BLANC, width: 0.5 });
    }
  });
  credit(s, 'Image Sentinel-2 : EOX IT Services, données Copernicus, CC BY 4.0', 6.75, 5.22, 6.0);
  boite(s, 0.6, 5.55, 9.0, 1.15, BLEU);
  T(s, [{ text: 'Vectoriel : ', options: { bold: true } }, { text: 'point · ligne · polygone, avec des attributs descriptifs' }], { x: 0.9, y: 5.55, w: 8.5, h: 1.15, fontSize: 17, color: BLANC, valign: 'middle' });
  boite(s, 9.75, 5.55, 3.0, 1.15, INK);
  T(s, [{ text: 'Matriciel : ', options: { bold: true } }, { text: 'grille de cellules' }], { x: 9.95, y: 5.55, w: 2.7, h: 1.15, fontSize: 16, color: BLANC, valign: 'middle' });
  notes(s, '3:15 – 3:40', '« Maintenant que nous pouvons localiser nos éléments, comment allons-nous les représenter ? »\n\n(Points : emplacements commerciaux. Lignes : réseau de voies publiques. Polygones : terrain de l’école. Raster : image aérienne.)\n\n« Le modèle vectoriel représente notamment les entités par des géométries auxquelles sont associés des attributs descriptifs. Le modèle matriciel représente l’espace par une grille de cellules contenant des valeurs. »');

  // ════════════ 11 · une même école, trois représentations
  s = pres.addSlide({ masterName: 'CONTENU', sectionTitle: '2 · Des données aux DRS' });
  surtitre(s, '2 · Des données aux données à référence spatiale', BLEU); fil(s, 2);
  s.addText('Une même école, trois représentations', { placeholder: 'title' });
  await question(s, '« Laquelle de ces représentations convient à notre mandat ? »');
  const reps = [['Un point', 'la position de l’établissement'], ['Le polygone du bâtiment', 'son emprise au sol'], ['Le polygone du terrain', 'ses limites : celles que vise la loi']];
  reps.forEach(([t, d], i) => {
    const x = 0.6 + i * 4.1, bon = i === 2;
    boite(s, x, 2.05, 3.85, 3.2, bon ? BLEUP : SURF, bon ? { line: { color: BLEU, width: 2.5 } } : {});
    s.addShape(pres.shapes.RECTANGLE, { x: x + 0.55, y: 2.3, w: 2.75, h: 1.8, fill: { color: BLANC }, line: { color: bon ? BLEU : 'C9C5BC', width: bon ? 2.5 : 1, dashType: bon ? 'solid' : 'dash' } });
    if (i === 0) s.addShape(pres.shapes.OVAL, { x: x + 1.78, y: 3.05, w: 0.3, h: 0.3, fill: { color: INK }, line: { color: INK, width: 0 } });
    if (i >= 1) { s.addShape(pres.shapes.RECTANGLE, { x: x + 1.25, y: 2.75, w: 1.35, h: 0.55, fill: { color: i === 1 ? INK : BATI }, line: { color: i === 1 ? INK : BATI, width: 0 } }); s.addShape(pres.shapes.RECTANGLE, { x: x + 1.25, y: 3.3, w: 0.5, h: 0.5, fill: { color: i === 1 ? INK : BATI }, line: { color: i === 1 ? INK : BATI, width: 0 } }); }
    T(s, t, { x: x + 0.3, y: 4.25, w: 3.3, h: 0.4, fontSize: 16, bold: true, color: bon ? BLEU : INK });
    T(s, d, { x: x + 0.3, y: 4.65, w: 3.3, h: 0.55, fontSize: 13, color: GRIS });
  });
  await ic(s, 'TbCheck', 11.95, 2.2, 0.5, BLEU);
  boite(s, 0.6, 5.5, 12.15, 1.2, SURF);
  T(s, [{ text: 'Le choix de la représentation dépend de l’exploitation envisagée.', options: { bold: true } }], { x: 0.9, y: 5.5, w: 11.6, h: 1.2, fontSize: 18, valign: 'middle' });
  notes(s, '3:40 – 4:00', '« Une même école peut être représentée de plusieurs façons. »\n\n« Laquelle de ces représentations convient à notre mandat ?\n\nLe polygone du terrain, puisque la loi fait référence à ses limites.\n\nLe choix de la représentation dépend donc de l’exploitation envisagée. »');

  // ════════════ 12 · quatre axes, puis transition vers le SIG
  s = pres.addSlide({ masterName: 'CONTENU', sectionTitle: '2 · Des données aux DRS' });
  surtitre(s, '2 · Des données aux données à référence spatiale', BLEU); fil(s, 2);
  s.addText('Bien caractériser nos données', { placeholder: 'title' });
  s.addText('Donnée\nun commerce', { isTextBox: true, shape: pres.shapes.OVAL, x: 5.6, y: 2.75, w: 2.15, h: 1.8, fill: { color: INK }, line: { color: INK, width: 0 }, color: BLANC, bold: true, fontSize: 16, align: 'center', valign: 'middle', margin: 0 });
  [['Contenu', 'Que représente-t-elle ?', 'Un commerce', 0.6, 1.95, INK], ['Référencement', 'Selon quels repères ?', 'Coordonnées, unité, date', 8.15, 1.95, BLEU], ['Représentation', 'Sous quelle forme ?', 'Point, tableau, polygone', 0.6, 3.75, INK], ['Documentation', 'Que sait-on d’elle ?', 'Source, précision', 8.15, 3.75, INK]].forEach(([t, q, e, x, y, c]) => {
    boite(s, x, y, 4.6, 1.6, c === BLEU ? BLEUP : SURF);
    T(s, t, { x: x + 0.3, y: y + 0.15, w: 4.0, h: 0.45, fontSize: 19, bold: true, color: c });
    T(s, q, { x: x + 0.3, y: y + 0.62, w: 4.0, h: 0.38, fontSize: 13.5, italic: true, color: GRIS });
    T(s, e, { x: x + 0.3, y: y + 1.0, w: 4.0, h: 0.45, fontSize: 15 });
  });
  trait(s, 5.2, 2.75, 5.75, 3.1, { color: PALE }); trait(s, 8.15, 2.75, 7.6, 3.1, { color: PALE }); trait(s, 5.2, 4.55, 5.75, 4.2, { color: PALE }); trait(s, 8.15, 4.55, 7.6, 4.2, { color: PALE });
  boite(s, 0.6, 5.6, 12.15, 1.1, VIOP);
  await ic(s, 'TbArrowRight', 0.85, 5.9, 0.5, VIO);
  T(s, [{ text: 'Nous pouvons maintenant localiser nos éléments. ', options: { bold: true } }, { text: 'Voyons comment les mettre en relation.', options: { bold: true, color: VIO } }], { x: 1.55, y: 5.6, w: 11.0, h: 1.1, fontSize: 18, valign: 'middle' });
  notes(s, '4:00 – 4:15', '« Finalement, pour bien caractériser nos données, nous devons connaître leur contenu, leur référencement, leur représentation et leur documentation, notamment leur source et leur précision.\n\nNous pouvons maintenant localiser nos éléments. Voyons comment les mettre en relation. »');

  // ════════════ 13 · section 3 : tableur ou SIG
  pres.addSection({ title: '3 · Exploitation dans un SIG' });
  s = pres.addSlide({ masterName: 'CONTENU', sectionTitle: '3 · Exploitation dans un SIG' });
  surtitre(s, '3 · L’exploitation des données à référence spatiale dans un SIG', VIO); fil(s, 3);
  s.addText('Pourquoi un SIG ?', { placeholder: 'title' });
  await question(s, '« Pourquoi ne pas simplement utiliser Excel ? »');
  boite(s, 0.6, 2.05, 5.9, 3.0, SURF);
  await ic(s, 'TbTable', 0.9, 2.3, 0.6, GRIS);
  T(s, 'Un tableau Excel', { x: 1.65, y: 2.35, w: 4.5, h: 0.5, fontSize: 20, bold: true, color: GRIS });
  T(s, 'peut contenir les coordonnées de nos commerces.', { x: 0.9, y: 3.15, w: 5.3, h: 0.9, fontSize: 18 });
  s.addTable([[{ text: 'commerce', options: { bold: true } }, { text: 'X', options: { bold: true } }, { text: 'Y', options: { bold: true } }], [{ text: 'A' }, { text: '…' }, { text: '…' }], [{ text: 'B' }, { text: '…' }, { text: '…' }]], { x: 0.9, y: 4.0, w: 3.6, colW: [1.6, 1.0, 1.0], fontSize: 11, rowH: 0.28, fontFace: 'Courier New', border: { type: 'solid', pt: 0.5, color: 'C9C5BC' }, fill: { color: BLANC }, margin: [0.02, 0.06, 0.02, 0.06] });
  boite(s, 6.85, 2.05, 5.9, 3.0, VIO);
  await ic(s, 'TbStack2', 7.15, 2.3, 0.6, BLANC);
  T(s, 'Un SIG', { x: 7.9, y: 2.35, w: 4.5, h: 0.5, fontSize: 20, bold: true, color: BLANC });
  T(s, [{ text: 'gérer', options: { breakLine: true } }, { text: 'intégrer', options: { breakLine: true } }, { text: 'interroger', options: { breakLine: true } }, { text: 'analyser', options: { breakLine: true } }, { text: 'représenter' }], { x: 7.15, y: 3.05, w: 2.6, h: 1.9, fontSize: 17, bold: true, color: BLANC });
  T(s, 'des données géographiques', { x: 9.6, y: 3.9, w: 2.9, h: 0.6, fontSize: 15, italic: true, color: 'E6DDF2' });
  T(s, 'Contenir des coordonnées ≠ exploiter l’espace', { x: 0.6, y: 5.45, w: 12.15, h: 0.6, fontSize: 20, bold: true, color: VIO, align: 'center' });
  notes(s, '4:15 – 4:40', '« Un tableau Excel peut contenir les coordonnées de nos commerces. Alors, qu’est-ce qu’un SIG nous permet de faire de particulier ?\n\nUn SIG permet de gérer, d’intégrer, d’interroger, d’analyser et de représenter des données géographiques. »');

  // ════════════ 14 · intégrer trois jeux de données
  s = pres.addSlide({ masterName: 'CONTENU', sectionTitle: '3 · Exploitation dans un SIG' });
  surtitre(s, '3 · Exploitation dans un SIG', VIO); fil(s, 3);
  s.addText('Trois jeux, aucun identifiant commun', { placeholder: 'title' });
  const couches = [['Commerces', 'points · source 1', INK], ['Terrain scolaire', 'polygone · source 2', BLEU], ['Voies publiques', 'lignes · source 3', GRIS]];
  couches.forEach(([t, d, c], i) => {
    const y = 1.95 + i * 1.45;
    s.addShape(pres.shapes.PARALLELOGRAM, { x: 0.8, y, w: 4.6, h: 1.15, fill: { color: i === 1 ? BLEUP : SURF }, line: { color: c, width: 1.5 } });
    T(s, t, { x: 1.4, y: y + 0.2, w: 3.6, h: 0.42, fontSize: 17, bold: true, color: c });
    T(s, d, { x: 1.4, y: y + 0.62, w: 3.6, h: 0.35, fontSize: 12.5, color: GRIS });
  });
  trait(s, 5.75, 2.5, 5.75, 5.4, { color: VIO, width: 2.5 });
  [2.5, 3.95, 5.4].forEach((y) => trait(s, 5.55, y, 5.75, y, { color: VIO, width: 2.5 }));
  trait(s, 5.75, 3.95, 6.5, 3.95, { color: VIO, width: 2.5, fleche: true });
  boite(s, 6.65, 1.95, 6.1, 2.35, VIO);
  T(s, 'INTÉGRATION GRÂCE AU RÉFÉRENCEMENT SPATIAL', { x: 6.95, y: 2.12, w: 5.6, h: 0.3, fontSize: 11.5, bold: true, color: 'E6DDF2', charSpacing: 1 });
  T(s, 'Même sans identifiant commun, on les superpose, une fois leurs référentiels harmonisés.', { x: 6.95, y: 2.5, w: 5.6, h: 1.6, fontSize: 19, bold: true, color: BLANC });
  [['Structurer', 'géométries et attributs'], ['Harmoniser', 'les référentiels (SCR)'], ['Superposer', 'par la position']].forEach(([t, d], i) => {
    const x = 6.65 + i * 2.07;
    boite(s, x, 4.5, 1.96, 1.45, VIOP);
    rond(s, i + 1, x + 0.2, 4.68, 0.4, VIO, BLANC, 13);
    T(s, t, { x: x + 0.2, y: 5.12, w: 1.65, h: 0.35, fontSize: 14.5, bold: true, color: VIO });
    T(s, d, { x: x + 0.2, y: 5.47, w: 1.7, h: 0.42, fontSize: 11.5, color: GRIS });
  });
  T(s, 'Le seuil de 150 m, sans position, participe aussi à l’analyse.', { x: 6.65, y: 6.15, w: 6.1, h: 0.5, fontSize: 13, italic: true, color: GRIS });
  notes(s, '4:40 – 5:05', '« Nous avons ici trois jeux de données provenant potentiellement de trois sources différentes. »\n\n(Intégration de jeux de données distincts grâce à leur référencement spatial.)\n\n« Même sans identifiant commun, nous pouvons les superposer après avoir harmonisé leurs référentiels. »');

  // ════════════ 15 · relations spatiales ; à vol d'oiseau, la question
  s = pres.addSlide({ masterName: 'CONTENU', sectionTitle: '3 · Exploitation dans un SIG' });
  surtitre(s, '3 · Exploitation dans un SIG', VIO); fil(s, 3);
  s.addText('Revenons à notre mandat', { placeholder: 'title' });
  T(s, 'LE SIG EXPLOITE', { x: 0.6, y: 1.95, w: 5, h: 0.3, fontSize: 11.5, bold: true, color: VIO, charSpacing: 1.5 });
  [['TbMapPin', 'les positions'], ['TbRuler2', 'les distances'], ['TbArrowsJoin', 'les intersections'], ['TbFilter', 'l’inclusion'], ['TbRoute', 'la connectivité']].forEach(([nm, t], i) => {
    const y = 2.4 + i * 0.68;
    s.addShape(pres.shapes.OVAL, { x: 0.6, y, w: 0.5, h: 0.5, fill: { color: VIOP }, line: { color: VIOP, width: 0 } });
    T(s, t, { x: 1.25, y, w: 3.8, h: 0.5, fontSize: 17, bold: true, valign: 'middle' });
  });
  for (const [nm, i] of [['TbMapPin', 0], ['TbRuler2', 1], ['TbArrowsJoin', 2], ['TbFilter', 3], ['TbRoute', 4]]) await ic(s, nm, 0.7, 2.5 + i * 0.68, 0.3, VIO);
  carte(s, 6.95, 1.95, 1.0, { oiseau: true, etiquettes: false });
  const etq = (t, x, y, w, c) => T(s, t, { x: 6.95 + x, y: 1.95 + y, w, h: 0.26, fontSize: 10.5, bold: true, color: c, align: 'center', fill: { color: BLANC }, valign: 'middle' });
  etq('100 m', 1.92, 1.82, 0.62, GRIS); etq('100 m', 1.92, 2.82, 0.62, GRIS);
  T(s, 'Seuil : 150 m par voie publique. Schéma conceptuel, distances fictives, non à l’échelle.', { x: 6.95, y: 6.42, w: 5.8, h: 0.3, fontSize: 10.5, color: PALE });
  boite(s, 0.6, 5.95, 5.9, 0.75, INK);
  T(s, '« Devons-nous automatiquement exclure les deux ? »', { x: 0.8, y: 5.95, w: 5.6, h: 0.75, fontSize: 15, bold: true, italic: true, color: BLANC, valign: 'middle' });
  notes(s, '5:05 – 5:25', '« Le SIG permet ainsi d’exploiter leurs positions, leurs distances, leurs intersections, leurs relations d’inclusion et leur connectivité.\n\nRevenons à notre mandat. Nos deux commerces sont situés à 100 mètres du terrain scolaire à vol d’oiseau.\n\nDevons-nous automatiquement exclure les deux ? »');

  // ════════════ 16 · par les voies publiques : 120 et 240 m
  s = pres.addSlide({ masterName: 'CONTENU', sectionTitle: '3 · Exploitation dans un SIG' });
  surtitre(s, '3 · Exploitation dans un SIG', VIO); fil(s, 3);
  s.addText('Par les voies publiques', { placeholder: 'title' });
  [['A', '100 m', '120 m'], ['B', '100 m', '240 m']].forEach(([l, v, r], i) => {
    const y = 1.95 + i * 1.75;
    boite(s, 0.6, y, 5.9, 1.55, i === 0 ? SURF : VIOP);
    rond(s, l, 0.9, y + 0.47, 0.6, INK, BLANC, 18);
    T(s, [{ text: 'à vol d’oiseau', options: { fontSize: 12, color: GRIS, breakLine: true } }, { text: v, options: { fontSize: 22, bold: true, color: GRIS } }], { x: 1.75, y: y + 0.3, w: 1.6, h: 1.0 });
    trait(s, 3.35, y + 0.82, 3.85, y + 0.82, { color: VIO, width: 2.5, fleche: true });
    T(s, [{ text: 'par les voies publiques', options: { fontSize: 12, color: VIO, breakLine: true } }, { text: r, options: { fontSize: 32, bold: true, color: VIO } }], { x: 4.0, y: y + 0.22, w: 2.4, h: 1.15 });
  });
  boite(s, 0.6, 5.55, 5.9, 1.15, VIO);
  T(s, 'Localiser les éléments, mais aussi exploiter leurs relations dans l’espace.', { x: 0.85, y: 5.55, w: 5.45, h: 1.15, fontSize: 16, bold: true, color: BLANC, valign: 'middle' });
  carte(s, 6.95, 1.95, 1.0, { oiseau: true, reseau: true, etiquettes: false });
  const etq2 = (t, x, y, w, c) => T(s, t, { x: 6.95 + x, y: 1.95 + y, w, h: 0.26, fontSize: 10.5, bold: true, color: c, align: 'center', fill: { color: BLANC }, valign: 'middle' });
  etq2('A · 120 m', 2.9, 1.36, 1.05, VIO); etq2('B · 240 m', 3.2, 2.42, 1.05, VIO);
  T(s, [{ text: 'Tirets : à vol d’oiseau · ', options: { color: GRIS } }, { text: 'trait plein : par les voies publiques', options: { color: VIO, bold: true } }, { text: ' · distances fictives', options: { color: PALE } }], { x: 6.95, y: 6.42, w: 5.8, h: 0.3, fontSize: 10.5 });
  notes(s, '5:25 – 6:00', '« Non, puisque la réglementation fait référence au trajet par une voie publique.\n\nEn exploitant la géométrie et la connectivité du réseau, nous obtenons 120 mètres pour le commerce A et 240 mètres pour le commerce B.\n\nC’est précisément l’intérêt des données à référence spatiale : elles permettent non seulement de localiser les éléments, mais aussi d’exploiter leurs relations dans l’espace. »');

  // ════════════ 17 · section 4 : production d'information
  pres.addSection({ title: '4 · Production d’information' });
  s = pres.addSlide({ masterName: 'CONTENU', sectionTitle: '4 · Production d’information' });
  surtitre(s, '4 · De l’exploitation à la production d’information', ROUGE); fil(s, 4);
  s.addText('Des données dérivées à l’information', { placeholder: 'title' });
  await question(s, '« Qu’avons-nous obtenu ? »');
  const flux = [
    ['Données dérivées', 'les distances calculées et les itinéraires : de nouvelles données', INK, SURF],
    ['Information', 'interprétées par rapport au seuil de 150 m', ROUGE, ROUGEP],
    ['Réintégration', 'les résultats retournent dans notre SIG', INK, SURF],
  ];
  flux.forEach(([t, d, c, f], i) => {
    const x = 0.6 + i * 4.15;
    boite(s, x, 2.05, 3.85, 3.0, f);
    T(s, t, { x: x + 0.28, y: 2.22, w: 3.3, h: 0.45, fontSize: 19, bold: true, color: c });
    T(s, d, { x: x + 0.28, y: 2.7, w: 3.3, h: 0.8, fontSize: 14, color: GRIS });
    if (i < 2) trait(s, x + 3.88, 3.55, x + 4.12, 3.55, { color: ROUGE, width: 2.25, fleche: true });
  });
  T(s, '120 m · 240 m', { x: 0.88, y: 3.65, w: 3.3, h: 0.6, fontSize: 24, bold: true, color: INK });
  T(s, 'des lignes : elles-mêmes spatialement référencées', { x: 0.88, y: 4.3, w: 3.3, h: 0.6, fontSize: 12.5, color: GRIS });
  T(s, [{ text: 'Seul le commerce B', options: { bold: true, color: ROUGE, breakLine: true } }, { text: 'satisfait au critère étudié', options: { color: ROUGE } }], { x: 5.03, y: 3.6, w: 3.3, h: 0.9, fontSize: 18 });
  T(s, 'A · 120 m < 150 m · B · 240 m ≥ 150 m', { x: 5.03, y: 4.5, w: 3.3, h: 0.4, fontSize: 12.5, color: GRIS });
  T(s, 'par exemple, la distance ajoutée aux attributs des commerces', { x: 9.18, y: 3.65, w: 3.3, h: 0.9, fontSize: 14 });
  boite(s, 0.6, 5.3, 12.15, 1.4, INK);
  await ic(s, 'TbAlertTriangle', 0.9, 5.72, 0.55, 'F2C14E');
  T(s, [{ text: 'Qualité des données : ', options: { bold: true } }, { text: 'une limite incorrecte ou un réseau incomplet pourrait modifier les résultats.' }], { x: 1.65, y: 5.3, w: 10.9, h: 1.4, fontSize: 17, color: BLANC, valign: 'middle' });
  notes(s, '6:00 – 6:30', '« Les distances calculées et les itinéraires constituent de nouvelles données, appelées données dérivées.\n\nEn les interprétant par rapport au seuil réglementaire, nous produisons une information : seul le commerce B satisfait au critère étudié.\n\nCes résultats peuvent être réintégrés dans notre SIG.\n\nÉvidemment, leur validité dépend de la qualité de nos données initiales : une limite incorrecte ou un réseau incomplet pourrait modifier les résultats. »');

  // ════════════ 18 · conclusion et devoir
  pres.addSection({ title: 'Conclusion' });
  s = pres.addSlide({ masterName: 'FIN', sectionTitle: 'Conclusion' });
  s.addImage({ path: img('route-BmQmqv6q.jpg'), x: 8.4, y: 0, w: 4.933, h: 7.5, sizing: { type: 'cover', w: 4.933, h: 7.5 }, transparency: 35 });
  s.addText('RETENEZ DEUX CHOSES', { placeholder: 'title', charSpacing: 1.5 });
  [['Une donnée à référence spatiale permet de situer une représentation de la réalité dans l’espace.', 'B9C9F5', BLEU], ['Le SIG permet d’exploiter cette particularité pour mettre les données en relation et produire de nouvelles informations.', 'D8C8EE', VIO]].forEach(([t, c, f], i) => {
    const y = 1.35 + i * 1.5;
    rond(s, i + 1, 0.8, y + 0.08, 0.55, f, BLANC, 17);
    T(s, t, { x: 1.6, y, w: 6.4, h: 1.3, fontSize: 19, bold: true, color: c });
  });
  boite(s, 0.8, 4.55, 7.2, 2.15, '1F1F1F');
  T(s, 'POUR LE PROCHAIN COURS', { x: 1.1, y: 4.72, w: 6.6, h: 0.3, fontSize: 11.5, bold: true, color: 'F2C14E', charSpacing: 1.5 });
  T(s, 'Choisissez une situation professionnelle et identifiez :', { x: 1.1, y: 5.05, w: 6.6, h: 0.35, fontSize: 14.5, bold: true, color: BLANC });
  T(s, [{ text: 'les données à référence spatiale nécessaires', options: { bullet: true, breakLine: true } }, { text: 'leurs modes de référencement et leurs représentations', options: { bullet: true, breakLine: true } }, { text: 'une exploitation possible dans un SIG', options: { bullet: true } }], { x: 1.1, y: 5.45, w: 6.6, h: 1.15, fontSize: 13.5, color: BLANC, paraSpaceAfter: 3 });
  credit(s, 'Photo : Musidoz, CC BY-SA 3.0', 8.6, 7.05, 4.4, true);
  notes(s, '6:30 – 7:00', '« Pour conclure, retenez deux choses.\n\nUne donnée à référence spatiale permet de situer une représentation de la réalité dans l’espace. Le SIG permet d’exploiter cette particularité pour mettre les données en relation et produire de nouvelles informations.\n\nPour le prochain cours, choisissez une situation professionnelle et identifiez les données à référence spatiale nécessaires, leurs modes de référencement, leurs représentations et une exploitation possible dans un SIG. »');

  fs.mkdirSync(path.dirname(SORTIE), { recursive: true });
  await pres.writeFile({ fileName: SORTIE });
  const { applyTheme } = require(process.env.PPTX_SKILL + '/scripts/apply_theme.js');
  await applyTheme(SORTIE, THEME);
  console.log('écrit', SORTIE);
}
main().catch((e) => { console.error(e); process.exit(1); });
