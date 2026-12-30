// Water-sensitive campus study, detached from the map. Illustrative geometry only.
import {kit} from './kit.js?v=62268675f6';
export const shot={azimuth:-24,elevation:31,targetY:6};
export function build(T,group){
 const {box,place,tree,palm,beam,rand,pick,done}=kit(T,group,654);
 const chalk=0xffefd0,sand=0xdcc7a5,gold=0xc58649,bronze=0x844732,ink=0x183f47;
 const slab=(...a)=>place('round',...a),disc=(...a)=>place('tube',...a);
 const tau=2*Math.PI;
 // Continuous sculpted banks: open water, reeds, seat walls, then the upper walk.
 function at(t,r,y){return [64*Math.cos(t)*r,y,14+r*(32*Math.sin(t)*(1-.48*Math.cos(t))+3*Math.cos(3*t))]}
 const p=[],c=[];
 function ribbon(a,b,u,v,color){
   const col=new T.Color(color);
   for(let i=0;i<112;i++){
     const t=tau*i/112,n=tau*(i+1)/112;
     const A=at(t,a,u),B=at(n,a,u),C=at(n,b,v),D=at(t,b,v);
     for(const pt of [A,B,C,C,D,A]){p.push(...pt);c.push(col.r,col.g,col.b)}
   }
 }
 slab(0x99ad75,0,.15,0,194,.3,146);
 ribbon(0,.67,.48,.48,0x288994);ribbon(.67,.77,.48,.48,0x3da6a2);
 ribbon(.77,.84,.48,.55,0x62bdad);
 for(let j=0;j<3;j++){
   const r=.84+.096*j,h=.55+j*.66;
   ribbon(r,r+.006,h,h+.6,0x8d8b68);
   ribbon(r+.006,r+.026,h+.6,h+.6,sand);
   ribbon(r+.026,r+.096,h+.6,h+.66,[0x80a050,0x9cae54,0x88a566][j]);
 }
 ribbon(1.128,1.21,2.53,2.53,0xeacfa0);
 ribbon(1.21,1.23,2.53,.25,0xbb9b76);
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(c,3));
 geo.computeVertexNormals();
 const bank=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.63}));
 bank.receiveShadow=true;group.add(bank);
 for(let j=0;j<3;j++)for(let i=0;i<148;i++){
   const t=(i+rand()*.7)*tau/148;
   const [x,y,z]=at(t,.893+.096*j,1.17+j*.66);
   if(Math.abs(x-38)<4||Math.abs(x+25)<5||Math.sin(6*t+j)<-.67)continue;
   const grass=pick([0x567b40,0x638d4b,0x94b24c,0xbaaa4b,0xc9b678]);
   for(let k=0;k<3;k++)place('shrub',grass,x+rand()-.5,y+.3,z+rand()-.5,.66,.48+1.48*rand(),.58,rand()*4);
 }
 for(let i=0;i<145;i++){
   const t=rand()*tau,[x,y,z]=at(t,.5+.28*rand(),.5);
   if(Math.cos(5*t)>.46){
     disc(pick([0x668e51,0x93ae53]),x,y,z,.51,.09,.44);
     if(rand()<.28)place('shrub',0xffbd9b,x,y+.13,z,.24,.19,.24);
   }else box(0x88cdc1,x,y,z,.7+rand()*2.3,.046,.105);
 }
 // Light timber crossings with a pair of suspended arch ribs.
 function crossing(x,start,end,w,rise){
   const span=end-start;
   const walk=(z)=>2.58+.75*Math.sin((z-start)*Math.PI/span);
   for(let i=0;i<Math.ceil(span/.54);i++){
     const z=start+i*.54;
     box(i%3?0xbf8152:0xd99e62,x,walk(z),z,w,.28,.51);
   }
   for(const s of [-1,1]){
     const a=x+s*(w/2-.16);
     for(let j=0;j<18;j++){
       const z=start+j*span/18,n=z+span/18;
       const arch=(z)=>walk(z)+rise*Math.sin((z-start)*Math.PI/span);
       beam(ink,[a,walk(z)-.2,z],[a,walk(n)-.2,n],.3);
       beam(chalk,[a,walk(z)+1.26,z],[a,walk(n)+1.26,n],.16);
       beam(bronze,[a,walk(z),z],[a,walk(z)+1.26,z],.17);
       if(rise){
         beam(gold,[a,arch(z),z],[a,arch(n),n],.49);
         beam(chalk,[a,walk(z),z],[a,arch(z),z],.11);
       }
       if(j%4===1)disc(ink,a,walk(z)/2,z,.27,walk(z),.27);
     }
   }
 }
 crossing(38,-14,35,5.2,8);
 crossing(-25,-26,-2,6,0);
 disc(ink,-25,1.4,-2,5,2.34,5);disc(gold,-25,2.64,-2,6.3,.25,6.3);
 for(let i=0;i<8;i++){
   const t=tau*i/8,x=-25+Math.cos(t)*4.5,z=-2+Math.sin(t)*4.5;
   disc(bronze,x,5.36,z,.18,5.42,.18);
 }
 disc(chalk,-25,8.2,-2,6.65,.55,6.65);
 for(let i=0;i<6;i++)disc(0x31807a,-25,8.66+i*.39,-2,6.56-i,.41,6.56-i);
 // Glass laboratory wings, north-light roof monitors and deep solar screens.
 slab(sand,0,.75,-47,166,1,43);
 for(let i=0;i<4;i++)slab(chalk,0,.81+i*.36,-35+i,138,.41,17);
 function lab(x,z,w,d,f){
   const y=1.28,h=f*5.1;
   slab(ink,x,y+h/2,z,w,h,d,0,'glass');
   for(let l=0;l<f;l++){
     const b=y+5.1*l;
     slab(0x37797f,x,b+2.5,z,w+.3,4.72,d+.3,0,'glass');
     slab(chalk,x,b+.12,z,w+3.5,.46,d+3.5);
     for(const s of [-1,1]){
       for(let j=-w/2+2;j<=w/2-2;j+=2.2)box(j%2?gold:chalk,x+j,b+2.45,z+s*(d/2+.6),.3,5.08,1.12);
       for(let j=-d/2+2;j<=d/2-2;j+=2)box(chalk,x+s*(w/2+.65),b+2.5,z+j,1.3,5,.34);
     }
   }
   slab(chalk,x,y+h,z,w+4,.68,d+4);
   for(let j=0;j<4;j++){
     const zz=z-d/2+d*(j+.5)/4;
     const tilt=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),.32);
     box(0x427776,x,y+h+1.46,zz,w-.6,.36,d/4+.28,tilt,'metal');
     box(0x8dbabd,x,y+h+1.21,zz-d/8+.2,w-.75,2,.25,0,'glass');
     for(let k=-w/2+1;k<w/2;k+=4)box(chalk,x+k,y+h+1.7,zz,.18,.16,d/4+.25,tilt);
   }
 }
 lab(-44,-49,54,24,3);lab(40,-49,59,24,2);
 for(let i=-13;i<14;i++)box(gold,i,6.65,-46,.5,.48,13);
 for(const s of [-1,1])for(let z of [-51,-41])disc(ink,s*9,3.95,z,.24,5.32,.24);
 for(let s of [-1,1]){
   for(let j=0;j<13;j++)tree(s*(87+rand()*4),.28,j*9-59,6+rand()*7);
   for(let j=0;j<7;j++)palm(s*(6+11*j),1.27,-31,8.5+rand()*5);
   for(let j=0;j<5;j++)tree(s*(52+rand()*25),.29,55+rand()*8,7.5+rand()*5);
 }
 for(let j=0;j<17;j++){
   const t=rand()*Math.PI,[x,y,z]=at(t,1.3,.3);
   if(z<65&&Math.abs(x)<75&&Math.abs(x-38)>6)tree(x,y,z,5+rand()*5);
 }
 // Broad pedestrian links, shaded seating and a linear infiltration garden.
 box(sand,38,1.35,-21,5.7,2.36,14);
 for(let i=0;i<13;i++)box(chalk,38,1.42-.086*i,35+i*.51,6,2.22-.17*i,.53);
 box(sand,38,.4,56.5,6,.28,30);
 box(0xdcc39d,61,.41,48,40,.3,3.5);
 for(const s of [-1,1]){
   box(0xdcc39d,s*80,.39,12,4,.26,75);
   box(sand,s*76,1.39,14+s*3.5,5,2.3,4);
   for(let i=0;i<9;i++)box(sand,s*(78+i*.47),1.42-.112*i,14+s*3.5,.5,2.2-.218*i,4);
 }
 for(let j=0;j<3;j++){
   const z=56+j*5.4,x=23-j*6,w=17+j*12;
   slab(chalk,x,.49,z,w,.43,4.42);
   slab(0x538665,x,.72,z,w-.5,.16,3.84);
   for(let i=0;i<w*1.5;i++){
     const xx=x+(rand()-.5)*(w-1),zz=z+(rand()-.5)*3;
     place('shrub',pick([0xacb13f,0x6b9048,0xb59a54]),xx,1,zz,.69,.36+rand(),.76);
   }
 }
 for(let k=0;k<6;k++){
   const x=46+k*5.4;
   for(let z of [40,45])disc(bronze,x,2.23,z,.15,4,.15);
   box(chalk,x,4.16,42.5,.36,.42,6.3);
   box(gold,x,1,42.5,1.5,1.4,4.1);
 }
 for(let j=0;j<46;j++)box(0xb4693a,45+j*.64,4.54,42.5,.38,.41,7.3);
 for(let z of [40,45])box(chalk,59.5,4.2,z,29,.38,.4);
 done();
}
