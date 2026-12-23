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
 for(const city of Object.keys(C)){const [lat,lon]=C[city].point;for(let d=0;d<365;d+=5){const day=Date.UTC(2026,0,1)/DAY+d,ours=D.sun(day,[lat,lon]),ref=getTimes(new Date((day+.5-lon/360)*DAY),lat,lon);
  assert.ok(Math.abs(ours.rise-ref.sunrise)<300000&&Math.abs(ours.set-ref.sunset)<300000,city+' day '+d+' '+(ours.set-ref.sunset));}}
});
test('every city covers all 1,440 minutes with every scene, every day of the year',()=>{
 for(const city of Object.keys(C))for(let d=0;d<366;d++){const plan=D.segments(city,Date.UTC(2026,0,1,12)+d*DAY);assert.equal(plan[0].start,0);assert.equal(plan.at(-1).end,1440);assert.equal(new Set(plan.map(s=>s.index)).size,C[city].scenes.length);
  plan.forEach((s,i)=>{assert.ok(s.end-s.start>=20,city+' '+d+' '+(s.end-s.start));if(i)assert.equal(s.start,plan[i-1].end);});}
});
test('dusk follows the real sun instead of a fixed clock',()=>{
 assert.equal(idAt('london','2026-12-22T15:50:00Z'),'sunset');assert.equal(idAt('london','2026-12-22T17:30:00Z'),'evening');
 assert.equal(idAt('london','2026-06-21T17:30:00Z'),'afternoon');assert.equal(idAt('london','2026-06-21T20:20:00Z'),'sunset');
 assert.equal(idAt('sydney','2026-12-22T09:00:00Z'),'sunset');
});
test('places without a usable sunrise keep the fixed hours',()=>{assert.equal(D.sun(DEC22,[78,15]),null);});
test('the same hour in Taipei alternates between two scenes on neighbouring days',()=>{
 for(const time of ['T23:30:00Z','T01:00:00Z','T04:30:00Z','T13:30:00Z'])assert.notEqual(idAt('taipei','2026-12-22'+time),idAt('taipei','2026-12-23'+time));
});
test('next-scene previews land inside the requested scene for every city and scene',()=>{
 const start=Date.parse('2026-12-22T13:36:00Z');for(const city of Object.keys(C))C[city].scenes.forEach((_,i)=>{const t=M.nextInstant(city,start,i);assert.ok(t>=start);assert.equal(D.at(city,t).index,i,city+'/'+i);});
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
