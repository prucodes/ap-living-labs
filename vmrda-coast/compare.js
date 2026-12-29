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
const dialog=$('#compare'),box=$('#compareBox'),canvas=$('#split'),ctx=canvas.getContext('2d');
const range=$('#reveal'),year=$('#year'),status=$('#compareState');
const cache=new Map();
let cursor,zoom=1,images,turn=0;
function loadImage(date){
 if(cache.has(date))return cache.get(date);
 const p=new Promise((resolve,reject)=>{
   const img=new Image(),timer=setTimeout(()=>{img.src='';reject(Error('Scene timeout'))},12000);
   img.onload=()=>{clearTimeout(timer);if(img.naturalWidth!==860||img.naturalHeight!==740)reject(Error('Unexpected grid'));else resolve(img)};
   img.onerror=()=>{clearTimeout(timer);reject(Error('Missing scene'))};
   img.src=date+'.png?v=0a572612db';
 });
 cache.set(date,p);p.catch(()=>cache.delete(date));return p;
}
function draw(){
 if(!dialog.open||!images)return;
 const w=box.clientWidth,h=box.clientHeight,ratio=Math.min(devicePixelRatio,2);
 const k=Math.max(w/860,h/740,Math.min(w,h)/315)*zoom;
 const x=Math.max(w-860*k,Math.min(0,w*.5-cursor[0]*k)),y=Math.max(h-740*k,Math.min(0,h*.5-cursor[1]*k));
 const px=x+cursor[0]*k,py=y+cursor[1]*k;
 if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
   canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
 }
 ctx.setTransform(ratio,0,0,ratio,0,0);ctx.imageSmoothingEnabled=k<3;
 const seam=w*range.value/100;
 ctx.drawImage(images[1],x,y,k*860,k*740);
 ctx.save();ctx.beginPath();ctx.rect(0,0,seam,h);ctx.clip();ctx.drawImage(images[0],x,y,k*860,k*740);ctx.restore();
 ctx.beginPath();ctx.arc(px,py,10,0,Math.PI*2);ctx.lineWidth=5;ctx.strokeStyle='#0c2d31';ctx.stroke();ctx.lineWidth=2.5;ctx.strokeStyle='#9dffdf';ctx.stroke();
 $('#seam').style.left=range.value+'%';
 const metres=k>8?100:k>3?200:500;
 $('#scale').style.width=k*metres/10+'px';$('#scale').textContent=metres+' m';
 $('#shrink').disabled=zoom<=1;$('#enlarge').disabled=zoom>=4;
}
async function fetchPair(){
 const id=++turn;images=null;ctx.clearRect(0,0,canvas.width,canvas.height);
 status.hidden=false;status.textContent='Loading both dates…';
 for(const el of [range,$('#seam'),$('#earlier'),$('#later'),$('#scale')])el.hidden=true;
 $('#earlier').textContent=year.selectedOptions[0].textContent;
 $('#advice').textContent=(year.value==='20231108'?'Cloud and haze affect the 2023 image. ':'')+'Drag to compare the same point. Tides, shadows and lighting vary. A visual difference alone cannot confirm construction or approval.';
 try{
   const pair=await Promise.all([loadImage(year.value),loadImage('20261122')]);
   if(turn!==id)return;
   images=pair;status.hidden=true;
   for(const el of [range,$('#seam'),$('#earlier'),$('#later'),$('#scale')])el.hidden=false;
   draw();
 }catch{if(turn===id)status.textContent='Image pair unavailable. Close and reopen to retry.'}
}
range.oninput=draw;
function slide(e){
 const r=box.getBoundingClientRect();
 range.value=Math.round(100*(e.clientX-r.left)/r.width);draw();
}
range.onpointerdown=e=>{e.preventDefault();range.setPointerCapture(e.pointerId);range.focus({preventScroll:true});slide(e)};
range.onpointermove=e=>{if(range.hasPointerCapture(e.pointerId))slide(e)};
$('#shrink').onclick=()=>{zoom=Math.max(1,zoom/2);draw()};
$('#enlarge').onclick=()=>{zoom=Math.min(4,zoom*2);draw()};
year.onchange=fetchPair;
new ResizeObserver(draw).observe(box);
export function compare(point,label){
 cursor=pixel(...point);zoom=1;range.value=45;year.value='20251114';
 $('#compare-title').textContent=label;dialog.showModal();dialog.scrollTop=0;fetchPair();
}
