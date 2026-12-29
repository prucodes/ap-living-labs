// Imagined waterfront design for discussion, with no real project geometry.
import {kit} from './kit.js?v=4683126950';
export const shot={azimuth:23,elevation:27,targetY:13};
export function build(T,group){
 const {box,place,beam,tree,palm,pick,rand,done}=kit(T,group,291);
 const ivory=0xfff1d5,white=0xfffbef,stone=0xd4b793,gold=0xbf793b,bronze=0x965737;
 const pine=0x2b614d,grass=0x80a95e,lawn=0x9ab969,ink=0x193c49,deck=0xe3cea6;
 const {PI,cos,sin,exp,sqrt,max,abs}=Math,tau=PI*2;
 const disc=(c,x,y,z,r,h)=>place('tube',c,x,y,z,r,h,r);
 const shrub=(x,y,z,k)=>place('shrub',pick([0x498354,0x93a743,0x6c9042]),x,y+k*.53,z,k,k*.9,k,rand()*6,'leaf');
 // Vertex-colour batches keep the fluted roofs and waterfront contours lightweight.
 function batch(parent,metal=false,water=false){
   const pos=[],col=[],colour=new T.Color();
   function strip(n,pt,tint){
     let [a,b]=pt(0);
     for(let i=1;i<=n;i++){
       const [d,c]=pt(i/n);
       colour.set(typeof tint==='function'?tint(i/n):tint);
       for(const v of [a,b,c,c,d,a]){pos.push(...v);col.push(colour.r,colour.g,colour.b)}
       a=d;b=c;
     }
   }
   function finish(){
     const g=new T.BufferGeometry();
     g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();
     const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:water?.45:metal?.26:.79,metalness:metal?.24:0}));
     mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);
   }
   return {strip,finish};
 }
 const matte=batch(group),glass=batch(group,true),sea=batch(group,true,true);
 const edge=x=>65+sqrt(max(0,100-max(0,abs(x)-90)**2));
 const quay=x=>31-26*exp(-(((x-14)/39)**2))+2.2*cos(.074*x);
 const height=3.8;
 // Continuous section through the promenade, tidal steps and water.
 const section=(x,j)=>[
   [x,0,-edge(x)],[x,height,-edge(x)],[x,height,quay(x)-18],
   [x,height,quay(x)-13],[x,height+.62,quay(x)-13],[x,height+.62,quay(x)-9],
   [x,height,quay(x)-9],[x,height,quay(x)-3.8],[x,3.12,quay(x)-3.8],
   [x,3.12,quay(x)-2.6],[x,2.42,quay(x)-2.6],[x,2.42,quay(x)-1.37],
   [x,1.72,quay(x)-1.37],[x,1.72,quay(x)],[x,.21,quay(x)],[x,0,quay(x)]
 ][j];
 const finishes=[stone,lawn,ivory,stone,grass,stone,deck,stone,ivory,stone,ivory,stone,ivory,0x857563,ink];
 finishes.forEach((c,j)=>{
   matte.strip(136,u=>{const x=u*200-100;return [section(x,j),section(x,j+1)]},c);
   for(const x of [-100,100])matte.strip(1,u=>{const pt=section(x,j+u);return [pt,[x,0,pt[2]]]},stone);
 });
 const water=(x,u)=>[x,.2,quay(x)+(edge(x)-quay(x))*u];
 for(let i=0;i<21;i++){
   const c=new T.Color(0x69c6b8).lerp(new T.Color(0x097887),1-exp(-i*.29)).lerp(new T.Color(0x08445f),i*i/441);
   sea.strip(108,u=>[water(u*200-100,i/21),water(u*200-100,(i+1)/21)],c);
 }
 for(let j=0;j<200;j++){
   const x=192*rand()-96,[,,z]=water(x,.04+rand()*.93);
   box(pick([0x82d4c4,0x49999f,0xb8e9d5]),x,.23,z,.7+rand()*2.9,.032,.055+rand()*.085,rand()*.21-.105);
 }
 // Crescent podium and the tree-lined boulevard behind it.
 place('round',deck,-2,3.92,-35,179,.29,42);
 box(0x657573,0,3.88,-59,199,.2,9);
 for(let i=-15;i<=15;i++){
   box(ivory,i*6.4,4,-59,3,.08,.2);
   tree(i*6,3.83,-68+rand()*2.4,6+rand()*6);
   if(i%2===0)palm(i*6,3.96,-52,8+rand()*3);
 }
 for(let k=0;k<6;k++){
   const x=-85+k*31+rand()*11,z=-59+(k%2?2:-2);
   place('round',pick([white,gold,0x185061,0xff9554]),x,4.53,z,4.8,1.05,2);
   place('round',ink,x,5.28,z,3.2,.8,1.88);
   box(white,x,5.69,z,2.8,.11,1.7);
 }
 // Offset elliptical plates form swept, tapering silhouettes. Each inner glass
 // skin, perforated bronze screen, balcony edge and roof follows the same curve.
 function tower(x,z,rx,rz,f,lean,phase){
   const dy=3.69,base=4.1;
   const pt=(t,a,pad=0,h=0)=>{
     const v=t/f,s=1-.16*v+.056*cos(v*tau+phase),theta=.3*sin(phase+v*3.35);
     const xx=(rx*s+pad)*cos(a),zz=(rz*s+pad)*sin(a);
     return [x+lean*v*v+xx*cos(theta)-zz*sin(theta),base+dy*t+h,z+zz*cos(theta)+xx*sin(theta)];
   };
   for(let l=0;l<f;l++){
     const pad=a=>1.32+.86*cos(2*a+l*.39+phase);
     const edge=(a,h,off=0)=>pt(l,a,pad(a)+off,h);
     const n=48;
     glass.strip(n,u=>[pt(l,u*tau),pt(l+1,u*tau)],u=>{
       const tint=[0x185762,0x286b73,0x28616c,0x357987][(l+Math.round(u*15))%4];
       return tint;
     });
     matte.strip(n,u=>[pt(l,u*tau),edge(u*tau,0)],stone);
     matte.strip(n,u=>[edge(u*tau,0),edge(u*tau,.52)],ivory);
     matte.strip(n,u=>[edge(u*tau,.52),pt(l,u*tau,-.7,.52)],white);
     matte.strip(n,u=>[edge(u*tau,.54,-.14),edge(u*tau,.72,-.14)],gold);
     for(let k=0;k<28;k++){
       const a=tau*k/28;
       beam(k%7===0?ivory:gold,pt(l,a,.21),pt(l+1,a,.21),k%7===0?.62:.175);
     }
   }
   for(let j=0;j<4;j++){
     const twist=t=>j*PI/2+t/f*1.45+phase;
     matte.strip(f*2,v=>[pt(f*v,twist(v*f)-.043,1.29),pt(f*v,twist(v*f)+.043,1.29)],ivory);
     for(let i=0;i<f;i++)beam(gold,pt(i,twist(i)+.046,1.29),pt(i+1,twist(i+1)+.046,1.29),.22);
   }
   const y=base+dy*f;
   matte.strip(56,u=>[pt(f,u*tau,1.27),pt(f,u*tau,1.27,.84)],ivory);
   matte.strip(56,u=>[pt(f,u*tau,1.27,.84),[x+lean,y+.84,z]],deck);
   matte.strip(56,u=>[pt(f,u*tau,-.25,.91),pt(f,u*tau,-2.72,.91)],grass);
   for(let i=0;i<20;i++){const p=pt(f,i*tau/20,-1.57,.96);shrub(...p,.62+rand()*.8)}
   place('round',ivory,x+lean,y+1.49,z,rx*.88,1.29,rz*.63);
   for(let j=-1;j<=1;j++)box(0x23495d,x+lean+rx*.256*j,y+2.23,z,rx*.24,.17,rz*.49);
 }
 tower(-73,-26,11.4,12,7,-3,1.75);
 tower(-39,-32,17,15,15,7,.29);
 tower(2,-34,13.7,11.9,11,-3,1.54);
 tower(32,-36,11.54,11,7,2,3.6);
 // Low timber vaulted auditorium with a glass gable overlooking the quay.
 const arch=(a,u,h=0)=>[68+18*cos(a),4.12+(14+u*5)*sin(a)+h,-44+36*u];
 for(let j=0;j<16;j++){
   const a=j/16,b=(j+1)/16;
   matte.strip(26,v=>[arch(v*PI,a),arch(v*PI,b)],j%2?0xbb7440:0xd69450);
   matte.strip(26,v=>[arch(v*PI,a,.26),arch(v*PI,a+.014,.26)],ivory);
 }
 for(const u of [0,1]){
   glass.strip(40,v=>{const p=arch(v*PI,u);return [p,[p[0],4.11,p[2]]]},0x266974);
   for(let i=1;i<16;i++){
     const p=arch(i*PI/16,u);beam(ivory,p,[p[0],4.12,p[2]],.31);
   }
 }
 // An event forecourt and a recessed green court connect both ends to the walk.
 for(let s of [-1,1]){
   const x=s*67,depth=s===1?23:27,z=s===1?2:-1;
   place('round',ivory,x,4.07,z,49,.36,depth);
   for(let k=-3;k<=3;k++)box(stone,x+k*6.56,4.27,z,.12,.04,depth-2);
   for(let a of [-1,1]){
     const xx=x+a*17;
     place('round',stone,xx,4.49,z,8.5,.47,depth-3);
     place('round',grass,xx,4.78,z,7.85,.18,depth-3.62);
     for(let k=-1;k<=1;k++)tree(xx,4.91,z+k*5.48,5.2+rand()*3.49);
     for(let k=0;k<25;k++)shrub(xx+rand()*6-3,4.92,z+(rand()-.5)*(depth-6),.76);
   }
   if(s===1){
     for(let j=0;j<4;j++)box(deck,x,4.9-j*.18,-7+j*.73,24,1.27-.36*j,.84);
     disc(gold,x,4.49,4,5.9,.49);disc(ivory,x,4.8,4,5.4,.26);
     for(let j=0;j<22;j++){
       const a=j*tau/22;
       beam(j%2?gold:bronze,[x+3*cos(a),4.91,4+3*sin(a)],[x+3*cos(a+2.22),11.2+2.7*sin(a),4+3*sin(a+2.22)],.33);
     }
   }else{
     place('round',stone,x,4.44,z,20,.54,14);
     place('round',0x36a8a2,x,4.76,z,18,.14,12,0,'glass');
     for(let a=-4;a<=4;a++)disc(0xc9f9ed,x+a*1.7,5.3,z,.11,1.65+.67*cos(a));
   }
 }
 for(let j=0;j<37;j++){
   const x=5.2*j-94,z=quay(x)-11;
   if(j%2)palm(x,4.44,z,7+rand()*4);
   for(let k=0;k<6;k++)shrub(x+rand()*4-2,4.42,z+rand()*2-1,.5+rand()*.77);
   if(j%3===0)box(bronze,x,4.37,z+3.1,3.5,1,1.07,-Math.atan((quay(x+1)-quay(x-1))*.5));
 }
 for(let x of [-92,-57,-18,18,45,91])for(let i=0;i<4;i++)tree(x,4.02,i*8-45,6.2+rand()*3.9);
 // A gently bowed pedestrian crossing suspended from convergent twin ribs.
 const path=(t,s=0,h=0)=>[-40+105*t,3.85+4.6*sin(PI*t)+h,20.5+9.8*sin(PI*t)+s];
 const rib=(t,s)=>path(.145+t*.71,s*(4.9-4.45*sin(PI*t)),17.5*sin(PI*t)-.34);
 matte.strip(54,t=>[path(t,-2.92),path(t,2.92)],0xce925c);
 for(const s of [-1,1]){
   matte.strip(54,t=>[path(t,2.94*s),path(t,2.94*s,-.79)],ivory);
   for(let j=0;j<54;j++){
     const a=j/54,b=(j+1)/54;
     beam(gold,path(a,s*2.8),path(a,s*2.8,1.32),.12);
     beam(ink,path(a,s*2.8,1.32),path(b,s*2.8,1.32),.17);
     beam(ivory,rib(a,s),rib(b,s),1.04);
     if(j%3===0)beam(gold,path(.145+a*.71,s*2.69),rib(a,s),.17);
   }
   for(const t of [.145,.855]){
     const [x,y,z]=path(t,s*4.85);
     disc(stone,x,y/2,z,1.04,y);disc(ivory,x,1,z,1.82,1.2);
     beam(ivory,[x,y-.37,z],path(t,0,-.68),1.29);
   }
 }
 // Small floating docks and moorings.
 for(let i=0;i<18;i++)box(stone,-72,2.39-.08*i,27+i*.43,5,2.74-i*.155,.46);
 box(bronze,-72,.92,43,4,.66,21);
 box(gold,-72,1.18,52,32,.42,2.4);
 for(let x=-87;x<=-57;x+=7.5){
   box(0xdca96d,x,1.18,45,1.19,.37,13);
   disc(ink,x,1,39,.33,2);disc(ivory,x,2,39,.33,.3);
   if(x===-57)continue;
   for(const s of [-1,1]){
     const xx=x+3.7,zz=s===1?44:57;
     place('round',white,xx,.71,zz,3.86,.94,9.1);
     place('round',ink,xx,1.22,zz,3.15,.38,7);
     place('round',ivory,xx,1.67,zz,2.72,.58,4.32);
     if(s===1)disc(bronze,xx,4.3,zz,.098,8.52);
   }
 }
 sea.finish();matte.finish();glass.finish();done();
 // A wind-filled mainsail and jib on a short elliptical harbour circuit.
 const yacht=new T.Group(),hull=batch(yacht),boat=kit(T,yacht),trail=new T.Group(),wake=kit(T,trail);
 const vessel=(x,y,z)=>[x,y,z];
 for(const s of [-1,1]){
   const rim=(t,h)=>vessel(-6.4+t*13,h+.25*t*t,s*(.9+.52*h)*1.33*(1-t**3));
   hull.strip(16,t=>[rim(t,.02),rim(t,1.35)],white);
   hull.strip(16,t=>[rim(t,1.35),[-6.4+t*13,1.35+.25*t*t,0]],0xcf9866);
   hull.strip(16,t=>[rim(t,.52),rim(t,.75)],ink);
   for(let j=0;j<4;j++){
     const a=j*.76;
     wake.beam(j%2?0x8dd6d0:0xd0f1df,[-5-a,.27,s*(1+a*.17)],[-12-a,.27,s*(4+a*.33)],.073+.058*j);
   }
 }
 hull.strip(1,t=>[rimAt(t,-1),rimAt(t,1)],white);
 function rimAt(t,s){return [-6.4,t*1.35,s*(.9+.52*t*1.35)*1.33]}
 boat.place('round',ivory,-1.5,1.81,0,5.2,1,2.44);
 boat.box(ink,-1.5,2.2,0,4.92,.4,2.57);
 boat.place('tube',bronze,.55,8.25,0,.115,14.62,.115);
 for(const s of [-1,1]){
   const sail=(u,v)=>[.55+s*(.17+5.93*u*(1-v)),2.91+v*(s===1?10.16:12.2),-1.89*(1-v)*sin(PI*u)-.59*u];
   for(let j=0;j<9;j++)hull.strip(9,u=>[sail(u,j/9),sail(u,(j+1)/9)],s===1?(j<2?gold:ivory):(j===6?0x28a69b:white));
 }
 hull.finish();boat.done();wake.done();group.add(yacht,trail);
 group.userData.animate=t=>{
   const phase=.074*t-.35;
   yacht.position.set(14+54*sin(phase),.035*sin(t*2),53+9*cos(phase));
   yacht.rotation.set(.044*sin(t*1.07),Math.atan2(9*sin(phase),54*cos(phase)),.023*cos(t*1.58),'YXZ');
   trail.position.set(yacht.position.x,0,yacht.position.z);
   trail.rotation.y=yacht.rotation.y;
   trail.scale.x=.48+.52*abs(cos(phase));
 };
 group.userData.animate(0);
}
