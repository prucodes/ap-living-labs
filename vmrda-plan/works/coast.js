// Study models for discussion. These are original, unlocated design ideas.
// The common plinth is a presentation surface, never a mapped footprint.
import {kit} from './kit.js?v=0a572612db';
export const shots={
  rush:{azimuth:30,elevation:28,targetY:14},
  bheem:{azimuth:-26,elevation:26,targetY:10},
  beach:{azimuth:29,elevation:30,targetY:7}
};

export function build(T,group,id){
 const {box,beam,place,tree,palm,rand,pick,done}=kit(T,group,124);
 const hill=id==='rush',town=id==='bheem';
 const {cos,sin,PI,abs,sqrt,min,max,exp}=Math, clamp=n=>min(1,max(0,n));
 const chalk=0xfff3d4,shell=0xf9f5e8,sand=0xecc892,iron=0x153e43,brass=0xbc8140,
       ocean=0x157b80,timber=0xae6741,red=0xb54f33,glass=0x236271;
 const stone=[0x796459,0x806e5c,0xa78b71,0x9d7d5d],plants=[0x336957,0x50824a,0x799747,0x699554,0x3c7452];
 const q=(a,b=0,c=0)=>new T.Quaternion().setFromEuler(new T.Euler(a,b,c,'YXZ'));
 const disc=(c,x,y,z,r,h)=>place('tube',c,x,y,z,r,h,r);
 const shrub=(x,y,z,r)=>place('shrub',pick(plants),x,y+r*.5,z,r,r*.8,r,rand()*6,'leaf');
 // One vertex-colour mesh for shoreline, rock strata, cut faces and fabric.
 const xyz=[],rgb=[],idx=[];
 const shade=c=>new T.Color(c);
 function patch(cols,rows,sample){
   const start=xyz.length/3;
   for(let j=0;j<=rows;j++)for(let i=0;i<=cols;i++){
     const [x,y,z,c]=sample(i/cols,j/rows);
     xyz.push(x,y,z);rgb.push(c.r,c.g,c.b);
     if(j&&i){const d=start+j*(cols+1)+i,a=d-cols-2;idx.push(a,d-1,d,a,d,a+1)}
   }
 }
 const cap=x=>65+sqrt(max(0,100-max(0,abs(x)-90)**2));
 const shore=x=>hill?22+18*exp(-((x+10)**2)/2200)+7*sin(x*.051):37+4*cos(x*.039)+2*sin(.11*x);
 const plateau=(x,z)=>clamp((58-abs(x))/18)*clamp((z+53)/14)*clamp((shore(x)-z)/12);
 function relief(x,z){
   const d=shore(x)-z,edge=clamp(d/14),p=plateau(x,z);
   const y=edge*(3+9*(.58+.42*cos(.047*x))*clamp(d/24)+8*exp(-((x-55)**2+(z+38)**2)/1400));
   return .18+y*(1-p)+17*p+max(0,.6*sin(.31*x)+.5*cos(.48*z))*(1-p)*edge;
 }
 const edge=hill?null:town?17:24;
 const width=100;
 patch(width,17,(u,v)=>{
   const x=u*200-100,z=shore(x)+(cap(x)-shore(x))*v;
   const c=shade(0x8dd4be).lerp(shade(0x007a8c),clamp(v*1.8)).lerp(shade(0x0a546e),v*v);
   return [x,.2,z,c.multiplyScalar(.98+.05*rand())]
 });
 // Thin arcs of breaking surf and broken highlights follow the beach.
 for(let k=0;k<3;k++)patch(145,1,(u,v)=>{
   const x=u*200-100,t=k===0?.42:k===1?4:10;
   const w=(1-.25*k)*(.51+.3*cos(.42*x)+.6*rand());
   return [x,.26+k*.01,shore(x)+t+(k?.72*sin(x*.2+k):0)+w*v,shade(k===2?0x87cec6:0xe1fff2)]
 });
 for(let n=0;n<122;n++){
   const x=188*rand()-94,z=shore(x)+1+rand()*(cap(x)-shore(x)-4);
   box(pick([0x75c2c2,0x62bac3,0xcee9e1]),x,.24,z,rand()*4+.65,.015,.06+rand()*.11,(rand()-.5)*.2);
 }
 patch(width,1,(u,v)=>{const x=u*200-100;return [x,.21*v,cap(x),shade(0x115668)]});
 for(const x of [-100,100])patch(1,1,(u,v)=>[x,.2*v,shore(x)*(1-u)+65*u,shade(0x115668)]);
 patch(width,hill?44:3,(u,v)=>{
   const x=200*u-100,z=shore(x)*(1-v)+(hill?-cap(x):edge)*v;
   const y=hill?relief(x,z):.18+v*1.8;
   const c=hill?shade(0xb99f80).lerp(shade(0x88ac59),clamp((y-2)/4)).lerp(shade(0x518149),clamp((y-7)/12)):shade(0xd5a46f).lerp(shade(0xffdf9f),clamp(v*2));
   return [x,y,z,c.multiplyScalar(hill?.93+.12*rand():.98+.03*rand())]
 });
 if(hill){
   patch(width,1,(u,v)=>{const x=u*200-100,z=-cap(x);return [x,relief(x,z)*v,z,shade(0x846749)]});
   for(const x of [-100,100])patch(44,1,(u,v)=>{
     const z=shore(x)*(1-u)-cap(x)*u;return [x,relief(x,z)*v,z,shade(0x977656)]
   });
 }else{
   patch(width,1,(u,v)=>{const x=u*200-100;return [x,2,edge*(1-v)-cap(x)*v,shade(town?0xd3b99b:0xadba80)]});
   patch(width,1,(u,v)=>{const x=u*200-100;return [x,2*v,-cap(x),shade(0xaa8765)]});
   for(const x of [-100,100])patch(10,1,(u,v)=>{
     const z=edge+(shore(x)-edge)*u;return [x,(1.98-u*1.8)*v,z,shade(sand)]
   });
   for(const x of [-99.95,99.95])box(0x93765c,x,1,(edge-65)/2,.1,2,edge+65);
 }
 function person(x,y,z){
   const t=rand()*.38+.78;
   box(iron,x,y+.38*t,z,.31,.76*t,.25);
   place('tube',pick([0x9d4428,0xf4c145,0xffffff,0x155967,0xe45735,0x24495a]),x,y+1.04*t,z,.27,.72*t,.22);
   place('shrub',0x86523c,x,y+1.56*t,z,.22,.24,.21);
 }
 function lamp(x,y,z){
   disc(iron,x,y+2.2,z,.1,4.4);
   place('tube',0xffdda1,x,y+4.47,z,.3,.56,.3,0,'lamp');disc(iron,x,y+4.81,z,.37,.11);
 }
 function bench(x,y,z){
   for(const a of [-1,1])box(iron,x+a,y+.25,z,.13,.5,.6);
   for(let j=0;j<4;j++)box(timber,x,y+.55,z+.19*j-.28,2.8,.14,.15);
   box(timber,x,y+.89,z-.32,2.8,.4,.12)
 }
 // Low retaining walls, promenade paving, road and crossings.
 function street(z){
   box(0x42505a,0,2.02,z,200,.04,12);
   for(const t of [-1,1])box(shell,0,2.06,z+t*5.5,200,.02,.16);
   for(let i=-95;i<=96;i+=6)box(chalk,i,2.06,z,3,.02,.16);
   for(let i=-5;i<=5;i++)box(shell,-24,2.08,z+i,4,.035,.45);
   for(let j=0;j<10;j++){
     const x=-90+j*19+2*rand();if(abs(x+24)<7)continue;
     const a=z+2.6*(j%2?1:-1),c=pick([shell,red,0xd6bd8e,0x154357,0xf1ecdb]);
     box(iron,x,2.45,a,4.1,.6,1.96);
     box(c,x,2.76,a,4.5,.64,1.82);
     box(iron,x,3.2,a,2.86,.63,1.65);
     box(c,x,3.54,a,2.5,.12,1.68);
   }
 }
 function walk(){
   box(0xe8d5ad,0,2.05,edge-4,200,.1,8);
   for(let i=-99;i<=99;i+=3)box(0xc9ad8f,i,2.11,edge-4,.045,.018,7.9);
   box(chalk,0,2.16,edge-.36,200,.31,.66);
   for(let i=-94;i<=95;i+=12){
     lamp(i,2,edge-1.5);bench(i+3,2,edge-6.3);person(i+rand()*6,2.1,edge-3-rand()*2);
     if(i%3)person(i+rand()*4,2.1,edge-3-rand()*2)
   }
 }
 if(hill){
   // Contour walk climbs behind two overlapping crescents on the ridge.
   for(let n=0;n<560;n++){
     const x=rand()*188-94,z=rand()*93-66,y=relief(x,z);
     if((abs(x)<45&&z>-42&&z<19)||y<4||(x<0&&z>0))continue;
     if(n%3===0)tree(x,y-.52,z,4+rand()*6);else shrub(x,y-.16,z,1+rand()*2.8);
   }
   for(let n=0;n<188;n++){
     const x=rand()*193-96,z=shore(x)-6+rand()*11,r=.8+rand()*2.1;
     const color=pick(stone),h=r*(.52+rand()*.5);
     place('tree',color,x,max(relief(x,z)-.18,h*.62),z,r,h*.58,r*.81,rand()*5);
   }
   for(let i=0;i<84;i++){
     const t=i/83,x=-38-54*t,z=8+9*t+5*sin(t*PI*3),y=relief(x,z);
     box(0xac8050,x,y-.02,z,1.48,.59,3.8);
     box(0xe3c79c,x,y+.29,z,.58,.1,3.8);
     if(i%5===0)disc(iron,x,y+.85,z+1.7,.09,1.27);
   }
   for(let i=0;i<=26;i++){
     const x=-38+i*.56,z=8-i*.29;
     box(0xe3c79c,x,17.36,z,.79,.48,3.8);
     if(i%8===0)person(x,17.61,z)
   }
   // Sweeping arc, recessed glazing and sunshade fins.
   const cx=0,cz=-43;
   const arc=(r,a)=>[cx+r*sin(a),cz+r*cos(a)];
   function ribbon(y,r1,r2,start,end,col,depth){
     const n=abs(end-start)*r2;
     for(let i=0;i<Math.ceil(n);i++){
       const step=(end-start)/Math.ceil(n),a=start+step*(i+.5),[x,z]=arc((r1+r2)/2,a);
       box(col,x,y,z,r2*step+.08,depth,r2-r1,a);
     }
   }
   ribbon(17.42,18,54,-.88,.88,0xe0bf90,.6);
   for(let level=0;level<2;level++){
     const r=level?37:43,y=17.77+level*6.1;
     for(let i=0;i<24;i++){
       const a=-.9+(i+.5)*.075,[x,z]=arc(r-9,a);
       box(i%4===0?0x33525a:glass,x,y+3,z,r*.078,6,18,a,'glass');
       const [fx,fz]=arc(r+.47,a);box(i%3?brass:chalk,fx,y+3,fz,.34,6.1,1.4,a);
       const [tx,tz]=arc(r-18,a);box(chalk,tx,y+3,tz,.35,6,1,a);
     }
     ribbon(y+5.86,r-20,r+3,-.95,.95,timber,.43);
     ribbon(y+6.19,r-20,r+3,-.95,.95,shell,.57);
     ribbon(y+6.5,r-17,r+.8,-.89,.89,level?0xbad29c:0xd8bca2,.09);
   }
   for(let i=-6;i<=6;i++){
     const a=i*.117,[x,z]=arc(27,a);box(0x235365,x,30.64,z,2.72,.32,6.8,a,'glass');
     const [u,v]=arc(51,a);person(u,17.72,v);
   }
   // A small cantilevered belvedere faces the sea.
   for(let i=0;i<2;i++)disc(i?chalk:iron,0,17.46+i*.3,15,13-i*.4,.4);
   for(let i=0;i<32;i++){
     const a=(i-16)*PI/24,x=12.58*sin(a),z=15+12.58*cos(a);
     box(iron,x,18.45,z,.09,1.13,.09);
     box(brass,x,19,z,1.69,.11,.11,a);
     if(i%5===0)person(.86*x,17.95,15+.84*(z-15))
   }
   for(const x of [-34,34]){
     palm(x,17,1,9);palm(x*.83,17,6,7);tree(x*1.05,17,-23,9)
   }
 }else if(town){
   walk();street(0);
   function house(x,z,w,h,c){
     box(c,x,2+h/2,z,w,h,13);
     for(let t of [-1,1]){
       box(red,x,2+h+1.51,z+t*3.64,w+1, .42,7.98,q(t*.41));
       for(let j=0;j<w;j+=.67)box(0xd57348,x-w/2+j,2+h+1.75,z+t*3.64,.106,.18,7.99,q(t*.41));
     }
     box(0xe48452,x,2+h+3.2,z,w+1,.25,.6);
     box(chalk,x,2+h,z,w+.75,.54,14);
     box(chalk,x,6.46,z+7,w+.35,.45,2.6);
     box(0x985634,x,6.85,z+7.5,w+.55,.33,2.6,q(.23));
     const bays=Math.floor(w/4);
     for(let i=0;i<bays;i++){
       const u=x-w*.5+(i+.5)*w/bays;
       box(iron,u,4,z+6.55,2.6,4,.17);
       disc(chalk,u-1.7,4.15,z+7.8,.26,4.3);
       for(let k=0;k<5;k++)box(ocean,u,7.92+k*.49,z+6.54,1.7,.46,.17);
       for(let t of [-1,1])box(chalk,u+t*.99,8.85,z+6.6,.21,2.67,.32);
       box(chalk,u,10.16,z+6.63,2.52,.22,.49);
       box(shell,u,7.53,z+6.63,2.4,.26,.57);
     }
   }
   let paints=[0xf3c278,0xffe0ab,0xd69568,0xffdfa0,0xe9dab4,0xc1cdab];
   for(let row=0;row<2;row++)for(let i=-4;i<=4;i++){
     if(!i&&!row)continue;
     house(i*21,-19-27*row,18.5,8.9+rand()*2,pick(paints));
   }
   for(let x=-88;x<92;x+=12){tree(x,2,-63,8+7*rand());tree(x,2,-33,6+rand()*3);if(abs(x)>10)palm(x,2,8,8+rand()*4)}
   // Freestanding clock, four faces, deep cornices, copper dome and spire.
   const z=-19;
   for(const [w,h,y,c] of [[16,2,3,chalk],[12,18,13,0xe8bb82],[13,.6,22,chalk],[11,9,26.6,0xffdc9a],[13,1,31.5,chalk],[11,.5,32.2,iron]]){
      box(c,0,y,z,w,h,w)
   }
   for(const x of [-5.7,5.7])for(const a of [-5.7,5.7])box(chalk,x,13,z+a,1,18,1);
   for(let j=0;j<4;j++){
     const a=j*PI/2,x=sin(a),v=cos(a);
     for(const t of [-1,1])box(iron,6.07*x+t*v*2.3,15,z+6.07*v-t*x*2.3,2.4,7,.22,a);
     box(iron,6.09*x,7,z+6.09*v,4.4,6.5,.31,a);
     for(let n=0;n<2;n++)place('tube',n?shell:iron,(5.6+.11*n)*x,26.8,z+(5.6+.11*n)*v,3.44-n*.46,.16,3.44-n*.46,q(PI/2,a));
     const face=(dx,dy)=>[5.9*x+dx*v,26.8+dy,z+5.9*v-dx*x];
     for(let k=0;k<12;k++){const b=k*PI/6;beam(iron,face(2.35*sin(b),2.35*cos(b)),face(2.8*sin(b),2.8*cos(b)),.18)}
     beam(iron,face(0,0),face(-1.41,1.12),.35);beam(iron,face(0,0),face(2.12,1.24),.28);
   }
   for(let i=0;i<16;i++)disc(i%3?0x29746a:0x458c80,0,32.52+i*.36,z,5.55*sqrt(1-(i/16)**2),.39);
   disc(brass,0,39,z,.28,4);
   for(let x=-86;x<94;x+=16){
     const zz=22+rand()*4,t=1.95-1.8*(zz-edge)/(shore(x)-edge);
     disc(timber,x,t+1.4,zz,.08,3);
     for(let k=0;k<4;k++)disc(k%2?shell:red,x,t+2.6+.23*k,zz,2.24-.52*k,.24);
     person(x+2,t,zz+.2)
   }
 }else{
   walk();street(-34);
   // Promenade concept. Two seating terraces step down towards the sand.
   box(0xdfccac,0,2.02,-5,200,.05,43);
   box(0xc17758,0,2.08,11,200,.07,6);
   box(shell,0,2.12,8,200,.055,.21);box(shell,0,2.12,14,200,.055,.21);
   for(let i=-95;i<=95;i+=5)box(chalk,i,2.12,11,2,.055,.16);
   for(let i=0;i<5;i++)for(const x of [-53,53])box(i%2?0xe5c090:chalk,x,1.95-.19*i,24+i*.82,54,.42,.93);
   for(const x of [-72,-49,-30,30,49,72]){
     place('round',0xc2af8c,x,2.4,-6,17,.8,15);place('round',0x699555,x,2.85,-6,16,.16,14);
     for(let j=0;j<6;j++)shrub(x+rand()*11-5,2.89,-6+rand()*9-4,1+rand());
     palm(x-4,2.9,-4,11);palm(x+3,2.9,-8,15);
   }
   for(let i=-90;i<=90;i+=10){
     tree(i,2,-54+rand()*6,8+rand()*4);tree(i+2,2,-64,5+rand()*6);
     palm(i,2,-26,11+rand()*3);person(i,2,5+rand()*2);
   }
   // Six double-curved shade sails and branching bronze masts.
   for(let i=-3;i<=2;i++){
     const x=i*28+14;
     const sail=(u,v)=>[x+u*26-13,9+5*(.5+.5*cos((u+v)*PI))+1.6*(u-.5)**2,-24+v*12];
     patch(16,12,(u,v)=>[...sail(u,v),shade((i%2)?shell:0xf1d9b2)]);
     for(let j=0;j<=12;j++){
       const a=sail(j/12,0),b=sail(j/12,1);
       if(j===0||j===12){
         for(const p of [a,b])beam(brass,[x+Math.sign(p[0]-x)*10,2,-18],p,.42);
       }
       for(let k=0;k<8;k++)beam(0xb87f43,sail(j/12,k/8),sail(j/12,(k+1)/8),.14)
     }
   }
   // Interlocking shade rings create an ocean-facing gateway.
   disc(brass,0,2.21,0,12,.4);disc(chalk,0,2.5,0,11,.4);
   for(let j=0;j<3;j++){
     const r=9-j*.5;
     box(brass,0,2.9,3*(j-1),3.2,.73,1.9);
     const rim=a=>[cos(a)*r,11+sin(a)*r,3*(j-1)+2.3*cos(a)];
     for(let n=0;n<40;n++)beam([ocean,brass,0xfff1c0][j],rim(n*PI/20),rim((n+1)*PI/20),1.13,1.16,'metal');
   }
   for(let n=0;n<12;n++)person(rand()*11-5,2.71,rand()*5+3);
 }
 const geo=new T.BufferGeometry();
 geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setIndex(idx);geo.computeVertexNormals();
 const surfaces=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.84}));
 surfaces.receiveShadow=true;group.add(surfaces);
 done();
}
