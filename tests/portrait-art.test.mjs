import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
await import('../dist/paris-eight/portrait-art.js');
await import('../dist/two-cities/city-catalog.js');
const art=globalThis.PortraitArt;
const ids=['midnight','dawn','breakfast','morning','noon','afternoon','sunset','evening'];
function inside([x,y],polygon){let on=false;for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){const [a,b]=polygon[i],[c,d]=polygon[j];if((b>y)!==(d>y)&&x<(c-a)*(y-b)/(d-b)+a)on=!on;}return on;}
test('both cities have eight independently composed portrait originals and web files',async()=>{
 for(const city of ['paris','taipei'])for(const id of ids){
  const png=await readFile(new URL(`../artwork/portrait-eight/${city}/${id}.png`,import.meta.url));
  const width=png.readUInt32BE(16),height=png.readUInt32BE(20);
  assert.ok(Math.abs(width/height-art.ratio)<.002,`${city}/${id} must be native 8:9`);
  const web=await readFile(new URL(`../dist/${city}-eight/portrait/${id}.jpg`,import.meta.url));assert.equal(web[0],255);assert.equal(web[1],216);assert.ok(web.length>100000);
 }
});
test('portrait rain regions remain outside each painted cat and coordinates are valid',()=>{
 for(const city of Object.keys(CityCatalog))for(const id of Object.keys(art[city])){const cfg=art[city][id],label=city+'/'+id;
  assert.ok(cfg.rain.length&&cfg.sky.length||label==='taipei/midnight-newyear',label); // that room has no window
  for(const polygon of [...cfg.rain,...cfg.sky]){assert.ok(polygon.length>=3,label);for(const p of polygon)assert.ok(p.every(n=>Number.isFinite(n)&&n>=0&&n<=1),label);}
  const [x0,y0,x1,y1]=cfg.cat;
  for(let xi=0;xi<=20;xi++)for(let yi=0;yi<=20;yi++){const point=[x0+(x1-x0)*xi/20,y0+(y1-y0)*yi/20];assert.equal(cfg.rain.some(p=>inside(point,p)),false,`${label}: rain intersects cat at ${point}`);}
 }
});

test('new originals and website files exist at native 8:9 without replacing approved art',async()=>{
 for(const [city,folder] of [['sf','sf-eight'],['taipei','taipei-sixteen']]){
  const {readdir}=await import('node:fs/promises');const files=(await readdir(new URL('../artwork/city-expansion/'+city+'/',import.meta.url))).filter(f=>f.endsWith('.png'));assert.equal(files.length,8);
  for(const file of files){const png=await readFile(new URL('../artwork/city-expansion/'+city+'/'+file,import.meta.url));assert.ok(Math.abs(png.readUInt32BE(16)/png.readUInt32BE(20)-8/9)<.002);const jpg=await readFile(new URL('../dist/'+folder+'/portrait/'+file.replace('.png','.jpg'),import.meta.url));assert.equal(jpg[0],255);assert.equal(jpg[1],216);}
 }
});

test('London has eight new native portrait originals and web files',async()=>{
 for(const id of ids){const png=await readFile(new URL('../artwork/london-eight/'+id+'.png',import.meta.url));assert.ok(Math.abs(png.readUInt32BE(16)/png.readUInt32BE(20)-8/9)<.002);const jpg=await readFile(new URL('../dist/london-eight/portrait/'+id+'.jpg',import.meta.url));assert.equal(jpg[0],255);assert.equal(jpg[1],216);}
});

test('New York has eight new native portrait originals and web files',async()=>{
 for(const id of ids){const png=await readFile(new URL('../artwork/nyc-eight/'+id+'.png',import.meta.url));assert.ok(Math.abs(png.readUInt32BE(16)/png.readUInt32BE(20)-8/9)<.002);const jpg=await readFile(new URL('../dist/nyc-eight/portrait/'+id+'.jpg',import.meta.url));assert.equal(jpg[0],255);assert.equal(jpg[1],216);}
});

