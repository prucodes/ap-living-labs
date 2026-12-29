// A detached design study for discussing walkable campuses. No geographic dimensions.
import {kit} from './kit.js?v=4683126950';
export const shot={azimuth:26,elevation:28,targetY:16};
export function build(T,group){
 const {box,place,tree,palm,beam,rand,pick,done}=kit(T,group,315);
 const chalk=0xf5ecd8,sand=0xd8bf9c,gold=0xc3894b,bronze=0x975936,ink=0x143e46;
 const green=0x85a05f,deck=0xd9cbb0,leaf=0x568253,copper=0xc8865e;
 const slab=(...a)=>place('round',...a);
 function bed(x,y,z,w,d,trees=0){
   slab(chalk,x,y+.25,z,w,.5,d);
   slab(green,x,y+.53,z,w-.45,.18,d-.45);
   for(let i=0;i<trees;i++)tree(x+w*((i+.5)/trees-.5),y+.6,z,3+rand()*1.7);
   for(let j=0;j<w/1.6;j++)place('shrub',pick([leaf,green,0xa5b448]),x+(rand()-.5)*(w-1),y+.66,z+(rand()-.5)*(d-1),.8,.68,.75);
 }
 // Arcade plinth and twin accommodation wings, stepping back toward the west.
 slab(0x99ad75,0,.08,0,194,.16,146);
 slab(deck,0,.19,-5,171,.21,114);
 slab(chalk,0,.41,-21,148,.45,75);
 for(const s of [-1,1]){
   for(let i=-5;i<=4;i++){
     tree(s*(89+rand()*3),.15,i*10+rand()*3,7+rand()*5);
     if(i%2===0)palm(s*80,.23,i*10,10);
   }
   for(let j=1;j<=9;j++)tree(s*j*9,.16,-65+rand()*2,8+rand()*5);
 }
 function office(x,z,w,d,y,floors){
   // Continuous glazing, a recessed belt at each floor and tall bronze brise-soleils.
   const h=4.15;
   const height=floors*h;
   slab(ink,x,y+height/2,z,w,height,d,0,'glass');
   for(let j=0;j<floors;j++){
     const b=y+j*h;
     slab(pick([0x28727d,0x24616b,0x366b74,0x286977]),x,b+2,z,w+.18,3.83,d+.18,0,'glass');
     slab(0xbed5cb,x,b+3.68,z,w+.24,.24,d+.24,0,'metal');
     slab(chalk,x,b+.22,z,w+2.9,.53,d+2.9);
     slab(gold,x,b+.59,z,w+1.34,.18,d+1.34,0,'metal');
   }
   for(const s of [-1,1]){
     const face=z+s*(d/2+.58);
     for(let a=-w*.39;a<=w*.4;a+=2.21){
       box(gold,x+a,y+height/2,face,.22,height,.97,-.32,'metal');
       if(Math.abs(a)>w*.24)box(gold,x+a+.78,y+height/2,face,.16,height,.94,-.32,'metal');
     }
     for(let i=0;i<3;i++)box(chalk,x+(i-1)*w*.345,y+height/2,face,.7,height,1.48);
     for(let a=-d*.38;a<=d*.4;a+=2.2)box(gold,x+s*(w/2+.61),y+height/2,z+a,1,height,.26,.34,'metal');
     box(sand,x+s*(w/2+.86),y+height/2,z-d*.17,1.87,height,4.2);
   }
   slab(chalk,x,y+height,z,w+3.3,1,d+3.3);
   slab(deck,x,y+height+.5,z,w+2,.15,d+2);
   return y+height+.6;
 }
 function roof(x,y,z,w,d){
   bed(x,y,z+d*.32,w*.79,3.15,5);
   slab(chalk,x,y+1,z-4,w*.47,2,9);
   for(let i=-3;i<=3;i++)for(let j=-1;j<=1;j++)
     box(0x245268,x+i*3.6,y+2.1,z-4+j*2.72,3.45,.18,2.6,0,'glass');
   for(const side of [-1,1])bed(x+side*w*.4,y,z-4,4,10,1);
 }
 for(const s of [-1,1]){
   let x=s*42,z=-17;
   slab(ink,x,3.85,z,48,6.6,42,0,'glass');
   for(let k=-4;k<=4;k++){
     for(const dir of [-1,1])beam(sand,[x+k*6,.57,z+dir*24],[x+k*6+(k%2?2:-2),7.15,z+dir*24],1,1);
   }
   let h=office(x,z,56,49,7.1,3);
   bed(x,h,z+22,44,4.3,7);
   h=office(x,z-4,50,38,h,4);
   bed(x,h,z+12.6,39,3.7,5);
   if(s<0){
      h=office(x-1,z-8,43,28,h,4);
      roof(x-1,h,z-8,43,28);
   }else{
      h=office(x,z-8,43,28,h,1);
      roof(x,h,z-8,43,28);
   }
   for(let j=-1;j<=1;j++)bed(x+19*j,.3,19,15,5,2);
 }
 // Stitched sky garden. Two trusses visibly span the central walk.
 box(0x397988,0,23,-12,38,5,10,0,'glass');
 for(const s of [-1,1]){
   box(gold,0,23,-12+s*5,36,.25,.41);
   for(let k=-4;k<4;k++)beam(chalk,[k*4.5,23+(k%2?2.55:-2.55),-12+s*5.1],[(k+1)*4.5,23+(k%2?-2.55:2.55),-12+s*5.1],.49);
   box(chalk,0,23+s*2.7,-12,37,.55,12);
 }
 bed(0,26,-12,31,5.7,5);
 // Civic table beneath the bridge and two reflecting pools.
 for(let i=0;i<3;i++)place('tube',i===2?0x439695:chalk,0,.65+.15*i,-20,10-i,.24,10-i);
 for(let i=0;i<7;i++)place('tube',0x93d3ca,4*Math.sin(i*.9),1.48,-20+4*Math.cos(i*.9),.1,1.2,.1);
 slab(0xe6e0cd,0,.31,34,17,.18,37);
 for(const s of [-1,1]){
   slab(chalk,s*19,.45,33,15,.34,31);
   slab(0x35939c,s*19,.62,33,13,.1,29,0,'glass');
   for(let j=0;j<5;j++){
     palm(s*10,.37,10+j*9,9+rand()*3);
     palm(s*30,.3,10+j*9,10+rand()*2);
   }
   for(let j=0;j<4;j++){
     bed(s*(41+11*j),.29,41,9.5,13,2);
     box(bronze,s*(41+11*j),.75,32,6,.72,1.4);
   }
   for(let i=0;i<8;i++)box(sand,s*55,.39,14-i*.44,28,.13,.37);
   // Pergola with a slender sawtooth wooden canopy.
   for(let j=0;j<6;j++)for(let k of [24,31])box(bronze,s*(36+j*8),2.23,k,.29,4,.29);
   for(let j=0;j<55;j++)box(copper,s*(35+j*.78),4.33,27.5,.46,.53,9);
   for(let k of [24,31])box(chalk,s*56,4.16,k,43,.41,.35);
 }
 // Tree-lined boulevard and flush striped pedestrian crossing.
 box(0x6b7779,0,.21,59,198,.19,13);
 for(let i=-15;i<=15;i++)box(0xf8ebc9,i*6.3,.32,59,3,.04,.2);
 for(let i=-5;i<=5;i++)box(chalk,0,.33,59+i*1.07,7,.066,.6);
 for(const s of [-1,1]){
   for(let i=0;i<6;i++)tree(s*(12+i*14),.1,69,6.4+rand()*2.2);
   for(let i=0;i<4;i++){
     const x=s*(15+i*20+rand()*8),z=59+s*3.3;
     const c=pick([0xdf895d,0xe0e4dd,0x203947,0xe4c475]);
     slab(c,x,1,z,4.6,1,2);
     slab(ink,x,1.56,z,3,.75,1.85,0,'glass');
     slab(c,x,1.98,z,2.5,.13,1.88);
     for(let a of [-1,1])for(let b of [-1,1])box(0x263b44,x+a*1.47,.75,z+b*.95,.75,.77,.24);
   }
 }
 done();
}
