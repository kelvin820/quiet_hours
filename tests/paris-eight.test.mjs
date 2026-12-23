import test from 'node:test';
import assert from 'node:assert/strict';
import {access} from 'node:fs/promises';
await import('../dist/paris-eight/scene-model.js');
const D=globalThis.ParisDay;

test('all 1,440 minutes map to exactly one of eight complete time slots',()=>{
  const seen=new Set();
  for(let minute=0;minute<1440;minute++){
    const matches=D.scenes.filter(s=>minute>=s.start&&minute<s.end);
    assert.equal(matches.length,1);assert.equal(D.scenes[D.indexAt(minute)],matches[0]);seen.add(D.indexAt(minute));
  }
  assert.equal(seen.size,8);assert.equal(D.indexAt(1440),0);assert.equal(D.indexAt(-1),7);
});
test('manual next wraps overnight and displays the selected scene time',()=>{
  const selected=D.next(D.create(1300));assert.equal(selected.index,0);assert.equal(selected.mode,'preview');assert.equal(selected.minute,D.middle(0));
});
test('hold preserves the view while the clock crosses midnight; release follows time',()=>{
  const initial=D.hold(D.create(1439));const moved=D.advance(initial,1,301);
  assert.equal(moved.index,7);assert.equal(moved.minute,301);assert.equal(D.hold(moved).index,1);
});
test('next remains usable while held and preserves the chosen new scene',()=>{
  const held=D.hold(D.create(700));const next=D.next(held);const moved=D.advance(next,900,1300);
  assert.equal(next.index,4);assert.equal(next.held,true);assert.equal(moved.index,4);
});
test('tour covers all eight scenes in two minutes; return-live clears a hold',()=>{
  let state=D.tour(D.create(0));const seen=new Set();
  for(let second=0;second<120;second++){seen.add(state.index);state=D.advance(state,1,0);}
  assert.equal(seen.size,8);assert.equal(state.minute,0);assert.equal(D.live(1000).held,false);assert.equal(D.live(1000).index,5);
});
test('Paris local time follows winter, summer, and DST transition',()=>{
  assert.equal(D.parisMinute(new Date('2026-12-12T05:00:00Z')),360);
  assert.equal(D.parisMinute(new Date('2026-07-12T05:00:00Z')),420);
  assert.equal(D.parisMinute(new Date('2026-03-29T00:59:00Z')),119);
  assert.equal(D.parisMinute(new Date('2026-03-29T01:00:00Z')),180);
});
test('every scene has a separate full-size artwork file',async()=>{
  for(const scene of D.scenes)await access(new URL(`../dist/paris-eight/${scene.id}.jpg`,import.meta.url));
});
