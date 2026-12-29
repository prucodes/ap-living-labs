// A free-standing interchange study. No station location or route is implied.
import {kit} from './kit.js?v=202e9dc4e0';
export const shot={azimuth:32,elevation:25,targetY:8};
export function build(T,group){
 const {box:b,place:p,beam,tree,palm,rand,pick,done}=kit(T,group,972);
 const ivory=0xfff2d8,stone=0xd6c7ab,deck=0xb6afa2,glass=0x235960,ink=0x163644,green=0x138e87,
       grass=0x829755,road=0x495962,brass=0xcc8141,rail=0x68625a,amber=0xf2ab3b;
 const signs=[-1,1],axis=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),Math.PI/2);
 const patch=(c,x,z,w,d,y=.04)=>b(c,x,y,z,w,.08,d);
 p('round',stone,0,.028,0,199.8,.056,149.8);
 // Landscaped pedestrian forecourt and kerbside transfer lanes.
 for(const s of signs){
   patch(road,0,s*12,200,19,.08);
   patch(green,0,s*23,200,2.4,.081);
   patch(ivory,0,s*21.64,200,.35,.14);
   patch(ivory,0,s*24.45,200,.35,.14);
   for(let x=-96;x<100;x+=8){
     for(const z of [8.8,15.2])patch(stone,x,z*s,3,.14,.13);
     patch(ivory,x,s*23,1.7,.1,.14);
   }
   for(const x of [-73,48]){
     for(let j=0;j<14;j++)patch(ivory,x,s*(3.3+1.34*j),5,.58,.14);
     patch(amber,x,25*s,5,.7,.13);
   }
   for(let x=-90;x<=94;x+=11){
     if(Math.abs(x-48)<7||Math.abs(x+73)<6)continue;
     p('round',grass,x,0.29,s*27,8,.45,3);
     if(x%3)tree(x,.5,s*27,5+rand()*3);else palm(x,.5,s*27,7.5);
   }
 }
 patch(grass,0,0,200,5,.08);
 for(let x=-90;x<=90;x+=15){
   // Spine piers, branching below the double viaduct.
   b(stone,x,4.2,0,2.8,8.3,2.4);
   for(const s of signs)beam(stone,[x,5,0],[x,10,s*6.3],1.6,1.8);
   b(deck,x,9.8,0,2.9,1.1,14.5);
 }
 for(const s of signs){
   b(deck,0,10.74,s*5.15,200,1.45,4.8);
   b(ivory,0,11.35,s*7.43,200,.85,.26);
   b(rail,0,11.49,s*5.15,200,.14,3.75);
   for(let x=-99;x<100;x+=1.9)b(deck,x,11.59,s*5.15,.34,.15,2.4);
   for(const z of [4.42,5.88])b(0xa2b4b2,0,11.73,s*z,200,.21,.14,0,'metal');
   b(0x678889,0,12.22,s*7.48,200,.64,.1);
   b(ivory,0,12.59,s*7.48,200,.07,.15);
   for(let x=-99;x<=99;x+=3.3)b(ink,x,12.15,s*7.46,.09,1.21,.08);
 }
 // Footbridge to both sides, stairs and lift towers. Vehicles pass underneath.
 const cx=-13;
 b(ink,cx,9.12,0,75,1.4,17);
 b(green,cx,9.38,0,76,.57,17.4);
 b(stone,cx,12,0,74,1.43,6.5);
 for(const s of signs){
   b(amber,cx,12.74,s*3,74,.08,.42);
   b(stone,cx,6.37,s*18,10,.76,36);
   b(glass,cx,7.86,s*18,9.2,2.25,36,0,'glass');
   b(ivory,cx,9.17,s*18,10,.37,36);
   for(let t=1;t<=35;t+=2.4)for(let d of signs)b(brass,cx+4.65*d,7.89,s*t,.24,2.52,.21);
   for(let d of signs)b(ink,cx+4*d,3.3,s*31,1.2,6.6,2.6);
   b(glass,-20,5.25,s*34,4,10.4,5,0,'glass');
   for(let i of signs)for(let j of signs)b(ivory,-20+i*2,5.25,s*34+j*2.55,.2,10.5,.21);
   b(brass,-20,10.6,s*34,4.75,.35,5.84);
   for(let i=0;i<32;i++){
     const h=6.74-.203*i;
     b(i%2?deck:ivory,-8+i*.42,h/2,s*34,.44,h,6);
   }
   for(const dz of [-3,0,3])beam(0x527a79,[-8,7.8,s*34+dz],[5,.99,s*34+dz],.21);
   for(const z of [29,39])for(let x=-28;x<=9;x+=7)b(ink,x,4.7,s*z,.25,9.4,.25);
   b(ivory,-9.5,9.48,s*34,39,.7,11.7);
   b(green,-9.5,9.56,s*40,39,.42,.2);
   for(let x=-25;x<8;x+=4)b(0x335f70,x,9.92,s*34,3.8,.2,8.9);
 }
 // Curved canopy with a central skylight, timber ribs and a rolled bronze edge.
 const vault=(x,z)=>20.9-1.9*Math.pow((x-cx)/42,2)-4.25*Math.pow(Math.abs(z)/11,2);
 for(const s of signs){
   const positions=[],indices=[];
   for(let i=0;i<=28;i++){
     const x=cx-42+i*3;
     for(let j=0;j<=10;j++){
       const z=s*(1.3+.94*j);
       positions.push(x,vault(x,z),z);
       if(i===28||j===10)continue;
       const m=i*11+j;
       indices.push(m,m+1,m+11,m+1,m+12,m+11);
     }
   }
   const geometry=new T.BufferGeometry();
   geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3));geometry.setIndex(indices);geometry.computeVertexNormals();
   const roof=new T.Mesh(geometry,new T.MeshStandardMaterial({color:ivory,side:T.DoubleSide,roughness:.65}));
   roof.castShadow=roof.receiveShadow=true;group.add(roof);
   for(let i=0;i<=28;i++){
     const x=cx-42+i*3;
     const top=(j)=>[x,vault(x,1.3+.94*j)+.06,s*(1.3+.94*j)];
     for(let j=0;j<10;j++)beam(i%4===0?brass:deck,top(j),top(j+1),i%4===0?.38:.11,i%4===0?.37:.12);
     if(i%4===2){
       b(ivory,x,15.39,s*1.45,.51,5.4,.48);
       beam(ivory,[x,16.1,s*1.45],[x,18.55,s*7.3],.42);
       beam(brass,[x,16.4,s*1.45],[x,20.1,s*1.45],.34);
     }
     if(i===28)continue;
     for(const j of [0,10]){
       const a=top(j),y=vault(x+3,a[2]);
       beam(j?green:brass,a,[x+3,y+.06,a[2]],j?.57:.21,j?.57:.21);
     }
     if(s===1)b(0x66adaf,x+1.5,vault(x+1.5,1.3)-.06,0,3,.2,2.6,0,'glass');
   }
 }
 // Retail blocks behind, open square with a tree-lined bus loop in front.
 for(let i=0;i<5;i++){
   const x=-74+i*37,z=-54,n=[4,7,5,3,6][i],h=n*3.45;
   p('round',glass,x,h/2,z,31,h,23,0,'glass');
   for(let l=1;l<=n;l++)p('round',l===n?ivory:stone,x,l*3.45,z,32,.67,24);
   b(0x517475,x,h+.48,z,24,.3,17);
   b(deck,x+6,h+1.64,z-2,9,2.46,7);
   for(let k=-12;k<=12;k+=3)b(brass,x+k,h/2,z+11.65,.34,h,.6);
   for(let k of signs)b(ivory,x+k*15.5,h/2,z,1,h,14);
   for(let k=-14;k<=14;k+=7)if(x+k< -31||x+k>12)tree(x+k,.29,-38,6+rand()*3);
 }
 patch(road,0,56,199.5,14,.08);
 patch(amber,0,49.6,199,.21,.14);
 for(let i=-96;i<98;i+=6)patch(stone,i,56,2.9,.15,.14);
 for(const x of [-73,48])for(let j=0;j<11;j++)patch(ivory,x,49.8+1.2*j,5,.56,.14);
 for(let i=-87;i<=87;i+=9){
   p('round',grass,i,.32,68,8.72,.55,7);
   if(i%2===0)palm(i,.54,68,8+rand()*2);else tree(i,.54,68,5.8);
 }
 for(const x of [-48,24,74]){
   for(let n=-2;n<=2;n++)b(ink,x+n*4,2.5,45,.21,5,.24);
   p('round',ivory,x,5,45,21,.45,5);
   b(0x296774,x,5.28,45,19,.12,3.7);
   b(brass,x,4.92,47.59,21,.35,.13);
   b(green,x,1.71,52,12,2.59,2.57);
   b(ink,x,2.17,52,12.12,1.29,2.62,0,'glass');
   b(ivory,x,3.08,52,12.16,.4,2.66);
   for(const i of signs)p('tube',ink,x+i*4,.6,52,.51,2.69,.51,axis);
 }
 for(const x of [-86,-58,15,65,83])for(const s of signs){
   b(pick([ivory,0x8b9da4,brass,green]),x,.85,s*11.5,4.6,1.04,2);
   b(ink,x,1.53,s*11.5,2.6,.68,1.8,0,'glass');
   for(const i of signs)p('tube',ink,x+i*1.48,.52,s*11.5,.4,2.14,.4,axis);
 }
 for(let i=0;i<44;i++){
   const x=-52+rand()*85,z=40+rand()*4;
   p('tube',pick([brass,green,ink,0x964334]),x,.86,z,.24,1.34,.24);
   p('shrub',0x935f4c,x,1.72,z,.21,.23,.21);
 }
 done();
 // A shuttling three-car train eases to a dwell at the platform.
 const train=new T.Group();group.add(train);
 const k=kit(T,train);
 for(let i=-1;i<=1;i++){
   const x=17.75*i;
   k.box(ink,x,12.28,0,16.4,.65,2.72);
   k.place('round',ivory,x,13.86,0,17.52,2.87,3.1);
   k.place('round',ink,x,14.16,0,17.59,1.17,3.22,0,'glass');
   k.place('round',green,x,13.27,0,17.55,.53,3.19);
   k.box(0x9fb3b3,x,15.48,0,12.7,.43,2.35);
   for(let j=-3;j<=3;j++)k.box(j%2?ivory:green,x+2.11*j,13.91,0,j%2?.2:.76,2.32,3.27);
   for(let j of signs)k.place('tube',ink,x+j*5.62,12.03,0,.38,2.25,.38,axis);
 }
 k.done();
 group.userData.animate=t=>{
   const phase=(t+3)%25,u=Math.max(0,Math.min(1,(Math.abs(phase-12.5)-1.5)/9));
   train.position.set(cx+82*(.5-.5*Math.cos(u*Math.PI)),0,5.15);
 };
 group.userData.animate(0);
}
