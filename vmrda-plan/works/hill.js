import {kit} from './kit.js?v=62268675f6';
// Illustrated hill station and short span at the park reference. No route is implied.
export const shot={distance:148,azimuth:-38,elevation:24,targetY:10};
export function build(T,group){
 const {box,place,beam,palm,tree,rand,pick,done}=kit(T,group,317);
 const white=0xf8f4e8,ivory=0xe1dbc7,black=0x162f38,bronze=0xa16b35,teal=0x116c70;
 const steel=0x81939b,glass=0x206070,light=0xdde7de,slate=0x435861,wood=0xba7843;
 const sides=[-1,1],pi=Math.PI,across=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),pi/2);
 // Elevated boarding terrace. A sawtooth of slender ribs supports two continuous canopy shells.
 place('round',0x977a54,-40,1.45,0,42,3.1,21);
 place('round',ivory,-40,3.15,0,43,.48,22);
 place('round',0xdbc296,-40,3.45,0,42.55,.15,21.51);
 for(let t of sides){
   for(let j=0;j<=19;j++)box(wood,-58+j*1.8,1.77,t*10.51,.52,2.36,.21);
   for(let j=0;j<=14;j++)box(steel,-56+j*2.48,4.11,10.48*t,.068,1.13,.078);
   box(steel,-38.6,4.68,10.48*t,34.84,.087,.098);
   for(let j=0;j<8;j++){
    const x=-56+j*3.99;
    box(j%3===0?0x315d65:glass,x+1.99,6.39,t*7.74,3.95,5.8,.21,0,'glass');
    box(white,x,6.55,t*7.92,.19,6.2,.37);
    box(0xd6dede,x,7.69,t*7.94,4,.11,.29);
    for(let k=0;k<5;k++)box(bronze,x+k*.79,8.31,t*8.27,.06,1.69,.57);
   }
   for(let x=-53;x<=-26;x+=8){
     beam(white,[x,3.41,t*7],[x+2.16,10.12,t*8.72],.43);
     beam(white,[x,3.41,t*7],[x-2.16,10.12,t*8.72],.43);
   }
   box(teal,-38.1,9.55,t*7.99,34.98,.68,.48);
   box(white,-38.1,9.91,t*8.15,35.51,.15,.52,0,'lamp');
   for(let k=0;k<20;k++){
     box(0xb29472,-66.2+k*.36,.08+.09*k,t*5.2,.45,.25+.18*k,5.7);
     box(white,-66.18+k*.36,.22+.18*k,t*5.2,.39,.067,5.71);
   }
   for(let j of [-1,1]){
    beam(steel,[-66.2,1.08,5.2*t+2.8*j],[-59.4,4.48,5.2*t+2.8*j],.078);
    for(let k=0;k<6;k++)box(slate,-66.2+1.31*k,.65+.65*k,5.2*t+2.8*j,.078,1.03,.078);
   }
   for(let z of [1.3,2.4])box(teal,-34,4.2,t*z,25,1.4,.09);
   // Mechanical guides with a bank of tyre rollers.
   box(slate,-36,8.4,4*t,32,.51,1.12);
   for(let j=0;j<22;j++)place('tube',black,-50+j*1.3,8.08,4.58*t,.31,.18,.31,across);
 }
 const surface=(x,z)=>10.94+.67*Math.cos(x*.112)+.22*Math.sin(z*.34)+.018*z*z;
 for(let i=0;i<22;i++){
   const x=-59+i*1.88;
   for(let j=0;j<24;j++){
     const z=j-12;
     const a=surface(x,z),b=surface(x,z+1);
     const rot=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),Math.atan(a-b));
     const skylight=j>=5&&j<=17&&i>0&&i<19&&i%6!==0;
     place('block',white,x,(a+b)*.5,z+.5,1.91,.52,Math.hypot(1,a-b)+.08,rot);
     if(skylight)place('block',j%2?0x254c61:0x1b4158,x,(a+b)*.5+.33,z+.5,1.79,.081,.984,rot,'glass');
     if(i===21||i===0)place('block',wood,x+(i===21?.93:-.93),(a+b)*.5-.28,z+.5,.188,.68,Math.hypot(1,a-b)+.04,rot);
   }
   for(let t of sides)box(teal,x,surface(x,t*11.4)-.38,t*11.96,1.95,.51,.26);
 }
 // Cable saddles stand on two portal supports. Catenary-like sag between sheaves.
 const cable=x=>x<=3?8+(x+21)*.33:15.92+(x-3)*.118-.00155*(x-3)*(78-x);
 for(let x of [3,78]){
   const h=cable(x);
   place('round',ivory,x,.87,0,4.92,1.96,4.4);
   place('tube',slate,x,2.22,0,1.44,1.02,1.44);
   place('tube',0xa8b7b5,x,h*.5+.76,0,.84,h-2.59,.84,0,'metal');
   for(let k=4;k<h-2;k+=3)place('tube',steel,x,k,0,.91,.19,.91);
   for(let s of sides){
    box(steel,x+.94,h*.5,s*.26,.058,h-.84,.062);
    beam(slate,[x,h-5,0],[x,h-1,s*4.5],.34);
    box(steel,x,h-.83,s*2.65,.94,.62,5.3);
    box(black,x,h-.56,s*4,4.79,.32,.48);
    box(white,x,h-1.06,s*4.92,4.75,.16,1.32);
    for(let i=-3;i<=3;i++){
      const X=x+.64*i;
      place('tube',slate,X,cable(X)-.26,s*4,.29,.5,.29,across);
      place('tube',0xa6b4b3,X,cable(X)-.26,s*4.27,.12,.056,.12,across);
      box(steel,X,h-.55,s*5.47,.067,1.23,.078);
    }
    box(steel,x,h+.09,s*5.49,4.6,.063,.073);
   }
   for(let k=1;k<h;k+=.46)box(steel,x+.93,k,0,.063,.081,.58);
   box(teal,x,h-1.19,0,1.29,.55,10.54);
 }
 for(let s of sides){
   for(let x=-21;x<92;x++)beam(black,[x,cable(x),4*s],[x+1,cable(x+1),4*s],.102);
 }
 // Palms and varied flowering shrubs form a narrow, deliberately local terminal garden.
 for(let s of sides){
   for(let x=-54;x<-20;x+=8){
     place('round',white,x,.37,s*13.4,7.73,.83,2.73);
     place('round',0x517435,x,.79,s*13.4,7.49,.2,2.49);
     for(let j=0;j<8;j++){
       place('shrub',pick([0x759238,0x597636,0x9b3550,0x639345]),x-3.28+j*.91,1.14,s*13.4,.84,.92,.89,rand()*pi,'leaf');
     }
   }
   for(let k=0;k<8;k++){
      const x=-60+8*k;
      palm(x,0,s*(15.8+rand()*2),6+rand()*4.5);
   }
   for(let k=0;k<71;k++){
     const x=rand()*145-71,z=s*(10+rand()*12+(x<-19?8:0));
     tree(x,0,z,3+rand()*6.5);
     for(let j=0;j<5;j++){
       const a=rand()*pi*2,rad=rand()*3.4;
       place('shrub',pick([0x317542,0x527c3c,0x2f5624,0x468462,0x729935]),x+rad*Math.cos(a),.8+rand()*.99,z+rad*Math.sin(a),
         1.4+rand()*1.5,1.25+rand()*1.45,1.3+rand(),a,'leaf');
     }
   }
 }
 done();
 // Only the gondolas move. Static poses stay complete on devices without animation.
 const cabins=new T.Group();cabins.name='Hill gondolas';group.add(cabins);
 // Keep all cabin copies instanced. Their pivots move on the cable; gravity keeps them level.
 const prototype=new T.Group(),k=kit(T,prototype,12);
 k.box(slate,0,-.05,0,1.1,.29,.28);
 k.beam(slate,[.11,-.03,.1],[.29,-.94,.08],.16);
 k.beam(slate,[.29,-.94,.08],[0,-1.34,0],.16);
 k.place('round',white,0,-1.48,0,3.08,.27,2.48);
 k.place('round',black,0,-2.52,0,3.01,1.94,2.36,0,'glass');
 for(let s of sides){
   for(let j of [-1,1]){
    k.box(0x21516a,j*.69,-2.33,s*1.19,1.26,1.31,.04,0,'glass');
    k.box(0x6f9fab,j*.69,-1.95,s*1.218,1.2,.44,.04,0,'glass');
    k.box(white,j*1.36,-2.47,s*1.12,.073,1.69,.12);
   }
   k.box(0x467c87,1.511*s,-2.32,0,.047,1.32,1.91,0,'glass');
   k.box(light,0,-2.55,s*1.23,.075,1.74,.069);
   k.box(slate,0,-2.93,s*1.24,2.7,.075,.07);
 }
 k.place('round',black,0,-4.12,0,2.89,.21,2.18);k.done();
 const count=7,points=Array.from({length:count},(_,i)=>new T.Matrix4());
 const pools=prototype.children.map(source=>{
   const n=source.count,mesh=new T.InstancedMesh(source.geometry,source.material,count*n);
   const transforms=Array.from({length:n},(_,i)=>{const m=new T.Matrix4();source.getMatrixAt(i,m);return m});
   for(let j=0;j<count*n;j++){const color=new T.Color();source.getColorAt(j%n,color);mesh.setColorAt(j,color)}
   mesh.castShadow=mesh.receiveShadow=true;mesh.frustumCulled=false;cabins.add(mesh);
   return {mesh,transforms};
 });
 const shell=new T.InstancedMesh(new T.BoxGeometry(2.98,.87,2.35),new T.MeshStandardMaterial({roughness:.36}),count);
 shell.castShadow=shell.receiveShadow=true;shell.frustumCulled=false;cabins.add(shell);
 const m=new T.Matrix4(),base=new T.Matrix4().makeTranslation(0,-3.62,0);
 const locations=[[-10,1],[18,1],[47,1],[73,1],[60,-1],[31,-1],[3,-1]];
 for(let i=0;i<count;i++)shell.setColorAt(i,new T.Color([0xf39c2c,0xde6735,0xe8922d,0x16848c][i%4]));
 group.userData.animate=seconds=>{
   const shift=7.8*Math.sin(seconds*.175);
   for(let j=0;j<count;j++){
     const [start,s]=locations[j],x=start+s*shift;
     points[j].makeTranslation(x,cable(x),s*4);
     shell.setMatrixAt(j,m.multiplyMatrices(points[j],base));
   }
   shell.instanceMatrix.needsUpdate=true;
   for(const {mesh,transforms} of pools){
     for(let j=0;j<count;j++)for(let i=0;i<transforms.length;i++){
      mesh.setMatrixAt(j*transforms.length+i,m.multiplyMatrices(points[j],transforms[i]));
     }
     mesh.instanceMatrix.needsUpdate=true;
   }
 };
 group.userData.animate(0);
}
