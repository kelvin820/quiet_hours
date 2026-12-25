/* Which scene belongs to which local minute, and which city the changing window shows.
   Dawn and dusk follow the real sun; everything between them follows the clock. */
globalThis.DayPlan=(()=>{
 const C=CityCatalog,DAY=86400000,RAD=Math.PI/180;
 const FIXED=[0,300,420,540,720,840,1020,1140,1440],SHORTEST=20;
 // Scenes by period. A period may hold any number of them, in any order in the file.
 const PERIODS=Object.fromEntries(Object.entries(C).map(([city,{scenes}])=>[city,FIXED.slice(1).map((end,slot)=>scenes.flatMap((s,i)=>s.start>=FIXED[slot]&&s.start<end?[i]:[]))]));
 // Scenes painted for a season ("season" in the city file) only come up in that season.
 // A set of four or more takes the place of the leafy outdoor scenes; fewer, or an evergreen city, share the day with them.
 const NAMES={spring:'春',summer:'夏',autumn:'秋',winter:'冬',newyear:'過年',christmas:'聖誕',yearend:'跨年',valentine:'情人節',lantern:'元宵',dragonboat:'端午',midautumn:'中秋',solstice:'冬至'},ORDER=['winter','spring','summer','autumn'];
 const NEW_YEAR={2027:[1,6],2028:[0,26],2029:[1,13],2030:[1,3],2031:[0,23],2032:[1,11]};
 // Written out, because browsers' own lunar calendars miss new moons close to midnight (2027 and 2030).
 const DRAGON_BOAT={2027:[5,9],2028:[4,28],2029:[5,16],2030:[5,5],2031:[5,24],2032:[5,12]},MID_AUTUMN={2027:[8,15],2028:[9,3],2029:[8,22],2030:[8,12],2031:[9,1],2032:[8,19]};
 // Each feast: its day, the days around it on which its scenes come up, and the days that belong to them alone.
 const FEASTS={newyear:[NEW_YEAR,-14,15,-1,2],lantern:[NEW_YEAR,12,15,14,14],christmas:[[11,25],-24,11,-1,0],yearend:[[0,1],-3,0,-1,-1],valentine:[[1,14],-4,0,0,0],dragonboat:[DRAGON_BOAT,-7,0,0,0],midautumn:[MID_AUTUMN,-4,1,0,0],solstice:[[11,22],-3,0,-1,0]};
 function feasts(day){
  const year=new Date(day*DAY).getUTCFullYear(),away=when=>[year-1,year,year+1].map(y=>[y,Array.isArray(when)?when:when[y]]).filter(v=>v[1]).map(([y,date])=>day-Date.UTC(y,...date)/DAY);
  return Object.entries(FEASTS).flatMap(([key,[when,from,to,first,last]])=>{const d=away(when).find(n=>n>=from&&n<=to);return d===undefined?[]:[{key,main:d>=first&&d<=last}];});
 }
 function seasons(city,day){
  const turn=C[city].point[0]<0?2:0;
  return [ORDER[(Math.floor((new Date(day*DAY).getUTCMonth()+1)%12/3)+turn)%4],...feasts(day).map(f=>f.key)];
 }
 // A city may start with a few scenes: an empty period borrows from the one whose light is closest.
 const BORROW=[[7,1,6],[2,3,0],[3,1,4],[2,4,5],[5,3,2],[4,3,6],[5,7,4],[0,6,5]];
 function scenesFor(city,day){
  const now=seasons(city,day),{scenes,evergreen}=C[city],dressed=!evergreen&&scenes.filter(s=>now.includes(s.season)).length>=4;
  const own=PERIODS[city].map(list=>list.filter(i=>scenes[i].season?now.includes(scenes[i].season):!dressed||scenes[i].kind==='window'));
  // On the day itself its own scenes do not share their hours.
  const today=feasts(day).filter(f=>f.main).map(f=>f.key);own.forEach((list,slot)=>{const mine=list.filter(i=>today.includes(scenes[i].season));if(mine.length)own[slot]=mine;});
  return own.map((list,slot)=>list.length?list:BORROW[slot].concat(own.map((_,n)=>n)).map(n=>own[n]).find(l=>l.length)||[]);
 }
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
  const fits=list=>list.slice(1).every((v,i)=>v-list[i]>=SHORTEST);if(fits(edges))return edges;
  // On a short northern day the hours between dawn and dusk are shared out evenly.
  const daytime=set-60-dawnEnd,short=[0,rise-45,...[0,1,2,3,4].map(n=>dawnEnd+Math.round(daytime*n/4)),set+30,1440];
  return fits(short)?short:FIXED;
 }
 function forDay(city,day){
  const key=city+day;if(days.has(key))return days.get(key);
  const edges=cuts(city,day),plan=[];
  // Scenes that share a period take turns daily, so the same hour shows a
  // different scene tomorrow while a whole day still contains them all. Where
  // that would leave under 20 minutes each, one of them waits until tomorrow.
  scenesFor(city,day).forEach((list,slot)=>{
   const span=edges[slot+1]-edges[slot],parts=Math.max(1,Math.min(list.length,Math.floor(span/20))),cut=n=>Math.round(edges[slot]+span*n/parts);
   for(let part=0;part<parts;part++){
    const index=list[(part+day)%list.length],last=plan.at(-1);
    if(last?.index===index)last.end=cut(part+1);else plan.push({index,start:cut(part),end:cut(part+1)});
   }
  });
  if(days.size>40)days.clear();plan.forEach(Object.freeze);days.set(key,Object.freeze(plan));return days.get(key);
 }
 const dayIn=(city,instant)=>local(city,instant).day;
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
 return Object.freeze({FIXED,has,sun,dayIn,daylight,segments,at,seasons,seasonName:key=>NAMES[key]||'',calendarDay,byPeriod:city=>PERIODS[city].flat(),draw,guest,home});
})();
