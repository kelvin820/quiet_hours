/* One window: a city's paintings, its weather, and the label in the sky.
   The player owns time and tells each window which moment to show. */
globalThis.SceneWindow=(()=>{
 const RATIO=8/9,FADE=1800,RETRY=30000,WEATHERS={sun:'晴',cloud:'陰',rain:'雨'};
 // Rain, drops on glass and snow follow the same fixed pattern in every window.
 let seed=71;const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 const rain=Array.from({length:155},()=>({x:rand(),y:rand(),speed:.22+rand()*.27,length:.008+rand()*.018,alpha:.13+rand()*.36}));
 const drops=Array.from({length:46},()=>({x:rand(),y:rand(),speed:.002+rand()*.010,size:1+rand()*2}));
 const flakes=Array.from({length:190},()=>({x:rand(),y:rand(),speed:.035+rand()*.05,size:1.1+rand()*2.3,sway:rand()*6.28,alpha:.4+rand()*.45}));
 // Where the painting sits: it fills half a screen, or is shown whole for a single city.
 function layout(cw,ch,{fx=.5,fy=.5,whole=false,ratio=RATIO}={}){
  const pick=whole?Math.min:Math.max,w=pick(cw,ch*ratio),h=pick(ch,cw/ratio);
  return {w,h,x:(.5-fx)*Math.max(0,w-cw),y:(.5-fy)*Math.max(0,h-ch)};
 }
 const widthFor=(w,ratio=1,widths=SceneArt.widths)=>{const [small,large]=widths;return w*ratio>small*1.03?large:small;};
 const clock=minute=>{const n=Math.floor(minute)%1440;return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');};
 function trace(ctx,points,w,h){points.forEach(([x,y],i)=>ctx[i?'lineTo':'moveTo'](x*w,y*h));ctx.closePath();}
 function clip(ctx,regions,w,h){ctx.beginPath();for(const points of regions)trace(ctx,points,w,h);ctx.clip();}

 function create(root,{base='',whole=false,reduced=()=>false,onChange=()=>{},onPick=()=>{},nameOf=()=>'',lampOf=()=>null,lineOf=()=>'',together=false}={}){
  const parts={},part=name=>parts[name]??=root.querySelector('[data-part="'+name+'"]');
  const setText=(name,value)=>{if(part(name).textContent!==value)part(name).textContent=value;};
  let city=null,daily=false,scenes=[],masks=null,dateFormat,timeFormat;
  let instant=Date.now(),sunUp=null,minute=0,index=0,held=false,wanted=null,visiting=null,request=0,weatherMode='auto';
  let current=null,previous=null,effectTime=0,weather={rain:0,cloud:0,snow:0,fog:0},moving=true;
  let fire=0,told='';let reading=null,weatherFailed=false,weatherNote='',weatherTimer,retryTimer,shownState='',built=null;
  const images=new Map();

  // The same names the earlier pages used, so kept scenes and weather carry over.
  const storageKey=()=>'quiet-hours.'+city+'-eight.v2'+(whole?'':together?'.together':daily?'.daily':'.paired');
  function save(){try{localStorage.setItem(storageKey(),JSON.stringify({held,index,weatherMode,keep:1}));}catch{}}
  function restore(){
   held=false;weatherMode='auto';let saved=null;try{saved=JSON.parse(localStorage.getItem(storageKey()));}catch{}
   // The random window changes with every visit, so its hold lasts for the visit only.
   if(saved?.held===true&&scenes[saved.index]&&(whole||(!daily&&saved.keep===1))){held=true;index=saved.index;}
   if(saved?.weatherMode==='auto'||WEATHERS[saved?.weatherMode])weatherMode=saved.weatherMode;
  }
  const segments=()=>DayPlan.segments(city,instant);
  const indexNow=()=>segments().find(s=>minute>=s.start&&minute<s.end).index;
  const nextIndex=(from=index)=>{const plan=segments();const at=plan.findIndex(s=>s.index===from);return plan[((at<0?plan.findIndex(s=>minute>=s.start&&minute<s.end):at)+1)%plan.length].index;};

  // Around midnight on New Year's Eve the window shows the city's widest night sky.
  const tonight=()=>NewYear.scene(city,instant)??indexNow();
  const size=()=>[root.clientWidth,root.clientHeight];
  // On the day two people meet one painting fills the whole screen, moved so that its cat stays in view.
  // Its own paintings come wide and tall; a city's painting has one shape.
  const formOf=scene=>{if(!scene.masks)return '';const [w,h]=size();return w>=h?'wide':'tall';};
  const maskOf=(scene,form=formOf(scene))=>scene.masks?scene.masks[form]:masks[scene.id];
  function around(scene,name=formOf(scene)){
   const form=SceneArt.meeting?.forms[name],ratio=form?form.size[0]/form.size[1]:RATIO,[cw,ch]=size(),{w,h}=layout(cw,ch,{ratio}),[x0,y0,x1,y1]=maskOf(scene,name).cat,at=(middle,full,view,spot)=>full-view<1?.5:Math.max(0,Math.min(1,(middle*full-view*spot)/(full-view)));
   return layout(cw,ch,{ratio,fx:at((x0+x1)/2,w,cw,.5),fy:at((y0+y1)/2,h,ch,.68)});
  }
  const place=(scene,form)=>together?around(scene,form):layout(...size(),{fx:scene.portraitFocusX,fy:scene.portraitFocusY,whole});
  const neededWidth=scene=>widthFor(place(scene).w,devicePixelRatio||1,SceneArt.meeting?.forms[formOf(scene)]?.widths);
  const urlOf=scene=>scene.masks?SceneArt.meetingUrl(scene.id,formOf(scene),neededWidth(scene)):SceneArt.url(city,scene.id,neededWidth(scene));
  function loadImage(i){
   const scene=scenes[i],key=city+'/'+scene.id+'/'+formOf(scene)+neededWidth(scene);if(images.has(key))return images.get(key);
   const promise=new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>{const done=()=>resolve(image);image.decode?image.decode().then(done,done):done();};image.onerror=()=>{images.delete(key);reject(new Error('Image unavailable: '+key));};image.src=base+urlOf(scene);});
   images.set(key,promise);return promise;
  }
  const element=(tag,name)=>{const node=document.createElement(tag);if(name)node.className=name;return node;};
  function makeView(i,image){
   const scene=scenes[i],node=element('div','view'),world=element('div','world'),shade=element('div','atmosphere'),canvas=element('canvas');node.dataset.scene=scene.id;
   image.alt=scene.place+'，'+scene.cat;image.draggable=false;canvas.setAttribute('aria-hidden','true');
   world.append(image,shade,canvas);node.append(world);part('scenery').append(node);
   const view={city,index:i,scene,mask:maskOf(scene),form:formOf(scene),image,imageWidth:neededWidth(scene),node,world,shade,canvas,ctx:canvas.getContext('2d')};arrange(view);return view;
  }
  function arrange(view){
   const {w,h,x,y}=place(view.scene,view.form),ratio=Math.min(devicePixelRatio||1,1.5);Object.assign(view,{w,h,haze:null,night:null});
   Object.assign(view.world.style,{width:w+'px',height:h+'px',left:'calc(50% + '+(x-w/2)+'px)',top:'calc(50% + '+(y-h/2)+'px)'});
   view.canvas.width=Math.round(w*ratio);view.canvas.height=Math.round(h*ratio);view.ctx.setTransform(ratio,0,0,ratio,0,0);
  }
  // Read the painting behind the label: dark ink on bright skies, cream on dark ones,
  // with only as much soft veil as the text needs.
  function label(){
   let found={ink:false,veil:.5};root.classList.remove('tucked');
   try{
    const art=current.world.getBoundingClientRect(),mark=current.scene.landmarkBounds;
    // On a phone the label stands beside a tower instead of in front of it.
    if(mark&&!whole&&root.classList.contains('compact')){
     const [x0,y0,x1,y1]=mark,space=WindowLabel.room(part('story').getBoundingClientRect(),{left:art.left+x0*art.width,right:art.left+x1*art.width,top:art.top+y0*art.height,bottom:art.top+y1*art.height});
     if(space){root.style.setProperty('--tuck',space+'px');root.classList.add('tucked');}
    }
    const box=part('story').getBoundingClientRect(),{image}=current,sample=element('canvas'),ctx=sample.getContext('2d',{willReadFrequently:true});sample.width=60;sample.height=20;
    const kx=image.naturalWidth/art.width,ky=image.naturalHeight/art.height;ctx.drawImage(image,(box.left-art.left)*kx,(box.top-art.top)*ky,Math.max(root.classList.contains('tucked')?0:260,box.width)*kx,Math.max(56,box.height)*ky,0,0,60,20);
    found=WindowLabel.choose(ctx.getImageData(0,0,60,20).data,current.scene.label);
   }catch{}
   root.classList.toggle('ink',found.ink);root.style.setProperty('--veil',found.veil.toFixed(2));
  }
  async function show(i){
   wanted=i;const token=++request,name=CityCatalog[city].name;clearTimeout(retryTimer);part('error').hidden=true;part('loading').hidden=false;
   setText('loading',current?.city===city?'正在前往 · '+scenes[i].period:'正在走進'+name+'…');
   try{
    const image=await loadImage(i);if(token!==request)return;
    previous?.node.remove();previous=current;current=makeView(i,image);
    // Paint the new scene once before the fade begins.
    current.node.getBoundingClientRect();current.node.classList.add('visible');paint();label();
    if(previous){const gone=previous;gone.node.classList.remove('visible');setTimeout(()=>{gone.node.remove();if(previous===gone)previous=null;},reduced()?0:FADE);}
    part('loading').hidden=true;draw(current);
    const after=nextIndex(i);loadImage(after).catch(()=>{});
    // Keep this scene and the next one; the rest can be loaded again.
    const keep=[i,after].map(n=>city+'/'+scenes[n].id+'/');for(const key of images.keys())if(!keep.some(k=>key.startsWith(k)))images.delete(key);
   }catch(error){if(token!==request)return;part('loading').hidden=true;part('error').hidden=false;retryTimer=setTimeout(()=>show(index),RETRY);console.error(error);}
  }

  // A window named after someone shows that name, with the city in the line beside it.
  const cityLabel=()=>nameOf(city)||CityCatalog[city].name;
  function relabel(){if(!city)return;const lamp=lampOf(city);part('lamp').hidden=!lamp;setText('lamp-text',lamp?.text||'');root.classList.toggle('lit',lamp?.on===true);setText('city',cityLabel());root.setAttribute('aria-label',cityLabel()+' · '+scenes.length+' 景');paint();if(current)label();}

  // The weather is always today's, but sun or moon follows the moment on the clock.
  const isDay=()=>sunUp??reading.isDay;
  const condition=()=>reading?WeatherNow.describe(reading.code,isDay()):null;
  const effect=()=>weatherMode==='auto'?condition()?.effect||'cloud':weatherMode;
  const target=kind=>effect()===kind?1:0;
  const cloudTarget=()=>weatherMode==='auto'&&reading?Math.max(reading.code===3?.75:0,reading.cloudCover/100):effect()==='sun'?0:effect()==='cloud'?.7:1;
  function settle(){weather={rain:target('rain'),cloud:cloudTarget(),snow:target('snow'),fog:target('fog')};if(current)draw(current);}
  async function refreshWeather(){
   if(document.hidden||!city)return;const asked=city;clearTimeout(weatherTimer);weatherTimer=setTimeout(refreshWeather,WeatherNow.TTL);
   let value=null;try{value=await WeatherNow.load(asked);}catch{}if(asked!==city)return;
   reading=value;weatherFailed=!value;weatherNote=value?'Open-Meteo · '+timeFormat.format(new Date(value.observedAt))+' · 預覽時仍顯示目前天氣':'Open-Meteo 天氣暫不可用';
   if(!moving)settle();paint();
  }

  function draw(view){
   const {ctx,w,h,scene,mask}=view,night=scene.light==='night';ctx.clearRect(0,0,w,h);view.shade.style.setProperty('--cloud-shade',(weather.cloud*(night?.10:.19)).toFixed(3));
   ctx.save();clip(ctx,mask.sky,w,h);
   for(let i=0;i<3;i++){const x=((effectTime*.002+i*.31+.2)%1)*w,y=h*(.13+i*.035),g=ctx.createRadialGradient(x,y,1,x,y,w*.17);g.addColorStop(0,`rgba(216,226,227,${(night?.025:.055)+weather.cloud*.07})`);g.addColorStop(1,'rgba(216,226,227,0)');ctx.fillStyle=g;ctx.fillRect(0,0,w,h*.4);}
   ctx.restore();
   if(!night&&weather.cloud<.97&&(weatherMode!=='auto'||!reading||isDay())){
    const warm=scene.light==='sunset'||scene.light==='dawn',x=w*(.55+Math.sin(effectTime*.006)*.13),y=h*.28,glow=ctx.createRadialGradient(x,y,0,x,y,w*.45);
    glow.addColorStop(0,`rgba(255,${warm?184:222},${warm?132:176},${(1-weather.cloud)*.10})`);glow.addColorStop(1,'rgba(255,221,162,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
   }
   if(mask.river){ctx.save();clip(ctx,typeof mask.river[0][0]==='number'?[mask.river]:mask.river,w,h);if(scene.kind==='window')clip(ctx,mask.rain,w,h);ctx.lineWidth=Math.max(.6,w/1800);for(let i=0;i<27;i++){const x=w*(.40+((i*.087+effectTime*.009)%.61)),y=h*(.43+(i*.031)%.44);ctx.strokeStyle=`rgba(255,218,157,${.04+.035*Math.sin(effectTime*.8+i)})`;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+w*(.01+(i%3)*.005),y);ctx.stroke();}ctx.restore();}
   if(mask.steam){const [sx,sy]=mask.steam;ctx.save();ctx.lineWidth=Math.max(1,w*.0009);for(let i=0;i<3;i++){const phase=(effectTime*.19+i*.3)%1;ctx.strokeStyle=`rgba(255,246,222,${Math.sin(phase*Math.PI)*.15})`;ctx.beginPath();ctx.moveTo(w*(sx+i*.008),h*(sy-phase*.035));ctx.bezierCurveTo(w*(sx-.008),h*(sy-.025-phase*.04),w*(sx+.014),h*(sy-.04-phase*.04),w*sx,h*(sy-.065-phase*.035));ctx.stroke();}ctx.restore();}
   if(night&&fire>=0&&fire<NewYear.SHOW+3&&(NewYear.since(view.city,instant)??-1)>=0){
    try{view.night??=NewYear.sky(view.image,mask,view,Math.min(1,900/w));}catch{view.night={spots:[]};}
    NewYear.paint(ctx,view.city,moving?fire:9.4,view.night,0,0,w,h);
   }
   if(weather.fog>.005){ctx.save();ctx.globalAlpha=weather.fog;ctx.drawImage(view.haze??=Postcard.haze(mask,scene,w*.5,h*.5),0,0,w,h);ctx.restore();}
   if(weather.snow>.005){ctx.save();clip(ctx,mask.rain,w,h);
    for(const f of flakes){const y=(f.y+effectTime*f.speed)%1,x=f.x+Math.sin(effectTime*.5+f.sway)*.012;ctx.fillStyle=`rgba(246,249,250,${f.alpha*weather.snow})`;ctx.beginPath();ctx.arc(x*w,y*h,f.size*Math.max(1,w/900),0,6.283);ctx.fill();}ctx.restore();}
   if(weather.rain>.005){ctx.save();clip(ctx,mask.rain,w,h);ctx.lineWidth=Math.max(.7,w/1900);ctx.lineCap='round';
    for(const r of rain){const y=(r.y+effectTime*r.speed)%1;ctx.strokeStyle=`rgba(210,226,236,${r.alpha*weather.rain})`;ctx.beginPath();ctx.moveTo(r.x*w,y*h);ctx.lineTo((r.x-.006)*w,(y+r.length)*h);ctx.stroke();}
    if(scene.kind==='window')for(const d of drops){const y=((d.y+effectTime*d.speed)%1)*h,x=d.x*w,s=d.size*w/1650;ctx.strokeStyle=`rgba(232,242,239,${weather.rain*.5})`;ctx.lineWidth=.8;ctx.beginPath();ctx.ellipse(x,y,s*.6,s*1.25,0,Math.PI*.7,Math.PI*1.8);ctx.stroke();ctx.strokeStyle=`rgba(208,227,232,${weather.rain*.15})`;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-.2,y-s*8);ctx.stroke();}
    ctx.restore();}
  }

  function paint(){
   if(!city)return;const seen=current?.city===city?current:null,scene=scenes[seen?.index??index],now=condition();
   setText('clock',clock(minute));setText('date',(nameOf(city)?CityCatalog[city].name+' · ':'')+dateFormat.format(new Date(instant))+(daily?' · 遠方的窗':'')+(held?' · 固定風景':''));
   const eve=NewYear.words(city,instant);root.classList.toggle('eve',Boolean(eve));part('big').hidden=!eve?.big;if(eve?.big){setText('big-text',eve.big);setText('big-note',eve.note||'');part('big').classList.toggle('year',Boolean(eve.note));}
   const line=eve?'':lineOf(city,root.classList.contains('compact'));root.classList.toggle('told',Boolean(line));setText('title',eve?.title||line||scene.title);
   // A longer sentence covers more of the painting, so its backing is chosen again.
   if(line!==told){told=line;if(seen)label();}setText('place',scene.place);setText('caption',scene.caption);
   const night=scene.light==='night',icon=weatherMode==='auto'?now?.icon||'unavailable':weatherMode==='sun'&&night?'moon':weatherMode;
   if(part('icon').dataset.icon!==icon){part('icon').dataset.icon=icon;part('icon').innerHTML=WeatherNow.icon(icon);}
   setText('weather',weatherMode!=='auto'?'示範 · '+{sun:night?'晴夜':'晴天',cloud:'多雲',rain:'下雨'}[weatherMode]:reading?(reading.stale?'舊資料 · ':'')+Math.round(reading.temperature)+'° · '+now.label:weatherFailed?'天氣暫不可用':'天氣連線中…');
   part('weather').title=weatherMode==='auto'?weatherNote:'手動氣象示範';
   root.dataset.scene=scene.id;root.dataset.weather=effect();
   if(built)for(const button of built){const on=button.dataset.weather?button.dataset.weather===weatherMode:Number(button.dataset.scene)===(seen?.index??index),key=button.dataset.weather?'aria-pressed':'aria-current';if(button.getAttribute(key)!==String(on))button.setAttribute(key,String(on));}
   const state=[city,seen?.index,held].join();if(state!==shownState){shownState=state;onChange();}
  }

  // Scenes and weather to choose from; built the first time it is opened.
  function build(){
   const button=(html,data)=>{const node=element('button');node.innerHTML=html;Object.assign(node.dataset,data);return node;};
   const kinds=[button('即時',{weather:'auto'}),...Object.entries(WEATHERS).map(([kind,name])=>button(WeatherNow.icon(kind)+'<span>'+name+'</span>',{weather:kind}))];
   const order=DayPlan.byPeriod(city),options=order.map(i=>{const s=scenes[i];const node=button(`<img src="${base+SceneArt.url(city,s.id,SceneArt.widths[0])}" alt="" loading="lazy" width="960" height="1080"><strong>${s.season?DayPlan.seasonName(s.season)+' · ':''}${s.period} · ${s.place.split(' · ')[0]}</strong><small>${s.title}</small>`,{scene:String(i)});node.className='scene-option';return node;});
   for(const node of kinds)node.addEventListener('click',()=>{weatherMode=node.dataset.weather;save();if(weatherMode==='auto')refreshWeather();if(!moving)settle();paint();});
   options.forEach((node,i)=>node.addEventListener('click',()=>{openPanel(false);onPick(order[i]);}));
   part('weathers').replaceChildren(...kinds);part('scenes').replaceChildren(...options);setText('panel-title',CityCatalog[city].name+' · 選景與天氣');built=[...kinds,...options];
  }
  function openPanel(open){if(open&&!built)build();part('panel').hidden=!open;if(open){paint();part('close').focus();}}
  part('close').addEventListener('click',()=>openPanel(false));part('retry').addEventListener('click',()=>show(index));

  return {
   root,openPanel,refreshWeather,nextIndex,relabel,
   get city(){return city;},get held(){return held;},get index(){return index;},isPanelOpen:()=>!part('panel').hidden,
   // What is really on screen; null while a new city is still loading.
   status(){if(!city||current?.city!==city)return null;const fresh=reading&&!reading.stale;return {index:current.index,held,effect:effect(),weather:fresh?{t:Math.round(reading.temperature),code:reading.code,day:reading.isDay}:null};},
   load(next,options={}){
    city=next;daily=options.daily===true;scenes=together&&SceneArt.meeting?[...CityCatalog[city].scenes,...SceneArt.meeting.scenes]:CityCatalog[city].scenes;masks=PortraitArt[city];const timeZone=CityCatalog[city].zone;
    dateFormat=new Intl.DateTimeFormat('zh-TW',{timeZone,month:'long',day:'numeric',weekday:'short'});timeFormat=new Intl.DateTimeFormat('zh-TW',{timeZone,month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'});
    openPanel(false);built=null;wanted=visiting=null;request++;reading=null;weatherFailed=false;images.clear();index=0;restore();if(!moving)settle();
    relabel();refreshWeather();
   },
   update(at,{select=null,release=false,painting=null}={}){
    // A scene chosen from another season stays until the time moves elsewhere.
    if(release||Math.abs(at-instant)>5000||Math.abs(at-Date.now())<1000)visiting=null;
    instant=at;minute=PairedDay.minute(city,at);sunUp=Math.abs(at-Date.now())>600000?DayPlan.daylight(city,at):null;if(release&&held){held=false;save();}
    if(scenes[select])visiting=segments().some(s=>s.index===select)?null:select;
    index=scenes[select]?select:held?index:visiting??tonight();if(select!==null)save();
    // A painting of the meeting day comes before the city's own, except around midnight on New Year's Eve.
    if(painting&&NewYear.since(city,at)===null){const own=scenes.findIndex(s=>s.masks&&s.id===painting);if(own>=0)index=own;}
    const since=NewYear.since(city,at)??-1,begins=!moving&&(since>=0)!==(fire>=0);if(Math.abs(since-fire)>.5||since<0)fire=since;if(begins&&current)draw(current);
    if(wanted!==index)show(index);paint();
   },
   hold(){held=!held;if(!held)index=tonight();save();if(wanted!==index)show(index);paint();},
   resize(){const [w,h]=size();root.classList.toggle('compact',w<=560||h<=470);if(!current)return;arrange(current);if(previous)arrange(previous);draw(current);label();if(current.city===city&&(neededWidth(current.scene)>current.imageWidth||formOf(current.scene)!==current.form))show(index);},
   retry(){if(!part('error').hidden)show(index);refreshWeather();},
   setMotion(on){moving=on;if(!on)settle();},
   tick(dt){if(!moving)return;effectTime+=dt;if(fire>=0)fire+=dt;const blend=1-Math.exp(-dt);for(const kind of ['rain','snow','fog'])weather[kind]+=(target(kind)-weather[kind])*blend;weather.cloud+=(cloudTarget()-weather.cloud)*blend;if(current)draw(current);if(previous)draw(previous);}
  };
 }
 return Object.freeze({create,layout,widthFor,clock});
})();
