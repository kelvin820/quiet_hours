// Exercise the actual shared player without a desktop/browser session. Artwork
// existence is checked separately; this fixture does not claim visual coverage.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';

const player=await readFile(new URL('../dist/paris-eight/paris.js',import.meta.url),'utf8');
const portraitSource=await readFile(new URL('../dist/paris-eight/portrait-art.js',import.meta.url),'utf8');
const modelPaths={paris:'paris-eight',taipei:'taipei-eight',home:'taipei-sixteen',sf:'sf-eight'};
const modelSources=Object.fromEntries(await Promise.all(Object.entries(modelPaths).map(async([city,path])=>[city,await readFile(new URL(`../dist/${path}/scene-model.js`,import.meta.url),'utf8')])));
const catalogSource=await readFile(new URL('../dist/two-cities/city-catalog.js',import.meta.url),'utf8');
const factorySource=await readFile(new URL('../dist/two-cities/city-model.js',import.meta.url),'utf8');
const flush=()=>new Promise(resolve=>setImmediate(resolve));

async function boot(city,embedded=true){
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
    querySelectorAll:selector=>selector==='button[data-weather]'?weatherButtons:selector==='button[data-scene]'?sceneButtons:[],addEventListener(){}};
  class Image {constructor(){this.handlers={};}addEventListener(type,fn){this.handlers[type]=fn;}set onload(fn){this.handlers.load=fn;}set onerror(fn){this.handlers.error=fn;}set src(value){this.source=value;imageSources.push(value);queueMicrotask(()=>this.handlers.load?.());}decode(){return Promise.resolve();}cloneNode(){return element();}}
  const context=vm.createContext({window,document,Image,Intl,Date,URLSearchParams,queueMicrotask,innerWidth:640,devicePixelRatio:1,
    location:{search:embedded?'?embed=1':''},localStorage:{getItem:()=>null,setItem(){}},matchMedia:()=>({matches:false,addEventListener(){}}),requestAnimationFrame(){},setTimeout:()=>1,clearTimeout(){},console:{error:error=>errors.push(error)}});
  vm.runInContext(catalogSource,context);vm.runInContext(factorySource,context);vm.runInContext(modelSources[city],context);vm.runInContext(portraitSource,context);vm.runInContext(player,context);await flush();
  return {get,body:document.body,errors,messages,imageSources,weatherButtons,sceneButtons,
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
 for(const [city,count] of [['sf',8],['home',16]]){const app=await boot(city);assert.deepEqual(app.errors,[]);assert.equal(app.sceneButtons.length,count);assert.ok(app.imageSources.length>0);assert.ok(app.body.classList.contains('portrait-art'));}
});
test('standalone Taipei home player visits and wraps all sixteen scenes',async()=>{
 const app=await boot('home',false);app.sceneButtons[0].listeners.get('click')();await flush();
 const seen=new Set();for(let i=0;i<16;i++){seen.add(app.get('experience').dataset.scene);app.click('next');await flush();}
 assert.equal(seen.size,16);assert.equal(app.get('experience').dataset.scene,'midnight');assert.deepEqual(app.errors,[]);
});
