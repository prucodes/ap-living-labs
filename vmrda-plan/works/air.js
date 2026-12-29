// Bhogapuram passenger terminal. Interpretive massing, no billable geometry.
// References: GMR Oct 2026 pp. 35,46, ASRI Vizag, OSM way 1433987826.
// Local axes inside site: +X roughly east, -Z landside, +Z apron.
export const shot={distance:544,azimuth:144,elevation:23,targetY:10};

export function build(T,group){
  const site=new T.Group();
  site.name='Alluri Sitarama Raju · illustrative terminal';
  site.rotation.y=-.185;
  group.add(site);
  const V=T.Vector3, Mat=T.MeshStandardMaterial;
  const skin=new Mat({vertexColors:true,side:T.DoubleSide,roughness:.52,metalness:.06});
  const factor=new T.Color(),p=[],colors=[];
  function face(a,b,c,col,d){
    factor.set(col);
    for(const v of (d?[a,b,c,c,d,a]:[a,b,c])){
      p.push(...v);colors.push(factor.r,factor.g,factor.b);
    }
  }
  const shapes={box:new T.BoxGeometry(),shaft:new T.CylinderGeometry(1,1,1,7),
    tree:new T.DodecahedronGeometry(1,0),oval:new T.SphereGeometry(1,12,8)};
  const batches=new Map(),pose=new T.Object3D(),up=new V(0,1,0);
  const pi=Math.PI, tau=pi*2;
  let seed=143398;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const mix=(a,b,t)=>a+(b-a)*t;
  function instance(kind,color,x,y,z,w,h,d,yaw=0,cast=true){
    pose.position.set(x,y,z);pose.scale.set(w,h,d);
    if(typeof yaw==='number')pose.rotation.set(0,yaw,0);
    else pose.quaternion.copy(yaw);
    pose.updateMatrix();
    const key=kind+Number(cast);
    if(!batches.has(key))batches.set(key,{geom:shapes[kind],cast,data:[]});
    batches.get(key).data.push([pose.matrix.clone(),color]);
  }
  const box=(...v)=>instance('box',...v);
  const lawn=0x728b42,stone=0xcacbc2,white=0xf5f2df,teal=0x214457,jet=0xe9e9e1;
  const steel=0xc0c8c8,grey=0x8a9799,copper=0xb89867,ink=0x303841,dark=0x263a41;
  function beam(a,b,r,col,cast=true){
    const u=new V(...a),v=new V(...b),dir=v.clone().sub(u);
    const h=dir.length(),mid=u.lerp(v,.5);
    instance('shaft',col,mid.x,mid.y,mid.z,r,h,r,new T.Quaternion().setFromUnitVectors(up,dir.normalize()),cast);
  }
  function plate(col,x,y,z,w,d,yaw=0){
    box(col,x,y-.075,z,w,.15,d,yaw,false);
  }
  function path(col,x,z,endX,endZ,w,y=.15,h=.12){
    const yaw=Math.atan2(endX-x,endZ-z);
    box(col,(x+endX)/2,y-h/2,(z+endZ)/2,w,h,Math.hypot(endZ-z,endX-x)+.08,yaw,h>1);
  }
  // Glazed curtain walls with paired glazing, interior sun shades and a clerestory.
  function wall(x,z,X,Z,h,bays){
    const dx=(X-x)/bays,dz=(Z-z)/bays;
    const yaw=Math.atan2(dx,dz),w=Math.hypot(dx,dz);
    const glass=[0x335669,0x355465,0x344d55,0x39616a,0x486373];
    for(let i=0;i<bays;i++){
      const a=x+dx*i,b=z+dz*i;
      box(glass[Math.floor(rnd()*glass.length)],a+dx*.5,h/2,b+dz*.5,.3,h,w,yaw);
      box(steel,a,h/2,b,.54,h,.18,yaw);
      if(i%3===0){
        box(0xe7bd83,a+dx*.5,3,b+dz*.5,.38,1.1,w*.92,yaw,false);
      }
    }
    for(const y of [1,5.2,9.3,h-.5])if(y<h)
      path(y===5.2?white:dark,x,z,X,Z,y===5.2?.8:.48,y,.21);
  }
  // The undulating front follows the two lowered roof seams in the GMR photograph.
  const hall=(u,t)=>{
    const edge=Math.abs(u),wave=Math.cos(tau*u);
    const dip=((1-wave)*.5)**3;
    const y=16.4+12*Math.sin(t*pi)**.86+2.2*wave-13.6*dip*(1-t)**10;
    const z=mix(-180-25*dip+6*edge,25-4*edge,t);
    return [u*(100-2*t),y,z];
  };
  function bands(f,n,m,col){
    for(let i=0;i<n;i++)for(let j=0;j<m;j++){
      const a=i/n,b=(i+1)/n,c=j/m,d=(j+1)/m;
      face(f(a,c),f(b,c),f(b,d),typeof col==='function'?col(i,j):col,f(a,d));
    }
  }
  const metal=[0xced3d6,0xd7dbda,0xd3d8da,0xcbd0d2,0xcad1d6];
  bands((u,t)=>hall(u*2-1,t),100,36,i=>metal[i%metal.length]);
  for(let i=0;i<=40;i++){
    const u=i/20-1,main=Math.abs(Math.abs(u)-.5)<.01;
    for(let j=0;j<22;j++){
      const a=hall(u,j/22),b=hall(u,(j+1)/22);
      beam(a,b,main ? .61 : .095,main?copper:steel,false);
      if(i===0||i===40)beam(a,b,.58,white);
    }
  }
  for(const end of [0,1]){
    for(let i=0;i<96;i++){
      const a=hall(i/48-1,end),b=hall((i+1)/48-1,end);
      const lo=v=>[v[0],v[1]-1.16,v[2]];
      face(a,b,lo(b),0xa3b5bc,lo(a));beam(a,b,.25,white);
    }
  }
  // Repeated raised eye-shaped roof lights on four spines.
  for(const u of [-.75,-.25,.25,.75]){
    for(const t of [.16,.31,.46,.61,.76,.91]){
      const skylight=(v,w)=>{
        const a=hall(u+.166*(v*2-1),t+w*.061);
        a[1]+=.18+Math.sin(pi*v)**2*(1-w)**2*3.1;
        return a;
      };
      bands(skylight,14,6,0xe1e5e4);
      for(let j=0;j<14;j++){
        const a=skylight(j/14,0),b=skylight((j+1)/14,0);
        const low=x=>hall(x[0]/(100-2*t),t);
        face(a,b,low(b),teal,low(a));
        beam(a,b,.13,white,false);
      }
    }
    bands((v,w)=>{
      const a=hall(u+.348*(v-.5),.033+w*.057);
      a[1]+=.18+.26*Math.sin(w*pi)+.15*Math.cos(v*tau*6);return a;
    },40,5,white);
  }
  box(0x65777e,0,6,-73,173,12,175);
  wall(-92,-165,92,-165,15,72);wall(-92,18,92,18,14,72);
  for(const s of [-1,1]){
    wall(s*92,-165,s*92,18,15,66);
    for(let i=0;i<15;i++){
      const z=-164+i*13;
      const roof=hall(s*.98,(z+174)/198);
      beam([93*s,0,z],[roof[0],roof[1]-.5,z],.36,white);
    }
    for(let i=-4;i<=4;i++)beam([s*47+i*10,0,-166],[s*47+i*10,14,-166],.31,grey);
    const anchor=hall(s*.5,0);
    box(steel,anchor[0],2,anchor[2],6,4,5);
    for(const a of [-1,1])beam([anchor[0]+s*a*2,1,anchor[2]],[anchor[0]+s*a*2,11,-193],.53,white);
  }

  // Oval-ended concourse, six jet bridges. Stand detail is schematic.
  function wing(z){
    if(z<72)return 22+62*((72-z)/54)**1.75;
    if(z>189)return 22*Math.sqrt(Math.max(0,1-((z-189)/23)**2));
    return 22;
  }
  for(let j=0;j<42;j++){
    const z=18+j*194/42,Z=18+(j+1)*194/42;
    for(const s of [-1,1]){
      const x=wing(z)*s,X=wing(Z)*s;
      wall(x,z,X,Z,9,2);
      face([x*1.08,10,z],[X*1.08,10,Z],[0,13,Z],metal[j%2],[0,13,z]);
      beam([x*1.08,10,z],[X*1.08,10,Z],.5,white);
    }
    if(j%2===0)plate(teal,0,13.15,z,3.5,4);
  }
  function bridge(x,z,X,Z){
    const a=Math.atan2(X-x,Z-z),l=Math.hypot(X-x,Z-z);
    const span=(w,h,y,col)=>box(col,(x+X)/2,y,(z+Z)/2,w,h,l,a);
    span(4,5,5.4,0x4b7b87);span(4.3,.64,7.93,white);span(4.3,.52,3,grey);
    for(let i=0;i<12;i++)box(white,mix(x,X,i/12),5.5,mix(z,Z,i/12),4.16,4.8,.18,a);
    box(steel,X,5.1,Z,5,5.2,6,a);box(dark,X,1.4,Z,2.3,2.8,1.3,a);
  }
  // Airside pavements, stand seals and taxi-light guides. Runway centreline is supplied separately by the map.
  plate(0x91989b,0,.09,167,530,294);
  // Covered service walks, terminal edges and landscaping.
  for(const side of [-1,1]){
    path(ink,154*side,-198,154*side,46,24,.26);
    for(let k=0;k<38;k++){
      const z=-186+5.7*k;
      plate(white,154*side,.28,z,.2,2.6);
      if(k%3===0)beam([170*side,.25,z],[170*side,5.45,z],.14,dark);
    }
    plate(0x6b844c,188*side,.21,-89,28,207);
    for(let k=0;k<32;k++){
      const z=-180+6*k;
      instance('tree',k%3?0x47734d:0x719755,side*(188+rnd()*9),4.1,z,3.8,4.5,3.8);
    }
    plate(steel,170*side,5.7,-85,5,213);

    for(let k=0;k<3;k++){
      const z=83+k*75;
      path(white,side*177,z,side*258,z,.6,.16);
      path(0xe8b761,side*145,z+24,side*247,z+24,.49,.17);
      for(let t=0;t<3;t++){
        const x=side*(195+t*7);
        box(t===0?white:grey,x,1.2,z+7,3.5,2.3,8);
        box(teal,x,2.1,z+4,3.3,1.8,2);
      }
      beam([side*260,0,z],[side*260,21,z],.36,steel);
      box(grey,side*260,21,z,2.2,1.9,3.2);box(white,side*259,21,z,1.2,1.5,3);
    }
  }
  for(let i=-262;i<=262;i+=9)plate(0x758288,i,.112,166,.06,292);
  for(let j=23;j<310;j+=9)plate(0x7b8889,0,.112,j,530,.06);
  for(const s of [-1,1]){
    for(const z of s===1?[143,188]:[129,176])bridge(21*s,z,52*s,z);
    for(let j=0;j<4;j++)plate(white,s*(101+j*4),.14,167,.27,290);
    path(ink,s*137,59,s*146,313,32);
    path(0xffc766,s*137,59,s*146,313,.48,.21);
    for(let j=81;j<311;j+=12)plate(white,s*158,.21,j,1,.45);
    bridge(s*49,26,s*59,74);
    for(const z of [81,137,186,257]){
      plate(0xe2aa4c,s*102,.17,z,80,.4);
      for(const x of [60,114])plate(white,s*x,.18,z,.43,39);
      for(const g of [-1,1])plate(0xd48076,s*88,.18,z+g*20,55,.43);
    }
  }
  function jetliner(x,z,s,paint){
    const at=(a,y,b)=>[x+s*a,y,z+s*b];
    const ribbon=[[0,.1,3.35],[1.8,1.25,3.75],[4,1.94,4.1],[7,2,4.2],[28,2,4.2],[34,1.3,4.8],[39,.19,5.48]];
    function skinPoint([a,r,h],v){return at(a,h+Math.sin(v*tau)*r,Math.cos(v*tau)*r);}
    for(let i=1;i<ribbon.length;i++)for(let j=0;j<16;j++){
      const a=t=>skinPoint(ribbon[i-1],t/16),b=t=>skinPoint(ribbon[i],t/16);
      face(a(j),a(j+1),b(j+1),i===2&&j>0&&j<7?dark:i>4?paint:jet,b(j));
    }
    for(const m of [-1,1]){
      for(let k=0;k<24;k++)box(dark,...at(5+k*.89,4.65,m*1.96),.4,.52,.13,0,false);
      for(const [a,len,span,c] of [[12,7,17.7,jet],[31,3.8,6.6,paint]]){
        const y=a===12?3.6:5.3;
        face(at(a,y,m),at(a+len,y,m),at(a+len*1.74,y+1,m*span),c,at(a+len*1.42,y+1,m*span));
        beam(at(a+len*1.55,y+1,m*span),at(a+len*1.7,y+2,m*(span+.8)),.26,paint);
      }
      beam(at(12,2.5,m*6),at(16,2.5,m*6),1.25,paint);
      beam(at(11.86,2.5,m*6),at(12.06,2.5,m*6),1.13,ink);
      beam(at(17,1,m*3),at(17,3.8,m*3),.19,grey);
      box(ink,...at(17,.66,m*3),1.25,1.05,.67);
    }
    face(at(27,6,0),at(35,13,0),at(37.7,13,0),paint,at(37,5,0));
    beam(at(5,.3,0),at(5,3,0),.29,ink);
  }
  jetliner(-55,135,-1,0xb45537);jetliner(55,78,1,0x268692);
  jetliner(56,193,1,0xc7963f);jetliner(-55,182,-1,0x1b5481);
  jetliner(-55,257,-1,0x347470);

  // Landside promenade. The pool tapers into a narrow spine between the shuttle loops.
  plate(0xadafa5,0,.11,-179,410,380);
  plate(stone,0,.16,-252,245,172);
  const radius=t=>6+55*Math.pow(1-t,2.91),mid=t=>10+5*t;
  const waterGeom=[],poolMat=new T.MeshStandardMaterial({color:0x387c81,roughness:.22,metalness:.11,side:T.DoubleSide});
  const surface=(v,t)=>[mid(t)+radius(t)*v,.53,-211-t*121-12*(1-v*v)*(1-t)**14];
  for(let j=0;j<36;j++){
    const a=j/36,b=(j+1)/36;
    for(let i=-16;i<16;i++){
      const u=i/16,v=(i+1)/16;
      for(const pt of [surface(u,a),surface(v,a),surface(v,b),surface(v,b),surface(u,b),surface(u,a)])
        waterGeom.push(...pt);
    }
    for(const side of [-1,1]){
      const A=surface(side,a),B=surface(side,b);
      beam(A,B,.62,dark);
    }
  }
  const pond=new T.BufferGeometry();
  pond.setAttribute('position',new T.Float32BufferAttribute(waterGeom,3));pond.computeVertexNormals();
  const water=new T.Mesh(pond,poolMat);water.receiveShadow=true;site.add(water);

  function palm(x,z,h){
    beam([x,.1,z],[x+.45,h,z],h*.026,0x695338);
    for(let j=0;j<9;j++){
      const a=tau*j/9+rnd()*.17,r=h*(.28+.2*rnd()),y=h*(.86+rnd()*.15),c=0x345929;
      const leaf=(t,s)=>[x+.45+Math.cos(a)*r*t+Math.sin(a)*s,y+Math.sin(t*pi)*h*.166+h*.07-t*t*h*.13,z+Math.sin(a)*r*t-Math.cos(a)*s];
      face([x+.45,h,z],leaf(.52,-r*.17),leaf(1,0),j%3?c:0x799750,leaf(.52,r*.17));
    }
  }
  for(const s of [-1,1]){
    plate(lawn,119*s,.19,-70,31,161);
    // Curved planters either side of the central walk.
    instance('oval',lawn,21*s+4,.29,-190,16,1.15,6.4);
    for(let i=0;i<4;i++)palm(s*(12+i*6)+1,-190,4+2*rnd());
    for(let i=0;i<42;i++){
      const t=i/41,r=radius(t),x=mid(t)+s*(r+4),z=-211-t*121;
      const y=i%4===0?3.7:.58;
      if(i%4===0){
        beam([x,.14,z],[x,y,z],.12,steel);
        box(white,x,y,z,.68,.4,.68);
      }
      instance('tree',i%4?0x697e34:0x788b40,x,.47,z,1.71,.75,1.61);
    }
    for(let j=0;j<18;j++)palm(s*(112+rnd()*11),-154+9*j,5+3*rnd());
    for(let j=0;j<4;j++){
      const x=10+s*(81-j*9.5),z=-219-j*33;
      instance('oval',lawn,x,.16,z,15,1.2,14+j*1.6);
      for(let i=0;i<6;i++)palm(x+rnd()*16-8,z+rnd()*17-8,5+rnd()*6);
    }
    for(const x of [96,164]){
      const k=10+s*x;
      path(dark,k,-176,k,-363,32,.29);
      path(white,k,-206,k,-363,.32,.32);
      plate(steel,k-s*16,5.4,-287,6,172);
      for(let i=0;i<14;i++){
        const z=-207-12*i;
        beam([k-s*16,.2,z],[k-s*16,5.35,z],.21,grey);
        if(i%3)plate(white,k+5*s,.34,z,.18,7);
        if(i%2)continue;
        box(i%4?0xc79153:0xdee5dd,k-s*8,.98,z,2.2,1.45,4.92);
        box(dark,k-s*8,1.7,z,1.92,.76,3.4);
        plate(white,k-s*8,2.16,z,1.97,2.75);
      }
    }
    path(ink,10+s*96,-185,10+s*164,-185,22,.27);
    path(white,10+s*80,-208,10+s*176,-208,7,5.56,.71);
    for(let j=0;j<11;j++)beam([10+s*(80+j*9),0,-208],[10+s*(80+j*9),5.34,-208],.16,grey);
    path(white,10+s*80,-208,s*65,-165,7,5.56,.71);
    for(let i=0;i<24;i++){
      const x=10+s*(110+rnd()*36),z=-220-rnd()*117;
      palm(x,z,rnd()*5+4);
    }
    for(let i=0;i<68;i++){
      const x=s*(202+rnd()*41),z=-353+rnd()*349;
      instance('tree',i%3?0x597147:0x809555,x,3.8,z,3+rnd(),4.3,3.9);
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  const model=new T.Mesh(geo,skin);
  model.name='Folded silver roof and airside details';
  model.castShadow=model.receiveShadow=true;site.add(model);
  const shared=new Mat({roughness:.69,metalness:.04});
  for(const [key,{geom,cast,data}] of batches){
    const mesh=new T.InstancedMesh(geom,shared,data.length);
    mesh.name=key;mesh.castShadow=cast;mesh.receiveShadow=true;
    data.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,factor.set(color));});
    site.add(mesh);
  }
}
