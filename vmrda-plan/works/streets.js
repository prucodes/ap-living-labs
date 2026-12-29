// Local ODbL extract, metres east and south of the same origin as the terrain.
// Only context. No map feature supplies a height, dimension or quantity to the estimator.
export async function city(){
 const response=await fetch(new URL('context.json',import.meta.url));
 if(!response.ok)throw Error('OSM context unavailable');
 return response.json();
}
export function makeContext(T,terrain,anchors,source,focus=null,heights={}){
 const {buildings,lines,land}=source;
 const maxRadius=focus?.radius||2050;
 const within=(x,z,margin=0)=>!focus||Math.hypot(x-focus.x,z-focus.z)<maxRadius+margin;
 const group=new T.Group(),normal=new T.Color();
 const districts={};
 function district(key,locs){
   const scene=new T.Group();
   scene.name=key;group.add(scene);
   districts[key]={scene,locs,points:[],colors:[],streets:[],paint:[],foliage:[],features:[],finish:[]};
 }
 if(focus)district('around',[focus]);
 else {
  district('city',[anchors.rail,anchors.port]);
  district('hill',[anchors.hill]);district('air',[anchors.air]);
 }
 const radius=(a,x,z)=>Math.hypot(a.x-x,a.z-z);
 function nearest(x,z){
   if(focus)return districts.around;
   const h=radius(anchors.hill,x,z);
   return radius(anchors.air,x,z)<4200?districts.air:h<3400?districts.hill:districts.city;
 }
 function overlaps(x,z,pad=0){
   for(const [a,angle,w,d] of [[anchors.air,-.185,269,366],[anchors.rail,111*Math.PI/180,272,177],[anchors.port,0,121,57],[anchors.hill,0,80,20]]){
     const u=x-a.x,v=z-a.z;
     if(Math.abs(u*Math.cos(angle)-v*Math.sin(angle))<w+pad&&Math.abs(v*Math.cos(angle)+u*Math.sin(angle))<d+pad)return true;
   }
   return false;
 }
 function tri(set,colors,c,a,b,d){
   set.push(...a,...b,...d);
   normal.set(c);for(let i=0;i<3;i++)colors.push(normal.r,normal.g,normal.b);
 }
 // Do not place schematic crowns on mapped structures or streets.
 const occupied=new Set(),cell=(i,j)=>i*100000+j;
 function exclude(ring,pad){
   const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]);
   const minX=Math.floor((Math.min(...xs)-pad)/8),maxX=Math.floor((Math.max(...xs)+pad)/8);
   const minZ=Math.floor((Math.min(...zs)-pad)/8),maxZ=Math.floor((Math.max(...zs)+pad)/8);
   for(let i=minX;i<=maxX;i++)for(let j=minZ;j<=maxZ;j++)occupied.add(cell(i,j));
 }
 const walls=[0xbcb8aa,0xc6bfaf,0xa8aca4,0xadb5b4,0xb8b4a3];
 const roofs=[0xb8bab7,0xc7d4d2,0xc5bcaa,0xcac9be,0x91a9b1,0xd7ccaf,0xaa8777];
 function center(pts){return pts.reduce(([sx,sz],[x,z])=>[sx+x/pts.length,sz+z/pts.length],[0,0])}
 // Full mapped outlines with short neutral relief where storeys are unknown.
 for(const [key,attr,pts,kind,name] of buildings){
  if(pts.length<3)continue;
  const [x,z]=center(pts);if(!within(x,z)||overlaps(x,z,12)||key===1433987826)continue;
  const {points,colors,features,finish}=nearest(x,z);
  const estimate=attr?0:heights[key]||0;
  exclude(pts,2);
  features.push({first:points.length/9,key,attr,kind,name,x,z,estimate});
  const hp=terrain.height(x,z),h=attr>0?attr:attr<0?-3.1*attr:estimate||5.5;
  const y=hp+h;
  const top=pts.map(([a,b])=>[a,y,b]),wall=walls[key%walls.length];
  const ids=T.ShapeUtils.triangulateShape(pts.map(p=>new T.Vector2(...p)),[]);
  for(const [a,b,c] of ids){
    tri(points,colors,roofs[key%roofs.length],top[a],top[c],top[b]);
    for(const n of [a,c,b])finish.push(top[n][0]-x,top[n][2]-z,-1);
  }
  for(let i=0;i<pts.length;i++){
    const a=top[i],b=top[(i+1)%pts.length];
    const c=[a[0],Math.min(hp-3,terrain.height(a[0],a[2])-1),a[2]],d=[b[0],Math.min(hp-3,terrain.height(b[0],b[2])-1),b[2]];
    const len=Math.hypot(a[0]-b[0],a[2]-b[2]);
    finish.push(0,0,h,len,0,h,0,y-c[1],h,len,0,h,len,y-d[1],h,0,y-c[1],h);
    tri(points,colors,wall,a,b,c);tri(points,colors,wall,b,d,c);
  }
 }
 const routes={runway:[44,0x50585b],taxiway:[23,0x939798],rail:[3.4,0x7a6957],arterial:[10,0x525d65],local:[5,0x778081]};
 for(const [,kind,pts] of lines){
   if(!routes[kind])continue;
   const [width,color]=routes[kind],half=width/2;
   const {streets,paint}=nearest(...pts[0]);
   for(let i=1;i<pts.length;i++){
     const [x,z]=pts[i-1],[u,v]=pts[i],len=Math.hypot(x-u,z-v);if(len<.4)continue;
     const sideX=(v-z)/len,sideZ=(x-u)/len,count=Math.ceil(len/42);
     const point=(t,r,e)=>{const a=x+t*(u-x),b=z+t*(v-z);return [a+sideX*r,terrain.height(a,b)+e,b+sideZ*r]};
     for(let j=0;j<count;j++){
       const mid=(j+.5)/count,mx=x+mid*(u-x),mz=z+mid*(v-z);
       if(!within(mx,mz,470))continue;
       if(overlaps(mx,mz,-4)&&radius(anchors.port,mx,mz)>150)continue;
       function strip(w,offset,height,col,p=0){
         const l=point(j/count+offset,p-w,height),r=point(j/count+offset,p+w,height),a=point((j+1)/count-offset,p-w,height),b=point((j+1)/count-offset,p+w,height);
         tri(streets,paint,col,l,r,a);tri(streets,paint,col,r,b,a);
       }
       exclude([[mx-(u-x)/count*.5,mz-(v-z)/count*.5],[mx+(u-x)/count*.5,mz+(v-z)/count*.5]],half);
       strip(half,0,kind==='local'?.34:.44,color);
       if(kind==='arterial'||kind==='runway')strip(kind==='runway'?.65:.17,.2/count,.56,0xf0e1b4);
       if(kind==='rail')for(const s of [-1,1])strip(.11,0,.58,0xe3d7cd,s*.84);
     }
   }
 }
 let state=87396;const random=()=>((state=Math.imul(1664525,state)+1013904223>>>0)/4294967296);
 for(const [water,pts] of land){
   if(pts.length<3)continue;
   if(water){exclude(pts,1);continue}
   const [x,z]=center(pts),d=nearest(x,z);
   // Canopy texture over mapped vegetation only. Density has no surveying significance.
   const minX=Math.min(...pts.map(p=>p[0])),minZ=Math.min(...pts.map(p=>p[1]));
   const w=Math.max(...pts.map(p=>p[0]))-minX,h=Math.max(...pts.map(p=>p[1]))-minZ;
   for(let n=0;n<Math.min(2700,w*h/85);n++){
     const a=minX+random()*w,b=minZ+random()*h;
     if(!within(a,b)||!d.locs.some(s=>radius(s,a,b)<1900)||overlaps(a,b,5))continue;
     let inside=false;
     for(let i=0,j=pts.length-1;i<pts.length;j=i++){
       const [lx,lz]=pts[i],[rx,rz]=pts[j];if((lz>b)!==(rz>b)&&a<(rx-lx)*(b-lz)/(rz-lz)+lx)inside=!inside;
     }
     if(inside&&terrain.canopy(a,b)==null)d.foliage.push([a,terrain.height(a,b),b]);
   }
 }
 // Historical canopy is sampled for illustrative texture, not as individual trees.
 for(const d of Object.values(districts))for(const p of d.locs){
   if(terrain.canopy(p.x,p.z)==null)continue;
   const reach=focus?Math.min(1110,maxRadius):815;
   const i0=Math.floor((p.x-reach)/8),i1=Math.ceil((p.x+reach)/8);
   const j0=Math.floor((p.z-reach)/8),j1=Math.ceil((p.z+reach)/8);
   for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){
     const a=i*8+4,b=j*8+4;
     const ht=terrain.canopy(a,b);
     if(ht==null||ht<5||occupied.has(cell(i,j))||radius(p,a,b)>reach||
        overlaps(a,b,5)||terrain.height(a,b)<1.1||d.foliage.length>7400)continue;
     occupied.add(cell(i,j));
     const x=a+random()*4-2,z=b+random()*4-2;
     d.foliage.push([x,terrain.height(x,z),z,ht]);
   }
 }
 // Uneven crowns with a shaded understory. All groves share a single mesh.
 const crowns=new T.IcosahedronGeometry(1,1),pos=crowns.attributes.position,tints=[];
 const leaves=new T.MeshLambertMaterial({vertexColors:true});
 // Mottled sun-facing crowns, with fine grain fading out at distance.
 leaves.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 crown;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n crown=(instanceMatrix*vec4(position,1.)).xyz;');
   shader.fragmentShader=`
     varying vec3 crown;
     float leafgrain(vec2 p){
       vec2 k=floor(p),f=fract(p);
       f=f*f*(3.-2.*f);
       vec4 q=vec4(k,k+1.);
       vec4 a=fract(vec4(q.xxzz)*.1031+vec4(q.ywyw)*.0937);
       a=fract(a*(a+33.33)*(a+1.));
       return mix(mix(a.x,a.z,f.x),mix(a.y,a.w,f.x),f.y);
     }
   `+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      vec2 p=crown.xz+crown.y*vec2(.73,.41);
      float leaf=leafgrain(p*.76)*.63+leafgrain(p*2.14)*.37;
      float nearLeaf=1.-smoothstep(100.,510.,length(vViewPosition));
      diffuseColor.rgb*=mix(.97,.48+leaf*1.16,nearLeaf);
      diffuseColor.rgb+=vec3(.055,.055,.012)*smoothstep(.55,.87,leaf)*nearLeaf;
   `);
 };
 for(let i=0;i<pos.count;i++){
   const x=pos.getX(i),y=pos.getY(i),z=pos.getZ(i);
   const f=Math.sin(x*15-z*9)*Math.cos(7*y+11*z),r=1+.18*f;
   pos.setXYZ(i,x*r,y*r,z*r);
   const lum=.76+.41*y+.15*f;
   tints.push(lum,lum,lum*.93);
 }
 crowns.setAttribute('color',new T.Float32BufferAttribute(tints,3));
 crowns.computeVertexNormals();
 for(const d of Object.values(districts)){
  for(const [p,c,structure] of [[d.points,d.colors,true],[d.streets,d.paint,false]]){
    if(!p.length)continue;
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('color',new T.Float32BufferAttribute(c,3));
    geo.computeVertexNormals();
    const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
    mesh.receiveShadow=true;mesh.castShadow=structure;
    if(structure){
      mesh.userData.outlines=d.features;
      geo.setAttribute('finish',new T.Float32BufferAttribute(d.finish,3));
      // Mineral grain and recessed panels avoid guessing the number of floors.
      mesh.material.onBeforeCompile=shader=>{
        shader.vertexShader='attribute vec3 finish; varying vec3 detail;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n detail=finish;');
        shader.fragmentShader='varying vec3 detail;\n'+shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
          vec2 st=detail.xy;
          float grain=fract(52.982*fract(dot(floor(st*1.6),vec2(.06711056,.00583715))));
          if(detail.z<0.){
            vec2 q=fract(st*vec2(.17,.19));
            float seam=min(min(q.x,q.y),min(1.-q.x,1.-q.y));
            diffuseColor.rgb*=.86+.09*grain+.10*smoothstep(.0,.082,seam);
          }else{
            float band=smoothstep(.2,.48,st.y)*(1.-smoothstep(.48,.76,st.y));
            float reveal=smoothstep(.12,.22,fract(.33*st.x))*(1.-smoothstep(.76,.87,fract(.33*st.x)));
            float ao=smoothstep(.0,4.,detail.z-st.y);
            diffuseColor.rgb*=.62+.36*ao-.23*band+.05*grain;
            diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.083,.146,.178),.23*reveal*smoothstep(.83,1.3,st.y)*ao);
          }
        `);
      };
    }
    d.scene.add(mesh);
  }
  if(d.foliage.length){
   const clusters=[];
   for(const [x,y,z,height] of d.foliage){
     const s=height?Math.min(6,height*(.40+random()*.23)):2.3+random()*3.3,h=height?height/1.68:s*(.84+random()*.48);
     const color=[0x475e35,0x677942,0x365331,0x4b673a,0x37543c,0x5b6f34][Math.floor(6*random())];
     clusters.push([x,y+h*.68,z,s,h,color]);
     const here=radius(anchors.hill,x,z)<310;
     if(here)for(let j=0;j<4;j++){
       const a=2.4*j+random(),r=s*(.45+.47*random());
       clusters.push([x+Math.sin(a)*r,y+h*(.72+random()*.77),z+Math.cos(a)*r,s*(.38+random()*.28),h*(.39+random()*.44),color]);
     }
   }
   const groves=new T.InstancedMesh(crowns,leaves,clusters.length),m=new T.Matrix4();
   const rotation=new T.Matrix4();
   clusters.forEach(([x,y,z,s,h,color],i)=>{
    m.makeScale(s,h,s*(.68+random()*.46)).premultiply(rotation.makeRotationY(random()*6.28));
    groves.setMatrixAt(i,m.setPosition(x,y,z));
    groves.setColorAt(i,normal.set(color).multiplyScalar(.72+.51*random()));
   });
   groves.receiveShadow=true;groves.castShadow=true;
   d.scene.add(groves);
  }
 }
 return {group,count:districts.around?.features.length,estimates:districts.around?.features.filter(f=>f.estimate).length,tagged:districts.around?.features.filter(f=>f.attr).length,roads:!!districts.around?.streets.length,update(x,z,range){
   for(const d of Object.values(districts))d.scene.visible=range<14500&&d.locs.some(s=>radius(s,x,z)<3300+range);
 }};
}
