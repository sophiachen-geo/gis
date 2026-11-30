/* Cartes de l'exemple : Collège de Rosemont et École secondaire Rosemont.
   Coordonnées de page : x = X − 297 930 ; y = 5 046 900 − Y (NAD83 / MTM 8, en mètres). */
const MAPK={ESR:'École secondaire Rosemont',CdR:'Collège de Rosemont'};
const mpPts=a=>a.map(p=>p.join(',')).join(' ');
const mpRing=r=>'M'+r.map(p=>p.join(',')).join('L')+'Z';
const mpPath=rings=>rings.map(mpRing).join('');
function mpLayer(M,k,o){
 o=o||{};
 switch(k){
 case 'bg':return `<rect class="mp-bg" x="-400" y="-400" width="1600" height="1600"/>`;
 case 'row':return `<path class="mp-row" fill-rule="evenodd" d="${M.row.map(mpPath).join('')}"/>`;
 case 'lines':return `<g class="mp-lines">${M.lines.map(([c,p])=>`<polyline class="cl-${c}" points="${mpPts(p)}"/>`).join('')}</g>`;
 case 'bld':return `<g class="mp-bld">${M.bld.map(b=>`<polygon points="${mpPts(b)}"/>`).join('')}</g>`;
 case 'lots':return `<g class="mp-lot">${['ESR','CdR'].map(s=>`<polygon class="l-${s}" points="${mpPts(M.lot[s])}"/>`).join('')}</g>`;
 case 'lotsfaint':return `<g class="mp-lot mp-faint">${['ESR','CdR'].map(s=>`<polygon class="l-${s}" points="${mpPts(M.lot[s])}"/>`).join('')}</g>`;
 case 'buf':return `<g class="mp-buf">${['ESR','CdR'].map(s=>`<polygon class="b-${s}" points="${mpPts(M.buf[s])}"/>`).join('')}</g>`;
 case 'reach':return `<g class="mp-reach">${['ESR','CdR'].map(s=>`<path class="r-${s}" fill-rule="evenodd" d="${mpPath(M.reach[s])}"/>`).join('')}</g>`;
 case 'rastercdr':return `<image class="mp-raster" href="./assets/dist-cdr.png" x="0" y="0" width="790" height="750" preserveAspectRatio="none"/>`;
 case 'rasteresr':return `<image class="mp-raster" href="./assets/dist-esr.png" x="0" y="0" width="790" height="750" preserveAspectRatio="none"/>`;
 case 'straight':return `<g class="mp-straight">${Object.values(M.cand).map(c=>['ESR','CdR'].map(s=>`<line class="s-${s}" x1="${c.p[0]}" y1="${c.p[1]}" x2="${c.near[s][0]}" y2="${c.near[s][1]}"/>`).join('')).join('')}</g>`;
 case 'route':return `<g class="mp-route">${Object.entries(M.path).filter(([k])=>!o.only||o.only.includes(k[0])).map(([k,p])=>`<polyline class="p-${k.split('_')[1]}" points="${mpPts(p)}"/>`).join('')}</g>`;
 case 'addr':return `<g class="mp-addr">${M.addr.map(p=>`<circle cx="${p[0]}" cy="${p[1]}" r="2.2"/>`).join('')}</g>`;
 case 'com':return `<g class="mp-com">${M.com.map(c=>`<g class="${c.v?'v':''} ${c.ok?'ok':'no'}"><title>${c.a}${c.v?' (vacant)':''}</title><circle cx="${c.p[0]}" cy="${c.p[1]}" r="${c.v?6:4.2}"/></g>`).join('')}</g>`;
 case 'meq':{const seen=new Set();return `<g class="mp-meq">${M.meq.filter(q=>{const k=q.p.join();if(seen.has(k))return false;seen.add(k);return true}).map(q=>`<g><title>${M.meq.filter(r=>r.p.join()===q.p.join()).map(r=>r.n+(r.o?' ('+r.o+')':'')).join(' ; ')}</title><path d="M${q.p[0]} ${q.p[1]-7}L${q.p[0]+6.5} ${q.p[1]+4.5}L${q.p[0]-6.5} ${q.p[1]+4.5}Z"/></g>`).join('')}</g>`}
 case 'cand':return `<g class="mp-cand">${Object.entries(M.cand).filter(([k])=>!o.only||o.only.includes(k)).map(([k,c])=>`<g data-c="${k}" transform="translate(${c.p[0]} ${c.p[1]})"><g class="mk"><circle r="9"/><text y="4.5" text-anchor="middle">${k}</text></g></g>`).join('')}</g>`;
 case 'labels':return `<g class="mp-labels">${M.labels.map(([n,x,y,a])=>{let r=a;while(r>90)r-=180;while(r<=-90)r+=180;return `<text class="mp-st" x="${x}" y="${y}" transform="rotate(${r} ${x} ${y})" text-anchor="middle" dy="3.4">${n}</text>`}).join('')}</g>`;
 case 'lotlab':return `<g class="mp-lotlab"><text x="124" y="216" class="t-ESR">${MAPK.ESR}</text><text x="124" y="232" class="mp-sm">terrain : l'îlot complet</text><text x="430" y="560" class="t-CdR">${MAPK.CdR}</text><text x="430" y="576" class="mp-sm">terrain estimé</text></g>`;
 case 'inter':return `<g class="mp-inter"><path d="M${M.inter[0]} ${M.inter[1]-8}L${M.inter[0]+7} ${M.inter[1]+5}L${M.inter[0]-7} ${M.inter[1]+5}Z"/></g>`;
 case 'scale':return `<g class="mp-scale" transform="translate(${o.sx||24} ${o.sy||722})"><rect x="-6" y="-16" width="128" height="26" rx="4"/><path d="M0 0H100M0 -5V0M50 -3V0M100 -5V0"/><text x="0" y="-7">0</text><text x="100" y="-7" text-anchor="end">100 m</text></g>`;
 case 'north':return `<g class="mp-north" transform="translate(${o.nx||760} ${o.ny||34})"><path d="M0 -14L6 6L0 2L-6 6Z"/><text y="20" text-anchor="middle">N</text></g>`;
 }
 return '';
}
function mpSVG(M,layers,o){
 o=o||{};
 return `<svg class="mp-svg" viewBox="${o.crop||'0 0 790 750'}" role="img" aria-label="${o.aria||'Carte du secteur de l’exemple'}">${layers.map(k=>mpLayer(M,k,o)).join('')}${o.extra||''}</svg>`;
}
/* Carte avec bascule de mode : data-mode sur le conteneur pilote ce qui s'affiche (voir CSS). */
function DRMap(el,M,o){
 o=o||{};
 const layers=o.layers||['bg','row','bld','lots','buf','straight','reach','route','labels','lotlab','cand','scale','north'];
 el.classList.add('mp');
 const ctl=o.modes?`<div class="mp-ctl" role="group" aria-label="${o.ctlLabel||'Mode'}">${o.modes.map(m=>`<button type="button" data-m="${m.k}" aria-pressed="false">${m.label}</button>`).join('')}</div>`:'';
 el.innerHTML=ctl+mpSVG(M,layers,o)+(o.legend||'');
 const set=m=>{el.dataset.mode=m;el.querySelectorAll('.mp-ctl button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.m===m)));if(o.onMode)o.onMode(m)};
 el.querySelectorAll('.mp-ctl button').forEach(b=>b.addEventListener('click',()=>set(b.dataset.m)));
 set(o.mode||(o.modes?o.modes[0].k:'static'));
 return {set};
}
