// Metres east, up, south. The mesh is a presentation aid only. Point readings
// must run through identify() on the actual sheet, never a projected texture.
import {relief,tileKey} from './relief.js?v=62268675f6';
const X=105900,Z=110650,LON=83.399,LAT=17.829;
const point=(lon,lat)=>[(lon-LON)*X,(LAT-lat)*Z];
const [west,north]=point(82.15,18.62),[east,south]=point(83.98,17.08);
const left=west,top=north,right=east,bottom=south;
const cols=1200,rows=1040,sx=(right-left)/cols,sz=(bottom-top)/rows;
function smooth(t){return t<=0?0:t>=1?1:t*t*(3-2*t)}
function bracket(axis,n){
 let lo=0,hi=axis.length-1;
 while(hi-lo>1){const m=(lo+hi)>>1;if(axis[m]<=n)lo=m;else hi=m}
 return lo;
}
// The small project preview keeps the original cells around each model.
// Other locations are sampled on the same grid, every fifth cell centre.
// Both grids are display-only and never take part in a plan reading.
const windows=['rail','hill','air'],side=48,step=5;
const nx=cols/step,ny=rows/step,previewSize=nx*ny+windows.length*side*side;
function overviewField(grid,anchors){
 const near=windows.map((key,n)=>{
   const [x,z]=anchors[key];
   return {i:Math.floor((x-left)/sx)-side/2,j:Math.floor((z-top)/sz)-side/2,at:nx*ny+n*side*side};
 });
 return (u,v)=>{
   for(const {i,j,at} of near)if(u>=i&&u<i+side-1&&v>=j&&v<j+side-1){
     return interpolate(grid,u-i,v-j,side,at);
   }
   return interpolate(grid,Math.min(nx-1.001,Math.max(0,(u-2)/step)),Math.min(ny-1.001,Math.max(0,(v-2)/step)),nx);
 };
}
function interpolate(field,u,v,width,offset=0){
 const a=Math.floor(u),b=Math.floor(v),k=offset+a+b*width;
 return (field[k]*(1-u+a)+field[k+1]*(u-a))*(1-v+b)+(field[k+width]*(1-u+a)+field[k+width+1]*(u-a))*(v-b);
}
function mesh(T,field,anchors,patch=null){
 const fast=field.length===previewSize?overviewField(field,anchors):null;
 // Retain native samples round the projects. Add short intervals on the model
 // platforms. Beyond the available DSM, taper to flat satellite imagery.
 function axis(min,max,start,cell,count,idx){
   const coords=[min,max,start,start+cell*count];
   const sites=Object.values(anchors);
   for(let i=0;i<count;i++){
     const p=start+cell*(i+.5);
     if((fast?i%step===2:i%3===0)||sites.some(a=>Math.abs(a[idx]-p)<5200))coords.push(p);
   }
   for(const a of sites){
     for(let n=-(a[2]+160);n<=a[2]+180;n+=34)coords.push(a[idx]+n);
   }
   if(patch){
     const start=idx?patch.top:patch.left;
     for(let k=0;k<=480;k++){
       const p=start+k*32;
       if(p>min&&p<max&&(k%2===0||k>64&&k<416))coords.push(p);
     }
   }
   coords.sort((a,b)=>a-b);
   return coords.filter((c,i)=>!i||c-coords[i-1]>2);
 }
 const xs=axis(west,east,left,sx,cols,0),zs=axis(north,south,top,sz,rows,1);
 const w=xs.length,h=zs.length;
 function sample(x,z){
   const u=(x-left)/sx-.5,v=(z-top)/sz-.5;
   if(u<0||v<0||u>=cols-1||v>=rows-1)return 0;
   const c=fast?fast(u,v):interpolate(field,u,v,cols);
   return Math.max(0,c)*smooth(Math.min(u,v,cols-1-u,rows-1-v)/10);
 }
 // The two port-side origin pads are close enough to touch. A common local
 // datum keeps the models above the mesh even at their nearest edges.
 const pads=Object.entries(anchors).map(([id,[x,z,r]])=>[x,z,r+48,id==='port'||id==='rail'?9:sample(x,z)]);
 function elevated(x,z){
   let y=sample(x,z);
   if(patch)y=patch.elevation(x,z,y);
   for(const [cx,cz,r,base] of pads){
     if(Math.abs(x-cx)>r+170||Math.abs(z-cz)>r+170)continue;
     y=base+(y-base)*smooth((Math.hypot(x-cx,z-cz)-r)/170);
   }
   return y;
 }
 const geometry=new T.PlaneGeometry(1,1,w-1,h-1);
 const pos=geometry.attributes.position;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
   const x=xs[i],z=zs[j];
   pos.setXYZ(j*w+i,x,elevated(x,z),z);
 }
 geometry.computeVertexNormals();
 // The two triangles in PlaneGeometry share an anti-diagonal. Interpolate
 // on that very face so a surface line never dips between height samples.
 function height(x,z){
   if(x<west||x>east||z<north||z>south)return 0;
   const i=bracket(xs,x),j=bracket(zs,z),k=j*w+i;
   const a=(x-xs[i])/(xs[i+1]-xs[i]),b=(z-zs[j])/(zs[j+1]-zs[j]);
   if(a+b<=1)return pos.getY(k)*(1-a-b)+pos.getY(k+1)*a+pos.getY(k+w)*b;
   return pos.getY(k+w+1)*(a+b-1)+pos.getY(k+w)*(1-a)+pos.getY(k+1)*(1-b);
 }
 return {geometry,height};
}
// Inverse of the source pixel-to-location transform. Use this independently
// on the display raster and the full-resolution reader tiles. The two grids
// do not cover the same area, even for a single edition of the plan.
function inverse(ll){
 const [x,z]=point(...ll(0,0)),[ax,az]=point(...ll(1000,0)),[bx,bz]=point(...ll(0,1000));
 const a=(ax-x)/1000,b=(az-z)/1000,c=(bx-x)/1000,d=(bz-z)/1000,det=a*d-b*c;
 return (e,s)=>[((e-x)*d-(s-z)*c)/det,((s-z)*a-(e-x)*b)/det];
}
function transform(T,project,w,h,offsetX=0,offsetY=0){
 const [a,b]=project(0,0),[c,d]=project(1000,0),[e,f]=project(0,1000);
 return new T.Matrix3().set((c-a)/(1000*w),(e-a)/(1000*w),(a-offsetX)/w,(d-b)/(1000*h),(f-b)/(1000*h),(b-offsetY)/h,0,0,1);
}
function texture(T,image,limit){
 const w=image.naturalWidth||image.width,h=image.naturalHeight||image.height;
 if(w>limit){
   const out=document.createElement('canvas');out.width=limit;out.height=Math.round(h*limit/w);
   const c=out.getContext('2d');c.imageSmoothingQuality='high';c.drawImage(image,0,0,out.width,out.height);image=out;
 }
 // The fragment shader grades the satellite mosaic in display (sRGB) space
 // and preserves the original colours of the independent paper sheet.
 const map=new T.Texture(image);
 map.anisotropy=4;map.flipY=false;map.needsUpdate=true;
 return map;
}
// Fixed, mipmapped surface grain keeps the broad satellite pixels legible
// in low oblique views. This is finishing texture, never additional imagery.
function grain(T){
 const data=new Uint8Array(256*256*4);
 let seed=6137;
 for(let i=0;i<data.length;i+=4){
   seed=(1664525*seed+1013904223)>>>0;
   data[i]=seed>>>24;data[i+3]=255;
 }
 const map=new T.DataTexture(data,256,256,T.RGBAFormat);
 map.wrapS=map.wrapT=T.RepeatWrapping;
 map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;
 map.magFilter=T.LinearFilter;map.needsUpdate=true;
 return map;
}
function groundMaterial(T,u){
 const material=new T.MeshLambertMaterial({toneMapped:false});
 material.onBeforeCompile=shader=>{
   Object.assign(shader.uniforms,u);
   shader.vertexShader='varying vec2 landXZ;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n landXZ=position.xz;');
   shader.fragmentShader=`
     varying vec2 landXZ;
     uniform sampler2D mosaic,aerial,displayPlan,localPlan,surfaceGrain;
     uniform mat3 displayUV,localUV;
     uniform vec4 mosaicBounds,aerialBounds;
     uniform float planWeight,hasLocal,hasAir;
     float insideRect(vec2 uv,float span){
       vec2 edge=min(uv,1.0-uv);
       return smoothstep(0.0,span,min(edge.x,edge.y));
     }
     vec3 groundColour(float distanceEye){
       vec2 satUV=(landXZ-mosaicBounds.xy)/mosaicBounds.zw;
       vec3 sat=texture2D(mosaic,satUV).rgb;
       vec2 uvAir=(landXZ-aerialBounds.xy)/aerialBounds.zw;
       float closeAir=hasAir*insideRect(uvAir,.12)*(1.0-smoothstep(5000.,13800.,distanceEye));
       sat=mix(sat,texture2D(aerial,uvAir).rgb,closeAir);
       // The mosaic has a nearly black navy sea. Keep the actual colour
       // variation of its shore and lighten the open water to blue-green.
       float bay=smoothstep(.065,.16,sat.b-max(sat.g,sat.r))*(1.0-smoothstep(.08,.26,sat.r));
       // Suppress tile-to-tile exposure seams in the Bay of Bengal. A low
       // frequency average of the same image brightens coastal water.
       float coast=smoothstep(.014,.21,texture2D(mosaic,satUV,4.6).r);
       vec3 water=mix(vec3(.015,.233,.322),vec3(.066,.497,.496),coast);
       water+=.042*(sat.b+sat.g-.33);
       float intensity=dot(sat,vec3(.23,.62,.15));
       float canopy=smoothstep(.02,.17,sat.g-sat.r);
       float closeUp=1.0-smoothstep(800.0,3500.0,distanceEye);
       vec3 land=mix(vec3(intensity),sat,.93-.18*closeUp)*vec3(.85,.88,.81)+vec3(.043,.058,.061);
       land+=canopy*vec3(.042,.063,.024);
       land=mix(land,vec3(.344,.383,.317),.12*closeUp);
       float grit=texture2D(surfaceGrain,landXZ*.011).r-.5;
       float ground=texture2D(surfaceGrain,landXZ*.0012).r-.5;
       land+=closeUp*(.069*grit+.047*ground);
       water+=closeUp*.024*ground;
       vec3 base=mix(land,water,bay);
       vec2 uv=(displayUV*vec3(landXZ,1.)).xy;
       vec3 paper=texture2D(displayPlan,uv).rgb;
       vec2 hi=(localUV*vec3(landXZ,1.)).xy;
       vec4 detail=texture2D(localPlan,hi);
       float detailAlpha=hasLocal*insideRect(hi,.10)*detail.a;
       paper=mix(paper,detail.rgb,detailAlpha);
       float alpha=planWeight*max(insideRect(uv,.003),detailAlpha);
       // Keep the graded sea readable at intermediate blend levels. Show
       // the complete sheet, including the printed sea, on full opacity.
       float openWater=bay*max(1.0-insideRect(uv,.017),smoothstep(.32,.75,paper.r)*smoothstep(.022,.14,paper.b-paper.r));
       alpha*=1.0-openWater*(1.0-smoothstep(.78,1.,planWeight));
       vec3 rgb=mix(base,paper,alpha);
       return pow(max((rgb+.055)/1.055,vec3(.0)),vec3(2.4));
     }
   `+shader.fragmentShader.replace('#include <map_fragment>','diffuseColor.rgb=groundColour(length(vViewPosition));')
    .replace('#include <opaque_fragment>',`
       // Restrained relief shading prevents sunlight from washing out
       // the printed plan. Real meshes still cast their contact shadows.
       outgoingLight=mix(outgoingLight,diffuseColor.rgb,.24+.59*planWeight*planWeight);
       #include <opaque_fragment>
    `);
 };
 return material;
}
async function elevations(signal,preview=false){
  async function read(zip){
    const url=new URL(preview?'preview.bin.gz':zip?'relief.bin.gz':'relief.bin',import.meta.url);
    const res=await fetch(url,{signal,priority:'high'});
    if(!res.ok)throw Error('Terrain unavailable');
    // Some servers decode .gz themselves. Never use a partial grid.
    let bytes=await res.arrayBuffer();
    if(zip&&new Uint8Array(bytes)[0]===31&&new Uint8Array(bytes)[1]===139){
      const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
      bytes=await new Response(stream).arrayBuffer();
    }
    const data=new Int16Array(bytes);
    if(data.length!==(preview?previewSize:cols*rows))throw Error('Elevation grid incomplete');
    return data;
  }
  if(typeof DecompressionStream==='function'){
    try{return await read(true)}catch(e){if(signal.aborted||preview)throw e}
  }
  return read(false);
}

