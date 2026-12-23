import test from 'node:test';
import assert from 'node:assert/strict';
await import('../dist/two-cities/city-catalog.js');
await import('../dist/two-cities/weather-now.js');
const W=WeatherNow,base=Date.parse('2026-12-14T00:00:00Z');
const body=(code=3)=>({current:{time:base/1000,temperature_2m:18.5,weather_code:code,cloud_cover:100,is_day:1}});
const memory=()=>{const m=new Map();return {getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v)};};
test('WMO rain, snow, fog and night clear conditions are not confused',()=>{
 assert.equal(W.describe(0,false).label,'晴夜');for(const c of [51,61,65,80,95,99])assert.equal(W.describe(c).effect,'rain');for(const c of [45,48])assert.equal(W.describe(c).effect,'fog');for(const c of [71,73,75,77,85,86])assert.equal(W.describe(c).effect,'snow');assert.equal(W.describe(71).label,'下雪');assert.throws(()=>W.describe(999));
});
test('current weather response rejects missing, stale and implausible fields',()=>{
 assert.equal(W.parse(body(),base).temperature,18.5);assert.throws(()=>W.parse({current:{...body().current,temperature_2m:null}},base));assert.throws(()=>W.parse(body(),base+W.MAX_AGE+1));assert.throws(()=>W.parse({current:{...body().current,cloud_cover:101}},base));
});
test('weather cache avoids duplicate calls and failed refresh is explicitly stale',async()=>{
 const storage=memory();let calls=0,now=base;const fetcher=async()=>{calls++;return {ok:true,json:async()=>body(61)};};
 const first=await W.load('taipei',{fetcher,storage,now:()=>now});assert.equal(first.stale,false);assert.equal(first.code,61);
 await W.load('taipei',{fetcher,storage,now:()=>now});assert.equal(calls,1);
 now+=W.TTL+1;const old=await W.load('taipei',{fetcher:async()=>{throw Error('offline');},storage,now:()=>now});assert.equal(old.stale,true);assert.equal(old.temperature,18.5);
 now=base+W.MAX_AGE+1;await assert.rejects(W.load('taipei',{fetcher:async()=>{throw Error('offline');},storage,now:()=>now}));
});
test('a fresh response replaces stale cache and cities never share weather',async()=>{
 const storage=memory();let now=base;await W.load('sf',{storage,now:()=>now,fetcher:async()=>({ok:true,json:async()=>body(0)})});now+=W.TTL+1;
 const newer=await W.load('sf',{storage,now:()=>now,fetcher:async()=>({ok:true,json:async()=>({current:{...body(63).current,time:now/1000}})})});assert.equal(newer.code,63);assert.equal(newer.stale,false);
 const paris=await W.load('paris',{storage,now:()=>now,fetcher:async()=>({ok:true,json:async()=>({current:{...body(3).current,time:now/1000}})})});assert.equal(paris.code,3);assert.throws(()=>W.url('unknown'));
});

test('weather icons distinguish day/night, drizzle, storms, snow and missing data',()=>{
 const groups={sun:[0],'partly-day':[1,2],cloud:[3],fog:[45,48],drizzle:[51,53,55,56,57],rain:[61,63,65,66,67,80,81,82],thunder:[95,96,99],snow:[71,73,75,77,85,86]};
 for(const [icon,codes] of Object.entries(groups))for(const code of codes){assert.equal(W.describe(code,true).icon,icon);assert.match(W.icon(icon),new RegExp('data-icon="'+icon+'"'));}
 assert.equal(W.describe(0,false).icon,'moon');for(const code of [1,2])assert.equal(W.describe(code,false).icon,'partly-night');
 assert.match(W.icon('<script>'),/data-icon="unavailable"/);assert.doesNotMatch(W.icon('<script>'),/<script>/);
});
