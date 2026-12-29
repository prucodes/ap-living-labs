// A failed module URL stays failed for the document. A second attempt uses a fresh URL.
const T=await (new URL(import.meta.url).searchParams.has('retry')
 ? import('../vmrda-plan/works/three-160.js?v=1c1c5611b1&retry=1')
 : import('../vmrda-plan/works/three-160.js?v=1c1c5611b1'));
const {artwork,makeCanvas,left,top,span,clamp,surface,crowns,indexBlocks}=await import('./land.js?v=1c1c5611b1')
 .catch(()=>import('./land.js?v=1c1c5611b1&retry=1'));
const fogGL='vec3 haze(vec3 c,float d){return mix(c,vec3(.815,.903,.903),smoothstep(fogStart,fogStart+3300.,d));}';
const vertexGL='varying vec3 P; varying float depth; varying vec3 normalV; void main(){ P=position;normalV=normal;vec4 v=modelViewMatrix*vec4(P,1.);depth=-v.z;gl_Position=projectionMatrix*v;}';
const fragGL='varying vec3 P;varying float depth;varying vec3 normalV;uniform float fogStart;'+fogGL;
function ground(T,photo,places,height,fog,small){
 const geo=new T.PlaneGeometry(span,span,480,480);
 geo.rotateX(-Math.PI/2);geo.translate(left+span/2,0,top+span/2);
 const pos=geo.attributes.position;
 for(let i=0;i<pos.count;i++)pos.setY(i,height.grid[i]);geo.computeVertexNormals();
 const tex=new T.Texture(photo);tex.needsUpdate=true;tex.anisotropy=4;
 // The small mask also covers the part of the sea beyond the pilot's detailed overlay.
 const mask=makeCanvas(small?1024:2048),ctx=mask.getContext('2d'),scale=mask.width/span;
 ctx.setTransform(scale,0,0,scale,-left*scale,-top*scale);
 const coast=places.areas.find(a=>a[0]==='ocean')[1];ctx.beginPath();for(const p of coast)ctx.lineTo(...p);ctx.closePath();ctx.fill();ctx.clip();ctx.lineJoin='round';
 for(let i=56;i>=1;i--){
   ctx.lineWidth=i*15;
   ctx.strokeStyle='rgb('+Math.round((1-i/57)**2*255)+',0,0)';ctx.stroke();
 }
 const u={sat:{value:tex},overlay:{value:null},fine:{value:null},centre:{value:new T.Vector2(1e6,1e6)},water:{value:new T.CanvasTexture(mask)},fogStart:fog,mode:{value:0}};
 const mat=new T.ShaderMaterial({uniforms:u,vertexShader:vertexGL,fragmentShader:fragGL+`
 uniform sampler2D sat,overlay,water,fine;uniform vec2 centre; uniform float mode;
 float hash(vec2 q){vec3 p=fract(q.xyx*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
 float n(vec2 p){vec2 b=floor(p),s=fract(p);s=s*s*(3.-2.*s);
 return mix(mix(hash(b),hash(b+vec2(1,0)),s.x),mix(hash(b+vec2(0,1)),hash(b+vec2(1)),s.x),s.y);}
 void main(){
 vec2 uv=vec2((P.x+12800.)/15360.,(12800.-P.z)/15360.);
 vec3 a=texture2D(sat,uv).rgb;
 if(mode==1.){gl_FragColor=vec4(haze(a,depth),1.);return;}
 float k=n(P.xz*.095)*.55+n(P.xz*.26)*.45;
 vec3 land=pow(a,vec3(.84))*vec3(1.02,1.015,.9)+vec3(.054,.045,.039);
 float green=smoothstep(.012,.17,a.g-a.r);
 land+=green*vec3(.042,.033,.023)+(k-.5)*.079;
 land*=.82+.29*max(0.,dot(normalize(normalV),normalize(vec3(-.7,.83,-.44))));
 vec2 st=vec2((P.x+7330.)/8192.,1.-(P.z+950.)/8192.);
 vec4 detail=texture2D(overlay,st);
 float fade=smoothstep(0.,.034,min(min(st.x,st.y),min(1.-st.x,1.-st.y)));
 vec2 local=(P.xz-centre)/1280.+.5;
 float blend=smoothstep(0.,.13,min(min(local.x,local.y),min(1.-local.x,1.-local.y)));
 if(blend>0.)detail=mix(detail,texture2D(fine,vec2(local.x,1.-local.y)),blend);
 vec4 coast=texture2D(water,uv);
 float sea=coast.a;
 vec3 wave=vec3(.043,.324,.475)+vec3(.012,.080,.090)*n(P.xz*.004);
 float surf=clamp(coast.r+.049*(n(P.xz*.036)-.5),0.,1.);
 wave=mix(wave,vec3(.14,.694,.723),sqrt(surf));
 wave+=vec3(.31,.19,.13)*smoothstep(.75,1.,surf);
 wave+=vec3(.29,.27,.23)*smoothstep(.917,.97,surf);
 land=mix(land,wave,sea);
 land=mix(land,detail.rgb,fade*detail.a);
 if(sea>.1){
   float w=n(P.xz*vec2(.044,.32)+n(P.xz*.011)*6.);
   land+=sea*((w-.5)*.066+(k-.5)*.032+smoothstep(.88,1.,w)*.23);
   land=mix(land,wave,sea*(.08+.17*n(P.xz*.004)));
 }
 if(mode==2.)land=mix(land,vec3(dot(land,vec3(.3,.59,.11))*.81),.60);
 gl_FragColor=vec4(haze(land,depth),1.);
 }`});
 return new T.Mesh(geo,mat);
}
const hColors={t:0xfca047,m:0x0bba95,l:0xb688ee};
const rgb=c=>[(c>>16)/255,((c>>8)&255)/255,(c&255)/255];
function blocks(rows,height,fog,mode){
 const ps=[],cs=[],ids=[],hs=[],fr=[],ranges=new Map();
 const roofPalette=[0xf8efdb,0xeae8db,0xe3dac8,0xe2e4e0,0xf6e3c9,0xeee4d6];
 for(let i=0;i<rows.length;i++){
   const [,h,method,ring]=rows[i];if(!h)continue;
   const pts=ring.map(p=>new T.Vector2(...p)),faces=T.ShapeUtils.triangulateShape(pts,[]);
   if(!faces.length)continue;
   const ys=ring.map(p=>height.y(...p)),min=Math.min(...ys),max=Math.max(...ys);
   // Rest the mass on its local surface. Do not extend from the highest corner on a steep slope.
   const base=ys.reduce((a,b)=>a+b)/ys.length;
   const top=ring.map(([x,z],k)=>[x,base+h+(max-min>h*.6?ys[k]-base:0),z]);
   const bottom=ring.map(([x,z])=>[x,min-1,z]);
   const col=rgb(roofPalette[(i*17)%roofPalette.length]),shade=rgb(hColors[method]);
   const start=ps.length/3;
   function face(a,b,c,light,roof){
     ps.push(...a,...b,...c);ids.push(i);
     for(const p of [a,b,c])fr.push(roof?-1:(p[1]<min?1:0));
     for(const p of [a,b,c]){
       const l=light*(roof?1:p[1]<min?0.67:1);
       cs.push(col[0]*l,col[1]*l+(roof?0:.018),col[2]*l+(roof?0:.044));
       hs.push(shade[0]*l,shade[1]*l,shade[2]*l);
     }
   }
   for(const [a,b,c] of faces)face(top[a],top[b],top[c],1,true);
   const sign=T.ShapeUtils.isClockWise(pts)?-1:1;
   for(let j=0;j<top.length;j++){
     const n=(j+1)%top.length,dx=top[n][0]-top[j][0],dz=top[n][2]-top[j][2];
     const l=.765+.19*sign*(dx*.53-dz*.85)/(Math.hypot(dx,dz)||1);
     face(bottom[j],top[j],top[n],l,false);face(bottom[j],top[n],bottom[n],l,false);
   }
   ranges.set(i,[start,ps.length/3-start]);
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(ps,3));
 g.setAttribute('edge',new T.Float32BufferAttribute(fr,1));g.setAttribute('tint',new T.Float32BufferAttribute(cs,3));g.setAttribute('model',new T.Float32BufferAttribute(hs,3));
 const mat=new T.ShaderMaterial({side:T.DoubleSide,uniforms:{fogStart:fog,mode},
  vertexShader:'uniform float mode;attribute vec3 tint,model;attribute float edge;varying float rim;varying vec3 P;varying vec3 col;varying float depth;void main(){rim=edge;P=position;col=mode==2.?model:tint;vec4 p=modelViewMatrix*vec4(position,1.);depth=-p.z;gl_Position=projectionMatrix*p;}',
  fragmentShader:'uniform float fogStart;varying float depth;varying vec3 col;varying float rim;varying vec3 P;'+fogGL+`
  void main(){
    vec3 tint=col;
    if(rim>=0.){
      float edge=1.-smoothstep(0.,max(fwidth(rim),.02),rim);
      tint+=.125*edge;
      tint*=.97-.095*rim;
    }else{
      tint+=.018*(fract(52.982*fract(dot(floor(P.xz*1.2),vec2(.06711,.00584))))-.5);
    }
    gl_FragColor=vec4(haze(tint,depth),1.);
  }`});
 const mesh=new T.Mesh(g,mat);mesh.userData={ids,ranges};return mesh;
}
function vegetation(samples,height,fog,small){
 // Use actual canopy sample centres. Only the shape of each crown is illustrative.
 const group=new T.Group(),buckets=new Map();
 for(let k=0;k<samples.length;k++){
   const row=samples[k],v=(Math.imul(k,2654435761)>>>0)/4294967296;
   if(v>(small?.22:.41))continue;
   const id=Math.floor(row[0]/640)+Math.floor(row[1]/640)*100;
   if(!buckets.has(id))buckets.set(id,[]);
   buckets.get(id).push(row);
 }
 const geo=new T.IcosahedronGeometry(1,0);
 const material=new T.ShaderMaterial({uniforms:{fogStart:fog},
 vertexShader:`varying float depth;varying vec3 col;void main(){
   vec4 p=modelViewMatrix*instanceMatrix*vec4(position,1.);depth=-p.z;
   col=instanceColor*(.88+.30*dot(normal,normalize(vec3(-.6,.75,-.2)))+.11*position.y);
   gl_Position=projectionMatrix*p;}`,
 fragmentShader:'varying float depth;varying vec3 col;uniform float fogStart;'+fogGL+'void main(){gl_FragColor=vec4(haze(col,depth),1.);}'});
 const o=new T.Object3D(),color=new T.Color();
 for(const rows of buckets.values()){
   const mesh=new T.InstancedMesh(geo,material,rows.length);
   rows.forEach(([x,z,h],i)=>{
    const v=(Math.imul(i+1,1597334677)>>>0)/4294967296;
    const r=clamp(h*.60,2.4,6.8);
    o.position.set(x,height.y(x,z)+h*.37,z);o.rotation.y=v*6.28;o.scale.set(r,h*.52,r*.9);o.updateMatrix();
    mesh.setMatrixAt(i,o.matrix);mesh.setColorAt(i,color.setRGB(.15+v*.16,.27+v*.16,.13+v*.075));
   });
   mesh.computeBoundingSphere(); group.add(mesh);
 }
 return group;
}
export function createScene(el,data,img,dem,rows,onLost){
 const small=matchMedia('(max-width:740px), (pointer:coarse)').matches;
 const height=surface(dem);
 const renderer=new T.WebGLRenderer({antialias:!small,alpha:false,powerPreference:'high-performance'});
 renderer.setClearColor(0xcfe6e6);renderer.setPixelRatio(Math.min(devicePixelRatio,small?1.25:1.7));
 renderer.domElement.addEventListener('webglcontextlost',onLost,{once:true});
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(47,1,1,18000),fog={value:1300};
 const terrain=ground(T,img,data,height,fog,small),u=terrain.material.uniforms;
 const box=blocks(rows,height,fog,u.mode),lookup=indexBlocks(rows);
 const ray=new T.Raycaster(),pt=new T.Vector3(),probe=new T.Vector3();
 let trees,highlight,flags,previous;
 scene.add(terrain,box);
 function style(f){
   flags={...f};
   u.mode.value=f.mode==='photo'?1:f.mode==='height'?2:0;
   box.visible=f.buildings&&f.mode!=='photo';
   if(trees)trees.visible=f.canopy&&f.mode==='model';
   if(highlight)highlight.visible=f.mode!=='photo'&&f.buildings;
   const id=[f.roads,f.buildings,f.mode==='height'].join();
   if(id===previous||f.mode==='photo')return;
   previous=id;u.centre.value.set(1e6,1e6);
   const t=new T.CanvasTexture(artwork(data,rows,f,small));t.anisotropy=4;
   u.overlay.value?.dispose();u.overlay.value=t;
 }
 function grow(img){
   trees=vegetation(crowns(img,data,rows),height,fog,small);trees.visible=flags.canopy&&flags.mode==='model';scene.add(trees);
 }
 function draw({x,z,d,a,b},offset,settled){
   if(settled&&d<=1500&&flags.mode!=='photo'&&Math.hypot(x-u.centre.value.x,z-u.centre.value.y)>220){
     const t=new T.CanvasTexture(artwork(data,rows,flags,small,[x,z]));t.anisotropy=4;
     u.fine.value?.dispose();u.fine.value=t;u.centre.value.set(x,z);
   }
   const y=height.y(x,z)+3;
   const cx=x+Math.sin(a)*Math.cos(b)*d,cz=z+Math.cos(a)*Math.cos(b)*d;
   camera.position.set(cx,Math.max(y+d*Math.sin(b),height.y(cx,cz)+38),cz);
   camera.near=Math.max(1,d*.003);camera.lookAt(x,y,z);
   camera.updateProjectionMatrix();camera.projectionMatrix.elements[9]=offset*2;camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
   fog.value=d*1.01+130;
   if(trees?.visible)for(const m of trees.children)m.visible=m.boundingSphere.center.distanceTo(camera.position)<d+850;
   renderer.render(scene,camera);
 }
 let previousWidth=0,previousHeight=0;
 function size(w,h){
   if(w===previousWidth&&h===previousHeight)return;
   previousWidth=w;previousHeight=h;
   renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
 }
 function project(x,z){
   const h=height.y(x,z)+7;
   pt.set(x,h,z);const dist=pt.distanceTo(camera.position);
   pt.project(camera);
   if(pt.z>1||pt.z<0||dist>fog.value+1400)return null;
   for(let t=.15;t<.96;t+=.055){
     probe.set(x,h,z).lerp(camera.position,t);
     if(probe.y<height.y(probe.x,probe.z))return null;
   }
   return [(pt.x+1)*.5*el.clientWidth,(1-pt.y)*.5*el.clientHeight];
 }
 function pick(x,z){
   ray.setFromCamera(new T.Vector2(2*x/el.clientWidth-1,1-2*z/el.clientHeight),camera);
   const hit=ray.intersectObjects(box.visible?[box,terrain]:[terrain],false)[0];if(!hit)return;
   const p=hit.point,i=hit.object===box?box.userData.ids[hit.faceIndex]:box.visible?lookup(p.x,p.z):-1;
   return {i,x:p.x,z:p.z};
 }
 function select(i){
   if(highlight){scene.remove(highlight);highlight.geometry.dispose();highlight.material.dispose();highlight=null}
   if(i<0||!rows[i])return;
   const range=box.userData.ranges.get(i);
   if(range){
     const [start,count]=range;
     const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(box.geometry.attributes.position.array.slice(start*3,(start+count)*3),3));
     highlight=new T.Mesh(g,new T.MeshBasicMaterial({color:0x00bd92,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}));
   }else{
     const pts=rows[i][3].map(([x,z])=>new T.Vector3(x,height.y(x,z)+1,z));
     highlight=new T.LineLoop(new T.BufferGeometry().setFromPoints(pts),new T.LineBasicMaterial({color:0x85ffcc,depthTest:false}));highlight.renderOrder=10;
   }
   highlight.visible=flags.buildings&&flags.mode!=='photo';scene.add(highlight);
 }
 el.replaceChildren(renderer.domElement);return {draw,size,style,grow,project,pick,select};
}
