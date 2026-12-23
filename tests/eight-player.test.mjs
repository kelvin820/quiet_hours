// Exercise the actual shared player without a desktop/browser session. Artwork
// existence is checked separately; this fixture does not claim visual coverage.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';

const player=await readFile(new URL('../dist/paris-eight/paris.js',import.meta.url),'utf8');
const portraitSource=await readFile(new URL('../dist/paris-eight/portrait-art.js',import.meta.url),'utf8');
const modelPaths={paris:'paris-eight',taipei:'taipei-eight',home:'taipei-sixteen',sf:'sf-eight',london:'london-eight',nyc:'nyc-eight',kyoto:'kyoto-eight',venice:'venice-eight',istanbul:'istanbul-eight',sydney:'sydney-eight',shanghai:'shanghai-eight'};
const modelSources=Object.fromEntries(await Promise.all(Object.entries(modelPaths).map(async([city,path])=>[city,await readFile(new URL(`../dist/${path}/scene-model.js`,import.meta.url),'utf8')])));
const catalogSource=await readFile(new URL('../dist/two-cities/city-catalog.js',import.meta.url),'utf8');
const planSource=await readFile(new URL('../dist/two-cities/day-plan.js',import.meta.url),'utf8');
const factorySource=await readFile(new URL('../dist/two-cities/city-model.js',import.meta.url),'utf8');
const flush=()=>new Promise(resolve=>setImmediate(resolve));
const weatherSource=await readFile(new URL('../dist/two-cities/weather-now.js',import.meta.url),'utf8');
const careSource=await readFile(new URL('../dist/two-cities/screen-care.js',import.meta.url),'utf8');

async function boot(city,embedded=true,options={}){
  let timerId=0,clock=0;const timers=new Map(),documentEvents=new Map();
  const ids=new Map(),weatherButtons=[],sceneButtons=[],messages=[],errors=[],imageSources=[],windowEvents=new Map();
  function element(id=''){
    const attributes=new Map(),listeners=new Map(),classes=new Set(),node={id,textContent:'',hidden:false,dataset:{},clientWidth:1010,clientHeight:570,children:[],style:{setProperty(){}},classList:{add:c=>classes.add(c),remove:c=>classes.delete(c),contains:c=>classes.has(c),toggle(c,force){const on=force??!classes.has(c);if(on)classes.add(c);else classes.delete(c);return on;}},listeners,
      getAttribute:key=>attributes.get(key)??null,setAttribute:(key,value)=>attributes.set(key,String(value)),addEventListener:(key,fn)=>listeners.set(key,fn),
      append(...children){this.children.push(...children);},remove(){},focus(){},getBoundingClientRect:()=>({width:1010,height:570}),cloneNode:()=>element(),
      getContext(){return new Proxy({canvas:node,createRadialGradient:()=>({addColorStop(){}})},{get:(target,key)=>target[key]??(()=>{})});}
    };
    Object.defineProperty(node,'innerHTML',{set(html){if(id==='scene-options')for(const match of html.matchAll(/data-scene="(\d+)"/g)){const button=element();button.dataset.scene=match[1];sceneButtons.push(button);}}});
    return node;
  }
  const get=id=>{if(!ids.has(id))ids.set(id,element(id));return ids.get(id);};
  for(const mode of ['auto','sun','cloud','rain']){const button=element();button.dataset.weather=mode;weatherButtons.push(button);}
  get('scene-drawer').hidden=true;
  const parent={postMessage:message=>messages.push(message)};
  const window={addEventListener:(type,fn)=>windowEvents.set(type,fn)};window.parent=embedded?parent:window;
  const document={getElementById:get,createElement:()=>element(),hidden:false,body:element(),documentElement:element(),querySelector:()=>null,
    querySelectorAll:selector=>selector==='button[data-weather]'?weatherButtons:selector==='button[data-scene]'?sceneButtons:[],addEventListener:(name,fn)=>documentEvents.set(name,fn)};
  class Image {constructor(){this.handlers={};}addEventListener(type,fn){this.handlers[type]=fn;}set onload(fn){this.handlers.load=fn;}set onerror(fn){this.handlers.error=fn;}set src(value){this.source=value;imageSources.push(value);queueMicrotask(()=>this.handlers.load?.());}decode(){return Promise.resolve();}cloneNode(){return element();}}
  const fetcher=options.fetcher||(async()=>({ok:!options.weatherError,status:503,json:async()=>({current:{time:Math.floor(Date.now()/1000),temperature_2m:18.5,weather_code:options.weatherCode??3,cloud_cover:80,is_day:options.isDay===false?0:1}})}));
  const context=vm.createContext({window,document,Image,Intl,Date,URLSearchParams,AbortController,fetch:fetcher,queueMicrotask,innerWidth:640,devicePixelRatio:1,
    location:{search:embedded?'?embed=1'+(options.daily?'&daily=1':''):''},localStorage:{getItem:k=>options.store?.get(k)??null,setItem:(k,v)=>options.store?.set(k,v)},matchMedia:()=>({matches:false,addEventListener(){}}),requestAnimationFrame(){},setTimeout(fn,ms){timers.set(++timerId,{fn,due:clock+ms});return timerId;},clearTimeout:id=>timers.delete(id),console:{error:error=>errors.push(error)}});
  vm.runInContext(catalogSource,context);if(options.plan)vm.runInContext(planSource,context);vm.runInContext(factorySource,context);vm.runInContext(modelSources[city],context);vm.runInContext(portraitSource,context);vm.runInContext(weatherSource,context);vm.runInContext(careSource,context);vm.runInContext(player,context);await flush();
  return {get,elapse(ms){const end=clock+ms;for(;;){const next=[...timers.entries()].filter(([,t])=>t.due<=end).sort((a,b)=>a[1].due-b[1].due)[0];if(!next)break;clock=next[1].due;timers.delete(next[0]);next[1].fn();}clock=end;},body:document.body,errors,messages,imageSources,weatherButtons,sceneButtons,
    click:id=>get(id).listeners.get('click')(),
    sync:(message,source=parent)=>windowEvents.get('message')({source,data:{type:'quiet-hours:sync',...message}})};
}

