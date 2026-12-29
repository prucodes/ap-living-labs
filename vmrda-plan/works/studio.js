// A separate, unitless scene with its own camera. It shares only the renderer
// with the geography. No projection, ground hit tests or map layers here.
const modules={bay:'waterfront',rush:'coast',kapula:'garden',bheem:'coast',
  campus:'campus',beach:'coast',metro:'metro',freight:'freight'};
const rad=Math.PI/180;
export async function studio(T,key,compact,loadModule){
 const asset=await loadModule(modules[key]);
 const shot=asset.shot||asset.shots[key];
 const scene=new T.Scene(),group=new T.Group();
 const camera=new T.PerspectiveCamera(34,1,1,1800);
 const light=new T.DirectionalLight(0xffe4bf,3.05);
 light.position.set(-130,202,109);light.castShadow=true;
 light.shadow.mapSize.setScalar(compact?1024:2048);
 Object.assign(light.shadow.camera,{left:-134,right:134,top:134,bottom:-134,near:1,far:460});
 light.shadow.camera.updateProjectionMatrix();light.shadow.normalBias=.115;light.shadow.bias=-.000135;
 const rim=new T.DirectionalLight(0xb7e7ff,1.25);rim.position.set(10,60,-130);
 scene.add(group,light,rim,new T.HemisphereLight(0xe1f4ff,0xf5cfac,1.69));
 function tier(w,d,r,y,depth,color){
   const path=new T.Shape(),x=w/2,z=d/2;
   path.moveTo(-x+r,-z);path.lineTo(x-r,-z);path.quadraticCurveTo(x,-z,x,-z+r);
   path.lineTo(x,z-r);path.quadraticCurveTo(x,z,x-r,z);path.lineTo(-x+r,z);
   path.quadraticCurveTo(-x,z,-x,z-r);path.lineTo(-x,-z+r);path.quadraticCurveTo(-x,-z,-x+r,-z);
   const geo=new T.ExtrudeGeometry(path,{depth,bevelSize:.18,bevelThickness:.12,bevelSegments:2,curveSegments:6});
   geo.rotateX(Math.PI/2);
   const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color,roughness:.65}));
   mesh.position.y=y-.12;mesh.receiveShadow=true;scene.add(mesh);
 }
 tier(200,150,9,0,3.1,0xe6d6b8);
 tier(199,149,9,-3.3,1.2,0xb98348);
 tier(199,149,9,-4.7,5.1,0x12484a);
 tier(193,143,8,-10,1.6,0x0b2833);
 asset.build(T,group,key);
 // Local-space points of interest in each model. No longitude/latitude.
 const details={
   bay:[12,12,28,-15,18,.45],rush:[0,21,11,18,18,.42],
   kapula:[32,6,9,-39,24,.43],bheem:[0,17,-19,18,14,.46],
   campus:[0,21,-10,-10,17,.47],beach:[0,8,-4,21,18,.47],
   metro:[-14,11,7,-31,15,.5],freight:[38,16,8,26,18,.49]
 };
 let a,e,zoom,elapsed,dirty=true,auto,move,x,y,z,turning=false;
 const reduce=matchMedia('(prefers-reduced-motion:reduce)');
 function travel(end){
   turning=false;
   const start=[x,y,z,a,e,zoom];
   start[3]=end[3]+((a-end[3])%360+540)%360-180;
   auto=false;
   move={time:performance.now(),end,start};
 }
 const wide=[0,shot.targetY+3,0,shot.azimuth,shot.elevation,1];
 [x,y,z,a,e,zoom]=wide;elapsed=0;auto=true;
 const fit=()=>travel(wide),detail=()=>travel(details[key]);
 function adjust(dx,dy,k=1){
   move=null;auto=turning=false;a-=dx*.28;e=T.MathUtils.clamp(e+dy*.21,8,87);
   zoom=T.MathUtils.clamp(zoom*k,.38,1.65);
 }
 function draw(renderer,w,h,dt,now){
   if(move){
     const t=reduce.matches?1:T.MathUtils.clamp((now-move.time)/1100,0,1);
     const f=t*t*(3-2*t);
     [x,y,z,a,e,zoom]=move.start.map((v,i)=>T.MathUtils.lerp(v,move.end[i],f));
     if(t>=1)move=null;
   }
   if(dt){
     elapsed+=dt;
     if(turning&&!move)a+=dt*5;
     else if(auto){
       // Approach from the side and lower the camera to the hero angle.
       const t=Math.min(1,elapsed/8),s=t*t*(3-2*t);
       const sweep=elapsed>8?Math.sin((elapsed-8)*.17):0;
       a=shot.azimuth-37*(1-s)+sweep*34;
       e=shot.elevation+13*(1-s)+3*sweep;
       zoom=1.13-.145*s;
     }
     if(group.userData.animate){group.userData.animate(elapsed);dirty=true}
   }
   camera.aspect=w/h;camera.updateProjectionMatrix();
   const distance=zoom*Math.max(h<500?390:354,466/camera.aspect);
   camera.position.set(x+distance*Math.sin(a*rad)*Math.cos(e*rad),y+distance*Math.sin(e*rad),z+distance*Math.cos(a*rad)*Math.cos(e*rad));
   camera.lookAt(x,y,z);
   renderer.shadowMap.enabled=true;
   if(dirty){renderer.shadowMap.needsUpdate=true;dirty=false}
   renderer.render(scene,camera);return !!move;
 }
 return {scene,draw,adjust,fit,detail,turn(){auto=false;turning=true}};
}
