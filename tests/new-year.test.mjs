// New Year's Eve from city to city: the route, the words, the scene and what is drawn.
import test from 'node:test';
import assert from 'node:assert/strict';
for(const f of ['dist/two-cities/city-catalog.js','dist/paris-eight/portrait-art.js','dist/two-cities/day-plan.js','dist/two-cities/paired-model.js','src/new-year.js'])await import('../'+f);
const at=iso=>Date.parse(iso),HOUR=3600000,N=NewYear;

test('the year begins at local midnight in every city, summer time included',()=>{
 for(const year of [2027,2028,2030])for(const [city,{zone}] of Object.entries(CityCatalog)){const m=N.midnight(city,year),f=new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}),say=t=>f.format(t);assert.match(say(m),new RegExp('^'+year+'.*00:00:00'),city);assert.match(say(m-1000),new RegExp('^'+(year-1)+'.*23:59:59'),city);}
 assert.equal(N.midnight('taipei',2027),at('2026-12-31T16:00:00Z'));assert.equal(N.midnight('queenstown',2027),at('2026-12-31T11:00:00Z'));
});
test('the route holds every city once, in order, and the relay moves on after each midnight',()=>{
 const stops=N.route(2027);assert.equal(stops.length,23);assert.deepEqual(stops.flatMap(s=>s.cities).sort(),Object.keys(CityCatalog).sort());stops.slice(1).forEach((s,i)=>assert.ok(s.at>stops[i].at));assert.equal(stops[0].cities[0],'queenstown');assert.equal(stops.at(-1).cities[0],'pagopago');
 const say=iso=>{const r=N.relay(at(iso));return r&&[r.passed,r.here?.cities[0]??null,r.next?.cities[0]??null,r.show.cities[0]];};
 assert.equal(say('2026-12-30T22:59:00Z'),null);assert.deepEqual(say('2026-12-31T02:00:00Z'),[0,null,'queenstown','queenstown']);assert.deepEqual(say('2026-12-31T11:05:00Z'),[1,'queenstown','sydney','queenstown']);assert.deepEqual(say('2026-12-31T11:16:00Z'),[1,null,'sydney','sydney']);assert.deepEqual(say('2027-01-01T11:30:00Z'),[23,null,null,'pagopago']);assert.equal(say('2027-01-01T12:00:00Z'),null);assert.equal(say('2027-06-01T00:00:00Z'),null);
 assert.equal(N.near(at('2026-12-24T00:00:00Z')),true);assert.equal(N.near(at('2026-12-20T00:00:00Z')),false);assert.equal(N.near(at('2027-01-02T00:00:00Z')),false);
});
test('the last hour is counted down, the last ten seconds large, then the year and the city',()=>{
 const m=N.midnight('taipei',2027),say=s=>N.words('taipei',m+s*1000);assert.equal(say(-3601),null);assert.equal(say(-3600).title,'再過 60 分鐘，就是 2027');assert.equal(say(-61).title,'再過 2 分鐘，就是 2027');assert.deepEqual(say(-60),{title:'再過 60 秒，就是 2027'});assert.equal(say(-10).big,'10');assert.equal(say(-.2).big,'1');assert.deepEqual([say(0).big,say(0).note],['2027','臺北，新年快樂']);assert.equal(say(20).big,undefined);assert.equal(say(20).title,'2027 的第一個夜晚');assert.equal(say(1801),null);
 assert.equal(N.words('taipei',at('2026-07-01T16:00:00Z')),null);assert.equal(N.words('kyoto',N.midnight('kyoto',2027)+60000).title,N.QUIET.kyoto);
});
test('around midnight each city shows a night painting, only then',()=>{
 for(const city of Object.keys(CityCatalog)){const m=N.midnight(city,2027),i=N.scene(city,m);assert.equal(CityCatalog[city].scenes[i]?.light,'night',city);assert.equal(N.scene(city,m-9*60000),i);assert.equal(N.scene(city,m-11*60000),null);assert.equal(N.scene(city,m+31*60000),null);assert.equal(N.scene(city,m+48*HOUR),null);}
});
test('the same second draws the same fireworks; quiet places have none; bursts stay calm to look at',()=>{
 const drawn=(city,t)=>{const calls=[],gradient={addColorStop(){}};const ctx=new Proxy({},{get:(_,k)=>k==='createRadialGradient'||k==='createLinearGradient'?(...a)=>{calls.push(k);return gradient;}:(...a)=>{calls.push([k,...a.filter(Number.isFinite).map(n=>+n.toFixed(3))]);},set:()=>true});const layer={width:0,height:0,getContext:()=>ctx};
  globalThis.document={createElement:()=>layer};const found={layer:{},w:300,h:340,spots:[[.5,.2],[.6,.1],[.4,.15]],size:.1};N.paint(ctx,city,t,found,0,0,300,340);delete globalThis.document;return calls;};
 assert.deepEqual(drawn('taipei',5.2),drawn('taipei',5.2));assert.notDeepEqual(drawn('taipei',5.2),drawn('paris',5.2));assert.ok(drawn('taipei',5.2).filter(c=>c[0]==='lineTo').length>40);assert.ok(drawn('kyoto',.5).filter(c=>c[0]==='lineTo').length<=1);assert.deepEqual(drawn('taipei',-1),[]);assert.deepEqual(drawn('taipei',N.SHOW+3),[]);
 // Fewer than three flashes in any second, for people sensitive to flicker.
 for(const t of [0,100,400])assert.ok(1/N.every(t)<3);
});
