// Sparse OSM coverage. Tile ids follow the local east/south metre plane.
// Keep the in-memory window small, including when panning across the region.
const side=2500;
const cells=new Map();
let index;
async function tile(key,signal){
 const url=new URL('tiles/'+key+'.json',import.meta.url);
 const response=await fetch(url,{signal});
 if(!response.ok)throw Error('Map context unavailable');
 return response.json();
}
export async function contextWindow(focus,signal){
 if(!index)index=new Set(await tile('index',signal));
 const {x,z,radius}=focus,n=radius+560;
 const keys=[];
 for(let i=Math.floor((x-n)/side);i<=Math.floor((x+n)/side);i++)
  for(let j=Math.floor((z-n)/side);j<=Math.floor((z+n)/side);j++){
    const key=i+'_'+j;
    if(index.has(key))keys.push(key);
  }
 const groups=await Promise.all(keys.map(async key=>{
   const data=cells.get(key)||await tile(key,signal);
   cells.delete(key);cells.set(key,data);
   if(cells.size>15)cells.delete(cells.keys().next().value);
   return data;
 }));
 return {buildings:groups.flatMap(g=>g.buildings),lines:groups.flatMap(g=>g.lines),land:groups.flatMap(g=>g.land)};
}
