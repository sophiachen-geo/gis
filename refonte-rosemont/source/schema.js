/* Grand schéma interactif : un élément devient l'élément suivant en passant par un processus. */
function DRSchemaData(){
const N=[
{id:'realite',lv:'el',x:290,y:88,w:220,h:56,t:['Réalité'],sub:['objets, phénomènes, relations'],note:'Ensemble des objets, phénomènes et relations qui existent indépendamment de leur représentation. Dans notre mise en situation : le quartier autour de la 16e Avenue et de la rue Beaubien Est, ses bâtiments, ses commerces, son cégep, son école secondaire, ses terrains, ses rues et ses ruelles.'},
{id:'abstraction',lv:'pr',x:280,y:166,w:240,h:44,t:['Abstraction et acquisition'],sub:['sélectionner, observer, mesurer, collecter'],note:'Abstraction : sélectionner les éléments et caractéristiques pertinents selon un objectif. Acquisition : obtenir les données par observation, mesure ou collecte.',list:['On retient : les locaux commerciaux, les limites des terrains scolaires, les voies publiques et leurs connexions','On écarte : la couleur des bâtiments, le nombre d\'élèves, les matériaux de construction','Acquisition : relevés GNSS, rôle d\'évaluation foncière, données municipales, consultation de la loi']},
{id:'information',lv:'el',x:290,y:232,w:220,h:56,t:['Information'],sub:['contenu porteur de sens'],note:'Contenu porteur de sens dans un contexte donné. Exemple : « La distance minimale applicable à Montréal est de 150 mètres. »'},
{id:'formalisation',lv:'pr',x:280,y:310,w:240,h:44,t:['Formalisation et encodage'],sub:['conventions, inscription'],note:'Définir des conventions, puis inscrire l\'information sous une forme exploitable. « La distance minimale est de 150 mètres » devient seuil = 150, unité : m.'},
{id:'donnee',lv:'el',box:'c',x:123,y:460,w:554,h:116,t:['Donnée'],sub:['représentation conventionnelle de l\'information'],z:'donnees'},
{id:'contenu',lv:'co',parent:'donnee',x:139,y:518,w:120,h:44,t:['Contenu'],sub:['quoi ?'],note:'Que représente la donnée ? Exemple : un local commercial vacant.'},
{id:'referencement',lv:'co',parent:'donnee',x:273,y:518,w:120,h:44,t:['Référencement'],sub:['selon quels repères ?'],note:'Selon quels repères ou conventions ? Exemple : une adresse, des coordonnées, une unité de mesure, une date.'},
{id:'representation',lv:'co',parent:'donnee',x:407,y:518,w:120,h:44,t:['Représentation'],sub:['sous quelle forme ?'],note:'Sous quelle forme ? Exemple : un point, une ligne, un polygone, une ligne de tableau.'},
{id:'documentation',lv:'co',parent:'donnee',x:541,y:518,w:120,h:44,t:['Documentation'],sub:['que sait-on d\'elle ?'],note:'Que savons-nous de cette donnée ? Exemple : sa source, sa précision, sa date d\'acquisition. C\'est là que se joue la qualité des données.'},
{id:'refspatial',lv:'pr',x:280,y:598,w:240,h:44,t:['Référencement spatial'],sub:['si la localisation n\'est pas déjà définie'],z:'ref-spatial'},
{id:'drs',lv:'el',sp:1,x:290,y:664,w:220,h:56,t:['Donnée à','référence spatiale'],note:'Donnée dont la localisation est définie, directement ou indirectement, dans un espace de référence. Si cette localisation est rattachée à la Terre, c\'est une donnée géographique.'},
{id:'modelisation',lv:'pr',x:280,y:742,w:240,h:44,t:['Modélisation spatiale'],sub:['géométrie et attributs'],z:'modeles'},
{id:'vectoriel',lv:'el',sp:1,x:160,y:824,w:220,h:56,t:['Données vectorielles'],sub:['points, lignes, polygones'],note:'Les entités sont représentées par des points, des lignes ou des polygones, auxquels on associe des attributs. Exemple : le terrain du Collège de Rosemont, un polygone.'},
{id:'matriciel',lv:'el',sp:1,x:420,y:824,w:220,h:56,t:['Données matricielles'],sub:['grille de cellules (raster)'],note:'L\'espace est découpé en une grille de cellules qui contiennent chacune une valeur. Exemple : une photographie aérienne.'},
{id:'integration',lv:'pr',x:280,y:1002,w:240,h:44,t:['Intégration'],sub:['structurer, harmoniser, intégrer'],note:'Structuration : organiser géométries et attributs. Harmonisation : rendre les données compatibles, notamment leurs référentiels. Intégration spatiale : exploiter ensemble des données selon leurs localisations.'},
{id:'bdg',lv:'el',sp:1,x:290,y:1068,w:220,h:56,t:['Base de données','géographiques'],note:'Les jeux de données réunis dans le SIG : commerces, terrains, voies publiques. Ils n\'ont pas d\'identifiant commun, mais leurs références spatiales permettent de les superposer et de les mettre en relation.'},
{id:'analyse',lv:'pr',x:280,y:1146,w:240,h:44,t:['Analyse spatiale'],sub:['distance, intersection, connectivité'],z:'analyse'},
{id:'derivees',lv:'el',x:290,y:1296,w:220,h:56,t:['Données dérivées'],sub:['itinéraires, distances calculées'],note:'Données produites par le traitement ou l\'analyse de données existantes. Les trajets calculés sont eux-mêmes spatialement référencés : ce sont des lignes.'},
{id:'interpretation',lv:'pr',x:280,y:1374,w:240,h:44,t:['Interprétation'],sub:['dans un contexte donné'],note:'Donner un sens aux résultats, ici en les comparant au critère de 150 m.'},
{id:'infoderivee',lv:'el',x:290,y:1440,w:220,h:56,t:['Information dérivée'],sub:['répond à la question initiale'],note:'Signification obtenue en interprétant les résultats dans un contexte donné. Exemple : seule l\'adresse A satisfait au critère pour les deux établissements.'},
{id:'decision',lv:'pr',mute:1,x:280,y:1518,w:240,h:44,t:['Décision et action'],sub:['suite du cycle, hors de ce cours'],note:'Le processus se poursuit : décider, agir, transformer la réalité. Ces étapes dépassent les objectifs de ce cours.'},
{id:'reutilisation',lv:'pr',x:532,y:1302,w:240,h:44,t:['Réutilisation'],note:'Les données dérivées peuvent être réintroduites dans le SIG : par exemple, les distances calculées ajoutées aux attributs des locaux commerciaux.'}
];
const E=[
['realite','abstraction','M400 144V166','t'],['abstraction','information','M400 210V232','t'],['information','formalisation','M400 288V310','t'],['formalisation','donnee','M400 354V460','t'],
['donnee','refspatial','M400 576V598','t'],['refspatial','drs','M400 642V664','ts'],['drs','modelisation','M400 720V742','ts'],
['modelisation','vectoriel','M400 786V802H270V824','rs'],['modelisation','matriciel','M400 786V802H530V824','rs'],
['vectoriel','integration','M270 880V896H400V1002','ts'],['matriciel','integration','M530 880V896H400V1002','ts'],
['donnee','integration','M123 518H40V1024H280','d'],
['integration','bdg','M400 1046V1068','ts'],['bdg','analyse','M400 1124V1146','ts'],['analyse','derivees','M400 1190V1296','t'],
['derivees','interpretation','M400 1352V1374','t'],['interpretation','infoderivee','M400 1418V1440','t'],['infoderivee','decision','M400 1496V1518','t'],
['derivees','reutilisation','M510 1324H532','l'],['reutilisation','bdg','M772 1324H806V1096H510','l'],
['decision','realite','M520 1540H828V116H510','l']
];
const LAB=[[48,1042,'start','voie directe : données non spatiales',['donnee','integration']],[48,1056,'start','(par exemple, le seuil de 150 m)',['donnee','integration']]];
const ZONES=[
{k:'etape-1',n:1,y:16,h:354,t:'Représenter',st:'De la réalité aux données',c:'la donnée'},
{k:'etape-2',n:2,y:388,h:524,t:'Localiser et modéliser',st:'Des données aux données à référence spatiale',c:'la donnée à référence spatiale'},
{k:'etape-3',n:3,y:930,h:276,t:'Intégrer et exploiter',st:'Des DRS à leur exploitation dans un SIG',c:'le SIG'},
{k:'etape-4',n:4,y:1224,h:354,t:'Produire et interpréter',st:'De l\'exploitation à l\'information',c:'l\'information dérivée'}];
const EX={
realite:['le secteur Beaubien / 16e Avenue','Le quartier autour de l\'intersection de la rue Beaubien Est et de la 16e Avenue : le Collège de Rosemont, l\'École secondaire Rosemont, des commerces, des logements, des rues, des ruelles, des arbres et des personnes.',1],
abstraction:['terrains, locaux, voies publiques','On retient les établissements visés par la loi, les limites de leurs terrains, les trois adresses candidates et les voies publiques. On écarte les arbres, la hauteur des bâtiments, le nombre d\'élèves. On acquiert huit jeux de données ouverts et le texte de la loi.',1],
information:['« à Montréal, 150 m »','« Sur le territoire de Montréal, la distance minimale est de 150 m. » « Le Collège de Rosemont offre l\'enseignement collégial. » « Le local du 3585, rue Beaubien Est est vacant. »',1],
formalisation:['seuil = 150 ; USAGE1 = VACANT','Chaque producteur encode l\'information selon ses conventions : CODE_UTILISATION = 6823 au rôle d\'évaluation, ORDRE_ENS = Collégial au ministère de l\'Éducation, USAGE1 = VACANT pour le local C. Le seuil devient seuil = 150, unité = m.',1],
donnee:['huit jeux de données réels','Des lignes de tableaux et des géométries : rôle d\'évaluation, Géobase, voirie, bâtiments, adresses, locaux commerciaux, établissements d\'enseignement, et le seuil tiré de la loi.',2],
contenu:['local vacant','Le local du 3585, rue Beaubien Est : un local commercial vacant.',2],
referencement:['adresse, X/Y, 2024','Une adresse, des coordonnées en NAD83 / MTM 8, l\'année 2024.',2],
representation:['un point','Un point.',2],
documentation:['Ville, août 2024','Ville de Montréal, occupation commerciale 2024, fiche créée le 17 août 2024.',2],
refspatial:['adresses → points (géocodage)','A et B sont situées par leur adresse ponctuelle. Le rôle d\'évaluation, sans coordonnées, est rattaché à ses adresses. Les établissements du ministère ont une latitude et une longitude. La voirie arrive en latitude et longitude.',2],
drs:[null,'Le local C : X 298 245, Y 5 046 452 en NAD83 / MTM 8, au 3585, rue Beaubien Est, en 2024. Le terrain du Collège : un polygone de 43 122 m² (estimé).',2],
modelisation:['écoles = terrains (polygones)','Locaux et adresses : des points. Terrains des deux établissements : des polygones, parce que la loi mesure depuis leurs limites. Voies publiques : les polygones des chaussées, trottoirs et intersections. Pour calculer les trajets : une grille de cellules de 0,5 m.',2],
vectoriel:['terrains, voies, locaux, trajets','Points (locaux, adresses, établissements), lignes (axes de rues, trajets), polygones (terrains, bâtiments, chaussées, trottoirs).',2],
matriciel:['grille des distances, 0,5 m','La grille des voies publiques et les deux grilles de distances : chaque cellule de 0,5 m contient une distance en mètres.',2],
integration:['7 jeux superposés en MTM 8','Structurer (CSV → points, îlots → terrains), harmoniser (latitude et longitude → MTM 8), intégrer : superposer des jeux sans identifiant commun, et y joindre le seuil de 150 m.',3],
bdg:[null,'La base du projet : voies publiques, axes de rues, bâtiments, terrains, adresses, locaux commerciaux et établissements d\'enseignement, tous en NAD83 / MTM 8.',3],
analyse:['trajet le plus court ≥ 150 m ?','Inclusion (Montréal, donc 150 m), distance à vol d\'oiseau, intersection (les voies qui touchent les terrains), connectivité (le trajet le plus court par les voies publiques).',3],
derivees:['zones, trajets, distances','Zones de 150 m, zones atteintes par les voies publiques, six trajets, six distances, deux grilles de distances.',4],
interpretation:['comparer à 150 m','Chaque distance est comparée au seuil de 150 m, pour chaque adresse et chaque établissement.',4],
infoderivee:['seule A respecte le critère','A : 205 m et 163 m. B : 158 m, mais 32 m du Collège. C : 78 m et 23 m. Seule A respecte le critère.',4],
decision:['retenir A (hors du cours)','La SQDC décide ; une vérification officielle des limites de terrain précède toute décision.',4],
reutilisation:['évaluer les 27 locaux de la carte','Les grilles de distances servent à évaluer d\'un coup les 27 locaux commerciaux de la carte : 17 respectent le critère par rapport à ces deux établissements.',4]};
N.forEach(n=>{const e=EX[n.id];if(e){n.ex=e[0];n.exn=e[1];n.sec=e[2]}});
const ORDER={realite:1,abstraction:2,information:3,formalisation:4,donnee:1,refspatial:2,drs:3,modelisation:4,vectoriel:5,matriciel:5,integration:1,bdg:2,analyse:3,derivees:1,interpretation:2,infoderivee:3,reutilisation:4,decision:5};
N.forEach(n=>{if(ORDER[n.id])n.ord=ORDER[n.id]});
return {N,E,LAB,ZONES};
}
function DRSchema(root,opts){
opts=opts||{};
const {N,E,LAB,ZONES}=DRSchemaData();
let mode=opts.mode||'concept';
const KIND={t:'enchainement',ts:'enchainement sur la chaine spatiale',r:'répartition',rs:'répartition sur la chaine spatiale',d:'voie directe',l:'boucle de retour'};
const MARK={t:'m-t',ts:'m-ts',r:'m-r',rs:'m-rs',d:'m-t',l:'m-l'};
const isSp=k=>k.length>1;
const byId=Object.fromEntries(N.map(n=>[n.id,n]));
const zoneOf=n=>ZONES.find(z=>n.y>=z.y&&n.y+n.h<=z.y+z.h);
N.forEach(n=>{const z=zoneOf(n);n.step=z?z.n:0});
const LV={el:'Élément',co:'Axe de la donnée',pr:'Processus'};
const uid='s'+Math.random().toString(36).slice(2,7);
root.classList.add('sch');
root.innerHTML=`<div class="sch-legend"></div><div class="sch-wrap"><div class="sch-diag"><svg class="sch-svg" viewBox="0 0 840 1594" role="group" aria-label="Grand schéma : de la réalité à l'information"></svg></div><aside class="sch-panel" aria-live="polite"></aside></div>`;
const svg=root.querySelector('svg'),panel=root.querySelector('.sch-panel'),legend=root.querySelector('.sch-legend');
const marker=(id,inner)=>`<marker id="${uid}${id}" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="10" markerHeight="10" orient="auto-start-reverse">${inner}</marker>`;
const DEFS=`<defs>${marker('m-t','<path d="M0 0L10 5L0 10z" style="fill:var(--line)"/>')}${marker('m-ts','<path d="M0 0L10 5L0 10z" style="fill:var(--spatial)"/>')}${marker('m-l','<path d="M0 0L10 5L0 10z" style="fill:var(--muted)"/>')}${marker('m-r','<path d="M1 1L9 5L1 9z" style="fill:var(--bg);stroke:var(--line);stroke-width:1.6"/>')}${marker('m-rs','<path d="M1 1L9 5L1 9z" style="fill:var(--bg);stroke:var(--spatial);stroke-width:1.6"/>')}</defs>`;
const nodeSVG=n=>{
 const cx=n.x+n.w/2,cls='t-'+n.lv,sb=(mode==='ex'&&n.ex)?[n.ex]:(n.sub||[]),ls=[...n.t.map(s=>[s,cls]),...sb.map(s=>[s,mode==='ex'&&n.ex?'t-sub t-ex':'t-sub'])];
 const lh={el:16,co:14,pr:15}[n.lv];
 const y0=n.box==='c'?n.y+24:n.y+n.h/2-(ls.length-1)*lh/2+4.5;
 const tx=ls.map((l,i)=>`<text x="${cx}" y="${y0+i*lh}" text-anchor="middle" class="${l[1]}">${l[0]}</text>`).join('');
 const o=n.lv==='pr'?0.293*n.h/2:0,bx=+(n.x+n.w-o).toFixed(1),by=+(n.y+o).toFixed(1);
 const zi=n.z?`<g class="zi"><circle cx="${bx}" cy="${by}" r="8"/><path d="M${bx-3.5} ${by}H${bx+3.5}M${bx} ${by-3.5}V${by+3.5}"/></g>`:'';
 const rx=n.lv==='pr'?n.h/2:n.lv==='co'?4:6;
 return `<g class="n lv-${n.lv}${n.sp?' sp':''}${n.mute?' mute':''}" data-id="${n.id}" tabindex="0" role="button" aria-label="${LV[n.lv]} : ${n.t.join(' ')}${n.z?', ouvrir le zoom':''}"><rect class="box" x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="${rx}"/>${tx}${zi}</g>`;
};
const ecls=k=>`e e-${k[0]}${isSp(k)?' sp':''}`;
const ZSVG=ZONES.map(z=>`<g class="zone" data-zone="${z.k}"><rect class="zr" x="20" y="${z.y}" width="770" height="${z.h}" rx="16"/></g>`).join('');
const ZHEAD=ZONES.map(z=>`<g class="zh" data-zone="${z.k}" tabindex="0" role="button" aria-label="Étape ${z.n} : ${z.t}, ${z.st}, ouvrir"><rect class="zhit" x="20" y="${z.y}" width="370" height="66"/><text class="zn" x="44" y="${z.y+30}" style="fill:var(--s${z.n})">${z.n}</text><text class="zt" x="72" y="${z.y+24}">${z.t}</text><text class="zst" x="72" y="${z.y+41}">${z.st}</text><text class="zs" x="72" y="${z.y+58}">Concept central : <tspan class="zc">${z.c}</tspan></text><g class="zbi"><circle cx="790" cy="${z.y}" r="8"/><path d="M786.5 ${z.y}H793.5M790 ${z.y-3.5}V${z.y+3.5}"/></g></g>`).join('');
const draw=()=>{svg.innerHTML=DEFS+ZSVG+E.map((e,i)=>`<path class="${ecls(e[3])}" id="${uid}e${i}" d="${e[2]}" marker-end="url(#${uid}${MARK[e[3]]})"/>`).join('')+
 LAB.map((l,i)=>`<text class="elab" id="${uid}l${i}" x="${l[0]}" y="${l[1]}" text-anchor="${l[2]}">${l[3]}</text>`).join('')+N.map(nodeSVG).join('')+ZHEAD;svg.classList.toggle('mode-ex',mode==='ex')};draw();
const sample=k=>`<svg width="46" height="14" aria-hidden="true"><path class="${ecls(k)}" d="M2 7H38" marker-end="url(#${uid}${MARK[k]})"/></svg>`;
const shape=(lv,sp)=>`<svg width="36" height="22" aria-hidden="true"><g class="n lv-${lv}${sp?' sp':''}" style="cursor:default"><rect class="box" x="${lv==='co'?6:2}" y="${lv==='co'?5:2}" width="${lv==='co'?24:32}" height="${lv==='co'?12:18}" rx="${lv==='pr'?9:lv==='co'?2:3}"/></g></svg>`;
legend.innerHTML=`
<div class="sch-lg sch-mode" role="group" aria-label="Affichage du schéma"><span class="sch-lgt">Afficher</span><button type="button" data-mode="concept" aria-pressed="${mode==='concept'}">Les concepts</button><button type="button" data-mode="ex" aria-pressed="${mode==='ex'}">L'exemple de Rosemont</button></div>
<div class="sch-lg"><span class="sch-lgt">Encadrés</span><span>${shape('el')}Élément</span><span>${shape('pr')}<i>Processus</i></span><span>${shape('co')}Axe d'une donnée</span><span><i class="dot"></i>Ouvre un zoom</span></div>
<div class="sch-lg"><span class="sch-lgt">Fonds</span><span><i class="sw sw-zone"></i>Les quatre étapes du cours</span></div>
<div class="sch-lg"><span class="sch-lgt">Liens</span><span>${sample('t')}Enchainement</span><span>${sample('r')}Répartition</span><span>${sample('d')}Voie directe</span><span>${sample('l')}Boucle de retour</span></div>
<div class="sch-lg"><span class="sch-lgt">Couleur</span><span>${shape('el',1)}${sample('ts')}Chaine spatiale : données à référence spatiale</span></div>`;
/* ---- panel grammar ---- */
const kc=k=>' k-'+k;
const A=(k='t')=>`<div class="arr${kc(k)}"></div>`;
const cen=(i,n)=>(2*i+1)*50/n;
const bar=(n,sp)=>`<i class="bar${sp?' k-ts':''}" style="left:${cen(0,n)}%;right:${100-cen(n-1,n)}%"></i>`;
const K=ks=>{const n=ks.length,sp=ks.every(isSp);return `<div class="stem${sp?' k-ts':''}"></div><div class="fk">${bar(n,sp)}${ks.map((k,i)=>`<i class="leg${kc(k)}" style="left:${cen(i,n)}%"></i>`).join('')}</div>`};
const M=ks=>{const n=ks.length,sp=ks.every(isSp);return `<div class="mg">${bar(n,sp)}${ks.map((k,i)=>`<i class="leg${kc(k)}" style="left:${cen(i,n)}%"></i>`).join('')}</div>`};
const R=cols=>`<div class="row" style="--n:${cols.length}">${cols.map(c=>`<div class="col">${c}</div>`).join('')}</div>`;
const F=(...x)=>`<div class="flow">${x.join('')}</div>`;
const IN=it=>{const ks=it.map(x=>x[1]),k=ks[0];return ks.every(x=>x===k)?R(it.map(x=>x[0]))+R(ks.map(x=>`<div class="stem${kc(x)}"></div>`))+M(ks)+A(k):`<div class="row end" style="--n:${it.length}">${it.map(x=>`<div class="col">${x[0]}${A(x[1])}</div>`).join('')}</div>`};
const OUT=it=>{const ks=it.map(x=>x[1]),k=ks[0];return ks.every(x=>x===k)?K(ks)+R(it.map(x=>x[0])):R(it.map(x=>F(A(x[1]),x[0])))};
const cap=t=>`<p class="cap">${t}</p>`;
const ZF=(label,inner)=>`<div class="zf" data-l="${label}">${inner}</div>`;
const ul=a=>`<ul class="list">${a.map(x=>`<li>${x}</li>`).join('')}</ul>`;
const tbl=(h,rows)=>`<table class="tbl"><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map(x=>`<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
const dot='<span class="dot" style="position:absolute;top:-8px;right:-8px" aria-hidden="true"></span>';
const sub=o=>o.sub?`<small>${[].concat(o.sub).join(' ')}</small>`:'';
const txt=o=>o.t.join(' ');
const cls=o=>o.lv+(o.sp?' sp':'');
const box=(o,extra='')=>`<div class="${cls(o)}${extra}">${txt(o)}${sub(o)}</div>`;
const ctx=id=>{const n=byId[id];return `<button class="${cls(n)} ctx" data-go="${n.z||id}">${txt(n)}${sub(n)}${n.z?dot:''}</button>`};
const me=id=>box(byId[id]);
const EL=(t,o={})=>box({lv:'el',t:[t],...o});
const PR=(t,o={})=>box({lv:'pr',t:[t],...o});
const ELC=(t,s,inner,extra='')=>`<div class="elc${extra}"><span class="h">${t}</span>${s?`<small>${s}</small>`:''}${inner}</div>`;
const PRC=(t,s,inner)=>`<div class="prc"><span class="h">${t}</span>${s?`<small>${s}</small>`:''}${inner}</div>`;
const card=(h,body,c='')=>`<div class="card${c?' '+c:''}"><h3>${h}</h3>${body}</div>`;
const secBtn=n=>opts.onSection?`<button class="go ghost" data-sec="${n}">Lire la section ${n}</button>`:'';
const apport=(c,a)=>`<div class="ap"><p class="lab">Concept central</p><p class="apc">${c}</p><p class="lab">Ce qu'il apporte</p><p>${a}</p></div>`;
const ex=t=>`<div class="exb"><p class="lab">Exemple : Rosemont</p>${t}</div>`;
const UP='Arrive du haut du cycle',DOWN='Continue vers le bas du cycle';
const Z={
donnees:{node:['donnee'],op:'el',title:'Une donnée, quatre axes',lead:'Une donnée peut être caractérisée selon quatre axes complémentaires. Ces axes ne sont pas des étapes successives : ce sont des propriétés d\'une même donnée.',html:()=>
 tbl(['Axe','Question','Exemple'],[['Contenu','Que représente-t-elle ?','Un local commercial'],['Référencement','Selon quels repères ou conventions ?','Adresse, coordonnées, unité, date'],['Représentation','Sous quelle forme ?','Point, tableau, polygone'],['Documentation','Que savons-nous sur elle ?','Source, précision, date d\'acquisition']])+
 F(cap(UP),ctx('formalisation'),A('t'),ZF('Zoom : donnée',ELC('Donnée','représentation conventionnelle de l\'information',`<p class="clab">Quatre axes d'une même donnée</p><div class="grid">${['contenu','referencement','representation','documentation'].map(id=>card(byId[id].t[0],`<p>${byId[id].sub[0]}</p>`)).join('')}</div>`)),
 OUT([[ctx('refspatial'),'t'],[F(ctx('integration'),'<p class="or">voie directe : données non spatiales</p>'),'d']]),cap(DOWN))},
'ref-spatial':{node:['refspatial'],op:'pr',title:'Référencement spatial',lead:'Associer une donnée à une localisation dans un espace de référence, lorsque cette localisation n\'est pas déjà définie. La référence est un repère ou une convention qui permet de situer ou d\'interpréter une donnée.',html:()=>
 tbl(['Exemple','Élément introduit'],[['100','Valeur numérique'],['100 m','Unité de mesure'],['100 m vers le nord','Direction spatiale'],['100 m au nord du point A','Repère spatial relatif'],['100 m au nord d\'un point géoréférencé','Ancrage géographique, si la direction est définie'],['À cette position, le 28 novembre 2026','Référence temporelle'],['Commerce A situé à cette position','Identification et contenu sémantique']])+
 F(cap(UP),ctx('donnee'),A('t'),ZF('Zoom : référencement spatial',F(
  PRC('Référencement spatial','quatre modes',`<div class="grid">
  ${card('Par coordonnées','<p>Position du local mesurée par GNSS</p><p class="ex">X 298 245, Y 5 046 452 (MTM 8)</p>','pv')}
  ${card('Par identifiant géographique','<p>Adresse ou identifiant cadastral</p><p class="ex">3585, rue Beaubien Est</p>','pv')}
  ${card('Par rapport à un repère','<p>Position relative à une intersection connue</p><p class="ex">Près de Beaubien et de la 16e Avenue</p>','pv')}
  ${card('Par référencement linéaire','<p>Position le long d\'une voie identifiée</p><p class="ex">16e Avenue, adresses 6400 à 6407</p>','pv')}
  </div><p class="alt">Des coordonnées ne situent rien sans leur système de coordonnées de référence (SCR).</p>`),
  A('ts'),me('drs'))),A('ts'),cap(DOWN),ctx('modelisation'))},
modeles:{node:['modelisation'],op:'pr',title:'Modélisation spatiale',lead:'Représenter de façon abstraite les objets, phénomènes et relations dans l\'espace : une géométrie (position, forme, étendue) et des attributs (caractéristiques descriptives).',html:()=>
 tbl(['Réalité représentée','Modèle','Attributs possibles'],[['Locaux commerciaux','Points','Adresse, usage, vacant'],['Terrains scolaires','Polygones','Matricule, superficie, utilisation'],['Voies publiques','Lignes ou polygones','Nom, classe, statut'],['Photographie aérienne','Raster','Valeurs radiométriques']])+
 `<p class="note">Une même réalité peut être représentée de plusieurs façons. L'école peut être un point, le polygone de son bâtiment ou le polygone de son terrain. Ici, le terrain est la représentation pertinente : la loi mesure à partir de ses limites.</p>`+
 F(cap(UP),ctx('drs'),A('ts'),ZF('Zoom : modélisation spatiale',F(me('modelisation'),K(['rs','rs']),R([me('vectoriel'),me('matriciel')]))),M(['ts','ts']),A('ts'),cap(DOWN),ctx('integration'))},
analyse:{node:['analyse'],op:'pr',title:'Analyse spatiale',lead:'Exploiter les propriétés et les relations spatiales des données pour répondre à une question. Une relation spatiale est fondée sur la configuration des éléments dans l\'espace.',html:()=>
 tbl(['Propriété ou relation','Exploitation dans notre SIG'],[['Position','Localiser les trois adresses candidates'],['Distance','Mesurer leur éloignement des deux terrains'],['Inclusion','Vérifier qu\'elles sont à Montréal, où le seuil est de 150 m'],['Intersection','Repérer les voies publiques qui touchent les limites des terrains'],['Connectivité','Trouver les trajets possibles par les voies publiques']])+
 F(cap(UP),ctx('bdg'),A('ts'),ZF('Zoom : analyse spatiale',me('analyse')),A('t'),cap(DOWN),ctx('derivees'))}
};
const ST={
'etape-1':{n:1,html:()=>apport('La donnée','La capacité de représenter la réalité.')+`<p class="lead">Nous sélectionnons et formalisons certains aspects de la réalité sous forme de données. Nous connaissons alors les caractéristiques des éléments, mais pas nécessairement leur organisation spatiale.</p>`+
 ex('<p>Le quartier compte des bâtiments, des commerces, un cégep, une école secondaire, des rues et des ruelles. Pour notre mandat, nous retenons les locaux commerciaux, les limites des deux terrains scolaires et les voies publiques.</p>')+
 F(cap('Arrive de la boucle de retour'),ctx('decision'),A('l'),ZF('Étape 1',F(me('realite'),A('t'),me('abstraction'),A('t'),me('information'),A('t'),me('formalisation'))),A('t'),cap('Continue à l\'étape 2'),ctx('donnee'))+secBtn(1)},
'etape-2':{n:2,html:()=>apport('La donnée à référence spatiale','La capacité de situer cette représentation dans l\'espace.')+`<p class="lead">En associant les données à une localisation dans un espace de référence, nous représentons non seulement les caractéristiques des éléments, mais aussi leur configuration spatiale. C'est le cœur du cours.</p>`+
 ex('<p>Nous savons désormais où se trouvent les deux terrains scolaires et les trois adresses candidates, et où passent les rues et les ruelles.</p>')+
 F(cap('Arrive de l\'étape 1'),ctx('formalisation'),A('t'),ZF('Étape 2',F(me('donnee'),A('t'),me('refspatial'),A('ts'),me('drs'),A('ts'),me('modelisation'),K(['rs','rs']),R([me('vectoriel'),me('matriciel')]))),M(['ts','ts']),A('ts'),cap('Continue à l\'étape 3'),ctx('integration'))+secBtn(2)},
'etape-3':{n:3,html:()=>apport('Le SIG','La capacité d\'exploiter l\'organisation et les relations spatiales des données.')+`<p class="lead">Un tableur peut contenir les coordonnées des commerces. Un SIG permet d'exploiter leurs géométries, leurs référentiels et leurs relations spatiales : l'espace devient une dimension de l'analyse.</p>`+
 ex('<p>Les trois adresses sont toutes à moins de 150 m des deux terrains à vol d\'oiseau. Par les voies publiques, les distances changent : c\'est ce que le SIG permet de mesurer.</p>')+
 F(cap('Arrive de l\'étape 2'),IN([[F(ctx('vectoriel'),'<div style="height:8px"></div>',ctx('matriciel')),'ts'],[F(ctx('donnee'),'<p class="or">voie directe : données non spatiales</p>'),'d']]),ZF('Étape 3',F(me('integration'),A('ts'),me('bdg'),A('ts'),me('analyse'))),A('t'),cap('Continue à l\'étape 4'),ctx('derivees'))+secBtn(3)},
'etape-4':{n:4,html:()=>apport('L\'information dérivée','La capacité de donner un sens aux résultats obtenus.')+`<p class="lead">Les trajets et les distances calculés sont de nouvelles données. Interprétés à la lumière du critère de 150 m, ils deviennent de l'information qui répond à la question de départ.</p>`+
 ex('<p>A est à 205 m et 163 m par les voies publiques : seule adresse conforme. B est à 158 m de l\'école, mais à 32 m du collège. C est à 78 m et 23 m.</p>')+
 F(cap('Arrive de l\'étape 3'),ctx('analyse'),A('t'),ZF('Étape 4',F(me('derivees'),A('t'),me('interpretation'),A('t'),me('infoderivee'),A('t'),me('decision'))),`<div class="alt">${sample('l')}<span>Les données dérivées peuvent être réutilisées dans le SIG.</span></div>`)+secBtn(4)}
};
const TITLES={'etape-1':'Étape 1','etape-2':'Étape 2','etape-3':'Étape 3','etape-4':'Étape 4',donnees:'Une donnée, quatre axes','ref-spatial':'Référencement spatial',modeles:'Modélisation spatiale',analyse:'Analyse spatiale'};
const name=id=>byId[id].t.join(' ');
const nodeFlow=id=>{
 const n=byId[id];
 if(n.parent){const sib=N.filter(x=>x.parent===n.parent);
  return F(cap('Axe de'),`<div class="elc" style="opacity:1"><button class="h" data-go="donnees" style="background:none;border:0;font:inherit;font-weight:750;cursor:pointer;opacity:.6">Donnée</button><div class="grid" style="grid-template-columns:repeat(2,minmax(0,1fr))">${sib.map(s=>s.id===id?box(s,' cur'):ctx(s.id)).join('')}</div></div>`)+`<p class="cap" style="margin-top:8px">Les quatre axes décrivent une même donnée : ce ne sont pas des étapes.</p>`;}
 const ins=E.filter(e=>e[1]===id),outs=E.filter(e=>e[0]===id);
 let h='';
 if(ins.length===1)h+=cap('Arrive de')+ctx(ins[0][0])+A(ins[0][3]);
 else if(ins.length>1)h+=cap('Arrive de')+IN(ins.map(e=>[ctx(e[0]),e[3]]));
 h+=box(n,' cur');
 if(outs.length===1)h+=A(outs[0][3])+ctx(outs[0][1])+cap('Mène à');
 else if(outs.length>1)h+=OUT(outs.map(e=>[ctx(e[1]),e[3]]))+cap('Mène à');
 const kinds=[...new Set([...ins,...outs].map(e=>KIND[e[3]]))];
 return F(h)+(kinds.length?`<p class="cap" style="margin-top:8px">Liens : ${kinds.join(', ')}</p>`:'');
};
const kindLine=(lv,sp,zoom,st)=>lv==='step'?`<p class="sch-kind"><i class="sw sw-zone"></i><span>Étape du cours</span></p>`:`<p class="sch-kind"><i class="sw sw-${lv}${sp?' sw-sp':''}"></i><span>${zoom?'Zoom sur '+{el:'un élément',co:'un axe',pr:'un processus'}[lv]:LV[lv]+(st?`, étape ${st}`:'')+(sp?', chaine spatiale':'')}</span></p>`;
const head=(title,lv,sp,zoom,st)=>`<div class="phead"><div><h2>${title}</h2></div>${cur?'<button class="x" data-go="">Fermer</button>':''}</div>${kindLine(lv,sp,zoom,st)}`;
const overview=()=>`<div class="phead"><div><h2>Comment lire le schéma</h2></div></div>
<ul class="howto">
<li>${shape('el')}<span><b>Élément.</b> Ce qui existe à une étape : réalité, information, donnée, résultats. Tous ont la même taille, sauf la donnée, qui montre ses quatre axes.</span></li>
<li>${shape('pr')}<span><b>Processus.</b> Ce qui fait passer d'un élément au suivant. Entre deux éléments, il y a toujours un processus.</span></li>
<li>${shape('co')}<span><b>Axe.</b> Une propriété d'une même donnée : contenu, référencement, représentation, documentation. Pas une étape.</span></li>
<li><span style="display:flex;justify-content:center"><i class="sw sw-zone"></i></span><span><b>Quatre fonds : les quatre étapes du cours.</b> Cliquez sur le titre d'une étape pour son concept central et son exemple.</span></li>
<li>${shape('el',1)}<span><b>Bleu.</b> La chaine spatiale : les données à référence spatiale et leurs liens.</span></li>
<li><span style="display:flex;justify-content:center"><i class="dot"></i></span><span><b>Rond noir.</b> Ouvre un zoom.</span></li>
</ul>
<p class="note" style="margin-top:14px">Les quatre transformations forment un enchainement conceptuel, pas une chronologie obligatoire : la référence spatiale et la modélisation peuvent être définies dès l'acquisition des données.</p>
<div class="zooms">${ZONES.map(z=>`<button class="go" data-go="${z.k}"><span class="dot"></span>Étape ${z.n}</button>`).join('')}</div>
<div class="zooms">${Object.keys(Z).map(k=>`<button class="go ghost" data-go="${k}">${TITLES[k]}</button>`).join('')}</div>`;
const clear=()=>{svg.classList.remove('dim');svg.querySelectorAll('.sel,.near,.hi,.zsel').forEach(x=>x.classList.remove('sel','near','hi','zsel'))};
const highlight=ids=>{
 ids=[].concat(ids);clear();svg.classList.add('dim');
 const near=new Set(),touch=new Set(ids);
 ids.forEach(id=>{const n=byId[id];if(n.parent){near.add(n.parent);touch.add(n.parent)}N.filter(c=>c.parent===id).forEach(c=>near.add(c.id))});
 E.forEach((e,i)=>{if(touch.has(e[0])||touch.has(e[1])){svg.querySelector('#'+uid+'e'+i).classList.add('hi');near.add(e[0]);near.add(e[1])}});
 LAB.forEach((l,i)=>{if(touch.has(l[4][0])||touch.has(l[4][1]))svg.querySelector('#'+uid+'l'+i).classList.add('hi')});
 svg.querySelectorAll('g.n').forEach(g=>{const id=g.dataset.id;if(ids.includes(id))g.classList.add('sel');else if(near.has(id))g.classList.add('near')});
};
let cur='';
const exBlock=n=>n.exn?`<div class="exb"><p class="lab">Dans l'exemple de Rosemont</p><p>${n.exn}</p></div>`:'';
const secLink=n=>(opts.onSection&&n.sec)?`<button class="go ghost" data-sec="${n.sec}" data-node="${n.id}">Lire dans la section ${n.sec}</button>`:'';
const show=key=>{
 cur=key||'';
 if(!key||(!Z[key]&&!byId[key]&&!ST[key])){cur='';clear();panel.innerHTML=overview();return}
 let html;
 if(ST[key]){const st=ST[key],z=ZONES[st.n-1];html=head(`Étape ${z.n} : ${z.t}`,'step')+`<p class="sch-kind" style="margin-top:-6px">${z.st}</p>`+st.html();highlight(N.filter(n=>n.step===z.n).map(n=>n.id));svg.querySelector(`.zone[data-zone="${key}"]`).classList.add('zsel')}
 else if(Z[key]){const z=Z[key];const op=byId[z.node[0]];html=head(z.title,z.op,op.sp,true)+`<p class="lead">${z.lead}</p>`+exBlock(op)+z.html()+secLink(op);highlight(z.node)}
 else{const n=byId[key];
  html=head(n.t.join(' '),n.lv,n.sp,false,n.step)+(n.note?`<p class="note">${n.note}</p>`:'')+(n.list?ul(n.list):'')+exBlock(n)+nodeFlow(key)+(n.z?`<button class="go" data-go="${n.z}"><span class="dot"></span>Ouvrir le zoom : ${TITLES[n.z]}</button>`:'')+secLink(n);
  highlight(key)}
 panel.innerHTML=html.replace(/ ([:;?!])/g,' $1').replace(/(\d) (\d{3})/g,'$1 $2');panel.scrollTop=0;
 if(opts.onShow)opts.onShow(key);
};
const nav=key=>{if(opts.useHash){if(location.hash.slice(1)===key)show(key);else location.hash=key}else show(key)};
svg.addEventListener('click',ev=>{const h=ev.target.closest('g.zh');if(h){nav(h.dataset.zone);return}const g=ev.target.closest('g.n');if(g){const n=byId[g.dataset.id];nav(n.z||n.id)}else nav('')});
svg.addEventListener('keydown',ev=>{const h=ev.target.closest('g.zh,g.n');if(h&&(ev.key==='Enter'||ev.key===' ')){ev.preventDefault();if(h.classList.contains('zh'))nav(h.dataset.zone);else{const n=byId[h.dataset.id];nav(n.z||n.id)}}});
legend.addEventListener('click',ev=>{const b=ev.target.closest('[data-mode]');if(!b)return;mode=b.dataset.mode;legend.querySelectorAll('[data-mode]').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));draw();show(cur)});
panel.addEventListener('click',ev=>{const s=ev.target.closest('[data-sec]');if(s&&opts.onSection){opts.onSection(+s.dataset.sec,s.dataset.node);return}const b=ev.target.closest('[data-go]');if(b)nav(b.dataset.go)});
if(opts.useHash){window.addEventListener('hashchange',()=>show(location.hash.slice(1)));show(location.hash.slice(1))}else show('');
return {show:nav,N,E,ZONES,setMode:m=>{mode=m;legend.querySelectorAll('[data-mode]').forEach(x=>x.setAttribute('aria-pressed',String(x.dataset.mode===m)));draw();show(cur)}};
}

