import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
const at=f=>new URL('../dist/'+f,import.meta.url);
for(const file of ['two-cities/city-catalog.js','paris-eight/portrait-art.js','two-cities/weather-now.js','two-cities/album.js','two-cities/window-label.js'])vm.runInThisContext(await readFile(at(file),'utf8'));
const store=(initial={})=>{const map=new Map(Object.entries(initial));return {map,getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};};
const weather={t:4,code:61,day:true},card=(day,extra={})=>({day,at:day*864e5,left:{city:'paris',scene:'sunset',weather},right:{city:'taipei',scene:'dawn'},...extra});
const run=(watch,seconds,scenes=[],step=.2)=>{for(let i=0;i<Math.round(seconds/step);i++)watch.tick(step,scenes);};
test('a minute of the present brings one card a day, even across short visits',()=>{
 const storage=store();let day=100,got=[];const visit=()=>Album.watcher(Album.open(storage),{today:()=>day,snapshot:()=>card(0),onCard:d=>got.push(d)});
 run(visit(),31);assert.deepEqual(got,[]);run(visit(),29);assert.deepEqual(got,[]);const w=visit();run(w,12);assert.deepEqual(got,[100]);run(w,200);assert.deepEqual(got,[100]);
 day=101;run(w,59);assert.deepEqual(got,[100]);run(w,2);assert.deepEqual(got,[100,101]);assert.deepEqual(Album.open(storage).cards.map(c=>c.day),[100,101]);
});
test('a card waits until both windows are ready',()=>{
 let ready=false,got=0;const w=Album.watcher(Album.open(store()),{today:()=>5,snapshot:()=>ready?card(0):null,onCard:()=>got++});run(w,90);assert.equal(got,0);ready=true;run(w,1);assert.equal(got,1);
});
test('a cat counts after ten seconds and keeps its first day',()=>{
 const storage=store(),album=Album.open(storage),met=[];let day=7;const w=Album.watcher(album,{today:()=>day,snapshot:()=>null,onCat:k=>met.push(k)}),scene=[{city:'kyoto',scene:'noon'}];
 run(w,9,scene);assert.deepEqual(met,[]);run(w,2,scene);assert.deepEqual(met,['kyoto/noon']);day=9;run(w,20,scene);assert.deepEqual(met,['kyoto/noon']);assert.equal(Album.open(storage).cats['kyoto/noon'],7);
});
test('damaged or hostile data is dropped piece by piece',()=>{
 const raw={cards:[card(3,{note:' 早安\n晚安 '}),card(4,{left:{city:'__proto__',scene:'x'}}),card(5,{left:{city:'constructor',scene:'dawn'}}),card(-1),{day:6},null,card(8,{left:{city:'paris',scene:'dawn',weather:{t:'1',code:0,day:true}}}),card(9,{note:'字'.repeat(90)})],cats:{'paris/dawn':3,'mars/dawn':3,'paris/none':3,'paris/noon':'x'},watch:{day:1,seconds:1e9}};
 const data=Album.clean(raw);assert.deepEqual(data.cards.map(c=>c.day),[3,8,9]);assert.equal(data.cards[0].note,'早安 晚安');assert.equal(data.cards[1].left.weather,undefined);assert.equal([...data.cards[2].note].length,60);assert.deepEqual(data.cats,{'paris/dawn':3});assert.equal(data.watch.seconds,60);
 for(const bad of [null,5,'x',[],{cards:{},cats:[]}])assert.deepEqual(Album.clean(bad).cards,[]);assert.deepEqual(Album.open(store({[Album.KEY]:'{oops'})).cards,[]);
});
test('a backup restores elsewhere, and merging loses nothing',()=>{
 const a=Album.open(store()),b=Album.open(store());a.put(card(1,{note:'第一天'}));a.put(card(2));a.meet('paris','dawn',1);a.meet('sf','noon',4);b.put(card(2,{note:'這裡的'}));b.put(card(1));b.meet('paris','dawn',3);
 const result=b.restore(a.backup());assert.deepEqual(result,{cards:0,cats:1,saved:true});assert.equal(b.card(1).note,'第一天');assert.equal(b.card(2).note,'這裡的');assert.deepEqual(b.cats,{'paris/dawn':1,'sf/noon':4});
 assert.equal(b.restore('nope'),null);assert.equal(b.restore('{"app":"other","version":1}'),null);assert.equal(b.cards.length,2);
});
test('notes can be written, cleared, and two tabs do not overwrite each other',()=>{
 const storage=store(),one=Album.open(storage),two=Album.open(storage);one.put(card(1));two.put(card(2));one.write(1,'  想你 ');assert.deepEqual(Album.open(storage).cards.map(c=>[c.day,c.note]),[[1,'想你'],[2,undefined]]);one.write(1,'');assert.equal(one.card(1).note,undefined);
});
test('blocked storage keeps the album for this visit and says it was not saved',()=>{
 const album=Album.open({getItem(){throw Error('no');},setItem(){throw Error('no');}});assert.equal(album.put(card(1)),true);assert.equal(album.saved,false);assert.equal(album.cards.length,1);album.write(1,'還在');assert.equal(album.card(1).note,'還在');
});
test('every scene has a cat to meet, and the older sheet is intact',async()=>{
 let n=0;for(const [city,c] of Object.entries(CityCatalog))for(const s of c.scenes){const [x0,y0,x1,y1]=PortraitArt[city][s.id].cat;assert.ok(x0>=0&&y0>=0&&x1<=1&&y1<=1&&x1>x0&&y1>y0,city+'/'+s.id);n++;}assert.ok(n>=136);
 const jpg=await readFile(at('assets/cats.jpg'));let i=2;while(jpg[i+1]<0xc0||jpg[i+1]>0xc2)i+=2+jpg.readUInt16BE(i+2);assert.deepEqual([jpg.readUInt16BE(i+7),jpg.readUInt16BE(i+5)],[1584,1152]);
});
test('window labels choose dark ink on bright skies and cream on dark ones, always readable',()=>{
 const fill=(...rgb)=>new Uint8ClampedArray(Array.from({length:200},()=>[...rgb,255]).flat());
 const bright=WindowLabel.choose(fill(225,230,235)),dark=WindowLabel.choose(fill(25,32,50)),middle=WindowLabel.choose(fill(130,130,120));assert.equal(WindowLabel.choose(fill(130,130,150)).ink,true);assert.equal(WindowLabel.choose(fill(130,130,150),'cream').ink,false);
 assert.deepEqual(bright,{ink:true,veil:0});assert.deepEqual(dark,{ink:false,veil:0});assert.ok(middle.veil>0&&middle.veil<=.72);
});
test('a label makes room only for a slim landmark it mostly hides',()=>{
 const label={left:16,top:12,right:265,bottom:80},box=(left,top,right,bottom)=>({left,top,right,bottom});
 assert.equal(WindowLabel.room(label,box(180,41,200,105)),156);assert.equal(WindowLabel.room(label,box(98,57,312,169)),0);assert.equal(WindowLabel.room(label,box(300,41,320,105)),0);assert.equal(WindowLabel.room(label,box(60,41,80,85)),0);
});
