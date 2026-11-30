/* Figures interactives du cours, toutes construites sur les données réelles de l'exemple. */
const nbsp=s=>String(s).replace(/ ([:;?!»%])/g,'\u00a0$1').replace(/« /g,'«\u00a0').replace(/(\d) (\d{3})/g,'$1\u00a0$2').replace(/(\d) (m²|m|km|s|min)(?![\wÀ-ÿ])/g,'$1\u00a0$2');
const fmt=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ');
const stepNav=(labels,label)=>`<nav class="pl-etapes" aria-label="${label}"><button type="button" class="pl-etapes__sens" data-d="-1" aria-label="Étape précédente">‹</button><ol style="grid-template-columns:repeat(${labels.length},minmax(0,1fr))">${labels.map((l,i)=>`<li><button type="button" data-i="${i}"><i>${i+1}</i><span>${l}</span></button></li>`).join('')}</ol><button type="button" class="pl-etapes__sens" data-d="1" aria-label="Étape suivante">›</button></nav>`;

/* Fig. 2.2 — Une valeur prend son sens (ramenée de la version précédente, appliquée au local C). */
function FigValeur(el,M){
 const I=M.inter, C=M.cand.C.p;              // intersection Beaubien / 16e, local C
 const S=[
  {l:'Une valeur',ph:'70',ty:'<b>Une valeur.</b> Un nombre, sans unité. Ce n\'est pas encore une donnée exploitable : soixante-dix quoi ?'},
  {l:'Une unité',ph:'70 mètres',ty:'<b>Une mesure.</b> Une longueur. On peut la comparer à 150 m, mais elle n\'a ni direction ni point de départ.'},
  {l:'Une direction',ph:'70 mètres vers le sud-ouest',ty:'<b>Une relation spatiale.</b> Une distance et une direction entre deux positions, dont aucune n\'est connue. Le même déplacement se dessine n\'importe où : les copies grises le satisfont toutes.'},
  {l:'Un repère',ph:'70 mètres au sud-ouest de l\'intersection de la rue Beaubien Est et de la 16e Avenue',ty:'<b>Une référence spatiale relative.</b> Rattachée à un repère identifiable, l\'intersection, la relation ne laisse plus qu\'une position.'},
  {l:'Un ancrage',ph:'L\'intersection est en X 298 294, Y 5 046 503 (NAD83 / MTM 8) : le point est donc en X 298 245, Y 5 046 452',ty:'<b>Une donnée géographique.</b> Le repère est lui-même rattaché à la Terre par un système de coordonnées de référence. On peut calculer les coordonnées du point.'},
  {l:'Une date',ph:'À cette position, en 2024',ty:'<b>Une donnée à référence spatiale et temporelle.</b> Ce qu\'on sait de cette position est vrai en 2024, pas forcément aujourd\'hui.'},
  {l:'Un contenu',ph:'Un local commercial vacant, au 3585, rue Beaubien Est, à cette position, en 2024',ty:'<b>Une entité géographique.</b> Un contenu, une position, une date : une donnée à référence spatiale complète. C\'est la fiche du local C dans l\'occupation commerciale 2024.'},
  {l:'Une question',ph:'Ce local peut-il accueillir une succursale de la SQDC ?',q:1,ty:'<b>Une information.</b> Mise en relation avec le terrain du Collège et les voies publiques, puis interprétée selon la loi, la donnée répond à une question.'}];
 const F=[['Valeur','70',0],['Unité','m',1],['Direction','sud-ouest (224°)',2,1],['Repère','Beaubien / 16e Avenue',3,1],['X (m)','298 245',4,1],['Y (m)','5 046 452',4,1],['Système','NAD83 / MTM 8',4,1],['Date','2024',5],['Contenu','local vacant',6],['Adresse','3585, rue Beaubien Est',6,1]];
 const dx=C[0]-I[0], dy=C[1]-I[1];
 const ghosts=[[250,312],[478,318],[436,428],[214,402],[505,462],[300,470],[392,300]];
 const arrow=(x,y,cls)=>`<line class="${cls}" x1="${x}" y1="${y}" x2="${x+dx}" y2="${y+dy}" marker-end="url(#fv-a-${cls.split(' ')[0]})"/>`;
 const grid=[298200,298300,298400].map(X=>`<line class="fv-grid" x1="${X-297930}" y1="270" x2="${X-297930}" y2="560"/><text class="fv-gt" x="${X-297930+3}" y="548">${fmt(X)}</text>`).join('')+[5046400,5046500].map(Y=>`<line class="fv-grid" x1="170" y1="${5046900-Y}" x2="540" y2="${5046900-Y}"/><text class="fv-gt" x="173" y="${5046900-Y-3}">${fmt(Y)}</text>`).join('');
 const route=M.path.C_CdR;
 const plan=`<svg viewBox="0 0 1000 520" role="img" aria-label="Hors du plan et plan du secteur : la valeur 70 gagne une unité, une direction, un repère, des coordonnées, une date et un contenu">
 <defs>${['fv-ghost','fv-main','fv-info'].map(c=>`<marker id="fv-a-${c}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" class="${c}-m"/></marker>`).join('')}</defs>
 <text class="pl-capitales-svg" x="0" y="14">Hors du plan</text>
 <line class="fv-sep" x1="300" y1="0" x2="300" y2="520"/>
 <text class="pl-capitales-svg" x="330" y="14">Le plan · secteur Beaubien / 16e Avenue</text>
 <g class="fv-hors">
  <text class="fv-val" x="150" y="${150}" text-anchor="middle">70</text>
  <g class="st1"><text class="fv-unit" x="150" y="150" text-anchor="middle">70 m</text><g transform="translate(86 190)"><path class="fv-bar" d="M0 0H128"/><path class="fv-tick" d="M0 -6V6M64 -4V4M128 -6V6"/><text class="fv-small" x="0" y="24" text-anchor="middle">0</text><text class="fv-small" x="128" y="24" text-anchor="middle">70 m</text></g></g>
  <g class="st2" transform="translate(150 300)"><circle class="fv-rose" r="44"/><path class="fv-tick" d="M0 -44V-36M0 44V36M-44 0H-36M44 0H36"/><text class="fv-small" y="-52" text-anchor="middle">N</text><line class="fv-main" x1="0" y1="0" x2="${(-30.4).toFixed(1)}" y2="32" marker-end="url(#fv-a-fv-main)"/><text class="fv-small" x="-40" y="58" text-anchor="middle">SO (224°)</text></g>
  <g class="st4" transform="translate(150 404)"><rect class="fv-badge" x="-92" y="-18" width="184" height="30" rx="6"/><text class="fv-badgetext" y="2" text-anchor="middle">NAD83 / MTM 8 · EPSG:32188</text></g>
  <g class="st5" transform="translate(30 470)"><path class="fv-bar thin" d="M0 0H240"/>${[2016,2018,2020,2022,2024,2026].map((y,i)=>`<path class="fv-tick" d="M${i*48} -4V4"/><text class="fv-small" x="${i*48}" y="20" text-anchor="middle">${y}</text>`).join('')}<circle class="fv-date" cx="192" cy="0" r="6"/><text class="fv-small strong" x="192" y="-12" text-anchor="middle">17 août 2024</text></g>
 </g>
 <svg x="330" y="26" width="670" height="494" viewBox="170 270 370 272" preserveAspectRatio="xMidYMid meet" class="fv-map">
  ${mpLayer(M,'bg')}${mpLayer(M,'row')}${mpLayer(M,'bld')}
  <g class="st4">${grid}</g>
  <g class="st7"><polygon class="fv-lotC" points="${mpPts(M.lot.CdR)}"/><polyline class="fv-route" points="${mpPts(route)}"/><text class="fv-infotext" x="${(C[0]+route[route.length-1][0])/2+18}" y="${(C[1]+route[route.length-1][1])/2+20}">23 m</text><text class="fv-lab" x="400" y="520">Terrain du Collège de Rosemont</text></g>
  ${mpLayer(M,'labels')}
  <g class="st2only">${ghosts.map(([x,y])=>arrow(x,y,'fv-ghost')).join('')}</g>
  <g class="st3">${arrow(I[0],I[1],'fv-main fv-arrow')}<path class="fv-rep" d="M${I[0]} ${I[1]-9}L${I[0]+8} ${I[1]+5}L${I[0]-8} ${I[1]+5}Z"/><text class="fv-lab" x="${I[0]+12}" y="${I[1]-6}">intersection Beaubien / 16e</text><text class="fv-len" x="${I[0]+dx/2+6}" y="${I[1]+dy/2-4}">70 m</text></g>
  <g class="st4"><text class="fv-coord" x="${I[0]+12}" y="${I[1]+10}">X 298 294 · Y 5 046 503</text><circle class="fv-pt" cx="${C[0]}" cy="${C[1]}" r="4.5"/><text class="fv-coord" x="${C[0]-8}" y="${C[1]+20}" text-anchor="end">X 298 245 · Y 5 046 452</text></g>
  <g class="st6"><circle class="fv-ent" cx="${C[0]}" cy="${C[1]}" r="8"/><text class="fv-ent-t" x="${C[0]}" y="${C[1]+4}" text-anchor="middle">C</text><text class="fv-lab strong" x="${C[0]-12}" y="${C[1]-10}" text-anchor="end">local vacant, 3585, rue Beaubien Est</text></g>
 </svg>
 </svg>`;
 el.innerHTML=`<div class="ch02-valeur fv" data-mode="exploration" data-etat="0"><div class="ch02-valeur__plan fv-plan">${plan}</div>${stepNav(S.map(s=>s.l),'États de la valeur 70')}<div class="ch02-valeur__fiche"><p class="pl-capitales fv-etat"></p><p class="ch02-valeur__phrase" aria-live="polite"></p><p class="fv-type"></p><div class="ch02-valeur__enregistrement"><p class="pl-capitales pl-gris">L'enregistrement</p><dl class="ch02-champs"></dl></div><p class="ch02-valeur__information"><span class="pl-capitales">Information</span> Non : par les voies publiques, le local est à 23 m du terrain du Collège de Rosemont, moins que 150 m.</p></div></div>`;
 const root=el.querySelector('.fv');let i=0;
 const render=()=>{
  root.dataset.etat=i;
  for(let k=0;k<S.length;k++)root.classList.toggle('s'+k,i>=k);
  root.classList.toggle('only2',i===2);
  root.querySelector('.fv-etat').textContent=`État ${i+1} / ${S.length} · ${S[i].l}`;
  const ph=root.querySelector('.ch02-valeur__phrase');ph.textContent=nbsp(S[i].ph);ph.toggleAttribute('data-question',!!S[i].q);
  root.querySelector('.fv-type').innerHTML=nbsp(S[i].ty);
  root.querySelector('.ch02-champs').innerHTML=F.filter(f=>f[2]<=i).map(f=>`<div${f[3]?' data-ton="reference"':''}${f[2]===i?' data-nouveau="true"':''}><dt>${f[0]}</dt><dd>${f[1]}</dd></div>`).join('');
  root.querySelector('.ch02-valeur__information').toggleAttribute('data-visible',i===S.length-1);
  root.querySelectorAll('.pl-etapes li button').forEach((b,k)=>{if(k===i)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');b.toggleAttribute('data-fait',k<i)});
  root.querySelector('[data-d="-1"]').disabled=i===0;root.querySelector('[data-d="1"]').disabled=i===S.length-1;
 };
 root.querySelector('.pl-etapes').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.d)i=Math.max(0,Math.min(S.length-1,i+ +b.dataset.d));else i=+b.dataset.i;render()});
 render();
 return {go:k=>{i=k;render()}};
}

