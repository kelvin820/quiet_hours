import test from 'node:test';
import assert from 'node:assert/strict';
await import('../dist/two-cities/city-catalog.js');
await import('../dist/two-cities/city-model.js');
await import('../dist/two-cities/paired-model.js');
const C=globalThis.CityCatalog,M=globalThis.PairedDay;
test('Taipei has sixteen scenes and the other cities have eight, covering every minute once',()=>{
 assert.equal(C.taipei.scenes.length,16);assert.equal(C.paris.scenes.length,8);assert.equal(C.sf.scenes.length,8);assert.equal(C.london.scenes.length,8);assert.equal(C.nyc.scenes.length,8);assert.equal(C.kyoto.scenes.length,8);assert.equal(C.venice.scenes.length,8);assert.equal(C.istanbul.scenes.length,8);assert.equal(C.sydney.scenes.length,8);assert.equal(C.shanghai.scenes.length,8);
 for(const city of Object.keys(C)){const D=makeCityDay(city);assert.equal(new Set(D.scenes.map(s=>s.id)).size,D.scenes.length);for(let n=0;n<1440;n++){assert.equal(D.scenes.filter(s=>n>=s.start&&n<s.end).length,1,city+'/'+n);assert.ok(D.indexAt(n)>=0);}}
});
test('Taipei home loop wraps all sixteen scenes and held views still allow next',()=>{
 const D=makeCityDay('taipei');let state=D.hold(D.create(0));for(let i=0;i<16;i++){assert.equal(state.index,i);state=D.next(state);}assert.equal(state.index,0);assert.equal(state.held,true);assert.equal(D.hold(D.advance(state,1,1200)).held,false);
});
test('SF daylight saving and calendar-aware pair differences work in either direction',()=>{
 const sf=makeCityDay('sf');assert.equal(sf.localMinute(new Date('2026-12-13T12:00:00Z')),240);assert.equal(sf.localMinute(new Date('2026-07-13T12:00:00Z')),300);
 assert.equal(M.differenceBetween('sf','taipei',Date.parse('2026-12-13T12:00:00Z')),16);assert.equal(M.differenceBetween('sf','taipei',Date.parse('2026-07-13T12:00:00Z')),15);assert.equal(M.differenceBetween('taipei','sf',Date.parse('2026-12-13T12:00:00Z')),-16);
});
test('a request for Taipei scene sixteen advances both cities to its shared instant',()=>{
 const start=Date.parse('2026-12-13T00:00:00Z'),instant=M.nextInstant('taipei',start,15),D=makeCityDay('taipei');assert.equal(D.indexAt(D.localMinute(new Date(instant))),15);assert.throws(()=>M.nextInstant('taipei',start,16),RangeError);
});

test('London follows GMT and BST including repeated autumn local time',()=>{
 const L=makeCityDay('london');assert.equal(L.localMinute(new Date('2026-12-14T09:00:00Z')),540);assert.equal(L.localMinute(new Date('2026-07-14T09:00:00Z')),600);
 assert.equal(L.localMinute(new Date('2026-03-29T00:59:00Z')),59);assert.equal(L.localMinute(new Date('2026-03-29T01:00:00Z')),120);
 assert.equal(L.localMinute(new Date('2026-10-25T00:30:00Z')),90);assert.equal(L.localMinute(new Date('2026-10-25T01:30:00Z')),90);
 assert.equal(M.differenceBetween('london','taipei',Date.parse('2026-12-14T09:00:00Z')),8);assert.equal(M.differenceBetween('london','taipei',Date.parse('2026-07-14T09:00:00Z')),7);
 const instant=M.nextInstant('london',Date.parse('2026-12-14T09:00:00Z'),7);assert.equal(L.indexAt(L.localMinute(new Date(instant))),7);
});

test('New York follows EST and EDT and keeps Taipei on the shared next-day instant',()=>{
 const N=makeCityDay('nyc');assert.equal(N.localMinute(new Date('2026-12-14T12:00:00Z')),420);assert.equal(N.localMinute(new Date('2026-07-14T12:00:00Z')),480);
 assert.equal(N.localMinute(new Date('2026-03-08T06:59:00Z')),119);assert.equal(N.localMinute(new Date('2026-03-08T07:00:00Z')),180);
 assert.equal(N.localMinute(new Date('2026-11-01T05:30:00Z')),90);assert.equal(N.localMinute(new Date('2026-11-01T06:30:00Z')),90);
 assert.equal(M.differenceBetween('nyc','taipei',Date.parse('2026-12-14T12:00:00Z')),13);assert.equal(M.differenceBetween('nyc','taipei',Date.parse('2026-07-14T12:00:00Z')),12);
 const instant=M.nextInstant('nyc',Date.parse('2026-12-14T12:00:00Z'),4);assert.equal(instant,Date.parse('2026-12-14T18:00:00Z'));assert.equal(makeCityDay('taipei').localMinute(new Date(instant)),120);
});

