// The one-page player with real time, pair and album code; windows are stand-ins.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
const src=f=>readFile(new URL('../'+f,import.meta.url),'utf8');
const sources=await Promise.all([...['city-catalog','day-plan','paired-model','weather-now','album','postcard','ambience','visit'].map(f=>'dist/two-cities/'+f+'.js'),'src/player.js'].map(src));
function boot({search='',stored={},zone='Asia/Taipei',date='2026-12-22T21:36:00+08:00',reduced=false}={}){
  const store=new Map(Object.entries(stored).map(([k,v])=>[k,JSON.stringify(v)]));let now=Date.parse(date);const frames=[],windows={};
  class Clock extends Date{constructor(...a){super(...(a.length?a:[now]));}static now(){return now;}}
  const zoned={DateTimeFormat:function(...a){return a.length?new Intl.DateTimeFormat(...a):{resolvedOptions:()=>({timeZone:zone})};}};
  const nodes=new Map(),events=new Map(),timers=new Map();let timer=0,url='https://quiet-hours.vercel.app/next/'+search;
  function get(id){if(!nodes.has(id)){const classes=new Set(),attrs=new Map(),listeners=new Map();nodes.set(id,{id,dataset:{base:'../',trial:'true'},value:'',textContent:'',hidden:['about','daily-offer','postcards','card-notice'].includes(id),checked:false,removed:false,remove(){this.removed=true;},listeners,addEventListener:(k,v)=>listeners.set(k,v),focus(){},getAttribute:k=>attrs.get(k),setAttribute:(k,v)=>attrs.set(k,String(v)),classList:{add:c=>classes.add(c),remove:c=>classes.delete(c),contains:c=>classes.has(c),toggle(c,force){const on=force??!classes.has(c);classes[on?'add':'delete'](c);return on;}}});}return nodes.get(id);}
  const SceneWindow={clock:n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0'),create(root,options){
   const w={root,options,loads:[],updates:[],held:false,index:0,panel:false,motion:null,ticks:0,shown:null,load(city,o){w.city=city;w.daily=o.daily;w.loads.push(city);w.held=false;},update(at,o={}){w.updates.push({at,...o});if(o.release)w.held=false;if(o.select!=null)w.index=o.select;},hold(){w.held=!w.held;},nextIndex:()=>w.index+1,status:()=>w.shown&&{...w.shown,held:w.held},isPanelOpen:()=>w.panel,openPanel(v){w.panel=v;},setMotion(v){w.motion=v;},tick(){w.ticks++;},resize(){},retry(){},refreshWeather(){}};windows[root.id]=w;return w;}};
  const document={getElementById:get,body:get('body'),documentElement:get('html'),querySelector:()=>null,addEventListener:(k,v)=>events.set(k,v)},window={addEventListener(){}};
  const context=vm.createContext({window,document,SceneWindow,matchMedia:()=>({matches:reduced,addEventListener(){}}),localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},navigator:{},Date:Clock,Intl:zoned,URL,URLSearchParams,location:{get href(){return url;},search,hostname:'quiet-hours.vercel.app'},history:{replaceState:(_a,_b,u)=>url=String(u)},requestAnimationFrame:fn=>frames.push(fn),setTimeout(fn,ms){timers.set(++timer,{fn,ms});return timer;},clearTimeout:id=>timers.delete(id)});
  for(const source of sources)vm.runInContext(source,context);
  const app={get,windows,events,timers,saved:key=>JSON.parse(store.get(key)??'null'),setNow(iso){now=Date.parse(iso);},frame(stamp){frames.splice(0).forEach(fn=>fn(stamp));},choose(id,value){get(id).value=value;get(id).listeners.get('change')();},url:()=>url,click:id=>get(id).listeners.get('click')(),press:(key,extra={})=>events.get('keydown')({key,preventDefault(){},target:{closest:()=>null},...extra}),last:slot=>windows[slot].updates.at(-1),fire:ms=>[...timers.values()].filter(t=>t.ms===ms).at(-1).fn()};return app;
}
const PREF='quiet-hours.pair.v3',V2='quiet-hours.pair.v2',city=(app,slot)=>app.windows[slot].city;

