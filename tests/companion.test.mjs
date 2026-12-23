import test from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {readFile,stat} from 'node:fs/promises';
await import('../dist/two-cities/ambience.js');
await import('../dist/two-cities/visit.js');
const flush=()=>new Promise(r=>setImmediate(r));
test('the homecoming suite repeats by itself, and suite 2 holds the other songs',async()=>{
 const A=globalThis.Ambience,round=set=>{const o=[A.next(null,set)];for(let k=A.next(o[0]);k!==o[0]&&o.length<50;k=A.next(k))o.push(k);return o;},home=round('home'),second=round('second');
 assert.deepEqual(home.map(k=>A.tracks[k].name),['望春風','六月茉莉','四季紅','雨夜花','月夜愁','滿面春風','燒肉粽']);assert.equal(second.length,11);assert.deepEqual(second.slice(0,3).map(k=>A.tracks[k].name),['Returning at Dusk','Stillness at the Threshold','The Door Left Ajar']);
 assert.equal(new Set([...home,...second]).size,Object.keys(A.tracks).length);assert.equal(A.saved(),'home');for(const t of Object.values(A.tracks))assert.ok((await stat(new URL('../dist/'+t.file,import.meta.url))).size>1e6);
});
// Two stand-in players and a sound engine that writes down every volume curve.
function sound({refuse=()=>false}={}){
 const audios=[],curves=[],states=[];
 class Context{currentTime=0;destination={};createGain(){const id=curves.length;curves.push([]);return {connect:x=>x,gain:{value:1,cancelScheduledValues(){},setTargetAtTime:(value,_at,time)=>curves[id].push([value,time])}};}createMediaElementSource(){return {connect:x=>x};}resume(){return Promise.resolve();}suspend(){return Promise.resolve();}}
 const newAudio=()=>{const on={},a={src:'',paused:true,ended:false,readyState:0,currentTime:0,duration:180,plays:0,addEventListener:(k,fn,o)=>(on[k]??=[]).push({fn,once:o?.once}),emit(k){const list=on[k]||[];on[k]=list.filter(x=>!x.once);for(const x of list)x.fn();},load(){},pause(){a.paused=true;},play(){a.plays++;if(refuse(a,audios))return Promise.reject(Error('blocked'));a.paused=false;return Promise.resolve();}};audios.push(a);return a;};
 const player=Ambience.create({base:'./',onState:s=>states.push(s),newAudio,Context});return {player,audios,curves,states,at:n=>.25*Object.values(Ambience.tracks)[n].gain};
}
test('music starts only on request and fades in after enough has arrived',async()=>{
 const {player,audios,curves,at}=sound();assert.equal(audios.length,0);player.play();assert.match(audios[0].src,/^\.\/assets\/music\/.+mp3$/);assert.equal(audios[1].src,'');
 await flush();assert.deepEqual(curves[0],[]);audios[0].readyState=4;audios[0].emit('canplaythrough');await flush();assert.deepEqual(curves[0].map(c=>c[0]),[at(0)]);assert.ok(curves[0][0][1]>=.5);
 // A gap in the download goes quiet and comes back softly.
 audios[0].emit('waiting');audios[0].emit('playing');assert.deepEqual(curves[0].slice(1).map(c=>c[0]),[0,at(0)]);
});
test('the next song overlaps the end of the last one, and nothing repeats',async()=>{
 const {player,audios,curves,states,at}=sound();player.play();audios[0].readyState=4;audios[0].emit('canplaythrough');await flush();
 audios[0].currentTime=100;audios[0].emit('timeupdate');assert.equal(audios[1].src,'');
 audios[0].currentTime=145;audios[0].emit('timeupdate');assert.ok(audios[1].src&&audios[1].src!==audios[0].src);assert.equal(audios[1].plays,0);
 audios[1].readyState=4;audios[0].currentTime=172;audios[0].emit('timeupdate');await flush();assert.equal(audios[1].plays,0);audios[0].currentTime=177.5;audios[0].emit('timeupdate');audios[0].emit('timeupdate');await flush();assert.equal(audios[1].plays,1);assert.equal(audios[0].paused,false);
 assert.equal(curves[1].at(-1)[0],at(1));assert.equal(curves[0].at(-1)[0],0);assert.equal(curves[0].at(-1)[1],3/5);assert.notEqual(states.at(-1).name,states[0].name);player.pause();
});
test('when a phone refuses a second player, the first one carries on with the next song',async()=>{
 const {player,audios}=sound({refuse:(a,all)=>a===all[1]});player.play();audios[0].readyState=4;audios[0].emit('canplaythrough');await flush();const first=audios[0].src;
 audios[0].currentTime=177.5;audios[0].emit('timeupdate');await flush();audios[0].emit('timeupdate');await flush();assert.equal(audios[1].plays,1);audios[0].ended=true;audios[0].emit('ended');await flush();assert.notEqual(audios[0].src,first);assert.equal(audios[0].plays,2);assert.equal(player.isPlaying(),true);player.pause();
});
test('choosing the other suite blends into its first song, also on phones and while paused',async()=>{
 const first=A=>new RegExp(Ambience.tracks[Ambience.next(null,A)].file+'$');
 const {player,audios,curves}=sound();player.play();audios[0].readyState=4;audios[0].emit('canplaythrough');await flush();player.choose('second');audios[1].readyState=4;audios[1].emit('canplaythrough');await flush();
 assert.match(audios[1].src,first('second'));assert.equal(audios[1].paused,false);assert.equal(curves[0].at(-1)[0],0);assert.ok(curves[1].at(-1)[0]>0);
 audios[1].currentTime=145;audios[1].emit('timeupdate');assert.match(audios[0].src,/stillness/);
 player.pause();player.choose('home');player.play();await flush();assert.match(audios[1].src,first('home'));player.pause();
 // Changing back before the other song is ready keeps the current one.
 const quick=sound();quick.player.play();quick.audios[0].readyState=4;await flush();quick.player.choose('second');quick.player.choose('home');quick.audios[1].emit('canplaythrough');await flush();assert.equal(quick.audios[1].paused,true);assert.ok(quick.curves[0].at(-1)[0]>0);quick.player.pause();
 const phone=sound({refuse:(a,all)=>a===all[1]});phone.player.play();phone.audios[0].readyState=4;await flush();phone.player.choose('second');await flush();await flush();assert.match(phone.audios[0].src,first('second'));assert.equal(phone.player.isPlaying(),true);phone.player.pause();
});
test('pausing fades out, cancels a slow start, and a refused start is reported',async()=>{
 const slow=sound();slow.player.play();await flush();slow.player.pause();slow.audios[0].emit('canplaythrough');await flush();assert.equal(slow.player.isPlaying(),false);assert.equal(slow.audios[0].paused,true);assert.deepEqual(slow.curves[0].map(c=>c[0]),[0]);
 const blocked=sound({refuse:()=>true});await blocked.player.play();assert.equal(blocked.states.at(-1).error,true);assert.equal(blocked.player.isPlaying(),false);
});
test('every song is evened out without clipping, and borrowed songs are credited on each page',async()=>{
 const pages=await Promise.all(['index.html','two-cities/index.html','next/index.html'].map(p=>readFile(new URL('../dist/'+p,import.meta.url),'utf8')));
 assert.equal(Object.keys(Ambience.tracks).length,18);for(const t of Object.values(Ambience.tracks)){assert.ok(t.gain>=.8&&t.gain<=2);if(!t.source)continue;for(const page of pages)for(const part of [t.source,t.name,t.by,t.license])assert.ok(page.includes(part),t.name+' '+part);for(const page of pages)assert.ok(!page.includes('href="undefined"'));}
 const {player,audios,curves}=sound();player.play();audios[0].readyState=4;await flush();player.setVolume(.5);const t=Object.values(Ambience.tracks).find(t=>audios[0].src.endsWith(t.file));assert.equal(curves[0].at(-1)[0],.5*t.gain);player.pause();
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
 for(const page of ['index.html','two-cities/index.html']){const html=await readFile(new URL('../dist/'+page,import.meta.url),'utf8');assert.match(html,/assets\/share-card\.jpg/);assert.match(html,/manifest\.webmanifest/);assert.match(html,/apple-mobile-web-app-status-bar-style" content="black-translucent/);assert.match(html,/next\/app\.\w+\.js/);}
});