/* Fig. 2.4 — Mêmes nombres, autre système (ramenée de la version précédente, appliquée au local C). */
function FigSCR(el,M){
 const C=M.cand.C.p;
 const SYS=[
  {k:'mtm8',n:'NAD83 / MTM fuseau 8',c:'EPSG:32188 · le système d\'origine',v:'local',pt:C,pos:'le local C, au 3585, rue Beaubien Est',ec:'0 m',coord:'X 298 245 · Y 5 046 452 (m)'},
  {k:'nad27',n:'NAD27 / MTM fuseau 8',c:'un ancien référentiel, même projection',v:'local',pt:[315.3,230.4],pos:'un point environ 220 m plus au nord, sur le terrain de l\'école secondaire',ec:'≈ 220 m',coord:'≈ X 298 245 · Y 5 046 234 (m), calcul approché',approx:1},
  {k:'mtm7',n:'NAD83 / MTM fuseau 7',c:'EPSG:32187 · le fuseau voisin, à l\'est',v:'region',ll:[45.5579,-70.5840],pos:'un point à 45,5579° N, 70,5840° O',ec:'234 km vers l\'est',coord:'X 64 037 · Y 5 051 077 (m), hors du fuseau'},
  {k:'utm18',n:'NAD83 / UTM fuseau 18 N',c:'EPSG:26918 · fuseaux de 6°',v:'region',ll:[45.5424,-77.5844],pos:'un point à 45,5424° N, 77,5844° O, en Ontario',ec:'312 km vers l\'ouest',coord:'E 610 517 · N 5 045 910 (m)'},
  {k:'deg',n:'Latitude et longitude',c:'EPSG:4269 · des degrés, pas des mètres',v:'none',pos:'aucune position : 5 046 452 ne peut pas être une latitude (au plus 90°)',ec:'impossible',coord:'45,55795° N · 73,58396° O (degrés)'}];
 // carte régionale : projection équirectangulaire simple
 const R={lo0:-79.2,lo1:-69.2,la0:44.4,la1:47.5,W:700,H:0};
 const kx=Math.cos(46*Math.PI/180),sc=R.W/((R.lo1-R.lo0)*kx);R.H=(R.la1-R.la0)*sc;
 const P=(la,lo)=>[((lo-R.lo0)*kx*sc),((R.la1-la)*sc)];
 const cities=[['Montréal',45.5017,-73.5673],['Québec',46.8139,-71.2080],['Sherbrooke',45.4042,-71.8929],['Trois-Rivières',46.3432,-72.5477],['Ottawa',45.4215,-75.6972]];
 const c0=P(45.5579,-73.5840);
 const band=(a,b,cls,lab)=>{const x0=P(0,a)[0],x1=P(0,b)[0];return `<g class="${cls}"><rect x="${x0}" y="0" width="${x1-x0}" height="${R.H}"/><text x="${(x0+x1)/2}" y="16" text-anchor="middle">${lab}</text></g>`};
 const region=`<g class="scr-region">
  <rect class="scr-bgr" x="0" y="0" width="${R.W}" height="${R.H}"/>
  ${band(-75,-72,'scr-z z8','MTM fuseau 8')}${band(-72,-69.2,'scr-z z7','MTM fuseau 7')}${band(-78,-75,'scr-z z9','MTM fuseau 9')}
  ${band(-78,-72,'scr-utm','UTM fuseau 18')}
  ${[45,46,47].map(la=>`<line class="scr-grat" x1="0" y1="${P(la,0)[1]}" x2="${R.W}" y2="${P(la,0)[1]}"/><text class="scr-gt" x="4" y="${P(la,0)[1]-4}">${la}° N</text>`).join('')}
  ${[-78,-76,-74,-72,-70].map(lo=>`<line class="scr-grat" x1="${P(0,lo)[0]}" y1="0" x2="${P(0,lo)[0]}" y2="${R.H}"/><text class="scr-gt" x="${P(0,lo)[0]+3}" y="${R.H-6}">${-lo}° O</text>`).join('')}
  ${cities.map(([n,la,lo])=>{const p=P(la,lo);return `<circle class="scr-city" cx="${p[0]}" cy="${p[1]}" r="3.5"/><text class="scr-ct" x="${p[0]+6}" y="${p[1]-6}">${n}</text>`}).join('')}
  ${SYS.filter(s=>s.ll).map(s=>{const p=P(...s.ll);return `<g class="scr-far" data-k="${s.k}"><line class="scr-ec" x1="${c0[0]}" y1="${c0[1]}" x2="${p[0]}" y2="${p[1]}"/><circle class="scr-ptfar" cx="${p[0]}" cy="${p[1]}" r="7"/><text class="scr-ect" x="${(c0[0]+p[0])/2}" y="${c0[1]+26}" text-anchor="middle">${s.ec}</text></g>`}).join('')}
  <circle class="scr-ptC" cx="${c0[0]}" cy="${c0[1]}" r="6"/><text class="scr-ct strong" x="${c0[0]}" y="${c0[1]+44}" text-anchor="middle">local C (Rosemont)</text>
 </g>`;
 const local=`<g class="scr-local">${mpLayer(M,'bg')}${mpLayer(M,'row')}${mpLayer(M,'bld')}${mpLayer(M,'lotsfaint')}${mpLayer(M,'labels')}
  <g class="scr-nad27"><line class="scr-ec" x1="${C[0]}" y1="${C[1]}" x2="315.3" y2="230.4"/><circle class="scr-ptfar" cx="315.3" cy="230.4" r="7"/><text class="scr-ect" x="328" y="${(C[1]+230.4)/2}">≈ 220 m</text></g>
  <circle class="scr-ptC" cx="${C[0]}" cy="${C[1]}" r="7"/><text class="scr-ct strong" x="${C[0]+12}" y="${C[1]+18}">local C</text>${mpLayer(M,'scale',{sx:110,sy:540})}</g>`;
 el.innerHTML=`<div class="scr" data-k="mtm8" data-garder="nombres">
  <div class="scr-plan"><svg class="scr-svg scr-v-local" viewBox="100 150 460 410" role="img" aria-label="Plan du secteur : position désignée par les nombres selon le système choisi">${local}</svg><svg class="scr-svg scr-v-region" viewBox="0 0 ${R.W} ${R.H.toFixed(0)}" role="img" aria-label="Sud du Québec : positions désignées par les mêmes nombres dans d'autres fuseaux">${region}</svg><p class="scr-none">Aucune position : les nombres ne peuvent pas être des degrés.</p></div>
  <div class="scr-panneau">
   <div class="scr-nombres"><p class="pl-capitales pl-gris">Les nombres enregistrés</p><p class="scr-big">X 298 245 · Y 5 046 452</p></div>
   <fieldset class="pl-choix"><legend class="pl-capitales">Les lire dans</legend><div class="scr-opts">${SYS.map(s=>`<button type="button" class="scr-opt" data-k="${s.k}" aria-pressed="false"><b>${s.n}</b><small>${s.c}</small></button>`).join('')}</div></fieldset>
   <fieldset class="pl-choix"><legend class="pl-capitales">En changeant de système, conserver</legend><div class="scr-garder"><button type="button" data-g="nombres" aria-pressed="true">les nombres</button><button type="button" data-g="position" aria-pressed="false">la position</button></div></fieldset>
   <dl class="scr-releve"></dl>
  </div></div>`;
 const root=el.querySelector('.scr');let k='mtm8',g='nombres';
 const render=()=>{
  const s=SYS.find(x=>x.k===k);root.dataset.k=k;root.dataset.garder=g;
  root.dataset.vue=g==='position'?'local':s.v;
  root.querySelectorAll('.scr-opt').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.k===k)));
  root.querySelectorAll('.scr-garder button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.g===g)));
  root.querySelectorAll('.scr-far').forEach(x=>x.style.display=x.dataset.k===k?'':'none');
  root.querySelector('.scr-releve').innerHTML=g==='nombres'
   ?`<div><dt>Lus dans</dt><dd>${s.n}</dd></div><div><dt>Position désignée</dt><dd class="${k==='mtm8'?'':'info'}">${nbsp(s.pos)}</dd></div><div><dt>Écart avec le local C</dt><dd class="${k==='mtm8'?'':'info'}">${nbsp(s.ec)}</dd></div>${s.approx?'<p class="scr-note">Calcul approché : la grille officielle de passage NAD27 → NAD83 de Ressources naturelles Canada n\'était pas disponible. L\'ordre de grandeur est sûr ; le chiffre exact demande la grille.</p>':''}`
   :`<div><dt>Même position, exprimée dans</dt><dd>${s.n}</dd></div><div><dt>Coordonnées du local C</dt><dd class="ref">${nbsp(s.coord)}</dd></div><p class="scr-note">La position ne bouge pas : ce sont les nombres qui changent.</p>`;
 };
 root.addEventListener('click',e=>{const o=e.target.closest('.scr-opt');if(o){k=o.dataset.k;render();return}const b=e.target.closest('[data-g]');if(b){g=b.dataset.g;render()}});
 render();
}