test('the real player boots both standalone city configurations',async()=>{
  for(const city of ['paris','taipei']){const app=await boot(city,false);assert.deepEqual(app.errors,[]);assert.match(app.get('scene-title').textContent,/\S/);assert.equal(app.sceneButtons.length,8);assert.equal(app.get('experience').dataset.mode,'live');}
});
test('embedded players render different local times from one shared instant',async()=>{
  const paris=await boot('paris'),taipei=await boot('taipei');const instant=Date.parse('2026-12-13T12:00:00Z');
  for(const app of [paris,taipei])app.sync({instant,mode:'preview'});await flush();
  assert.equal(paris.get('clock').textContent,'13:00');assert.equal(taipei.get('clock').textContent,'20:00');
  assert.equal(paris.get('experience').dataset.scene,'noon');assert.equal(taipei.get('experience').dataset.scene,'evening');
  assert.deepEqual(paris.errors,[]);assert.deepEqual(taipei.errors,[]);
});
test('held embedded scene survives shared time changes and reset-live releases it',async()=>{
  const app=await boot('taipei');app.sync({instant:Date.parse('2026-12-13T00:00:00Z'),mode:'tour'});await flush();
  assert.equal(app.get('experience').dataset.scene,'breakfast');app.click('hold');
  app.sync({instant:Date.parse('2026-12-13T14:00:00Z'),mode:'tour'});await flush();
  assert.equal(app.get('clock').textContent,'22:00');assert.equal(app.get('experience').dataset.scene,'breakfast');assert.equal(app.get('experience').dataset.held,'true');
  app.click('next');assert.ok(app.messages.some(m=>m.type==='quiet-hours:request'&&m.command==='next'&&m.index===3));
  app.sync({instant:Date.parse('2026-12-13T14:00:00Z'),mode:'live',resetHold:true});await flush();
  assert.equal(app.get('experience').dataset.scene,'evening');assert.equal(app.get('experience').dataset.held,'false');
});
test('embedded player ignores unrelated message sources and malformed time',async()=>{
  const app=await boot('taipei');app.sync({instant:Date.parse('2026-12-13T01:00:00Z'),mode:'live'});await flush();
  const clock=app.get('clock').textContent;app.sync({instant:0,mode:'live'},{});app.sync({instant:NaN,mode:'live'});app.sync({instant:0,mode:'invalid'});
  assert.equal(app.get('clock').textContent,clock);assert.deepEqual(app.errors,[]);
});
test('embedded quick controls retain next and hold behavior and settings can open',async()=>{
  const app=await boot('taipei');app.sync({instant:Date.parse('2026-12-13T00:00:00Z'),mode:'live'});await flush();
  app.click('quick-hold');assert.equal(app.get('quick-hold').getAttribute('aria-pressed'),'true');
  app.sync({instant:Date.parse('2026-12-13T14:00:00Z'),mode:'live'});await flush();assert.equal(app.get('experience').dataset.scene,'breakfast');
  app.click('quick-next');assert.ok(app.messages.some(m=>m.type==='quiet-hours:request'&&m.index===3));
  app.click('scene-settings');assert.ok(app.body.classList.contains('panel-open'));assert.equal(app.get('scene-settings').getAttribute('aria-expanded'),'true');
  app.click('scene-settings');assert.equal(app.body.classList.contains('panel-open'),false);
});
test('only the paired parent can fade and restore embedded controls',async()=>{
  const app=await boot('paris');app.sync({type:'quiet-hours:ui',idle:true},{});assert.equal(app.body.classList.contains('parent-idle'),false);
  app.sync({type:'quiet-hours:ui',idle:true});assert.ok(app.body.classList.contains('parent-idle'));
  app.sync({type:'quiet-hours:ui',idle:false});assert.equal(app.body.classList.contains('parent-idle'),false);
});
test('paired players load native portrait artwork; single-city pages keep landscape artwork',async()=>{
 for(const city of ['paris','taipei']){
  const paired=await boot(city),single=await boot(city,false);
  assert.ok(paired.imageSources.length>0);assert.ok(paired.imageSources.every(s=>s.startsWith('portrait/')));
  assert.ok(single.imageSources.every(s=>!s.includes('portrait/')));
  assert.equal(paired.body.classList.contains('portrait-art'),true);
 }
});

