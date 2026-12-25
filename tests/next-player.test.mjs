// The one-page player with real time, pair and album code; windows are stand-ins.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
const src=f=>readFile(new URL('../'+f,import.meta.url),'utf8');
const sources=await Promise.all([...['city-catalog','day-plan','paired-model','weather-now','album','postcard','ambience','visit'].map(f=>'dist/two-cities/'+f+'.js'),'src/new-year.js','src/sounds.js','src/quiet-timer.js','src/meeting.js','src/far-line.js','src/names.js','src/lights.js','src/player.js'].map(src));
function boot({search='',hash='',session={},stored={},zone='Asia/Taipei',date='2026-12-22T21:36:00+08:00',reduced=false,standalone=false,canFill=false,extra={}}={}){
  const store=new Map(Object.entries(stored).map(([k,v])=>[k,JSON.stringify(v)]));let now=Date.parse(date);const frames=[],windows={};
  class Clock extends Date{constructor(...a){super(...(a.length?a:[now]));}static now(){return now;}}
  const zoned={DateTimeFormat:function(...a){return a.length?new Intl.DateTimeFormat(...a):{resolvedOptions:()=>({timeZone:zone})};}};
  const nodes=new Map(),events=new Map(),timers=new Map();let timer=0,url='https://quiet-hours.vercel.app/'+search+hash;const inSession=new Map(Object.entries(session).map(([k,v])=>[k,JSON.stringify(v)])),intervals=[];
  function get(id){if(!nodes.has(id)){const classes=new Set(),attrs=new Map(),listeners=new Map();nodes.set(id,{id,dataset:{base:''},value:'',textContent:'',hidden:['about','daily-offer','postcards','card-notice','gift','timer-chip','timer-stop','timer-notice','fullscreen-help','relay','relay-chip','relay-follow','together','meet-chip','meet-line','meet-share','meet-clear'].includes(id),checked:false,removed:false,remove(){this.removed=true;},listeners,addEventListener:(k,v)=>listeners.set(k,v),focus(){},getAttribute:k=>attrs.get(k),setAttribute:(k,v)=>attrs.set(k,String(v)),style:{setProperty:(k,v)=>attrs.set(k,v)},classList:{add:c=>classes.add(c),remove:c=>classes.delete(c),contains:c=>classes.has(c),toggle(c,force){const on=force??!classes.has(c);classes[on?'add':'delete'](c);return on;}}});}return nodes.get(id);}
  const SceneWindow={clock:n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0'),create(root,options){
   const w={root,options,loads:[],updates:[],held:false,index:0,panel:false,motion:null,ticks:0,shown:null,load(city,o){w.city=city;w.daily=o.daily;w.loads.push(city);w.held=false;},update(at,o={}){w.updates.push({at,...o});if(o.release)w.held=false;if(o.select!=null)w.index=o.select;},hold(){w.held=!w.held;},nextIndex:()=>w.index+1,status:()=>w.shown&&{...w.shown,held:w.held},isPanelOpen:()=>w.panel,openPanel(v){w.panel=v;},setMotion(v){w.motion=v;},tick(){w.ticks++;},resize(){},retry(){},refreshWeather(){},relabel(){w.label=options.nameOf(w.city);}};windows[root.id]=w;return w;}};
  if(canFill)get('html').requestFullscreen=async()=>{get('html').filled=true;};
  const document={title:'兩地之間',createElement:()=>({}),head:{append(){}},getElementById:get,body:get('body'),documentElement:get('html'),querySelector:()=>null,addEventListener:(k,v)=>events.set(k,v)},window={addEventListener(){}};
  const context=vm.createContext({...extra,window,document,SceneWindow,matchMedia:q=>({matches:q.includes('display-mode')?standalone:reduced,addEventListener(){}}),localStorage:{getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)},sessionStorage:{getItem:k=>inSession.get(k)??null,setItem:(k,v)=>inSession.set(k,v),removeItem:k=>inSession.delete(k)},setInterval:fn=>intervals.push(fn),navigator:{},Date:Clock,Intl:zoned,URL,URLSearchParams,location:{get href(){return url;},search,hash,hostname:'quiet-hours.vercel.app'},history:{replaceState:(_a,_b,u)=>url=String(u)},requestAnimationFrame:fn=>frames.push(fn),setTimeout(fn,ms){timers.set(++timer,{fn,ms});return timer;},clearTimeout:id=>timers.delete(id)});
  for(const source of sources)vm.runInContext(source,context);
  const app={get,windows,events,timers,saved:key=>JSON.parse(store.get(key)??'null'),setNow(iso){now=Date.parse(iso);},frame(stamp){frames.splice(0).forEach(fn=>fn(stamp));},choose(id,value){get(id).value=value;get(id).listeners.get('change')();},url:()=>url,second:()=>intervals.forEach(fn=>fn()),session:key=>JSON.parse(inSession.get(key)??'null'),input(id,value,type='change'){get(id).value=value;get(id).listeners.get(type)();},click:id=>get(id).listeners.get('click')(),press:(key,extra={})=>events.get('keydown')({key,preventDefault(){},target:{closest:()=>null},...extra}),last:slot=>windows[slot].updates.at(-1),fire:ms=>[...timers.values()].filter(t=>t.ms===ms).at(-1).fn()};return app;
}
const PREF='quiet-hours.pair.v3',V2='quiet-hours.pair.v2',city=(app,slot)=>app.windows[slot].city;

