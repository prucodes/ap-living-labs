import {kit} from './kit.js?v=62268675f6';
// Representative road/rail separation only. The real alignment, spans and vehicle counts are unknown.
export const shot={distance:250,azimuth:42,elevation:26,targetY:7};
export function build(T,group){
 const {box,place,beam,palm,tree,pick,rand,done}=kit(T,group,97);
 const pi=Math.PI, cream=0xeae9df, zinc=0xb5c4bf, cement=0xd8d0be, core=0xb4ab96, glass=0x1b3d46;
 const black=0x222f35, rail=0x667175, white=0xfff8ea, yellow=0xf5b72b;
 const cargo=[0xaf3625,0xdf602e,0x1a766e,0x345479,0xe3d3b8,0x166178,0x923c33];
 const sides=[-1,1],height=13.2,half=119;
 const across=new T.Quaternion().setFromAxisAngle(new T.Vector3(1,0,0),pi/2);
 const along=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,0,1),pi/2);
 // Modular concrete box girders, expansion joints, flared pier caps and bearings.
 for(let x=-119;x<=119;x+=34){
   place('round',core,x,.43,0,4.4,1.3,5.3);
   place('round',cement,x,5.25,0,2.55,9.8,3.7);
   for(let s of sides){
     for(let a of [-.8,.8])box(core,x+a,4.65,s*1.88,.13,7.3,.07);
     beam(cement,[x,6.65,s*.55],[x,9.95,s*5.8],2.4,1.6);
     box(rail,x,10.36,s*4.4,1,.37,1.25);
     box(black,x,10.62,s*4.4,1,.14,1.13);
   }
   box(cement,x,9.73,0,3.2,1.1,13.8);
   box(white,x,10.2,0,3.34,.21,13.9);
   box(0x405960,x,height+.1,0,.082,.035,17.1);
 }
 for(let s of sides){
   for(let x=-102;x<=102;x+=34){
    box(core,x,11.26,s*4.15,33.91,1.13,5.9);
    box(cement,x,11.99,s*4.15,33.91,.46,6.46);
    for(let i=-14;i<16;i+=4)box(core,x+i,12.17,s*7.68,.28,.56,1.49);
    box(cream,x,12.55,s*4.45,33.95,.93,8.83);
    box(0x147c80,x,12.57,s*8.9,33.9,.47,.13);
   }
   box(0x424b50,0,13.07,s*4.46,238,.23,8.84);
   // Two directional lanes, tire paths, edge strips, reflectors and drainage slots.
   for(let z of [1.64,3.32,5.39,7.09])box(0x3d464b,0,13.19,s*z,238,.018,.5);
   for(let z of [.72,8.01])box(white,0,13.21,s*z,238,.035,.15);
   for(let x=-113;x<115;x+=8){
     box(white,x,13.21,s*4.35,3,.03,.15);
     box(yellow,x,13.24,s*.58,.17,.09,.12);
     box(black,x,13.38,s*8.32,.64,.09,.11);
   }
   box(cement,0,13.57,s*8.65,238,.85,.52);
   box(white,0,14.04,s*8.65,238,.12,.6);
   box(zinc,0,14.44,s*8.72,238,.11,.12);
   for(let x=-118;x<119;x+=2){
     box(zinc,x,14.27,s*8.72,.078,.37,.078);
     box(black,x,13.66,s*8.928,.96,.48,.054);
     box(yellow,x+1,13.66,s*8.928,.96,.48,.054);
   }
 }
 box(0x848475,0,13.48,0,238,.59,.68);
 box(white,0,13.79,0,238,.06,.69);
 for(let x=-119;x<=119;x+=34){
   place('tube',zinc,x,17.64,0,.092,8.55,.092,0,'metal');
   for(let s of sides){
    beam(zinc,[x,20.94,0],[x,22,s*2.45],.12);
    box(rail,x,22.02,s*2.64,.4,.16,1.05);
    box(0xffde90,x,21.91,s*2.68,.32,.07,.88,0,'lamp');
   }
 }
 // Lorry cabs, corrugated containers and axles.
 const vehicles=[];
 function lorry(x,s){
   const Y=13.22,z=-s*6.2,c=pick(cargo),paint=pick([white,0xffbc42,0xe66c26,0xf4b035]);
   vehicles.push({x,s,z,truck:true});
   box(black,x,Y+.9,z,12.45,.53,2.28);
   box(c,x-s*1.4,Y+2.59,z,9.1,2.82,2.44);
   place('round',paint,x+s*4.83,Y+1.81,z,2.9,2.44,2.54);
   place('round',glass,x+s*4.94,Y+2.62,z,2.73,1.06,2.6,0,'glass');
   place('round',paint,x+s*4.81,Y+3.26,z,2.98,.36,2.64);
   box(black,x+s*6.29,Y+1.39,z,.16,.8,1.68);
   box(zinc,x+s*6.34,Y+.78,z,.15,.2,2.51);
   box(0x72563e,x+s*4.19,Y+3.49,z,.91,.14,1.24);
   for(let t of sides){
    box(white,x+s*6.35,Y+1.05,z+t*1.05,.1,.19,.36,0,'lamp');
    box(0xe92711,x-s*6.23,Y+.86,z+t*.9,.13,.16,.38);
    box(rail,x+s*5.51,Y+2.53,z+t*1.46,.23,.51,.17);
    for(let a of [-5.12,-3.91,1.46,4.97]){
      place('tube',black,x+s*a,Y+.54,z+t*1.07,.54,.49,.54,across);
      place('tube',zinc,x+s*a,Y+.54,z+t*1.32,.27,.08,.27,across,'metal');
    }
    for(let i=0;i<23;i++)box(c,x+s*(i*.394-5.74),Y+2.59,z+t*1.234,.14,2.59,.084);
    for(let j of [1.25,3.96])box(zinc,x-s*1.4,Y+j,z+t*1.237,9.07,.072,.062);
    for(let j of [-1,1])box(zinc,x-s*5.96,Y+2.58,z+t*.62+j*.28,.066,2.59,.058);
   }
 }
 for(let x of [-108,-65,-31,16,80])lorry(x,1);
 for(let x of [-86,-18,42,105])lorry(x,-1);
 for(let s of sides)for(let x of [-84,-9,58]){
   const z=-s*2.45;
   vehicles.push({x:x*s,s,z,truck:false});
   place('round',pick([white,0xe7e9e1,0x28545d]),x*s,13.89,z,4.57,.84,1.82);
   place('round',glass,x*s,14.54,z,3.04,.59,1.68,0,'glass');
   place('round',cream,x*s,14.87,z,2.15,.11,1.62);
   for(let t of sides)for(let a of sides)place('tube',black,x*s+t*1.48,13.53,z+a*.86,.33,.19,.33,across);
 }
 // A short section of track at the foot of the overpass, with an electrified freight consist.
 for(let k=-1;k<=1;k++){
   const x=k*5.1;
   box(0x877b6e,x,.16,0,4.75,.47,122);
   for(let i=-60;i<=60;i+=.79)box(0x5c574d,x,.41,i,2.73,.16,.22);
   for(let s of sides)box(0x989e9b,x+s*.84,.57,0,.14,.18,122,0,'metal');
   for(let z=-48;z<=48;z+=12){
     if(k===0||(k===1&&z>24))continue;
     const c=pick(cargo);
     box(black,x,1.44,z,2.86,.51,11.73);
     box(c,x,3.04,z,2.72,2.66,11.58);
     for(let s of sides){
       for(let j=0;j<26;j++)box(c,x+s*1.37,3.03,z+j*.44-5.5,.088,2.43,.14);
       for(let j of [-4.9,-3.42,3.42,4.9])place('tube',rail,x+s*.87,1.04,z+j,.4,.27,.4,along);
     }
   }
 }
 // A locomotive gives scale at the track crossing.
 const loco=0xf08b27,z=36;
 place('round',loco,5.1,2.57,z,3.02,2.82,11.38);
 box(cream,5.1,2.62,z,3.06,.49,11.42);
 box(black,5.1,1.22,z,3.02,.46,11.6);
 box(0x4d5a60,5.1,4,z,2.9,.32,8.1);
 for(let j=0;j<7;j++)box(zinc,5.1,4.3,z-2.45+j*.7,1.59,.38,.28);
 for(let j of sides)beam(rail,[5.1,4.12,z+j*3.79],[5.1,5.46,z+j*.85],.11);
 for(let j of sides)beam(rail,[5.1,5.46,z+j*.85],[5.1,6.61,z],.11);
 box(zinc,5.1,6.59,z,1.6,.13,.11);
 for(let s of sides){
   place('round',glass,5.1,3.52,z+s*4.7,3.06,.85,2.14,0,'glass');
   box(rail,5.1,4.04,z+s*4.7,3.14,.2,2.21);
   for(let t of sides){
    box(white,5.1+t*.76,2.58,z+5.74*s,.32,.26,.11,0,'lamp');
    box(black,5.1+t*.74,1.46,z+5.86*s,.49,.45,.19);
   }
   for(let k=0;k<12;k++)box(black,5.1+s*1.526,3.43,z-3.21+k*.57,.05,.74,.28);
   for(let k of [-4.8,-3.3,-1.8,1.8,3.3,4.8])place('tube',black,5.1+s*.88,1.13,z+k,.47,.34,.47,along);
 }
 for(const s of sides){
   for(let p of [-51,-17,17,51]){
     box(zinc,s*8.1,4,p,.27,8,.29);
     beam(rail,[s*8.1,6.35,p],[s*5.7,7.89,p],.13);
     if(s===1)box(zinc,0,8,p,16.5,.3,.29);
   }
 }
 for(let k=-1;k<=1;k++){
   box(rail,k*5.1,6.71,0,.046,.046,122);
   for(let p of [-51,-17,17,51])box(rail,k*5.1,7.31,p,.087,1.24,.11);
 }
 // Planted setbacks around the structure keep the engineering detail readable.
 for(let s of sides)for(let t of sides){
   for(let i=0;i<6;i++){
     const x=s*(23+i*17.8),z=t*11.5;
     place('round',cement,x,.21,z,15,.49,3.9);
     place('round',0x637b44,x,.5,z,14.55,.17,3.54);
     palm(x,.56,z,6.7+rand()*2);
     for(let p of [-5.4,-3.8,3.8,5.4])place('shrub',pick([0x647e40,0x818536,0x43643f]),x+p,1,z,1.65,.88,1.38,rand()*3,'leaf');
   }
   for(let i=0;i<8;i++)tree(s*(13+rand()*5),0,t*(17+i*5.35),4+rand()*4.8);
   for(let i=0;i<5;i++){
     const x=s*(18+i*17.8),z=t*(16.3+rand()*2.18);
     for(let j=0;j<3;j++)tree(x+s*j*3,0,z+rand()*3.1,4+rand()*3.9);
   }
   for(let i=0;i<62;i++){
     const x=s*(21+rand()*89),z=t*(13.75+rand()*1.6);
     place('shrub',pick([0x739637,0x3d642e,0x6d8c2c]),x,.73,z,1.4,.7+rand(),1.18,rand()*3,'leaf');
   }
 }
 done();
 // The model ends at the piers. Each lane gradually queues up inside the
 // deck, with no looping, reversing, or teleporting at the cut ends.
 let batches,previous=0;
 function indexTraffic(){
   for(const v of vehicles){
     const ahead=vehicles.filter(u=>u.z===v.z&&(u.x-v.x)*v.s>0).length;
     v.run=half-(v.truck?9+ahead*29:5+ahead*44)-v.x*v.s;
     v.speed=(v.truck?5.2:9.1)+v.s*.35;
   }
   // Keep the kit's material batches. Each vehicle has a disjoint envelope
   // inside its lane, above the asphalt and below the lighting arms.
   batches=[];
   for(const mesh of group.children){
     const m=mesh.instanceMatrix,parts=[];
     for(let i=12;i<m.array.length;i+=16){
       const x=m.array[i],y=m.array[i+1],z=m.array[i+2];
       if(y<13.5||y>17.4)continue;
       const v=vehicles.find(u=>Math.abs(z-u.z)<(u.truck?1.5:1)&&Math.abs(x-u.x)<(u.truck?6.5:2.3));
       if(v)parts.push({i,v,x});
     }
     if(!parts.length)continue;
     if(!mesh.boundingSphere)mesh.computeBoundingSphere();
     for(const end of sides)for(const edge of sides)
       mesh.boundingSphere.expandByPoint(new T.Vector3(end*half,15,edge*8));
     batches.push({m,parts,start:parts[0].i,count:parts[parts.length-1].i-parts[0].i+1});
   }
 }
 group.userData.animate=seconds=>{
   if(previous===seconds)return false;
   if(!batches)indexTraffic();
   previous=seconds;
   for(const v of vehicles){
     const travel=v.speed*Math.max(0,seconds);
     v.dx=v.s*v.run*travel/(v.run+travel);
   }
   for(const {m,parts,start,count} of batches){
     for(const {i,v,x} of parts)m.array[i]=x+v.dx;
     m.clearUpdateRanges();m.addUpdateRange(start,count);m.needsUpdate=true;
   }
   return true;
 };
}
