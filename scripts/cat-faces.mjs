// Lists each cat's square crop, in catalog order, for the album sprite.
import {readFileSync} from 'node:fs';import vm from 'node:vm';
const dist=new URL('../dist/',import.meta.url);for(const file of ['two-cities/city-catalog.js','paris-eight/portrait-art.js'])vm.runInThisContext(readFileSync(new URL(file,dist),'utf8'));
for(const [city,{path,scenes}] of Object.entries(CityCatalog))for(const scene of scenes){const file=path+'/'+(scene.asset||'portrait/'+scene.id+'.jpg');console.log([file,...PortraitArt[city][scene.id].cat].join('|'));}
