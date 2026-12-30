import * as T from './three-160.js?v=62268675f6';
import {ground} from './ground.js?v=62268675f6';
import {city,makeContext} from './streets.js?v=62268675f6';
import {contextWindow} from './coverage.js?v=62268675f6';
const rad=Math.PI/180,clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp;
// A rejected or hung module request can live in the document's module
// registry. A new URL on a second attempt gives Retry a real network path.
const loaded=new Map(),attempts=new Map();
async function loadModule(name){
 if(loaded.has(name))return loaded.get(name);
 const url=new URL('./'+name+'.js',import.meta.url);
 url.search=new URL(import.meta.url).search;
 const i=attempts.get(name)||0;attempts.set(name,i+1);
 if(i)url.searchParams.set('retry',i);
 const mod=await import(url.href);
 loaded.set(name,mod);return mod;
}
const marks={port:['Deck concrete',1,13.3,0],hill:['Drive power',-31,11,0],rail:['Steel supply',0,19,0],air:['Grid demand',25,28,-54]};
// Directed shots in local model space. Each stop targets an actual detail
// of the illustration, never a surveyed point. x, y, z, distance, yaw, tilt.
const angles={
 rail:[[34,13,-10,262,139,21],[86,20,-33,94,114,12],[51,16,-16,179,83,24],[4,9,0,330,100,47]],
 hill:[[-34,9,0,99,-47,23],[-24,10,0,60,-17,14],[7,13,0,62,-36,15],[27,16,0,109,-70,21]],
 air:[[15,15,-70,403,175,25],[28,19,-131,168,193,15],[18,22,-86,248,216,29],[4,9,-23,466,195,57]],
 port:[[20,11,0,186,71,25],[14,13,0,88,78,12],[0,9,4,80,42,17],[-10,7,1,152,19,46]]
};
const reduced=matchMedia('(prefers-reduced-motion:reduce)');
const plane=(lo,la)=>[(lo-83.399)*105900,(17.829-la)*110650];
const coordinate=(x,z)=>[83.399+x/105900,17.829-z/110650];
function free(root){
 const set=new Set();
 root.traverse(o=>{
  if(o.isInstancedMesh)set.add(o);
  if(o.geometry)set.add(o.geometry);
  if(o.material)for(const m of [].concat(o.material)){set.add(m);if(m.map)set.add(m.map)}
  if(o.shadow)set.add(o.shadow);
 });
 set.forEach(o=>o.dispose());
}
export async function engine(host,sites,sheet,act,stopSignal){
 const $=sel=>host.querySelector(sel),canvas=$('canvas'),pins=$('.vw-pins');
 const mobile=innerWidth<800||navigator.maxTouchPoints>0&&Math.min(innerWidth,innerHeight)<768;
 const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:!mobile,powerPreference:'high-performance'});
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(39,1,.5,180000);
 // Load the selected object alongside the small regional preview. Its
 // surroundings will refine independently once that object is visible.
 const first=host.closest('#works')?.dataset.selected;
 const direct=Object.hasOwn(sites,first),compactStart=direct||first==='coast';
 const initial=direct?loadModule(first).catch(()=>null):null;
 let heightLookup;
 function estimates(){
   if(heightLookup)return heightLookup;
   const source=new AbortController(),limit=setTimeout(()=>source.abort(),16000);
   const cancelEstimates=()=>source.abort();
   stopSignal.addEventListener('abort',cancelEstimates,{once:true});
   return heightLookup=fetch(new URL('vizag-heights.json',import.meta.url),{signal:source.signal,priority:'low'})
     .then(r=>r.ok?r.json():{}).catch(()=>({})).finally(()=>{
       clearTimeout(limit);stopSignal.removeEventListener('abort',cancelEstimates);
     });
 }
 let map;
 try{map=await ground(T,sites,sheet,stopSignal,()=>change(),()=>act('overlay-error'),compactStart)}
 catch(e){renderer.dispose();throw e}
 if(stopSignal.aborted){free(map.group);map.dispose();renderer.dispose();return}
 const signal=stopSignal,anchor={},objects={},shots={},nodes={},base=new T.Group();
 function flag(key,name){
   const tag=document.createElement('button'),line=document.createElement('i');
   tag.textContent=name;tag.className=line.className='vw-'+key;
   tag.type='button';tag.dataset.marker=key;tag.onclick=()=>act(key);
   tag.hidden=line.hidden=true;pins.append(line,tag);
   nodes[key]={tag,line};
 }
 pins.replaceChildren();
 for(const [k,s] of Object.entries(sites)){
  const [x,z]=plane(s.lon,s.lat),y=map.height(x,z);
  anchor[k]=new T.Vector3(x,y,z);
  const o=new T.Group();o.position.copy(anchor[k]);o.position.y+=.17;o.name=k;
  o.visible=false;objects[k]=o;scene.add(o);flag(k,s.title);
 }
 flag('trial','Compare');flag('point','Go here');flag('here','Selected point');
 const cast=new T.Raycaster(),sun=new T.DirectionalLight(0xffe3bd,2.85);
 sun.castShadow=true;sun.shadow.mapSize.set(mobile?1024:2048,mobile?1024:2048);
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,mobile?1.25:1.5));
 renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
 scene.fog=new T.FogExp2(0xb8d5d9,.00031);
 const fill=new T.HemisphereLight(0xd7edff,0xc9dddb,1.33);
 scene.add(map.group,sun,sun.target,base,fill);
 // Use the transparent canvas background for the sky and set the light
 // colours only on a transition. No extra render pass or shadow map.
 let lastSky,planWeight=0;
 function daylight(study,long){
   const sky=study?light:(long?'plain-sun':'plain-day');
   if(sky===lastSky)return;
   lastSky=sky;
   canvas.style.background=study?(long?
     'linear-gradient(#70add8, #d6e4e6 17%, #ffe4c4 25%)':
     'linear-gradient(#469bcb, #d6effc 23%)'):'';
   if(study){
     scene.fog.color.set(long?0xa9c8d4:0xb8d8e7);
     // Cooler shade on upper faces. Warm reflected light under eaves.
     fill.color.set(long?0xa0cffc:0xccedff);
     fill.groundColor.set(long?0xd3c6b8:0xece9df);
     fill.intensity=long?1.35:1.4;
     sun.intensity=long?4.18:2.78;
     sun.color.set(long?0xffdea9:0xfff8e6);
   }else{
     scene.fog.color.set(long?0xaacace:0xc1d8e5);
     fill.color.set(0xd7edff);fill.groundColor.set(0xc9dddb);fill.intensity=1.33;
     sun.intensity=long?3.7:2.45;sun.color.set(long?0xffddac:0xfffcf2);
   }
   dirty=true;
 }
 const pose={x:-1200,z:-1600,y:0,d:65000,a:-16,e:50},pointers=new Map();
 let model=null,modelTurn=0,playing=false,guided=false;
 function removeStudy(){
   ++modelTurn;playing=false;
   if(!model)return;
   free(model.scene);model=null;dirty=true;last=performance.now();
   host.classList.remove('vw-studio');canvas.setAttribute('aria-label',mapLabel);
   canvas.style.cursor=mode==='pan'?'move':'grab';change();
 }
 const mapLabel=canvas.getAttribute('aria-label');
 async function openStudy(key){
   const seq=++modelTurn;
   const module=await loadModule('studio');
   if(signal.aborted||seq!==modelTurn)return false;
   const next=await module.studio(T,key,host.clientWidth<720,loadModule);
   if(signal.aborted||seq!==modelTurn){free(next.scene);return false}
   if(flight)flight(flight.begin+flight.duration+1);
   interrupt();releasePointers();
   if(model)free(model.scene);
   model=next;last=performance.now();host.classList.add('vw-studio');
   canvas.style.cursor='grab';
   canvas.setAttribute('aria-label','Illustrative model, off map. Drag or use arrows to turn. Pinch or use plus and minus to zoom. Home resets the view.');
   change();return true;
 }
 let trafficTime=0,clock=0,last=0,w=0,h=0,frame=0,active='',flight,frozen=false,preview=null,context=null,dirty=true;
 let pin=null,local,windowAt,loading,timer,geoTurn=0,highlight=null;
 let district=false,layer=true,buildings=true,mode='orbit',motion=false,light='sun',savedContext;
 let lastShadow=0;
 const change=()=>{if(!signal.aborted&&!frame&&!frozen)frame=requestAnimationFrame(now=>{
   try{paint(now)}catch(error){
     console.warn('3D drawing failed',error);frozen=true;act('fallback');
   }
 })};
 const density=()=>Math.max(1,1.46/Math.max(.56,camera.aspect));
 // Portrait uses a more oblique angle along the principal axis of each
 // model. This keeps the subject clear of the tools without cropping it.
 const portrait=()=>clamp((.83-camera.aspect)/.36,0,1);
 const fitting={rail:[.83,28,11],port:[.75,25,10],hill:[.78,-26,7],air:[.96,13,9]};
 const projectScale=()=>Math.max(1,1.46/Math.max(.32,camera.aspect))*
     (active&&!district?lerp(1,fitting[active][0],portrait()):1);
 const overview=()=>({x:-2000,z:-1350,y:0,a:-23,e:54,d:65000*Math.max(1,.93/camera.aspect)});
 function project(id){
   const {distance,azimuth,elevation,targetY}=shots[id];
   const a=anchor[id],t=portrait(),[,da,de]=fitting[id];
   return {x:a.x,z:a.z,y:targetY,d:distance*projectScale(),a:azimuth+t*da,e:elevation+t*de};
 }
 function placeNear(p){
   const [x,z]=plane(...p);
   return {x,z,y:3,a:26,e:31,d:812*density()};
 }
 function dropLocal(){
   unmark();
   if(local){base.remove(local.group);free(local.group);local=null}
 }
 function cancel(){
   ++geoTurn;clearTimeout(timer);loading?.abort();loading=null;windowAt=null;
   dropLocal();
 }
 function stream(x,z,now=false){
   if(windowAt&&Math.hypot(windowAt.x-x,windowAt.z-z)<510)return;
   const origin=windowAt={x,z,radius:innerWidth<760?1250:1670},seq=++geoTurn;
   loading?.abort();clearTimeout(timer);
   if(pin)act('coverage','loading');
   async function refresh(){
     if(seq!==geoTurn||signal.aborted)return;
     map.detail([x,z]).then(change);
     const request=loading=new AbortController(),timeout=setTimeout(()=>request.abort(),10000);
     try{
       const [pieces,heights]=await Promise.all([contextWindow(origin,request.signal),estimates(),
         map.focus(x,z,()=>seq!==geoTurn||signal.aborted)]);
       if(seq!==geoTurn||signal.aborted)return;
       if(pin)pin.vector.y=map.height(pin.vector.x,pin.vector.z);
       const data=makeContext(T,map,anchor,pieces,origin,heights);
       dropLocal();local=data;base.add(data.group);dirty=true;
       if(pin)act('coverage',{count:data.count,roads:data.roads,estimates:data.estimates,tagged:data.tagged,recent:map.recent});
     }catch(e){
       if(seq!==geoTurn||signal.aborted)return;
       dropLocal();
       if(pin)act('coverage','missing');
       else act('context-error');
     }finally{clearTimeout(timeout)}
     change();
   }
   if(now)refresh();else timer=setTimeout(refresh,210);
 }
 function pointer(ev){
   const b=canvas.getBoundingClientRect();
   cast.setFromCamera(new T.Vector2(2*(ev.clientX-b.left)/b.width-1,1-2*(ev.clientY-b.top)/b.height),camera);
 }
 function unmark(){
   if(!highlight)return;
   const {array,start,colors}=highlight;
   array.array.set(colors,start);array.needsUpdate=true;highlight=null;
 }
 function mark(hit,feature,end){
   unmark();
   const array=hit.object.geometry.attributes.color;
   const start=feature.first*9;
   highlight={array,start,colors:array.array.slice(start,end*9)};
   const source=highlight.colors;
   for(let i=0;i<source.length;i+=3){
     array.array[start+i]=.036+.065*source[i];
     array.array[start+i+1]=.39+.36*source[i+1];
     array.array[start+i+2]=.4+.3*source[i+2];
   }
   array.needsUpdate=true;
 }
 function pick(ev){
   unmark();change();
   if(model||flight)return;
   pointer(ev);
   const matches=Object.values(objects).filter(o=>o.visible);
   const first=cast.intersectObjects(matches,true)[0];
   if(first){
    let model=first.object;while(model.parent!==scene)model=model.parent;
    if(model.name===active&&!district)act('trial');else act(model.name);
    return;
   }
   // Mesh ids link a selected public footprint back to OSM, never to a
   // proposed project or a guessed construction estimate.
   if(buildings && base.visible && pose.d<4000){
     const blocks=[];
     base.traverseVisible(o=>{if(o.userData.outlines)blocks.push(o)});
     const roof=cast.intersectObjects(blocks,false)[0];
     if(roof){
       const features=roof.object.userData.outlines;
       let i=0,j=features.length;
       while(i+1<j){const m=(i+j)>>1;if(features[m].first<=roof.faceIndex)i=m;else j=m}
       const row=features[i];
       if(row){
         mark(roof,row,features[i+1]?.first??roof.object.geometry.attributes.position.count/3);
         preview=roof.point.clone();
         act('building',{...row,point:coordinate(roof.point.x,roof.point.z)});change();return;
       }
     }
   }
   const hit=cast.intersectObject(map.group,true)[0];
   if(!hit)return;
   preview=hit.point.clone();
   act('read',coordinate(preview.x,preview.z));change();
 }
 // Camera path has one clock, so stopping by touch, resizing or leaving
 // cannot deliver a delayed "next shot" into a different scene.
 let angleIndex=0;
 function endReel(){
   if(!host.hasAttribute('data-reel'))return;
   delete host.dataset.reel;host.style.removeProperty('--progress');
   host.dataset.flying='false';flight=null;dirty=true;act('reel',false);change();
 }
 function tour(){
   if(host.hasAttribute('data-reel')){endReel();return}
   if(!active||!shots[active]||model||!layer)return;
   spin(false);district=false;
   const center=anchor[active],scale=Math.min(1.76,Math.max(1,Math.pow(projectScale(),.68)));
   const path=angles[active].map(([x,y,z,d,a,e])=>({
     x:center.x+x,y,z:center.z+z,d:d*scale,a,e:e+portrait()*4
   }));
   const home=project(active);
   path.push(home);
   if(reduced.matches){animate(path[angleIndex++%path.length],0);return}
   // Pan/zoom gestures can leave the starting point very far from the site.
   // Recapture it before a close shot, never fly a long way at street level.
   if(Math.hypot(pose.x-center.x,pose.z-center.z)>600||pose.d>home.d*3)Object.assign(pose,home);
   const from={...pose,a:path[0].a+((pose.a-path[0].a)%360+540)%360-180};
   path.unshift(from);
   const fields=['x','y','z','d','a','e'];
   // Monotone cubic tangents prevent dipping below a roof or overshooting
   // the endpoints, with continuous speed between neighbouring keyframes.
   const stops=path.map((p,i)=>Object.fromEntries(fields.map(key=>{
     const u=p[key]-(path[i-1]||p)[key],v=(path[i+1]||p)[key]-p[key];
     return [key,u*v>0?2*u*v/(u+v):0];
   })));
   const start=performance.now(),duration=14500;
   host.dataset.flying='true';host.dataset.reel=active;act('reel',true);
   last=start;
   flight=now=>{
     const f=clamp((now-start)/duration,0,1),n=f*(path.length-1),i=Math.min(path.length-2,Math.floor(n));
     const t=n-i,b=t*t*(3-2*t);
     for(const key of fields){
       pose[key]=lerp(path[i][key],path[i+1][key],b)+t*(1-t)*((1-t)*stops[i][key]-t*stops[i+1][key]);
     }
     host.style.setProperty('--progress',String(f));
     if(f===1)endReel();
   };
   change();
 }
 function animate(next,ms=1550){
   endReel();
   spin(false);dirty=true;
   host.dataset.flying='false';if(!ms||reduced.matches||!w){Object.assign(pose,next);flight=null;change();return}
   const scale=projectScale(),orientation=portrait();
   const before={...pose},span=Math.hypot(next.x-before.x,next.z-before.z);
   const da=((next.a-before.a)%360+540)%360-180;
   const maxD=Math.max(span*.92,before.d,next.d);
   const climb=Math.log(maxD/before.d),descent=Math.log(maxD/next.d),total=climb+descent;
   flight=now=>{
     const t=clamp((now-flight.begin)/ms,0,1),s=t*t*(3-2*t);
     const pass=total>.1?climb/total:.5;
     const k=clamp((s-pass*.72)/.28,0,1),f=k*k*(3-2*k);
     pose.d=maxD*Math.exp(-Math.abs(s-pass)*total);
     pose.x=lerp(before.x,next.x,f);pose.z=lerp(before.z,next.z,f);
     pose.y=lerp(before.y,next.y,s);
     pose.a=before.a+da*s;
     pose.e=lerp(before.e,next.e,s)+Math.min(25,(span/900)*10)*Math.sin(s*Math.PI);
     if(t===1){host.dataset.flying='false';flight=null;Object.assign(pose,next);dirty=true}
     if(active){
       pose.d*=projectScale()/scale;
       if(!district){
         const dt=portrait()-orientation;
         pose.a+=dt*fitting[active][1];pose.e+=dt*fitting[active][2];
       }
     }
   };
   host.dataset.flying='true';flight.duration=ms;flight.begin=performance.now();change();
 }
 function frameLabel(key,v,dx,dy,occupied){
   const {tag,line}=nodes[key];
   const p=v.clone().project(camera),x=(1+p.x)*.5*w,y=(1-p.y)*.5*h;
   if(p.z>1||p.z<0||x<2||x>w-2||y<2||y>h-2){tag.hidden=line.hidden=true;return}
   tag.hidden=line.hidden=false;
   const tw=tag.offsetWidth/2,th=tag.offsetHeight/2;
   const edge=w<565?9:18,cap=w<720?76:65,bottom=h-(w<540?67:73);
   const choices=[[dx,dy],[dx,-dy],[-dx,dy],[-dx,-dy],[dx,dy-44],[-dx,dy-44],[0,-70],[0,70]];
   const candidates=choices.map(([mx,my])=>[clamp(x+mx,tw+edge,w-tw-edge),clamp(y+my,cap+th,bottom-th)]);
   const spot=candidates.find(([u,t])=>!occupied.some(([cx,cy,s,r])=>Math.abs(cx-u)<s+tw+6&&Math.abs(cy-t)<r+th+6));
   if(!spot){tag.hidden=line.hidden=true;return}
   const [tx,ty]=spot;occupied.push([tx,ty,tw,th]);
   tag.style.transform='translate('+Math.round(tx-tw)+'px,'+Math.round(ty-th)+'px)';
   line.style.width=Math.hypot(tx-x,ty-y)+'px';line.style.transform='translate('+x+'px,'+y+'px) rotate('+Math.atan2(ty-y,tx-x)+'rad)';
 }
 function labels(){
   const occupied=[[w-29,h*.5,25,Math.min(153,h*.37)]];
   if(active&&!host.closest('.vw-expanded'))occupied.push([80,h-89,80,24]);
   if(w<720)occupied.push([102,66,105,14]);
   for(const {tag,line} of Object.values(nodes))tag.hidden=line.hidden=true;
   if(flight)return;
   if(preview)frameLabel('point',preview,62,-42,occupied);
   if(preview)return;
   if(pin)frameLabel('here',pin.vector,-46,-50,occupied);
   if(pin&&!guided&&pose.d>1150&&w>520){
     for(const [i,p] of pin.references.entries()){
       const [x,z]=plane(p.lo,p.la);
       if(!nodes['ref'+i])flag('ref'+i,p.n);
       const ref=nodes['ref'+i].tag;
       ref.textContent=p.n;ref.onclick=()=>act('place',[p.lo,p.la]);
       frameLabel('ref'+i,new T.Vector3(x,map.height(x,z),z),56,39,occupied);
     }
   }
   if(guided||!layer)return;
   if(active&&!district&&!motion&&objects[active].visible&&!host.classList.contains('vw-testing')&&pose.d<2200){
     if(nodes.trial.tag.textContent!==marks[active][0]+' ↗')nodes.trial.tag.textContent=marks[active][0]+' ↗';
     const a=marks[active];
     frameLabel('trial',anchor[active].clone().add(new T.Vector3(...a.slice(1))),68,-59,occupied);
   }
   for(const key of Object.keys(anchor)){
     if(key===active&&!district&&pose.d<2200)continue;
     const offset={rail:[-73,-26],port:[-57,28],hill:[73,-7],air:[48,29]}[key];
     frameLabel(key,anchor[key],...offset,occupied);
   }
 }
 function paint(now){
   frame=0;if(frozen||document.hidden||!w||signal.aborted)return;
   flushPair();
   if(model){
     if(lastSky==='sun'||lastSky==='day')daylight(false,light==='sun');
     const elapsed=playing&&!reduced.matches?clamp((now-last)/1000,.001,.12):0;
     last=now;const moving=model.draw(renderer,w,h,elapsed,now);
     if(moving||elapsed)change();
     return;
   }
   if(flight&&!flight.held)flight(now);
   const dt=Math.max(0,Math.min(100,now-last));last=now;
   const touring=host.hasAttribute('data-reel');
   if(motion||touring){
     if(motion)pose.a+=dt*.0047;
     clock+=dt*.001;
     if(objects.hill.visible&&active==='hill')renderer.shadowMap.needsUpdate=true;
     if(active==='port'&&!reduced.matches)trafficTime+=dt*.001;
   }
   const {x,z,d,y}=pose,a=pose.a*rad,e=Math.min(89.95,pose.e)*rad;
   const high=map.height(x,z)+y,px=x+d*Math.cos(e)*Math.sin(a),pz=z+d*Math.cos(e)*Math.cos(a);
   const py=Math.max(high+d*Math.sin(e),map.height(px,pz)+6);
   camera.position.set(px,py,pz);camera.lookAt(x,high,z);
   camera.near=Math.max(.45,d*.005);camera.far=Math.max(19000,d*4);camera.updateProjectionMatrix();
   const long=light==='sun';
   const study=active&&layer&&!district&&!planWeight&&d<3600;
   daylight(study,long);
   const distanceFog=.87/(Math.max(long?970:1800,d*2.7)+d*d/1080);
   const strength=study?clamp((3600-d)/1300,0,1):0;
   scene.fog.density=distanceFog+((long?1:.8)/(4*d+100)-distanceFog)*strength;
   const extent=study?Math.max(120,d*.60):Math.min(1600,Math.max(170,d*.82));
   if(dirty||(flight||motion&&active==='port')&&(!mobile||now-lastShadow>=100)){
     lastShadow=now;
     sun.position.set(x+extent*1.3,high+extent*(long?(study ? .67 : .84):1.75),z+extent*(long?-.45:-.65));
     sun.target.position.set(x,high,z);
     Object.assign(sun.shadow.camera,{left:-extent,right:extent,top:extent,bottom:-extent,near:.1,far:extent*4});
     sun.shadow.camera.updateProjectionMatrix();sun.shadow.normalBias=extent*(study ? .00051 : .00062);sun.shadow.bias=-.000075;
     renderer.shadowMap.needsUpdate=true;dirty=false;
   }
   renderer.shadowMap.enabled=true;
   for(const [key,o] of Object.entries(objects)){
     const near=!guided&&layer&&d<10500&&!!shots[key]&&Math.hypot(x-o.position.x,z-o.position.z)<3300+d*.65;
     if(o.visible!==near){o.visible=near;renderer.shadowMap.needsUpdate=true}
     if((motion||touring)&&o.visible&&key===active&&!reduced.matches){
       o.userData.animate?.(key==='port'?trafficTime:clock);
     }
   }
   if(!flight&&d<8500&&buildings&&(pin||!active||Math.hypot(x-anchor[active].x,z-anchor[active].z)>700))stream(x,z);
   base.visible=buildings;
   if(local)local.update(x,z,d);
   if(context){context.group.visible=!local;context.update(x,z,d)}
   renderer.render(scene,camera);
   if(afterDraw){
     const resume=afterDraw;afterDraw=null;
     resume();
   }
   labels();
   const scale=d*2*Math.tan(19.5*rad)/h;
   const limit=w<420?58:87;
   const order=10**Math.floor(Math.log10(scale*limit)),length=[5,2,1].find(i=>i*order<=scale*limit)*order;
   const bar=$('.vw-scale');bar.style.width=(length/scale)+'px';bar.textContent=(length>=1000?length/1000+' km':length+' m');
   $('.vw-compass i').style.transform='rotate('+pose.a+'deg)';
   if(motion||flight&&!flight.held)change();
 }
 function size(){
   if(!host.isConnected)return;
   const wide=host.clientWidth,high=host.clientHeight;if(!wide||!high)return;
   if(w&&wide!==w)endReel();
   const old=projectScale(),orientation=portrait();
   camera.aspect=wide/high;camera.updateProjectionMatrix();
   if(active&&w&&shots[active]&&!flight){
     pose.d*=projectScale()/old;
     if(!district){
       const dt=portrait()-orientation;
       pose.a+=dt*fitting[active][1];pose.e=clamp(pose.e+dt*fitting[active][2],10,89.9);
     }
   }
   w=wide;h=high;renderer.setSize(w,h,false);dirty=true;change();
 }
 function spin(on){
   motion=on;$('.vw-tools [data-do=orbit]').setAttribute('aria-pressed',String(on));
   last=performance.now();change();
 }
 function interrupt(){endReel();host.dataset.flying='false';flight=null;dirty=true;spin(false)}
 function adjust(dx,dy,factor=1,pan=false){
  interrupt();
  if(model){model.adjust(dx,dy,factor);change();return}
  if(pan){
    const k=2*Math.tan(19.5*rad)*pose.d/h,a=pose.a*rad;
    const down=dy/Math.max(.35,Math.sin(pose.e*rad));
    pose.x=clamp(pose.x-k*(dx*Math.cos(a)+down*Math.sin(a)),-132200,61500);
    pose.z=clamp(pose.z-k*(down*Math.cos(a)-dx*Math.sin(a)),-87500,82850);
  }else{pose.a-=dx*.25;pose.e=clamp(pose.e+dy*.17,10,89.9)}
  pose.d=clamp(pose.d*factor,60,138000);dirty=true;change();
 }
 const listen=(event,fn,options={})=>canvas.addEventListener(event,fn,{...options,signal});
 listen('contextmenu',e=>e.preventDefault());
 listen('wheel',e=>{e.preventDefault();adjust(0,0,Math.exp(clamp(e.deltaY*.0013,-1,1)))},{passive:false});
 let moved=false;
 // Read both fingers once per frame. Browsers send a separate move for
 // each finger, which otherwise pans the camera during a centred zoom.
 let pendingPair=null;
 function flushPair(){
   const pending=pendingPair;
   if(!pending)return;
   pendingPair=null;
   const [a,b]=pointers.values();if(!b)return;
   const dx=(a[0]+b[0]-pending.x)*.5,dy=(a[1]+b[1]-pending.y)*.5;
   const k=pending.span/Math.max(8,Math.hypot(a[0]-b[0],a[1]-b[1]));
   adjust(model?0:dx,model?0:dy,k,true);
 }
 listen('pointerdown',e=>{
   if(pointers.size>=2)return;
   const wasTouring=host.hasAttribute('data-reel');
   interrupt();canvas.setPointerCapture(e.pointerId);moved=wasTouring||!!pointers.size;
   pointers.set(e.pointerId,[e.clientX,e.clientY,e.clientX,e.clientY]);
 });
 listen('pointermove',e=>{
   const a=pointers.get(e.pointerId);if(!a)return;
   if(Math.hypot(a[2]-e.clientX,a[3]-e.clientY)>4)moved=true;
   const dx=e.clientX-a[0],dy=e.clientY-a[1];
   if(pointers.size===2){
     const [u,v]=pointers.values();
     if(!pendingPair)pendingPair={x:u[0]+v[0],y:u[1]+v[1],span:Math.max(8,Math.hypot(u[0]-v[0],u[1]-v[1]))};
     change();
   }else if(moved)adjust(dx,dy,1,mode==='pan'||e.shiftKey||e.buttons===2);
   a[0]=e.clientX;a[1]=e.clientY;
 });
 for(const name of ['pointercancel','pointerup','lostpointercapture'])listen(name,e=>{
   if(!pointers.has(e.pointerId))return;
   if(name==='pointerup')flushPair();else pendingPair=null;
   pointers.delete(e.pointerId);
   if(name==='pointerup'&&!moved)pick(e);
 });
 listen('keydown',e=>{
   const m={ArrowRight:[-21,0],ArrowLeft:[21,0],ArrowUp:[0,26],ArrowDown:[0,-26],'+':[0,0,.75],'-':[0,0,1.25]};
   if(Object.hasOwn(m,e.key)){e.preventDefault();const [dx,dy,k]=m[e.key];adjust(dx,dy,k,mode==='pan'||e.shiftKey)}
   else if(e.key==='Home')control('fit');
   else if(!model&&e.key==='Enter')act('read',coordinate(pose.x,pose.z));
 });
 const observer=new ResizeObserver(size);
 observer.observe(host);size();
 const releasePointers=()=>{pendingPair=null;pointers.clear();moved=true};
 window.addEventListener('blur',releasePointers,{signal});
 document.addEventListener('visibilitychange',()=>{
   if(document.hidden){releasePointers();endReel()}else change();
 },{signal});
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();frozen=true;act('fallback')},{signal});
 let regionStyle=0;
 function control(k){
   if(k==='stop'){endReel();return}
   if(k==='flight'){tour();return}
   if(k==='orbit')endReel();
   if(model){
     if(k==='fit')model.fit();
     if(k==='detail')model.detail();
     if(k==='turn')model.turn();
     if(k==='plus'||k==='minus')model.adjust(0,0,k==='plus'?.8:1.25);
     change();return;
   }
   if(k==='orbit'){host.dataset.flying='false';flight=null;spin(!motion)}
   if(k==='pan'){mode=mode==='pan'?'orbit':'pan';$('[data-do=pan]').setAttribute('aria-pressed',String(mode==='pan'));canvas.style.cursor=mode==='pan'?'move':'grab'}
   if(k==='high'){
     const min=active?({port:570,rail:950,air:1510,hill:420})[active]*density():0;
     animate({...pose,d:Math.max(pose.d,min),e:89.9,a:0},670);
   }
   if(k==='fit'){district=false;animate(pin?placeNear(pin.ll):active?project(active):overview(),720)}
   if(k==='district'&&pin)animate({...placeNear(pin.ll),e:55,d:3750*density()},900);
   if(k==='district'&&active){
     const pair=active==='rail'||active==='port';
     const center=pair?anchor.rail.clone().lerp(anchor.port,.5):anchor[active];
     district=true;
     animate({x:center.x,z:center.z,y:4,e:46,a:pair?101:25,
              d:(pair?1080:active==='hill'?1570:2700)*density()},1020);
   }
   if(k==='plus'||k==='minus')adjust(0,0,k==='plus'?.72:1.39);
   if(k==='light'){light=light==='sun'?'day':'sun';$('[data-do=light]').setAttribute('aria-pressed',String(light==='sun'));dirty=true;change()}
   if(k==='hide'){layer=!layer;act('project-layer',layer);$('[data-do=hide]').setAttribute('aria-pressed',String(!layer));dirty=true;change()}
   if(k==='buildings'){buildings=!buildings;act('baselayer',buildings);$('[data-do=buildings]').setAttribute('aria-pressed',String(buildings));dirty=true;change()}
 }
 // Let the street layer arrive before the larger optional relief on a
 // slow link. On a quick link coalesce both into one upload instead.
 async function surround(id,stale){
   const {x,z}=anchor[id],moved=geoTurn,obsolete=()=>stale()||moved!==geoTurn;
   const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
   const render=(source,heights)=>{
     const data=makeContext(T,map,anchor,source,null,heights);
     if(context){unmark();base.remove(context.group);free(context.group)}
     context=data;base.add(data.group);dirty=true;change();
   };
   if(!savedContext)savedContext=city().catch(e=>{savedContext=null;throw e});
   const streets=Promise.all([savedContext,estimates()]);
   const terrain=Promise.race([streets.catch(()=>{}),delay(2000)]).then(()=>
     map.focus(x,z,obsolete,true)
   ).catch(()=>{});
   try{
     const [source,heights]=await streets;
     if(obsolete())return;
     if(!context&&await Promise.race([terrain.then(()=>false),delay(250).then(()=>true)])&&!obsolete()){
       render(source,heights);
     }
     await terrain;
     if(obsolete())return;
     render(source,heights);
     host.dataset.projectDetail=id;
   }catch{if(!obsolete())act('context-error')}
 }
 let afterDraw,firstView=true;
 const pending={};
 async function ensure(id){
   if(!pending[id])pending[id]=(id===first?initial.then(mod=>mod||loadModule(id)):loadModule(id)).then(m=>{
     if(signal.aborted)return;
     const o=objects[id];m.build(T,o);shots[id]=m.shot;dirty=true;change();
   }).catch(err=>{delete pending[id];throw err});
   return pending[id];
 }
 async function show(id,instant=false,point=null,name='Selected point',references=[],bearing=null){
   interrupt();releasePointers();angleIndex=0;removeStudy();guided=bearing!==null;
   cancel();pin=null;
   const my=++regionStyle;
   afterDraw=null;
   delete host.dataset.projectReady;delete host.dataset.projectDetail;
   preview=null;layer=true;district=false;
   $('[data-do=hide]').setAttribute('aria-pressed','false');
   if(id)await ensure(id);
   if(signal.aborted||my!==regionStyle)return;
   if(id==='port'&&active!==id){trafficTime=0;objects.port.userData.animate?.(0)}
   active=id;
   const next=point?placeNear(point):id?project(id):overview();
   if(guided)Object.assign(next,{a:bearing,e:36,d:1160*density()});
   if(point){
     pin={ll:point,references,vector:new T.Vector3(next.x,map.height(next.x,next.z),next.z)};
     nodes.here.tag.textContent=name;
   }
   // On a first project entry, open at the actual model rather than
   // spending two seconds crossing the region. Keep flights between sites.
   if(id&&firstView&&!instant){
     Object.assign(pose,next,{d:next.d*1.10,e:next.e+3,a:next.a-4});
     animate(next,560);
   }else animate(next,instant?0:guided?2850:Math.hypot(pose.x-next.x,pose.z-next.z)>3000?1950:1150);
   firstView=false;
   if(point)stream(next.x,next.z,true);
   else map.detail(id||null).then(change);
   const stale=()=>signal.aborted||my!==regionStyle;
   afterDraw=()=>{
     if(stale())return;
     if(id){
       host.dataset.projectReady=id;
       surround(id,stale);
     }else if(!point&&compactStart)map.focus(null,null,stale).catch(()=>{});
     if(!guided)for(const key in sites)if(key!==id)ensure(key).catch(()=>{});
   };
 }
 stopSignal.addEventListener('abort',()=>{
   endReel();frozen=true;removeStudy();cancel();observer.disconnect();cancelAnimationFrame(frame);free(scene);map.dispose();renderer.resetState();renderer.dispose();pins.replaceChildren();
 },{once:true});
 function hold(held){
   if(!flight||!guided)return;
   const now=performance.now();
   if(held&&!flight.held)flight.held=now;
   else if(!held&&flight.held){flight.begin+=now-flight.held;flight.held=0;change()}
 }
 return {control,show,hold,openStudy,removeStudy,playStudy(on){playing=on;last=performance.now();change()},center:()=>coordinate(pose.x,pose.z),draw:change,clear(){unmark();preview=null;change()},blend(t){planWeight=t;map.blend(t);change()}};
}