/* Fig. 2.5 — Une même réalité, trois représentations. */
function FigRep(el,M){
 const R=M.rep;const keys=['A','B','C'];
 const MODES=[{k:'pt',label:'Des points (ministère de l\'Éducation)'},{k:'bat',label:'Leurs bâtiments'},{k:'ter',label:'Leurs terrains'}];
 const rep=k=>{
  if(k==='pt')return ['E','C'].map(s=>`<path class="rp-pt rp-${s}" d="M${R.pt[s][0]} ${R.pt[s][1]-9}L${R.pt[s][0]+8} ${R.pt[s][1]+6}L${R.pt[s][0]-8} ${R.pt[s][1]+6}Z"/>`).join('');
  if(k==='bat')return ['E','C'].map(s=>R.bat[s].map(p=>`<polygon class="rp-bat rp-${s}" points="${mpPts(p)}"/>`).join('')).join('');
  return `<polygon class="rp-ter rp-E" points="${mpPts(M.lot.ESR)}"/><polygon class="rp-ter rp-C" points="${mpPts(M.lot.CdR)}"/>`;
 };
 const lines=k=>keys.map(c=>['E','C'].map(s=>{const a=M.cand[c].p,b=R.near[c][k][s],d=R.d[c][k][s];return `<line class="rp-l rp-${s} ${d>=150?'ok':'no'}" x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}"/>`}).join('')).join('');
 const groups=MODES.map(m=>`<g class="rp-g" data-r="${m.k}">${rep(m.k)}${lines(m.k)}</g>`).join('');
 el.classList.add('mp');
 el.innerHTML=`<div class="mp-ctl" role="group" aria-label="Représenter les deux établissements par">${MODES.map(m=>`<button type="button" data-m="${m.k}" aria-pressed="false">${m.label}</button>`).join('')}</div>
 <div class="rp-grid"><svg class="mp-svg" viewBox="40 100 560 520" role="img" aria-label="Les deux établissements représentés par des points, des bâtiments ou des terrains, et les distances à vol d'oiseau aux trois adresses">${mpLayer(M,'bg')}${mpLayer(M,'row')}${mpLayer(M,'bld')}${groups}${mpLayer(M,'labels')}${mpLayer(M,'cand')}${mpLayer(M,'scale',{sx:60,sy:606})}</svg>
 <div class="rp-side"><p class="pl-capitales pl-gris">Distances à vol d'oiseau</p><div class="pl-tableau-cadre"><table class="pl-tableau rp-tab"><thead><tr><th>Adresse</th><th class="pl-num">École</th><th class="pl-num">Collège</th></tr></thead><tbody></tbody></table></div><p class="rp-msg"></p></div></div>`;
 const set=k=>{
  el.dataset.mode=k;el.querySelectorAll('.mp-ctl button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.m===k)));
  el.querySelectorAll('.rp-g').forEach(g=>g.style.display=g.dataset.r===k?'':'none');
  el.querySelector('.rp-tab tbody').innerHTML=keys.map(c=>`<tr><td><b>${c}</b></td>${['E','C'].map(s=>{const d=R.d[c][k][s];return `<td class="pl-num ${d>=150?'ok':'no'}">${d}&nbsp;m</td>`}).join('')}</tr>`).join('');
  const n=keys.filter(c=>R.d[c][k].E>=150&&R.d[c][k].C>=150).length;
  el.querySelector('.rp-msg').innerHTML={pt:`<b>Les trois adresses</b> paraissent à 150 m ou plus des deux établissements. Un point ne dit rien des limites du terrain.`,bat:`<b>Aucune adresse</b> n'est à 150 m ou plus des deux bâtiments. Mais B paraît à 157 m du bâtiment de l'école, alors que la limite de son terrain est à 143 m : la cour fait partie du terrain.`,ter:`<b>Aucune adresse</b> n'est à 150 m ou plus des deux terrains, à vol d'oiseau. C'est la représentation que la loi demande ; il reste à mesurer le trajet par les voies publiques (section 3).`}[k];
 };
 el.querySelectorAll('.mp-ctl button').forEach(b=>b.addEventListener('click',()=>set(b.dataset.m)));
 set('pt');
}

/* Fig. 3.2 — La base de données géographiques du projet : couches superposables. */
function FigCouches(el,M,info){
 const L=[
  {k:'row',n:'Voies publiques',g:'polygones',s:'Ville de Montréal · voirie (chaussées, trottoirs, intersections)',r:'latitude, longitude'},
  {k:'lines',n:'Axes de rues',g:'lignes',s:'Ville de Montréal · Géobase',r:'latitude, longitude'},
  {k:'bld',n:'Bâtiments',g:'polygones',s:'Ville de Montréal · bâtiments 2D, 2016',r:'NAD83 (SCRS) / MTM 8'},
  {k:'lots',n:'Terrains des deux établissements',g:'polygones',s:'dérivés : îlots de la Géobase, rôle d\'évaluation',r:'NAD83 / MTM 8'},
  {k:'addr',n:'Adresses',g:'points',s:'Ville de Montréal · adresses ponctuelles',r:'X, Y en MTM 8'},
  {k:'com',n:'Locaux commerciaux 2024',g:'points',s:'Ville de Montréal · occupation commerciale 2024',r:'NAD83 (SCRS) / MTM 8'},
  {k:'meq',n:'Établissements d\'enseignement',g:'points',s:'Ministère de l\'Éducation · localisation des établissements, 2024',r:'latitude, longitude'}];
 el.classList.add('mp','cc');
 el.innerHTML=`<div class="cc-grid"><svg class="mp-svg" viewBox="0 0 790 750" role="img" aria-label="Superposition des couches du projet">${['bg','row','lines','bld','lots','addr','com','meq','cand','scale','north'].map(k=>`<g class="cc-${k}">${mpLayer(M,k)}</g>`).join('')}</svg>
 <ul class="cc-list">${L.map(l=>`<li><label><input type="checkbox" data-k="${l.k}" checked><span class="cc-sw cc-sw-${l.k}"></span><span><b>${l.n}</b><small>${l.g} · ${l.s}<br>reçu en ${l.r}</small></span></label></li>`).join('')}</ul></div>`;
 el.querySelectorAll('input').forEach(i=>i.addEventListener('change',()=>el.classList.toggle('off-'+i.dataset.k,!i.checked)));
}

/* Fig. 3.4 — La grille des distances : des cellules qui contiennent chacune une valeur. */
function FigGrille(el,M,Z){
 const cs=26,nx=Z.vals[0].length,ny=Z.vals.length;
 const cells=Z.vals.map((row,r)=>row.map((v,c)=>`<g><rect x="${c*cs}" y="${r*cs}" width="${cs}" height="${cs}" class="${v===null?'vide':'plein'}" style="${v===null?'':`fill-opacity:${(0.85-Math.min(v,40)/60).toFixed(2)}`}"/>${v===null?'':`<text x="${c*cs+cs/2}" y="${r*cs+cs/2+3.5}" text-anchor="middle">${Math.round(v)}</text>`}</g>`).join('')).join('');
 const x0=Z.x0,y0=Z.y0;
 el.innerHTML=`<div class="fg-grid"><figure class="fg-map mp"><svg class="mp-svg" viewBox="150 290 420 330" role="img" aria-label="Grille des distances au terrain du Collège, sur les voies publiques">${mpLayer(M,'bg')}${mpLayer(M,'bld')}${mpLayer(M,'rastercdr')}${mpLayer(M,'lots')}${mpLayer(M,'labels')}${mpLayer(M,'cand',{only:['A','B']})}<rect class="fg-zoom" x="${x0-1}" y="${y0-1}" width="${nx+2}" height="${ny+2}"/><text class="fg-zt" x="${x0+nx+5}" y="${y0+4}">agrandi à droite</text><text class="fg-zt" x="${x0+nx+5}" y="${y0+16}">(local C)</text>${mpLayer(M,'scale',{sx:166,sy:604})}</svg></figure>
 <figure class="fg-cells"><svg viewBox="-2 -2 ${nx*cs+4} ${ny*cs+4}" role="img" aria-label="Agrandissement : chaque cellule contient la distance en mètres jusqu'au terrain du Collège">${cells}</svg><p class="fg-leg">Agrandissement du carré noir, près du local C. Chaque cellule (ici 1 m de côté) contient la distance, en mètres, du trajet le plus court jusqu'au terrain du Collège. Les cellules blanches ne sont pas des voies publiques.</p></figure></div>`;
}