test('both windows share one instant; choosing a scene previews, and now releases both holds',()=>{
 const app=boot();assert.equal(app.last('left').at,app.last('right').at);app.windows.left.options.onPick(4);assert.equal(app.last('left').select,4);assert.equal(app.last('right').select,null);assert.equal(app.last('left').at,app.last('right').at);assert.match(app.get('difference').textContent,/^預覽中/);assert.equal(app.get('live').hidden,false);
 app.click('live');for(const slot of ['left','right'])assert.equal(app.last(slot).release,true);assert.equal(app.last('left').at,Date.parse('2026-12-22T21:36:00+08:00'));assert.equal(app.get('live').hidden,true);
});
test('a new visitor gets their own city and a daily window, with a clean address',()=>{
 const app=boot();assert.equal(city(app,'right'),'taipei');assert.notEqual(city(app,'left'),'taipei');assert.equal(app.windows.left.daily,true);assert.equal(app.windows.right.daily,false);assert.equal(new URL(app.url()).search,'');assert.equal(app.get('left-city').value,'daily');assert.equal(app.saved(PREF),null);
 const seen=app.saved('quiet-hours.seen-cities.v1');assert.deepEqual(seen,[city(app,'left')]);assert.notEqual(city(boot({stored:{'quiet-hours.seen-cities.v1':seen}}),'left'),city(app,'left'));assert.equal(city(boot({zone:'Europe/London'}),'right'),'london');
});
test('the trial address is never counted as a visit',()=>{assert.equal(boot().saved('quiet-hours.first-day.v1'),null);});
test('the daily window changes at midnight, but not during a preview',()=>{
 const app=boot({date:'2026-12-22T23:59:50+08:00'}),before=city(app,'left');app.frame(1);app.frame(300);app.windows.left.options.onPick(2);app.setNow('2026-12-23T00:00:10+08:00');app.frame(600);app.frame(900);assert.equal(city(app,'left'),before);
 app.click('live');app.frame(1200);app.frame(1500);assert.notEqual(city(app,'left'),before);assert.equal(city(app,'right'),'taipei');
});
test('a quiet minute after a preview returns to now and keeps holds',()=>{
 const app=boot();app.windows.left.options.onPick(2);app.fire(60000);assert.equal(app.last('right').release,false);assert.equal(app.last('right').at,Date.parse('2026-12-22T21:36:00+08:00'));assert.doesNotMatch(app.get('difference').textContent,/預覽中/);
});
test('choosing a city pins the pair; choosing daily releases it; swapping keeps it',()=>{
 const app=boot();app.choose('left-city','kyoto');assert.deepEqual(app.saved(PREF),{mode:'pinned',left:'kyoto',right:'taipei'});assert.equal(new URL(app.url()).searchParams.get('left'),'kyoto');assert.equal(app.windows.left.daily,false);
 const again=boot({stored:{[PREF]:app.saved(PREF)}});assert.equal(city(again,'left'),'kyoto');again.choose('left-city','daily');assert.equal(again.saved(PREF).host,'taipei');
 const swapped=boot();swapped.click('swap');assert.equal(swapped.get('right-city').value,'daily');const later=boot({stored:{[PREF]:swapped.saved(PREF)}});assert.equal(later.windows.right.daily,true);assert.equal(city(later,'left'),'taipei');
 for(const host of ['paris','shanghai']){const one=boot();one.choose('right-city',host);assert.equal(one.saved(PREF).host,host);assert.notEqual(city(one,'left'),host);}
 const steady=boot({stored:{'quiet-hours.seen-cities.v1':['paris']}}),guest=city(steady,'left');steady.choose('right-city','paris');assert.equal(city(steady,'left'),guest);
 const same=boot({stored:{[PREF]:{mode:'pinned',left:'paris',right:'kyoto'}}});same.choose('left-city','kyoto');assert.deepEqual([city(same,'left'),city(same,'right')],['kyoto','paris']);
});
test('earlier visitors keep their pair, are asked, and an old bookmark stops freezing the window',()=>{
 const search='?left=sydney&right=taipei',stored={[V2]:{left:'sydney',right:'taipei'}},app=boot({search,stored});assert.equal(city(app,'left'),'sydney');assert.equal(app.get('daily-offer').hidden,false);app.click('offer-daily');assert.equal(app.saved(PREF).mode,'daily');
 assert.equal(boot({search,stored:{...stored,[PREF]:app.saved(PREF)}}).get('left-city').value,'daily');const keep=boot({search,stored});keep.click('offer-keep');assert.deepEqual(keep.saved(PREF),{mode:'pinned',left:'sydney',right:'taipei'});
});
test('shared links and damaged choices are handled as before',()=>{
 const pref={mode:'daily',host:'taipei',side:'left'},app=boot({search:'?left=LHR&right=paris',stored:{[PREF]:pref}});assert.deepEqual([city(app,'left'),city(app,'right')],['london','paris']);assert.deepEqual(app.saved(PREF),pref);
 for(const bad of [{mode:'pinned',left:'mars',right:'taipei'},{mode:'daily',host:'mars'},[],7]){const one=boot({stored:{[PREF]:bad}});assert.equal(one.get('left-city').value,'daily');assert.equal(city(one,'right'),'taipei');}
});
test('one city fills the page, changes no saved pair and collects no cards',()=>{
 const pref={mode:'pinned',left:'paris',right:'taipei'},app=boot({search:'?city=KYOTO',stored:{[PREF]:pref}});assert.deepEqual(Object.keys(app.windows),['left']);assert.equal(city(app,'left'),'kyoto');assert.equal(app.windows.left.options.whole,true);assert.equal(app.get('right').removed,true);assert.ok(app.get('body').classList.contains('single'));
 app.windows.left.shown={index:0,weather:null};for(let i=1;i<900;i++)app.frame(i*125);assert.equal(app.saved('quiet-hours.album.v1'),null);app.click('left-next');assert.equal(app.get('live').hidden,false);assert.deepEqual(app.saved(PREF),pref);assert.equal(new URL(app.url()).search,'?city=KYOTO');
});
test('the panel acts on the window shown on that side, also after swapping',()=>{
 const app=boot();app.click('left-hold');assert.equal(app.windows.left.held,true);assert.equal(app.get('left-hold').textContent,'恢復換景');app.click('swap');assert.equal(app.get('right-hold').textContent,'恢復換景');app.click('about-button');app.click('left-scenes');assert.equal(app.windows.right.panel,true);assert.equal(app.windows.left.panel,false);assert.equal(app.get('about').hidden,true);
 app.press('Escape');assert.equal(app.windows.right.panel,false);
});
test('panels close by themselves and controls fade only when nothing is open',()=>{
 const app=boot();app.click('about-button');app.fire(4500);assert.equal(app.get('body').classList.contains('quiet-idle'),false);app.fire(20000);assert.equal(app.get('about').hidden,true);app.fire(4500);assert.ok(app.get('body').classList.contains('quiet-idle'));app.events.get('pointermove')();assert.equal(app.get('body').classList.contains('quiet-idle'),false);
});
test('keys work on the window last pointed at, not inside form fields',()=>{
 const app=boot();app.press('h');assert.equal(app.windows.left.held,true);app.get('right').listeners.get('pointerover')();app.press('h');assert.equal(app.windows.right.held,true);app.press('ArrowRight');assert.equal(app.last('right').select,1);
 const count=app.windows.right.updates.length;app.press('ArrowRight',{target:{closest:()=>({})}});app.press('h',{ctrlKey:true});assert.equal(app.windows.right.updates.length,count);assert.equal(app.windows.right.held,true);
});
test('one loop draws both windows; reduced motion starts still and can be turned on',()=>{
 const app=boot();for(let i=1;i<20;i++)app.frame(i*50);assert.ok(app.windows.left.ticks>5);assert.equal(app.windows.left.ticks,app.windows.right.ticks);
 const calm=boot({reduced:true});assert.equal(calm.windows.left.motion,false);calm.get('motion').checked=true;calm.get('motion').listeners.get('change')();assert.equal(calm.windows.right.motion,true);
});
test('looking at now collects one card and the cats; previews and held scenes collect none',()=>{
 const app=boot(),album=()=>app.saved('quiet-hours.album.v1');let stamp=1;const look=s=>{for(let i=0;i<s*8;i++)app.frame(stamp+=125);};const weather={t:18,code:0,day:false};app.windows.left.shown={index:1,weather};app.windows.right.shown={index:14,weather};app.windows.right.held=true;
 app.windows.left.options.onPick(2);look(70);assert.equal(album(),null);app.setNow('2026-12-22T21:36:00+08:00');app.windows.left.index=1;app.click('live');app.windows.right.held=true;look(12);assert.deepEqual(Object.keys(album().cats).map(k=>k.split('/')[0]),[city(app,'left')]);look(60);
 assert.equal(album().cards.length,1);assert.deepEqual(album().cards[0].right.weather,weather);assert.equal(app.get('card-notice').hidden,false);
});
test('dragging the time previews both windows',()=>{
 const app=boot();app.get('scrub').value='360';app.get('scrub').listeners.get('input')();assert.equal(new Date(app.last('left').at).getHours(),6);assert.equal(app.last('left').at,app.last('right').at);assert.equal(app.get('scrub-time').textContent,'06:00');app.click('live');assert.equal(app.get('scrub-time').textContent,'此刻');
});