/* Tranche du grand schéma pour une étape, en mode exemple, avec numéros. */
function DRSchemaSlice(step,opts){
opts=opts||{};
const {N,E,ZONES}=DRSchemaData();
const z=ZONES[step-1];
const inZ=n=>n.y>=z.y&&n.y+n.h<=z.y+z.h;
const byId=Object.fromEntries(N.map(n=>[n.id,n]));
const uid='q'+Math.random().toString(36).slice(2,7);
const isSp=k=>k.length>1;
const MARK={t:'m-t',ts:'m-ts',r:'m-r',rs:'m-rs',d:'m-t',l:'m-l'};
const marker=(id,inner)=>`<marker id="${uid}${id}" viewBox="0 0 10 10" refX="9" refY="5" markerUnits="userSpaceOnUse" markerWidth="10" markerHeight="10" orient="auto-start-reverse">${inner}</marker>`;
const DEFS=`<defs>${marker('m-t','<path d="M0 0L10 5L0 10z" style="fill:var(--line)"/>')}${marker('m-ts','<path d="M0 0L10 5L0 10z" style="fill:var(--spatial)"/>')}${marker('m-l','<path d="M0 0L10 5L0 10z" style="fill:var(--muted)"/>')}${marker('m-r','<path d="M1 1L9 5L1 9z" style="fill:var(--bg);stroke:var(--line);stroke-width:1.6"/>')}${marker('m-rs','<path d="M1 1L9 5L1 9z" style="fill:var(--bg);stroke:var(--spatial);stroke-width:1.6"/>')}</defs>`;
const nodes=N.filter(n=>inZ(n));
const edges=E.filter(e=>inZ(byId[e[0]])&&inZ(byId[e[1]]));
const node=n=>{
 const cx=n.x+n.w/2,cls='t-'+n.lv,sb=n.ex?[n.ex]:(n.sub||[]);
 const ls=[...n.t.map(s=>[s,cls]),...sb.map(s=>[s,'t-sub t-ex'])];
 const lh={el:16,co:14,pr:15}[n.lv];
 const y0=n.box==='c'?n.y+24:n.y+n.h/2-(ls.length-1)*lh/2+4.5;
 const tx=ls.map((l,i)=>`<text x="${cx}" y="${y0+i*lh}" text-anchor="middle" class="${l[1]}">${l[0]}</text>`).join('');
 const rx=n.lv==='pr'?n.h/2:n.lv==='co'?4:6;
 const num=n.ord&&!n.parent?`<g class="num"><circle cx="${n.x-15}" cy="${n.y+(n.box==='c'?22:n.h/2)}" r="10"/><text x="${n.x-15}" y="${n.y+(n.box==='c'?22:n.h/2)+4}" text-anchor="middle">${n.ord}</text></g>`:'';
 return `<g class="n lv-${n.lv}${n.sp?' sp':''}${n.mute?' mute':''}" data-id="${n.id}"${n.ord&&!n.parent?` tabindex="0" role="link" aria-label="${n.ord}. ${n.t.join(' ')}"`:''}><rect class="box" x="${n.x}" y="${n.y}" width="${n.w}" height="${n.h}" rx="${rx}"/>${tx}</g>${num}`;
};
const ecls=k=>`e e-${k[0]}${isSp(k)?' sp':''}`;
const top=z.y+70,bot=z.y+z.h-8;
const minY=Math.min(...nodes.map(n=>n.y))-14, maxY=Math.max(...nodes.map(n=>n.y+n.h))+14;
const xs=[];edges.forEach(e=>{const t=e[2];(t.match(/M([\d.]+)/g)||[]).forEach(m=>xs.push(+m.slice(1)));(t.match(/H([\d.]+)/g)||[]).forEach(m=>xs.push(+m.slice(1)))});
const minX=Math.min(...nodes.filter(n=>!n.parent).map(n=>n.x-(n.ord?30:8)),...xs)-6, maxX=Math.max(...nodes.map(n=>n.x+n.w),...xs)+12;
const vb=`${minX} ${minY} ${maxX-minX} ${maxY-minY}`;
const ar=((maxX-minX)/(maxY-minY)).toFixed(3);
return `<svg class="sch-svg sch-slice" style="--ar:${ar}" viewBox="${vb}" role="group" aria-label="Étape ${z.n} du grand schéma, appliquée à l'exemple">${DEFS}${edges.map(e=>`<path class="${ecls(e[3])}" d="${e[2]}" marker-end="url(#${uid}${MARK[e[3]]})"/>`).join('')}${nodes.map(node).join('')}</svg>`;
}
