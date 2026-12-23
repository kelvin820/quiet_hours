/* Which scene belongs to which local minute, and which city the changing window shows.
   Dawn and dusk follow the real sun; everything between them follows the clock. */
globalThis.DayPlan=(()=>{
 const C=CityCatalog,DAY=86400000,RAD=Math.PI/180;
 const FIXED=[0,300,420,540,720,840,1020,1140,1440],SHORTEST=20;
 // Scenes by period. A period may hold any number of them, in any order in the file.
 const PERIODS=Object.fromEntries(Object.entries(C).map(([city,{scenes}])=>[city,FIXED.slice(1).map((end,slot)=>scenes.flatMap((s,i)=>s.start>=FIXED[slot]&&s.start<end?[i]:[]))]));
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
 // Whether the sun is up at a given moment; null where it never rises or sets that day.
 function daylight(city,instant){const s=sun(local(city,instant).day,C[city].point);return s&&instant>=s.rise&&instant<s.set;}
 function cuts(city,day){
  const s=sun(day,C[city].point);if(!s)return FIXED;
  const rise=Math.round(local(city,s.rise).minute),set=Math.round(local(city,s.set).minute),dawnEnd=rise+45;
  const edges=[0,rise-45,dawnEnd,Math.max(540,dawnEnd+45),720,840,set-60,set+30,1440];
  return edges.slice(1).every((v,i)=>v-edges[i]>=SHORTEST)?edges:FIXED;
 }
 function forDay(city,day){
  const key=city+day;if(days.has(key))return days.get(key);
  const edges=cuts(city,day),plan=[];
  // Scenes that share a period take turns daily, so the same hour shows a
  // different scene tomorrow while a whole day still contains them all.
  PERIODS[city].forEach((list,slot)=>list.forEach((_,part)=>{
   const cut=n=>Math.round(edges[slot]+(edges[slot+1]-edges[slot])*n/list.length);
   plan.push(Object.freeze({index:list[(part+day)%list.length],start:cut(part),end:cut(part+1)}));
  }));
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
 // A random city for every visit. None comes back before the others have been seen,
 // so a newly added city turns up soon.
 function draw(host,seen=[],random=Math.random){
  const others=Object.keys(C).filter(c=>c!==host);let past=seen.filter(c=>C[c]),fresh=others.filter(c=>!past.includes(c));
  if(!fresh.length){past=past.slice(-1);fresh=others.filter(c=>c!==past[0]);}
  const city=fresh[Math.floor(random()*fresh.length)];return {city,seen:[...past,city]};
 }
 const SEEN='quiet-hours.seen-cities.v1';
 function guest(host){let seen=[];try{const saved=JSON.parse(localStorage.getItem(SEEN));if(Array.isArray(saved))seen=saved;}catch{}
  const next=draw(host,seen);try{localStorage.setItem(SEEN,JSON.stringify(next.seen));}catch{}return next.city;}
 const home=(zone=Intl.DateTimeFormat().resolvedOptions().timeZone)=>Object.keys(C).find(c=>C[c].zone===zone)||'taipei';
 return Object.freeze({FIXED,has,sun,daylight,segments,at,calendarDay,byPeriod:city=>PERIODS[city].flat(),draw,guest,home});
})();
