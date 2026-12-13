import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
const sources=await Promise.all(['paired-model.js','paired.js'].map(f=>readFile(new URL('../dist/two-cities/'+f,import.meta.url),'utf8')));
function boot(){
  const nodes=new Map(),events=new Map(),timers=new Map(),sent={paris:[],taipei:[]};let timer=0,url='https://quiet-hours.vercel.app/';
  function get(id){if(!nodes.has(id)){const classes=new Set(),attrs=new Map(),listeners=new Map();nodes.set(id,{id,textContent:'',hidden:id==='about',listeners,addEventListener:(k,v)=>listeners.set(k,v),focus(){},getAttribute:k=>attrs.get(k),setAttribute:(k,v)=>attrs.set(k,String(v)),classList:{add:c=>classes.add(c),remove:c=>classes.delete(c),contains:c=>classes.has(c),toggle(c){if(classes.has(c)){classes.delete(c);return false;}classes.add(c);return true;}}});}return nodes.get(id);}
  for(const city of ['paris','taipei'])get(city).contentWindow={postMessage:m=>sent[city].push(m)};
  const document={getElementById:get,body:get('body'),documentElement:get('html'),querySelector:()=>null,addEventListener:(k,v)=>events.set(k,v)};
  const windowEvents=new Map(),window={addEventListener:(k,v)=>windowEvents.set(k,v)};
  const context=vm.createContext({window,document,Date,Intl,URL,URLSearchParams,location:{href:url,search:''},history:{replaceState:(_a,_b,u)=>url=String(u)},requestAnimationFrame(){},setTimeout(fn){timers.set(++timer,fn);return timer;},clearTimeout:id=>timers.delete(id)});
  for(const source of sources)vm.runInContext(source,context);
  return {get,sent,events,timers,url:()=>url,click:id=>get(id).listeners.get('click')(),message:(city,data)=>windowEvents.get('message')({source:city?get(city).contentWindow:{},data})};
}
test('paired parent shares one instant, validates sender, and resets both holds on live',()=>{
  const app=boot();app.message('paris',{type:'quiet-hours:ready'});
  const last=city=>app.sent[city].filter(m=>m.type==='quiet-hours:sync').at(-1);
  assert.equal(last('paris').instant,last('taipei').instant);
  const first=last('paris').instant;app.message(null,{type:'quiet-hours:request',command:'next',index:4});assert.equal(last('paris').instant,first);
  app.message('paris',{type:'quiet-hours:request',command:'next',index:4});assert.equal(last('paris').selectIndex,4);assert.equal(last('paris').mode,'preview');assert.equal(last('paris').instant,last('taipei').instant);
  app.click('live');for(const city of ['paris','taipei']){assert.equal(last(city).mode,'live');assert.equal(last(city).resetHold,true);}
});
test('idle parent fades both players; child activity restores controls; swap keeps time',()=>{
  const app=boot();Array.from(app.timers.values()).at(-1)();assert.ok(app.get('body').classList.contains('quiet-idle'));
  for(const city of ['paris','taipei'])assert.equal(app.sent[city].at(-1).idle,true);
  app.message('taipei',{type:'quiet-hours:activity'});assert.equal(app.get('body').classList.contains('quiet-idle'),false);
  for(const city of ['paris','taipei'])assert.equal(app.sent[city].at(-1).idle,false);
  app.click('swap');assert.ok(app.get('cities').classList.contains('swapped'));assert.equal(new URL(app.url()).searchParams.get('left'),'taipei');
});