test('new SF player and sixteen-scene Taipei player boot using their own artwork',async()=>{
 for(const [city,count] of [['sf',8],['home',16],['london',8],['nyc',8],['kyoto',8],['venice',8],['istanbul',8],['sydney',8],['shanghai',8]]){const app=await boot(city);assert.deepEqual(app.errors,[]);assert.equal(app.sceneButtons.length,count);assert.ok(app.imageSources.length>0);assert.ok(app.body.classList.contains('portrait-art'));}
});
test('standalone Taipei home player visits and wraps all sixteen scenes',async()=>{
 const app=await boot('home',false);app.sceneButtons[0].listeners.get('click')();await flush();
 const seen=new Set();for(let i=0;i<16;i++){seen.add(app.get('experience').dataset.scene);app.click('next');await flush();}
 assert.equal(seen.size,16);assert.equal(app.get('experience').dataset.scene,'midnight');assert.deepEqual(app.errors,[]);
});

test('settings auto-close after eight idle seconds and interactions restart the timer',async()=>{
 const app=await boot('sf');app.click('scene-settings');app.elapse(7000);assert.ok(app.body.classList.contains('panel-open'));
 app.weatherButtons.find(b=>b.dataset.weather==='rain').listeners.get('click')();app.elapse(2000);assert.ok(app.body.classList.contains('panel-open'));
 app.elapse(6001);assert.equal(app.body.classList.contains('panel-open'),false);assert.equal(app.get('scene-settings').getAttribute('aria-expanded'),'false');
});
test('actual weather updates labels and manual mode remains an explicit simulation',async()=>{
 const app=await boot('sf',true,{weatherCode:61});assert.match(app.get('weather-text').textContent,/^19°.*下雨/);assert.equal(app.get('experience').dataset.weather,'rain');assert.equal(app.get('weather-icon').dataset.icon,'rain');
 app.weatherButtons.find(b=>b.dataset.weather==='sun').listeners.get('click')();assert.match(app.get('weather-text').textContent,/示範/);assert.equal(app.get('experience').dataset.weather,'sun');
});
test('unavailable weather is labelled and does not invent automatic rain',async()=>{
 const app=await boot('sf',true,{weatherError:true});assert.equal(app.get('weather-text').textContent,'天氣暫不可用');assert.equal(app.get('weather-icon').dataset.icon,'unavailable');assert.equal(app.get('experience').dataset.weather,'cloud');assert.deepEqual(app.errors,[]);
});

