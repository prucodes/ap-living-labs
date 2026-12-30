// Real place references and off-map design exercises are separate views.
// Each action which reads the plan resolves to the gazetteer point only.
const routes=[['bay','rush','kapula','bheem'],['campus','beach','metro','freight']];
const topics={
 bay:[-32,'Waterfront district','Which signed schedule and boundary map can confirm whether this place is included?','Follow the footbridge from the terraces to the water. Could the waterfront stay open to everyone?'],
 rush:[-48,'Headland walk','What survey and coastal access records would we need before discussing a hillside site?','Look at the path around the curved pavilion. How could people reach the lookout without stairs?'],
 kapula:[-24,'Rain garden','Which drainage plan and water body records should we check before reviewing a layout?','Trace the path around the planted pond. Where could overflow go without cutting off the walk?'],
 bheem:[-55,'Heritage walk','What street and heritage records would help us check the effect on existing public access?','Follow the arcades to the seafront. Where would pedestrians cross the road?'],
 campus:[18,'IT campus','Which walking routes and transit stops would serve a campus entrance?','Look beneath the garden bridge. Is there a continuous shaded route from the crossing?'],
 beach:[-42,'Beach promenade','Which public access points should a beach walk connect?','Look at the shade sails and seating terraces. How could a wheelchair user reach the water’s edge?'],
 metro:[34,'Metro interchange','Where would we need pedestrian counts before choosing an interchange site?','Follow a passenger from the bus loop to the platforms. Is there a step-free transfer?'],
 freight:[52,'Freight yard','Which truck routes and pedestrian crossings should a freight access study check?','Watch the moving crane. Where can workers walk without crossing a loading lane?']
};
const points={bay:'Footbridge',rush:'Lookout',kapula:'Pond',bheem:'Clock tower',campus:'Skybridge',beach:'Gateway',metro:'Transfer',freight:'Crane'};
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const num=i=>String(i+1).padStart(2,'0');
const symbol={
 play:'M7 4L19 12 7 20Z',pause:'M8 5V19 M16 5V19',prev:'M15 5L8 12 15 19',next:'M9 5L16 12 9 19'
};
const icon=k=>'<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5"><path d="'+symbol[k]+'"/></svg>';
export function coastLink(key=''){
 const stop=key==='bay'?'madhurawada':key==='rush'?'rushikonda':'';
 return '<a class="twin-entry" href="../vmrda-coast/'+(stop?'#'+stop:'')+'"><span>Coastal digital twin <em>Pilot</em><small>Rushikonda · Madhurawada</small></span>↗</a>';
}
export function createGuide(dialog,reader,{choose,notify,clear,engine,svg,reliefCredits}){
 const $=s=>dialog.querySelector(s),stage=$('.vw-stage');
 const aside=document.createElement('section'),stamp=document.createElement('div');
 aside.id='tour-info';aside.className='vg-panel';aside.hidden=true;aside.setAttribute('aria-label','Guided 3D tour');
 dialog.insertBefore(aside,$(".vw-notice"));
 stamp.className='vg-stamp';stamp.hidden=true;stage.append(stamp);
 const title=k=>k==='bheem'?'Bheemili':reader.tours[k][0];
 const modelName=k=>topics[k][1];
 const bar=()=>$('.vg-progress i');
 let key=null,route,index,bay,running=false,model=false,ready=false,loading=false,done=false,serial=0;
 let closeUp=false,raf,elapsed=0,last,orbit=false,requestModel=false,studyLoad;
 const flightMs=5600,studioMs=9400;
 const resetDetail=()=>{closeUp=false;$('[data-guide=detail]').innerHTML=svg('fit')+points[key]};
 const links=(keys,home=false)=>'<div class="vg-links">'+keys.map(k=>
   '<button data-tour="'+k+'"'+(home?'':' data-model="1"')+'>'+svg(home?'orbit':'cube')+'<span><b>'+(home?(k==='bay'?'Bay Tech City':'City design studies'):modelName(k))+'</b><em>'+
    (home?(k==='bay'?'Guided flight · Boundary unverified':'Campus, beach, metro & freight'):'Open 3D design study')+'</em></span>↗</button>').join('')+'</div>';
 function render(){
   const [,,question,idea]=topics[key];
   aside.innerHTML='<button class="vw-sheet" data-do="sheet" aria-controls="tour-info" aria-expanded="false">Details ↑</button><div class="vg-title"><small>'+(bay?'Bay Tech City':'City design studies')+' · '+num(index)+' / '+num(route.length-1)+'</small>'+
    '<button data-do="copy" aria-label="Copy tour stop link" title="Copy tour stop link">'+svg('copy')+'</button></div>'+
    '<h2 aria-live="polite">'+title(key)+'</h2>'+
    '<div class="vg-caveat">'+(bay?'Place reference only · Boundary unverified':'Place reference · Illustrative study only')+'</div>'+
    '<div class="vg-mode"><button data-guide="map">'+svg('high')+'Place map</button><button data-guide="study">'+svg('cube')+'<span aria-live="polite">Concept model</span></button></div>'+
    '<div class="vg-controls"><button data-guide="prev" aria-label="Previous stop">'+icon('prev')+'</button>'+
    '<button data-guide="toggle"></button><button data-guide="next" aria-label="Next stop">'+icon('next')+'</button></div>'+
    '<div class="vg-progress"><i></i></div>'+
    '<div class="vg-question"><small>For review</small><h3>'+question+'</h3>'+
    '<div><button data-guide="brief">Review brief ↗</button><button data-guide="read">Read plan ↗</button></div></div>'+
    '<p class="vg-limits">Plan placement ±200 m · 43% median area error</p>'+
    (bay?'<button data-guide="sources">Notification tracker ↗</button>':'')+
    (key==='bay'||key==='rush'?coastLink(key):'')+
    '<p class="vg-detail"><b>'+modelName(key)+' · Design exercise</b>'+idea+'</p>'+
    '<h4>Tour stops</h4><div class="vg-list">'+route.map((k,i)=>'<button data-go="'+k+'" aria-pressed="'+(i===index)+'"><i>'+num(i)+'</i><span>'+title(k)+'</span><em>'+modelName(k)+'</em></button>').join('')+'</div>'+
    '<details><summary>Sources and limits</summary><p>'+(bay?'The Notification Tracker links to reporting. The signed schedule and official extent are unverified. ':'')+
    'The map uses a place name from the reader index. The separate models are imagined examples. They do not show actual buildings, proposals, approvals or property lines.</p><p class="vg-data" role="status">Loading map context…</p>'+reliefCredits+'</details>'+
    '<button class="vg-other" data-tour="'+(bay?'campus':'bay')+'">'+(bay?'Explore city design studies':'Fly through Bay Tech City')+' →</button>';
   aside.scrollTop=0;
   stamp.innerHTML='<span><b>'+modelName(key)+'</b>Concept only · Off map</span><button data-guide="detail">'+svg('fit')+points[key]+'</button><button data-guide="spin" aria-label="Animate model">'+svg('orbit')+'</button>';
 }
 function update(){
   if(!key)return;
   const toggle=$('[data-guide=toggle]');
   toggle.innerHTML=icon(running?'pause':'play')+(running?'Pause tour':done?'Replay tour':elapsed?'Resume tour':'Play tour');
   toggle.setAttribute('aria-label',toggle.textContent);
   for(const [k,on] of [['map',!model],['study',model],['spin',orbit]]){
     $('[data-guide='+k+']').setAttribute('aria-pressed',String(on));
   }
   $('[data-guide=spin]').hidden=reduced.matches;
   $('[data-guide=spin]').setAttribute('aria-label',orbit?'Pause model motion':'Animate model');
   $('[data-guide=study]').disabled=loading||!ready;
   $('[data-guide=study] span').textContent=loading?'Loading…':'Concept model';
   $('[data-guide=toggle]').disabled=!ready;
   stamp.hidden=!model;
   dialog.classList.toggle('vg-model',model);
   document.body.classList.toggle('vg-model',model);
   if(ready)reader.hash(key,null,model);
   bar().style.transform='scaleX('+Math.min(1,elapsed/(flightMs+studioMs))+')';
 }
 function tick(now){
   if(!running||!ready||loading||document.hidden)return;
   elapsed+=Math.min(225,now-last);last=now;
   const total=flightMs+studioMs;
   bar().style.transform='scaleX('+Math.min(1,elapsed/total)+')';
   if(!model&&elapsed>=flightMs){study();return}
   if(elapsed>=total){
     if(index===route.length-1){done=true;pause()}
     else choose(route[index+1],false,'continue');
     return;
   }
   raf=requestAnimationFrame(tick);
 }
 function schedule(){
   cancelAnimationFrame(raf);
   last=performance.now();
   if(running&&ready&&!loading)raf=requestAnimationFrame(tick);
   engine()?.playStudy(orbit||running&&model);
   update();
 }
 function pause(){
   if(!key)return;
   running=orbit=requestModel=false;schedule();
 }
 function discard(){
   ++serial;studyLoad?.abort();studyLoad=null;loading=model=false;
   engine()?.removeStudy();
 }
 function map(){
   discard();done=false;elapsed=0;pause();
 }
 async function study(){
   if(!ready||loading||model)return;
   const seq=++serial;loading=true;clear();$('.vw-options').hidden=true;
   studyLoad=new AbortController();
   $('[data-do=layers]').setAttribute('aria-expanded','false');
   update();
   try{
     const ok=await reader.waitFor3D(engine().openStudy(key),studyLoad.signal,8000);
     if(seq!==serial)return;
     if(!ok)throw Error('Model did not open');
     studyLoad=null;
     model=true;elapsed=flightMs;loading=false;orbit=running&&!reduced.matches;resetDetail();
   }catch(e){
     if(seq!==serial)return;
     // A delayed import must not replace the map after timeout or navigation.
     map();
     notify('Model unavailable. Retry Concept model or choose another stop.');
     console.warn('Study unavailable',e.message);
     return;
   }
   schedule();
 }
 function go(k){
   const active=running,focus=document.activeElement?.dataset?.guide;
   choose(k,false,active?'continue':model?'model':'manual');
   if(focus)$('[data-guide='+focus+']')?.focus({preventScroll:true});
 }
 function handle(e){
   if(!key)return;
   const b=e.target.closest('button');if(!b)return;
   if(b.dataset.do==='fit'&&model)resetDetail();
   if(b.dataset.go){go(b.dataset.go);return}
   const k=b.dataset.guide;
   if(!k)return;
   if(k==='map'){
     if(!model)engine()?.control('fit');
     map();return;
   }
   if(k==='detail'){
     pause();closeUp=!closeUp;engine()?.control(closeUp?'detail':'fit');
     b.innerHTML=svg('fit')+(closeUp?'Full model':points[key]);return;
   }
   if(k==='study'){pause();if(!model)study();return}
   if(k==='spin'){
     running=false;orbit=!orbit;
     if(orbit)engine()?.control('turn');
     schedule();return;
   }
   if(k==='toggle'){
     if(running){engine()?.hold(true);pause()}
     else if(done)choose(route[0],false,'continue');
     else{engine()?.hold(false);running=true;orbit=model&&!reduced.matches;schedule()}
     return;
   }
   if(k==='prev'||k==='next'){
     go(route[(index+route.length+(k==='next'?1:-1))%route.length]);return;
   }
   pause();
   if(k==='sources')reader.notices();
   if(k==='brief'){
     clear();
     reader.report(topics[key][2]);
   }
   if(k==='read')reader.read(null,reader.tours[key].slice(1,3),reader.tours[key][0]);
 }
 dialog.addEventListener('click',handle);
 const manual=e=>{
   if(!key||e.target.closest('[data-guide],[data-go],[data-tour],[data-do=max]'))return;
   if(model&&e.key==='Home')resetDetail();
   if(running||orbit)pause();
 };
 for(const type of ['pointerdown','wheel','keydown'])dialog.addEventListener(type,manual,{capture:true,passive:true});
 aside.addEventListener('scroll',()=>{if(aside.scrollTop>4&&running)pause()});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&key){engine()?.hold(true);pause()}});
 reduced.addEventListener('change',pause);
 return {
   key:()=>key,links,bearing:()=>key?topics[key][0]:null,
   open(k,mode){
     key=k;route=routes.find(r=>r.includes(k));index=route.indexOf(k);bay=route===routes[0];
     ready=done=model=loading=orbit=closeUp=false;elapsed=0;
     requestModel=mode==='model';running=!document.hidden&&(mode==='continue'||mode==='start'&&!reduced.matches);
     dialog.classList.add('vg-tour');aside.hidden=false;render();update();
     return title(k);
   },
   ready(){if(key){ready=true;schedule();if(requestModel)study()}},
   coverage(){
     if(!key)return;
     const target=$('.vg-data'),source=$('.vw-coverage');
     if(target&&source)target.textContent=source.innerText||source.textContent;
   },
   failed(){if(key){map();ready=false;update()}},
   close(){
     if(!key)return;
     discard();cancelAnimationFrame(raf);key=null;ready=running=orbit=false;
     aside.hidden=stamp.hidden=true;
     dialog.classList.remove('vg-tour','vg-model');document.body.classList.remove('vg-model');
     aside.replaceChildren();stamp.replaceChildren();
   }
 };
}
