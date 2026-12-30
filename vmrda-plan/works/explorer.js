import {createGuide,coastLink} from './guide.js?v=62268675f6';
import {records,fields,compare,explanation} from './records.js?v=62268675f6';
const reliefCredits=`<p>Heights use OSM metres, then storeys × 3.1 m, then <a href="https://developers.google.com/earth-engine/datasets/catalog/GOOGLE_Research_open-buildings-temporal_v1" target="_blank" rel="noopener">Google Research Open Buildings Temporal v1</a> estimates (2023), otherwise a 5.5 m placeholder. The model can miss later development and tall or narrow structures. © Google Research and OpenStreetMap contributors, <a href="./works/vizag-heights.json" target="_blank" rel="noopener">ODbL 1.0 height data</a>.</p>
 <p>Contains modified Copernicus Sentinel data 2023, 2025–26. Close views blend 10 m satellite images (22 Nov and 12 Dec 2026) where clear over a regional mosaic. The fine surface uses Copernicus GLO-30 with local smoothing under project models. Colours, shadows and facade textures are illustrative.</p>
 <p>Central canopy is based on <a href="https://registry.opendata.aws/dataforgood-fb-forestsv2/" target="_blank" rel="noopener">Meta and WRI High Resolution Canopy Height Maps v2</a>, resampled for display. Source imagery © 2016 Vantor. <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>. Crowns are schematic. <a href="./works/detail/sources.json" target="_blank" rel="noopener">Source record ↗</a></p>`;
