// Everything about a city lives in cities/<id>.json. This writes the rest:
// city data for the current site, WebP artwork, and the one-page player.
//   npm run site
import {createHash} from 'node:crypto';
import {mkdir,readFile,readdir,rm,writeFile} from 'node:fs/promises';
import {existsSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import vm from 'node:vm';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import '../dist/two-cities/ambience.js';

export const root=fileURLToPath(new URL('../',import.meta.url));
export const WIDTHS=[960,1182];
const WEBP={quality:81,effort:5},TILE=144,COLUMNS=11;
// Change this when the encoding above changes, so every file gets a new name.
const ENCODING='webp-81';
const hash=(...parts)=>{const h=createHash('sha256');for(const part of parts)h.update(part);return h.digest('hex').slice(0,10);};
const text=async file=>(await readFile(path.join(root,file),'utf8')).replaceAll('\r\n','\n');
const escape=value=>value.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');

const NOTE='/* Generated from cities/*.json by scripts/make-site.mjs. Do not edit. */\n';

export async function loadCities(){
  const files=(await readdir(path.join(root,'cities'))).filter(f=>f.endsWith('.json'));
  const cities=await Promise.all(files.map(async file=>({id:file.slice(0,-5),...JSON.parse(await text('cities/'+file))})));
  cities.sort((a,b)=>a.order-b.order);
  if(new Set(cities.map(c=>c.order)).size!==cities.length)throw Error('Two cities share the same "order"');
  return cities;
}
const original=(city,scene)=>(scene.artwork||city.artwork)+'/'+scene.id+'.png';
const artFile=(city,scene,width,mark)=>`art/${city.id}/${scene.id}-${width}.${mark}.webp`;

// Cities from before WebP have a page and JPEGs of their own; newer ones get a generated page.
const hasOwnPage=city=>existsSync(path.join(root,'dist',city.path,'portrait'));
// That page needs a scene for every period, so a city that starts with four does without.
const STARTS=[0,300,420,540,720,840,1020,1140],fullDay=city=>STARTS.every((start,i)=>city.scenes.some(s=>!s.season&&s.start>=start&&s.start<(STARTS[i+1]??1440)));

function dataFiles(cities,art){
  // The current site keeps eight of Taipei's paintings in an older folder.
  const marks=new Map(art.jobs.map(j=>[j.scene,j.mark]));
  const asset=(city,scene,source)=>!hasOwnPage(city)||scene.season?'../'+artFile(city,scene,WIDTHS.at(-1),marks.get(source)):(city.id==='taipei'&&!scene.artwork?'../taipei-eight/':'')+'portrait/'+scene.id+'.jpg';
  const catalog=Object.fromEntries(cities.map(city=>[city.id,{name:city.name,english:city.english.toUpperCase(),zone:city.zone,path:city.path,point:city.point,...(city.evergreen?{evergreen:true}:{}),aliases:city.aliases,scenes:city.scenes.map(source=>{const {mask,artwork,...scene}=source;return {...scene,asset:asset(city,{...scene,artwork},source)};})}]));
  const masks={ratio:8/9,...Object.fromEntries(cities.map(city=>[city.id,Object.fromEntries(city.scenes.map(s=>[s.id,s.mask]))]))};
  const list=(value,indent)=>Object.entries(value).map(([k,v])=>indent+JSON.stringify(k)+':'+JSON.stringify(v)).join(',\n');
  return {
    'two-cities/city-catalog.js':NOTE+'globalThis.CityCatalog={\n'+Object.entries(catalog).map(([id,{scenes,...rest}])=>' '+JSON.stringify(id)+':{'+JSON.stringify(rest).slice(1,-1)+',"scenes":[\n'+scenes.map(s=>'  '+JSON.stringify(s)).join(',\n')+'\n ]}').join(',\n')+'\n};\n',
    'paris-eight/portrait-art.js':NOTE+'globalThis.PortraitArt={\n'+Object.entries(masks).map(([id,value])=>typeof value==='number'?' "'+id+'":'+value:' '+JSON.stringify(id)+':{\n'+list(value,'  ')+'\n }').join(',\n')+'\n};\n'
  };
}

// File names carry the fingerprint of the original, so browsers may keep them for good.
async function artwork(cities){
  const jobs=cities.flatMap(city=>city.scenes.map(scene=>({city,scene,source:original(city,scene)})));
  await Promise.all(jobs.map(async job=>{job.mark=hash(ENCODING,await readFile(path.join(root,job.source)));}));
  const sheet='art/cats.'+hash(ENCODING,...jobs.map(j=>j.mark+j.scene.mask.cat))+'.webp';
  return {jobs,sheet};
}
// The paintings of the day two people meet fill a whole screen, so each comes wide and tall.
const meetingFile=(id,form,width,mark)=>`art/meeting/${id}-${form}-${width}.${mark}.webp`;
async function meetingArt(){
  const {artwork:folder,forms,scenes}=JSON.parse(await text('src/meeting-art.json')),jobs=[];
  for(const scene of scenes)for(const [form,{size,widths}] of Object.entries(forms)){const source=folder+'/'+scene.id+'-'+form+'.png';jobs.push({id:scene.id,form,size,widths,source,mark:hash(ENCODING,await readFile(path.join(root,source)))});}
  const marks={};for(const j of jobs)(marks[j.id]??={})[j.form]=j.mark;
  return {jobs,data:{forms,marks,scenes},files:jobs.flatMap(j=>j.widths.map(w=>meetingFile(j.id,j.form,w,j.mark)))};
}
async function encode({jobs,sheet,meeting},write){
  const {default:sharp}=await import('sharp');let made=0;
  const save=async(file,make)=>{if(existsSync(path.join(root,'dist',file)))return;made++;await write(file,await make());};
  for(let i=0;i<jobs.length;i+=4)await Promise.all(jobs.slice(i,i+4).map(async({city,scene,source,mark})=>{
    const file=path.join(root,source),{width,height}=await sharp(file).metadata();
    if(Math.abs(width/height-8/9)>.002)throw Error('Artwork must be 8:9: '+source);
    for(const size of WIDTHS)await save(artFile(city,scene,size,mark),()=>sharp(file).resize({width:size,height:Math.round(size*9/8),fit:'fill',withoutEnlargement:true}).webp(WEBP).toBuffer());
  }));
  await Promise.all(meeting.jobs.map(async({id,form,size:[a,b],widths,source,mark})=>{
    const file=path.join(root,source),{width,height}=await sharp(file).metadata();if(Math.abs(width/height-a/b)>.005)throw Error('Artwork must be '+a+':'+b+': '+source);
    for(const w of widths)await save(meetingFile(id,form,w,mark),()=>sharp(file).resize({width:w,height:Math.round(w*b/a),fit:'fill',withoutEnlargement:true}).webp(WEBP).toBuffer());
  }));
  await save(sheet,async()=>{
    const faces=await Promise.all(jobs.map(async({scene,source},i)=>{
      const file=path.join(root,source),{width:w,height:h}=await sharp(file).metadata(),[x0,y0,x1,y1]=scene.mask.cat;
      const side=Math.round(Math.min(w,1.12*Math.max((x1-x0)*w,(y1-y0)*h))),near=(middle,size)=>Math.round(Math.max(0,Math.min(size-side,middle*size-side/2)));
      return {input:await sharp(file).extract({left:near((x0+x1)/2,w),top:near((y0+y1)/2,h),width:side,height:side}).resize(TILE,TILE).toBuffer(),left:i%COLUMNS*TILE,top:Math.floor(i/COLUMNS)*TILE};
    }));
    return sharp({create:{width:COLUMNS*TILE,height:Math.ceil(jobs.length/COLUMNS)*TILE,channels:3,background:'#33483b'}}).composite(faces).webp(WEBP).toBuffer();
  });
  return made;
}

const PLAYER=['two-cities/day-plan.js','two-cities/paired-model.js','two-cities/ambience.js','two-cities/visit.js','two-cities/weather-now.js','two-cities/window-label.js','two-cities/album.js','two-cities/postcard.js','two-cities/screen-care.js'].map(f=>'dist/'+f).concat('src/new-year.js','src/sounds.js','src/quiet-timer.js','src/meeting.js','src/far-line.js','src/names.js','src/lights.js','src/scene.js','src/player.js');
const STYLE=['dist/two-cities/paired.css','dist/two-cities/screen-care.css','src/scene.css'];

// Who made the music, for the panel on every page.
const LICENSES={'CC BY 4.0':'https://creativecommons.org/licenses/by/4.0/','CC0 1.0':'https://creativecommons.org/publicdomain/zero/1.0/','樂器取樣 CC0 1.0':'https://creativecommons.org/publicdomain/zero/1.0/'};
const songs=page=>page.replace(/(<details class="credits">.*?<ul>).*?(<\/ul>)/s,(_,a,b)=>a+Object.values(globalThis.Ambience.tracks).filter(t=>t.source).map(t=>`<li><a href="${t.source}" target="_blank" rel="noopener">${t.name}</a> · ${t.by} · <a href="${LICENSES[t.license]}" target="_blank" rel="noopener">${t.license}</a></li>`).join('')+'<li>播放時調整了音量並加上淡入淡出。</li>'+b);

// Text files of the site, as {path in dist: content}. Nothing is written here.
export async function render(){
  const cities=await loadCities(),art=await artwork(cities),data=dataFiles(cities,art);art.meeting=await meetingArt();
  const marks=Object.groupBy(art.jobs,j=>j.city.id),names=cities.map(c=>c.name),total=art.jobs.length;
  const artData=NOTE+'globalThis.SceneArt={widths:'+JSON.stringify(WIDTHS)+',cats:'+JSON.stringify(art.sheet)+',marks:'+JSON.stringify(Object.fromEntries(Object.entries(marks).map(([id,jobs])=>[id,Object.fromEntries(jobs.map(j=>[j.scene.id,j.mark]))])))+',url:(city,scene,width)=>"art/"+city+"/"+scene+"-"+width+"."+SceneArt.marks[city][scene]+".webp",meeting:'+JSON.stringify(art.meeting.data)+',meetingUrl:(id,form,width)=>"art/meeting/"+id+"-"+form+"-"+width+"."+SceneArt.meeting.marks[id][form]+".webp"};\n';
  const js=[data['two-cities/city-catalog.js'],data['paris-eight/portrait-art.js'],artData,...await Promise.all(PLAYER.map(text))].join('\n');
  const css=(await Promise.all(STYLE.map(text))).join('\n');
  const script='app.'+hash(js)+'.js',style='app.'+hash(css)+'.css';
  const fill=(page,values)=>page.replace(/\{\{(\w+)\}\}/g,(_,key)=>{if(!(key in values))throw Error('Unknown placeholder '+key);return values[key];});
  const list=names.slice(0,-1).join('、')+'與'+names.at(-1),options=cities.map(c=>`<option value="${c.id}">${c.name} ${c.english}</option>`).join('');
  // One page at three addresses: the home page, and two older ones that point search engines to it.
  const source=songs(await text('src/page.html')),HOME='https://quiet-hours.vercel.app/',page=(base,folder,robots)=>fill(source,{
    base,script:folder+script,style:folder+style,robots,names:list,options,
    links:cities.map(c=>`<a href="?city=${c.id}">單看${c.name}</a>`).join('')
  });
  const galleryPage=await text('src/gallery.html'),gallery=(up,sheet,robots)=>fill(galleryPage,{
    total:String(total),up,robots,style:sheet,
    sections:cities.map(c=>`<section id="${c.id}"><h2>${c.english.toUpperCase()} · ${c.name}</h2><div class="gallery">`+marks[c.id].toSorted((a,b)=>a.scene.start-b.scene.start).map(({scene,mark},i)=>`<figure><img src="${up}${artFile(c,scene,WIDTHS[0],mark)}" alt="${escape(scene.place+'，'+scene.cat)}" width="960" height="1080" loading="lazy"><figcaption><small>${String(i+1).padStart(2,'0')} / ${String(c.scenes.length).padStart(2,'0')}</small>${escape(scene.place)}</figcaption></figure>`).join('')+'</div></section>').join('\n')
  });
  const older='<meta name="robots" content="noindex"><link rel="canonical" href="'+HOME+'">';
  // Newer cities borrow Shanghai's page.
  const single=await text('dist/shanghai-eight/index.html'),pages=Object.fromEntries(cities.filter(c=>!hasOwnPage(c)&&fullDay(c)).flatMap(c=>[
    [c.path+'/index.html',single.replaceAll('上海',c.name).replaceAll('SHANGHAI',c.english.toUpperCase())],
    [c.path+'/scene-model.js',NOTE+"globalThis.CityDay=makeCityDay('"+c.id+"');\n"]
  ]));
  return {cities,art,files:{...data,...pages,'two-cities/scene-art.js':artData,'index.html':page('','next/','<link rel="canonical" href="'+HOME+'">'),'two-cities/index.html':page('../','../next/',older),'portrait-gallery/index.html':gallery('../','../next/'+style,''),['next/'+script]:js,['next/'+style]:css,'next/index.html':page('../','',older),'next/gallery/index.html':gallery('../../','../'+style,'<meta name="robots" content="noindex">')}};
}

// Files that one published version of the site asks for by name.
export function filesOf(page,sceneArt){
  const names=[...page.matchAll(/next\/app\.[0-9a-f]+\.(?:css|js)/g)].map(m=>m[0]),box={};
  const {widths,cats,marks,url,meeting,meetingUrl}=vm.runInNewContext(sceneArt+';SceneArt',box);
  // Versions from before the meeting day have no such paintings.
  const shared=meeting?meeting.scenes.flatMap(s=>Object.entries(meeting.forms).flatMap(([form,f])=>f.widths.map(w=>meetingUrl(s.id,form,w)))):[];
  return new Set([...names,cats,...shared,...Object.entries(marks).flatMap(([city,scenes])=>Object.keys(scenes).flatMap(scene=>widths.map(w=>url(city,scene,w))))]);
}
// A visitor can still hold the page from before a release: in a tab left open, or
// from a server that has not switched yet. The last two published versions keep their files.
function published(){
  const git=(...args)=>execFileSync('git',args,{cwd:root,maxBuffer:1<<28,stdio:['ignore','pipe','ignore']});
  const versions=git('log','--first-parent','-2','--format=%H','origin/main','--','dist/index.html').toString().trim().split('\n').filter(Boolean);
  const files=new Map();
  for(const v of versions)for(const file of filesOf(git('show',v+':dist/index.html').toString(),git('show',v+':dist/two-cities/scene-art.js').toString()))if(!files.has(file))files.set(file,()=>git('show',v+':dist/'+file));
  return files;
}

async function make(){
  const {art,files}=await render();
  const write=async(file,content)=>{const target=path.join(root,'dist',file);await mkdir(path.dirname(target),{recursive:true});await writeFile(target,content);};
  const made=await encode(art,write);
  for(const [file,content] of Object.entries(files))await write(file,content);
  let earlier=null;try{earlier=published();}catch{console.log('No published version found in git, so no old files are removed.');}
  let kept=0;for(const [file,content] of earlier??[])if(!(file in files)&&!existsSync(path.join(root,'dist',file))){await write(file,content());kept++;}
  // Only the two generated folders are tidied; nothing else in dist is touched.
  const keep=new Set([...Object.keys(files),...(earlier?.keys()??[]),art.sheet,...art.meeting.files,...art.jobs.flatMap(j=>WIDTHS.map(w=>artFile(j.city,j.scene,w,j.mark)))]);let removed=0;
  if(earlier)for(const folder of ['art','next'])for(const entry of await readdir(path.join(root,'dist',folder),{recursive:true,withFileTypes:true})){
    if(!entry.isFile())continue;const full=path.join(entry.parentPath,entry.name);
    if(!keep.has(path.relative(path.join(root,'dist'),full).replaceAll('\\','/'))){await rm(full);removed++;}
  }
  console.log(`${art.jobs.length} scenes · ${made} images encoded · ${Object.keys(files).length} text files · ${kept} earlier files put back · ${removed} old files removed`);
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href)await make();
