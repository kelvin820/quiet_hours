import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
await import('../dist/paris-eight/portrait-art.js');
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
 for(const city of ['paris','taipei'])for(const id of ids){const cfg=art[city][id],label=city+'/'+id;
  assert.ok(cfg.rain.length&&cfg.sky.length,label);for(const polygon of [...cfg.rain,...cfg.sky]){assert.ok(polygon.length>=3,label);for(const p of polygon)assert.ok(p.every(n=>Number.isFinite(n)&&n>=0&&n<=1),label);}
  const [x0,y0,x1,y1]=cfg.cat;
  for(let xi=0;xi<=20;xi++)for(let yi=0;yi<=20;yi++){const point=[x0+(x1-x0)*xi/20,y0+(y1-y0)*yi/20];assert.equal(cfg.rain.some(p=>inside(point,p)),false,`${label}: rain intersects cat at ${point}`);}
 }
});
