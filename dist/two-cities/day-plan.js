/* Which scene belongs to which local minute, and which city is today's window.
   Dawn and dusk follow the real sun; everything between them follows the clock. */
globalThis.DayPlan=(()=>{
 const C=CityCatalog,DAY=86400000,RAD=Math.PI/180;
 const FIXED=[0,300,420,540,720,840,1020,1140,1440],SHORTEST=20;
 // Neighbouring days are far apart in place and light. Append new cities at the end.
 const ROTATION=['shanghai','paris','sf','kyoto','london','istanbul','sydney','nyc','venice','taipei'];
 const formatters={},days=new Map(),recent=new Map();
 function local(city,instant){
  const f=formatters[city]??=new Intl.DateTimeFormat('en-GB',{timeZone:C[city].zone,year:'numeric',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
  const p=Object.fromEntries(f.formatToParts(new Date(instant)).map(x=>[x.type,Number(x.value)]));
  return {day:Date.UTC(p.year,p.month-1,p.day)/DAY,minute:p.hour*60+p.minute+p.second/60};
 }
 // Standard sunrise equation (within about three minutes for these cities).
 function sun(day,[lat,lon]){
  const lw=-lon*RAD/(2*Math.PI),n=Math.round(day+.5-lon/360-10957.5-.0009-lw);
  const near=.0009+lw+n,M=(357.5291+.98560028*near)*RAD,L=M+(1.9148*Math.sin(M)+.02*Math.sin(2*M)+.0003*Math.sin(3*M)+282.9372)*RAD;
  const noon=near+.0053*Math.sin(M)-.0069*Math.sin(2*L),dec=Math.asin(Math.sin(23.4397*RAD)*Math.sin(L));
  const cos=(Math.sin(-.833*RAD)-Math.sin(lat*RAD)*Math.sin(dec))/(Math.cos(lat*RAD)*Math.cos(dec));
  if(Math.abs(cos)>1)return null;
  const half=Math.acos(cos)/(2*Math.PI),instant=d=>(d+10957.5)*DAY;return {rise:instant(noon-half),set:instant(noon+half)};
 }
 function cuts(city,day){
  const s=sun(day,C[city].point);if(!s)return FIXED;
  const rise=Math.round(local(city,s.rise).minute),set=Math.round(local(city,s.set).minute),dawnEnd=rise+45;
  const edges=[0,rise-45,dawnEnd,Math.max(540,dawnEnd+45),720,840,set-60,set+30,1440];
  return edges.slice(1).every((v,i)=>v-edges[i]>=SHORTEST)?edges:FIXED;
 }
 function forDay(city,day){
  const key=city+day;if(days.has(key))return days.get(key);
  const edges=cuts(city,day),per=C[city].scenes.length/8,plan=[];
  // A city with two scenes per period swaps their order daily, so the same hour
  // shows a different scene tomorrow while a whole day still contains them all.
  for(let slot=0;slot<8;slot++)for(let part=0;part<per;part++){
   const cut=n=>Math.round(edges[slot]+(edges[slot+1]-edges[slot])*n/per);
   plan.push(Object.freeze({index:slot*per+(part+day)%per,start:cut(part),end:cut(part+1)}));
  }
  if(days.size>40)days.clear();days.set(key,Object.freeze(plan));return days.get(key);
 }
 const has=(city,count)=>Boolean(C[city])&&(count===undefined||C[city].scenes.length===count);
 function segments(city,instant){
  const minute=Math.floor(instant/60000),last=recent.get(city);if(last?.minute===minute)return last.plan;
  const plan=forDay(city,local(city,instant).day);recent.set(city,{minute,plan});return plan;
 }
 function at(city,instant){const now=local(city,instant),s=forDay(city,now.day).find(v=>now.minute>=v.start&&now.minute<v.end);return {...s,minute:now.minute};}
 // The visitor's own calendar day, so the window changes at their midnight.
 const calendarDay=(date=new Date())=>Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/DAY;
 function guest(host,day=calendarDay()){const others=ROTATION.filter(c=>c!==host);return others[((day%others.length)+others.length)%others.length];}
 const home=(zone=Intl.DateTimeFormat().resolvedOptions().timeZone)=>Object.keys(C).find(c=>C[c].zone===zone)||'taipei';
 return Object.freeze({ROTATION,FIXED,has,sun,segments,at,calendarDay,guest,home});
})();