test('Kyoto keeps JST year-round and shares midnight preview with Taipei',()=>{
 const K=makeCityDay('kyoto');for(const month of ['07','12']){const stamp=Date.parse('2026-'+month+'-14T12:00:00Z');assert.equal(K.localMinute(new Date(stamp)),1260);assert.equal(M.differenceBetween('kyoto','taipei',stamp),-1);}
 const instant=M.nextInstant('kyoto',Date.parse('2026-12-14T12:00:00Z'),0);assert.equal(new Date(instant).toISOString(),'2026-12-14T17:30:00.000Z');assert.equal(K.localMinute(new Date(instant)),150);assert.equal(M.minute('taipei',instant),90);
});

test('Venice follows CET and CEST and keeps Taipei on the same preview instant',()=>{
 const V=makeCityDay('venice');assert.equal(V.localMinute(new Date('2026-12-14T12:00:00Z')),780);assert.equal(V.localMinute(new Date('2026-07-14T12:00:00Z')),840);
 assert.equal(V.localMinute(new Date('2026-03-29T00:59:00Z')),119);assert.equal(V.localMinute(new Date('2026-03-29T01:00:00Z')),180);
 assert.equal(V.localMinute(new Date('2026-10-25T00:30:00Z')),150);assert.equal(V.localMinute(new Date('2026-10-25T01:30:00Z')),150);
 assert.equal(M.differenceBetween('venice','taipei',Date.parse('2026-12-14T12:00:00Z')),7);assert.equal(M.differenceBetween('venice','taipei',Date.parse('2026-07-14T12:00:00Z')),6);
 const instant=M.nextInstant('venice',Date.parse('2026-12-14T12:00:00Z'),7);assert.equal(new Date(instant).toISOString(),'2026-12-14T20:30:00.000Z');assert.equal(M.minute('taipei',instant),270);
});

test('Istanbul stays UTC+3 in winter and summer and synchronizes Taipei across midnight',()=>{
 const I=makeCityDay('istanbul');for(const month of ['07','12']){const stamp=Date.parse('2026-'+month+'-14T12:00:00Z');assert.equal(I.localMinute(new Date(stamp)),900);assert.equal(M.differenceBetween('istanbul','taipei',stamp),5);}
 assert.equal(I.localMinute(new Date('2026-03-29T00:59:00Z')),239);assert.equal(I.localMinute(new Date('2026-03-29T01:00:00Z')),240);
 assert.equal(I.localMinute(new Date('2026-10-25T00:30:00Z')),210);assert.equal(I.localMinute(new Date('2026-10-25T01:30:00Z')),270);
 const instant=M.nextInstant('istanbul',Date.parse('2026-12-14T12:00:00Z'),7);assert.equal(new Date(instant).toISOString(),'2026-12-14T18:30:00.000Z');assert.equal(M.minute('taipei',instant),150);
});

test('Sydney follows southern-hemisphere daylight saving and keeps Taipei on the shared next day',()=>{
 const S=makeCityDay('sydney');assert.equal(S.localMinute(new Date('2026-12-15T12:00:00Z')),1380);assert.equal(S.localMinute(new Date('2026-07-15T12:00:00Z')),1320);
 assert.equal(S.localMinute(new Date('2026-10-03T15:59:00Z')),119);assert.equal(S.localMinute(new Date('2026-10-03T16:00:00Z')),180);
 assert.equal(S.localMinute(new Date('2026-04-04T15:30:00Z')),150);assert.equal(S.localMinute(new Date('2026-04-04T16:30:00Z')),150);
 assert.equal(M.differenceBetween('sydney','taipei',Date.parse('2026-12-15T12:00:00Z')),-3);assert.equal(M.differenceBetween('sydney','taipei',Date.parse('2026-07-15T12:00:00Z')),-2);
 const instant=M.nextInstant('sydney',Date.parse('2026-12-15T12:00:00Z'),1);assert.equal(new Date(instant).toISOString(),'2026-12-15T19:00:00.000Z');assert.equal(M.minute('taipei',instant),180);
});

test('Shanghai and Taipei share UTC+8 in winter, summer and scene previews',()=>{
 const S=makeCityDay('shanghai');for(const stamp of ['2026-07-15T12:00:00Z','2026-12-15T12:00:00Z','2026-03-29T01:00:00Z','2026-10-25T01:30:00Z']){const instant=Date.parse(stamp);assert.equal(S.localMinute(new Date(instant)),M.minute('taipei',instant));assert.equal(M.differenceBetween('shanghai','taipei',instant),0);}
 const instant=M.nextInstant('shanghai',Date.parse('2026-12-15T02:00:00Z'),7);assert.equal(new Date(instant).toISOString(),'2026-12-15T13:30:00.000Z');assert.equal(M.minute('taipei',instant),1290);
});
