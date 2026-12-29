// Reviewed 28 Dec 2026. Keep approved works, media, spatial anchors and independent scenarios distinct.
const grid=['CEA · historical grid factor, FY 2023–24','https://www.cea.nic.in/api/dashboardReports/view-pdf/en/4c0eaafa-6b07-4c02-9b97-8eee7fd5cd8f#page=28'];
export const records={
 port:{
   name:'Port freight flyover',stage:'Approved',date:'11 Aug 2026',scope:'Internal corridor',amount:'₹334.89 cr',facts:[['3.584 km','Elevated road'],['9','Rail crossings']],
   summary:'A direct link from Convent Junction to the docks would separate lorries from freight trains. The ministry reports about 18 gate closures a day.',
   model:'Typical crossing at a nearby stop. Deck and tracks are illustrative. No issued alignment or structural drawings verified.',
   question:'Could a different concrete mix cut emissions at the same strength and coastal durability?',
   check:'Obtain the deck and pier quantities, approved mix designs, chloride limits and comparable delivered quotes.',
   sources:[['11 Aug 2026 · Ministry of Ports approval','https://www.pib.gov.in/PressReleasePage.aspx?PRID=2297902&lang=1&reg=1'],['Convent Junction · nearby stop','https://www.openstreetmap.org/node/11726451627']],
   trial:'Concrete delivery',unit:'m³',values:[1000,8500,8350,350,315,0,0,5,100]
 },
 rail:{
   name:'Visakhapatnam Junction',stage:'Yard approved',date:'30 Jul 2026',scope:'Yard works only',amount:'₹299 cr',facts:[['6 more','Platforms'],['6 more','Rail lines']],
   summary:'The approved yard scheme also widens six platforms. The façade shown here draws on an earlier public design for the station.',
   model:'Architectural interpretation of the 2022 façade concept with a concourse. The yard approval does not confirm this building design or cost.',
   question:'Can a steel supplier meet the same specification with a smaller carbon footprint?',
   check:'Verify the structural steel schedule, grades, mill declarations, freight and installation scope separately from the station building.',
   sources:[['30 Jul 2026 · Railways yard scope','https://www.pib.gov.in/PressReleaseIframePage.aspx?PRID=2291953&lang=2&reg=48'],['2022 · ministry concept via The News Minute','https://www.thenewsminute.com/andhra-pradesh/visakhapatnam-railway-station-be-revamped-cost-rs-393-crore-165735'],['Station point · OpenStreetMap','https://www.openstreetmap.org/node/600807132']],
   trial:'Steel supply',unit:'t',values:[100,66000,67500,2200,1650,0,0,5,100]
 },
 hill:{
   name:'Kailasagiri ropeway',stage:'Award reported',date:'22 Dec 2026',scope:'Reported PPP',amount:'₹50 cr',facts:[['1.25 km','Proposed line'],['3','Terminals']],
   summary:'The reported package covers a new ropeway and a possible luge ride, subject to feasibility. The reported amount excludes land.',
   model:'One illustrative span at the park reference. The line, terminal, cabins and movement are schematic. No route or final design verified.',
   question:'How much power could a more efficient drive save for the same passenger service?',
   check:'Ask for the operating hours, passenger load, metered baseline, maintenance needs and drive supplier guarantees.',
   sources:[['22 Dec 2026 · reported award and scope','https://www.newindianexpress.com/states/andhra-pradesh/2026/Dec/22/andhras-kailasagiri-to-get-new-125-km-ropeway-luge-gravity-ride-under-rs-50-crore-project'],['District · hill park','https://visakhapatnam.ap.gov.in/tourist-place/kailasagiri/'],['Reference point · park centre','https://en.wikipedia.org/wiki/Kailasagiri'],grid],
   trial:'Drive efficiency',unit:'kWh',values:[300000,8,.727,8,0,0,5,5]
 },
 air:{
   name:'Bhogapuram airport',stage:'Operating',date:'17 Aug 2026',scope:'PPP investment',amount:'> ₹5,640 cr',facts:[['6 million','Annual capacity'],['5 MW','Solar plant']],
   summary:'The terminal began commercial operations in August. The useful comparison now is purchased electricity against the planning estimate.',
   model:'Interpretation based on operator imagery and the October 2026 investor update. Dimensions, apron layout and aircraft are illustrative.',
   question:'What would lower grid demand mean for the annual power bill?',
   check:'Reconcile actual meter bills, solar generation and passenger volumes. Separate fixed charges, tenant recovery and retrofit costs.',
   sources:[['Aug 2026 · ministry opening brief','https://www.pib.gov.in/PressReleasePage.aspx?PRID=2292165&lang=1&reg=1'],['Oct 2026 · GMR opening dates and photo p.46','https://nsearchives.nseindia.in/corporate/GMRINFRA_28102026223406_Investor_Presentation.pdf#page=35'],['Terminal · operator imagery','https://www.asrivizagairport.com/about'],['AERA p.205 · consultation, table 106','https://www.aera.gov.in/uploads/topics/17951853934726.pdf#page=205'],['AERA p.256 · revised combined utilities','https://www.aera.gov.in/uploads/topics/17951853934726.pdf#page=256'],grid,['Terminal · OpenStreetMap','https://www.openstreetmap.org/way/1433987826']],
   trial:'Grid electricity',unit:'kWh',values:[22394325,7.93,.727,5,0,0,5,5]
 }
};
export const limits='Independent examples only. No credit revenue, verified savings, contractual price or project material takeoff. Costs in constant rupees. Carbon is undiscounted.';
export function explanation(id){
 return (id==='air'?'Initial grid use and unit price are FY 2027–28 consultation inputs from AERA table 106. Final combined utility estimates changed. These are neither bills nor a final tariff. ':'Quantities, unit rates and option changes are examples. ')+
 (records[id].unit==='kWh'?'Initial factor uses India’s historical 2023–24 average of 0.727 kg CO₂/kWh as a fixed proxy. Excludes fixed charges and embodied emissions of equipment.':'Both example factors cover production and delivery only. Compare an equivalent specification and service life. Maintenance entries affect cost only.')+' '+limits;
}
// No defaulting absent inputs to zero. Annual flows at year end. Material purchase at year zero.
export function fields(id){
 const {unit,values}=records[id],power=unit==='kWh';
 const list=power?[['Annual grid use · kWh',1e10],['Variable ₹/kWh',1000],['kg CO₂/kWh',10],['Use reduction · %',100]]:
 [['Test quantity · '+unit,1e7],['Base ₹/'+unit,1e7],['Option ₹/'+unit,1e7],['Base kg CO₂e/'+unit,1e6],['Option kg CO₂e/'+unit,1e6]];
 list.push(['Extra upfront ₹',1e11],['Extra upkeep ₹/yr',1e10],['Real discount · %',100]);
 if(power)list.push(['Years',40]);
 else list.push(['Share changed · %',100],['Years of upkeep',40]);
 return list.map(([label,max],i)=>({label,max,initial:values[i]??5,integer:label.startsWith('Years')}));
}
export function compare(id,input){
 const meta=fields(id);
 if(input.length!==meta.length||meta.some(({max,integer},i)=>{
   const n=Number(input[i]);
   return !['string','number'].includes(typeof input[i])||String(input[i]).trim()===''||!Number.isFinite(n)||n<0||n>max||((integer||i===0)&&n===0)||(integer&&!Number.isInteger(n));
 }))return null;
 const a=input.map(Number),power=records[id].unit==='kWh',i=power?4:5;
 const [extra,annual,discount]=a.slice(i),years=a[power?7:9],share=a[power?3:8]/100;
 const annuity=Array.from({length:years},(_,y)=>1/(1+discount/100)**(y+1)).reduce((a,b)=>a+b,0);
 const quantity=a[0]*share,baseCost=a[0]*a[1],gross=quantity*(power?a[1]:a[1]-a[2]);
 const baseT=a[0]*a[power?2:3]/1000,deltaT=quantity*(power?a[2]:a[3]-a[4])/1000;
 const net=gross*(power?annuity:1)-extra-annual*annuity;
 return {changedQuantity:quantity,quantityUnit:records[id].unit,period:power?'per year':'delivery',gas:power?'CO₂':'CO₂e',
   baseCostINR:baseCost,optionCostINR:baseCost-gross,baseTonnes:baseT,optionTonnes:baseT-deltaT,
   grossDifferenceINR:gross,avoidedTonnes:deltaT,years,netPresentDifferenceINR:net,
   totalAvoidedTonnes:deltaT*(power?years:1)};
}
