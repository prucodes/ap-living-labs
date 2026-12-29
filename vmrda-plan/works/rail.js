// Visakhapatnam Junction, independent concept study. X east, Y up, Z south.
// A 2022 public façade study and a later capacity programme are intentionally
// distinguished in the project record. Nothing here supplies a material takeoff.
export const shot={distance:355,azimuth:136,elevation:18,targetY:8};

export function build(T,group){
  const scene=new T.Group();
  scene.name='Visakhapatnam Junction • illustrative layout';
  scene.rotation.y=111*Math.PI/180; // Local +X roughly NNW along the yard
  group.add(scene);
  const pi=Math.PI,tau=2*pi,V=T.Vector3,M=T.Matrix4,Q=T.Quaternion;
  const sandstone=0xe9c59b,pale=0xf7ddb4,taupe=0xc18e65,band=0xb57752,
    red=0x975341,metal=0x839595,ivory=0xfff3d3,dark=0x193344,ochre=0xfab658,
    marine=0x13668b,glass=0x51889b,sage=0x738e60,brass=0xc58d4f,slate=0x33444f;
  let seed=5525;
  function rnd(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  const pick=a=>a[Math.floor(rnd()*a.length)];
  const shape={
    box:new T.BoxGeometry(),
    post:new T.CylinderGeometry(.48,.5,1,8),
    disc:new T.CylinderGeometry(.5,.5,1,40),
    bush:new T.DodecahedronGeometry(.5,0),
    cap:new T.SphereGeometry(.5,36,12,0,tau,0,pi/2),
    arch:new T.CircleGeometry(.5,10,0,pi),
    ring:new T.TorusGeometry(.47,.032,4,12,pi),
    round:new T.SphereGeometry(.5,6,4),
    peak:new T.ConeGeometry(.5,1,12),
  };
  const stock=new Map(),matrix=new M(),quat=new Q(),scale=new V(),pos=new V(),up=new V(0,1,0);
  function item(k,c,x,y,z,w,h,d,material='stone',rotation=null){
    const id=k+':'+material;
    if(!stock.has(id))stock.set(id,[]);
    pos.set(x,y,z);scale.set(w,h,d);
    matrix.compose(pos,rotation||quat.identity(),scale);
    stock.get(id).push([matrix.clone(),c]);
  }
  const box=(x,y,z,w,h,d,c,m,r)=>item('box',c,x,y+h/2,z,w,h,d,m,r);
  const post=(x,y,z,r,h,c,m)=>item('post',c,x,y+h/2,z,r,h,r,m);
  const disc=(x,y,z,r,h,c,m)=>item('disc',c,x,y+h/2,z,r,h,r,m);
  function beam(a,b,w,c,m='stone',shape='box'){
    const v=new V().subVectors(b,a),len=v.length(),mid=a.clone().add(b).multiplyScalar(.5);
    item(shape,c,mid.x,mid.y,mid.z,w,len,w,m,new Q().setFromUnitVectors(up,v.normalize()));
  }
  const axis=(x,y,z)=>new Q().setFromEuler(new T.Euler(x,y,z));
  const ground=(x,z,w,d,c,y=.07)=>box(x,y-.06,z,w,.06,d,c,'flat');
  const glow=0xfedaa1;
  function tree(x,z,s){
    post(x,.1,z,.33*s,3.6*s,0x75553b);
    const h=4*s,c=pick([0x3c7149,0x496842,0x697945,0x356958,0x707e40]);
    item('bush',c,x,h,z,4.6*s,4.8*s,4.4*s,'leaf');
    for(let j=0;j<3;j++){
      const t=2.0944*j+.43;
      item('bush',j===2?0x719553:c,x+Math.cos(t)*1.26*s,h+(.22+rnd())*s,z+Math.sin(t)*1.24*s,3*s,3.42*s,3.1*s,'leaf');
    }
  }
  function palm(x,z,s){
    post(x,.25,z,.36*s,6*s,0x8b6b47);
    for(let n=0;n<9;n++){
      const t=n*tau/9;
      item('bush',n%2?0x42754b:0x618441,x+1.4*s*Math.sin(t),(6.35+.26*(n%3))*s,z+1.4*s*Math.cos(t),
        .98*s,.46*s,3.65*s,'leaf',axis(0,t,0));
    }
  }
  // Seven island platforms, with a pair of edges on each island. The
  // arrangement illustrates the published capacity, not a track diagram.
  box(0,-.45,0,544,.56,136,0x6e716a,'flat');
  for(let i=-3;i<=3;i++){
    const z=18.7*i;
    box(0,.11,z,508,.89,9.6,0xb6aaa0);
    for(const sign of [-1,1]){
      const rail=z+7*sign;
      ground(0,z+sign*4.49,508,.28,ochre,1.02);
      ground(0,rail,544,3.45,0x534f49,.16);
      for(let x=-270;x<=270;x+=1.95)box(x,.16,rail,.24,.1,2.58,0x857e76,'flat');
      for(const side of [-1,1])box(0,.26,rail+side*.84,544,.17,.13,0xb7b8b4,'flat');
      for(let x=43;x<235;x+=14){
        post(x*sign,1,z,.4,4.5,metal);
        for(const s of [-1,1])beam(new V(x*sign,3.6,z),new V(x*sign,5.8,z+s*3.45),.22,metal);
      }
      for(const s of [-1,1]){
        box(140*sign,5.59,z+s*2.43,198,.26,4.95,i%2?0x97b7c4:0xb4c9ca,'stone',axis(-s*.12,0,0));
        box(140*sign,5.77,z+s*4.87,198,.41,.14,i%2?marine:ochre);
      }
      for(let x=48;x<238;x+=16)box(sign*x,5.82,z,.46,.13,7.2,ivory,'flat');
    }
    for(let x=-29;x<36;x+=14)box(x,1,z,.85,10.4,1.45,pale);
    for(let s of [-1,1])box(41*s,.97,z,5,6.7,3.8,glass,'glass');
  }
  // Compact electric train silhouettes, illustrated rather than timetabled.
  function consist(z,first,sign,count,c){
    for(let i=0;i<count;i++){
      const x=first+i*sign*22.4,front=i===0;
      box(x,.57,z,21.8,.67,2.68,0x242c2d);
      box(x,1.22,z,22,2.92,3.1,c);
      box(x,1.28,z,22.05,.63,3.13,0xcbd0d0);
      box(x,4.12,z,22,.24,3.09,0xe2e3de);
      for(let s of [-1,1]){
        box(x,4.36,z+.78*s,21.9,.29,1.44,0xdde2df,'stone',axis(s*.12,0,0));
        box(x,2.59,z+1.563*s,20,.92,.035,dark,'flat');
        for(let j=-4;j<=4;j++)box(x+j*2.12,2.56,z+1.597*s,.28,.99,.03,c,'flat');
        for(const end of [-1,1])box(x+9.35*end,1.64,z+1.59*s,1.15,2.14,.08,0xeff1dc,'flat');
        box(x+6.6*s,4.64,z,3.15,.27,1.82,metal,'flat');
      }
      if(front){
        box(x-sign*11.11,1.29,z,.3,2.8,3.04,ivory);
        box(x-sign*11.28,2.65,z,.08,1.11,2.76,dark,'glass');
        for(const s of [-1,1])box(x-sign*11.3,1.89,z+.9*s,.12,.25,.44,glow,'lit');
      }
    }
  }
  consist(63,-238,1,11,0x1673a3);
  consist(-63,228,-1,10,0xab4635);
  consist(25.7,151,-1,14,0x3284aa);
  consist(-30.4,-206,1,15,0xdba43d);
  consist(-7,214,-1,11,0x406a96);
  for(let s of [-1,1])for(let x=58;x<270;x+=56){
    for(let k=-3;k<=3;k++)post(x*s,k===0?1:.98,18.7*k,.21,7.52,slate);
    box(x*s,8.43,0,.3,.27,127,metal);
    box(x*s,9.27,0,.22,.19,127,metal);
    for(let t=-62;t<=62;t+=7)box(x*s,8.62,t,.16,.7,.15,metal,'flat');
  }
  // 72 m overhead concourse and two station buildings. Roof modules are
  // illustrative only; no module rating or installed capacity is assumed.
  box(0,11,0,72,1.1,137,0xada090);
  box(0,12.1,0,71,8.2,136,glass,'glass');
  for(const sign of [-1,1]){
    for(let k=-66;k<68;k+=4.2){
      const q=new V(35.75*sign,Math.round((k+66)/4.2)%2 ? 11.78 : 19.92,k);
      beam(q,new V(q.x,20,k+4),.39,ivory);beam(q,new V(q.x,11.8,k+4),.39,ivory);
      box(q.x,12,k,.55,8.4,.33,pale);
    }
    box(35.82*sign,15.78,0,.48,.48,136,ivory);
  }
  box(0,20.22,0,74.4,.75,137,ivory);
  for(let i=-2;i<=2;i++){
    const x=14*i;
    for(const s of [-1,1]){
      box(x+3.46*s,21.44,0,7.09,.39,129,0xe1e2db,'stone',axis(0,0,-s*.19));
      for(let j=-60;j<64;j+=10.8){
        box(x+3.46*s,21.74,j,5.73,.18,9.9,(Math.floor(j)%2===0)?0x214563:0x2a5269,'glass',axis(0,0,-s*.19));
        for(let k=-3;k<=3;k+=2)box(x+3.45*s,21.945,j+k,5.74,.04,.065,0xc0cecc,'flat',axis(0,0,-s*.19));
      }
    }
    box(x,22.22,0,.63,.34,128,ivory);
  }
  function arch(x,y,z,w,h,s){
    const r=w/2;
    box(x,y,z,w,h-r,.22,glass,'glass');
    item('arch',glass,x,y+h-r,z+s*.11,w,w,1,'glass',s<0?axis(0,pi,0):null);
    item('ring',pale,x,y+h-r,z+s*.16,w+.36,w+.36,.64);
    for(let k=-1;k<=1;k++)
      box(x+k*w*.46,y,z+s*.18,k===0?.085:.17,h-(k===0?0:r),.12,ivory,'flat');
    box(x,y+h-r-.09,z+s*.19,w,.16,.1,ivory,'flat');
    box(x,y-.16,z+s*.14,w+.46,.24,.33,taupe);
  }
  function dome(x,y,z,r){
    for(const [m,k,h,c] of [[1.24,0,.19,red],[1.14,.19,.09,pale],[1.09,.28,.12,taupe],
      [1.04,.4,.07,ivory],[1,.47,.1,band],[1.01,.57,.08,pale]])
      disc(x,y+k*r*.75,z,2*m*r,r*h*.75,c);
    item('cap',sandstone,x,y+.4875*r,z,2*r,.93*r,2*r);
    disc(x,y+.95*r,z,.3*r,r*.1,brass);
    item('peak',brass,x,y+1.18*r,z,.21*r,.31*r,.21*r);
  }
  function signPanel(x,y,z,s){
    if(typeof document==='undefined')return;
    const canvas=document.createElement('canvas');canvas.width=1536;canvas.height=132;
    const ctx=canvas.getContext('2d');
    if(!ctx)return;
    ctx.fillStyle='#6e3c2d';ctx.fillRect(0,0,1536,132);
    ctx.lineWidth=6;ctx.strokeStyle='#e0b172';ctx.strokeRect(3,3,1530,126);
    ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#fff3d4';
    ctx.font='bold 66px sans-serif';ctx.fillText('విశాఖపట్నం    •    VISAKHAPATNAM',768,70,1470);
    const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
    const text=new T.Mesh(new T.PlaneGeometry(40.2,3.5),new T.MeshBasicMaterial({map:tex}));
    text.rotation.y=s<0?pi:0;text.position.set(x,y,z);scene.add(text);
  }
  for(const s of [-1,1]){
    const front=s*89;
    box(0,.12,81*s,246,1.03,32,0xd6c5ad);
    box(0,1.15,77*s,242,13.76,23,sandstone);
    for(const j of [-1,1]){
      for(let i=0;i<11;i++){
        const x=j*(39+6.35*i);
        for(let k=0;k<2;k++)arch(x,1.69+6.25*k,88.65*s,3.04,5.29,s);
        post(x-3.14*j,1.15,92*s,.82,13.7,pale);
        for(const y of [1.15,14.25])box(x-3.14*j,y,92*s,1.2,.67,1.14,ivory);
        box(x-3.14*j,1.2,front,.57,13.65,.51,taupe);
      }
      box(76*j,4.1,65.12*s,70,6.88,.52,glass,'glass');
      for(let k=-5;k<=5;k++)box(76*j+k*6,4,64.83*s,.61,7.1,.58,pale);
      for(const h of [3.87,10.9])box(76*j,h,64.69*s,70,.47,.7,ivory);
      for(let k=-1;k<=1;k++){
        const t=81*s+k*7;
        box(j*125.1,3.3,t,.51,10.6,3.52,glass,'glass');
        box(j*125.4,3.3,t,.06,10.6,.18,ivory);
        box(j*125.4,8.7,t,.06,.2,3.52,ivory);
      }
      box(82*j,14.85,79.5*s,85,.61,29.2,ivory);
      box(82*j,15.46,79.5*s,84.5,1.01,28.8,band);
      box(82*j,16.47,79.5*s,85.4,.46,29.8,pale);
      box(82*j,16.93,79.5*s,82.7,.18,27,0xa69078);
      for(let k=0;k<8;k++)box((44+k*7.4)*j,17.16,77*s,6.82,.32,12.8,slate,'glass');
      box(114*j,1.12,81*s,22,16,27,sandstone);
      box(114*j,17.12,81*s,24,.98,29,ivory);
      for(let k=-1;k<=1;k++){
        arch(j*114+6.2*k,1.65,94.66*s,3.84,13.9,s);
        arch(j*114+6.2*k,1.65,67.31*s,3.84,13.9,-s);
      }
      dome(114*j,18.1,81*s,9.2);
    }
    box(0,1.15,80*s,74,20.96,28,sandstone);
    box(0,1.11,s*94,76,.22,18,0xe0ceb5);
    box(0,1.35,s*94.2,35,13,.52,dark,'glass');
    for(let k=-5;k<=5;k++){
      const x=k*6.36;
      if(Math.abs(k)>=3)arch(x,2.1,94.13*s,4.22,16.4,s);
      else{
        box(x,1.4,94.57*s,5.9,9.8,.26,glass,'glass');
        for(let m=-2;m<=2;m++)box(x+m*1.35,1.4,94.87*s,.11,9.8,.136,brass,'flat');
        box(x,6.61,94.87*s,6,.23,.18,ivory);
        if(k!==0)arch(x,12,94.15*s,3.85,6.78,s);
      }
      if(!k)continue;
      const a=k*6.66;
      post(a,1.36,s*101,1.32,19.89,pale);
      for(const y of [1.36,20.1])for(const width of [1.54,1.98])
        box(a,y+(width>1.6?.17:.0),s*101,width,.68,width,width>1.6?ivory:band);
    }
    const face=new Q().setFromAxisAngle(new V(1,0,0),pi/2);
    for(const [r,c,z] of [[6,brass,94.41],[5.32,ivory,94.98]]){
      item('disc',c,0,15.9,z*s,r,.87,r,'stone',face);
    }
    for(let i=0;i<12;i++){
      const t=tau*i/12;
      box(2.24*Math.sin(t),15.74+2.24*Math.cos(t),95.47*s,.13,.36,.08,dark,'flat',axis(0,0,-t));
    }
    for(const [i,l] of [[2,1.52],[8,1.94]])beam(new V(0,15.9,95.53*s),new V(s*l*Math.sin(tau*i/12),15.9+l*Math.cos(tau*i/12),95.53*s),.16,dark);
    box(0,20.98,84*s,80,.97,39.82,ivory);
    box(0,21.95,84*s,79.6,3.64,39.29,red);
    box(0,25.59,84*s,80,.56,40,ivory);
    box(0,26.15,84*s,74,.84,35.45,band);
    signPanel(0,23.77,103.75*s,s);
    dome(0,27,83*s,13.8);
    for(let k=0;k<6;k++)box(0,.22,(108-k*.85)*s,64,.22+.16*k,.88,pale);
    ground(0,121*s,420,111,0xb8b1a5,.17);
    for(const a of [-1,1]){
      ground(188*a,96*s,61,48,0x777d7d,.2);
      for(let k=0;k<18;k++)for(const z of [81,93,99,111]){
        const x=a*(159+k*3.39);
        ground(x,z*s,.12,5.4,ivory,.214);
        if(rnd()<.51)continue;
        const color=pick([0xf4f2ed,0x48515a,0xb35143,0xd5a339,0xfdf8ed,0xb9c9d0]);
        box(x+1.65,.32,z*s,1.92,.94,4.36,color,'flat');
        box(x+1.65,1.26,z*s,1.75,.6,2.56,dark,'flat');
        box(x+1.65,1.86,z*s,1.77,.1,2.54,color,'flat');
      }
    }
    ground(0,127*s,425,15,0x535b5e,.22);
    ground(0,148*s,425,14,0x424d53,.22);
    for(const z of [120,134,141.5,154.6])ground(0,z*s,425,.18,ivory,.23);
    for(let k=-33;k<=33;k++){
      for(const z of [127,148])ground(k*6.27,z*s,3.12,.22,ivory,.236);
      if(Math.abs(k)<=2)ground(k*1.65,127*s,.83,14.24,ivory,.24);
    }
    for(const z of [137.5,165,107]){
      for(const j of [-1,1]){
        const h=z===107?85:103;
        box(h*j,.17,z*s,103,.35,z===107?11:5,pale);
        box(h*j,.52,z*s,102.5,.13,z===107?10:4.3,sage);
        for(let k=-4;k<=4;k++){
          const x=h*j+10.3*k;
          if(z===107&&k%2===0)palm(x,z*s,.86);
          else tree(x,s*z,.65+rnd()*.53);
        }
      }
    }
    for(let k=-7;k<=7;k++){
      if(k===0)continue;
      const x=k*19.5;
      post(x,.1,117.2*s,.16,5.18,slate);post(x,4.94,117.2*s,.53,.46,slate);
      disc(x,5.3,117.2*s,.83,.37,glow,'lit');
      disc(x,5.67,117.2*s,.92,.1,dark);
    }
    for(let n=0;n<56;n++){
      const x=(n%14-6.5)*23.3+rnd()*6,z=[123.7,130.75,145.1,151.2][Math.floor(n/14)]*s;
      if(Math.abs(x)<12||rnd()<.32)continue;
      const color=pick([0xf4f2ed,0x48515a,0xb35143,0xd5a339,0xfdf8ed,0xb9c9d0]);
      box(x,.38,z,4.45,.88,1.91,color);
      box(x,1.26,z,2.67,.68,1.8,dark,'glass');
      box(x,1.93,z,2.62,.15,1.86,color);
      for(const m of [-1,1])item('post',dark,x+m*1.37,.62,z,.82,2,.82,'flat',face);
    }
    for(let i=0;i<76;i++){
      const x=(rnd()-.5)*128,z=(109.1+rnd()*9.8)*s;
      const c=pick([0x9d4137,0xf1daa1,0x426784,0x28485a,0xb05b48]);
      post(x,.2,z,.3,.76,dark,'flat');
      post(x,.96,z,.4,.61,c,'flat');item('round',0x915c44,x,1.74,z,.34,.36,.34,'flat');
    }
    for(let t=0;t<80;t++){
      const x=(rnd()-.5)*416;
      if(Math.abs(x)>127&&Math.abs(x)<155)tree(x,s*(87+rnd()*26),1.14+rnd()*.51);
    }
  }
  const materials={
    stone:new T.MeshStandardMaterial({roughness:.72}),
    glass:new T.MeshStandardMaterial({roughness:.22,metalness:.1}),
    flat:new T.MeshLambertMaterial({}),
    lit:new T.MeshBasicMaterial({}),
    leaf:new T.MeshLambertMaterial({})
  };
  const used=new Set();
  for(const [id,rows] of stock){
    const [kind,mat]=id.split(':'),mesh=new T.InstancedMesh(shape[kind],materials[mat],rows.length);
    const tint=new T.Color();
    rows.forEach(([m,c],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,tint.setHex(c));});
    mesh.name='VSKP · '+kind+' · '+mat;
    mesh.receiveShadow=mat!=='lit';
    mesh.castShadow=mat==='stone'||mat==='leaf';
    used.add(kind);scene.add(mesh);
  }
  for(const k of Object.keys(shape))if(!used.has(k))shape[k].dispose();
}
