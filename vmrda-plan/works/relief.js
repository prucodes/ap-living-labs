// Optional, on-demand local detail. Geographic north is the first pixel row.
// The plan reader never consumes this display mesh for its distance or zoning tools.
const step=10240,margin=2560,span=step+2*margin;
const url=file=>new URL('detail/'+file,import.meta.url).href;
let manifest;
function pixels(image){
 const c=document.createElement('canvas');c.width=image.width;c.height=image.height;
 const ctx=c.getContext('2d',{willReadFrequently:true});ctx.drawImage(image,0,0);
 const rgba=ctx.getImageData(0,0,c.width,c.height).data;c.width=c.height=1;
 return rgba;
}
export const tileKey=(x,z)=>Math.floor(x/step)+'_'+Math.floor(z/step);
export async function relief(T,key){
 if(!manifest){
   const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),4000);
   manifest=fetch(url('index.json'),{signal:ctrl.signal})
    .then(r=>{if(!r.ok)throw Error('Detail index unavailable');return r.json()})
    .catch(e=>{manifest=null;throw e}).finally(()=>clearTimeout(timer));
 }
 const meta=(await manifest)[key];if(!meta)return null;
 const load=suffix=>new T.ImageLoader().loadAsync(url(key+suffix));
 const [photo,dem,crowns]=await Promise.all([load('.jpg'),load('.png'),meta.canopy&&!navigator.connection?.saveData&&!/^(slow-2g|2g|3g)$/.test(navigator.connection?.effectiveType)?load('_ch.png').catch(()=>null):null]);
 if(dem.width!==481||dem.height!==481)throw Error('Elevation grid incomplete');
 const [left,top]=key.split('_').map(i=>Number(i)*step-margin);
 const raw=pixels(dem),grid=new Float32Array(481*481);
 for(let i=0;i<grid.length;i++)grid[i]=(raw[i*4]*256+raw[i*4+1])/4;
 const cover=crowns?new Uint8Array(crowns.width*crowns.height):null;
 if(cover){
   const src=pixels(crowns);
   for(let j=0;j<cover.length;j++)cover[j]=src[4*j];
 }
 return {photo,left,top,span,recent:!!meta.s2.length,
   elevation(x,z,coarse){
     const u=(x-left)/32,v=(z-top)/32,edge=Math.min(u,v,480-u,480-v);
     if(edge<=0)return coarse;
     const i=Math.floor(u),j=Math.floor(v),k=j*481+i;
     const fine=(grid[k]*(i+1-u)+grid[k+1]*(u-i))*(j+1-v)+(grid[k+481]*(i+1-u)+grid[k+482]*(u-i))*(v-j);
     const t=Math.min(1,edge/28);
     return coarse+t*t*(3-2*t)*(fine-coarse);
   },
   canopy(x,z){
     if(!cover||x<left||z<top||x>=left+span||z>=top+span)return null;
     const value=cover[Math.floor((z-top)/8)*1920+Math.floor((x-left)/8)];
     return value===255?null:value;
   }
 };
}
