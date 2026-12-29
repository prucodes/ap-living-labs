// Instanced local detail in metres. Surfaces stay independent of map opacity.
export function kit(T,group,seed=84){
 const parts=new Map(),geos=new Map();
 const rand=()=>((seed=(1664525*seed+1013904223)>>>0)/4294967296);
 const pick=list=>list[Math.floor(rand()*list.length)];
 const q=new T.Quaternion(),position=new T.Vector3(),scale=new T.Vector3();
 const axis=new T.Vector3(0,1,0);
 function geometry(kind){
   if(geos.has(kind))return geos.get(kind);
   let g;
   if(kind==='palm'){
    // Pleated frond with a raised midrib and drooping tip. Repeated in a helix.
    const coords=[],indices=[];
    for(let i=0;i<=6;i++){
     const t=i/6,w=.12*Math.sin(Math.PI*t)**.7,y=t*1.06-t*t*1.16;
     coords.push(t,y-w*.47,-w,t,y,0,t,y-w*.47,w);
     if(i===6)break;
     const a=3*i;
     indices.push(a,a+1,a+3,a+1,a+4,a+3,a+1,a+2,a+4,a+2,a+5,a+4);
    }
    g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(coords,3));
    g.setIndex(indices);g.computeVertexNormals();
   }else if(kind==='tube')g=new T.CylinderGeometry(1,1,1,10);
   else if(kind==='tree'||kind==='shrub'){
    g=new T.IcosahedronGeometry(1,kind==='tree'?1:0);
    const p=g.attributes.position,col=[];
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
      const d=1+.13*Math.sin(5*x+4*z)*Math.cos(6*y-2*z);
      p.setXYZ(i,d*x,d*y,d*z);
      const b=.8+.22*y;col.push(b,b,b);
    }
    g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.computeVertexNormals();
   }else if(kind==='round'){
     const cut=.125;
     const path=new T.Shape();
     path.moveTo(-.5+cut,-.5);
     path.lineTo(.5-cut,-.5);path.quadraticCurveTo(.5,-.5,.5,-.5+cut);
     path.lineTo(.5,.5-cut);path.quadraticCurveTo(.5,.5,.5-cut,.5);
     path.lineTo(-.5+cut,.5);path.quadraticCurveTo(-.5,.5,-.5,.5-cut);
     path.lineTo(-.5,-.5+cut);path.quadraticCurveTo(-.5,-.5,-.5+cut,-.5);
     g=new T.ExtrudeGeometry(path,{depth:1,bevelEnabled:false,curveSegments:3});
     g.rotateX(Math.PI/2);g.translate(0,.5,0);
   }else g=new T.BoxGeometry();
   geos.set(kind,g);return g;
 }
 function place(kind,color,x,y,z,w,h,d,rotation,finish='mineral'){
    if(typeof rotation==='number')q.setFromAxisAngle(axis,rotation);
    else if(rotation)q.copy(rotation);
    else q.identity();
    const m=new T.Matrix4().compose(position.set(x,y,z),q,scale.set(w,h,d));
    const key=kind+':'+finish;
    if(!parts.has(key))parts.set(key,[]);
    parts.get(key).push([m,color]);
 }
 const box=(...p)=>place('block',...p);
 const v=new T.Vector3(),r=new T.Quaternion();
 function beam(c,a,b,w,h=w,finish='mineral'){
    const n=v.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).length();
    if(!n)return;
    place('block',c,(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,w,n,h,
     r.setFromUnitVectors(axis,v.normalize()),finish);
 }
 function tree(x,y,z,size){
   place('tube',0x644737,x,y+size*.3,z,size*.035,size*.66,size*.035);
   const k=size*.29,colors=[0x265549,0x487641,0x356346,0x637f35,0x3c683b];
   for(let i=0;i<4;i++){
      const a=i*2.09,ext=i===3?0:k*.58;
      place('tree',pick(colors),x+Math.sin(a)*ext,y+size*(i===3?.81:.66),z+Math.cos(a)*ext,k*.9,k*(.8+rand()*.48),k,rand()*4,'leaf');
   }
 }
 function palm(x,y,z,size){
   const dx=(rand()-.5)*size*.12;
   beam(0x806841,[x,y,z],[x+dx,y+size,z],.23);
   place('tube',0x7c883e,x+dx,y+size-.38,z,.18,.9,.18);
   for(let i=0;i<12;i++){
     const a=i*2.39996+rand()*.09;
     const u=size*(.29+.12*rand());
     place('palm',pick([0x316244,0x5e8a41,0x80a149,0x447539]),x+dx,y+size,z,u,u,u,
        r.setFromEuler(new T.Euler(0,a,-.41+i*.083,'YXZ')),'leaf');
   }
 }
 function done(){
   for(const [key,items] of parts){
    const [kind,finish]=key.split(':');
    const opt={mineral:{roughness:.78},metal:{roughness:.34,metalness:.27},
     glass:{roughness:.18,metalness:.15},leaf:{roughness:1,side:T.DoubleSide,vertexColors:kind!=='palm'},
     lamp:{roughness:.3,emissive:0xffe3a1,emissiveIntensity:.75}}[finish];
    const mesh=new T.InstancedMesh(geometry(kind),new T.MeshStandardMaterial(opt),items.length);
    items.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(c))});
    mesh.castShadow=finish!=='lamp';mesh.receiveShadow=true;mesh.name=key;group.add(mesh);
   }
 }
 return {box,place,beam,tree,palm,rand,pick,done};
}