test('Kyoto has eight new native portrait originals and web files',async()=>{
 for(const id of ids){const png=await readFile(new URL('../artwork/kyoto-eight/'+id+'.png',import.meta.url));assert.ok(Math.abs(png.readUInt32BE(16)/png.readUInt32BE(20)-8/9)<.002);const jpg=await readFile(new URL('../dist/kyoto-eight/portrait/'+id+'.jpg',import.meta.url));assert.equal(jpg[0],255);assert.equal(jpg[1],216);}
});

test('Venice has eight new native portrait originals and web files',async()=>{
 for(const id of ids){const png=await readFile(new URL('../artwork/venice-eight/'+id+'.png',import.meta.url));assert.ok(Math.abs(png.readUInt32BE(16)/png.readUInt32BE(20)-8/9)<.002);const jpg=await readFile(new URL('../dist/venice-eight/portrait/'+id+'.jpg',import.meta.url));assert.equal(jpg[0],255);assert.equal(jpg[1],216);}
});

test('Istanbul has eight new native portrait originals and web files',async()=>{
 for(const id of ids){const png=await readFile(new URL('../artwork/istanbul-eight/'+id+'.png',import.meta.url));assert.ok(Math.abs(png.readUInt32BE(16)/png.readUInt32BE(20)-8/9)<.002);const jpg=await readFile(new URL('../dist/istanbul-eight/portrait/'+id+'.jpg',import.meta.url));assert.equal(jpg[0],255);assert.equal(jpg[1],216);}
});

test('Sydney has eight new native portrait originals and web files',async()=>{
 for(const id of ids){const png=await readFile(new URL('../artwork/sydney-eight/'+id+'.png',import.meta.url));assert.ok(Math.abs(png.readUInt32BE(16)/png.readUInt32BE(20)-8/9)<.002);const jpg=await readFile(new URL('../dist/sydney-eight/portrait/'+id+'.jpg',import.meta.url));assert.equal(jpg[0],255);assert.equal(jpg[1],216);}
});

test('Shanghai has eight new native portrait originals and web files',async()=>{
 for(const id of ids){const png=await readFile(new URL('../artwork/shanghai-eight/'+id+'.png',import.meta.url));assert.ok(Math.abs(png.readUInt32BE(16)/png.readUInt32BE(20)-8/9)<.002);const jpg=await readFile(new URL('../dist/shanghai-eight/portrait/'+id+'.jpg',import.meta.url));assert.equal(jpg[0],255);assert.equal(jpg[1],216);assert.ok(jpg.length>100000);}
});

test('framing keeps the whole cat and landmark on ultrawide and 16:10 halves in newer cities',async()=>{
 await import('../dist/two-cities/city-catalog.js');
 // Same arithmetic as paris.js, including the 1.02 screen-care scale and its drift of up to 0.45%.
 for(const [city,{scenes}] of Object.entries(globalThis.CityCatalog))for(const scene of scenes.filter(s=>s.season||!['paris','taipei','sf','london','nyc','kyoto','venice','istanbul','sydney'].includes(city)))for(const [vw,vh] of [[960,1080],[1280,1080],[960,1200],[390,422]]){
  const w=Math.max(vw,vh*8/9),h=Math.max(vh,vw*9/8),fx=scene.portraitFocusX??.5,fy=scene.portraitFocusY??.5;
  const cx=vw/2+(.5-fx)*Math.max(0,w-vw),cy=vh/2+(.5-fy)*Math.max(0,h-vh);
  for(const [name,[x0,y0,x1,y1]] of Object.entries({cat:art[city][scene.id].cat,...(scene.landmarkBounds?{landmark:scene.landmarkBounds}:{})})){
   const left=cx+(x0-.5)*w*1.02,right=cx+(x1-.5)*w*1.02,top=cy+(y0-.5)*h*1.02,bottom=cy+(y1-.5)*h*1.02,label=[city,scene.id,name,vw,vh].join(' ');
   assert.ok(left>=.0046*w&&right<=vw-.0046*w,label+' horizontal');assert.ok(top>=.0036*h&&bottom<=vh-.0036*h,label+' vertical');
  }
 }
});
