(() => {
  'use strict';
  const $=id=>document.getElementById(id),D=globalThis.CityDay||ParisDay,scenes=D.scenes;
  const cityId=D.cityId||'paris',cityName=D.cityName||'巴黎',minuteAt=D.localMinute||D.parisMinute;
  const query=new URLSearchParams(location.search),embedded=query.get('embed')==='1'&&window.parent!==window;
  // Today's window changes daily, so its hold lasts for the visit only.
  const daily=embedded&&query.get('daily')==='1';
  document.body.classList.toggle('embedded',embedded);
  const storageKey='quiet-hours.'+cityId+'-eight.v2'+(daily?'.daily':embedded?'.paired':'');
  let published='',lastActivity=0;
  const portrait=embedded||D.nativePortrait===true;
  const assetExtension='.jpg',assetPath=portrait?'portrait/':'';
  const assetFor=index=>scenes[index].asset||assetPath+scenes[index].id+assetExtension;
  document.body.classList.toggle('portrait-art',portrait);
  document.body.classList.toggle('portrait-single',portrait&&!embedded);
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  // Real daylight decides when each scene starts; without a plan the fixed hours remain.
  let sharedInstant=Date.now();
  const segments=()=>globalThis.DayPlan?.has(cityId,scenes.length)?DayPlan.segments(cityId,embedded?sharedInstant:Date.now()):null;
  const slotOf=index=>segments()?.find(s=>s.index===index)||scenes[index];
  const indexFor=minute=>{const plan=segments();return plan?plan.find(s=>minute>=s.start&&minute<s.end).index:D.indexAt(minute);};
  const nextIndex=index=>{const plan=segments();return plan?plan[(plan.findIndex(s=>s.index===index)+1)%plan.length].index:(index+1)%scenes.length;};
  const fit=value=>value.held?value:{...value,index:indexFor(value.minute)};
  const choose=index=>{const slot=slotOf(index);return {...D.select(state,index),minute:(slot.start+slot.end)/2};};
  const periodName=scene=>scene.light==='night'&&state.minute>=300&&state.minute<720?'天亮前':scene.period;
  let state=fit(D.create(minuteAt())),weatherMode='auto',motion=!reduced.matches,effectTime=0;
  let current=null,old=null,request=0,requestedIndex=null,previousStamp=0,drawBudget=0,idleTimer,panelTimer,weatherTimer,returnTimer;
  let weatherReading=null,weatherFailed=false,weatherBusy=false,weatherTitle='Open-Meteo 目前天氣';
  const weatherTimeFormat=new Intl.DateTimeFormat('zh-TW',{timeZone:D.timeZone||'Europe/Paris',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit'});
  let weather={rain:0,cloud:0,snow:0,fog:0},loading=true;
  const images=new Map();
  // On the home page each window labels itself, so the city, date, clock and weather stay together.
  const windowCity=document.createElement('b'),windowDate=document.createElement('span'),dateFormat=new Intl.DateTimeFormat('zh-TW',{timeZone:D.timeZone||'Europe/Paris',month:'long',day:'numeric',weekday:'short'});
  if(embedded){const line=document.createElement('div');line.className='window-line';line.setAttribute?.('aria-hidden','true');windowCity.textContent=cityName;line.append(windowCity,windowDate);$('mode-text').before?.(line);}
  const setText=(id,value)=>{if($(id).textContent!==value)$(id).textContent=value;};
  const setAttr=(node,name,value)=>{value=String(value);if(node.getAttribute(name)!==value)node.setAttribute(name,value);};
  try { const saved=JSON.parse(localStorage.getItem(storageKey));if((!embedded||(!daily&&saved?.keep===1))&&saved?.held&&Number.isInteger(saved.index)&&scenes[saved.index])state={...state,held:true,index:saved.index};if(['auto','sun','cloud','rain'].includes(saved?.weatherMode))weatherMode=saved.weatherMode; }catch{}
  function save(){try{localStorage.setItem(storageKey,JSON.stringify({held:state.held,index:state.index,weatherMode,keep:1}));}catch{}}
  const rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
  // Each painting has its own exterior / foreground boundary. Rain never falls
  // through an indoor room, the café's sheltered table, or its foreground cat.
  const masks=portrait?PortraitArt[cityId]:D.masks||{
    midnight:{rain:[rect(.425,.06,.082,.44),rect(.519,.06,.169,.44),rect(.701,.06,.18,.44),rect(.89,.06,.065,.44),rect(.425,.513,.082,.11),rect(.519,.513,.169,.11),rect(.701,.513,.18,.04)],sky:[rect(.43,.055,.5,.17)],steam:[.114,.625],river:rect(.43,.425,.50,.075)},
    dawn:{rain:[[.534,.587],[.600,.698],[.713,.813],[.826,.866]].flatMap(([a,b])=>[[.088,.227],[.244,.454],[.472,.603]].map(([c,d])=>rect(a,c,b-a,d-c))),sky:[rect(.54,.11,.31,.15)],steam:[.092,.69]},
    breakfast:{rain:[[[.48,.18],[.72,.10],[1,.10],[1,.59],[.71,.59],[.71,.81],[.685,.81],[.685,.57],[.48,.57]]],sky:[rect(.51,.18,.21,.12)],steam:[.255,.66]},
    morning:{rain:[[[0,0],[1,0],[1,.70],[0,.70]]],sky:[rect(.16,.02,.75,.25)],steam:null},
    noon:{rain:[[[.47,.22],[.51,.07],[.56,.01],[.89,.01],[.95,.13],[.96,.55],[.47,.55]]],sky:[rect(.54,.10,.34,.17)],steam:null},
    afternoon:{rain:[[[.51,.25],[.62,.18],[1,.12],[1,.65],[.77,.65],[.77,.55],[.55,.55]]],sky:[rect(.58,.20,.19,.09)],steam:[.461,.676]},
    sunset:{rain:[rect(.22,0,.78,.50),rect(.75,.50,.25,.46)],sky:[rect(.35,.02,.5,.13)],river:[[[.27,.59],[.55,.59],[.55,.73],[.28,.69]],[[.73,.60],[1,.60],[1,.93],[.74,.83]]],steam:null},
    evening:{rain:[[[.39,.20],[.85,.05],[.94,.05],[.96,.51],[.79,.51],[.77,.58],[.47,.58],[.39,.47]]],sky:[rect(.40,.15,.4,.06)],steam:[.45,.66]}
  };
  let seed=71;const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
  const rain=Array.from({length:155},()=>({x:rand(),y:rand(),speed:.22+rand()*.27,length:.008+rand()*.018,alpha:.13+rand()*.36}));
  const drops=Array.from({length:46},()=>({x:rand(),y:rand(),speed:.002+rand()*.010,size:1+rand()*2}));
  const flakes=Array.from({length:190},()=>({x:rand(),y:rand(),speed:.035+rand()*.05,size:1.1+rand()*2.3,sway:rand()*6.28,alpha:.4+rand()*.45}));
  function loadImage(index){
    if(images.has(index))return images.get(index);
    const promise=new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>{const finish=()=>resolve(image);if(image.decode)image.decode().then(finish,finish);else finish();};image.onerror=()=>{images.delete(index);reject(new Error('Image unavailable: '+scenes[index].id));};image.src=assetFor(index);});
    images.set(index,promise);return promise;
  }
  function makeView(index,image){
    const scene=scenes[index],node=document.createElement('div');node.className='view';node.dataset.scene=scene.id;
    const world=document.createElement('div');world.className='world';
    const art=image.cloneNode();art.alt=scene.place+'，'+scene.cat;art.draggable=false;
    const shade=document.createElement('div');shade.className='atmosphere';shade.setAttribute('aria-hidden','true');
    const canvas=document.createElement('canvas');canvas.setAttribute('aria-hidden','true');
    world.append(art,shade,canvas);node.append(world);$('scenery').append(node);
    const view={node,world,shade,canvas,ctx:canvas.getContext('2d'),index,scene,w:0,h:0};resizeView(view);return view;
  }
  function resizeView(view){
    view.w=view.world.clientWidth;view.h=view.world.clientHeight;
    const shift=!portrait&&innerWidth<=700?-(view.scene.focus-.5)*view.w:0;view.world.style.setProperty('--portrait-shift',shift+'px');
    const shiftY=portrait?(0.5-(view.scene.portraitFocusY??.5))*Math.max(0,view.h-$('experience').clientHeight):0;view.world.style.setProperty('--portrait-shift-y',shiftY+'px');
    const shiftX=portrait?(0.5-(view.scene.portraitFocusX??.5))*Math.max(0,view.w-$('experience').clientWidth):0;view.world.style.setProperty('--portrait-shift-x',shiftX+'px');
    const dpr=Math.min(devicePixelRatio||1,1.5);view.canvas.width=Math.round(view.w*dpr);view.canvas.height=Math.round(view.h*dpr);view.ctx.setTransform(dpr,0,0,dpr,0,0);view.haze=null;
  }
  // Read the painting behind the label: dark ink on bright skies, cream on dark ones,
  // with only as much soft veil as the text needs.
  function label(view){
    let found={ink:false,veil:.5};
    try{
      const box=$('clock').closest('.scene-story').getBoundingClientRect(),art=view.world.getBoundingClientRect(),image=view.node.querySelector('img'),sample=document.createElement('canvas'),ctx=sample.getContext('2d',{willReadFrequently:true});sample.width=60;sample.height=20;
      const kx=image.naturalWidth/art.width,ky=image.naturalHeight/art.height;ctx.drawImage(image,(box.left-art.left)*kx,(box.top-art.top)*ky,Math.max(260,box.width)*kx,Math.max(56,box.height)*ky,0,0,60,20);
      found=WindowLabel.choose(ctx.getImageData(0,0,60,20).data);
    }catch{}
    $('experience').classList?.toggle('ink',found.ink);$('experience').style?.setProperty('--veil',found.veil.toFixed(2));
  }
  // Fog is painted once per size. Window glass keeps crisp frame edges; open air is feathered.
  function haze(view){
    if(view.haze)return view.haze;
    const {w,h,scene}=view,k=.5,layer=document.createElement('canvas'),ctx=layer.getContext('2d');layer.width=Math.max(1,Math.round(w*k));layer.height=Math.max(1,Math.round(h*k));
    const far=layer.width*2,soft=scene.kind==='window'?0:layer.width*.05;ctx.shadowColor='#000';ctx.shadowBlur=soft;ctx.shadowOffsetX=soft?far:0;
    for(const points of masks[scene.id].rain){ctx.beginPath();polygon(ctx,points.map(([x,y])=>[x-(soft?far/layer.width:0),y]),layer.width,layer.height);ctx.fill();}
    ctx.shadowColor='transparent';ctx.shadowBlur=0;ctx.shadowOffsetX=0;ctx.globalCompositeOperation='source-in';
    const tone=scene.light==='night'?'126,142,160':'214,220,219',g=ctx.createLinearGradient(0,0,0,layer.height);g.addColorStop(0,'rgba('+tone+',.42)');g.addColorStop(.42,'rgba('+tone+',.6)');g.addColorStop(.72,'rgba('+tone+',.22)');g.addColorStop(1,'rgba('+tone+',.06)');ctx.fillStyle=g;ctx.fillRect(0,0,layer.width,layer.height);
    return view.haze=layer;
  }
  async function show(index){
    requestedIndex=index;loading=true;const token=++request;$('loading').hidden=false;$('error').hidden=true;
    setText('loading',current?'正在前往 · '+scenes[index].period:'正在走進'+cityName+'…');
    try {
      const image=await loadImage(index);if(token!==request)return;
      if(old){old.node.remove();old=null;}
      const incoming=makeView(index,image);old=current;current=incoming;
      // Ensure the new image is fully decoded and painted before fading.
      incoming.node.getBoundingClientRect();incoming.node.classList.add('visible');if(embedded)label(incoming);if(old)old.node.classList.remove('visible');
      if(old){const outgoing=old;setTimeout(()=>{outgoing.node.remove();if(old===outgoing)old=null;},reduced.matches?0:1800);}
      loading=false;$('loading').hidden=true;updateUI();draw(current);if(old)draw(old);
      loadImage(nextIndex(index)).catch(()=>{});
      // Keep the viewed scene and its neighbours in time; original artwork remains on disk.
      for(const key of images.keys())if(![index,nextIndex(index),old?.index].includes(key))images.delete(key);
    }catch(error){if(token!==request)return;loading=false;$('loading').hidden=true;$('error').hidden=false;if(!current)setText('scene-title',cityName+'正在等你');console.error(error);}
  }
  function desiredWeather(){return weatherMode==='auto'?(weatherReading?WeatherNow.describe(weatherReading.code,weatherReading.isDay).effect:'cloud'):weatherMode;}
  function cloudTarget(){return weatherMode==='auto'&&weatherReading?Math.max(weatherReading.code===3?.75:0,weatherReading.cloudCover/100):desiredWeather()==='sun'?0:desiredWeather()==='cloud'?.7:1;}
  async function refreshWeather(){
    if(weatherBusy||document.hidden)return;weatherBusy=true;
    try{weatherReading=await WeatherNow.load(cityId);weatherTitle='Open-Meteo · '+weatherTimeFormat.format(new Date(weatherReading.observedAt))+' · 預覽時仍顯示目前天氣';weatherFailed=false;}catch{weatherReading=null;weatherTitle='Open-Meteo 天氣暫不可用';weatherFailed=true;}finally{weatherBusy=false;clearTimeout(weatherTimer);weatherTimer=setTimeout(refreshWeather,WeatherNow.TTL);if(!motion)settleWeather();updateUI();}
  }
  const effectTarget=kind=>desiredWeather()===kind?1:0;
  function settleWeather(){weather={rain:effectTarget('rain'),cloud:cloudTarget(),snow:effectTarget('snow'),fog:effectTarget('fog')};if(current)draw(current);}
  function polygon(ctx,points,w,h){ctx.moveTo(points[0][0]*w,points[0][1]*h);for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0]*w,points[i][1]*h);ctx.closePath();}
  function clip(ctx,regions,w,h){ctx.beginPath();for(const points of regions)polygon(ctx,points,w,h);ctx.clip();}
  function draw(view){
    const {ctx,w,h,scene}=view,cfg=masks[scene.id];ctx.clearRect(0,0,w,h);
    const isNight=scene.light==='night';view.shade.style.setProperty('--cloud-shade',(weather.cloud*(isNight?.10:.19)).toFixed(3));
    ctx.save();clip(ctx,cfg.sky,w,h);
    for(let i=0;i<3;i++){
      const x=((effectTime*.002+i*.31+.2)%1)*w,y=h*(.13+i*.035);
      const g=ctx.createRadialGradient(x,y,1,x,y,w*.17);g.addColorStop(0,`rgba(216,226,227,${(isNight?.025:.055)+weather.cloud*.07})`);g.addColorStop(1,'rgba(216,226,227,0)');ctx.fillStyle=g;ctx.fillRect(0,0,w,h*.4);
    }ctx.restore();
    if(!isNight&&weather.cloud<.97&&(weatherMode!=='auto'||!weatherReading||weatherReading.isDay)){
      const warm=scene.light==='sunset'||scene.light==='dawn',x=w*(.55+Math.sin(effectTime*.006)*.13),y=h*.28;
      const glow=ctx.createRadialGradient(x,y,0,x,y,w*.45);glow.addColorStop(0,`rgba(255,${warm?184:222},${warm?132:176},${(1-weather.cloud)*.10})`);glow.addColorStop(1,'rgba(255,221,162,0)');ctx.fillStyle=glow;ctx.fillRect(0,0,w,h);
    }
    if(cfg.river){ctx.save();clip(ctx,typeof cfg.river[0][0]==='number'?[cfg.river]:cfg.river,w,h);if(scene.kind==='window')clip(ctx,cfg.rain,w,h);ctx.lineWidth=Math.max(.6,w/1800);for(let i=0;i<27;i++){const x=w*(.40+((i*.087+effectTime*.009)% .61)),y=h*(.43+(i*.031)% .44);ctx.strokeStyle=`rgba(255,218,157,${.04+.035*Math.sin(effectTime*.8+i)})`;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+w*(.01+(i%3)*.005),y);ctx.stroke();}ctx.restore();}
    if(cfg.steam){const [sx,sy]=cfg.steam;ctx.save();ctx.lineWidth=Math.max(1,w*.0009);for(let i=0;i<3;i++){const phase=(effectTime*.19+i*.3)%1;ctx.strokeStyle=`rgba(255,246,222,${Math.sin(phase*Math.PI)*.15})`;ctx.beginPath();ctx.moveTo(w*(sx+i*.008),h*(sy-phase*.035));ctx.bezierCurveTo(w*(sx-.008),h*(sy-.025-phase*.04),w*(sx+.014),h*(sy-.04-phase*.04),w*sx,h*(sy-.065-phase*.035));ctx.stroke();}ctx.restore();}
    if(weather.fog>.005){ctx.save();ctx.globalAlpha=weather.fog;ctx.drawImage(haze(view),0,0,w,h);ctx.restore();}
    if(weather.snow>.005){
      ctx.save();clip(ctx,cfg.rain,w,h);
      for(const f of flakes){const y=(f.y+effectTime*f.speed)%1,x=f.x+Math.sin(effectTime*.5+f.sway)*.012;ctx.fillStyle=`rgba(246,249,250,${f.alpha*weather.snow})`;ctx.beginPath();ctx.arc(x*w,y*h,f.size*Math.max(1,w/900),0,6.283);ctx.fill();}
      ctx.restore();
    }
    if(weather.rain>.005){
      ctx.save();clip(ctx,cfg.rain,w,h);ctx.lineWidth=Math.max(.7,w/1900);ctx.lineCap='round';
      for(const r of rain){const y=(r.y+effectTime*r.speed)%1;ctx.strokeStyle=`rgba(210,226,236,${r.alpha*weather.rain})`;ctx.beginPath();ctx.moveTo(r.x*w,y*h);ctx.lineTo((r.x-.006)*w,(y+r.length)*h);ctx.stroke();}
      if(scene.kind==='window')for(const d of drops){const y=(d.y+effectTime*d.speed)%1,x=d.x*w,yy=y*h,size=d.size*w/1650;ctx.strokeStyle=`rgba(232,242,239,${weather.rain*.5})`;ctx.lineWidth=.8;ctx.beginPath();ctx.ellipse(x,yy,size*.6,size*1.25,0,Math.PI*.7,Math.PI*1.8);ctx.stroke();ctx.strokeStyle=`rgba(208,227,232,${weather.rain*.15})`;ctx.beginPath();ctx.moveTo(x,yy);ctx.lineTo(x-.2,yy-size*8);ctx.stroke();}
      ctx.restore();
    }
  }
  function updateUI(){
    const index=current?.index??state.index,scene=scenes[index],slot=slotOf(index);
    setText('scene-count',String(index+1).padStart(2,'0')+' / '+String(scenes.length).padStart(2,'0'));setText('period',periodName(scene)+' · '+D.clock(slot.start)+'–'+(slot.end===1440?'24:00':D.clock(slot.end)));
    setText('scene-title',scene.title);setText('place',scene.place);setText('caption',scene.caption);setText('cat-note',scene.cat);
    setText('clock',D.clock(state.minute));
    const condition=weatherMode==='auto'?(weatherReading?WeatherNow.describe(weatherReading.code,weatherReading.isDay):null):{icon:weatherMode==='sun'?(scene.light==='night'?'moon':'sun'):weatherMode};
    const iconName=condition?.icon||'unavailable',iconNode=$('weather-icon');
    if(iconNode.dataset.icon!==iconName){iconNode.dataset.icon=iconName;iconNode.innerHTML=WeatherNow.icon(iconName);}
    if(embedded){const line=dateFormat.format(new Date(sharedInstant))+(daily?' · 遠方的窗':'')+(state.held?' · 固定風景':'');if(windowDate.textContent!==line)windowDate.textContent=line;}
    const description=weatherMode!=='auto'?'示範 · '+{sun:scene.light==='night'?'晴夜':'晴天',cloud:'多雲',rain:'下雨'}[weatherMode]:weatherReading?(weatherReading.stale?'舊資料 · ':embedded?'':'目前 · ')+Math.round(weatherReading.temperature)+'° · '+WeatherNow.describe(weatherReading.code,weatherReading.isDay).label:weatherFailed?'天氣暫不可用':'天氣連線中…';
    setText('weather-text',description);
    setAttr($('weather-text'),'title',weatherMode!=='auto'?'手動氣象示範':weatherTitle);
    const mode=embedded?(state.mode==='pairedLive'?'同一時刻 · '+cityName+'此刻':state.mode==='pairedTour'?'同一時刻 · 兩地漫遊':'同一時刻 · 場景預覽'):(state.mode==='live'?cityName+'此刻':state.mode==='tour'?'兩分鐘一天漫遊':'時段預覽');setText('mode-text',mode+(state.held?' · 固定風景，時間照走':''));
    setText('next-note',(state.held?'已停留 · 仍可手動前往：':'下一站：')+scenes[nextIndex(index)].place.split(' · ')[0]);
    setAttr($('quick-hold'),'aria-pressed',state.held);setText('quick-hold',state.held?'♥':'♡');setAttr($('quick-hold'),'aria-label',state.held?'恢復自動換景':'固定風景，時間繼續');
    setAttr($('quick-hold'),'title',state.held?'已固定風景；時間與氣象繼續':'固定風景，時間與氣象繼續');setAttr($('hold'),'title','只固定風景，時間與氣象繼續');setAttr($('hold'),'aria-pressed',state.held);setText('hold',state.held?'♥ 繼續換景':'♡ 停留此景');setAttr($('tour'),'aria-pressed',state.mode==='tour');
    setText('tour',state.mode==='tour'?'Ⅱ 停止漫遊':'◷ 一天漫遊');setAttr($('motion'),'aria-pressed',motion);setText('motion',motion?'Ⅱ':'▷');setAttr($('motion'),'aria-label',motion?'暫停環境動畫':'繼續環境動畫');
    document.querySelectorAll('button[data-weather]').forEach(b=>setAttr(b,'aria-pressed',b.dataset.weather===weatherMode));
    document.querySelectorAll('button[data-scene]').forEach(b=>setAttr(b,'aria-current',Number(b.dataset.scene)===index));
    $('experience').dataset.scene=scene.id;$('experience').dataset.mode=state.mode;$('experience').dataset.held=String(state.held);$('experience').dataset.weather=desiredWeather();
    if(embedded){const w=weatherReading&&!weatherReading.stale?{t:Math.round(weatherReading.temperature),code:weatherReading.code,day:weatherReading.isDay}:null,signature=[index,state.held,w?.t,w?.code,w?.day].join(':');if(current&&signature!==published){published=signature;window.parent.postMessage({type:'quiet-hours:status',city:cityId,index,held:state.held,weather:w},'*');}}
  }
  function apply(nextState){state=nextState.mode==='preview'?nextState:fit(nextState);save();wake();if(requestedIndex!==state.index)show(state.index);updateUI();}
  function next(){if(embedded){window.parent.postMessage({type:'quiet-hours:request',command:'next',index:nextIndex(state.index)},'*');wake();}else apply(choose(nextIndex(state.index)));}
  function closeSettings(){const hadFocus=$('scene-controls').contains?.(document.activeElement)||$('scene-drawer').contains?.(document.activeElement);document.body.classList.remove('panel-open');setAttr($('scene-settings'),'aria-expanded',false);if(!$('scene-drawer').hidden){$('scene-drawer').hidden=true;setAttr($('open-scenes'),'aria-expanded',false);}clearTimeout(panelTimer);if(hadFocus)$('scene-settings').focus({preventScroll:true});}
  function armSettings(){clearTimeout(panelTimer);if(document.body.classList.contains('panel-open')||!$('scene-drawer').hidden)panelTimer=setTimeout(()=>{closeSettings();wake();},8000);}
  function toggleDrawer(open){$('scene-drawer').hidden=!open;$('open-scenes').setAttribute('aria-expanded',String(open));if(open)$('close-scenes').focus();else $('open-scenes').focus();wake();}
  // A preview is a glance: after a quiet minute the single-city page returns to now.
  function armReturn(){clearTimeout(returnTimer);if(!embedded&&state.mode==='preview')returnTimer=setTimeout(()=>{if(state.mode==='preview'){state=fit({...D.live(minuteAt()),held:state.held,index:state.index});updateUI();}},60000);}
  function wake(){armSettings();armReturn();document.body.classList.remove('idle');document.body.classList.remove('parent-idle');if(embedded&&Date.now()-lastActivity>800){lastActivity=Date.now();window.parent.postMessage({type:'quiet-hours:activity'},'*');}clearTimeout(idleTimer);idleTimer=setTimeout(()=>{if($('scene-drawer').hidden&&!document.querySelector('button:focus-visible'))document.body.classList.add('idle');},8000);}
  async function fullscreen(){try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else setText('footnote','目前已填滿頁面 · 氣象為示範');}catch{setText('footnote','已使用頁面滿版 · 瀏覽器未允許隱藏工具列');}}
  $('quick-next').addEventListener('click',next);$('quick-hold').addEventListener('click',()=>apply(D.hold(state)));
  const togglePanel=()=>{const open=document.body.classList.toggle('panel-open');setAttr($('scene-settings'),'aria-expanded',open);wake();};$('scene-settings').addEventListener('click',togglePanel);
  $('next').addEventListener('click',next);$('hold').addEventListener('click',()=>apply(D.hold(state)));$('tour').addEventListener('click',()=>apply(D.tour(state)));$('live').addEventListener('click',()=>apply(D.live(minuteAt())));
  $('fullscreen').addEventListener('click',fullscreen);$('motion').addEventListener('click',()=>{motion=!motion;wake();updateUI();});
  $('open-scenes').addEventListener('click',()=>toggleDrawer($('scene-drawer').hidden));$('close-scenes').addEventListener('click',()=>toggleDrawer(false));
  $('scene-options').innerHTML=scenes.map((s,i)=>`<button class="scene-option" data-scene="${i}" aria-current="false"><img src="${assetFor(i)}" alt="${s.place}" loading="lazy"><strong>${String(i+1).padStart(2,'0')} ${s.period} · ${s.place.split(' · ')[0]}</strong><small>${s.title}</small></button>`).join('');
  document.querySelectorAll('button[data-scene]').forEach(b=>b.addEventListener('click',()=>{if(embedded)window.parent.postMessage({type:'quiet-hours:request',command:'next',index:Number(b.dataset.scene)},'*');else apply(choose(Number(b.dataset.scene)));toggleDrawer(false);}));
  document.querySelectorAll('button[data-weather]').forEach(b=>{const kind=b.dataset.weather;if(kind!=='auto')b.innerHTML=WeatherNow.icon(kind)+'<span>'+{sun:'晴',cloud:'陰',rain:'雨'}[kind]+'</span>';});
  document.querySelectorAll('button[data-weather]').forEach(b=>b.addEventListener('click',()=>{weatherMode=b.dataset.weather;save();wake();if(weatherMode==='auto'&&globalThis.WeatherNow)refreshWeather();if(!motion)settleWeather();updateUI();}));
  $('retry').addEventListener('click',()=>show(state.index));
  document.addEventListener('keydown',e=>{wake();if(e.key==='Escape'&&document.body.classList.contains('panel-open')){closeSettings();wake();return;}if(e.key==='Escape'&&!$('scene-drawer').hidden){toggleDrawer(false);return;}if(e.target.closest('button,a,input,select'))return;if(e.key==='ArrowRight'){e.preventDefault();next();}if(e.key.toLowerCase()==='h')apply(D.hold(state));if(e.key.toLowerCase()==='f'&&!embedded)fullscreen();});
  document.addEventListener('fullscreenchange',()=>{$('fullscreen').textContent=document.fullscreenElement?'↙':'⛶';$('fullscreen').setAttribute('aria-label',document.fullscreenElement?'退出瀏覽器全螢幕':'進入瀏覽器全螢幕');});
  document.addEventListener('pointermove',wake,{passive:true});document.addEventListener('pointerdown',wake,{passive:true});document.addEventListener('focusin',wake);
  window.addEventListener('online',()=>{if(globalThis.WeatherNow)refreshWeather();});
  document.addEventListener('visibilitychange',()=>{previousStamp=0;if(!document.hidden&&globalThis.WeatherNow)refreshWeather();});window.addEventListener('resize',()=>{if(current)resizeView(current);if(old)resizeView(old);if(current)draw(current);if(current&&embedded)label(current);});
  reduced.addEventListener('change',e=>{if(e.matches){motion=false;updateUI();}});
  function frame(stamp){
    requestAnimationFrame(frame);if(document.hidden){previousStamp=0;return;}if(!previousStamp)previousStamp=stamp;
    const dt=Math.min((stamp-previousStamp)/1000,.12);previousStamp=stamp;drawBudget+=dt;if(drawBudget<1/24)return;const elapsed=drawBudget;drawBudget=0;
    if(!embedded)state=fit(D.advance(state,elapsed,minuteAt()));if(requestedIndex!==state.index)show(state.index);
    if(motion){effectTime+=elapsed;const blend=1-Math.exp(-elapsed);for(const kind of ['rain','snow','fog'])weather[kind]+=(effectTarget(kind)-weather[kind])*blend;weather.cloud+=(cloudTarget()-weather.cloud)*blend;if(current)draw(current);if(old)draw(old);}
    updateUI();
  }
  if(embedded)window.addEventListener('message',event=>{
    if(event.source!==window.parent)return;const message=event.data;
    if(message?.type==='quiet-hours:ui'&&typeof message.idle==='boolean'){document.body.classList.toggle('parent-idle',message.idle);return;}
    if(message?.type==='quiet-hours:command'){if(message.command==='next')next();else if(message.command==='hold')apply(D.hold(state));else if(message.command==='panel')togglePanel();return;}
    if(message?.type==='quiet-hours:care'){ScreenCare.apply(message.state);return;}
    if(message?.type!=='quiet-hours:sync'||!Number.isFinite(message.instant)||Math.abs(message.instant)>8.64e15||!['live','tour','preview'].includes(message.mode))return;
    sharedInstant=message.instant;const minute=minuteAt(new Date(message.instant)),chosen=Number.isInteger(message.selectIndex)&&scenes[message.selectIndex]?message.selectIndex:null;
    const held=message.resetHold===true?false:state.held;
    state={...state,minute,held,mode:message.mode==='live'?'pairedLive':message.mode==='tour'?'pairedTour':'pairedPreview',index:chosen!==null?chosen:held?state.index:indexFor(minute)};if(message.resetHold===true)save();
    if(requestedIndex!==state.index)show(state.index);updateUI();
  });
  settleWeather();updateUI();show(state.index);wake();requestAnimationFrame(frame);
  if(!embedded&&globalThis.ScreenCare)ScreenCare.attach();
  if(globalThis.WeatherNow)refreshWeather();
  if(embedded)window.parent.postMessage({type:'quiet-hours:ready'},'*');
})();
