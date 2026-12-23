import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
const source=await readFile(new URL('../dist/two-cities/screen-care.js',import.meta.url),'utf8');await import('../dist/two-cities/screen-care.js');
test('screen care dims after three idle minutes and black rest is optional and bounded',()=>{
 assert.equal(ScreenCare.state({enabled:true},179999,0).dim,false);assert.equal(ScreenCare.state({enabled:true},180000,0).dim,true);
 assert.equal(ScreenCare.state({enabled:true,rest:false},1200000,0).rest,false);assert.equal(ScreenCare.state({enabled:true,rest:true},1200000,0).rest,true);assert.equal(ScreenCare.state({enabled:true,rest:true},1230000,0).rest,false);
 const disabled=ScreenCare.state({enabled:false,rest:true},1200000,0);assert.equal(disabled.dim,false);assert.equal(disabled.rest,false);assert.equal(disabled.x,0);
 const positions=new Set();for(let i=0;i<8;i++){const s=ScreenCare.state({enabled:true},0,i*60000);assert.ok(Math.abs(s.x)<=3&&Math.abs(s.y)<=3);positions.add(s.x+','+s.y);}assert.equal(positions.size,8);
});
test('black rest wakes on input without passing the wake click through',()=>{
 let now=0;const timers=new Map(),events=new Map(),classes=new Set(),controls=new Map(['care-enabled','care-rest'].map(id=>[id,{checked:true,addEventListener(){}}]));let sequence=0;
 class Clock extends Date{static now(){return now;}}
 const document={hidden:false,body:{style:{setProperty(){}},classList:{toggle(k,on){if(on)classes.add(k);else classes.delete(k);}}},getElementById:k=>controls.get(k),addEventListener:(name,fn)=>events.set(name,fn)};
 const context=vm.createContext({document,Date:Clock,localStorage:{getItem:()=>'{"enabled":true,"rest":true}',setItem(){}},setTimeout(fn){timers.set(++sequence,fn);return sequence;},clearTimeout:id=>timers.delete(id)});vm.runInContext(source,context);vm.runInContext('ScreenCare.attach()',context);
 now=1200000;Array.from(timers.values()).at(-1)();assert.ok(classes.has('care-rest'));
 let prevented=false,stopped=false;events.get('pointerdown')({preventDefault(){prevented=true;},stopImmediatePropagation(){stopped=true;}});assert.equal(classes.has('care-rest'),false);assert.equal(classes.has('care-dim'),false);assert.ok(prevented&&stopped);
 document.hidden=true;events.get('visibilitychange')();now+=3600000;document.hidden=false;events.get('visibilitychange')();assert.equal(classes.has('care-rest'),false);
});
test('the drifting painting is never centred by its own size, which iPhone forgets to update when turned',async()=>{
 for(const file of ['dist/two-cities/screen-care.css','dist/paris-eight/paris.css','src/scene.css']){const css=await readFile(new URL('../'+file,import.meta.url),'utf8');for(const rule of css.match(/(?:\.world|@keyframes care-scene)[^\n]*/g)??[])assert.doesNotMatch(rule,/translate\(-50%/,file);}
});