test('automatic icons follow observed day/night while manual sun follows the preview scene',async()=>{
 const app=await boot('nyc',true,{weatherCode:0,isDay:false});
 app.sync({instant:Date.parse('2026-12-14T18:00:00Z'),mode:'preview'});await flush();
 assert.equal(app.get('weather-icon').dataset.icon,'moon');assert.match(app.get('weather-text').textContent,/晴夜/);
 app.weatherButtons.find(b=>b.dataset.weather==='sun').listeners.get('click')();assert.equal(app.get('weather-icon').dataset.icon,'sun');assert.match(app.get('weather-text').textContent,/示範/);
 app.sync({instant:Date.parse('2026-12-15T06:00:00Z'),mode:'preview'});await flush();assert.equal(app.get('weather-icon').dataset.icon,'moon');
 app.weatherButtons.find(b=>b.dataset.weather==='auto').listeners.get('click')();await flush();assert.equal(app.get('weather-icon').dataset.icon,'moon');assert.doesNotMatch(app.get('weather-text').textContent,/示範/);
});

test('with real daylight the embedded player follows the parent plan in every city',async()=>{
 for(const [model,path] of [['venice','venice'],['istanbul','istanbul'],['shanghai','shanghai']]){const app=await boot(model,true,{plan:true});
  await import('../dist/two-cities/city-catalog.js');await import('../dist/two-cities/day-plan.js');
  for(const iso of ['2026-12-22T15:50:00Z','2026-06-21T20:20:00Z','2026-12-23T01:10:00Z']){const instant=Date.parse(iso);app.sync({instant,mode:'preview'});await flush();const plan=DayPlan.at(path,instant);assert.equal(app.get('experience').dataset.scene,CityCatalog[path].scenes[plan.index].id,path+' '+iso);
   app.click('quick-next');const order=DayPlan.segments(path,instant),want=order[(order.findIndex(s=>s.index===plan.index)+1)%order.length].index;assert.equal(app.messages.filter(m=>m.command==='next').at(-1).index,want);}
  assert.deepEqual(app.errors,[]);}
});
test('standalone daylight pages still visit all sixteen Taipei scenes',async()=>{
 const app=await boot('home',false,{plan:true});const seen=new Set();for(let i=0;i<16;i++){app.click('next');await flush();seen.add(app.get('experience').dataset.scene);}assert.equal(seen.size,16);
 app.elapse(60001);assert.equal(app.get('experience').dataset.mode,'live');assert.deepEqual(app.errors,[]);
});
test('a held scene survives reload in a pinned window, resets with return-live, and is not kept in the daily window',async()=>{
 const store=new Map(),first=await boot('sf',true,{store});first.sync({instant:Date.parse('2026-12-13T18:00:00Z'),mode:'live'});await flush();const scene=first.get('experience').dataset.scene;first.click('quick-hold');
 const second=await boot('sf',true,{store});second.sync({instant:Date.parse('2026-12-13T08:30:00Z'),mode:'live'});await flush();assert.equal(second.get('experience').dataset.scene,scene);assert.equal(second.get('experience').dataset.held,'true');
 const today=await boot('sf',true,{store,daily:true});assert.equal(today.get('experience').dataset.held,'false');
 second.sync({instant:Date.parse('2026-12-13T08:30:00Z'),mode:'live',resetHold:true});await flush();const third=await boot('sf',true,{store});assert.equal(third.get('experience').dataset.held,'false');
 const legacy=new Map([['quiet-hours.sf-eight.v2.paired',JSON.stringify({held:true,index:2,weatherMode:'auto'})]]);assert.equal((await boot('sf',true,{store:legacy})).get('experience').dataset.held,'false');
});
test('snow and fog have their own effects',async()=>{
 for(const [code,effect] of [[75,'snow'],[45,'fog']]){const app=await boot('nyc',true,{weatherCode:code});assert.equal(app.get('experience').dataset.weather,effect);assert.deepEqual(app.errors,[]);}
});
