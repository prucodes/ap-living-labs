const {xy,ll,clamp,groundPaint,top,left,span,indexBlocks}=await import('./land.js?v=62268675f6')
 .catch(()=>import('./land.js?v=62268675f6&retry=1'));
const $=s=>document.querySelector(s),all=s=>Array.from(document.querySelectorAll(s));
const world=$('#world'),mobile=()=>innerWidth<=720&&innerHeight>520;
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const icons={
 dates:'M3 4h18v16H3zM12 2v20M6 12h3m6 0h3',
 info:'M12 11v5 M12 7.7v.3 M21 12a9 9 0 1 1-18 0a9 9 0 1 1 18 0',back:'M20 12H4m7-7-7 7 7 7',
 cube:'M12 2 3 7v10l9 5 9-5V7L12 2ZM3 7l9 5 9-5m-9 5v10',image:'M3 4h18v16H3zM3 16l6-6 5 5 3-3 4 4M15 8h.1',
 layers:'M2 8 12 3l10 5-10 5L2 8Zm0 4 10 5 10-5M2 16l10 5 10-5',
 plus:'M12 4v16M4 12h16',minus:'M4 12h16',top:'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 0h7v7h-7z',
 tune:'M3 6h7m4 0h7M3 12h12m4 0h2M3 18h3m4 0h11M10 4v4m5 2v4m-9 2v4',x:'M6 6l12 12M6 18 18 6',
 pin:'M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13zM15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
 fit:'M4 9V4h5m6 0h5v5m0 6v5h-5m-6 0H4v-5',play:'M7 4 20 12 7 20Z',pause:'M8 5v14m8-14v14',
 left:'M15 5 8 12l7 7',right:'M9 5l7 7-7 7',out:'M6 18 18 6M6 6h12v12',share:'M9 9h11v12H9zM5 16H3V3h12v2'
};
const icon=k=>'<svg width="17" height="17" fill="'+(k==='play'?'currentColor':'none')+'" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[k]+'"/></svg>';
for(const b of all('[data-icon]'))b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon));
function fadeStatus(message,delay=2400){
 clearTimeout(fadeStatus.t);$('#status').textContent=message;$('#status').hidden=false;
 fadeStatus.t=setTimeout(()=>$('#status').hidden=true,delay);
}
function warn(text){clearTimeout(window.delayWarning);$('#status').hidden=true;$('#notice').hidden=false;$('#notice span').textContent=text}
function showDialog(id){
 pause();toggleSettings(false);
 const d=$(id);d.showModal();d.scrollTop=0;
}
$('#info').onclick=$('#attribution').onclick=()=>showDialog('#sources');
for(const b of all('[data-close]'))b.onclick=()=>b.closest('dialog').close();
for(const d of all('dialog'))d.onclick=e=>{if(e.target===d){const r=d.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close()}};
function toggleSettings(on){$('#options').hidden=!on;$('#settings').setAttribute('aria-expanded',String(on));measure()}
$('#settings').onclick=()=>toggleSettings($('#options').hidden);
$('#closeSettings').onclick=()=>toggleSettings(false);
const stops=[
 [1,'rushikonda',1780,.09,.56,'Follow Beach Road inland. Open Time & plan to compare November views of the coast.'],
 [3,'gitam',705,.55,.67,'Select a campus roof to check its outline and the source of its height.'],
 [0,'rushikonda-town',970,-.08,.69,'Trace the streets between the hillside and the coast. What needs a site visit?'],
 [8,'it-hills',1210,.98,.49,'Follow the mapped approaches to the hills. Which access links need confirmation?'],
 [14,'madhurawada',1060,.4,.67,'Check where heights are estimated. Use Time & plan to compare the neighbourhood across years.'],
 [16,'stadium',590,-.48,.64,'Compare the mapped playing field and stands with the satellite image.'],
 [17,'depot',770,.08,.72,'Follow the approach roads. Use the published plan to prepare a review question.']
];
let data,rows=[],photo,engine,view,active=0,focused=1,selected=null,manual=false,fly=null,playing=false,started=0,raf=0,flat=false,anchors=[],pins=[],dirty=true;
const flags={mode:'model',buildings:true,canopy:true,roads:true,names:true};
const rad=Math.PI/180;
const snap=(i=active,anchor=focused)=>{
 const [x,z]=xy(anchors[anchor]),s=stops[i];
 const [d,a,b]=anchor===s[0]?s.slice(2,5):[680,.1,.69];
 return {x,z,d:d*(mobile()?1.24:1),a,b};
};
const plan=(x,z,label='')=>{
 const [lo,la]=ll(x,z);
 return '../vmrda-plan/#read=lo='+lo.toFixed(6)+'&la='+la.toFixed(6)+'&v=final&mpp=7.0000'+(label?'&title='+encodeURIComponent(label):'');
};
function updateHash(){
 let hash=focused===stops[active][0]?stops[active][1]:'place='+anchors[focused].id;
 if(selected){
   const [lo,la]=ll(selected.x,selected.z);
   hash='point='+lo.toFixed(6)+','+la.toFixed(6)+(selected.i>=0?'&roof='+rows[selected.i][0]:selected.roof?'&roof='+encodeURIComponent(selected.roof):'');
 }
 history.replaceState(null,'','#'+hash);
}
function invalidate(){
 dirty=true;
 if(!raf)raf=requestAnimationFrame(render);
}
let obstacles=[],panned=false;
function panState(enabled){
 if(panned===enabled)return;
 panned=enabled;
 if(enabled){
   $('#plan').textContent='Recenter';
   $('#plan').href='#';
   $('#plan').onclick=e=>{e.preventDefault();go(active,false,focused)};
 }else{
   $('#plan').innerHTML=icon('out')+'Read plan';
   $('#plan').onclick=null;
   $('#plan').href=plan(...xy(anchors[focused]),anchors[focused].label);
 }
 $('#marker').hidden=$('#inspectCentre').hidden=!enabled;
 measure();
}
function measure(){
 if(!engine)return;
 engine.size(innerWidth,innerHeight);
 obstacles=['header','#location','#viewModes','#dates','#inspectCentre','#tools','#card','#key','#imagery','#credit','#options'].map(s=>$(s)).filter(el=>!el.hidden).map(el=>el.getBoundingClientRect());invalidate();
}
window.onresize=measure;
new ResizeObserver(measure).observe($('#card'));
const offset=()=>{
 // On short landscape phones keep the stop label below the map controls.
 if(innerWidth>=568&&innerHeight<=375)return clamp(179/innerHeight-.5,0,.125);
 if(!mobile())return 0;
 const minY=($('#key').hidden?$('#dates'):$('#key')).getBoundingClientRect().bottom;
 const maxY=$('#card').getBoundingClientRect().top;
 return clamp((maxY+minY+29)/(2*innerHeight)-.5,-.16,.125);
};
function showPins(){
 const occupied=obstacles.slice();let shown=0;
 const put=(el,p,label,primary)=>{
   if(!p||shown>=(mobile()?4:8)){el.hidden=true;return}
   const [x,y]=p,w=label.length*6.55+36,r={left:x-w/2,right:x+w/2,top:y-53,bottom:y+4};
   if(r.left<6||r.right>innerWidth-6||r.top<0||r.bottom>innerHeight||occupied.some(b=>r.left<b.right+5&&r.right>b.left-5&&r.top<b.bottom+5&&r.bottom>b.top-5)){
    el.hidden=true;return;
   }
   occupied.push(r);shown++;el.hidden=false;el.classList.toggle('current',primary);
   el.style.left=x+'px';el.style.top=y-17+'px';
 };
 for(const el of pins)el.hidden=true;
 if(panned){
   const y=innerHeight*(.5+offset());
   occupied.push({left:innerWidth/2-12,right:innerWidth/2+12,top:y-12,bottom:y+12});
 }
 if(selected)put(pins.at(-1),engine.project(selected.x,selected.z),'Selected',true);
 if(!flags.names)return;
 const sequence=[focused,...stops.map(s=>s[0]),...anchors.keys()];
 for(const i of new Set(sequence)){
   const a=anchors[i],p=xy(a);
   if(Math.hypot(view.x-p[0],view.z-p[1])>view.d*1.7)continue;
   put(pins[i],engine.project(...p),a.label,focused===i&&!selected);
 }
}
function render(time){
 flushPinch();
 raf=0;
 if(!view||!engine)return;
 if(fly){
   const t=clamp((time-fly.time)/fly.ms,0,1),f=t*t*t*(t*(t*6-15)+10);
   for(const k of ['x','z','a','d','b'])view[k]=fly.from[k]+(fly.to[k]-fly.from[k])*f;
   view.d+=Math.sin(Math.PI*f)*fly.lift;
   if(t>=1){fly=null;started=time}
   dirty=true;
 }else if(playing){
   const elapsed=time-started;
   if(elapsed>5600){
     if(active===stops.length-1)pause();
     else go(active+1,true);
   }else if(!reduced.matches&&!flat){
     view.a=snap().a+elapsed*.000055;dirty=true;
   }
 }
 if(dirty){
   const o=offset();
   if(panned)$('#marker').style.top=(.5+o)*innerHeight+'px';
   try{engine.draw(view,o,!fly&&!pointers.size)}
   catch(err){
     if(!flat){lose();return}
     console.warn(err);interrupt();warn('This view could not be drawn. Retry the map.');return;
   }
   if(!flat&&world.dataset.ready!=='3d')world.dataset.ready='3d';
   $('#north svg').style.transform='rotate('+(-view.a)+'rad)';showPins();dirty=false;
 }
 if((fly||playing)&&!raf)raf=requestAnimationFrame(render);
}
function jump(to,instant=false){
 if(!view||instant||reduced.matches||flat){view={...to};fly=null;started=performance.now()}
 else{
   const da=to.a-view.a;
   to.a=view.a+Math.atan2(Math.sin(da),Math.cos(da));
   const distance=Math.hypot(to.x-view.x,to.z-view.z);
   fly={from:{...view},to,ms:clamp(550+distance*.72,650,2650),lift:Math.min(1350,distance*.46),time:performance.now()};
 }
 invalidate();
}
function pause(){
 playing=false;$('#play').innerHTML=icon('play')+'Play tour';
}
function interrupt(){pause();fly=null;manual=true}
function clearFeature(){
 selected=null;$('#tour').hidden=false;$('#inspect').hidden=true;engine.select(-1);
}
function go(n,keep=false,anchor=null,instant=false){
 if(!engine)return;
 if(!keep)pause();
 active=(n+stops.length)%stops.length;
 const s=stops[active];focused=anchor??s[0];manual=false;
 clearFeature();panState(false);toggleSettings(false);
 const a=anchors[focused],isStop=focused===s[0];
 $('#title').textContent=a.label;$('#question').textContent=isStop?s[5]:'Mapped reference from OpenStreetMap. Select a roof to inspect it or open this point on the plan.';
 $('#mapped').href=a.url;$('#mapped').title='Open '+a.label+' on OpenStreetMap';
 $('#counter').textContent=isStop?String(active+1).padStart(2,'0')+' / 0'+stops.length:'OSM';
 $('#plan').href=plan(...xy(a),a.label);
 for(const b of all('#location button'))b.setAttribute('aria-pressed',String((b.dataset.stop==='0')===(a.area==='rush')));
 for(const [i,b] of all('#steps button').entries())b.setAttribute('aria-current',String(isStop&&i===active));
 jump(snap(),instant);updateHash();measure();
}
function pickPlace(i){
 const j=stops.findIndex(s=>s[0]===i);
 go(j>=0?j:anchors[i].area==='rush'?0:4,false,i);
}
function inspect(hit,move=false){
 if(!hit)return;
 const {i,x,z}=hit;
 if(x<data.window[0]-.1||x>data.window[2]+.1||z<data.window[1]-.1||z>data.window[3]+.1){
   fadeStatus('Outside the pilot window. Choose a place to return.');return;
 }
 interrupt();panState(false);toggleSettings(false);selected=hit;engine.select(i);
 $('#tour').hidden=true;$('#inspect').hidden=false;
 const [lo,la]=ll(x,z);
 const nearest=stops.map(([i],n)=>{const [px,pz]=xy(anchors[i]);return [n,Math.hypot(px-x,pz-z)]}).sort((a,b)=>a[1]-b[1])[0][0];
 for(const b of all('#location button'))b.setAttribute('aria-pressed',String((b.dataset.stop==='0')===(nearest<4)));
 if(move){active=nearest;focused=stops[active][0]}
 $('#position').textContent=la.toFixed(5)+'° N   '+lo.toFixed(5)+'° E';
 $('#pointPlan').href=plan(x,z);
 let osm='https://www.openstreetmap.org/';
 if(i>=0){
   const [id,h,type,,score,name]=rows[i],detected=typeof id==='string';
   $('#kind').textContent=detected?'Detected outline · Google v3':'Mapped outline · OpenStreetMap';
   $('#feature').textContent=!detected&&name?name:type==='u'?'Height unavailable':type==='m'?'Mapped height':'Estimated height';
   const text={m:'OSM height tag · '+h+' m.',l:'About '+Math.round(h)+' m from mapped levels × 3.1 m.',t:'About '+h+' m from the 2023 satellite model.',u:'Flat outline only. No supported height for this feature.'};
   $('#desc').textContent=text[type]+(detected?' Roof detection from 2023 or earlier. Verify on site.':' Community map, subject to verification.');
   $('#source').href=detected?'https://sites.research.google/gr/open-buildings/':osm+'way/'+id;
 }else{
   $('#kind').textContent=flags.mode==='photo'?'Satellite view':'Review point';
   $('#feature').textContent=hit.roof&&!rows.length?'Checking outline…':'Selected location';
   $('#desc').textContent='Check the published sheet for this point. An empty area in the model cannot confirm vacant land.';
   $('#source').href=osm+'?mlat='+la+'&mlon='+lo+'#map=18/'+la+'/'+lo;
 }
 if(move)jump({...snap(),x,z,d:490,b:.82},true);
 updateHash();measure();
}
function setMode(mode){
 flags.mode=mode;
 for(const b of all('[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===mode));
 $('#key').hidden=mode!=='height';$('#imagery').hidden=mode!=='photo';
 for(const id of ['roads','buildings','canopy'])$('#'+id).disabled=mode==='photo'||id==='canopy'&&(flat||mode==='height'||(!hasTrees&&!deferTrees))||id==='buildings'&&(!rows.length||mode==='height');
 if(mode==='height')flags.buildings=$('#buildings').checked=true;
 engine?.style(flags);measure();
}
let opening=0,reviewAttempts=0,reviewModule;
async function openReview(params=new URLSearchParams(),route){
 const id=++opening;
 interrupt();toggleSettings(false);
 const a=anchors[focused],point=route?route.point:selected?ll(selected.x,selected.z):panned?ll(view.x,view.z):[a.lon,a.lat];
 const title=route?route.title:selected?'Selected location':panned?'Map centre':a.label;
 const d=$('#compare');
 $('#compare-title').textContent=title;
 $('#compareState').textContent='Opening review…';$('#compareState').hidden=false;
 $('#retryLayer').hidden=true;
 if(!d.open)d.showModal();
 d.scrollTop=0;
 try{
   const entry='./compare.js?v=62268675f6';
   const mod=reviewModule||await bounded(onceMore(()=>{
     const n=reviewAttempts++;
     return import(n?entry+'&retry='+n:entry);
   }),7000);
   reviewModule=mod;
   if(!d.open||id!==opening)return;
   mod.compare(point,title,params,anchors,point=>{
     if(route)route.show=point;
     else{const [x,z]=xy({lon:point[0],lat:point[1]});inspect({i:-1,x,z},true)}
     d.close();
   });
 }catch{
   if(id!==opening)return;
   $('#compareState').textContent='Review unavailable. Retry here or close to open the map.';
   $('#retryLayer').hidden=false;$('#retryLayer').onclick=()=>openReview(params,route);
 }
}
function setup(){
 $('#dates').disabled=false;
 $('#inspectCentre').onclick=()=>inspect(engine.pick(innerWidth*.5,innerHeight*(.5+offset())));
 $('#dates').onclick=()=>openReview();
 $('#compare').addEventListener('close',()=>{if($('#compare').open)return;++opening;updateHash();$('#dates').focus({preventScroll:true})});
 for(const b of all('#location button'))b.onclick=()=>go(Number(b.dataset.stop));
 for(const [i,s] of stops.entries()){
  const b=document.createElement('button');b.title=anchors[s[0]].label;b.setAttribute('aria-label',b.title);
  b.onclick=()=>go(i);$('#steps').append(b);
 }
 for(const [i,a] of [...anchors,{label:'Selected'}].entries()){
   const b=document.createElement('button');b.className='pin';b.textContent=a.label;b.hidden=true;
   b.onclick=()=>i<anchors.length?pickPlace(i):jump({...view,x:selected.x,z:selected.z,d:430});
   pins.push(b);$('#pins').append(b);
   if(i===anchors.length)continue;
   const link=document.createElement('button');link.textContent=a.label;
   const k=document.createElement('small');k.textContent=a.kind;link.append(k);link.onclick=()=>{$('#places').close();pickPlace(i)};
   $('#choices').append(link);
 }
 $('#allPlaces').onclick=()=>showDialog('#places');
 $('#play').onclick=()=>{
   // The stop card and plan link already point at the destination.
   // Let an active approach land there, then hold until Play.
   if(playing){pause();return}
   if(active===stops.length-1)go(0);
   else if(manual||focused!==stops[active][0])go(active);
   playing=true;started=performance.now();$('#play').innerHTML=icon('pause')+'Pause';invalidate();
 };
 $('#prev').onclick=()=>go(active-1);$('#next').onclick=()=>go(active+1);
 $('#dismiss').onclick=()=>go(active,false,focused);
 $('#share').onclick=async()=>{try{await navigator.clipboard.writeText(location.href);fadeStatus('Point link copied')}catch{prompt('Copy this point link',location.href)}};
 for(const b of all('[data-mode]'))b.onclick=()=>{pause();setMode(b.dataset.mode)};
 for(const b of all('#options input'))b.onchange=()=>{flags[b.id]=b.checked;engine.style(flags);invalidate();
   if(b.id==='canopy'&&b.checked&&deferTrees)loadTrees();};
 $('#reset').onclick=()=>go(active,false,focused);
 $('#north').onclick=()=>{interrupt();jump({...view,a:0})};
 $('#top').onclick=()=>{interrupt();jump({...view,b:view.b>1.5?.62:1.565})};
 $('#closer').onclick=()=>adjust(0,0,.68);$('#further').onclick=()=>adjust(0,0,1.48);
}
function adjust(da,db,zoom,panX=0,panZ=0){
 if(!view)return;
 interrupt();
 if(panX||panZ){
   if(selected){
     const original={...view};
     go(active,false,focused,true);view=original;manual=true;
   }
   panState(true);
 }
 const scale=view.d*(flat?1.26:.87)/innerHeight,c=Math.cos(view.a),s=Math.sin(view.a);
 view.x=clamp(view.x-scale*(panX*c+panZ*s/Math.sin(view.b)),data.window[0],data.window[2]);
 view.z=clamp(view.z-scale*(panZ*c/Math.sin(view.b)-panX*s),data.window[1],data.window[3]);
 view.a+=flat?0:da;view.b=flat?Math.PI/2:clamp(view.b+db,.28,1.565);
 view.d=clamp(view.d*zoom,175,3200);invalidate();
}
const pointers=new Map();let drag=false,pinch=null,pinchPending=false;
function pair(){
 const [a,b]=Array.from(pointers.values());
 if(!a||!b)return null;
 return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(10,Math.hypot(a.x-b.x,a.y-b.y))};
}
// Two touches arrive as separate pointer moves. Resolve their midpoint once
// per frame so a symmetric pinch does not pan or clear the selected point.
function flushPinch(){
 if(!pinchPending)return;
 pinchPending=false;
 const next=pair();
 if(!pinch||!next)return;
 const dx=next.x-pinch.x,dy=next.y-pinch.y;
 const pan=pinch.pan||Math.hypot(dx,dy)>=4;
 adjust(0,0,pinch.d/next.d,pan?dx:0,pan?dy:0);
 if(pan)pinch={...next,pan:true};else pinch.d=next.d;
}
function releasePointer(e){
 if(!pointers.has(e.pointerId))return false;
 if(e.type==='pointerup')flushPinch();
 pointers.delete(e.pointerId);pinch=pair();pinchPending=false;
 return true;
}
function clearTouches(){pointers.clear();pinch=null;pinchPending=false;drag=false}
world.oncontextmenu=e=>e.preventDefault();
world.onpointerdown=e=>{
 if(!engine)return;interrupt();if(!$('#options').hidden)toggleSettings(false);world.setPointerCapture(e.pointerId);
 if(!pointers.size)drag=false;else drag=true;
 pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(pointers.size===2)pinch=pair();
 world.focus({preventScroll:true});
};
world.onpointermove=e=>{
 const p=pointers.get(e.pointerId);if(!p)return;
 const dx=e.clientX-p.x,dy=e.clientY-p.y;
 if(!drag&&Math.hypot(dx,dy)<4)return;
 drag=true;p.x=e.clientX;p.y=e.clientY;
 if(pinch){pinchPending=true;invalidate()}
 else if(flat||e.shiftKey||e.buttons===2)adjust(0,0,1,dx,dy);
 else adjust(-dx*.006,dy*.005,1);
};
window.addEventListener('pointerup',e=>{
 if(!releasePointer(e))return;invalidate();
 if(!drag&&!pointers.size)inspect(engine.pick(e.clientX,e.clientY));
});
for(const type of ['pointercancel','lostpointercapture'])window.addEventListener(type,releasePointer);
window.addEventListener('blur',clearTouches);
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTouches();pause()}});
world.addEventListener('wheel',e=>{e.preventDefault();adjust(0,0,Math.exp(clamp(e.deltaY*.0018,-.36,.36)))},{passive:false});
world.onkeydown=e=>{
 if(!engine)return;
 const delta={ArrowLeft:[-.12,0,1],ArrowRight:[.12,0,1],ArrowUp:[0,.09,1],ArrowDown:[0,-.09,1],'+':[0,0,.8],'=':[0,0,.8],'-':[0,0,1.25]}[e.key];
 if(delta){
   e.preventDefault();
   if((flat||e.shiftKey)&&e.key.startsWith('Arrow'))adjust(0,0,1,-delta[0]*550,delta[1]*550);
   else adjust(...delta);
 }else if(e.key==='Enter')inspect(engine.pick(innerWidth*.5,innerHeight*(.5+offset())));
};
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&!$('dialog[open]')){if(!$('#options').hidden)toggleSettings(false);else if(selected)go(active,false,focused);else pause()}
});
// Preserve navigation, imagery, the source panel and plan handoff on machines without WebGL.
const help=$('#help').textContent,mapLabel=world.getAttribute('aria-label');
function fallback(preview=false){
 flat=true;
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d'),lookup=indexBlocks(rows);
 world.replaceChildren(canvas);$('#north').hidden=$('#top').hidden=true;
 $('#help').textContent='Drag to pan. Scroll or pinch to zoom. Choose a footprint to inspect the source.';
 world.setAttribute('aria-label',$('#help').textContent);
 world.dataset.ready=preview?'preview':'2d';
 $('#canopy').disabled=true;$('#canopy').checked=false;
 $('[data-mode=model]').lastChild.nodeValue=preview?'3D…':'Map';
 let k,x0,z0,sel=-1;
 return {
  size(w,h){if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}},style(){},select(i){sel=i},
  project(x,z){return [(x-x0)*k,(z-z0)*k]},
  pick(x,z){x=x/k+x0;z=z/k+z0;return {x,z,i:flags.buildings&&flags.mode!=='photo'?lookup(x,z):-1}},
  draw(v,o){
    v.a=0;v.b=Math.PI/2;k=innerHeight/(v.d*1.26);
    x0=v.x-innerWidth*.5/k;z0=v.z-innerHeight*(.5+o)/k;
    c.setTransform(k,0,0,k,-x0*k,-z0*k);c.fillStyle='#bdcfce';c.fillRect(x0,z0,innerWidth/k,innerHeight/k);
    c.drawImage(photo,left,top,span,span);
    if(flags.mode==='photo')return;
    groundPaint(c,data,flags.roads);
    if(flags.buildings)for(const [i,[,h,m,r]] of rows.entries()){
      c.beginPath();for(const p of r)c.lineTo(...p);c.closePath();
      c.fillStyle=i===sel?'#2bffcc':flags.mode==='height'?{t:'#f2933e',m:'#0b9174',l:'#935acc',u:'#a0afb8'}[m]:h?'#f2ecda':'#e8d9c577';
      c.fill();c.lineWidth=1/k;c.strokeStyle='#333f4255';c.stroke();
    }
  }
 };
}
function bounded(p,ms=11000){
 let timer;return Promise.race([p,new Promise((_,fail)=>timer=setTimeout(()=>fail(Error('Request timed out')),ms))]).finally(()=>clearTimeout(timer));
}
// Retry an interrupted request once, within the same outer deadline.
async function onceMore(open){
 const started=performance.now();
 try{return await open(false)}
 catch(first){
   if(performance.now()-started>14000)throw first;
   await new Promise(done=>setTimeout(done,240));
   return open(true);
 }
}
function get(url,image=false,priority='auto'){return onceMore(()=>request(url,image,priority))}
async function request(url,image,priority){
 const ctrl=new AbortController(),abort=()=>ctrl.abort();
 // Allow slow but active transfers. A silent connection must not hang the view.
 const limit=setTimeout(abort,30000);
 let idle=setTimeout(abort,10500);
 try{
   const r=await fetch(url,{signal:ctrl.signal,priority});if(!r.ok)throw Error('Data unavailable '+r.status);
   let blob;
   if(r.body?.getReader){
     const stream=r.body.getReader(),parts=[];
     for(;;){
       const {value,done}=await stream.read();if(done)break;
       parts.push(value);clearTimeout(idle);idle=setTimeout(abort,10500);
     }
     blob=new Blob(parts,{type:r.headers.get('content-type')||''});
   }else blob=await r.blob();
   if(!image){
     if(url.includes('.json.gz')){
       const sig=new Uint8Array(await blob.slice(0,2).arrayBuffer());
       if(sig[0]===31&&sig[1]===139){
         const stream=blob.stream().pipeThrough(new DecompressionStream('gzip'));
         return new Response(stream).json();
       }
     }
     return JSON.parse(await blob.text());
   }
   const uri=URL.createObjectURL(blob);
   try{const img=new Image();img.src=uri;await img.decode();return img}finally{URL.revokeObjectURL(uri)}
 }finally{clearTimeout(limit);clearTimeout(idle)}
}
async function modelData(name,priority){
 const read=async packed=>{
   const value=await request(name+(packed?'.gz':'')+'?v=62268675f6',false,priority);
   if(name==='blocks.json'?!value?.buildings?.length:!value?.anchors?.length||!value.window)throw Error('Incomplete model data');
   return value;
 };
 return onceMore(retry=>read(!retry&&typeof DecompressionStream==='function'));
}
let hasTrees=false,deferTrees=false;
window.addEventListener('hashchange',()=>location.reload());
const detail='../vmrda-plan/works/detail/-1_0';
async function loadTrees(){
 if(flat)return;
 deferTrees=false;$('#canopy').disabled=true;
 try{
   const img=await bounded(get(detail+'_ch.png',true,'low'),31000);
   if(flat)return;
   engine.grow(img);hasTrees=true;$('#canopy').disabled=flags.mode!=='model';invalidate();
 }catch{$('#canopy').checked=false;$('#canopy').parentElement.firstChild.textContent='Canopy unavailable'}
}
function lose(){
 if(flat&&world.dataset.ready==='2d')return;
 if(!flat)interrupt();
 engine=fallback();engine.select(selected?.i??-1);setMode(flags.mode);
 warn('3D unavailable. Showing the 2D map.');
}
function resolveRoof({x,z,roof}){
 return rows.findIndex(r=>{
   if(String(r[0])!==roof)return false;
   // Allow rounding to six decimals and precise wall clicks, never trust a URL alone.
   const ring=r[3];let inside=false;
   for(let n=0,m=ring.length-1;n<ring.length;m=n++){
     const [a,b]=ring[n],[c,d]=ring[m],u=c-a,v=d-b;
     const t=clamp(((x-a)*u+(z-b)*v)/(u*u+v*v||1),0,1);
     if(Math.hypot(x-a-t*u,z-b-t*v)<.15)return true;
     if((b>z)!==(d>z)&&x<u*(z-b)/v+a)inside=!inside;
   }
   return inside;
 });
}
// A shared evidence link needs neither the 3D map nor its background downloads.
// The build copies only the pilot bounds and the small landmark list into this module.
const stopsIndex={"window":[-6883.5,-110.6,635.4,5975.1],"anchors":[{"lon":83.3848672,"lat":17.7930699,"label":"Rushikonda","id":784255233},{"lon":83.3854858,"lat":17.7810023,"label":"Rushikonda Beach","id":562030077},{"lon":83.3821084,"lat":17.7785704,"label":"Rushikonda peak","id":784285614},{"lon":83.3773708,"lat":17.781665,"label":"GITAM University","id":365146357},{"lon":83.3749326,"lat":17.7806867,"label":"GITAM School of Architecture","id":395741686},{"lon":83.3765997,"lat":17.7811554,"label":"Sir Arthur Cotton Bhavan","id":313810321},{"lon":83.3746555,"lat":17.7846774,"label":"GITAM Hospital","id":7787057245},{"lon":83.3845099,"lat":17.7891792,"label":"Beach Road","id":454334788},{"lon":83.3913114,"lat":17.7949743,"label":"IT Hills Junction","id":14182460096},{"lon":83.3883183,"lat":17.7993647,"label":"IT SEZ Road","id":454334779},{"lon":83.3811637,"lat":17.8029942,"label":"STPI, Hitech City","id":134101935},{"lon":83.3903041,"lat":17.8057502,"label":"Hill Number 2","id":14182496085},{"lon":83.3873252,"lat":17.8116997,"label":"Hill Number 3","id":14182496086},{"lon":83.3702905,"lat":17.7941913,"label":"IT Hill No. 4","id":1433988390},{"lon":83.3540167,"lat":17.8102465,"label":"Madhurawada","id":12395006159},{"lon":83.3556183,"lat":17.8087662,"label":"Old NH16 Road","id":839529003},{"lon":83.3522211,"lat":17.7974479,"label":"ACA-VDCA Cricket Stadium","id":6719981},{"lon":83.3666729,"lat":17.8065678,"label":"APSRTC Bus Depot","id":1415869615},{"lon":83.3635608,"lat":17.8049549,"label":"Midhilapuri VUDA Colony","id":12395006149},{"lon":83.3434384,"lat":17.8205843,"label":"Gayatri Vidhya Parishad College","id":1318055282},{"lon":83.3846125,"lat":17.8193157,"label":"Madhurawada IT and ITES Park","id":839526936}]};
async function reviewFirst(hash){
 const params=new URLSearchParams(hash);
 if(!stopsIndex||!['timeline','plan','radar'].includes(params.get('view')))return hash;
 anchors=stopsIndex.anchors;
 const stop=stops.find(s=>s[1]===hash.split('&')[0])||stops[0];
 const a=anchors.find(a=>String(a.id)===params.get('place'))||anchors[stop[0]];
 const route={point:[a.lon,a.lat],title:a.label};
 if(params.has('point')){
   const pair=params.get('point').split(',').map(Number);
   const [x,z]=xy({lon:pair[0],lat:pair[1]}),[x0,z0,x1,z1]=stopsIndex.window;
   if(pair.length!==2||!Number.isFinite(x)||!Number.isFinite(z)||x<x0-.1||x>x1+.1||z<z0-.1||z>z1+.1){
     warn('Outside the pilot. Choose a place to review.');return 'rushikonda';
   }
   route.point=pair;route.title='Selected location';
 }
 const closed=new Promise(resolve=>$('#compare').addEventListener('close',resolve,{once:true}));
 clearTimeout(window.delayWarning);$('#status').hidden=true;
 openReview(params,route);
 await closed;
 const next=route.show?'point='+route.show.join(','):hash.split('&view=')[0];
 history.replaceState(null,'','#'+next);
 $('#status').textContent='Opening coast…';$('#status').hidden=false;
 window.watchMap();
 return next;
}
async function boot(){
 const hash=await reviewFirst(location.hash.slice(1)),q=new URLSearchParams(hash);
 // Give the map and navigation priority. Geometry and WebGL can arrive later.
 const first=Promise.all([modelData('places.json','high'),get(detail+'.jpg',true,'high')]);
 [data,photo]=await bounded(first,31000);
 if(!data?.anchors?.length||!photo)throw Error('Base map unavailable');
 anchors=data.anchors;
 engine=fallback(true);setup();setMode('model');
 $('[data-mode=height]').disabled=true;$('#buildings').checked=false;

 const i=stops.findIndex(s=>s[1]===hash.split('&')[0]);
 const j=anchors.findIndex(a=>String(a.id)===q.get('place'));
 go(i>=0?i:j>=0&&anchors[j].area!=='rush'?4:0,false,j>=0?j:null,true);
 if(q.has('point')){
   const [lon,lat]=q.get('point').split(',').map(Number),[x,z]=xy({lon,lat});
   if(Number.isFinite(x)&&Number.isFinite(z)){
     inspect({x,z,i:-1,roof:q.get('roof')},true);
   }
 }
 clearTimeout(window.delayWarning);$('#status').hidden=$('#notice').hidden=true;
 // Start the bulky data only after the map is usable. Fetch priority hints
 // alone do not prevent bandwidth contention on all phone browsers.
 const [blocks,dem,lib]=await Promise.allSettled([
   bounded(modelData('blocks.json','low'),31000),
   bounded(get(detail+'.png',true,'low'),31000),
   bounded(onceMore(retry=>retry?import('./scene.js?v=62268675f6&retry=1'):import('./scene.js?v=62268675f6')),30000)]);
 rows=blocks.value?.buildings||[];
 $('#buildings').checked=flags.buildings=!!rows.length;
 $('[data-mode=height]').disabled=!rows.length;
 // Reuse the camera, tour, visible layers and current point, even after a long wait.
 if(lib.value&&dem.value){
   try{
     engine=lib.value.createScene(world,data,photo,dem.value,rows,lose);
     flat=false;
     if(!manual||selected){const target=snap();view.a=target.a;view.b=selected ? .82 : target.b}
     $('#north').hidden=$('#top').hidden=false;
     $('#help').textContent=help;world.setAttribute('aria-label',mapLabel);
     $('[data-mode=model]').lastChild.nodeValue='3D model';
     deferTrees=!!rows.length&&(navigator.connection?.saveData||/^(slow-2g|2g|3g)$/.test(navigator.connection?.effectiveType));
     flags.canopy=$('#canopy').checked=!!rows.length&&!deferTrees;
     setMode(flags.mode);
   }catch(err){console.warn(err);lose()}
 }else lose();
 if(selected?.roof&&rows.length){
   const {x,z}=selected;
   inspect({x,z,i:resolveRoof(selected)});
 }else if(selected?.roof)$('#feature').textContent='Selected location';
 if(!rows.length)warn('Building data unavailable. Showing the base map.');
 else if(!flat&&!deferTrees){
   const schedule=()=>requestAnimationFrame(()=>requestAnimationFrame(loadTrees));
   if($('#compare').open)$('#compare').addEventListener('close',schedule,{once:true});else schedule();
 }
}
boot().catch(e=>{console.warn(e);warn('The coast data could not be opened. Use Plan reader or retry.')});