test('both windows share one instant; choosing a scene previews, and now releases both holds',()=>{
 const app=boot();assert.equal(app.last('left').at,app.last('right').at);app.windows.left.options.onPick(3);assert.equal(app.last('left').select,3);assert.equal(app.last('right').select,null);assert.equal(app.last('left').at,app.last('right').at);assert.match(app.get('difference').textContent,/^預覽中/);assert.equal(app.get('live').hidden,false);
 app.click('live');for(const slot of ['left','right'])assert.equal(app.last(slot).release,true);assert.equal(app.last('left').at,Date.parse('2026-12-22T21:36:00+08:00'));assert.equal(app.get('live').hidden,true);
});
test('a new visitor gets their own city and a daily window, with a clean address',()=>{
 const app=boot();assert.equal(city(app,'right'),'taipei');assert.notEqual(city(app,'left'),'taipei');assert.equal(app.windows.left.daily,true);assert.equal(app.windows.right.daily,false);assert.equal(new URL(app.url()).search,'');assert.equal(app.get('left-city').value,'daily');assert.equal(app.saved(PREF),null);
 const seen=app.saved('quiet-hours.seen-cities.v1');assert.deepEqual(seen,[city(app,'left')]);assert.notEqual(city(boot({stored:{'quiet-hours.seen-cities.v1':seen}}),'left'),city(app,'left'));assert.equal(city(boot({zone:'Europe/London'}),'right'),'london');
});
test('opening the page counts one first day',()=>{assert.deepEqual(boot().saved('quiet-hours.first-day.v1'),{first:Date.UTC(2026,11,22)/86400000});});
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
test('a named city shows its name, keeps it, and an empty name removes it',()=>{
 const app=boot({stored:{[PREF]:{mode:'pinned',left:'london',right:'taipei'}}});app.click('about-button');app.input('left-name','  媽媽\u0007 ');assert.deepEqual(app.saved('quiet-hours.names.v1'),{london:'媽媽'});assert.equal(app.windows.left.label,'媽媽的窗');assert.equal(app.windows.right.label,'');
 const again=boot({stored:{'quiet-hours.names.v1':{london:'媽媽',mars:'x',paris:7},[PREF]:app.saved(PREF)}});again.click('about-button');assert.equal(again.get('left-name').value,'媽媽');again.click('swap');again.click('about-button');again.click('about-button');assert.equal(again.get('right-name').value,'媽媽');
 again.input('right-name','');assert.deepEqual(again.saved('quiet-hours.names.v1'),{});
});
test('a window sent by link is shown, and only kept when the visitor says so',()=>{
 const link={search:'?left=london',hash:'#from='+encodeURIComponent('女兒')},app=boot(link);assert.deepEqual([city(app,'left'),city(app,'right')],['london','taipei']);assert.equal(app.get('gift').hidden,false);assert.match(app.get('gift-text').textContent,/^女兒把倫敦的窗傳給你。那裡現在是 13:36/);assert.equal(app.windows.left.options.nameOf('london'),'女兒的窗');assert.equal(app.saved('quiet-hours.names.v1'),null);assert.equal(app.saved(PREF),null);
 app.click('gift-later');assert.equal(app.get('gift').hidden,true);assert.equal(app.windows.left.options.nameOf('london'),'');assert.equal(new URL(app.url()).hash,'');assert.equal(app.saved(PREF),null);
 const kept=boot(link);kept.click('gift-keep');assert.deepEqual(kept.saved(PREF),{mode:'pinned',left:'london',right:'taipei'});assert.deepEqual(kept.saved('quiet-hours.names.v1'),{london:'女兒'});assert.equal(new URL(kept.url()).hash,'');assert.equal(kept.get('gift-keep').textContent,'傳回去');kept.click('gift-keep');assert.equal(kept.get('about').hidden,false);assert.equal(kept.get('share-city').value,'taipei');
 const pref={mode:'pinned',left:'london',right:'taipei'};assert.equal(boot({...link,stored:{[PREF]:pref,'quiet-hours.names.v1':{london:'女兒'}}}).get('gift').hidden,true);assert.equal(boot({hash:link.hash}).get('gift').hidden,true);
});
test('on New Year\'s Eve the random window travels with the year; a chosen pair does so only when asked and returns',()=>{
 const eve={date:'2026-12-31T23:20:00+08:00'},app=boot(eve);assert.ok(['shanghai','hongkong'].includes(city(app,'left')));assert.equal(city(app,'right'),'taipei');assert.match(app.get('relay-chip').textContent,/^下一站 (上海|香港) · 40 分$/);assert.equal(new URL(app.url()).search,'');
 app.setNow('2027-01-01T00:05:00+08:00');app.frame(1);app.frame(200);app.frame(400);assert.match(app.get('relay-chip').textContent,/· 2027 到了$/);app.setNow('2027-01-01T00:16:00+08:00');app.frame(600);app.frame(900);assert.equal(city(app,'left'),'bangkok');assert.equal(city(app,'right'),'taipei');
 app.choose('left-city','paris');app.frame(1200);app.frame(1500);assert.equal(city(app,'left'),'paris');
 const pref={mode:'pinned',left:'london',right:'taipei'},pinned=boot({...eve,stored:{[PREF]:pref}});assert.equal(city(pinned,'left'),'london');pinned.click('relay-chip');assert.equal(pinned.get('relay-follow').hidden,false);pinned.click('relay-follow');assert.ok(['shanghai','hongkong'].includes(city(pinned,'left')));assert.deepEqual(pinned.saved(PREF),pref);assert.equal(new URL(pinned.url()).search,'?relay=1');
 pinned.click('swap');assert.deepEqual(pinned.saved(PREF),pref);pinned.click('relay-follow');assert.equal(city(pinned,'left'),'london');assert.equal(new URL(pinned.url()).searchParams.has('relay'),false);
 const sent=boot({...eve,search:'?relay=1',stored:{[PREF]:pref}});assert.ok(['shanghai','hongkong'].includes(city(sent,'left')));sent.setNow('2027-01-01T20:30:00+08:00');sent.frame(1);sent.frame(200);sent.frame(400);assert.equal(city(sent,'left'),'london');assert.equal(sent.get('relay-chip').hidden,true);
 const usual=boot({date:'2027-03-01T12:00:00+08:00',search:'?relay=1'});assert.equal(usual.get('relay-chip').hidden,true);assert.equal(new URL(usual.url()).search,'');
});
test('the rehearsal counts down in your own city, keeps no card, and comes back to now',()=>{
 const app=boot();app.click('about-button');assert.equal(app.get('relay').hidden,false);assert.match(app.get('relay-text').textContent,/^新年會從皇后鎮開始，一站一站走過 23 個時區/);assert.equal(app.get('relay-follow').hidden,true);
 for(const w of Object.values(app.windows))w.shown={index:0,weather:null};app.click('relay-try');assert.equal(app.last('right').at,Date.parse('2026-12-31T23:59:45+08:00'));assert.equal(app.get('about').hidden,true);for(let i=1;i<700;i++)app.frame(i*125);assert.equal(app.saved('quiet-hours.album.v1'),null);assert.equal(app.get('live').hidden,true);
});
test('a day to meet is counted down, joins the windows on the day, and leaves the pair alone',()=>{
 const pref={mode:'pinned',left:'london',right:'taipei'},app=boot({stored:{[PREF]:pref}});assert.equal(app.get('meet-line').hidden,true);app.click('about-button');assert.equal(app.get('meet-city').value,'taipei');app.get('meet-city').value='taipei';app.input('meet-from','2027-01-20');
 assert.deepEqual(app.saved('quiet-hours.meeting.v1'),{from:'2027-01-20',to:'2027-01-20',city:'taipei'});assert.equal(app.get('meet-line').textContent,'再 29 天見面');assert.equal(app.windows.together,undefined);
 app.click('meet-try');assert.equal(app.windows.together.city,'taipei');assert.equal(app.get('body').classList.contains('together'),true);assert.equal(app.get('about').hidden,true);app.setNow('2026-12-22T21:36:30+08:00');app.frame(1);app.frame(200);app.frame(400);assert.equal(app.get('body').classList.contains('together'),false);
 app.setNow('2027-01-20T08:00:00+08:00');app.frame(600);app.frame(800);assert.equal(app.get('body').classList.contains('together'),true);assert.equal(app.get('difference').textContent,'今天不用算時差');assert.equal(app.get('meet-line').textContent,'今天見面');
 app.click('meet-chip');assert.equal(app.get('body').classList.contains('together'),false);app.click('meet-chip');assert.equal(app.get('body').classList.contains('together'),true);app.click('left-next');assert.equal(app.get('body').classList.contains('together'),false);
 app.setNow('2027-01-21T00:01:00+08:00');app.click('live');app.frame(1000);app.frame(1200);assert.equal(app.get('meet-line').hidden,true);assert.deepEqual(app.saved(PREF),pref);assert.equal(app.windows.left.city,'london');
});
test('a link brings the day along; it is kept only together with the window',()=>{
 const link={search:'?left=london&right=taipei',hash:'#from='+encodeURIComponent('小安')+'&meet=2027-01-20~2027-01-22@london'},app=boot(link);assert.match(app.get('gift-text').textContent,/再 29 天見面，在倫敦。$/);assert.equal(app.get('meet-line').textContent,'再 29 天見面');assert.equal(app.saved('quiet-hours.meeting.v1'),null);
 app.click('gift-keep');assert.equal(app.saved('quiet-hours.meeting.v1').city,'london');const later=boot(link);later.click('gift-later');assert.equal(later.saved('quiet-hours.meeting.v1'),null);
});
test('only a window with someone behind it says when to call',()=>{
 const line=(app,slot)=>app.windows[slot].options.lineOf(app.windows[slot].city,false),pref={mode:'pinned',left:'london',right:'taipei'},app=boot({stored:{[PREF]:pref,'quiet-hours.names.v1':{london:'小安'}}});
 assert.match(line(app,'left'),/^小安那邊是下午。/);assert.equal(line(app,'right'),'');assert.match(line(boot({stored:{[PREF]:pref}}),'left'),/^倫敦那邊/);const random=boot();assert.equal(line(random,'left'),'');assert.equal(line(random,'right'),'');
});
test('an invitation to share lamps sends nothing until the visitor agrees',async()=>{
 const secret='s'.repeat(22),link={search:'?left=london&openExternalBrowser=1',hash:'#from='+encodeURIComponent('女兒')+'&light='+secret},LIGHTS='quiet-hours.lights.v1';
 const open=(answer,options={})=>{const sent=[];return {sent,app:boot({...link,...options,extra:{crypto,TextEncoder,TextDecoder,btoa,atob,AbortSignal,fetch:async(url,o)=>{sent.push(JSON.parse(o.body));return {status:answer,json:async()=>({joined:true,here:true,seen:null,card:null})};}}})};},settle=()=>new Promise(r=>setTimeout(r,40));
 for(const button of ['gift-keep','gift-later']){const {app,sent}=open(200);assert.equal(app.get('gift-light').hidden,false);assert.match(app.get('gift-text').textContent,/今天或昨天來過/);app.click(button);await settle();assert.equal(sent.length,0);assert.equal(app.saved(LIGHTS),null);assert.equal(new URL(app.url()).hash,'');assert.equal(new URL(app.url()).searchParams.has('openExternalBrowser'),false);}
 const {app,sent}=open(200);app.click('gift-light');await settle();assert.equal(sent.length,1);assert.equal(sent[0].do,'join');assert.ok(!JSON.stringify(sent).includes(secret));assert.match(app.get('gift-text').textContent,/^燈接上了，女兒看得到你在臺北的窗/);assert.deepEqual({...app.windows.left.options.lampOf('london')},{on:true,text:'也在窗邊'});assert.equal(app.windows.left.options.lampOf('taipei'),null);assert.deepEqual(app.saved(PREF),{mode:'pinned',left:'london',right:'taipei'});
 const late=open(409);late.app.click('gift-light');await settle();assert.match(late.app.get('gift-text').textContent,/已經有人點了/);assert.equal(late.app.saved(LIGHTS).length,0);assert.equal(late.app.saved('quiet-hours.names.v1').london,'女兒');
});
test('bedtime darkens, rests with everything off, and a touch brings now back',()=>{
 const app=boot(),dark=()=>Number(app.get('body').getAttribute('--dark'));app.get('sleep-minutes').value='30';app.click('sleep-start');assert.equal(app.get('timer-chip').textContent,'睡前 · 還有 30 分');
 app.setNow('2026-12-22T21:51:00+08:00');app.second();assert.ok(Math.abs(dark()-.36)<.01);app.setNow('2026-12-22T22:06:01+08:00');app.second();assert.ok(app.get('body').classList.contains('asleep'));assert.equal(app.session('quiet-hours.timer.v1'),null);
 const ticks=app.windows.left.ticks;app.frame(1);app.frame(500);assert.equal(app.windows.left.ticks,ticks);app.click('night');assert.equal(app.get('body').classList.contains('asleep'),false);assert.equal(dark(),0);assert.equal(app.last('left').at,Date.parse('2026-12-22T22:06:01+08:00'));
});
test('focus rings once, can be stopped, and survives a reload of the tab',()=>{
 const app=boot();app.get('focus-minutes').value='25';app.click('focus-start');const session={'quiet-hours.timer.v1':app.session('quiet-hours.timer.v1')};app.setNow('2026-12-22T22:01:00+08:00');app.second();assert.match(app.get('timer-notice').textContent,/^25 分鐘到了/);assert.equal(app.get('timer-notice').hidden,false);assert.equal(app.get('timer-chip').hidden,true);
 const again=boot({session,date:'2026-12-22T21:46:00+08:00'});assert.equal(again.get('timer-chip').textContent,'專注 · 還有 15 分');again.click('timer-stop');assert.equal(again.get('timer-chip').hidden,true);assert.equal(again.session('quiet-hours.timer.v1'),null);assert.equal(boot({session,date:'2026-12-23T21:46:00+08:00'}).get('timer-chip').hidden,true);
});
test('full screen: a real one where allowed, the home-screen steps on iPhone, nothing left to press once installed',()=>{
 const phone=boot();assert.equal(phone.get('fullscreen').hidden,false);phone.click('fullscreen');assert.equal(phone.get('fullscreen-help').hidden,false);phone.click('fullscreen');assert.equal(phone.get('fullscreen-help').hidden,true);
 const installed=boot({standalone:true});assert.equal(installed.get('fullscreen').hidden,true);installed.press('f');assert.equal(installed.get('fullscreen-help').hidden,true);
 const desk=boot({canFill:true});desk.click('fullscreen');assert.equal(desk.get('html').filled,true);assert.equal(desk.get('fullscreen-help').hidden,true);
});
