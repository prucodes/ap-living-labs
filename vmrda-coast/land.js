// All coordinates are in the reader's east / south ground frame, independent of plan pixels.
export const left=-12800, top=-2560, span=15360;
export const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const xy=({lon,lat})=>[(lon-83.399)*105900,(17.829-lat)*110650];
export const ll=(x,z)=>[83.399+x/105900,17.829-z/110650];
export function makeCanvas(size){
 const c=document.createElement('canvas');c.height=c.width=size;return c;
}
function pixels(img,side){
 if(img.width!==side||img.height!==side)throw Error('Unexpected grid');
 const c=makeCanvas(side),ctx=c.getContext('2d',{willReadFrequently:true});
 ctx.drawImage(img,0,0); const d=ctx.getImageData(0,0,side,side).data;
 c.width=c.height=1;return d;
}
export function surface(img){
 const raw=pixels(img,481),grid=new Float32Array(481*481);
 for(let i=0;i<grid.length;i++)grid[i]=(raw[4*i]*256+raw[4*i+1])*.25;
 // Match PlaneGeometry's two triangles, including the NW and SE corners.
 function y(x,z){
   let u=clamp((x-left)/32,0,479.999),v=clamp((z-top)/32,0,479.999);
   const i=Math.floor(u),j=Math.floor(v),p=j*481+i;u-=i;v-=j;
   return u+v<=1?grid[p]*(1-u-v)+grid[p+1]*u+grid[p+481]*v:
     grid[p+482]*(u+v-1)+grid[p+1]*(1-v)+grid[p+481]*(1-u);
 }
 return {grid,y};
}
export function trace(c,pts,close=false){
 c.beginPath();c.moveTo(...pts[0]);for(let j=1;j<pts.length;j++)c.lineTo(...pts[j]);if(close)c.closePath();
}
export function groundPaint(c,places,streets,paintSea=true){
 c.lineCap='round';c.lineJoin='round';
 const fill={beach:'#eed7a9e6',water:'#468c93',pitch:'#76a555cf',ocean:'#197f9d'};
 for(const [kind,r,,sport] of places.areas){
   if(kind==='ocean')continue;
   trace(c,r,true);
   c.fillStyle=sport==='tennis'?'#548b97':sport==='basketball'?'#ad7357':fill[kind];c.fill();
   if(kind==='pitch'){c.lineWidth=1.6;c.strokeStyle='#f8ffdbc9';c.stroke()}
 }
 for(const [name,w,col] of [['stream',3,'#528887'],['river',6,'#528887'],...(streets?[
  ['local',6.4,'#2236339e'],['arterial',13,'#363b3bd9'],['local',4.4,'#f0eadbc9'],['arterial',10,'#f5cf94'],['arterial',1.05,'#b48049']]:[])]){
   c.lineWidth=w;c.strokeStyle=col;
   for(const [,kind,r] of places.lines)if(kind===name){trace(c,r);c.stroke()}
 }
 if(!paintSea)return;
 const sea=places.areas.find(a=>a[0]==='ocean')[1];
 c.save();trace(c,sea,true);c.clip();c.fillStyle=fill.ocean;c.fill();
 for(const [w,col] of [[710,'#209ab786'],[390,'#31afbd80'],[140,'#71d5cb88'],[30,'#bef2df9a'],[10,'#fffcedc7']]){
   c.lineWidth=w;c.strokeStyle=col;c.stroke();
 }
 c.restore();
}
// The painted overlay contains no extrusions for unsupported outlines.
export function artwork(places,rows,flags,small,window=null){
 if(window){
   const visible=r=>r.some(([x,z])=>Math.abs(x-window[0])<820&&Math.abs(z-window[1])<820);
   rows=rows.filter(b=>visible(b[3]));
   places={areas:places.areas,lines:places.lines.filter(l=>visible(l[2]))};
 }
 const size=window?(small?1024:2048):small?2048:3584,c=makeCanvas(size),ctx=c.getContext('2d'),k=size/(window?1280:8192);
 ctx.setTransform(k,0,0,k,(window?640-window[0]:7330)*k,(window?640-window[1]:950)*k);
 groundPaint(ctx,places,flags.roads,false);
 if(flags.buildings){
   ctx.save();
   for(const [,h,,r] of rows){
     if(!h)continue;
     ctx.save();ctx.translate(h*.45,h*.26);trace(ctx,r,true);
     ctx.fillStyle='#101d2c70';ctx.fill();ctx.lineWidth=4;ctx.strokeStyle='#0c192836';ctx.stroke();ctx.restore();
   }
   ctx.lineWidth=window?.85:1.3;
   for(const [,h,,r] of rows)if(!h){
     trace(ctx,r,true);ctx.fillStyle=flags.mode==='height'?'#b4c1ccdc':'#e3e0cbad';ctx.fill();
     ctx.strokeStyle=flags.mode==='height'?'#4c6276':'#654836bd';ctx.stroke();
   }
   ctx.restore();
 }
 return c;
}
export function crowns(img,places,rows){
 const d=pixels(img,1920),c=makeCanvas(1024),mask=c.getContext('2d',{willReadFrequently:true});
 mask.setTransform(.125,0,0,.125,7330/8,950/8);mask.lineWidth=8;
 for(const [,r] of places.areas){trace(mask,r,true);mask.fill();mask.stroke()}
 for(const [,,r] of places.lines){trace(mask,r);mask.stroke()}
 for(const [,,,r] of rows){trace(mask,r,true);mask.fill();mask.stroke()}
 const m=mask.getImageData(0,0,1024,1024).data;
 const cells=[];
 for(let j=310;j<=1080;j++)for(let i=740;i<=1680;i++){
   const x=left+i*8+4,z=top+j*8+4,h=d[(j*1920+i)*4];
   if(h<5||h===255||m[4*(Math.floor((z+950)/8)*1024+Math.floor((x+7330)/8))+3]>30)continue;
   cells.push([x,z,h]);
 }
 return cells;
}
// Small spatial index for identifying a footprint from a single ground hit.
export function indexBlocks(rows){
 const map=new Map(),cell=n=>Math.floor(n/64);
 rows.forEach((r,i)=>{
   const a=r[3].map(p=>p[0]),b=r[3].map(p=>p[1]);
   for(let x=cell(Math.min(...a));x<=cell(Math.max(...a));x++)
    for(let z=cell(Math.min(...b));z<=cell(Math.max(...b));z++){
     const k=x+z*1024;if(!map.has(k))map.set(k,[]);map.get(k).push(i);
    }
 });
 return (x,z)=>{
   for(const i of map.get(cell(x)+cell(z)*1024)||[]){
     const r=rows[i][3];let inside=false;
     for(let a=0,b=r.length-1;a<r.length;b=a++){
       const [x1,z1]=r[a],[x2,z2]=r[b];
       if((z1>z)!==(z2>z)&&x<(x2-x1)*(z-z1)/(z2-z1)+x1)inside=!inside;
     }
     if(inside)return i;
   }
   return -1;
 };
}