const icons={
 play:'M6 4L20 12 6 20Z',stop:'M6 6H18V18H6Z',restore:'M3 9h6V3 M21 9h-6V3 M3 15h6v6 M21 15h-6v6',
 arrow:'M6 15l6-6 6 6',
 search:'M20 20l-5-5M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 0 1 13 0',
 light:'M12 2v2 M12 20v2 M2 12h2 M20 12h2 M5 5l1.5 1.5 M17.5 17.5 19 19 M5 19l1.5-1.5 M17.5 6.5 19 5 M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0',
 pan:'M12 2v20 M2 12h20 M9 5l3-3 3 3 M9 19l3 3 3-3 M5 9l-3 3 3 3 M19 9l3 3-3 3',
 port:'M2 18h20 M3 9Q12 2 21 9 M2 12h20 M5 7v11 M19 7v11 M9 5v7 M15 5v7',
 rail:'M6 18h12a2 2 0 0 0 2-2V6q0-3-8-3T4 6v10a2 2 0 0 0 2 2 M4 11h16 M12 4v7 M8 15h.1 M16 15h.1 M8 18l-3 4 M16 18l3 4',
 hill:'M2 8L22 2 M12 5v5 M7 10h10l3 5v4l-3 2H7l-3-2v-4z M4 16h16 M12 10v6',
 air:'M3 16L16 4q4-4 5-1t-3 6l-3 3 2 8-2 1-4-6-4 3v3l-1 1-4-5z M11 9L4 7l-1 2 5 4',
 copy:'M10 14a4 4 0 0 0 6 0l4-4a4 4 0 0 0-6-6l-2 2 M14 10a4 4 0 0 0-6 0l-4 4a4 4 0 0 0 6 6l2-2',
 fit:'M3 9V3h6 M15 3h6v6 M21 15v6h-6 M9 21H3v-6',
 orbit:'M19 6l1 5-5-1 M20 10a9 9 0 1 0 0 5',high:'M2 9l10-6 10 6-10 6z M2 14l10 6 10-6',
 cube:'M12 2 2 7v10l10 5 10-5V7z M2 7l10 5 10-5 M12 12v10',x:'M6 6l12 12 M18 6 6 18',
 plus:'M5 12h14 M12 5v14',minus:'M5 12h14'
};
function svg(k){return '<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[k]+'"/></svg>'}
const nf=(v,d=2)=>v.toLocaleString('en-IN',{maximumFractionDigits:d});
const rupees=v=>'₹'+(v>=1e7?nf(v/1e7)+' cr':v>=1e5?nf(v/1e5)+' lakh':nf(v));
function tool(k,name){return '<button data-do="'+k+'" title="'+name+'" aria-label="'+name+'">'+svg(k)+'</button>'}
export function start(dialog,sites,reader){
 const $=s=>dialog.querySelector(s);
 dialog.innerHTML=`
 <div class="vw-stage">
  <canvas tabindex="0" aria-label="3D project map. Drag to orbit, Shift and drag to pan. Use arrows, plus and minus. Tap ground to select a plan location."></canvas>
  <div class="vw-pins"></div>
  <div class="vw-switch"><button data-do="x">← 2D plan</button><button data-do="region" title="Search places and projects">${svg('search')}All sites</button><button data-do="district" title="Show surrounding streets">Area</button><button data-do="fit">Focus</button></div>
  <button class="vw-max" data-do="max" aria-label="Expand 3D map" title="Expand 3D map" aria-pressed="false">${svg('fit')}</button>
  <button class="vw-flight" data-do="flight" hidden>${svg('play')}Fly through</button>
  <div class="vw-caption"><span>3D</span> / Illustrative · approximate locations</div>
  <div class="vw-message" role="status"></div>
  <div class="vw-tools">
   <button data-do="high" class="vw-compass" aria-label="North up" title="North up"><i>▲</i>N</button>
   ${tool('plus','Zoom in')}${tool('minus','Zoom out')}
   <button data-do="pan" aria-pressed="false" title="Drag to pan" aria-label="Pan instead of orbit">${svg('pan')}</button>
   ${tool('orbit','Slow orbit')}${tool('light','Golden hour')}
   <button data-do="layers" aria-expanded="false" title="Map layers" aria-label="Map layers">${svg('high')}</button>
  </div>
  <div class="vw-options" hidden><button data-do="hide" aria-pressed="false">Hide projects</button><button data-do="buildings" aria-pressed="true">Map context</button></div>
  <div class="vw-inspect" hidden><span></span><button data-do="zoom-here">Explore 3D</button><button data-do="point">Read plan ↗</button><button data-do="clear" aria-label="Deselect point">×</button></div>
  <div class="vw-layer"><div><button data-do="sat">Satellite</button><input type="range" min="0" max="100" step="1" value="28" aria-label="Plan overlay opacity"><button data-do="paper"></button></div></div>
  <div class="vw-credit"><b class="vw-scale"></b><span><a href="https://www.openstreetmap.org/copyright" rel="noopener" target="_blank">© OpenStreetMap contributors</a> · Copernicus · <a href="./works/detail/sources.json" target="_blank" rel="noopener" title="Google Research and Meta/WRI · credits and source hashes">Google · Meta/WRI</a></span></div>
 </div>
 <section class="vw-info" id="project-info" aria-label="Project and comparison">
 <button class="vw-sheet" data-do="sheet" aria-controls="project-info" aria-expanded="false">Details ↑</button>
 <div class="vw-strip"><small>VMR 2041 / 3D map</small><button data-do="copy" aria-label="Copy map link">${svg('copy')}</button></div>
 <div class="vw-heading"></div>
 <div class="vw-search">
   <input type="search" placeholder="Place, project or lat, lon" aria-label="Search places, projects or coordinates" autocomplete="off">
   <div class="vw-results" hidden></div>
 </div>
 <nav class="vw-nav" aria-label="Select a project">${Object.entries(sites).map(([k,s])=>'<button data-site="'+k+'" aria-label="'+records[k].name+'" title="'+records[k].name+'">'+svg(k)+'<span>'+s.title+'</span></button>').join('')}</nav>
 <div class="vw-foot"><div></div><button data-do="plan">Read plan ↗</button></div>
 <div class="vw-view"><button data-do="brief">Project brief</button><button data-do="test">Cost &amp; carbon</button></div>
 <div class="vw-panel"></div>
 </section>
 <div class="vw-notice" aria-live="polite"></div>`;
 let location=null,locationName="",references=[];
 let id='',study=false,engine,turn=0,noticeTimer,request,starting,picked,custom=false;
 let retry=0,target,showing;
 const local={},stage=$('.vw-stage'),panel=$('.vw-panel'),message=$('.vw-message');
 function notify(text){const n=$('.vw-notice');n.textContent=text;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>n.textContent='',4100)}
 const guide=createGuide(dialog,reader,{choose,notify,clear,engine:()=>engine,svg,reliefCredits});
 const compact=matchMedia('(max-width:760px), (max-width:1024px) and (max-height:480px)');
 const expand=$('[data-do=max]'),fly=$('[data-do=flight]');
 const pane=()=>guide.key()?$('.vg-panel'):$('.vw-info');
 const reduced=matchMedia('(prefers-reduced-motion:reduce)');
 function setFull(on){
   dialog.classList.toggle('vw-full',on);
   expand.innerHTML=svg(on?'restore':'fit');
   expand.title=on?'Restore panels':'Expand 3D map';
   expand.setAttribute('aria-label',expand.title);
   expand.setAttribute('aria-pressed',String(on));
 }
 function setSheet(on){
   on=!!on&&compact.matches&&dialog.dataset.selected!=='coast';
   dialog.classList.toggle('vw-expanded',on);
   dialog.classList.remove('vw-reading');
   stage.inert=false;
   pane().scrollTop=0;
   dialog.querySelectorAll('.vw-sheet').forEach(b=>{
     if(!b.parentNode.classList.contains('vw-grip')){
       const bar=document.createElement('div');
       bar.className='vw-grip';b.before(bar);
       bar.innerHTML='<button data-do="more" aria-pressed="false">Expand brief</button>';
       bar.append(b);
     }
     const more=b.parentNode.querySelector('[data-do=more]');
     more.textContent='Expand brief';more.setAttribute('aria-pressed','false');
     b.setAttribute('aria-expanded',String(on));
     b.innerHTML=(on?'Map':'Details')+svg('arrow');
   });
 }
 function more(on){
   dialog.classList.toggle('vw-reading',on);
   stage.inert=on;
   const b=pane().querySelector('[data-do=more]');
   b.textContent=on?'Split view':'Expand brief';b.setAttribute('aria-pressed',String(on));
 }
 function dismiss(){
   if(dialog.classList.contains('vw-reading')){more(false);return true}
   if(dialog.classList.contains('vw-expanded')){setSheet(false);pane().querySelector('.vw-sheet').focus({preventScroll:true});return true}
   if(stage.hasAttribute('data-reel')){engine?.control('stop');return true}
   if(dialog.classList.contains('vw-full')){setFull(false);expand.focus({preventScroll:true});return true}
   return false;
 }
 compact.addEventListener('change',()=>setSheet(false));
 // A vertical pull on the heading toggles the sheet without stealing map gestures.
 let pull=null,pulled=false;
 dialog.addEventListener('pointerdown',e=>{
   if(!compact.matches||!e.isPrimary||dialog.dataset.selected==='coast'||!e.target.closest('.vw-heading,.vg-panel h2'))return;
   pulled=false;pull=[e.pointerId,e.clientY];e.target.setPointerCapture(e.pointerId);
 });
 dialog.addEventListener('click',e=>{
   if(!pulled&&compact.matches&&dialog.dataset.selected!=='coast'&&e.target.closest('.vw-heading,.vg-panel h2')&&!e.target.closest('button'))setSheet(!dialog.classList.contains('vw-expanded'));
 });
 dialog.addEventListener('pointercancel',()=>{pull=null});
 dialog.addEventListener('pointerup',e=>{
   if(pull?.[0]!==e.pointerId)return;
   const dy=e.clientY-pull[1];pull=null;
   if(Math.abs(dy)>30){
     pulled=true;
     if(dialog.classList.contains('vw-reading'))more(false);
     else if(dy<0&&dialog.classList.contains('vw-expanded'))more(true);
     else setSheet(dy<0);
   }
 });
 function flightLabel(playing=false){
   fly.innerHTML=svg(playing?'stop':'play')+(playing?'End flight':reduced.matches?'Next angle':'Fly through')+'<i></i>';
   fly.setAttribute('aria-pressed',String(playing));
 }
 reduced.addEventListener('change',()=>{engine?.control('stop');flightLabel()});
 const pressed=(selector,fn)=>dialog.querySelectorAll(selector).forEach(b=>b.setAttribute('aria-pressed',String(fn(b))));
 function brief(){
   const d=records[id],s=sites[id];
   panel.innerHTML=`
    <div class="vw-facts">${[[d.amount,d.scope],...d.facts].map(([v,l])=>'<div><strong>'+v+'</strong><small>'+l+'</small></div>').join('')}</div>
    <p>${d.summary}</p>
    <div class="vw-decision"><small>Decision to test</small><h3>${d.question}</h3>
    <button data-do="test">Compare assumptions →</button></div>
    <h4>What to verify</h4><p>${d.check}</p>
    <h4>Sources &amp; limits</h4><p>${d.model}</p>
    <div class="vw-sources">${d.sources.map(([label,url])=>'<a href="'+url+'" target="_blank" rel="noopener noreferrer">'+label+' ↗</a>').join('')}</div>
    <details><summary>Map credits &amp; precision</summary>
     <p>${s.place} · ${s.lat}° N, ${s.lon}° E. Reference only. No project boundary, zoning approval or official affiliation. Reader placement ±200 m · median area error 43%.</p>
     <p>Points and surrounding geometry © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a>, ODbL, and linked references. Context roads and vegetation are simplified.</p>${reliefCredits}
     <p>Terrain produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA. All rights reserved. The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-30.</p></details>`;
 }
 function trial(){
   const d=records[id],meta=fields(id),energy=d.unit==='kWh',pos=energy?3:8;
   if(!local[id])local[id]=meta.map(x=>x.initial);
   const input=local[id];
   panel.innerHTML=`<h3>${d.trial}</h3><p class="vw-warn">Illustrative option · no measured savings</p>
   <label class="vw-range">${meta[pos].label}<b></b><input type="range" min="0" max="100" step="1" value="${input[pos]}"></label>
   <div class="vw-out" role="status"></div>
   <p>${energy?'Example uses a fixed historical grid factor. '+(id==='air'?'AERA consultation inputs, no metered bills.':'Use and price are assumptions.'):'Example quantity, prices and factors. No bill of quantities verified.'}</p>
   <details open><summary>Edit inputs</summary>
    <div class="vw-fields">${meta.map(({label,integer,max},i)=>i===pos?'':'<label>'+label+'<input type="number" required inputmode="decimal" min="'+(integer?1:0)+'" step="'+(integer?1:'any')+'" max="'+max+'" data-field="'+i+'"></label>').join('')}</div>
    <button data-do="reset">Restore example</button></details>
    <p>${explanation(id)}</p>
    <details><summary>How it is calculated</summary><p>${energy?'Annual kWh × reduction × price or grid factor.':'Test quantity × changed share × difference in unit prices or factors.'} Divide kilograms by 1,000 for tonnes. Net present saving equals ${energy?'discounted annual savings':'one-time saving'} less extra upfront cost and discounted annual upkeep. Annual flows occur at year end. Negative differences mean extra cost or emissions.</p></details>
    <p>${d.check}</p><button class="vw-save" data-do="export">Download comparison ↓</button>`;
   const range=$('.vw-range input');
   function refresh(){
    $('.vw-range b').textContent=input[pos]+'%';
    const res=compare(id,input);
    $('.vw-save').disabled=!res;
    if(!res){$('.vw-out').textContent='Check the inputs. Use finite, non-negative values, a positive quantity and 1 to 40 whole years.';return}
    const change=(v,c)=>Math.abs(v)<.000001?'No change':(c?rupees(Math.abs(v)):nf(Math.abs(v),3)+' t')+(v<0?' more':' less');
    $('.vw-out').innerHTML=`<small>${nf(res.changedQuantity)} ${d.unit} ${energy?'avoided per year':'switched'} · example</small>
     <table><thead><tr><th>${energy?'Annual':'Delivery'}</th><th>Base</th><th>Option</th></tr></thead>
     <tbody><tr><th>Cost</th><td>${rupees(res.baseCostINR)}</td><td>${rupees(res.optionCostINR)}</td></tr>
     <tr><th>t ${res.gas}</th><td>${nf(res.baseTonnes)}</td><td>${nf(res.optionTonnes)}</td></tr></tbody></table>
     <div><strong>${change(res.netPresentDifferenceINR,true)}</strong><small>${res.years} yr · present cost</small></div>
     <div><strong>${change(res.totalAvoidedTonnes,false)}</strong><small>${energy?res.years+' yr':'Delivery'} · ${res.gas}</small></div>`;
   }
   range.oninput=()=>{input[pos]=range.value;refresh()};
   panel.querySelectorAll('[data-field]').forEach(el=>{
     const k=+el.dataset.field;el.value=input[k];el.oninput=()=>{input[k]=el.value;el.setCustomValidity(k===0&&Number(el.value)<=0?'Quantity must be positive':'');refresh()};
   });refresh();
 }
 function view(){
   stage.classList.toggle('vw-testing',study);
   pressed('.vw-view button',b=>b.dataset.do===(study?'test':'brief'));
   if(study)trial();else brief();
   const info=$('.vw-info');
   info.scrollTop=0;
   if(study && info.clientHeight<530)info.scrollTop=$('.vw-view').getBoundingClientRect().top-info.getBoundingClientRect().top-8-($('.vw-grip')?.offsetHeight||0);
   engine?.draw();
 }
 const blend=$('.vw-layer input');
 const light=$('[data-do=light]');
 const inspect=$('.vw-inspect');
 const options=$('.vw-options');
 function clear(){inspect.hidden=true;engine?.clear();picked=null}
 const lookup=$('.vw-search input'),results=$('.vw-results');
 const format=p=>p[1].toFixed(5)+'° N · '+p[0].toFixed(5)+'° E';
 function jump(q,text,detail,go){
   const b=document.createElement('button');
   b.className='vw-place';b.type='button';b.innerHTML='<b></b><span></span>';
   b.querySelector('b').textContent=text;b.querySelector('span').textContent=detail;
   b.onclick=()=>{lookup.blur();if(go)go();else choose(q)};
   return b;
 }
 function search(){
   const text=lookup.value.trim();results.replaceChildren();results.hidden=!text;
   if(!text)return;
   const nums=text.split(/[, ]+/).map(Number).reverse();
   if(reader.valid(nums))results.append(jump(nums,'Use coordinates',format(nums)));
   else for(const q of reader.places(text)){
     if(q.bay)results.append(jump(null,q.n,q.t,reader.bay));
     else if(q.work)results.append(jump(q.work,q.n,q.t));
     else results.append(jump([q.lo,q.la],q.n,q.t+' · '+format([q.lo,q.la])));
   }
   results.scrollTop=0;
   if(!results.childElementCount)results.textContent='No match. Try a place or latitude, longitude in this region.';
 }
 lookup.addEventListener('input',search);
 lookup.addEventListener('keydown',e=>{
   if(e.key==='Enter'){e.preventDefault();results.querySelector('button')?.click()}
   if(e.key==='Escape'&&!results.hidden){e.stopPropagation();e.preventDefault();lookup.value='';search()}
 });
 function siteDetails(){
   const {nearest,sample,outside,deferred}=reader.around(location);
   const same=nearest.find(q=>q.d<.008);
   locationName=same?.n||'Selected point';
   $('.vw-heading small').textContent='Neighbourhood · '+reader.sheet().version;
   $('.vw-heading h2').textContent=locationName;
   $('[data-do=region]').setAttribute('aria-pressed','false');
   $('[data-do=district]').hidden=$('[data-do=fit]').hidden=$('.vw-foot').hidden=false;
   $('[data-do=plan]').disabled=outside;
   $('.vw-foot div').innerHTML='<b>'+format(location)+'</b><span>±200 m plan placement · 43% median area error</span>';
   panel.innerHTML='<div class="vw-sample"><small>Plan colour · indicative</small><strong></strong><p></p></div>'+
     '<p class="vw-coverage" role="status">Loading nearby geometry…</p><p>Tap a building to inspect its source or select the ground to move the pin. Quantities and approvals require project records.</p>'+
     '<h4>Nearby place references</h4><div class="vw-nearest"></div><details><summary>Sources and display limits</summary><p><a target="_blank" rel="noopener" href="https://www.openstreetmap.org/copyright">© OpenStreetMap contributors</a> · <a href="./works/tiles/index.json" target="_blank" rel="noopener">ODbL tile index</a>. Simplified outlines and streets, partial coverage. Place and map extents include areas outside the planning boundary.</p>'+reliefCredits+'<p>Terrain produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA. All rights reserved. The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-30. Simplified for display. No survey precision.</p></details>';
   $('.vw-sample strong').textContent=outside?'Outside the plan image':sample?.hit?.raw||'No readable colour';
   $('.vw-sample p').textContent=outside?'Regional map only. No plan reading available.':sample?.hit?(sample.ring>0?'Nearby colour only. ':'')+'Read the 2D sheet to check nearby classes.':'Check the source sheet or move the pin.';
   if(deferred&&!outside){
     $('.vw-sample strong').textContent='Open the 2D sheet';
     $('.vw-sample p').textContent='Select Read plan to check the original zone colours at this point.';
   }
   if(sample?.hit?.rgb)$('.vw-sample').style.borderColor='rgb('+sample.hit.rgb.join(',')+')';
   references=nearest.filter(q=>q!==same).slice(0,3);
   for(const q of references)$('.vw-nearest').append(jump([q.lo,q.la],q.n,'~ '+q.d.toFixed(1)+' km ↗'));
 }
 function reportCoverage(data){
   const el=$('.vw-coverage');if(!el)return;
   el.hidden=$('[data-do=buildings]').getAttribute('aria-pressed')==='false';
   el.dataset.status=typeof data==='string'?data:'ready';
   el.textContent=data==='loading'?'Loading nearby geometry…':data==='missing'?'Local geometry unavailable. Terrain and plan remain available.':
     (data.roads?'Mapped routes · no nearby building outlines · OSM':'Terrain only · no nearby mapped structures');
   if(!data.count)return;
   const assumed=data.count-data.estimates-data.tagged;
   const label=document.createElement('strong'),bar=document.createElement('i');
   const fmt=n=>n.toLocaleString('en-IN');
   label.textContent='Nearby heights · '+fmt(data.count)+' OSM outlines ';
   bar.setAttribute('aria-hidden','true');
   for(const value of [data.tagged,data.estimates,assumed]){
     const span=document.createElement('span');span.style.flex=String(value);bar.append(span);
   }
   el.replaceChildren(label,bar,fmt(data.tagged)+' tagged · '+fmt(data.estimates)+' modelled · '+fmt(assumed)+' assumed');
 }
 function display(k){
   study=false;id=k;clear();lookup.value='';search();
   $('.vw-search').hidden=!!id;
   $('[data-do=plan]').disabled=false;
   const d=records[id],s=sites[id];
   pressed('[data-site]',b=>id===b.dataset.site);
   $('.vw-nav').hidden=!id;
   $('.vw-view').hidden=$('.vw-foot').hidden=$('[data-do=district]').hidden=$('[data-do=fit]').hidden=!id;
   $('[data-do=region]').setAttribute('aria-pressed',String(!id));
   $('.vw-heading').innerHTML=id?'<small>'+d.stage+' · '+d.date+'</small><h2>'+d.name+'</h2>':'<small>Visakhapatnam region</small><h2>3D projects &amp; tours</h2>';
   $('.vw-info').scrollTop=0;
   if(!id){
    stage.classList.remove('vw-testing');
    if(location){
     siteDetails();
     const matches=Object.keys(reader.tours).filter(key=>{
       const [,lo,la]=reader.tours[key];return Math.abs(location[0]-lo)<1e-6&&Math.abs(location[1]-la)<1e-6;
     });
     if(location[0]>=83.334&&location[0]<=83.405&&location[1]>=17.775&&location[1]<=17.83){
       panel.insertAdjacentHTML('afterbegin',coastLink());
       panel.querySelector('.twin-entry').href='../vmrda-coast/#point='+location[0].toFixed(6)+','+location[1].toFixed(6);
     }
     if(matches.length)panel.insertAdjacentHTML('afterbegin',guide.links(matches));
     return;
    }
    const gallery=Object.entries(sites).map(([k,s])=>
      '<button data-site="'+k+'" aria-label="Open '+records[k].name+' in 3D"><img alt="" width="360" height="176" src="./works/card-'+k+'.jpg"><span>'+svg(k)+s.title+'</span></button>').join('');
    panel.innerHTML='<div class="vw-list" aria-label="Illustrated projects">'+gallery+'</div>'+coastLink()+guide.links(['bay','campus'],true)+'<h4>Reading this map</h4><p>Locations are approximate. The models illustrate the projects. Street detail and simplified neighbouring buildings come from OpenStreetMap. Heights are illustrative unless recorded.</p><details><summary>3D sources and limits</summary>'+reliefCredits+'</details><p>Plan placement ±200 m · 43% median area error. Switch to the 2D sheet for planning context. No parcel boundary or approval is established.</p>';
    return;
   }
   $('.vw-foot div').innerHTML='<b>'+s.place+' · '+s.lat.toFixed(4)+'° N</b><span>±200 m plan placement · 43% median area error</span>';
   view();
 }
 function release(){
   ++turn;showing?.abort();showing=null;
   request?.abort();request=null;engine=null;starting=null;
   const old=stage.querySelector('canvas');old.replaceWith(old.cloneNode(false));
 }
 function failed(){
   guide.failed();release();retry++;fly.hidden=true;
   if(location){
     $('.vw-coverage').textContent='3D context unavailable. Use the 2D plan for this location.';
     guide.coverage();
   }
   message.innerHTML='3D unavailable. The 2D plan is still available. <button data-do="retry">Retry 3D</button>';
   options.hidden=inspect.hidden=$('.vw-tools').hidden=$('.vw-layer').hidden=true;
   $('[data-do=district]').hidden=$('[data-do=fit]').hidden=true;
   stage.classList.remove('vw-opening');stage.classList.add('vw-unavailable');
 }
 function action(k,coords){
   if(k==='project-layer')fly.hidden=!id||!coords;
   else if(k==='reel')flightLabel(coords);
   else if(k==='overlay-error'){mix(0);notify('Plan overlay unavailable. Try again or select Read plan.')}
   else if(k==='coverage'){reportCoverage(coords);guide.coverage()}
   else if(k==='baselayer'&&$('.vw-coverage'))$('.vw-coverage').hidden=!coords;
   else if(k==='place')choose(coords);
   else if(k==='here'&&location){
    if(reader.around(location).outside)notify('This point is outside the plan image.');
    else reader.read(null,location);
   }
   else if(k==='building'||k==='read'){
     const feature=k==='building'?coords:null;

     picked=feature?feature.point:coords;inspect.hidden=false;
     const text=inspect.querySelector('span');text.textContent=format(picked);
     const outside=reader.around(picked).outside;
     inspect.querySelector('[data-do=point]').disabled=outside;
     inspect.querySelector('[data-do=point]').title=outside?'Outside the plan image':'Open the selected point in the 2D reader';
     if(feature){
       const a=document.createElement('a');
       a.textContent=(feature.name||feature.kind||'Building').replaceAll('_',' ')+' ↗';
       a.href='https://www.openstreetmap.org/way/'+Number(feature.key);
       a.target='_blank';a.rel='noopener';
       text.replaceChildren(a,document.createElement('br'),feature.attr>0?feature.attr+' m · OSM':feature.attr<0?-feature.attr+' storeys · OSM':feature.estimate?'≈ '+feature.estimate+' m · Google model, 2023':'Height unknown · 5.5 m assumed');
     }
   }
   else if(k==='trial'){setFull(false);setSheet(true);clear();study=true;view();$('.vw-view [data-do=test]').focus({preventScroll:true})}
   else if(k==='point'&&picked)reader.read(null,picked);
   else if(k==='zoom-here'&&picked)choose(picked);
   else if(k==='fallback')failed();
   else if(k==='context-error')notify('Neighbourhood geometry unavailable. Showing the underlying sheet.');
   else if(Object.hasOwn(sites,k))choose(k);
 }
 function mix(n){blend.value=String(n);engine?.blend(n/100)}
 blend.oninput=()=>{custom=true;mix(+blend.value)};
 async function choose(k,instant=false,mode='start'){
   target=[k,instant,mode];
   showing?.abort();showing=new AbortController();
   const key=Object.hasOwn(reader.tours,k)?k:null;
   const stop=key&&reader.tours[key];
   guide.close();
   location=stop?stop.slice(1,3):reader.valid(k)?k:null;
   if(location)k='';
   const n=++turn;options.hidden=true;dialog.dataset.selected=key||(location?'here':k||'coast');
   $('[data-do=layers]').setAttribute('aria-expanded','false');
   display(k);reader.hash(key||k,key?null:location);
   if(key)locationName=guide.open(key,mode);
   if(!k&&!location)setFull(false);
   setSheet(false);fly.hidden=true;flightLabel();
   if(dialog.contains(document.activeElement)&&!document.activeElement.getClientRects().length)$('[data-do=x]').focus({preventScroll:true});
   $('.vw-tools').hidden=$('.vw-layer').hidden=false;
   if(!custom)blend.value=key||k||reader.sheet().preview?'0':location?'20':'63';
   if(!engine){
     stage.classList.add('vw-opening');
     message.textContent='Preparing the 3D map…';
   }
   else if(k)message.textContent='Loading project…';
   else message.textContent='';
   try{
    if(!starting){
     request=new AbortController();
     const sheet=reader.sheet();
     $('[data-do=paper]').textContent=sheet.version;
     light.setAttribute('aria-pressed','true');
     $('[data-do=buildings]').setAttribute('aria-pressed','true');
     $('[data-do=orbit]').setAttribute('aria-pressed','false');
     $('[data-do=pan]').setAttribute('aria-pressed','false');
     const signal=request.signal;
     const url=new URL('./scene.js',import.meta.url);
     url.search=new URL(import.meta.url).search;url.searchParams.set('retry',retry);
     const module=retry?import(url.href):import('./scene.js?v=62268675f6');
     starting=reader.waitFor3D(module,signal).then(m=>{
       if(signal.aborted)return null;
       message.textContent='Loading terrain…';
       const emit=(...args)=>{if(!signal.aborted)action(...args)};
       return reader.waitFor3D(m.engine(stage,sites,sheet,emit,signal),signal,24000);
     });
    }
    const map=await starting;if(!map||n!==turn)return;
    engine=map;mix(+blend.value);
    await reader.waitFor3D(engine.show(k,instant,location,locationName,references,guide.bearing()),showing.signal);
    if(n===turn){
      message.textContent='';stage.classList.remove('vw-unavailable','vw-opening');guide.ready();fly.hidden=!k;
      window.dispatchEvent(new Event('vmr-rendered'));
    }
   }catch(e){if(n===turn){failed();console.warn('Project map unavailable',e.message)}}
 }
 function save(){
   const input=local[id],result=compare(id,input);
   if(!result)return;
   const record={independentExample:true,modelVersion:1,reference:sites[id],brief:{...records[id],values:undefined},limits:explanation(id),inputs:fields(id).map(({label},i)=>[label,Number(input[i])]),result};
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(record,null,2)],{type:'application/json'}));
   a.download='vizag-'+id+'-example.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
 }
 dialog.addEventListener('click',async e=>{
   const b=e.target.closest('button');if(!b)return;
   if(b.dataset.tour){choose(b.dataset.tour,false,b.dataset.model?'model':'start');return}
   if(b.dataset.site){choose(b.dataset.site);return}
   const k=b.dataset.do;if(!k)return;
   if(k==='x')reader.back();
   else if(k==='more')more(!dialog.classList.contains('vw-reading'));
   else if(k==='sheet'){
     engine?.control('stop');
     setSheet(!dialog.classList.contains('vw-expanded'));
   }
   else if(k==='max'){setSheet(false);setFull(!dialog.classList.contains('vw-full'))}
   else if(k==='flight'){setSheet(false);clear();options.hidden=true;$('[data-do=layers]').setAttribute('aria-expanded','false');engine?.control(k)}
   else if(k==='retry'){if(retry>1){window.location.reload();return}$('[data-do=x]').focus({preventScroll:true});choose(...target)}
   else if(k==='copy'){
    const link=window.location.origin+window.location.pathname+window.location.hash;
    try{await navigator.clipboard.writeText(link);notify(guide.key()?'Tour stop link copied.':location?'Location link copied.':'Map link copied. Input edits stay here.')}catch{prompt('Copy this map link',link)}
   }else if(k==='plan')reader.read(id,location);
   else if(k==='zoom-here')action('zoom-here');
   else if(k==='point')action('point');
   else if(k==='region')choose('');
   else if(k==='clear')clear();
   else if(k==='district'||k==='fit'){clear();engine?.control(k)}
   else if(k==='brief'||k==='test'){clear();study=k==='test';view()}
   else if(k==='export')save();
   else if(k==='reset'){delete local[id];trial()}
   else if(k==='layers'){options.hidden=!options.hidden;b.setAttribute('aria-expanded',String(!options.hidden))}
   else if(k==='sat'||k==='paper'){custom=true;mix(k==='sat'?0:100)}
   else engine?.control(k);
 });
 return {
   dismiss,
   location:()=>guide.key()||location,
   reviewTarget:()=>({id,point:picked||location,reference:!picked&&reader.tours[guide.key()]?.[0]}),
   notify,
   async show(k,model=false){
    $('.vw-tools').hidden=$('.vw-layer').hidden=false;
    $('[data-do=x]').focus({preventScroll:true});await choose(k,!k,model?'model':'start');
   },
   leave(){
    guide.close();release();custom=false;setSheet(false);setFull(false);
    stage.classList.remove('vw-unavailable','vw-opening');
    clearTimeout(noticeTimer);$('.vw-notice').textContent='';
   }
 };
}
