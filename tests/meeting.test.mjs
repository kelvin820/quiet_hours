// The day two people meet, and the sentence about the other side.
import test from 'node:test';
import assert from 'node:assert/strict';
for(const f of ['dist/two-cities/city-catalog.js','dist/two-cities/weather-now.js','src/meeting.js','src/far-line.js','src/names.js'])await import('../'+f);
const at=iso=>Date.parse(iso),M=Meeting,trip=M.clean({from:'2027-01-20',to:'2027-01-24',city:'taipei'});
test('a meeting needs a real date and a known city; the end never comes before the start',()=>{
 assert.deepEqual(trip,{from:'2027-01-20',to:'2027-01-24',city:'taipei'});assert.equal(M.clean({from:'2027-01-20',to:'2027-01-02',city:'nyc'}).to,'2027-01-20');assert.equal(M.clean({from:'2027-01-20',to:'2029-01-02',city:'nyc'}).to,'2027-03-21');
 for(const bad of [null,{},{from:'2027-02-30',city:'taipei'},{from:'2027-01-20',city:'atlantis'},{from:'2027-01-20',city:'toString'},{from:'<b>',city:'taipei'}])assert.equal(M.clean(bad),null);
});
test('days are counted in the city where they meet, across the whole stay',()=>{
 const say=iso=>M.words(trip,at(iso));assert.equal(say('2026-12-28T12:00:00+08:00'),'再 23 天見面');assert.equal(say('2027-01-19T23:59:00+08:00'),'明天見面');assert.equal(say('2027-01-20T00:00:00+08:00'),'今天見面');assert.equal(say('2027-01-22T09:00:00+08:00'),'在一起的第 3 天');assert.equal(say('2027-01-24T23:59:00+08:00'),'在一起的第 5 天');assert.equal(say('2027-01-25T00:00:00+08:00'),'');assert.equal(M.state(trip,at('2027-01-25T00:00:00+08:00')).phase,'after');
});
test('a link carries the day after the #, and a broken one carries nothing',()=>{
 const url=new URL(WindowNames.link('https://x.test/',{mine:'taipei',theirs:'nyc',from:'小安',meet:trip}));assert.equal(url.search,'?left=taipei&right=nyc');assert.equal(WindowNames.sender(url.hash),'小安');assert.deepEqual(WindowNames.meeting(url.hash),trip);
 assert.deepEqual(M.unpack(M.pack(M.clean({from:'2027-05-01',city:'paris'}))),{from:'2027-05-01',to:'2027-05-01',city:'paris'});for(const bad of ['','2027-01-20','2027-13-01@taipei','2027-01-20@mars','x@taipei'])assert.equal(M.unpack(bad),null);
 assert.equal(new URL(WindowNames.link('https://x.test/',{mine:'taipei',from:'小安'})).hash,'#from='+encodeURIComponent('小安'));
});
test('the sentence tells the sky, a likely moment, and when to call',()=>{
 const rain={t:7,code:61,day:true},say=extra=>FarLine.say({name:'媽媽',rise:430,set:1000,...extra});
 assert.equal(say({here:1210,there:430,weather:rain}),'媽媽那邊天剛亮，在下雨。大概剛起床，再一小時打過去剛好。');assert.equal(say({here:1210,there:430,weather:rain,short:true}),'媽媽那邊天剛亮，在下雨。再一小時打過去剛好。');
 assert.equal(say({here:600,there:1080}),'媽媽那邊是晚上。大概在吃晚餐，現在打過去剛好。');
 assert.match(say({here:900,there:120}),/^媽媽那邊還是深夜。應該還在睡，再六小時打過去剛好。$/);assert.match(say({here:840,there:60}),/你這裡晚上 9 點打過去剛好。$/);
 assert.equal(say({here:900,there:900}),'媽媽那邊是下午。');assert.match(say({here:900,there:960}),/天快黑了/);
 for(let gap=0;gap<1440;gap+=30)for(let here=0;here<1440;here+=15){const line=FarLine.call(here,(here+gap)%1440);assert.ok(/打過去剛好$/.test(line)&&!/undefined|NaN/.test(line),gap+' '+here+' '+line);}
});
test('the door opens first, then Taipei has two cats by day and by night',()=>{
 const P=(city,day,hour,open,peek)=>globalThis.Meeting.painting({city,day,minute:hour*60,open,peek});
 assert.equal(P('london',1,10,0),'door');assert.equal(P('london',1,10,13000),'door');assert.equal(P('london',1,10,14000),null);assert.equal(P('taipei',1,10,9500,true),'day');
 assert.equal(P('taipei',1,10,20000),'day');assert.equal(P('taipei',1,17.5,20000),null);assert.equal(P('taipei',1,22,20000),'night');assert.equal(P('taipei',1,3,20000),'night');
 assert.equal(P('taipei',2,10,0),null);assert.equal(P('taipei',2,22,0),'night');assert.equal(P('london',2,22,0),null);
});
