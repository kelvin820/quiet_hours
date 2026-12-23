import test from 'node:test';
import assert from 'node:assert/strict';
import {access} from 'node:fs/promises';
await import('../dist/taipei-eight/scene-model.js');
await import('../dist/two-cities/city-catalog.js');
await import('../dist/two-cities/paired-model.js');
const T=globalThis.CityDay,P=globalThis.PairedDay;

test('Taipei eight slots cover every minute exactly once and wrap midnight',()=>{
  const seen=new Set();for(let m=0;m<1440;m++){const candidates=T.scenes.filter(s=>m>=s.start&&m<s.end);assert.equal(candidates.length,1);assert.equal(T.scenes[T.indexAt(m)],candidates[0]);seen.add(T.indexAt(m));}assert.equal(seen.size,8);assert.equal(T.indexAt(1440),0);assert.equal(T.indexAt(-1),7);
});
test('Taipei stays UTC+8 in winter and summer and handles the next calendar day',()=>{
  assert.equal(T.localMinute(new Date('2026-12-13T01:00:00Z')),540);assert.equal(T.localMinute(new Date('2026-07-13T01:00:00Z')),540);assert.equal(T.localMinute(new Date('2026-12-13T18:00:00Z')),120);
});
test('Taipei hold and manual next work independently of the weather clock',()=>{
  const held=T.hold(T.create(400)),moved=T.advance(held,1,1200);assert.equal(moved.index,1);assert.equal(moved.minute,1200);assert.equal(T.hold(moved).index,7);assert.equal(T.next(held).index,2);assert.equal(T.next(held).held,true);
});
test('paired time difference changes with Paris DST, not Taipei',()=>{
  assert.equal(P.difference(Date.parse('2026-12-13T10:00:00Z')),7);assert.equal(P.difference(Date.parse('2026-07-13T10:00:00Z')),6);
});
test('next scene moves both cities to the same absolute instant',()=>{
  const instant=P.nextInstant('paris',Date.parse('2026-12-13T10:00:00Z'),4);assert.equal(instant,Date.parse('2026-12-13T12:00:00Z'));assert.equal(P.minute('paris',instant),780);assert.equal(P.minute('taipei',instant),1200);assert.equal(P.indexAt(P.minute('taipei',instant)),7);
});
test('paired preview resolves a missing Paris local time on spring DST day',()=>{
  const instant=P.nextInstant('paris',Date.parse('2026-03-28T22:30:00Z'),0);assert.equal(instant,Date.parse('2026-03-29T01:00:00Z'));assert.equal(P.minute('paris',instant),180);
});
test('two-minute shared tour reaches all eight scenes in each city without clock drift',()=>{
  let instant=Date.parse('2026-12-13T00:00:00Z');const seen={paris:new Set(),taipei:new Set()};
  for(let i=0;i<120;i++){for(const city of ['paris','taipei'])seen[city].add(P.indexAt(P.minute(city,instant)));assert.equal(P.difference(instant),7);instant=P.advance(instant,1,'tour',0);}
  assert.equal(seen.paris.size,8);assert.equal(seen.taipei.size,8);assert.equal(instant,Date.parse('2026-12-14T00:00:00Z'));
});
test('return-live uses the current instant and rejects invalid preview targets',()=>{
  assert.equal(P.advance(1,10,'live',12345),12345);assert.throws(()=>P.nextInstant('unknown',0,0),RangeError);assert.throws(()=>P.nextInstant('taipei',0,CityCatalog.taipei.scenes.length),RangeError);
});
test('all Taipei scenes have their own artwork and weather masks',async()=>{
  for(const scene of T.scenes){assert.ok(T.masks[scene.id].rain.length);await access(new URL(`../dist/taipei-eight/${scene.id}.jpg`,import.meta.url));}
});
