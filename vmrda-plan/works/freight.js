// An illustrative freight handling study. No facility footprint or capacity is implied.
import {kit} from './kit.js?v=0a572612db';
export const shot={azimuth:29,elevation:28,targetY:8};
export function build(T,group){
 const {box:b,place:p,beam,tree,palm,pick,rand,done}=kit(T,group,368);
 const bone=0xffefd2,concrete=0xc9c4b1,stone=0xdacaaf,glass=0x225462,dark=0x1a3540,
       steel=0x40636d,yellow=0xf5b53e,orange=0xcf7038,teal=0x117e76,grass=0x8ea867,
       road=0x53646b,iron=0x26373a,deck=0x99a39b;
 const sides=[-1,1],colors=[0x197473,0x31647b,0xbf5039,0xd69036,0xe2d9bd,0x318f8b];
 const line=(c,x,z,w,d,h=.13)=>b(c,x,h,z,w,.055,d);
 p('round',concrete,0,.043,0,199.6,.085,149.7);
 p('round',deck,-1,.1,7,187,.04,54);
 line(road,0,44,200,18);
 line(yellow,0,35.6,200,.28,.19);line(bone,0,52,200,.21,.19);
 for(let x=-96;x<100;x+=8)line(bone,x,44,3.8,.22,.19);
 // A separate public path and planted verge along the street, returning to the office.
 p('round',grass,0,.17,64,193,.24,19.8);
 b(teal,0,.3,62,200,.23,5);
 b(teal,89,.28,-2,5,.26,74);
 b(teal,89,.28,57,5,.26,8);
 for(let i=0;i<14;i++)line(bone,89,36.3+i*1.16,5,.63,.21);
 for(const z of [59.5,64.5])b(bone,0,.41,z,200,.13,.26);
 for(const x of [85.9,92])b(bone,x,.59,-2,1,.98,74);
 for(let x=-94;x<=95;x+=6){
   b(steel,x,.99,54,.17,1.73,.17);if(x!==86)b(bone,x+2.9,1.48,54,6,.17,.21);
   if(x%4===0)palm(x,.29,68.2,6.7+rand()*2);
   else tree(x,.29,68,4.2+rand()*2);
   if(x<86)p('shrub',0x547954,x,1.12,56,2.83,1.02,1.22);
 }
 for(let i=0;i<26;i++){
   const x=rand()*161-80;
   p('tube',pick([bone,dark,yellow]),x,1.19,62,.27,1.38,.27);
   p('shrub',0x895d43,x,2.07,62,.22,.25,.24);
 }
 // Loading hall with clerestories, layered fascia and a canopy over the apron.
 b(steel,-33,6.46,-52,115,12.8,36);
 for(let n=0;n<6;n++){
   const x=-81+19.2*n;
   const tilt=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),.17);
   b(bone,x,14.67,-52,19.4,.65,38,tilt);
   b(glass,x+9.29,14.45,-52,.4,3.5,36,0,'glass');
   b(teal,x,14.63,-33,19.53,.87,.55,tilt);
   for(let i=0;i<18;i++)b(bone,x-9+i,13.1+i*.085,-34,1,.67+i*.17,.4);
   for(let k=-2;k<=2;k++)b(0x346675,x,15.1,-52+k*6.7,15,.25,6.15,tilt,'glass');
 }
 for(let j=0;j<12;j++){
   const x=-86+9.59*j;
   b(concrete,x,6.5,-33.96,9.3,12.9,.6);
   b(glass,x,10,-33.51,8.6,2.8,.45,0,'glass');
   b(dark,x,3.19,-33.3,6.4,6.3,.8);
   b(deck,x,3.19,-32.82,5.6,5.5,.28);
   for(let i=1;i<6;i++)b(steel,x,i,-32.65,5.55,.08,.1);
   for(const s of sides)b(yellow,x+s*3.21,.9,-32.52,.33,1.68,.48);
   line(bone,x+4.9,-25,.15,14);
 }
 b(teal,-33,7.32,-30,116,.55,8);
 b(yellow,-33,7.41,-25.97,116,.34,.17);
 // Dispatch office and sheltered pedestrian entrance on the east side.
 p('round',stone,61,.3,-49,64,.42,44);
 p('round',glass,60,7.5,-51,48,14.8,24,0,'glass');
 for(let k=1;k<=4;k++)p('round',bone,60,3.71*k,-51,50,.64,26);
 for(let x=40;x<=80;x+=2.5)b(orange,x,8.66,-38.91,.36,12.65,1.8);
 b(steel,60,15.33,-51,42,.39,19);
 b(deck,53,16.55,-50,14,2.2,8);
 p('round',teal,69,4.1,-35,30,.51,10);
 for(const x of [56,65,74,82])b(bone,x,2,-32,.38,4,.38);
 for(const x of [34,43,50,87,94])palm(x,.57,-34,8+rand()*2);
 for(let x=35;x<93;x+=7)tree(x,.26,-68,6+rand()*3);
 // Corrugated steel boxes share geometry across the stacks, semitrailers and moving load.
 function cargo(add,x,y,z,c){
   add(c,x,y+1.32,z,12.1,2.6,2.46);
   for(let l=-5.7;l<6;l+=.83)add(c,x+l,y+1.32,z,.17,2.58,2.59);
   for(let s of sides){
     add(c,x,y+2.64,z+s*1.15,12.14,.11,.23);
     add(dark,x+s*6.06,y+1.32,z,.085,2.54,.06);
     for(let d of sides)add(concrete,x+s*6.09,y+1.3,z+d*.38,.07,2.34,.055);
   }
   add(bone,x+4.63,y+1.9,z+1.31,1,.53,.07);
 }
 for(let i=0;i<10;i++){
   const x=-73+i*15.9;
   for(let r=0;r<4;r++){
     const z=-5+r*9;
     line(yellow,x,z-3.6,14,.16,.18);
     for(let n of sides){
       const count=r===3?Math.floor(rand()*3):1+Math.floor(rand()*4);
       for(let k=0;k<count;k++)cargo(b,x,.15+k*2.71,z+n*1.46,pick(colors));
     }
   }
 }
 const axle=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),Math.PI/2);
 function truck(x,z,angle,c){
   const co=Math.cos(angle),si=Math.sin(angle);
   const part=(col,u,y,v,w,h,d)=>b(col,x+u*co+v*si,y,z-u*si+v*co,w,h,d,angle);
   part(iron,-.45,1.18,0,16,.67,2.44);
   part(c,-2,2.86,0,12,2.76,2.54);
   part(bone,6.09,2.56,0,3.53,2.71,2.61);
   part(dark,6.26,3.05,0,3.34,1.12,2.69);
   part(yellow,7.88,1.77,0,.19,.42,2.64);
   for(let u of [-7,-5.69,3.01,6.78])p('tube',iron,x+u*co,.76,z-u*si,.59,2.74,.59,angle===-Math.PI/2?new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),Math.PI/2):axle);
 }
 for(let i of [0,2,3,6,9,11])truck(-86+i*9.59,-24,-Math.PI/2,pick(colors));
 for(let x of [-74,-20,54])truck(x,40,0,pick(colors));
 for(let x of [-45,8,73])truck(x,48,Math.PI,pick(colors));
 // Twin rail-mounted transfer cranes. Cross-bracing and a maintenance walk at the crown.
 for(const z of [-12,30]){
   line(dark,-2,z,162,1.2,.21);line(concrete,-2,z,162,.25,.25);
 }
 for(const x of [-41.2,38.3]){
   for(let z of [-12,30]){
     b(dark,x,1,z,16,1.25,2.25);
     b(orange,x,2,z,16.4,1.24,2.45);
     for(let s of sides){
       beam(yellow,[x+7*s,2,z],[x+4.7*s,27,z],1.84,1.98);
       beam(orange,[x+6.3*s,5,z],[x-5.2*s,22.4,z],.59);
       for(let i=0;i<3;i++)p('tube',iron,x+s*(4.2+i*1.38),.88,z,.72,2.48,.72,axle);
       beam(yellow,[x+4.7*s,19,z],[x+4.7*s,26,z+(z<0?7:-7)],1.03);
     }
     b(orange,x,26,z,12,2.7,2.3);
     b(steel,x,28.09,z,13,.41,3.32);
     b(bone,x-2,29.65,z,6,2.87,2.8);
     b(glass,x-2,30,z,6.1,1.21,2.86,0,'glass');
     b(dark,x-2,31.19,z,6.5,.26,3.13);
     for(let l=0;l<23;l++)b(bone,x+5.24,3+l,z+1.3,1.17,.1,.14);
   }
   for(let s of sides){
     const xx=x+4.7*s;
     b(yellow,xx,26.38,9,2,2.51,54);
     b(orange,xx,25.11,9,2.42,.31,54);
     b(steel,xx,27.83,9,2.7,.38,54);
     for(let j=-17;j<36;j+=3)b(bone,xx+s*1.22,28.6,j,.11,1.32,.11);
     b(bone,xx+s*1.22,29.18,9,.11,.11,54);
   }
   for(let z of [-17.7,35.7])b(orange,x,26.35,z,11.4,2.64,.53);
 }
 done();
 const trolley=new T.Group(),ropes=new T.Group(),load=new T.Group();
 group.add(trolley,ropes,load);
 const top=kit(T,trolley),wires=kit(T,ropes),hook=kit(T,load);
 top.box(dark,0,28.65,0,11,1.07,5.8);
 top.box(teal,0,30,0,7.7,1.87,4.4);
 top.box(bone,0,31,0,8,.26,4.72);
 for(let s of sides)for(let n of sides)wires.box(iron,3.53*s,.5,1*n,.12,1,.12);
 cargo(hook.box,0,0,0,0xc45636);
 hook.box(yellow,0,3.12,0,12.45,.85,2.78);
 top.done();wires.done();hook.done();
 group.userData.animate=t=>{
   const phase=t*Math.PI/12,z=8.5+13.5*Math.sin(phase),h=11.55+4.4*Math.cos(phase)**2;
   trolley.position.set(38.3,0,z);
   load.position.set(38.3,h,z);
   ropes.position.set(38.3,h+3.46,z);ropes.scale.y=28.14-h-3.46;
 };
 group.userData.animate(0);
}
