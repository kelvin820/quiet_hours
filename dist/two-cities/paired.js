(()=>{
 const $=id=>document.getElementById(id),M=PairedDay,C=CityCatalog,keys=['left','right'],frames=Object.fromEntries(keys.map(k=>[k,$(k)]));
 const alias=value=>{value=(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();if(value.includes('shanghai')||['sha','pvg','上海'].includes(value))return 'shanghai';if(value.includes('sydney')||['syd','雪梨','悉尼'].includes(value))return 'sydney';if(value.includes('istanbul')||['ist','saw','伊斯坦堡','伊斯坦布爾'].includes(value))return 'istanbul';if(value.includes('venice')||value.includes('venezia')||value==='vce'||value==='威尼斯')return 'venice';if(value.includes('kyoto')||value==='京都')return 'kyoto';if(value.includes('taipei')||value==='tpe')return 'taipei';if(value==='sf'||value.includes('san_francisco')||value.includes('los_angeles')||value==='sfo')return 'sf';if(['nyc','ny','jfk','ewr','lga','newyork'].includes(value)||value.includes('new_york')||value.includes('new york'))return 'nyc';if(value.includes('london')||value==='lhr'||value==='lgw')return 'london';if(value.includes('paris')||value==='cdg')return 'paris';return null;};
 const params=new URLSearchParams(location.search);const read=key=>{try{return JSON.parse(localStorage.getItem(key));}catch{return null;}},write=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));}catch{}};
 const pairOf=value=>{const left=alias(value?.left),right=alias(value?.right);return left&&right&&left!==right?{left,right}:null;};
 const samePair=(a,b)=>Boolean(a&&b&&a.left===b.left&&a.right===b.right);
 // daily: one window changes city every day. pinned: the visitor chose both.
 // link: the address names a pair, shown for this visit without changing a choice.
 const PREF='quiet-hours.pair.v3',asked={left:alias(params.get('left')),right:alias(params.get('right'))};
 const saved=read(PREF),oldPair=pairOf(read('quiet-hours.pair.v2'));
 let kind='daily',host=DayPlan.home(),dailySlot='left',today=DayPlan.calendarDay(),bookmark=null,slots;
 if(saved?.mode==='daily'){host=alias(saved.host)||host;dailySlot=saved.side==='right'?'right':'left';bookmark=pairOf(saved.bookmark);}
 const savedPair=saved?.mode==='pinned'?pairOf(saved):saved?null:oldPair;
 // Earlier versions wrote the pair into every address, so an old bookmark of a
 // visitor who has since chosen the daily window must not freeze it again.
 const linked=(asked.left||asked.right)&&!samePair(asked,bookmark);
 const other=slot=>slot==='left'?'right':'left';
 const dailyPair=()=>({[dailySlot]:DayPlan.guest(host,today),[other(dailySlot)]:host});
 if(linked){
  const base=savedPair||dailyPair();slots={left:asked.left||base.left,right:asked.right||base.right};
  if(slots.left===slots.right){const free=asked.right?'left':'right';slots[free]=DayPlan.guest(slots[other(free)],today);}
  kind=samePair(slots,savedPair)?'pinned':'link';
 }else if(savedPair){kind='pinned';slots=savedPair;}else slots=dailyPair();
 let instant=Date.now(),mode='live',previous=0,budget=0,idleTimer,aboutTimer,returnTimer,care=null,uiIdle=false,swapped=false,scrubTimer,cards=null;const info={left:null,right:null};
 const base=$('cities').dataset.base||'../';
 const dateFormatters=Object.fromEntries(Object.keys(C).map(city=>[city,new Intl.DateTimeFormat('zh-TW',{timeZone:C[city].zone,month:'long',day:'numeric',weekday:'short'})]));
 const text=(id,value)=>{if($(id).textContent!==value)$(id).textContent=value;};
 const attr=(id,key,value)=>{value=String(value);if($(id).getAttribute(key)!==value)$(id).setAttribute(key,value);};
 const displayKeys=()=>swapped?['right','left']:keys;
 function sendUI(idle){for(const frame of Object.values(frames))frame.contentWindow?.postMessage({type:'quiet-hours:ui',idle},'*');}
 function wake(){care?.activity();armReturn();clearTimeout(aboutTimer);if(!$('about').hidden)aboutTimer=setTimeout(()=>setAbout(false),20000);document.body.classList.remove('quiet-idle');if(uiIdle){uiIdle=false;sendUI(false);}clearTimeout(idleTimer);idleTimer=setTimeout(()=>{if(!$('about').hidden||cards?.isOpen()||document.querySelector(':focus-visible'))return;uiIdle=true;document.body.classList.add('quiet-idle');sendUI(true);},4500);}
 function sendCare(){const value=care?.snapshot();if(value)for(const frame of Object.values(frames))frame.contentWindow?.postMessage({type:'quiet-hours:care',state:{...value,dim:false,rest:false}},'*');}
 function sync(selectedSlot=null,selectIndex=null,resetHold=false){for(const slot of keys)frames[slot].contentWindow?.postMessage({type:'quiet-hours:sync',instant,mode,resetHold,...(selectedSlot===slot?{selectIndex}:{})},'*');}
 // A preview is a glance: a quiet minute later both windows return to now.
 function armReturn(){clearTimeout(returnTimer);if(mode==='preview')returnTimer=setTimeout(()=>{if(mode==='preview')goLive(false);},60000);}
 function goLive(resetHold){instant=Date.now();mode='live';sync(null,null,resetHold);ui();}
 const shownPair=()=>{const shown=displayKeys();return {left:slots[shown[0]],right:slots[shown[1]]};};
 function showPair(){const pair=shownPair(),side=keys[displayKeys().indexOf(dailySlot)];
  try{const url=new URL(location.href);for(const key of keys)if(kind==='daily')url.searchParams.delete(key);else url.searchParams.set(key,pair[key]);history.replaceState(null,'',url);}catch{}
  for(const key of keys)$(key+'-city').value=kind==='daily'&&key===side?'daily':pair[key];}
 function savePair(){if(kind==='daily')write(PREF,{mode:'daily',host,side:keys[displayKeys().indexOf(dailySlot)],...(bookmark?{bookmark}:{})});else if(kind==='pinned')write(PREF,{mode:'pinned',...shownPair()});showPair();}
 function setSlot(slot,city){if(slots[slot]===city)return;slots[slot]=city;loadSlot(slot);}
 function startDaily(slot,nextHost){kind='daily';dailySlot=slot;host=nextHost;today=DayPlan.calendarDay();setSlot(other(slot),host);
  // Reload even for the same city, because a daily window forgets its hold.
  slots[slot]=DayPlan.guest(host,today);loadSlot(slot);savePair();}
 function newDay(){const day=DayPlan.calendarDay();if(day===today)return;today=day;if(kind==='daily')setSlot(dailySlot,DayPlan.guest(host,today));}
 function loadSlot(slot){const city=slots[slot],config=C[city];info[slot]=null;text(slot+'-name',config.name);text(slot+'-english',config.english);frames[slot].title=config.name+' · '+config.scenes.length+' 景';frames[slot].src=base+config.path+'/index.html?embed=1'+(kind==='daily'&&slot===dailySlot?'&daily=1':'');}
 function ui(){const shown=displayKeys(),a=slots[shown[0]],b=slots[shown[1]],diff=M.differenceBetween(a,b,instant);text('difference',(mode==='preview'?'預覽中 · ':'')+(diff===0?'兩地同時區':C[diff>0?b:a].name+'快 '+Math.abs(diff)+' 小時'));for(const slot of keys)text(slot+'-date',dateFormatters[slots[slot]].format(new Date(instant))+(kind==='daily'&&slot===dailySlot?' · 今天的窗':''));text('mode',mode==='live'?'同一時刻 · 跟隨當下':mode==='tour'?'同一時刻 · 兩分鐘漫遊':'同一時刻 · 場景預覽，一分鐘後回到此刻');text('tour',mode==='tour'?'停止':'兩分鐘看完一天');attr('tour','aria-pressed',mode==='tour');$('live').hidden=mode==='live';document.body.classList.toggle('previewing',mode!=='live');
  for(const key of keys){const held=info[shown[keys.indexOf(key)]]?.held===true;text(key+'-hold',held?'恢復換景':'固定此景');attr(key+'-hold','aria-pressed',held);}
  const local=new Date(instant),minutes=local.getHours()*60+local.getMinutes();if(!scrubTimer&&!$('about').hidden)$('scrub').value=minutes;text('scrub-time',mode==='live'?'此刻':String(local.getHours()).padStart(2,'0')+':'+String(local.getMinutes()).padStart(2,'0'));}
 // What each window shows right now, for cards and for cats met in real time.
 const shownScene=slot=>{const v=info[slot];return v?{city:slots[slot],scene:C[slots[slot]].scenes[v.index].id,...(v.weather?{weather:v.weather}:{})}:null;};
 function snapshot(){const shown=displayKeys(),left=shownScene(shown[0]),right=shownScene(shown[1]);return left&&right?{at:Date.now(),left,right}:null;}
 function setAbout(open){if(open)cards?.close();$('about').hidden=!open;attr('about-button','aria-expanded',open);wake();if(open){ui();$('close-about').focus();}else $('about-button').focus();}
 window.addEventListener('message',event=>{const slot=keys.find(k=>event.source===frames[k].contentWindow);if(!slot)return;const message=event.data;if(message?.type==='quiet-hours:ready'){sync();sendUI(uiIdle);sendCare();return;}if(message?.type==='quiet-hours:activity'){wake();return;}
  if(message?.type==='quiet-hours:status'){if(message.city===slots[slot]&&Number.isInteger(message.index)&&C[slots[slot]].scenes[message.index]){info[slot]={index:message.index,held:message.held===true,weather:message.weather||null};ui();}return;}if(message?.type==='quiet-hours:request'&&message.command==='next'&&Number.isInteger(message.index)&&message.index>=0&&message.index<C[slots[slot]].scenes.length){instant=M.nextInstant(slots[slot],instant,message.index);mode='preview';sync(slot,message.index);ui();wake();}});
 for(const frame of Object.values(frames))frame.addEventListener('load',()=>{sync();sendUI(uiIdle);sendCare();});
 for(const side of keys)$(side+'-city').addEventListener('change',()=>{const physical=displayKeys()[keys.indexOf(side)],value=$(side+'-city').value,next=alias(value);
  if(value==='daily')startDaily(physical,slots[other(physical)]);
  else if(!next)return;
  else if(kind==='daily'&&physical!==dailySlot)startDaily(dailySlot,next);
  else{const before=slots[physical],changed=kind==='daily';kind='pinned';slots[physical]=next;if(slots[other(physical)]===next)setSlot(other(physical),before);if(changed||before!==next)loadSlot(physical);savePair();}
  closeOffer();music.follow();sync();ui();wake();});
 for(const side of keys)for(const [button,command] of [['next','next'],['hold','hold'],['scenes','panel']])$(side+'-'+button).addEventListener('click',()=>{const slot=displayKeys()[keys.indexOf(side)];if(command==='panel')setAbout(false);frames[slot].contentWindow?.postMessage({type:'quiet-hours:command',command},'*');wake();});
 $('scrub').addEventListener('input',()=>{const date=new Date(),value=Number($('scrub').value);date.setHours(Math.floor(value/60),value%60,0,0);instant=date.getTime();mode='preview';$('about').classList.add('scrubbing');clearTimeout(scrubTimer);scrubTimer=setTimeout(()=>{scrubTimer=null;$('about').classList.remove('scrubbing');},1200);sync();ui();wake();});
 $('tour').addEventListener('click',()=>{mode=mode==='tour'?'preview':'tour';sync();ui();wake();});
 $('live').addEventListener('click',()=>{goLive(true);wake();});
 $('swap').addEventListener('click',()=>{swapped=!swapped;document.getElementById('cities').classList.toggle('swapped',swapped);savePair();ui();wake();});
 $('about-button').addEventListener('click',()=>setAbout($('about').hidden));$('close-about').addEventListener('click',()=>setAbout(false));
 $('fullscreen').addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else text('mode','目前已使用頁面滿版');}catch{text('mode','目前已使用頁面滿版');}wake();});
 document.addEventListener('fullscreenchange',()=>{text('fullscreen',document.fullscreenElement?'退出全螢幕':'全螢幕');});
 document.addEventListener('keydown',event=>{wake();if(event.key!=='Escape')return;if(cards?.isOpen())cards.close();else if(!$('about').hidden)setAbout(false);});document.addEventListener('pointermove',wake,{passive:true});document.addEventListener('pointerdown',wake,{passive:true});document.addEventListener('focusin',wake);document.addEventListener('visibilitychange',()=>{previous=0;awake.update();if(document.hidden)cards.flush();});
 // Visitors from before the daily window keep their pair and are asked, never switched.
 let offerTimer;function closeOffer(){clearTimeout(offerTimer);$('daily-offer').hidden=true;}
 function offerDaily(){if(saved||!oldPair)return;const shown=(read('quiet-hours.daily-offer')||0)+1;write('quiet-hours.daily-offer',shown);if(shown>3)return;$('daily-offer').hidden=false;offerTimer=setTimeout(closeOffer,30000);}
 $('offer-daily').addEventListener('click',()=>{const pair={...slots},home=DayPlan.home(),keep=slots.left===home?'left':'right';bookmark=pair;startDaily(other(keep),slots[keep]);closeOffer();music.follow();sync();ui();wake();});
 $('offer-keep').addEventListener('click',()=>{kind='pinned';savePair();closeOffer();wake();});
 const music=(()=>{let player=null;const choice=()=>Ambience.pick([slots.left,slots.right],today);
  function show({playing,name,error}){attr('music','aria-pressed',playing);attr('music','aria-label',playing?'暫停音樂':'播放音樂');attr('music','title',playing?'播放中 · '+name:'播放音樂');text('music-name',error?'音樂未能播放，請再試一次':playing?'播放中 · '+name:'未播放');}
  const open=()=>player??=Ambience.create({base,onState:show});
  $('music').addEventListener('click',()=>{const p=open();if(p.isPlaying())p.pause();else{text('music-name','準備音樂…');p.setVolume($('music-volume').value/100);p.play(choice());}wake();});
  $('music-volume').addEventListener('input',()=>{player?.setVolume($('music-volume').value/100);wake();});
  return {follow(){if(player?.isPlaying())player.play(choice());}};})();
 // The browser drops a wake lock whenever the page is hidden, so ask again on return.
 const awake=(()=>{const box=$('keep-awake'),supported='wakeLock' in navigator;let lock=null;box.disabled=!supported;if(!supported)text('awake-note','這個瀏覽器不支援，請調整系統的螢幕關閉時間。');box.checked=supported&&read('quiet-hours.keep-awake')===true;
  async function update(){if(!supported||document.hidden)return;if(!box.checked){await lock?.release();lock=null;return;}if(lock&&!lock.released)return;try{lock=await navigator.wakeLock.request('screen');text('awake-note','');if(!box.checked)update();}catch{text('awake-note','系統目前不允許，可能是省電模式。');}}
  box.addEventListener('change',()=>{write('quiet-hours.keep-awake',box.checked);update();wake();});return {update};})();
 function frame(stamp){requestAnimationFrame(frame);if(document.hidden){previous=0;return;}if(!previous)previous=stamp;const dt=Math.min((stamp-previous)/1000,.15);previous=stamp;instant=M.advance(instant,dt,mode,Date.now());budget+=dt;if(budget<.2)return;const passed=budget;budget=0;if(mode==='live'){newDay();cards.tick(passed,keys.filter(slot=>info[slot]&&!info[slot].held).map(shownScene));}sync();ui();}
 if(globalThis.ScreenCare)care=ScreenCare.attach(()=>sendCare());
 cards=Postcard.attach({base,today:()=>DayPlan.calendarDay(),snapshot,isLive:()=>mode==='live',wake,onOpen(){if(!$('about').hidden){$('about').hidden=true;attr('about-button','aria-expanded',false);}closeOffer();}});
 for(const slot of keys)loadSlot(slot);showPair();offerDaily();awake.update();Visit.send(Visit.record(today,{existing:Boolean(saved||oldPair)}));ui();wake();requestAnimationFrame(frame);
})();
