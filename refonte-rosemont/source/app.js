(()=>{
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const nb=s=>s.replace(/ ([:;?!»%])/g,' $1').replace(/« /g,'« ').replace(/(\d) (\d{3})/g,'$1 $2').replace(/(\d) (m²|m|km|s|min)(?![\wÀ-ÿ])/g,'$1 $2');
const walk=n=>{for(const c of n.childNodes){if(c.nodeType===3)c.nodeValue=nb(c.nodeValue);else if(c.nodeType===1&&!/SCRIPT|STYLE|CODE/i.test(c.nodeName))walk(c)}};

/* ---------- échelle (en-tête) ---------- */
const SECTIONS=[
 {r:'/section/0',n:'',t:'Introduction',full:'Une succursale de la SQDC près de deux écoles',e:0},
 {r:'/section/1',n:'1',t:'De la réalité aux données',full:'De la réalité aux données',e:0},
 {r:'/section/2',n:'2',t:'Des données aux DRS',full:'Des données aux données à référence spatiale',e:1},
 {r:'/section/3',n:'3',t:'Dans un SIG',full:'Des données à référence spatiale à leur exploitation dans un SIG',e:2},
 {r:'/section/4',n:'4',t:'Produire l’information',full:'De l’exploitation à l’information',e:3},
 {r:'/section/5',n:'',t:'Conclusion',full:'Comment la référence spatiale a résolu le problème',e:3}];
const ETAPES=[['Donnée','--donnee','Représenter la réalité : retenir, acquérir, formaliser.'],['Référence spatiale','--reference','Situer les données et choisir leur représentation.'],['SIG','--sig','Réunir les données par leurs positions et exploiter leurs relations.'],['Information','--info','Interpréter les résultats et répondre à la question.']];
const echelle=cur=>{
 const ci=SECTIONS.findIndex(s=>s.r===cur);
 const cols=ETAPES.map((e,i)=>SECTIONS.filter(s=>s.e===i).length);
 return `<ol class="pl-echelle__etapes" style="grid-template-columns:${cols.map(c=>`minmax(0,${c}fr)`).join(' ')}">${ETAPES.map((e,i)=>{
  const secs=SECTIONS.map((s,k)=>[s,k]).filter(([s])=>s.e===i);
  const courante=ci>=0&&SECTIONS[ci].e===i;
  return `<li class="pl-echelle__etape"${i===0?' data-position="debut"':''}${i===3?' data-position="fin"':''}${courante?' data-courante="true"':''} style="--ton:var(${e[1]});--ton-pale:var(${e[1]}-pale)"><span class="pl-echelle__nom" title="${e[2]}">${e[0]}</span><ol class="pl-echelle__chapitres" style="grid-template-columns:repeat(${secs.length},minmax(0,1fr))">${secs.map(([s,k])=>`<li><a href="#${s.r}" ${k===ci?'aria-current="page" ':''}data-etat="${ci<0?'tout':k<ci?'fait':k===ci?'courant':'suite'}" title="${s.n?s.n+'. ':''}${s.full}" style="--i:${k}"${k===SECTIONS.length-1?' data-fin="true"':''}><span class="pl-echelle__point" aria-hidden="true"></span><span class="pl-echelle__libelle">${s.n?`<i>${s.n}</i> `:''}<span class="pl-echelle__titre">${s.t}</span></span></a></li>`).join('')}</ol></li>`}).join('')}</ol>${ci>=0?`<p class="pl-echelle__courant" style="--ton:var(${ETAPES[SECTIONS[ci].e][1]})"><b>${ETAPES[SECTIONS[ci].e][0]}</b><span>${SECTIONS[ci].n?SECTIONS[ci].n+'. ':''}${SECTIONS[ci].full}</span></p>`:''}`;
};
const ech=$('.pl-echelle');
ech.style.setProperty('--degrade','linear-gradient(90deg, var(--donnee) 0%, var(--donnee) 28%, var(--reference) 40%, var(--reference) 52%, var(--sig) 60%, var(--sig) 68%, var(--info) 78%, var(--info) 100%)');
ech.style.setProperty('--total',SECTIONS.length);

/* ---------- grand schéma ---------- */
const ANCRE={donnees:'s2-1',contenu:'s2-1',referencement:'s2-1',representation:'s2-1',documentation:'s2-1','ref-spatial':'s2-2',modeles:'s2-4',analyse:'s3-3'};
const ancreDe=id=>{if(ANCRE[id])return ANCRE[id];const d=DRSchemaData();const n=d.N.find(x=>x.id===id);return n&&n.ord?`s${n.step||stepOf(n,d)}-${n.ord}`:null};
const stepOf=(n,d)=>{const z=d.ZONES.find(z=>n.y>=z.y&&n.y+n.h<=z.y+z.h);return z?z.n:1};
const allerA=(sec,node)=>{const a=node?ancreDe(node):null;go('/section/'+sec,a)};
const schemas=[];
[['schema-accueil','concept'],['schema-intro','concept'],['schema-conclusion','ex']].forEach(([id,mode])=>{const el=document.getElementById(id);if(el)schemas.push(DRSchema(el,{mode,onSection:allerA}))});
$$('[data-slice]').forEach(el=>{
 const n=+el.dataset.slice;el.innerHTML=DRSchemaSlice(n);
 el.addEventListener('click',e=>{const g=e.target.closest('g.n[data-id]');if(!g)return;const a=ancreDe(g.dataset.id);if(a)scrollA(a)});
 el.addEventListener('keydown',e=>{const g=e.target.closest('g.n[data-id]');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();const a=ancreDe(g.dataset.id);if(a)scrollA(a)}});
});

/* ---------- mini-SIG « SIG déconstruit » : une vue par étape ---------- */
$$('[data-minisig]').forEach(el=>{const n=+el.dataset.minisig;MiniSIG(el,MAP,{etape:n,lien:k=>k===n?null:{href:'#/section/'+k,texte:`Section ${k} du cours →`}})});

/* ---------- cartes et figures ---------- */
const LEG_O=`<div class="mp-leg"><span><i class="k-l ESR"></i>${MAPK.ESR}</span><span><i class="k-l CdR"></i>${MAPK.CdR}</span><span class="m-o"><i class="k-b"></i>150 m à vol d’oiseau autour des terrains</span><span class="m-r"><i class="k-r"></i>Voies publiques à moins de 150 m, par le trajet le plus court</span><span class="m-r"><i class="k-p"></i>Trajet le plus court</span><span><i class="k-c"></i>Adresse candidate</span></div>`;
DRMap($('#carte-intro'),MAP,{layers:['bg','row','bld','lots','buf','labels','lotlab','cand','scale','north'],legend:`<div class="mp-leg"><span><i class="k-l ESR"></i>${MAPK.ESR}</span><span><i class="k-l CdR"></i>${MAPK.CdR}</span><span><i class="k-b"></i>150 m à vol d’oiseau</span><span><i class="k-c"></i>Adresse candidate</span></div>`});
DRMap($('#carte-analyse'),MAP,{modes:[{k:'oiseau',label:'À vol d’oiseau'},{k:'reseau',label:'Par les voies publiques'}],ctlLabel:'Mode de mesure',legend:LEG_O});
DRMap($('#carte-reponse'),MAP,{layers:['bg','row','bld','lots','reach','route','labels','lotlab','cand','scale','north'],mode:'reseau',legend:LEG_O});
DRMap($('#carte-reuse'),MAP,{layers:['bg','row','bld','lots','reach','labels','com','cand','scale','north'],mode:'reseau',legend:`<div class="mp-leg"><span><i class="k-ok"></i>Local à 150 m ou plus des deux terrains</span><span><i class="k-no"></i>Local à moins de 150 m d’un terrain</span><span><i class="k-v"></i>Local vacant en 2024</span><span><i class="k-r"></i>Zones à moins de 150 m</span></div>`});
DRMap($('#carte-resume'),MAP,{layers:['bg','row','bld','lots','reach','route','cand'],mode:'reseau',crop:'60 100 600 600'});
FigValeur($('#fig-valeur'),MAP);
FigSCR($('#fig-scr'),MAP);
FigRep($('#fig-rep'),MAP);
FigCouches($('#fig-couches'),MAP);
FigGrille($('#fig-grille'),MAP,ZOOMGRID);

/* ---------- glossaire, références ---------- */
const SEC={0:'Introduction',1:'Section 1',2:'Section 2',3:'Section 3',4:'Section 4'};
const glo=$('#glo'),q=$('#glo-q');let fsec=null;
$('#glo-btns').innerHTML=[['Toutes',null],['Introduction',0],['Section 1',1],['Section 2',2],['Section 3',3],['Section 4',4]].map(([l,v])=>`<button type="button" class="pl-bouton" data-s="${v}" aria-pressed="${v===null}">${l}</button>`).join('');
const renderG=()=>{const s=q.value.trim().toLowerCase();glo.innerHTML=GLOSSAIRE.filter(g=>(fsec===null||g[3]===fsec)&&(!s||(g[0]+' '+g[1]+' '+g[2]).toLowerCase().includes(s))).map(g=>`<div id="terme-${g[0].replace(/[^a-zà-ÿ]+/gi,'-')}"><dt><b>${g[0]}</b>${g[1]!=='—'?`<span lang="en">${g[1]}</span>`:''}</dt><dd>${nb(g[2])}<span class="pl-glossaire__liens"><a href="#/section/${g[3]}">${SEC[g[3]]}</a>${(g[4]||[]).map(([l,u])=>`<a href="${u}" target="_blank" rel="noreferrer">Définition officielle · ${l}</a>`).join('')}</span></dd></div>`).join('')||'<p>Aucune notion ne correspond.</p>'};
q.addEventListener('input',renderG);
$('#glo-btns').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;fsec=b.dataset.s==='null'?null:+b.dataset.s;$$('#glo-btns button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));renderG()});
renderG();
let ri=0;
$('#refs').innerHTML=REFS.map(g=>`<section class="pl-references"><h2 class="pl-intertitre">${g.g} <small>${g.items.length}</small></h2><ol>${g.items.map(([t,u,c])=>`<li value="${++ri}"><p>${nb(t)}</p><p class="pl-references__url"><a href="${u}" target="_blank" rel="noreferrer">${u.replace(/^https?:\/\//,'')}</a></p>${c?`<p class="pl-references__usage">${nb(c)}</p>`:''}</li>`).join('')}</ol></section>`).join('');
$('#credits').innerHTML=CREDITS.map(c=>`<li>${c[0]} — ${c[1]}, ${c[2]}. <a href="${c[3]}" target="_blank" rel="noreferrer">Source</a></li>`).join('');
$('[data-imprimer]').addEventListener('click',()=>window.print());

/* ---------- présentation ---------- */
const P=$('.dp');const scene=$('.dp__scene',P),notesEl=$('.dp__notes',P),prog=$('.dp__progres',P),cpt=$('.dp__compteur',P);
prog.innerHTML=SLIDES.map((s,i)=>`<li><button type="button" aria-label="Diapositive ${i+1} : ${s.titre}" title="${s.titre}"><span style="transform:scaleX(0)"></span></button></li>`).join('');
let si=0,sens=1;
const mapsFor=el=>{
 el.querySelectorAll('[data-map]').forEach(m=>{const k=m.dataset.map;
  const L={intro:[['bg','row','bld','lots','buf','labels','lotlab','cand','scale'],'0 0 790 750'],
   c:[['bg','row','bld','lotsfaint','labels','cand','inter','scale'],'170 290 360 300',{only:['C']}],
   couches:[['bg','row','lines','bld','lots','addr','com','meq','cand'],'0 0 790 750'],
   oiseau:[['bg','row','bld','lots','buf','straight','labels','cand'],'0 0 790 750'],
   reseau:[['bg','row','bld','lots','reach','route','labels','cand'],'0 0 790 750']}[k];
  if(L){m.innerHTML=mpSVG(MAP,L[0],Object.assign({crop:L[1]},L[2]||{}));m.classList.add('mp');m.dataset.mode=k==='reseau'?'reseau':k==='oiseau'?'oiseau':'static';return}
  if(k==='nad27'){m.innerHTML=mpSVG(MAP,['bg','row','bld','lotsfaint','labels'],{crop:'130 150 400 400',extra:`<line class="scr-ec" x1="${MAP.cand.C.p[0]}" y1="${MAP.cand.C.p[1]}" x2="315.3" y2="230.4"/><circle class="scr-ptfar" cx="315.3" cy="230.4" r="8"/><text class="scr-ect" x="330" y="345">≈ 220 m</text><circle class="scr-ptC" cx="${MAP.cand.C.p[0]}" cy="${MAP.cand.C.p[1]}" r="8"/><text class="scr-ct strong" x="${MAP.cand.C.p[0]+14}" y="${MAP.cand.C.p[1]+5}">local C</text>`});m.classList.add('mp','scr');return}
  if(k.startsWith('rep-')){const r=k.slice(4);const tmp=document.createElement('div');FigRep(tmp,MAP);tmp.querySelector(`[data-m="${r}"]`).click();const svg=tmp.querySelector('svg');m.appendChild(svg);m.classList.add('mp');}
 });
 el.querySelectorAll('[data-slice]').forEach(s=>s.innerHTML=DRSchemaSlice(+s.dataset.slice));
};
const renderS=()=>{
 const s=SLIDES[si];P.dataset.theme=s.theme||'clair';
 scene.innerHTML=`<section class="dp__diapo" data-gabarit="g${si+1}" data-sens="${sens}" aria-roledescription="diapositive" aria-label="${si+1} sur ${SLIDES.length} : ${s.titre}">${s.html(MAP)}</section>`;
 const d=scene.firstElementChild;mapsFor(d);if(s.init)s.init(d,MAP);walk(d);
 cpt.innerHTML=`${si+1}<small>/${SLIDES.length}</small>`;
 $$('button span',prog).forEach((b,k)=>b.style.transform=`scaleX(${k<=si?1:0})`);
 $$('button',prog).forEach((b,k)=>b.toggleAttribute('aria-current',k===si));
 notesEl.innerHTML=`<p class="pl-capitales pl-gris">Notes · environ ${s.t} s</p><p>${nb(s.notes)}</p>`;
 $('.dp__fleche[data-d="-1"]',P).disabled=si===0;
 if(notesWin&&!notesWin.closed)notesWin.document.body.innerHTML=`<h1 style="font:600 18px system-ui">${si+1}/${SLIDES.length} · ${s.titre}</h1><p style="font:20px/1.45 system-ui">${nb(s.notes)}</p>`;
};
let notesWin=null;
const openP=i=>{si=Math.max(0,Math.min(SLIDES.length-1,i||0));P.hidden=false;document.body.classList.add('dz-pres-on');renderS();P.focus()};
const closeP=()=>{P.hidden=true;document.body.classList.remove('dz-pres-on');if(document.fullscreenElement)document.exitFullscreen();if(location.hash.startsWith('#/presenter'))history.replaceState(null,'','#/')};
const step=d=>{const n=si+d;if(n<0||n>=SLIDES.length)return;sens=d;si=n;renderS();history.replaceState(null,'','#/presenter/'+(si+1))};
P.addEventListener('click',e=>{const b=e.target.closest('button,[data-act]');if(!b)return;
 if(b.matches('.dp__quitter'))closeP();else if(b.dataset.d)step(+b.dataset.d);
 else if(b.dataset.act==='notes'){const on=notesEl.hidden;notesEl.hidden=!on;b.setAttribute('aria-pressed',String(on))}
 else if(b.dataset.act==='fenetre'){notesWin=window.open('','notes','width=520,height=420');renderS()}
 else if(b.dataset.act==='fs'){if(document.fullscreenElement)document.exitFullscreen();else P.requestFullscreen&&P.requestFullscreen().catch(()=>{})}
 else if(b.closest('.dp__progres')){const k=$$('button',prog).indexOf(b);if(k>=0){sens=k>si?1:-1;si=k;renderS()}}});
document.addEventListener('keydown',e=>{if(P.hidden)return;if(e.target.closest&&e.target.closest('input,textarea'))return;
 if(['ArrowRight','PageDown',' '].includes(e.key)){e.preventDefault();step(1)}else if(['ArrowLeft','PageUp'].includes(e.key)){e.preventDefault();step(-1)}
 else if(e.key==='Escape')closeP();else if(e.key==='n'||e.key==='N')$('[data-act="notes"]',P).click();else if(e.key==='f'||e.key==='F')$('[data-act="fs"]',P).click()});
$$('[data-pres]').forEach(a=>a.addEventListener('click',e=>{e.preventDefault();openP(0);history.replaceState(null,'','#/presenter/1')}));

/* ---------- grilles équilibrées : chaque rangée est pleine ---------- */
const gcd=(x,y)=>y?gcd(y,x%y):x, lcm=(x,y)=>x*y/gcd(x,y);
const balance=el=>{
 const items=[...el.children];const n=items.length;if(!n)return;
 const W=el.clientWidth;if(!W)return;
 const gap=parseFloat(getComputedStyle(el).columnGap)||16, min=+el.dataset.min||240;
 let c=Math.max(1,Math.min(n,Math.floor((W+gap)/(min+gap))));
 const rows=Math.ceil(n/c);c=Math.ceil(n/rows);
 const r=n-(rows-1)*c, L=r===c?c:lcm(c,r);
 if(el.dataset.cols===c+'/'+L)return;el.dataset.cols=c+'/'+L;
 el.style.gridTemplateColumns=`repeat(${L},minmax(0,1fr))`;
 items.forEach((it,i)=>{it.style.gridColumn=`span ${i>=(rows-1)*c?L/r:L/c}`});
};
const ro=new ResizeObserver(es=>es.forEach(e=>balance(e.target)));
$$('.dz-bal').forEach(el=>{ro.observe(el);balance(el)});

/* ---------- routeur ---------- */
const scrollA=a=>{const t=document.getElementById(a);if(t)t.scrollIntoView({behavior:'smooth',block:'start'})};
const show=(r,a)=>{
 $$('[data-route]').forEach(x=>x.hidden=x.dataset.route!==r);
 if(!$$('[data-route]').some(x=>!x.hidden)){$('[data-route="/"]').hidden=false;r='/'}
 ech.innerHTML=echelle(r);
 $$('.pl-entete__liens a[data-r]').forEach(x=>x.toggleAttribute('aria-current',x.dataset.r===r));
 document.title=(r==='/'?'':(($('[data-route="'+r+'"] h1')||{}).textContent||'')+' · ')+'Cours 1 : Les données à référence spatiale dans un contexte de SIG';
 if(a)requestAnimationFrame(()=>scrollA(a));else window.scrollTo(0,0);
};
const go=(r,a)=>{if(location.hash!=='#'+r)history.pushState(null,'','#'+r);show(r,a)};
const route=()=>{const h=location.hash.replace(/^#/,'')||'/';
 if(h.startsWith('/presenter')){show('/');openP((+h.split('/')[2]||1)-1);return}
 if(!P.hidden)closeP();show(h)};
window.addEventListener('popstate',route);window.addEventListener('hashchange',route);
document.addEventListener('click',e=>{const a=e.target.closest('a[data-ancre]');if(a){e.preventDefault();scrollA(a.dataset.ancre)}});
const hdr=$('.pl-entete');const setH=()=>document.documentElement.style.setProperty('--entete',hdr.offsetHeight+'px');setH();addEventListener('resize',setH);
walk(document.body);
route();
})();
