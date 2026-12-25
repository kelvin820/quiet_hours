// The window component with the real time plan and city data, on a small stand-in page.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
const src=f=>readFile(new URL('../'+f,import.meta.url),'utf8');
const sources=await Promise.all(['dist/two-cities/city-catalog.js','dist/paris-eight/portrait-art.js','dist/two-cities/day-plan.js','dist/two-cities/paired-model.js','dist/two-cities/weather-now.js','src/new-year.js','src/scene.js'].map(src));
const flush=()=>new Promise(r=>setTimeout(r,5));
function boot({stored={},size=[960,1080],ratio=1,whole=false,together=false,meeting=null,code=71,extra=''}={}){
  const store=new Map(Object.entries(stored).map(([k,v])=>[k,JSON.stringify(v)])),images=[],timers=[],errors=[];let failing=false;
  const make=()=>{const attrs=new Map(),classes=new Set(),listeners=new Map(),node={textContent:'',hidden:false,dataset:{},style:{setProperty(k,v){this[k]=v;}},children:[],listeners,classList:{add:c=>classes.add(c),remove:c=>classes.delete(c),contains:c=>classes.has(c),toggle(c,on){classes[on?'add':'delete'](c);}},append(...v){node.children.push(...v);v.forEach(c=>c.parent=node);},replaceChildren(...v){node.children=v;},remove(){node.parent.children.splice(node.parent.children.indexOf(node),1);},focus(){},getAttribute:k=>attrs.get(k)??null,setAttribute:(k,v)=>attrs.set(k,String(v)),addEventListener:(k,f)=>listeners.set(k,f),getBoundingClientRect:()=>({left:0,top:0,width:100,height:50}),getContext:()=>new Proxy({},{get:(t,k)=>t[k]??(()=>({addColorStop(){}}))})};return node;};
  const parts={},root=Object.assign(make(),{clientWidth:size[0],clientHeight:size[1],querySelector:q=>parts[/"([\w-]+)"/.exec(q)[1]]??=make()});root.querySelector('[data-part="panel"]').hidden=true;
  class Image{constructor(){Object.assign(this,make());}set src(v){images.push(v);queueMicrotask(()=>failing?this.onerror():this.onload());}}
  const SceneArt={widths:[960,1182],url:(c,s,w)=>`art/${c}/${s}-${w}.webp`,...(meeting?{meeting,meetingUrl:(s,f,w)=>`meeting/${s}-${f}-${w}.webp`}:{})};
  const context=vm.createContext({document:{hidden:false,createElement:make},Image,SceneArt,WindowLabel:{choose:()=>({ink:true,veil:.2}),room:()=>120},Postcard:{haze:()=>({})},Intl,Date,devicePixelRatio:ratio,AbortController,fetch:async()=>({ok:true,json:async()=>({current:{time:Math.floor(Date.now()/1000),temperature_2m:3.4,weather_code:code,cloud_cover:90,is_day:0}})}),localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},setTimeout:(fn,ms)=>timers.push({fn,ms}),clearTimeout(){},queueMicrotask,console:{error:e=>errors.push(e)}});
  sources.forEach((source,i)=>{if(i===2)vm.runInContext(extra,context);vm.runInContext(source,context);});
  const picked=[],w=context.SceneWindow.create(root,{whole,together,reduced:()=>true,onPick:i=>picked.push(i)});
  return {w,root,parts,images,timers,errors,picked,api:context.SceneWindow,fail:v=>failing=v,saved:k=>JSON.parse(store.get(k)??'null'),scene:()=>parts.scenery.children.at(-1)?.dataset.scene};
}
const at=iso=>Date.parse(iso),NOON=at('2026-12-22T04:30:00Z'); // 12:30 in Hong Kong and Shanghai

