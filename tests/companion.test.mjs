import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {readFile,stat} from 'node:fs/promises';
await import('../dist/two-cities/ambience.js');
await import('../dist/two-cities/visit.js');
const flush=()=>new Promise(r=>setImmediate(r));
test('music prefers a city on screen, alternates otherwise, and both files exist',async()=>{
 const A=globalThis.Ambience;assert.equal(A.pick(['shanghai','taipei'],3),'taipei');assert.equal(A.pick(['paris','kyoto'],3),'paris');
 assert.notEqual(A.pick(['paris','taipei'],2),A.pick(['paris','taipei'],3));assert.notEqual(A.pick(['nyc','kyoto'],2),A.pick(['nyc','kyoto'],3));
 for(const t of Object.values(A.tracks))assert.ok((await stat(new URL('../dist/'+t.file,import.meta.url))).size>1e6);
});
test('music starts only on request, reports failure, and pausing cancels a slow start',async()=>{
 const states=[];let allow=true,release;const audio={paused:true,volume:0,src:'',addEventListener(){},pause(){this.paused=true;},play(){if(!allow)return Promise.reject(new Error('blocked'));return new Promise(r=>{release=r;});}};
 const p=Ambience.create({base:'./',onState:s=>states.push(s),audio});assert.equal(audio.src,'');
 p.play('taipei');assert.equal(audio.src,'./assets/music/taipei-riverside-dusk.mp3');p.pause();release();await flush();assert.equal(p.isPlaying(),false);
 allow=false;await p.play('paris');assert.equal(states.at(-1).error,true);assert.equal(p.isPlaying(),false);
 await new Promise(r=>setTimeout(r,450));assert.equal(audio.paused,true);
});
test('visits are labelled by days since the first day and hold no other data',()=>{
 const data={},storage={getItem:k=>data[k]??null,setItem:(k,v)=>data[k]=v},V=globalThis.Visit;
 assert.equal(V.record(100,{storage}),'new');assert.equal(V.record(100,{storage}),'new');assert.equal(V.record(107,{storage}),'day-7');assert.equal(V.record(140,{storage}),'day-31-plus');
 assert.deepEqual(Object.values(data),['{"first":100}']);
 const old={},older={getItem:k=>old[k]??null,setItem:(k,v)=>old[k]=v};assert.equal(V.record(100,{storage:older,existing:true}),'returning-before-count');assert.equal(V.record(107,{storage:older}),'returning-before-count');
});
test('counting sends one view with only the day label, and nothing outside Vercel',()=>{
 const run=hostname=>{const added=[];globalThis.window={};globalThis.location={hostname,origin:'https://'+hostname};globalThis.document={createElement:()=>({}),head:{append:s=>added.push(s)}};Visit.send('day-7');return {added,queue:[...(window.vaq||[])].map(a=>[...a])};};
 try{for(const host of ['kelvin820.github.io','localhost'])assert.deepEqual(run(host),{added:[],queue:[]});
  const {added,queue}=run('quiet-hours.vercel.app');assert.equal(added[0].src,'/_vercel/insights/script.js');const [name,before]=queue[0];assert.equal(name,'beforeSend');
  assert.equal(before({type:'pageview',url:'https://quiet-hours.vercel.app/?left=kyoto&right=taipei'}).url,'https://quiet-hours.vercel.app/visit/day-7');assert.equal(before({type:'pageview',url:'x'}),null);
 }finally{delete globalThis.window;delete globalThis.location;delete globalThis.document;}
});
test('production server revalidates code, caches artwork and serves audio ranges',async()=>{
 const port=41730+process.pid%200,child=spawn(process.execPath,['server.mjs'],{env:{...process.env,PORT:String(port)},stdio:['ignore','pipe','inherit']});
 try{
  await new Promise(r=>child.stdout.once('data',r));const base='http://127.0.0.1:'+port;
  const page=await fetch(base+'/');assert.equal(page.status,200);assert.match(page.headers.get('cache-control'),/max-age=0, must-revalidate/);await page.arrayBuffer();
  assert.equal((await fetch(base+'/',{headers:{'if-none-match':page.headers.get('etag')}})).status,304);
  const art=await fetch(base+'/shanghai-eight/portrait/noon.jpg');assert.match(art.headers.get('cache-control'),/max-age=86400/);assert.equal((await art.arrayBuffer()).byteLength,(await stat(new URL('../dist/shanghai-eight/portrait/noon.jpg',import.meta.url))).size);
  const song=await readFile(new URL('../dist/assets/music/paris-afternoon-seine.mp3',import.meta.url)),url=base+'/assets/music/paris-afternoon-seine.mp3';
  const first=await fetch(url,{headers:{range:'bytes=0-1'}});assert.equal(first.status,206);assert.equal(first.headers.get('content-range'),'bytes 0-1/'+song.length);assert.equal(first.headers.get('content-type'),'audio/mpeg');assert.deepEqual(Buffer.from(await first.arrayBuffer()),song.subarray(0,2));
  const open=await fetch(url,{headers:{range:'bytes=1000-'}});assert.equal(open.headers.get('content-range'),'bytes 1000-1049575/'+song.length);assert.deepEqual(Buffer.from(await open.arrayBuffer()),song.subarray(1000,1049576));
  assert.equal((await fetch(url,{headers:{range:'bytes='+song.length+'-'}})).status,416);
  assert.match((await fetch(base+'/manifest.webmanifest')).headers.get('content-type'),/manifest\+json/);assert.equal((await fetch(base+'/%2e%2e/package.json')).status,404);assert.equal((await fetch(base+'/nope')).status,404);
 }finally{child.kill();}
});
test('install manifest and share card point at real files',async()=>{
 const m=JSON.parse(await readFile(new URL('../dist/manifest.webmanifest',import.meta.url),'utf8'));for(const i of m.icons){const png=await readFile(new URL('../dist/'+i.src,import.meta.url));assert.equal(png.readUInt32BE(16)+'x'+png.readUInt32BE(20),i.sizes);}
 for(const page of ['index.html','two-cities/index.html']){const html=await readFile(new URL('../dist/'+page,import.meta.url),'utf8');assert.match(html,/assets\/share-card\.jpg/);assert.match(html,/manifest\.webmanifest/);assert.match(html,/two-cities\/day-plan\.js|src="day-plan\.js"/);}
});
