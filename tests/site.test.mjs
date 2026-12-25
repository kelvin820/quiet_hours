import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,readdir,stat} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {filesOf,render,WIDTHS} from '../scripts/make-site.mjs';
const dist=path=>new URL('../dist/'+path,import.meta.url),{cities,art,files}=await render();
const tree=async folder=>(await readdir(dist(folder),{recursive:true,withFileTypes:true})).filter(e=>e.isFile()).map(e=>e.name);

test('the published files are exactly what the city files and sources produce',async()=>{
 for(const [file,content] of Object.entries(files))assert.ok((await readFile(dist(file),'utf8')).replaceAll('\r\n','\n')===content,file+' is out of date: run "npm run site"');
 // Besides these, only the styles and programs of the last two published versions, unchanged.
 const extra=(await readdir(dist('next'))).filter(f=>f.startsWith('app.')&&!('next/'+f in files));assert.ok(extra.length<=4,extra.join());
 for(const file of extra)assert.equal(file.split('.')[1],createHash('sha256').update((await readFile(dist('next/'+file),'utf8')).replaceAll('\r\n','\n')).digest('hex').slice(0,10),file);
 assert.equal((await tree('next')).length-extra.length,Object.keys(files).filter(f=>f.startsWith('next/')).length);
});
test('a published page names every file it needs, so a release can keep them for visitors still on it',()=>{
 const needed=filesOf(files['index.html'],files['two-cities/scene-art.js']);
 assert.deepEqual([...needed].filter(f=>f.startsWith('next/')).sort(),Object.keys(files).filter(f=>/^next\/app\./.test(f)).sort());
 assert.equal(needed.size,2+1+art.meeting.files.length+art.jobs.length*WIDTHS.length);assert.ok(needed.has(art.sheet));
 const {city,scene,mark}=art.jobs[0];assert.ok(needed.has(`art/${city.id}/${scene.id}-960.${mark}.webp`));
});
test('every scene has WebP artwork in both widths, and the cats share one sheet',async()=>{
 const size=async file=>{const b=await readFile(dist(file));assert.equal(b.toString('latin1',0,4)+b.toString('latin1',8,16),'RIFFWEBPVP8 ',file);return [b.readUInt16LE(26)&0x3fff,b.readUInt16LE(28)&0x3fff];};
 assert.ok((await tree('art')).length>=art.jobs.length*WIDTHS.length+1);assert.ok((await tree('art')).every(f=>/^[\w-]+\.[0-9a-f]{10}\.webp$/.test(f)));
 for(const {city,scene,mark} of art.jobs)for(const width of WIDTHS)assert.deepEqual(await size(`art/${city.id}/${scene.id}-${width}.${mark}.webp`),[width,Math.round(width*9/8)]);
 assert.deepEqual(await size(art.sheet),[11*144,Math.ceil(art.jobs.length/11)*144]);
});
test('the day two people meet has every painting wide and tall, with both cats inside',async()=>{
 const {jobs,data,files:list}=art.meeting;assert.equal(jobs.length,6);await Promise.all(list.map(f=>stat(dist(f))));
 for(const s of data.scenes){assert.ok(s.title&&s.place&&s.caption&&s.cat);for(const form of ['wide','tall']){const [x0,y0,x1,y1]=s.masks[form].cat;assert.ok(x0>0&&y0>0&&x1<1&&y1<1&&x0<x1&&y0<y1);assert.equal(s.masks[form].rain.length>0,s.id!=='door');}}
});
test('each city file is complete, so a new city needs no other edits',()=>{
 for(const city of cities){
  assert.doesNotThrow(()=>new Intl.DateTimeFormat('en',{timeZone:city.zone}),city.id);assert.ok(Math.abs(city.point[0])<=90&&Math.abs(city.point[1])<=180,city.id);
  assert.equal(new Set(city.scenes.map(s=>s.id)).size,city.scenes.length);const periods=[0,300,420,540,720,840,1020,1140,1440];
  // All eight periods, or the four a new city starts with. Seasonal scenes come last, so saved scene numbers stay right.
  const base=city.scenes.filter(s=>!s.season),filled=periods.slice(1).filter((end,i)=>base.some(s=>s.start>=periods[i]&&s.end<=end));assert.ok(filled.length===8||filled.join()==='720,1020,1140,1440',city.id+' has scenes only until '+filled);
  assert.ok(city.scenes.slice(0,base.length).every(s=>!s.season),city.id);for(const s of city.scenes)assert.ok(s.season===undefined||['spring','summer','autumn','winter','newyear','christmas','yearend','valentine','lantern','dragonboat','midautumn','solstice'].includes(s.season),s.id);
  for(const s of city.scenes)assert.ok(periods.slice(1).some((end,i)=>s.start>=periods[i]&&s.start<s.end&&s.end<=end),city.id+'/'+s.id);
  for(const s of city.scenes){assert.ok(s.title&&s.place&&s.caption&&s.cat&&['night','dawn','morning','day','afternoon','sunset'].includes(s.light),city.id+'/'+s.id);assert.equal(s.mask.cat.length,4);assert.ok(s.mask.rain.length&&s.mask.sky.length||s.id==='midnight-newyear',city.id+'/'+s.id);}
 }
});
test('the page offers every city and only loads files that exist',async()=>{
 const page=files['next/index.html'];for(const {id} of cities){  for(const p of [page,files['index.html'],files['two-cities/index.html']])assert.equal(p.split('<option value="'+id+'">').length,5);assert.ok(page.includes('href="?city='+id+'"'));}
 for(const [html,at] of [[page,'next/'],[files['index.html'],''],[files['two-cities/index.html'],'two-cities/']]){assert.doesNotMatch(html,/\{\{|iframe/);assert.equal(html.includes('noindex'),at!=='');for(const [,link] of html.matchAll(/(?:src|href)="([^"?#:]+(?:\.\w+|gallery\/))"/g))await stat(new URL(link,dist(at)));}
 // Parts the window component asks for must exist in both windows.
 const source=await readFile(new URL('../src/scene.js',import.meta.url),'utf8');for(const [,name] of source.matchAll(/(?:part|setText)\('([\w-]+)'/g))assert.equal(page.split('data-part="'+name+'"').length,4,name);
 const player=await readFile(new URL('../src/player.js',import.meta.url),'utf8');for(const [,id] of player.matchAll(/(?:\$|text|attr)\('([\w-]+)'/g))assert.equal(page.split('id="'+id+'"').length,2,id);
});
test('old city and airport names still lead to the right city',async()=>{
 await import('../dist/two-cities/city-catalog.js');await import('../dist/two-cities/paired-model.js');
 for(const [name,id] of Object.entries({NOU:'noumea','新喀里多尼亞':'noumea','Pacific/Noumea':'noumea',PPG:'pagopago','美屬薩摩亞':'pagopago','Pacific/Pago_Pago':'pagopago',FAI:'fairbanks','阿拉斯加':'fairbanks','America/Anchorage':'fairbanks','格陵蘭':'ilulissat','America/Nuuk':'ilulissat','天空之鏡':'uyuni','America/La_Paz':'uyuni','不丹':'paro','Asia/Thimphu':'paro','亞速爾群島':'azores','Atlantic/Azores':'azores',BKK:'bangkok','曼谷':'bangkok',HNL:'honolulu','夏威夷':'honolulu','Pacific/Honolulu':'honolulu',CAI:'cairo','開羅':'cairo','Africa/Cairo':'cairo','大峽谷':'grandcanyon','Grand Canyon':'grandcanyon','America/Phoenix':'grandcanyon','皇后鎮':'queenstown','Pacific/Auckland':'queenstown','馬爾地夫':'maldives','Indian/Maldives':'maldives',DXB:'dubai','杜拜':'dubai','Asia/Dubai':'dubai',MEX:'mexicocity','墨西哥城':'mexicocity','America/Mexico_City':'mexicocity','Ciudad de México':'mexicocity',HKG:'hongkong','香港':'hongkong','Asia/Hong_Kong':'hongkong',CPH:'copenhagen','København':'copenhagen','哥本哈根':'copenhagen',SHA:'shanghai',PVG:'shanghai','上海':'shanghai',Sydney:'sydney',Lisboa:'lisbon','Rio de Janeiro':'rio',GIG:'rio','馬拉喀什':'marrakech',Marrakesh:'marrakech','悉尼':'sydney','伊斯坦布爾':'istanbul',SAW:'istanbul',Venezia:'venice','威尼斯':'venice',kyoto:'kyoto',TPE:'taipei','Asia/Taipei':'taipei',sfo:'sf','America/Los_Angeles':'sf','San_Francisco':'sf',JFK:'nyc','New York':'nyc',nyc:'nyc',LHR:'london',CDG:'paris','París':'paris'}))assert.equal(PairedDay.cityOf(name),id,name);
 for(const bad of ['mars','',null,undefined])assert.equal(PairedDay.cityOf(bad),null);
});
test('files named after their content are kept for good; the page is always checked',async()=>{
 const {spawn}=await import('node:child_process'),port=4300+process.pid%500,server=spawn(process.execPath,['server.mjs'],{cwd:new URL('../',import.meta.url),env:{...process.env,PORT:port}});
 try{await new Promise(done=>server.stdout.once('data',done));const get=path=>fetch('http://127.0.0.1:'+port+'/'+path);
  const image=await get(art.sheet);assert.equal(image.headers.get('content-type'),'image/webp');assert.match(image.headers.get('cache-control'),/immutable/);await image.arrayBuffer();
  const script=await get(Object.keys(files).find(f=>f.endsWith('.js')&&f.startsWith('next/')));assert.match(script.headers.get('cache-control'),/immutable/);await script.arrayBuffer();
  const page=await get('next/');assert.match(page.headers.get('cache-control'),/must-revalidate/);await page.arrayBuffer();
 }finally{server.kill();}
});
