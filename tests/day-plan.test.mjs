import test from 'node:test';
import assert from 'node:assert/strict';
import {getTimes} from './vendor/suncalc.js';
await import('../dist/two-cities/city-catalog.js');
await import('../dist/two-cities/day-plan.js');
await import('../dist/two-cities/paired-model.js');
await import('../dist/two-cities/weather-now.js');
const C=globalThis.CityCatalog,D=globalThis.DayPlan,M=globalThis.PairedDay,DAY=86400000,DEC22=Date.UTC(2026,11,22)/DAY;
const idAt=(city,iso)=>C[city].scenes[D.at(city,Date.parse(iso)).index].id;

test('weather and daylight use the same coordinates for every city',()=>{
 for(const city of Object.keys(C)){const url=new URL(WeatherNow.url(city));assert.deepEqual(C[city].point,[Number(url.searchParams.get('latitude')),Number(url.searchParams.get('longitude'))]);}
});
test('sunrise and sunset agree with SunCalc within five minutes all year',()=>{
 for(const city of Object.keys(C).filter(c=>Math.abs(C[c].point[0])<60)){const [lat,lon]=C[city].point;for(let d=0;d<365;d+=5){const day=Date.UTC(2026,0,1)/DAY+d,ours=D.sun(day,[lat,lon]),ref=getTimes(new Date((day+.5-lon/360)*DAY),lat,lon);
  assert.ok(Math.abs(ours.rise-ref.sunrise)<300000&&Math.abs(ours.set-ref.sunset)<300000,city+' day '+d+' '+(ours.set-ref.sunset));}}
});
test('every city covers all 1,440 minutes every day, and shows every scene within the year',()=>{
 for(const city of Object.keys(C)){const met=new Set();for(let d=0;d<430;d++){const plan=D.segments(city,Date.UTC(2026,11,1,12)+d*DAY);assert.equal(plan[0].start,0);assert.equal(plan.at(-1).end,1440);plan.forEach(s=>met.add(s.index));
  plan.forEach((s,i)=>{assert.ok(s.end-s.start>=20,city+' '+d+' '+(s.end-s.start));if(i){assert.equal(s.start,plan[i-1].end);assert.notEqual(s.index,plan[i-1].index);}});}
  assert.equal(met.size,C[city].scenes.length,city);}
});
test('dusk follows the real sun instead of a fixed clock',()=>{
 assert.equal(idAt('london','2026-12-22T15:50:00Z'),'sunset-winter');assert.equal(idAt('london','2026-12-22T17:30:00Z'),'evening-winter');
 assert.equal(idAt('london','2026-06-21T17:30:00Z'),'afternoon');assert.equal(idAt('london','2026-06-21T20:20:00Z'),'sunset');
 assert.equal(idAt('sydney','2026-12-22T09:00:00Z'),'sunset');
});
test('places without a usable sunrise keep the fixed hours',()=>{assert.equal(D.sun(DEC22,[78,15]),null);});
test('a short northern day still follows its own sun',()=>{
 for(const [city,day] of [['fairbanks',Date.UTC(2026,11,24,20)],['ilulissat',Date.UTC(2027,0,25,15)]]){
  const plan=D.segments(city,day),sun=D.sun(Math.floor(day/DAY),C[city].point),clock=new Intl.DateTimeFormat('en-GB',{timeZone:C[city].zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}),local=ms=>clock.format(ms).split(':').reduce((h,m)=>h*60+Number(m),0),name=m=>C[city].scenes[plan.filter(s=>s.start<=m).at(-1).index].id;
  assert.equal(name(local(sun.rise)+20),'morning',city);assert.equal(name(local(sun.set)),'sunset',city);assert.equal(name(local(sun.set)+60),'evening',city);
 }
});
test('the same hour in Taipei alternates between two scenes on neighbouring days',()=>{
 for(const time of ['T23:30:00Z','T01:00:00Z','T04:30:00Z','T13:30:00Z'])assert.notEqual(idAt('taipei','2026-12-22'+time),idAt('taipei','2026-12-23'+time));
});
test('next-scene previews land inside the requested scene for every city and scene',()=>{
 const start=Date.parse('2026-12-22T13:36:00Z');for(const city of Object.keys(C))C[city].scenes.forEach((_,i)=>{const t=M.nextInstant(city,start,i);assert.ok(t>=start);const s=C[city].scenes[i],there=M.minute(city,t);if(s.season)assert.ok(there>=0);else if(D.segments(city,t).some(x=>x.index===i))assert.equal(D.at(city,t).index,i,city+'/'+i);else assert.ok(there>=s.start&&there<s.end,city+'/'+i);});
});
test('random visits show every other city before any comes back, and never the host',()=>{
 for(const host of Object.keys(C)){const others=Object.keys(C).length-1;let seen=[],shown=[];for(let i=0;i<others*2;i++){const next=D.draw(host,seen);seen=next.seen;shown.push(next.city);assert.notEqual(shown[i],shown[i-1]);}
  assert.equal(shown.includes(host),false);assert.equal(new Set(shown.slice(0,others)).size,others);}
 // A city added later is new to everyone, so it turns up next.
 const all=Object.keys(C).filter(c=>!['taipei','rio'].includes(c));assert.equal(D.draw('taipei',all).city,'rio');assert.notEqual(D.draw('taipei',['mars',7]).city,'taipei');
});
test('a period may hold any number of scenes, listed in any order',async()=>{
 const vm=await import('node:vm'),{readFile}=await import('node:fs/promises');
 const times=[[0,300],[300,420],[420,540],[540,720],[720,840],[840,1020],[1020,1140],[1140,1440],[450,480],[480,540],[0,150]],context=vm.createContext({Intl,Date,CityCatalog:{taipei:{zone:'Asia/Taipei',point:[25.04,121.56],scenes:times.map(([start,end],i)=>({id:'s'+i,start,end}))}}});
 vm.runInContext(await readFile(new URL('../dist/two-cities/day-plan.js',import.meta.url),'utf8'),context);const plan=context.DayPlan,breakfast=new Set();
 for(let d=0;d<3;d++){const day=plan.segments('taipei',Date.parse('2026-12-22T00:00:00Z')+d*DAY);assert.equal(day[0].start,0);assert.equal(day.at(-1).end,1440);day.slice(1).forEach((s,i)=>assert.equal(s.start,day[i].end));assert.equal(new Set(day.map(s=>s.index)).size,11);breakfast.add(day[3].index);}
 assert.deepEqual([...breakfast].sort(),[2,8,9]);assert.deepEqual([...plan.byPeriod('taipei')],[0,10,1,2,8,9,3,4,5,6,7]);
});
test('a visitor at a fixed hour meets at least ten different scenes in thirty visits',()=>{
 for(const hour of [7.5,9,12.5,18.5,21.5,23]){const seen=new Set();let past=[];for(let d=0;d<30;d++){const t=Date.UTC(2027,0,4+d)+(hour-8)*3600000;const next=D.draw('taipei',past);past=next.seen;for(const city of ['taipei',next.city])seen.add(city+D.at(city,t).index);}assert.ok(seen.size>=10,hour+': '+seen.size);}
});
test('home is the visitor city when its time zone is painted, otherwise Taipei',()=>{assert.equal(D.home('Europe/London'),'london');assert.equal(D.home('Asia/Taipei'),'taipei');assert.equal(D.home('America/Chicago'),'taipei');});
async function world(cities){
 const vm=await import('node:vm'),{readFile}=await import('node:fs/promises'),context=vm.createContext({Intl,Date,CityCatalog:cities});
 for(const f of ['day-plan','paired-model'])vm.runInContext(await readFile(new URL('../dist/two-cities/'+f+'.js',import.meta.url),'utf8'),context);return context;
}
const HOURS={midnight:[0,300],dawn:[300,420],breakfast:[420,540],morning:[540,720],noon:[720,840],afternoon:[840,1020],sunset:[1020,1140],evening:[1140,1440]};
const paint=(names,extra={})=>names.map(n=>({id:n+(extra.season?'-'+extra.season:''),start:HOURS[n][0],end:HOURS[n][1],kind:'open',...extra})),FOUR=['morning','afternoon','sunset','evening'];
test('a city that starts with four scenes covers the whole day, night with night and day with day',async()=>{
 const {DayPlan:P,PairedDay:N}=await world({bangkok:{zone:'Asia/Bangkok',point:[13.75,100.5],aliases:{has:[],is:[]},scenes:paint(FOUR)},ilulissat:{zone:'America/Nuuk',point:[69.22,-51.1],aliases:{has:[],is:[]},scenes:paint(FOUR)},fairbanks:{zone:'America/Anchorage',point:[64.84,-147.72],aliases:{has:[],is:[]},scenes:paint(FOUR)}});
 for(const city of ['bangkok','ilulissat','fairbanks'])for(let d=0;d<366;d++){const plan=P.segments(city,Date.UTC(2027,0,1,12)+d*DAY);assert.deepEqual([...plan.map(s=>s.index)],[3,0,1,2,3],city+d);assert.equal(plan[0].start,0);assert.equal(plan.at(-1).end,1440);plan.slice(1).forEach((s,i)=>assert.equal(s.start,plan[i].end));}
 for(let i=0;i<4;i++)assert.equal(P.at('bangkok',N.nextInstant('bangkok',Date.parse('2027-01-10T00:00:00Z'),i)).index,i);
});
test('winter scenes replace the leafy ones in season, keep indoor ones, and follow the hemisphere',async()=>{
 const all=Object.keys(HOURS),city=(lat,zone,extra={})=>({zone,point:[lat,10],aliases:{has:[],is:[]},scenes:[...paint(all),...paint(FOUR,{season:'winter'})],...extra}),north=city(48,'Europe/Paris');north.scenes[0].kind='window';
 const {DayPlan:P,PairedDay:N}=await world({north,south:city(-33,'Australia/Sydney'),taipei:city(25,'Asia/Taipei',{evergreen:true})});
 const ids=(c,iso)=>new Set(P.segments(c,Date.parse(iso)).map(s=>({north,south:north,taipei:north})[c].scenes[s.index].id));
 assert.deepEqual([...ids('north','2027-01-10T12:00:00Z')].sort(),['afternoon-winter','evening-winter','midnight','morning-winter','sunset-winter']);
 for(const iso of ['2027-03-05T12:00:00Z','2027-07-10T12:00:00Z'])assert.deepEqual([...ids('north',iso)].sort(),all.toSorted());
 assert.equal(ids('south','2027-01-10T12:00:00Z').has('morning-winter'),false);assert.equal(ids('south','2027-07-10T12:00:00Z').has('morning-winter'),true);
 assert.equal(ids('taipei','2027-01-10T12:00:00Z').size,12);assert.equal(ids('taipei','2027-07-10T12:00:00Z').size,8);
 // A winter scene can still be chosen in July: it is shown at its own hour.
 const july=N.nextInstant('north',Date.parse('2027-07-10T12:00:00Z'),8),minute=N.minute('north',july);assert.ok(minute>=540&&minute<720);
});
test('one or two seasonal scenes never take over the whole day',async()=>{
 const {DayPlan:P}=await world({paris:{zone:'Europe/Paris',point:[48,2],aliases:{has:[],is:[]},scenes:[...paint(Object.keys(HOURS)),...paint(['noon'],{season:'winter'})]}});
 for(let d=0;d<40;d++)assert.equal(new Set(P.segments('paris',Date.UTC(2027,0,1,12)+d*DAY).map(s=>s.index)).size,9);
});
test('New Year scenes come up from two weeks before until the Lantern Festival',async()=>{
 const {DayPlan:P}=await world({taipei:{zone:'Asia/Taipei',point:[25,121.5],evergreen:true,aliases:{has:[],is:[]},scenes:[...paint(Object.keys(HOURS)),...paint(Object.keys(HOURS),{season:'newyear'}),...paint(Object.keys(HOURS),{season:'winter'}),...paint(Object.keys(HOURS))]}});
 const has=iso=>P.segments('taipei',Date.parse(iso+'T04:00:00Z')).some(s=>s.index>7&&s.index<16);
 assert.deepEqual(['2027-01-22','2027-01-23','2027-02-06','2027-02-21','2027-02-22','2028-01-12'].map(has),[false,true,true,true,false,true]);
 for(let d=0;d<30;d++)for(const s of P.segments('taipei',Date.UTC(2027,0,23,4)+d*DAY))assert.ok(s.end-s.start>=20,d+': '+(s.end-s.start));
});
test('feast scenes come up around their day, and on the day itself they do not share their hours',async()=>{
 const feasts=['christmas','yearend','valentine','lantern','dragonboat','midautumn','solstice'],{DayPlan:P}=await world({taipei:{zone:'Asia/Taipei',point:[25,121.5],evergreen:true,aliases:{has:[],is:[]},scenes:[...paint(Object.keys(HOURS)),...paint(['evening'],{season:'winter'}),...feasts.flatMap(season=>paint(['evening'],{season}))]}});
 const evening=iso=>[...P.segments('taipei',Date.parse(iso+'T04:00:00Z'))].map(s=>s.index).filter(i=>i>=7).sort((a,b)=>a-b),at=name=>9+feasts.indexOf(name);
 for(const [name,on,off] of [['christmas',['2026-12-01','2026-12-23','2026-12-28','2027-01-05'],['2026-11-30','2027-01-06']],['yearend',['2026-12-29','2027-01-01'],['2026-12-28','2027-01-02']],['valentine',['2027-02-10'],['2027-02-09','2027-02-15']],['lantern',['2027-02-18','2027-02-21'],['2027-02-17','2027-02-22']],['dragonboat',['2027-06-02','2028-05-27'],['2027-06-10']],['midautumn',['2027-09-11','2027-09-16'],['2027-09-10','2027-09-17']],['solstice',['2026-12-19'],['2026-12-18','2026-12-23']]]){for(const d of on){assert.ok(evening(d).includes(at(name)),name+' '+d);assert.ok(evening(d).length>1,d);}for(const d of off)assert.ok(!evening(d).includes(at(name)),name+' '+d);}
 for(const [day,name] of [['2026-12-24','christmas'],['2026-12-25','christmas'],['2026-12-31','yearend'],['2027-02-14','valentine'],['2027-02-20','lantern'],['2027-06-09','dragonboat'],['2027-09-15','midautumn'],['2026-12-22','solstice']])assert.deepEqual(evening(day),[at(name)],day);
 assert.deepEqual(evening('2027-07-10'),[7]);
});
test('with too many scenes for one dusk they still get their time, and all have a turn',()=>{
 const met=new Set();for(let d=0;d<4;d++){const noon=Date.UTC(2027,1,10+d,4),dusk=D.segments('taipei',noon).filter(s=>/^(sunset|maokong)/.test(C.taipei.scenes[s.index].id));assert.equal(dusk.length,4);dusk.forEach(s=>{assert.ok(s.end-s.start>=20);met.add(C.taipei.scenes[s.index].id);});}
 assert.deepEqual([...met].sort(),['maokong','sunset','sunset-newyear','sunset-valentine','sunset-winter']);assert.equal(idAt('taipei','2027-02-14T17:40:00+08:00'),'sunset-valentine');
});
