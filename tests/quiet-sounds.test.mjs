import test from 'node:test';
import assert from 'node:assert/strict';
await import('../dist/two-cities/city-catalog.js');await import('../src/sounds.js');await import('../src/quiet-timer.js');await import('../src/names.js');
const heard=(scene,effect,t)=>Object.entries(Surround.mix(scene,effect,t).level).filter(([,v])=>v>0).map(([k])=>k);
test('every scene has some sound in every weather, and never an impossible level',()=>{
 for(const {scenes} of Object.values(CityCatalog))for(const s of scenes)for(const effect of ['sun','cloud','rain','snow','fog']){const {level}=Surround.mix(s,effect,18);assert.deepEqual(Object.keys(level),Surround.KINDS);assert.ok(Object.values(level).some(v=>v>0));assert.ok(Object.values(level).every(v=>v>=0&&v<=1));assert.equal(level.rain>0,effect==='rain');}
});
test('sounds follow the place, the hour and the temperature',()=>{
 const river={kind:'river',light:'night'};assert.ok(heard(river,'sun',24).includes('crickets'));assert.ok(!heard(river,'sun',3).includes('crickets'));assert.ok(!heard(river,'rain',24).includes('crickets'));
 assert.ok(heard({kind:'open',light:'dawn'},'sun',9).includes('birds'));assert.ok(!heard({kind:'open',light:'dawn'},'snow',-2).includes('birds'));assert.equal(Surround.mix({kind:'window',light:'night'},'rain').muffled,true);
 for(const [city,id] of [['sydney','afternoon'],['rio','sunset']])assert.ok(heard(CityCatalog[city].scenes.find(s=>s.id===id),'sun',22).includes('waves'));
});
test('each loop is even, unclipped and joins its own beginning',()=>{
 for(const kind of Surround.KINDS){const d=Surround.render(kind);let sum=0,peak=0,step=0;for(let i=0;i<d.length;i++){assert.ok(Number.isFinite(d[i]));sum+=d[i]**2;peak=Math.max(peak,Math.abs(d[i]));if(i)step=Math.max(step,Math.abs(d[i]-d[i-1]));}const rms=Math.sqrt(sum/d.length);assert.ok(rms>.03&&rms<.1,kind+rms);assert.ok(peak<=.901,kind);assert.ok(Math.abs(d[0]-d.at(-1))<=step,kind);}
});
test('bedtime dims all the way but fades sound only near the end',()=>{
 const at=m=>QuietTimer.state({kind:'sleep',start:0,end:30*60000},m*60000);assert.equal(at(0).dark,0);assert.equal(at(0).sound,1);assert.equal(at(20).sound,1);assert.ok(at(27).sound<1&&at(27).sound>0);assert.equal(at(30).sound,0);assert.equal(at(31).done,true);for(let m=1;m<=30;m++){assert.ok(at(m).dark>=at(m-1).dark);assert.ok(at(m).sound<=at(m-1).sound);}
 const store=v=>({getItem:()=>JSON.stringify(v)});for(const bad of [null,{kind:'nap',start:0,end:9},{kind:'focus',start:0,end:9e9},{kind:'focus',start:50,end:90}])assert.equal(QuietTimer.load(10,store(bad)),null);
});
test('a link carries the name only after the #, and strange names are made safe',()=>{
 const url=new URL(WindowNames.link('https://x.test/a/?left=paris#old',{mine:'taipei',theirs:'london',from:'爸爸 & <b>'}));assert.equal(url.search,'?left=taipei&right=london');assert.equal(WindowNames.sender(url.hash),'爸爸 & <b>');assert.equal(new URL(WindowNames.link('https://x.test/',{mine:'taipei',theirs:'taipei',from:'我'})).search,'?left=taipei');
 assert.equal(WindowNames.sender('#from='+'長'.repeat(99)).length,12);assert.equal(WindowNames.clean('a\u202e\n b'),'a b');for(const bad of ['','#','#from=%20',undefined])assert.equal(WindowNames.sender(bad),'');assert.equal(WindowNames.title('奶奶的窗'),'奶奶的窗');
});
