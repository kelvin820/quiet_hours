// Drawing a card: words first, paintings as they arrive, and never an older card over a newer one.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import vm from 'node:vm';
const sources=await Promise.all(['two-cities/city-catalog.js','paris-eight/portrait-art.js','two-cities/weather-now.js','two-cities/album.js','two-cities/postcard.js'].map(f=>readFile(new URL('../dist/'+f,import.meta.url),'utf8')));
const newYear=await readFile(new URL('../src/new-year.js',import.meta.url),'utf8');
const flush=()=>new Promise(r=>setTimeout(r,5));
function boot(have=[],extra=''){
 const images=[],canvas=()=>{const node={log:[],getContext:()=>new Proxy({},{get:(t,k)=>k in t?t[k]:k==='measureText'?()=>({width:10}):(...a)=>node.log.push([k,...a]),set:(t,k,v)=>(t[k]=v,true)})};return node;};
 class Image{constructor(){images.push(this);}}
 const context=vm.createContext({Image,URL,Intl,Date,document:{baseURI:'https://x.test/',createElement:canvas},performance:{getEntriesByName:u=>have.includes(u)?[1]:[]},SceneArt:{widths:[960,1182],url:(c,s,w)=>c+'/'+s+'-'+w}});
 for(const s of [...sources,extra])vm.runInContext(s,context);
 const target=()=>{const c=canvas();c.shown=()=>c.log.filter(l=>l[0]==='drawImage').map(l=>{const art=l[1].log.filter(x=>x[0]==='drawImage').map(x=>x[1].src);return art;});return c;};
 return {images,target,draw:context.Postcard.draw,finish:src=>images.find(i=>i.src===src).onload()};
}
const card=(l,r)=>({day:20445,at:Date.parse('2026-12-23T04:00:00Z'),left:{city:l,scene:'noon'},right:{city:r,scene:'noon'}});
test('words show at once and paintings join one by one, small unless the large one is already here',async()=>{
 const a=boot(['https://x.test/taipei/noon-1182']),c=a.target(),done=a.draw(card('paris','taipei'),c,'');assert.deepEqual(a.images.map(i=>i.src),['paris/noon-960','taipei/noon-1182']);assert.deepEqual(c.shown(),[[]]);
 a.finish('taipei/noon-1182');await flush();assert.deepEqual(c.shown().at(-1),['taipei/noon-1182']);a.finish('paris/noon-960');await done;assert.deepEqual(c.shown().at(-1),['paris/noon-960','taipei/noon-1182']);
 const again=a.target();await a.draw(card('paris','taipei'),again,'');assert.equal(a.images.length,2);assert.equal(again.shown().length,1);
});
test('a slow older card never covers a newer one, and a failed painting can be tried again',async()=>{
 const a=boot(),c=a.target();let token=1;const old=a.draw(card('paris','taipei'),c,'',()=>token===1);token=2;const count=c.shown().length;a.finish('paris/noon-960');a.finish('taipei/noon-960');await old;assert.equal(c.shown().length,count);
 const bad=a.draw(card('kyoto','london'),c,'');a.images.find(i=>i.src==='kyoto/noon-960').onerror();await assert.rejects(bad);a.draw(card('kyoto','london'),c,'').catch(()=>{});assert.equal(a.images.filter(i=>i.src==='kyoto/noon-960').length,2);
});
test('only a card from the first half hour of a year wishes a happy new year',async()=>{
 const said=async iso=>{const a=boot([],newYear),c=a.target(),done=a.draw({...card('paris','taipei'),at:Date.parse(iso)},c,'');for(const i of a.images)i.onload();await done;return c.log.filter(l=>l[0]==='drawImage').at(-1)[1].log.filter(l=>l[0]==='fillText').some(l=>/^新年快樂/.test(l[1]));};
 assert.equal(await said('2026-12-23T04:00:00Z'),false);assert.equal(await said('2026-12-31T15:59:00Z'),false);assert.equal(await said('2026-12-31T16:10:00Z'),true);assert.equal(await said('2026-12-31T16:31:00Z'),false);
});
