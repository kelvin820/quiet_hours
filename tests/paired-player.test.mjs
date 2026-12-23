import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
const sources=await Promise.all(['city-catalog.js','day-plan.js','paired-model.js','weather-now.js','album.js','postcard.js','ambience.js','visit.js','paired.js'].map(f=>readFile(new URL('../dist/two-cities/'+f,import.meta.url),'utf8')));
function boot({search='',stored={},zone='Asia/Taipei',date='2026-12-22T21:36:00+08:00'}={}){
  const store=new Map(Object.entries(stored).map(([k,v])=>[k,JSON.stringify(v)]));let now=Date.parse(date);const frames=[];
  class Clock extends Date{constructor(...a){super(...(a.length?a:[now]));}static now(){return now;}}
  const zoned={DateTimeFormat:function(...a){return a.length?new Intl.DateTimeFormat(...a):{resolvedOptions:()=>({timeZone:zone})};}};
  const nodes=new Map(),events=new Map(),timers=new Map(),sent={left:[],right:[]};let timer=0,url='https://quiet-hours.vercel.app/'+search;
  function get(id){if(!nodes.has(id)){const classes=new Set(),attrs=new Map(),listeners=new Map();nodes.set(id,{id,dataset:{base:'../'},value:'',textContent:'',hidden:['about','daily-offer','postcards','card-notice'].includes(id),checked:false,disabled:false,listeners,addEventListener:(k,v)=>listeners.set(k,v),focus(){},getAttribute:k=>attrs.get(k),setAttribute:(k,v)=>attrs.set(k,String(v)),classList:{add:c=>classes.add(c),remove:c=>classes.delete(c),contains:c=>classes.has(c),toggle(c){if(classes.has(c)){classes.delete(c);return false;}classes.add(c);return true;}}});}return nodes.get(id);}
  for(const city of ['left','right'])get(city).contentWindow={postMessage:m=>sent[city].push(m)};
  const document={getElementById:get,body:get('body'),documentElement:get('html'),querySelector:()=>null,addEventListener:(k,v)=>events.set(k,v)};
  const windowEvents=new Map(),window={addEventListener:(k,v)=>windowEvents.set(k,v)};
  const context=vm.createContext({window,document,localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},navigator:{},Date:Clock,Intl:zoned,URL,URLSearchParams,location:{get href(){return url;},search,hostname:'localhost'},history:{replaceState:(_a,_b,u)=>url=String(u)},requestAnimationFrame:fn=>frames.push(fn),setTimeout(fn,ms){timers.set(++timer,{fn,ms});return timer;},clearTimeout:id=>timers.delete(id)});
  for(const source of sources)vm.runInContext(source,context);
  return {get,sent,events,timers,saved:key=>JSON.parse(store.get(key)??'null'),setNow(iso){now=Date.parse(iso);},frame(stamp){frames.splice(0).forEach(fn=>fn(stamp));},choose(id,value){get(id).value=value;get(id).listeners.get('change')();},url:()=>url,click:id=>get(id).listeners.get('click')(),message:(city,data)=>windowEvents.get('message')({source:city?get(city).contentWindow:{},data})};
}
test('paired parent shares one instant, validates sender, and resets both holds on live',()=>{
  const app=boot();app.message('left',{type:'quiet-hours:ready'});
  const last=city=>app.sent[city].filter(m=>m.type==='quiet-hours:sync').at(-1);
  assert.equal(last('left').instant,last('right').instant);
  const first=last('left').instant;app.message(null,{type:'quiet-hours:request',command:'next',index:4});assert.equal(last('left').instant,first);
  app.message('left',{type:'quiet-hours:request',command:'next',index:4});assert.equal(last('left').selectIndex,4);assert.equal(last('left').mode,'preview');assert.equal(last('left').instant,last('right').instant);
  app.click('live');for(const city of ['left','right']){assert.equal(last(city).mode,'live');assert.equal(last(city).resetHold,true);}
});
test('idle parent fades both players; child activity restores controls; swap keeps time',()=>{
  const app=boot();Array.from(app.timers.values()).find(t=>t.ms===4500).fn();assert.ok(app.get('body').classList.contains('quiet-idle'));
  for(const city of ['left','right'])assert.equal(app.sent[city].at(-1).idle,true);
  app.message('right',{type:'quiet-hours:activity'});assert.equal(app.get('body').classList.contains('quiet-idle'),false);
  for(const city of ['left','right'])assert.equal(app.sent[city].at(-1).idle,false);
  app.click('swap');assert.ok(app.get('cities').classList.contains('swapped'));assert.equal(app.saved('quiet-hours.pair.v3').side,'right');
});