// Bound the speculative preview and fall back to the original, including
// when the user has the full terrain cached but no preview.
async function firstField(signal,fast){
 if(fast&&typeof DecompressionStream==='function'){
   const gate=new AbortController(),abort=()=>gate.abort();
   signal.addEventListener('abort',abort,{once:true});
   const timer=setTimeout(abort,3200);
   try{return await elevations(gate.signal,true)}
   catch(err){if(signal.aborted)throw err}
   finally{clearTimeout(timer);signal.removeEventListener('abort',abort)}
 }
 return elevations(signal);
}
export async function ground(T,sites,sheet,signal,redraw,overlayFailed,fast=false){
 // Use a small regional texture. The local image for each stop remains full detail.
 const image=file=>new T.ImageLoader().setCrossOrigin(undefined).loadAsync(new URL(file,import.meta.url).href);
 const anchors={};
 for(const [id,s] of Object.entries(sites))anchors[id]=[...point(s.lon,s.lat),({port:145,rail:307,hill:98,air:440})[id]||40];
 let [field,sat]=await Promise.all([
   firstField(signal,fast),
   sheet?.sat?.naturalWidth?sheet.sat:image('region-overview.jpg').catch(()=>image('../basemap.jpg'))
 ]);
 let {geometry,height}=mesh(T,field,anchors);
 const group=new T.Group();
 const small=typeof innerWidth==='number'&&(innerWidth<850||navigator.maxTouchPoints>0&&Math.min(innerWidth,innerHeight)<768);
 const mosaic=texture(T,sat,small?2048:3584);
 let hasPlan=!!(sheet?.image?.naturalWidth&&sheet.ll);
 let display=hasPlan?texture(T,sheet.image,small?2816:4096):mosaic;
 const u={
   surfaceGrain:{value:grain(T)},mosaic:{value:mosaic},displayPlan:{value:display},localPlan:{value:display},
   aerial:{value:mosaic},hasAir:{value:0},aerialBounds:{value:new T.Vector4(0,0,1,1)},
   mosaicBounds:{value:new T.Vector4(west,north,east-west,south-north)},
   displayUV:{value:hasPlan?transform(T,inverse(sheet.ll),sheet.image.naturalWidth,sheet.image.naturalHeight):new T.Matrix3()},
   localUV:{value:new T.Matrix3()},planWeight:{value:0},hasLocal:{value:0}
 };
 // Let the driver release CPU copies of the resized canvases on dispose.
 const surface=new T.Mesh(geometry,groundMaterial(T,u));
 surface.name='Vizag · active plan and satellite';surface.receiveShadow=true;group.add(surface);
 let closed=false,key='',seq=0,local;
 let target=null,requested=0,loadingPlan;
 // For a direct tour, fetch the display-only overlay only on demand. Always
 // use the dimensions of the source raster with its own affine transform.
 async function enableOverlay(){
   let timer;
   try{
     const img=await Promise.race([image(sheet.preview),new Promise((_,reject)=>{
       timer=setTimeout(()=>reject(Error('Overlay timed out')),12000);
     })]);
     if(closed)return;
     display=texture(T,img,small?2816:4096);
     u.displayUV.value=transform(T,inverse(sheet.ll),...sheet.extent);
     u.displayPlan.value=u.localPlan.value=display;
     hasPlan=true;
     if(requested){u.planWeight.value=requested;detail(target).then(redraw);redraw()}
   }catch{if(!closed&&requested)overlayFailed()}
   finally{loadingPlan=null;clearTimeout(timer)}
 }
 function locate(id){
   target=id;
   if(!requested||!hasPlan){seq++;u.hasLocal.value=0;return Promise.resolve()}
   return detail(id);
 }
 async function detail(id){
   const request=++seq;
   const spec=sheet?.tiles;
   if(!id||!spec||!sheet.tileLL||closed){u.hasLocal.value=0;return}

   const project=inverse(sheet.tileLL),[x,z]=Array.isArray(id)?id:anchors[id],[i,j]=project(x,z);
   const n=spec.tile,tx=Math.floor(i/n)-1,ty=Math.floor(j/n)-1;
   const patch=tx+'_'+ty;
   if(key===patch&&local){u.hasLocal.value=1;return}
   u.hasLocal.value=0;
   const size=3*n,canvas=document.createElement('canvas');canvas.width=size;canvas.height=size;
   const ctx=canvas.getContext('2d');
   const loader=new T.ImageLoader();
   const loaded=await Promise.all(Array.from({length:9},async(_,k)=>{
     const col=tx+k%3,row=ty+Math.floor(k/3);
     if(col<0||row<0||col*n>=spec.width||row*n>=spec.height)return false;
     try{
       const url=new URL(spec.base+'/0/'+col+'_'+row+'.jpg',document.baseURI);
       if(url.origin!==location.origin)return false;
       const img=await loader.loadAsync(url.href);
       if(!closed&&seq===request)ctx.drawImage(img,(col-tx)*n,(row-ty)*n);
       return true;
     }catch{return false} // Absent tiles fall back to the display sheet.
   }));
   if(closed||request!==seq||!loaded.some(Boolean))return;
   key=patch;local?.dispose();local=texture(T,canvas,size);u.localPlan.value=local;
   u.localUV.value=transform(T,project,size,size,tx*n,ty*n);u.hasLocal.value=1;
 }
 let active='',air,patch,turn=0,full;
 function regional(){
   if(field.length!==previewSize)return field;
   if(!full){
     const ctrl=new AbortController(),abort=()=>ctrl.abort();
     const timeout=setTimeout(abort,45000);
     signal.addEventListener('abort',abort,{once:true});
     full=elevations(ctrl.signal).catch(()=>{full=null;return field}).finally(()=>{
       clearTimeout(timeout);signal.removeEventListener('abort',abort);
     });
   }
   return full;
 }
 async function focus(x,z,cancelled,project=false){
   const request=++turn,candidate=x==null?active:tileKey(x,z);
   if(closed||signal.aborted||cancelled())return;
   if(candidate===active&&field.length!==previewSize)return;
   // Local imagery and native elevations refine the initial project together.
   // On a switch, never apply an old response to the next place's ground.
   let timeout;
   const limit=new Promise(resolve=>{timeout=setTimeout(()=>resolve(null),project?45000:sheet.preview?9500:5000)});
   const [next,native]=await Promise.all([
     candidate===active?patch:Promise.race([relief(T,candidate).catch(()=>null),limit]),regional()
   ]);
   clearTimeout(timeout);
   if(request!==turn||closed||signal.aborted||cancelled())return;
   if(next===patch&&field===native)return;
   const finer=mesh(T,native,anchors,next);
   field=native;
   surface.geometry.dispose();
   geometry=surface.geometry=finer.geometry;height=finer.height;
   air?.dispose();patch=next;active=next?candidate:'';
   air=next?texture(T,next.photo,1536):null;
   u.aerial.value=air||mosaic;u.hasAir.value=next?1:0;
   if(next)u.aerialBounds.value.set(next.left,next.top,next.span,next.span);
   redraw();
 }
 function dispose(){
   air?.dispose();
   closed=true;seq++;local?.dispose();mosaic.dispose();u.surfaceGrain.value.dispose();
   if(display!==mosaic)display.dispose();
 }
 return {group,height:(x,z)=>height(x,z),canopy:(x,z)=>patch?.canopy(x,z),get recent(){return patch?.recent},focus,detail:locate,dispose,blend(fraction){
   const before=requested;
   requested=Number.isFinite(fraction)?Math.max(0,Math.min(1,fraction)):0;
   u.planWeight.value=hasPlan?requested:0;
   if(!requested){seq++;u.hasLocal.value=0}
   else if(!hasPlan&&sheet?.preview&&!loadingPlan)loadingPlan=enableOverlay();
   else if(hasPlan&&!before&&target)detail(target).then(redraw);
 }};
}