test('the painting covers half a screen, or is shown whole for one city',()=>{
 const {api}=boot(),close=(a,b)=>assert.ok(Math.abs(a-b)<.01,a+' '+b);
 for(const [w,h] of [[960,1080],[1280,1080],[390,422],[700,1200]]){const cover=api.layout(w,h),all=api.layout(w,h,{whole:true});close(cover.w/cover.h,8/9);close(all.w/all.h,8/9);assert.ok(cover.w>=w-.01&&cover.h>=h-.01);assert.ok(all.w<=w+.01&&all.h<=h+.01);}
 const low=api.layout(1280,1080,{fy:.8});assert.ok(low.y<0&&low.y>=-(low.h-1080)/2);assert.equal(api.widthFor(960,1),960);assert.equal(api.widthFor(960,1.5),1182);assert.equal(api.widthFor(390,2),960);
});
test('a window follows the time it is given and labels itself',async()=>{
 const {w,parts,scene,root,errors}=boot();w.load('hongkong');w.update(NOON);await flush();assert.equal(scene(),'noon');assert.equal(parts.clock.textContent,'12:30');assert.equal(parts.city.textContent,'香港');assert.match(parts.date.textContent,/12月22日/);assert.equal(parts.weather.textContent,'3° · 下雪');assert.equal(root.classList.contains('tucked'),false);assert.equal(root.dataset.weather,'snow');assert.ok(root.classList.contains('ink'));
 assert.deepEqual(JSON.parse(JSON.stringify(w.status())),{index:4,held:false,effect:'snow',weather:{t:3,code:71,day:false}});w.update(at('2026-12-22T14:00:00Z'));await flush();assert.equal(scene(),'evening');assert.equal(parts.scenery.children.length,2);assert.deepEqual(errors,[]);
});
test('a held scene stays while the clock runs, survives a reload, and can be released',async()=>{
 const a=boot();a.w.load('kyoto');a.w.update(NOON);await flush();const kept=a.scene();a.w.hold();a.w.update(at('2026-12-22T14:00:00Z'));await flush();assert.equal(a.scene(),kept);assert.equal(a.parts.clock.textContent,'23:00');assert.match(a.parts.date.textContent,/固定風景/);
 const key='quiet-hours.kyoto-eight.v2.paired',b=boot({stored:{[key]:a.saved(key)}});b.w.load('kyoto');b.w.update(at('2026-12-22T14:00:00Z'));await flush();assert.equal(b.scene(),kept);b.w.update(at('2026-12-22T14:00:00Z'),{release:true});await flush();assert.equal(b.scene(),'evening');assert.equal(b.saved(key).held,false);
});
test('today\'s window forgets its hold; weather choices from earlier pages carry over',async()=>{
 const {w}=boot({stored:{'quiet-hours.paris-eight.v2.daily':{held:true,index:2,weatherMode:'rain',keep:1}}});w.load('paris',{daily:true});w.update(NOON);await flush();assert.equal(w.held,false);
 const one=boot({whole:true,stored:{'quiet-hours.paris-eight.v2':{held:true,index:2,weatherMode:'rain'}}});one.w.load('paris');one.w.update(NOON);await flush();assert.equal(one.w.held,true);assert.equal(one.scene(),'breakfast');assert.equal(one.parts.weather.textContent,'示範 · 下雨');
});
test('a picture that fails is announced and tried again by itself',async()=>{
 const {w,parts,timers,fail,scene,errors}=boot();fail(true);w.load('sf');w.update(NOON);await flush();assert.equal(parts.error.hidden,false);assert.equal(w.status(),null);assert.equal(errors.length,1);
 fail(false);timers.findLast(t=>t.ms===30000).fn();await flush();assert.equal(parts.error.hidden,true);assert.ok(scene());assert.ok(w.status());
});
test('changing city never reports the old scene as the new city',async()=>{
 const {w,parts}=boot();w.load('paris');w.update(NOON);await flush();w.load('taipei');assert.equal(w.status(),null);w.update(NOON);await flush();assert.equal(parts.city.textContent,'臺北');assert.ok(w.status());
});
test('the scene list is built when opened and passes the choice on',async()=>{
 const {w,parts,picked,images}=boot({ratio:2});w.load('taipei');w.update(NOON);await flush();assert.ok(images.every(i=>i.includes('-1182.')));w.openPanel(true);assert.equal(parts.scenes.children.length,37);assert.equal(parts.weathers.children.length,4);const seventh=Number(parts.scenes.children[7].dataset.scene);parts.scenes.children[7].listeners.get('click')();assert.deepEqual(picked,[seventh]);assert.equal(parts.panel.hidden,true);
 parts.weathers.children[3].listeners.get('click')();assert.equal(parts.weather.textContent,'示範 · 下雨');
});
test('while previewing, sun or moon follows the clock; at the real time it follows the reading',async()=>{
 const day=30*86400000,noon=Math.floor(Date.now()/86400000)*86400000+day+4.5*3600000,{w,parts}=boot({code:0}); // 12:30 and 22:30 in Shanghai
 w.load('shanghai');w.update(noon);await flush();assert.equal(parts.weather.textContent,'3° · 晴天');assert.equal(parts.icon.dataset.icon,'sun');
 w.update(noon+36000000);await flush();assert.equal(parts.weather.textContent,'3° · 晴夜');assert.equal(parts.icon.dataset.icon,'moon');
 w.update(Date.now());await flush();assert.equal(parts.weather.textContent,'3° · 晴夜');assert.equal(w.status().weather.day,false);
});
test('on a phone the label stands beside a landmark, and only there',async()=>{
 const phone=boot({size:[390,421]}),{w,root}=phone;w.resize();w.load('mexicocity');w.update(at('2026-12-23T19:00:00Z'));await flush();assert.equal(phone.scene(),'noon');assert.ok(root.classList.contains('tucked'));assert.equal(root.style['--tuck'],'120px');
 w.update(at('2026-12-23T14:30:00Z'));await flush();assert.equal(phone.scene(),'breakfast');assert.equal(root.classList.contains('tucked'),false);
});
test('a scene chosen from another season stays on screen until the time moves on',async()=>{
 const {w,scene,parts,picked}=boot({extra:"CityCatalog.venice.scenes.push({...CityCatalog.venice.scenes[3],id:'autumn-test',season:'autumn'});PortraitArt.venice['autumn-test']=PortraitArt.venice.morning;"});const chosen=8,t=Date.now()+40*86400000;
 w.load('venice');w.update(t,{select:chosen});await flush();assert.equal(scene(),'autumn-test');w.update(t+200);w.update(t+400);await flush();assert.equal(scene(),'autumn-test');w.update(t+3600000);await flush();assert.notEqual(scene(),'autumn-test');
 // The list is in order of the day, so its places are not the scene numbers.
 w.openPanel(true);const at=parts.scenes.children.findIndex(n=>n.dataset.scene==='8');assert.equal(at,4);parts.scenes.children[at].listeners.get('click')();assert.deepEqual(picked,[8]);
});
test('the meeting day has its own paintings, wide on a desk and tall on a phone',async()=>{
 const meeting=JSON.parse(await src('src/meeting-art.json')),night=at('2027-01-20T14:00:00Z');
 const desk=boot({size:[1600,900],together:true,meeting});desk.w.load('taipei');desk.w.update(night,{painting:'door'});await flush();assert.equal(desk.scene(),'door');assert.ok(desk.images.includes('meeting/door-wide-2048.webp'));assert.equal(desk.parts.title.textContent,'門開了，這次不是視訊');
 desk.w.update(night,{painting:'night'});await flush();assert.equal(desk.scene(),'night');desk.w.update(night,{painting:null});await flush();assert.ok(!['door','night'].includes(desk.scene()));
 // Turning the phone swaps the shape; around midnight on New Year's Eve the city's sky comes first.
 const phone=boot({size:[390,844],ratio:2,together:true,meeting});phone.w.load('taipei');phone.w.update(night,{painting:'night'});await flush();assert.ok(phone.images.includes('meeting/night-tall-1152.webp'),phone.images.join());
 Object.assign(phone.root,{clientWidth:844,clientHeight:390});phone.w.resize();await flush();assert.ok(phone.images.some(i=>i.startsWith('meeting/night-wide')));phone.w.update(at('2026-12-31T16:00:30Z'),{painting:'night'});await flush();assert.equal(phone.scene(),'evening-yearend');
 // The two ordinary windows never show them.
 const half=boot({meeting});half.w.load('taipei');half.w.update(night,{painting:'night'});await flush();assert.notEqual(half.scene(),'night');
});