test('global settings close automatically and report their collapsed state',()=>{
 const app=boot();app.click('about-button');assert.equal(app.get('about').hidden,false);
 const timeout=Array.from(app.timers.values()).find(t=>t.ms===20000);assert.ok(timeout);timeout.fn();assert.equal(app.get('about').hidden,true);assert.equal(app.get('about-button').getAttribute('aria-expanded'),'false');
});

const PREF='quiet-hours.pair.v3',V2='quiet-hours.pair.v2',city=(app,slot)=>/\/([a-z]+)-(?:eight|sixteen)\//.exec(app.get(slot).src)[1];
test('a new visitor gets their own city and a daily window, with a clean address',()=>{
 const app=boot();assert.equal(city(app,'right'),'taipei');const first=city(app,'left');assert.notEqual(first,'taipei');assert.match(app.get('left').src,/daily=1/);assert.doesNotMatch(app.get('right').src,/daily=1/);
 assert.equal(new URL(app.url()).search,'');assert.equal(app.get('left-city').value,'daily');assert.match(app.get('left-date').textContent,/今天的窗/);assert.doesNotMatch(app.get('right-date').textContent,/今天的窗/);assert.equal(app.get('daily-offer').hidden,true);
 assert.equal(app.saved(PREF),null);
 assert.notEqual(city(boot({date:'2026-12-23T21:36:00+08:00'}),'left'),first);assert.equal(city(boot({zone:'Europe/London'}),'right'),'london');
});
test('an open page changes its daily window at midnight, but not during a preview',()=>{
 const app=boot({date:'2026-12-22T23:59:50+08:00'}),before=city(app,'left');app.frame(1);app.frame(300);
 app.message('left',{type:'quiet-hours:request',command:'next',index:2});app.setNow('2026-12-23T00:00:10+08:00');app.frame(600);app.frame(900);assert.equal(city(app,'left'),before);
 app.click('live');app.frame(1200);app.frame(1500);assert.notEqual(city(app,'left'),before);assert.equal(city(app,'right'),'taipei');
});
test('previews say so and return both windows to now after a quiet minute',()=>{
 const app=boot();app.message('left',{type:'quiet-hours:request',command:'next',index:2});assert.match(app.get('difference').textContent,/^預覽中/);
 const timer=[...app.timers.values()].filter(t=>t.ms===60000);assert.equal(timer.length,1);timer[0].fn();const last=app.sent.right.filter(m=>m.type==='quiet-hours:sync').at(-1);
 assert.equal(last.mode,'live');assert.equal(last.resetHold,false);assert.equal(last.instant,Date.parse('2026-12-22T21:36:00+08:00'));assert.doesNotMatch(app.get('difference').textContent,/預覽中/);
});
test('choosing a city pins the pair; choosing daily again releases it',()=>{
 const app=boot();app.choose('left-city','kyoto');assert.deepEqual(app.saved(PREF),{mode:'pinned',left:'kyoto',right:'taipei'});assert.equal(new URL(app.url()).searchParams.get('left'),'kyoto');assert.doesNotMatch(app.get('left').src,/daily=1/);
 const again=boot({stored:{[PREF]:app.saved(PREF)}});assert.equal(city(again,'left'),'kyoto');assert.equal(again.get('daily-offer').hidden,true);
 again.choose('left-city','daily');assert.equal(again.saved(PREF).mode,'daily');assert.equal(again.saved(PREF).host,'taipei');assert.equal(new URL(again.url()).search,'');
});
test('changing the other side keeps the daily window and never duplicates a city',()=>{
 for(const host of ['paris','shanghai','kyoto','nyc']){const app=boot();app.choose('right-city',host);assert.equal(app.saved(PREF).host,host);assert.equal(city(app,'right'),host);assert.notEqual(city(app,'left'),host);}
});
test('a daily window survives swapping sides and reloading',()=>{
 const app=boot();app.click('swap');assert.equal(app.get('right-city').value,'daily');const again=boot({stored:{[PREF]:app.saved(PREF)}});assert.equal(city(again,'left'),'taipei');assert.notEqual(city(again,'right'),'taipei');
 const next=boot({stored:{'quiet-hours.seen-cities.v1':[city(app,'left')]}});assert.notEqual(city(next,'left'),city(app,'left'));
});
test('earlier visitors keep their pair, are asked, and an old bookmark stops freezing the window',()=>{
 const search='?left=sydney&right=taipei',stored={[V2]:{left:'sydney',right:'taipei'}},app=boot({search,stored});
 assert.equal(city(app,'left'),'sydney');assert.equal(app.get('daily-offer').hidden,false);assert.equal(app.saved(PREF),null);
 app.click('offer-daily');assert.equal(app.get('daily-offer').hidden,true);assert.equal(app.saved(PREF).mode,'daily');
 const later=boot({search,stored:{...stored,[PREF]:app.saved(PREF)},date:'2026-12-24T21:36:00+08:00'});assert.equal(later.get('left-city').value,'daily');assert.equal(new URL(later.url()).search,'');
 const keep=boot({search,stored});keep.click('offer-keep');assert.deepEqual(keep.saved(PREF),{mode:'pinned',left:'sydney',right:'taipei'});
 assert.equal(boot({stored:{...stored,'quiet-hours.daily-offer':3}}).get('daily-offer').hidden,true);
});
test('a shared link shows its pair without overwriting a saved choice',()=>{
 const pref={mode:'daily',host:'taipei',side:'left'},app=boot({search:'?left=LHR&right=paris',stored:{[PREF]:pref}});
 assert.equal(city(app,'left'),'london');assert.equal(city(app,'right'),'paris');assert.deepEqual(app.saved(PREF),pref);assert.equal(app.get('left-city').value,'london');
 const same=boot({search:'?left=taipei&right=taipei'});assert.notEqual(city(same,'left'),city(same,'right'));
});
test('damaged saved choices fall back to the daily window',()=>{
 for(const bad of [{mode:'pinned',left:'mars',right:'taipei'},{mode:'daily',host:'mars'},[],7,{mode:'pinned',left:'paris',right:'paris'}]){const app=boot({stored:{[PREF]:bad}});assert.equal(app.get('left-city').value,'daily');assert.equal(city(app,'right'),'taipei');}
});
test('the panel commands the window shown on that side, also after swapping',()=>{
 const app=boot(),last=slot=>app.sent[slot].filter(m=>m.type==='quiet-hours:command').at(-1)?.command;app.click('left-hold');assert.equal(last('left'),'hold');assert.equal(last('right'),undefined);
 app.click('swap');app.click('left-next');assert.equal(last('right'),'next');app.click('about-button');app.click('right-scenes');assert.equal(last('left'),'panel');assert.equal(app.get('about').hidden,true);
});
test('dragging the time previews both windows and offers the way back',()=>{
 const app=boot();assert.equal(app.get('live').hidden,true);app.get('scrub').value='360';app.get('scrub').listeners.get('input')();
 const last=slot=>app.sent[slot].filter(m=>m.type==='quiet-hours:sync').at(-1);assert.equal(last('left').mode,'preview');assert.equal(last('left').instant,last('right').instant);assert.equal(new Date(last('left').instant).getHours(),6);assert.equal(app.get('live').hidden,false);assert.equal(app.get('scrub-time').textContent,'06:00');
 app.click('live');assert.equal(app.get('live').hidden,true);assert.equal(app.get('scrub-time').textContent,'此刻');
});
test('looking at now collects one card and the cats; previews and held scenes collect no cats',()=>{
 const app=boot(),album=()=>app.saved('quiet-hours.album.v1');let stamp=1;const look=s=>{for(let i=0;i<s*8;i++)app.frame(stamp+=125);};
 const status=(slot,index,held=false)=>app.message(slot,{type:'quiet-hours:status',city:city(app,slot).replace('taipei','taipei'),index,held,weather:{t:18,code:0,day:false}});
 status('left',1);status('right',14,true);app.message('left',{type:'quiet-hours:request',command:'next',index:2});look(70);assert.equal(album(),null);
 app.click('live');look(12);assert.equal(Object.keys(album().cats).length,1);assert.match(Object.keys(album().cats)[0],new RegExp('^'+city(app,'left')+'/'));look(60);
 assert.equal(album().cards.length,1);assert.equal(album().cards[0].right.city,'taipei');assert.deepEqual(album().cards[0].right.weather,{t:18,code:0,day:false});assert.equal(app.get('card-notice').hidden,false);assert.match(app.get('cards-button').getAttribute('aria-label'),/今天的明信片到了/);
 app.message('left',{type:'quiet-hours:status',city:'mars',index:1});app.message('left',{type:'quiet-hours:status',city:city(app,'left'),index:99});look(1);
});
