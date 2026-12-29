// Use the supplied EPSG:32644 raster grid unchanged. Project only the cursor.
// WGS84 transverse Mercator series for the narrow 44QQE window.
export function pixel(lon,lat){
 const a=6378137,e2=.0066943799901413165,ep=e2/(1-e2);
 const phi=lat*Math.PI/180, sin=Math.sin(phi), cos=Math.cos(phi),tan=Math.tan(phi);
 const N=a/Math.sqrt(1-e2*sin*sin),t=tan*tan,c=ep*cos*cos,A=cos*(lon-81)*Math.PI/180;
 const M=a*((1-e2/4-3*e2**2/64-5*e2**3/256)*phi
   -(3*e2/8+3*e2**2/32+45*e2**3/1024)*Math.sin(2*phi)
   +(15*e2**2/256+45*e2**3/1024)*Math.sin(4*phi)-35*e2**3/3072*Math.sin(6*phi));
 const x=.9996*N*(A+(1-t+c)*A**3/6+(5-18*t+t*t+72*c-58*ep)*A**5/120)+500000;
 const y=.9996*(M+N*tan*(A*A/2+(5-t+9*c+4*c*c)*A**4/24+(61-58*t+t*t+600*c-330*ep)*A**6/720));
 return [(x-746900)/10,(1973600-y)/10];
}
const $=s=>document.querySelector(s);
const dialog=$('#compare'), box=$('#compareBox'), canvas=$('#split'), ctx=canvas.getContext('2d');
const seam=$('#seam'), range=$('#reveal'), year=$('#year'), end=$('#toYear'), sheet=$('#sheet');
const status=$('#compareState'), retry=$('#retryLayer'), play=$('#animate');
const version='?v=1c1c5611b1';
const cache=new Map(), pending=new Map();
let scenes=[], keys=[], timeline, point, origin, label, originalName, cursor, anchors;
let zoom=1, frame, turn=0, tab, solo=false, playing=false, timer, radar, cell;
const key=s=>s.date.replaceAll('-','');
const date=k=>Number(k.slice(6))+' Nov '+k.slice(0,4);
const limited=()=>navigator.connection?.saveData||/^(slow-2g|2g)$/.test(navigator.connection?.effectiveType);
const motion=matchMedia('(prefers-reduced-motion: reduce)');
// Bounded, cancellable requests. Only the current selection can paint or clear an error.
function resource(file,priority='high'){
 if(cache.has(file))return Promise.resolve(cache.get(file));
 if(pending.has(file))return pending.get(file).task;
 const ctrl=new AbortController();
 const task=(async()=>{
   for(let pass=0;pass<2;pass++){
    const timeout=setTimeout(()=>ctrl.abort(),8000);
    try{
     const r=await fetch(file+version+(pass?'&retry=1':''),{signal:ctrl.signal,priority});
     if(!r.ok)throw Error(file);
     let result;
     if(file.endsWith('.json'))result=await r.json();
     else{
       const url=URL.createObjectURL(await r.blob());
       try{
        const img=new Image();img.src=url;await img.decode();
        if(img.naturalWidth!==860||img.naturalHeight!==740)throw Error('Grid mismatch');
        result=img;
       }finally{URL.revokeObjectURL(url)}
     }
     if(ctrl.signal.aborted)throw Error('Cancelled');
     cache.set(file,result);
     return result;
    }catch(e){
      if(pass||ctrl.signal.aborted)throw e;
      await new Promise(done=>setTimeout(done,260));
    }finally{clearTimeout(timeout)}
   }
 })().finally(()=>{if(pending.get(file)?.ctrl===ctrl)pending.delete(file)});
 pending.set(file,{ctrl,task});return task;
}
function keep(files=[]){
 for(const [file,{ctrl}] of pending)if(!files.includes(file)){pending.delete(file);ctrl.abort()}
}
function state(text='',failed=false){
 status.textContent=text;status.hidden=!text;retry.hidden=!failed;
 dialog.dataset.state=failed?'error':text?'loading':'ready';
 dialog.setAttribute('aria-busy',String(!!text&&!failed));
}
function stop(){
 const wasPlaying=playing;playing=false;clearTimeout(timer);
 if(wasPlaying&&dialog.open&&frame)links();
 play.innerHTML=playIcon;play.setAttribute('aria-label','Play timeline');
}
const playIcon=play.innerHTML;
function reset(){
 ++turn;keep();stop();frame=null;cell=null;
 ctx.clearRect(0,0,canvas.width,canvas.height);
 for(const el of [range,seam,$('#earlier'),$('#later'),$('#scale')])el.hidden=true;
}
dialog.addEventListener('close',()=>{if(!dialog.open)reset()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
function draw(){
 if(!dialog.open||!frame)return;
 const w=box.clientWidth,h=box.clientHeight;
 if(!w||!h)return;
 const dpr=Math.min(devicePixelRatio,2);
 const scale=Math.max(w/860,h/740,Math.min(w,h)/(tab==='radar'?142:270))*zoom;
 const x=Math.max(w-860*scale,Math.min(0,w*.5-cursor[0]*scale)),y=Math.max(h-740*scale,Math.min(0,h*.5-cursor[1]*scale));
 const px=x+cursor[0]*scale,py=y+cursor[1]*scale;
 if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){
   canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
 }
 ctx.setTransform(dpr,0,0,dpr,0,0);ctx.imageSmoothingEnabled=scale<3;
 const cut=w*range.value/100;
 ctx.drawImage(frame.right,x,y,scale*860,scale*740);
 if(frame.left){
  ctx.save();ctx.beginPath();ctx.rect(0,0,cut,h);ctx.clip();ctx.drawImage(frame.left,x,y,scale*860,scale*740);ctx.restore();
 }
 function outline(c){ctx.lineWidth=4;ctx.strokeStyle='#082829c9';ctx.stroke();ctx.lineWidth=2;ctx.strokeStyle=c;ctx.stroke()}
 if(tab==='plan'){
  ctx.save();ctx.setLineDash([5,4]);ctx.beginPath();ctx.arc(px,py,20*scale,0,2*Math.PI);outline('#ffe7a8');ctx.restore();
 }
 if(tab==='radar'&&cell){
   ctx.beginPath();ctx.rect(x+(cell[0]-5)*scale,y+(cell[1]-5)*scale,10*scale,10*scale);outline('#ffce76');
 }
 ctx.beginPath();ctx.arc(px,py,7,0,2*Math.PI);outline('#beffe1');
 seam.style.left=range.value+'%';
 const metres=[500,250,100,50,20].find(m=>scale*m/10<Math.min(w*.35,125))||20;
 $('#scale').style.width=scale*metres/10+'px';$('#scale').textContent=metres+' m';
 $('#shrink').disabled=zoom<=1;$('#enlarge').disabled=zoom>=4;
}
range.oninput=draw;
function slide(e){
 const r=box.getBoundingClientRect();range.value=Math.round(100*(e.clientX-r.left)/r.width);draw();
}
range.onpointerdown=e=>{e.preventDefault();range.setPointerCapture(e.pointerId);range.focus({preventScroll:true});slide(e)};
range.onpointermove=e=>{if(range.hasPointerCapture(e.pointerId))slide(e)};
$('#shrink').onclick=()=>{zoom=Math.max(1,zoom/2);draw();if(frame)links()};
$('#enlarge').onclick=()=>{zoom=Math.min(4,zoom*2);draw();if(frame)links()};
range.onchange=range.onpointerup=()=>{if(frame)links()};
new ResizeObserver(draw).observe(box);
function obscured(s){
 // Test the SCL pixel centre in its native 20 m grid, including runs across rows.
 return s.flags?.some(([first,count])=>{
  for(let index=first;index<first+count;index++){
    const dx=index%430*2+1-cursor[0],dy=Math.floor(index/430)*2+1-cursor[1];
    if(dx*dx+dy*dy<=25)return true;
  }
  return false;
 });
}
function setOptions(el,list,choice){
 el.replaceChildren(...list.map(k=>new Option(date(k),k)));
 el.value=choice;
}
function years(){
 const buttons=[];
 for(let y=Number(keys[0].slice(0,4));y<=Number(keys.at(-1).slice(0,4));y++){
   const value=keys.find(k=>k.startsWith(y)),b=document.createElement('button');
   b.textContent=y;b.dataset.short='’'+String(y).slice(-2);
   b.dataset.key=value||'';b.disabled=!value;
   b.title=value?date(value):'No November scene passed screening';
   b.setAttribute('aria-label',value?'Show '+date(value):y+' unavailable');
   b.onclick=()=>{stop();choose(value)};
   buttons.push(b);
 }
 $('#years').replaceChildren(...buttons);
}
function choose(k){
 solo=true;
 if(year.value>=k)year.value=keys[0];
 setOptions(end,keys,k);
 paint();
}
function pair(a,b){
 solo=false;
 if(a>=b){if(b===keys[0])b=keys.at(-1);a=keys[0]}
 setOptions(year,keys.slice(0,-1),a);
 setOptions(end,keys.slice(1),b);
}
year.onchange=()=>{
 stop();
 if(year.value>=end.value)end.value=keys.at(-1);
 paint();
};
end.onchange=()=>{
 stop();
 if(year.value>=end.value)year.value=keys[0];paint();
};
sheet.onchange=()=>{stop();paint()};
$('#pair').onclick=()=>{
 stop();
 if(end.value===keys.at(-1))pair(year.value,end.value);
 else pair(end.value,keys.at(-1));
 paint();
};
play.onclick=()=>{
 if(playing){stop();return}
 playing=true;play.innerHTML='<svg width="17" height="17" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M4 3h4v14H4zm8 0h4v14h-4z"/></svg>';
 play.setAttribute('aria-label','Pause timeline');
 choose(keys[solo&&end.value!==keys.at(-1)?keys.indexOf(end.value)+1:0]);
};
function source(href,text){
 const a=document.createElement('a');a.target='_blank';a.rel='noopener';a.href=href;a.textContent=text+' ↗';return a;
}
function paragraph(node,...content){
 const p=document.createElement('p');p.append(...content);node.append(p);return p;
}
function sources(dates){
 const list=$('#sourceLinks');list.replaceChildren();
 paragraph(list,'Contains modified Copernicus Sentinel data. Sentinel-2 L2A, 10 m grid, orbit R076. Display previews are compressed. No November 2021 scene passed cloud screening.');
 for(const s of dates)paragraph(list,source(s.url,date(key(s))+' record'),' · ',source(s.file+version,'Original PNG'));
 paragraph(list,source('history.json'+version,'All scene records'));
 if(tab==='plan')paragraph(list,'VMRDA Master Plan 2041. The printed sheet and imagery can be offset. Never read parcel boundaries from a colour. ',source('plan.json'+version,'Plan sources'));
 if(tab==='radar'&&radar){
  paragraph(list,source(radar.source,radar.sensor),' · Catalyst via Microsoft Planetary Computer, ',source(radar.license,'CC BY 4.0'));
  paragraph(list,radar.aggregation);
  paragraph(list,radar.exclusions);
  paragraph(list,radar.screen);
  paragraph(list,'The screening thresholds are exploratory and have no field validation. ',radar.limits);
  paragraph(list,source('radar.json'+version,'Acquisitions and method'),' · ',source('radar-grid.json'+version,'Grid data'));
 }
}
function links(){
 const [lo,la]=point.map(n=>n.toFixed(6)),v=tab==='plan'?sheet.value:'final';
 const title=label==='Map centre'?'Selected location':label;
 const b=end.value;
 const a=solo||tab==='plan'?b:year.value;
 const params=new URLSearchParams({lo,la,v,mpp:'7.0000',title,coast:[a,b,tab].join('.')});
 const href='../vmrda-plan/#read='+params;
 $('#reviewPlan').href=href;
 $('#reviewBrief').href=href+'&action=brief';
 $('#reviewPF').href=href+'&action=preflight';
 $('#reviewPF').textContent=v==='draft'?'Preflight · final ↗':'Permit Preflight ↗';
 $('#reviewPlan').textContent=tab==='plan'&&sheet.value==='draft'?'Read 2021 draft here ↗':'Read plan here ↗';
 const link=new URL(location.href);
 link.hash='point='+lo+','+la+'&view='+tab+'&from='+a+'&to='+b+'&sheet='+v+(solo?'&single='+end.value:'')+'&zoom='+zoom+'&split='+range.value;
 if(dialog.open&&link.hash!==location.hash&&!playing)history.replaceState(null,'',link.hash);
 return link.href;
}
let copyTimer;
$('#copyView').onclick=async()=>{
 const url=links();
 try{
  await navigator.clipboard.writeText(url);const b=$('#copyView');
  b.lastChild.nodeValue='Copied';clearTimeout(copyTimer);copyTimer=setTimeout(()=>b.lastChild.nodeValue='Copy link',2200);
 }catch{prompt('Copy this public view',url)}
};
function setPoint(ll,name){
 point=ll;cursor=pixel(...point);label=name;$('#compare-title').textContent=name;
}
function context(dates){
 const plan=tab==='plan',monitor=tab==='radar',single=tab==='timeline'&&solo;
 $('#leftLabel').hidden=plan||single;
 $('#rightLabel span').textContent=plan||single?'Image':'To';
 $('#sheetLabel').hidden=!plan;
 $('#film').hidden=tab!=='timeline';
 $('#pair').hidden=!single;
 $('#radar').hidden=!monitor;
 for(const b of dialog.querySelectorAll('[data-tab]'))b.setAttribute('aria-pressed',String(b.dataset.tab===tab));
 for(const b of $('#years').children)b.setAttribute('aria-pressed',String(b.dataset.key===end.value||(!single&&b.dataset.key===year.value)));
 $('#reviewTag').textContent=plan?'VMRDA · Master Plan 2041':monitor?'Development review':'Sentinel-2 · November';
 $('#reviewTitle').textContent=plan?'Read the published sheet':monitor?'Check the radar record':'One place over time';
 $('#reviewCopy').textContent=plan?'Drag the divider. The dashed ring shows the plan’s ±200 m placement uncertainty. A colour cannot confirm parcel zoning or permission.':monitor?'Compare seasonal medians. The chart tracks the ratio of two radar signals. Check changes against dated site records.':'Play the timeline or tap a year. No November 2021 image passed cloud screening. The 3D buildings stay fixed.';
 const flags=dates.filter(obscured).map(s=>s.date.slice(0,4));
 let advice=flags.length?'Cloud or shadow flag nearby ('+flags.join(', ')+'). ':'';
 if(dates.some(s=>s.date.startsWith('2023')))advice+='Cloud and haze affect the 2023 image. ';
 if(plan)advice+=sheet.value==='draft'?'Superseded draft. ':'Revised sheet. ';
 advice+=monitor?'10 m imagery · Radar reflects a separate seasonal window.':single?'10 m imagery · Haze, tides and lighting vary.':plan?'10 m imagery · Plan colours are approximate.':'Drag to compare. Haze, tides and lighting vary. Images cannot confirm construction.';
 $('#advice').textContent=advice;
 const prompt=$('#deskPrompt');
 const reference=['Madhurawada','Rushikonda','Rushikonda Beach'].includes(label);
 prompt.hidden=monitor||!reference;
 if(!prompt.hidden)prompt.querySelector('p').textContent='Which signed schedule and map confirm whether this point is in Bay Tech City? The project boundary is unverified.';
 sources(dates);links();
}
function present(left,right){
 frame={left,right};
 $('#earlier').hidden=range.hidden=seam.hidden=!left;
 $('#later').hidden=$('#scale').hidden=false;
 $('#earlier').textContent=tab==='plan'?sheet.selectedOptions[0].text:date(year.value);
 $('#later').textContent=date(end.value);
 range.setAttribute('aria-label','Reveal '+$('#earlier').textContent);
 draw();
}
async function paint(){
 const id=++turn;clearTimeout(timer);
 const left=tab==='timeline'&&solo?'':tab==='plan'?'plan-'+sheet.value:year.value;
 const right=end.value;
 const dates=scenes.filter(s=>[left,right].includes(key(s)));
 const files=[right+'.webp'];if(left)files.push(left+'.webp');
 if(tab==='radar')files.push('radar.json','radar-grid.json');
 keep(files);
 cell=null;
 context(dates);
 if(playing&&frame&&!frame.left){
   // Keep the last correctly dated frame on screen until the next one is ready.
   $('#advice').textContent='Opening '+date(right)+'…';
 }else{
   frame=null;ctx.clearRect(0,0,canvas.width,canvas.height);
   for(const el of [range,seam,$('#earlier'),$('#later'),$('#scale')])el.hidden=true;
 }
 state('Opening view…');
   if(playing)$('#earlier').hidden=true;
 for(const b of [play,year,end,sheet,$('#pair')])b.disabled=false;
 if(tab==='radar')showRadar(dates,id);
 try{
   const [rightImage,leftImage]=await Promise.all(files.filter(f=>f.endsWith('.webp')).map(file=>resource(file)));
   if(id!==turn||!dialog.open)return;
   present(leftImage,rightImage);state();context(dates);
   if(playing){
     const next=keys[keys.indexOf(right)+1];
     if(!next)stop();
     else{
       if(!limited())resource(next+'.webp','low').catch(()=>{});
       timer=setTimeout(()=>choose(next),motion.matches?1800:1350);
     }
   }
 }catch{
   if(id!==turn||!dialog.open)return;
   stop();frame=null;ctx.clearRect(0,0,canvas.width,canvas.height);
   for(const el of [range,seam,$('#earlier'),$('#later'),$('#scale')])el.hidden=true;
   state('Image unavailable. Retry or select another date.',true);
 }
}
function mode(name){
 if(name===tab)return;
 stop();tab=name;dialog.dataset.tab=name;
 if(name==='plan')setOptions(end,keys,end.value);
 else if((solo||end.value===keys[0])&&end.value!==keys.at(-1))pair(end.value,keys.at(-1));
 else pair(year.value,end.value);
 if(name!=='timeline')solo=false;
 zoom=1;range.value=44;$('#method').open=false;dialog.scrollTop=0;
 paint();
}
for(const b of dialog.querySelectorAll('[data-tab]'))b.onclick=()=>mode(b.dataset.tab);
function plot(row){
 const root=$('#chart');root.replaceChildren();
 const periods=radar.years,ratio=row.slice(2,7),vv=row.slice(7,12);
 const ns='http://www.w3.org/2000/svg';
 const svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 300 58');svg.setAttribute('preserveAspectRatio','none');svg.setAttribute('aria-hidden','true');
 // Header + five equal columns. Use a constant dB scale across the whole grid.
 const coords=(v,i)=>[75+i*50,54-50*v/22];
 function shape(tag,attrs){
  const el=document.createElementNS(ns,tag);
  for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);
  svg.append(el);
 }
 const pts=ratio.map(coords);
 for(const db of [0,10,20]){
  const y=coords(db,0)[1];
  shape('path',{d:'M50 '+y+' H300',stroke:'#d3e3de','stroke-width':1});
  shape('text',{x:0,y:y+3,fill:'#4e6764','font-size':10});
  svg.lastChild.textContent=db+' dB';
 }
 shape('path',{d:'M'+pts.join(' L')+' L275 56 L75 56Z',fill:'#def2e7'});
 shape('polyline',{points:pts.join(' '),fill:'none',stroke:'#15796a','stroke-width':2.5});
 for(const [cx,cy] of pts)shape('circle',{cx,cy,r:3.7,fill:'#15796a',stroke:'#f7faf4','stroke-width':1.5});
 const table=document.createElement('table');table.setAttribute('aria-label','Seasonal medians in decibels, Sentinel-1');
 for(const [name,data] of [['dB',periods],['VV/VH',ratio],['VV',vv],['Passes',radar.passes]]){
   const line=table.insertRow();
   for(const [i,v] of [name,...data].entries()){
     const td=document.createElement(i&&name!=='dB'?'td':'th');
     td.textContent=i&&[ratio,vv].includes(data)?v.toFixed(1):v;line.append(td);
   }
 }
 root.append(svg,table);
}
function nearestName(lon,lat){
 const sorted=anchors.map(a=>[a.label,Math.hypot((a.lon-lon)*105900,(a.lat-lat)*110650)]).sort((a,b)=>a[1]-b[1]);
 return sorted[0][0];
}
async function showRadar(dates,id){
 const title=$('#sampleTitle'),note=$('#sampleNote'),list=$('#sampleList');
 $('#chart').replaceChildren();list.replaceChildren();title.textContent='Checking radar coverage…';note.textContent='';
 try{
   const [meta,grid]=await Promise.all([resource('radar.json'),resource('radar-grid.json')]);
   if(id!==turn||!dialog.open)return;
   if(meta.crs!==timeline.crs||meta.affine.join()!==timeline.affine.join()||!Array.isArray(grid.rows)||meta.years.join()!==grid.years.join()||meta.cell!==10||grid.cell!==10||meta.years.length!==5)throw Error('Invalid radar grid');
   radar=meta;
   const [cx,cy]=cursor.map(p=>Math.floor(p/10)*10+5);
   cell=grid.rows.find(r=>r[0]===cx&&r[1]===cy);
   const flag=meta.cells.find(c=>c.x===cx&&c.y===cy);
   title.textContent=cell?'Radar ratio (VV/VH) · Oct to Dec':'No usable radar record here';
   note.textContent=cell?'100 m square · No repeated shift flagged. This does not rule out change.':'Water, cloud, slope or incomplete coverage can exclude a cell. Conditions may still have changed.';
   if(cell)plot(cell);
   if(flag){
    if(label==='Selected location'){
     const near=nearestName(flag.lon,flag.lat);
     label=near.includes('Cricket Stadium')?'Near stadium':near.includes('ITES Park')?'Near IT park':'Near '+near;
     $('#compare-title').textContent=label;links();
    }
    note.textContent=flag.id+' · Repeated radar shift in this 100 m square. Cause unknown.'+(!flag.alternatingSubsets.every(Boolean)?' Sensitive to the choice of passes.':'');
   }
   for(const c of meta.cells){
    const b=document.createElement('button');
    const near=nearestName(c.lon,c.lat);
    const short=near.includes('Cricket Stadium')?'stadium':near.includes('ITES Park')?'IT park':near;
    b.textContent='Near '+short;b.title=c.id+' · Near '+near;
    b.setAttribute('aria-label','Review '+c.id+' near '+near);
    b.setAttribute('aria-pressed',String(flag===c));
    b.onclick=()=>{
      setPoint([c.lon,c.lat],'Near '+short);range.value=40;zoom=1;
      pair(keys.find(k=>k.startsWith('2022'))||keys[0],keys.at(-1));
      dialog.scrollTop=0;paint();
    };
    list.append(b);
   }
   if(point!==origin){
     const b=document.createElement('button');b.id='resetSample';b.textContent='Return to '+originalName;
     b.onclick=()=>{setPoint(origin,originalName);zoom=1;paint()};list.append(b);
   }
   sources(dates);draw();
 }catch{
   if(id!==turn||!dialog.open)return;
   title.textContent='Radar unavailable';note.textContent='The imagery and plan can still be reviewed.';
   const b=document.createElement('button');b.textContent='Retry radar';b.onclick=()=>paint();list.append(b);
 }
}
export function compare(ll,name,params,places,move){
 reset();anchors=places;origin=ll;originalName=name;
 const restore=async()=>{
  const id=++turn;state('Opening November views…');retry.onclick=restore;
  for(const b of dialog.querySelectorAll('[data-tab],#animate,#year,#toYear,#sheet,#pair,#copyView'))b.disabled=true;
  $('#compareTools').hidden=true;$('.atlasInfo').hidden=true;$('#advice').textContent='';
  try{
   timeline=await resource('history.json');
   if(!dialog.open||id!==turn)return;
   scenes=timeline.scenes;
   if(timeline.crs!=='EPSG:32644'||timeline.affine.join()!=='10,0,746900,0,-10,1973600'||scenes.length<2||
    scenes.some((s,i)=>!/^20\d\d-11-\d\d$/.test(s.date)||s.file!==key(s)+'.png'||(i&&s.date<=scenes[i-1].date)))throw Error('Unexpected timeline');
   keys=scenes.map(key);
   setPoint(origin,name);
   if(params.get('view')&&name==='Selected location'){
    const match=places.find(a=>Math.abs(a.lon-ll[0])<.00001&&Math.abs(a.lat-ll[1])<.00001);
    if(match){originalName=match.label;setPoint(ll,match.label)}
   }
   tab=['timeline','plan','radar'].includes(params.get('view'))?params.get('view'):'timeline';
   dialog.dataset.tab=tab;
   const a=params.get('from'),b=params.get('to');
   const valid=keys.includes(a)&&keys.includes(b)&&a<b;
   pair(valid?a:keys.includes('20191104')?'20191104':keys[0],valid?b:keys.at(-1));
   zoom=[1,2,4].includes(+params.get('zoom'))?+params.get('zoom'):1;
   range.value=params.has('split')&&Number.isFinite(+params.get('split'))?+params.get('split'):44;
   sheet.value=params.get('sheet')==='draft'?'draft':'final';$('#method').open=false;
   years();$('#seePoint').onclick=()=>move(point);
   for(const el of dialog.querySelectorAll('[data-tab],#copyView'))el.disabled=false;
   $('#compareTools').hidden=false;$('.atlasInfo').hidden=false;
   retry.onclick=()=>paint();
   solo=tab==='timeline'&&keys.includes(params.get('single'));
   if(tab==='plan'||solo)setOptions(end,keys,solo?params.get('single'):keys.includes(b)?b:end.value);
   paint();
  }catch{
   if(id===turn){cache.delete('history.json');state('Date index unavailable. Close to return to the map or retry.',true)}
  }
 };
 restore();
}
