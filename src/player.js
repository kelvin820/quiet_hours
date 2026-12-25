/* The page: one clock and one animation loop for both windows. */
(()=>{
 const $=id=>document.getElementById(id),M=PairedDay,C=CityCatalog,cityOf=M.cityOf,{base=''}=$('cities').dataset;
 const params=new URLSearchParams(location.search),only=cityOf(params.get('city')),keys=only?['left']:['left','right'],other=slot=>slot==='left'?'right':'left';
 const read=key=>{try{return JSON.parse(localStorage.getItem(key));}catch{return null;}},write=(key,value)=>{try{localStorage.setItem(key,JSON.stringify(value));}catch{}};
 const text=(id,value)=>{if($(id).textContent!==value)$(id).textContent=value;},attr=(id,key,value)=>{value=String(value);if($(id).getAttribute(key)!==value)$(id).setAttribute(key,value);};
 document.body.classList.toggle('single',Boolean(only));if(only){$('right').remove();$('together').remove();}

 // Which two cities. daily: one window shows a random city, another one on every visit and every midnight. pinned: the visitor chose both.
 // link: the address names a pair, shown for this visit without changing a choice.
 const PREF='quiet-hours.pair.v3',saved=read(PREF),pairOf=value=>{const left=cityOf(value?.left),right=cityOf(value?.right);return left&&right&&left!==right?{left,right}:null;};
 const samePair=(a,b)=>Boolean(a&&b&&a.left===b.left&&a.right===b.right),oldPair=pairOf(read('quiet-hours.pair.v2')),asked={left:cityOf(params.get('left')),right:cityOf(params.get('right'))};
 // Names given to cities, and a window someone sent with this link (see names.js).
 const names=WindowNames.load(),from=only?'':WindowNames.sender(location.hash);let gift=null;
 let following=false,parked=null,kind='daily',host=DayPlan.home(),dailySlot='left',today=DayPlan.calendarDay(),bookmark=null,slots,swapped=false;
 if(saved?.mode==='daily'){host=cityOf(saved.host)||host;dailySlot=saved.side==='right'?'right':'left';bookmark=pairOf(saved.bookmark);}
 const savedPair=saved?.mode==='pinned'?pairOf(saved):saved?null:oldPair,dailyPair=()=>({[dailySlot]:DayPlan.guest(host),[other(dailySlot)]:host});
 if(only){kind='single';slots={left:only};}
 // Earlier versions wrote the pair into every address, so an old bookmark of a
 // visitor who has since chosen the daily window must not freeze it again.
 else if((asked.left||asked.right)&&!samePair(asked,bookmark)){
  const start=savedPair||(asked.left&&asked.right?asked:dailyPair());slots={left:asked.left||start.left,right:asked.right||start.right};
  if(slots.left===slots.right){const free=asked.right?'left':'right';slots[free]=DayPlan.guest(slots[other(free)]);}
  kind=samePair(slots,savedPair)?'pinned':'link';
 }else if(savedPair){kind='pinned';slots=savedPair;}else slots=dailyPair();
 if(from&&asked.left&&Object.values(slots).includes(asked.left)&&!(kind==='pinned'&&names[asked.left]===from))gift={city:asked.left,name:from,meet:WindowNames.meeting(location.hash)};
 let meeting=only?null:Meeting.load();const meet=()=>gift?.meet||meeting;
 const nameOf=city=>WindowNames.title(gift?.city===city?gift.name:names[city]);
 const shown=()=>swapped?['right','left']:keys,sideOf=slot=>keys[shown().indexOf(slot)],shownPair=()=>({left:slots[shown()[0]],right:slots[shown()[1]]});
 function showPair(){if(only)return;const pair=shownPair(),side=sideOf(dailySlot);
  try{const url=new URL(location.href);for(const key of keys)if(kind==='daily')url.searchParams.delete(key);else url.searchParams.set(key,pair[key]);if(parked){for(const key of keys)url.searchParams.delete(key);url.searchParams.set('relay','1');}else url.searchParams.delete('relay');if(!gift)url.hash='';history.replaceState(null,'',url);}catch{}
  for(const key of keys)$(key+'-city').value=kind==='daily'&&key===side?'daily':pair[key];}
 function savePair(){dropGift();if(kind==='daily')write(PREF,{mode:'daily',host,side:sideOf(dailySlot),...(bookmark?{bookmark}:{})});else if(kind==='pinned')write(PREF,{mode:'pinned',...shownPair()});showPair();}

 // Time: live follows the clock, tour passes a day in two minutes, preview is a glance.
 let rehearsalEnd=0,instant=Date.now(),mode='live',previous=0,uiBudget=0,drawBudget=0,idleTimer,aboutTimer,returnTimer,scrubTimer,care=null,cards=null,active='left';
 const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)'),windows={};
 for(const slot of keys)windows[slot]=SceneWindow.create($(slot),{base,whole:Boolean(only),reduced:()=>reducedMotion.matches,onChange:()=>{if(windows[slot])ui();},onPick:index=>jump(slot,index),nameOf,lineOf:(city,short)=>farLine(slot,city,short)});
 // The person on the other side: a named window first, else the other half of a chosen pair. A random city has nobody to call.
 let farKept='',farText='';
 function farLine(slot,city,short){
  if(only||mode!=='live'||following)return '';const home=DayPlan.home(),known=c=>gift?.city===c?gift.name:names[c],away=keys.map(k=>slots[k]).filter(c=>c!==home&&(known(c)||kind!=='daily')),far=away.find(known)||away[0];
  if(city!==far)return '';const now=new Date(instant),weather=windows[slot]?.status()?.weather||null,key=[city,known(city),short,Math.floor(instant/60000),JSON.stringify(weather)].join();if(key===farKept)return farText;
  const day=DayPlan.dayIn(city,instant),sun=DayPlan.sun(day,C[city].point),at=v=>v===undefined?null:M.minute(city,v);farKept=key;
  return farText=FarLine.say({name:known(city)||C[city].name,here:now.getHours()*60+now.getMinutes(),there:Math.floor(M.minute(city,instant)),rise:at(sun?.rise),set:at(sun?.set),weather,short});
 }
 // The day two people meet: a third window fades in over both, and the line between them is gone.
 let joined=null,apart=false,peekUntil=0;
 const phase=()=>{const m=only?null:meet();return m?Meeting.state(m,Date.now()).phase:'';};
 const placeToMeet=()=>cityOf($('meet-city').value)||meet()?.city||mine();
 function joinWindows(){
  if(only)return;const peek=Date.now()<peekUntil,want=peek||(phase()==='now'&&!apart),city=peek?placeToMeet():meet()?.city;if(!want&&!joined)return;
  if(want&&!joined){joined=SceneWindow.create($('together'),{base,together:true,reduced:()=>reducedMotion.matches});joined.setMotion($('motion').checked);}
  if(want){if($('together').hidden){$('together').hidden=false;joined.resize();}if(joined.city!==city)joined.load(city,{});joined.update(instant,{painting:Meeting.painting({city,peek,day:peek?1:Meeting.state(meet(),Date.now()).day,minute:M.minute(city,instant),open:joinedAt?Date.now()-joinedAt:0})});}
  if(document.body.classList.contains('together')!==want){$('together').getBoundingClientRect?.();document.body.classList.toggle('together',want);joinedAt=want?Date.now():0;if(!want)setTimeout(()=>{if(!document.body.classList.contains('together'))$('together').hidden=true;},reducedMotion.matches?0:2600);}
 }
 // Once the third window has fully covered the others there is no need to paint them.
 let joinedAt=0;const settled=()=>{if(!joinedAt)joinedAt=Date.now();return Date.now()-joinedAt>4000;};
 const isJoined=()=>document.body.classList.contains('together');
 function separate(){peekUntil=0;if(phase()==='now')apart=true;joinWindows();}
 function meetUi(){
  if(only)return;const m=meet(),said=m?Meeting.words(m,Date.now()):'',now=phase()==='now';$('meet-chip').hidden=$('meet-line').hidden=!said;text('meet-chip',now&&apart?said+' · 合成一扇窗':now?said+' · 看兩扇窗':said);text('meet-line',said);
  if($('about').hidden)return;const old=m&&!said;$('meet-clear').hidden=!m||Boolean(old);$('meet-share').hidden=!said;
  text('meet-text',!m?'填一個日期，兩扇窗會陪你們數日子。到了那天，中間的線會消失，變成同一扇窗。':old?'上次在'+C[m.city].name+'見面，是 '+Meeting.dateText(m)+'。下次是什麼時候？':Meeting.dateText(m)+'，在'+C[m.city].name+'。'+said+'。');
 }
 function fillMeet(){if(only)return;const m=meet(),live=m&&Meeting.words(m,Date.now()),city=live?m.city:mine();$('meet-from').value=live?m.from:'';$('meet-to').value=live&&m.to!==m.from?m.to:'';$('meet-city').value=city;$('meet-from').min=$('meet-to').min=Meeting.today(city,Date.now());}
 const each=fn=>{for(const slot of keys)fn(windows[slot],slot);};
 function sync(selected=null,select=null,release=false){each((w,slot)=>w.update(instant,{select:slot===selected?select:null,release}));joinWindows();}
 function loadSlot(slot){windows[slot].load(slots[slot],{daily:kind==='daily'&&slot===dailySlot});}
 function setSlot(slot,city){if(slots[slot]===city)return;slots[slot]=city;loadSlot(slot);}
 function startDaily(slot,nextHost){const stay=kind==='daily'&&slots[slot]!==nextHost;kind='daily';dailySlot=slot;host=nextHost;today=DayPlan.calendarDay();setSlot(other(slot),host);
  // Choosing a new city for the other window leaves the random one as it is.
  if(!stay){slots[slot]=DayPlan.guest(host);loadSlot(slot);}savePair();}
 // New Year's Eve: the far window travels with the new year, stop by stop. The random window does so by
 // itself; a chosen pair only when asked, and it comes back afterwards.
 function relayMove(){
  if(!following)return;const now=NewYear.relay(Date.now());if(!now){relayFollow(false);return;}
  const slot=parked?parked.slot:dailySlot,own=slots[other(slot)],cities=now.show.cities.filter(c=>c!==own);
  if(cities.length&&!cities.includes(slots[slot])){setSlot(slot,cities[Math.floor(Math.random()*cities.length)]);if(windows[slot].city)showPair();}
 }
 function relayFollow(on){
  if(on===following)return;
  if(on){if(kind!=='daily'){const own=mine();parked={kind,slots:{...slots},slot:keys.find(k=>slots[k]!==own)};kind='link';dropGift();}following=true;relayMove();}
  else{following=false;if(parked){const back=parked;parked=null;kind=back.kind;for(const key of keys)setSlot(key,back.slots[key]);}}
  showPair();
 }
 function newDay(){const day=DayPlan.calendarDay();if(day===today)return;today=day;if(kind==='daily'&&!following)setSlot(dailySlot,DayPlan.guest(host));}
 function jump(slot,index){instant=M.nextInstant(slots[slot],instant,index);mode='preview';sync(slot,index);ui();wake();}
 const next=slot=>jump(slot,windows[slot].nextIndex());
 function goLive(release){instant=Date.now();mode='live';sync(null,null,release);ui();}
 // A quiet minute after a preview, both windows return to now.
 function armReturn(){clearTimeout(returnTimer);if(mode==='preview')returnTimer=setTimeout(()=>{if(mode==='preview')goLive(false);},60000);}

 function closePanels(){each(w=>{if(w.isPanelOpen())w.openPanel(false);});}
 const panelOpen=()=>!$('about').hidden||keys.some(slot=>windows[slot].isPanelOpen());
 function wake(){care?.activity();armReturn();clearTimeout(aboutTimer);if(panelOpen())aboutTimer=setTimeout(()=>{closePanels();setAbout(false);},20000);
  document.body.classList.remove('quiet-idle');clearTimeout(idleTimer);idleTimer=setTimeout(()=>{if(panelOpen()||cards?.isOpen()||document.querySelector(':focus-visible'))return;document.body.classList.add('quiet-idle');},4500);}
 function setAbout(open){if(open){fillNames();fillMeet();}if(open===!$('about').hidden)return;if(open){cards?.close();closePanels();}$('about').hidden=!open;attr('about-button','aria-expanded',open);if(open){ui();$('close-about').focus();}else $('about-button').focus();wake();}
 function ui(){
  if(!only){const [a,b]=Object.values(shownPair()),gap=M.differenceBetween(a,b,instant);text('difference',(mode==='preview'?'預覽中 · ':mode==='rehearse'?'彩排中 · ':'')+(isJoined()&&mode==='live'?'今天不用算時差':gap===0?'兩地同時區':C[gap>0?b:a].name+'快 '+Math.abs(gap)+' 小時'));}
  text('mode',mode==='live'?'同一時刻 · 跟隨當下':mode==='tour'?'同一時刻 · 兩分鐘漫遊':mode==='rehearse'?'跨年倒數彩排':'同一時刻 · 場景預覽，一分鐘後回到此刻');text('tour',mode==='tour'?'停止':'兩分鐘看完一天');attr('tour','aria-pressed',mode==='tour');$('live').hidden=mode==='live';document.body.classList.toggle('previewing',mode!=='live'&&mode!=='rehearse');relayUi();meetUi();
  each((w,slot)=>{const side=sideOf(slot);if(!only)text(side+'-name-city',C[slots[slot]].name);text(side+'-hold',w.held?'恢復換景':'固定此景');attr(side+'-hold','aria-pressed',w.held);});
  const local=new Date(instant),minutes=local.getHours()*60+local.getMinutes();if(!scrubTimer&&!$('about').hidden)$('scrub').value=minutes;text('scrub-time',mode==='live'?'此刻':SceneWindow.clock(minutes));
 }
 const near=!only&&NewYear.near(Date.now());let stopsShown='';
 function relayUi(){
  const now=only?null:NewYear.relay(Date.now()),chip=now&&(now.here||now.next);$('relay-chip').hidden=!chip;
  if(chip){const seen=Object.values(slots).find(c=>chip.cities.includes(c))||chip.cities[0];text('relay-chip',now.here?C[seen].name+' · '+now.year+' 到了':'下一站 '+C[seen].name+' · '+NewYear.left(chip.at-Date.now()));}
  if(!near||$('about').hidden)return;const year=NewYear.yearAt(Date.now()),stops=NewYear.route(year),place=s=>s.cities.map(c=>C[c].name).join('、'),clock=at=>new Intl.DateTimeFormat('zh-TW',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(at);
  $('relay').hidden=false;text('relay-text',!now?'新年會從'+place(stops[0])+'開始，一站一站走過 '+stops.length+' 個時區，最後才到'+place(stops.at(-1))+'。第一站是你這裡的 '+clock(stops[0].at)+'。':now.next?(now.passed?'新年已經走過 '+now.passed+' 站。':'新年還沒出發。')+'下一站 '+place(now.next)+'，還有 '+NewYear.left(now.next.at-Date.now())+'。':'新年走完了一圈，'+stops.length+' 站都是 '+year+' 了。');
  $('relay-follow').hidden=!now?.next;attr('relay-follow','aria-pressed',following);text('relay-summary',stops.length+' 站的時間（你這裡的時間）');
  const state=year+':'+(now?.passed??0);if(state===stopsShown)return;stopsShown=state;$('relay-stops').innerHTML=stops.map((s,i)=>'<li'+(now&&i<now.passed?' class="passed"':'')+'><time>'+clock(s.at)+'</time> '+place(s)+'</li>').join('');
 }
 // What each window shows right now, for cards and for cats met in real time.
 const scene=slot=>{const v=windows[slot].status();return v?{city:slots[slot],scene:C[slots[slot]].scenes[v.index].id,...(v.weather?{weather:v.weather}:{})}:null;};
 function snapshot(){if(only)return null;const [left,right]=shown().map(scene);return left&&right?{at:Date.now(),left,right}:null;}

 for(const side of keys){const slot=()=>shown()[keys.indexOf(side)];
  $(side+'-city').addEventListener('change',()=>{const physical=slot(),value=$(side+'-city').value,picked=cityOf(value);
   // Choosing a city for the travelling window ends the journey there.
   if(isJoined())separate();if(following&&(parked||physical===dailySlot))relayFollow(false);
   if(value==='daily')startDaily(physical,slots[other(physical)]);
   else if(!picked)return;
   else if(kind==='daily'&&physical!==dailySlot)startDaily(dailySlot,picked);
   else{const before=slots[physical],changed=kind==='daily';kind='pinned';slots[physical]=picked;if(slots[other(physical)]===picked)setSlot(other(physical),before);if(changed||before!==picked)loadSlot(physical);savePair();}
   closeOffer();sync();ui();wake();});
  $(side+'-next').addEventListener('click',()=>{if(isJoined())separate();next(slot());});
  $(side+'-hold').addEventListener('click',()=>{windows[slot()].hold();ui();wake();});
  $(side+'-scenes').addEventListener('click',()=>{if(isJoined())separate();setAbout(false);closePanels();windows[slot()].openPanel(true);wake();});
  for(const type of ['pointerover','focusin'])$(side).addEventListener(type,()=>{active=side;});}
 $('scrub').addEventListener('input',()=>{const date=new Date(),value=Number($('scrub').value);date.setHours(Math.floor(value/60),value%60,0,0);instant=date.getTime();mode='preview';$('about').classList.add('scrubbing');clearTimeout(scrubTimer);scrubTimer=setTimeout(()=>{scrubTimer=null;$('about').classList.remove('scrubbing');},1200);sync();ui();wake();});
 $('tour').addEventListener('click',()=>{mode=mode==='tour'?'preview':'tour';sync();ui();wake();});
 $('relay-chip').addEventListener('click',()=>{setAbout($('about').hidden);$('about').scrollTop=0;});
 $('relay-follow').addEventListener('click',()=>{relayFollow(!following);closeOffer();sync();ui();wake();});
 // Fifteen seconds before midnight in your own city, then a minute of fireworks, then back to now.
 $('relay-try').addEventListener('click',()=>{const city=mine();instant=NewYear.midnight(city,NewYear.yearAt(Date.now()))-15000;rehearsalEnd=instant+80000;mode='rehearse';setAbout(false);closePanels();sync();ui();wake();});
 $('relay-share').addEventListener('click',async()=>{
  const url=new URL(base||'./',location.href);url.search='?relay=1';url.hash='';const words='新年從皇后鎮出發，一站一站走過全世界的窗。';wake();
  if(navigator.share&&matchMedia('(pointer: coarse)').matches){try{await navigator.share({title:'跨年接力 · 兩地之間',text:words,url:String(url)});return;}catch(error){if(error?.name==='AbortError')return;}}
  try{await navigator.clipboard.writeText(words+' '+url);text('relay-note','連結已複製，貼給朋友就可以。');}catch{text('relay-note','請複製這個連結：'+url);}
 });
 $('live').addEventListener('click',()=>{goLive(true);wake();});
 $('swap').addEventListener('click',()=>{swapped=!swapped;$('cities').classList.toggle('swapped',swapped);savePair();ui();wake();});
 $('about-button').addEventListener('click',()=>setAbout($('about').hidden));$('close-about').addEventListener('click',()=>setAbout(false));
 $('motion').checked=!reducedMotion.matches;const setMotion=()=>{each(w=>w.setMotion($('motion').checked));joined?.setMotion($('motion').checked);};$('motion').addEventListener('change',()=>{setMotion();wake();});reducedMotion.addEventListener('change',event=>{$('motion').checked=!event.matches;setMotion();});
 // iPhone has no full screen for pages, so there the button explains the home-screen way; opened from there, it is already full.
 const installed=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches,canFill=Boolean(document.documentElement.requestFullscreen);
 $('fullscreen').hidden=installed&&!canFill;if(!canFill)attr('fullscreen','aria-expanded',false);
 function explainFullscreen(){if(installed)return;const open=$('fullscreen-help').hidden;$('fullscreen-help').hidden=!open;attr('fullscreen','aria-expanded',open);if(open)$('fullscreen-help').scrollIntoView?.({block:'nearest'});}
 async function fullscreen(){if(!canFill){explainFullscreen();wake();return;}try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{text('mode','目前已使用頁面滿版');}wake();}
 $('fullscreen').addEventListener('click',fullscreen);document.addEventListener('fullscreenchange',()=>{text('fullscreen',document.fullscreenElement?'退出全螢幕':'全螢幕');});
 document.addEventListener('input',wake);
 document.addEventListener('keydown',event=>{if(timer.rise()){event.preventDefault();return;}wake();
  if(event.key==='Escape'){if(cards?.isOpen())cards.close();else if(keys.some(slot=>windows[slot].isPanelOpen()))closePanels();else setAbout(false);return;}
  if(event.ctrlKey||event.metaKey||event.altKey||event.target?.closest?.('button,a,input,select,summary'))return;const key=event.key.toLowerCase();
  if(key==='arrowright'){event.preventDefault();next(active);}else if(key==='h'){windows[active].hold();ui();}else if(key==='f')fullscreen();});
 document.addEventListener('pointermove',wake,{passive:true});document.addEventListener('pointerdown',wake,{passive:true});document.addEventListener('focusin',wake);
 document.addEventListener('visibilitychange',()=>{previous=0;awake.update();if(document.hidden)cards.flush();else each(w=>w.refreshWeather());});
 window.addEventListener('online',()=>each(w=>w.retry()));const measure=()=>{each(w=>w.resize());if(isJoined())joined.resize();};window.addEventListener('resize',measure);if(globalThis.ResizeObserver)new ResizeObserver(measure).observe($('cities'));

 // Visitors from before the daily window keep their pair and are asked, never switched.
 let offerTimer;function closeOffer(){clearTimeout(offerTimer);$('daily-offer').hidden=true;}
 function offerDaily(){if(only||gift||saved||!oldPair)return;const times=(read('quiet-hours.daily-offer')||0)+1;write('quiet-hours.daily-offer',times);if(times>3)return;$('daily-offer').hidden=false;offerTimer=setTimeout(closeOffer,30000);}
 $('offer-daily').addEventListener('click',()=>{const pair={...slots},home=DayPlan.home(),keep=slots.left===home?'left':'right';bookmark=pair;startDaily(other(keep),slots[keep]);closeOffer();sync();ui();wake();});
 $('offer-keep').addEventListener('click',()=>{kind='pinned';savePair();closeOffer();wake();});
 // Names: written by the visitor, or brought by a link and kept only if they say so.
 function fillNames(){if(only)return;for(const side of keys)$(side+'-name').value=names[slots[shown()[keys.indexOf(side)]]]||'';}
 if(!only)for(const side of keys)$(side+'-name').addEventListener('change',()=>{const city=slots[shown()[keys.indexOf(side)]],name=WindowNames.clean($(side+'-name').value);if(name)names[city]=name;else delete names[city];WindowNames.save(names);fillNames();each(w=>w.relabel());wake();});
 const mine=()=>{const home=DayPlan.home();return kind==='daily'?host:Object.values(slots).includes(home)?home:shownPair().right;};
 // The day itself: written here, or brought by a link and kept together with the window.
 function keepMeeting(){const m=Meeting.clean({from:$('meet-from').value,to:$('meet-to').value,city:$('meet-city').value});if(!m)return;meeting=m;if(gift)gift.meet=null;apart=false;peekUntil=0;Meeting.save(m);$('meet-to').min=m.from;text('meet-note',Meeting.state(m,Date.now()).phase==='after'?'這一天已經過了，換一個日期看看。':'');sync();ui();wake();}
 if(!only){for(const id of ['meet-from','meet-to','meet-city'])$(id).addEventListener('change',keepMeeting);
  $('meet-clear').addEventListener('click',()=>{meeting=null;if(gift)gift.meet=null;Meeting.save(null);apart=false;text('meet-note','');sync();fillMeet();ui();wake();});
  $('meet-try').addEventListener('click',()=>{peekUntil=Date.now()+20000;if(mode!=='live')goLive(false);setAbout(false);closePanels();sync();ui();wake();});
  $('meet-share').addEventListener('click',()=>shareWindow('meet-note'));
  $('meet-chip').addEventListener('click',()=>{if(phase()==='now'){apart=!apart;peekUntil=0;sync();ui();wake();return;}setAbout($('about').hidden);if(!$('about').hidden)$('meet').scrollIntoView?.({block:'start'});});}
 const SIGN='quiet-hours.signature.v1';$('share-name').value=WindowNames.clean(read(SIGN));
 function prepareShare(){$('share-city').value=mine();}prepareShare();
 async function shareWindow(note='share-note'){
  const name=WindowNames.clean($('share-name').value),city=cityOf($('share-city').value);wake();
  if(!name){$('names').open=true;text('share-note','先寫下你的名字，對方才知道是誰的窗。');$('share-name').focus();return;}
  write(SIGN,name);const pair=Object.values(slots),theirs=kind!=='daily'&&pair.includes(city)?pair.find(c=>c!==city):null;
  const url=WindowNames.link(new URL(base||'./',location.href),{mine:city,theirs,from:name,meet:phase()&&phase()!=='after'?meet():null});
  if(navigator.share&&matchMedia('(pointer: coarse)').matches){try{await navigator.share({title:'兩地之間',text:WindowNames.title(name)+'，看得見'+C[city].name+'此刻的天色。',url});text(note,'');return;}catch(error){if(error?.name==='AbortError')return;}}
  try{await navigator.clipboard.writeText(url);text(note,'連結已複製，貼給對方就可以。');}catch{text(note,'請複製這個連結：'+url);}
 }
 $('share-window').addEventListener('click',()=>shareWindow());
 function dropGift(){if(!gift)return;gift=null;$('gift').hidden=true;each(w=>w.relabel());}
 let giftKept=false;
 function showGift(){if(!gift)return;text('gift-text',gift.name+'把'+C[gift.city].name+'的窗傳給你。那裡現在是 '+SceneWindow.clock(M.minute(gift.city,Date.now()))+'。'+(gift.meet&&phase()!=='after'?Meeting.words(gift.meet,Date.now())+'，在'+C[gift.meet.city].name+'。':''));$('gift').hidden=false;}
 $('gift-keep').addEventListener('click',()=>{
  if(giftKept){$('gift').hidden=true;setAbout(true);$('names').open=true;prepareShare();$('share-name').focus();return;}
  giftKept=true;if(gift.meet){meeting=gift.meet;Meeting.save(meeting);}names[gift.city]=gift.name;WindowNames.save(names);kind='pinned';savePair();$('gift').hidden=false;text('gift-text','留下了，以後打開都看得見。也把你的窗傳回去嗎？');text('gift-keep','傳回去');text('gift-later','先不用');sync();ui();wake();});
 $('gift-later').addEventListener('click',()=>{$('gift').hidden=true;if(!giftKept){gift=null;giftSeen();}wake();});
 function giftSeen(){showPair();each(w=>w.relabel());}

 // Music, the sound outside the windows, and one timer that may lower both.
 const sound=(()=>{let player=null,share=1;const outside=Surround.create(),OUT='quiet-hours.outside.v1',kept=read(OUT);
  const musicLevel=()=>$('music-volume').value/100*share,outsideLevel=()=>$('outside-volume').value/100*share;
  function show({playing,name,error}){attr('music','aria-pressed',playing);attr('music','aria-label',playing?'暫停音樂':'播放音樂');attr('music','title',playing?'播放中 · '+name:'播放音樂');text('music-name',error?'音樂未能播放，請再試一次':playing?'播放中 · '+name:'未播放');}
  $('music').addEventListener('click',()=>{player??=Ambience.create({base,onState:show});if(player.isPlaying())player.pause();else{text('music-name','準備音樂…');player.setVolume(musicLevel());player.play();}wake();});
  $('music-suite').value=Ambience.saved();$('music-suite').addEventListener('change',()=>{const set=$('music-suite').value;Ambience.save(set);player?.choose(set);wake();});
  $('music-volume').addEventListener('input',()=>{player?.setVolume(musicLevel());wake();});
  $('outside').checked=kept?.on===true;if(Number.isFinite(kept?.volume))$('outside-volume').value=Math.max(0,Math.min(100,kept.volume));
  const keep=()=>write(OUT,{on:$('outside').checked,volume:Number($('outside-volume').value)});
  function begin(){if(!$('outside').checked||outside.isPlaying())return;listen();outside.setVolume(outsideLevel());text('outside-note',outside.play()?'':'這個瀏覽器無法播放');}
  const bursts={};
  function listen(){if(!$('outside').checked)return;
   for(const slot of keys){const s=(NewYear.since(slots[slot],instant)??-1)-.55;if(s<0||s>=NewYear.SHOW||NewYear.QUIET[slots[slot]]){delete bursts[slot];continue;}const n=Math.floor(s/NewYear.every(s));if(bursts[slot]!==undefined&&bursts[slot]!==n)outside.thud(only?0:sideOf(slot)==='left'?-1:1,.5+n*7%5/10);bursts[slot]=n;}
   for(const slot of keys){const v=windows[slot].status();if(v)outside.hear(keys.indexOf(slot),Surround.mix(C[slots[slot]].scenes[v.index],v.effect,v.weather?.t??null),only?0:sideOf(slot)==='left'?-1:1);}}
  $('outside').addEventListener('change',()=>{keep();if($('outside').checked)begin();else outside.stop();wake();});
  $('outside-volume').addEventListener('input',()=>{keep();outside.setVolume(outsideLevel());wake();});
  // Browsers allow sound only after a touch or a key, so a remembered choice waits for one.
  if($('outside').checked)for(const type of ['click','keydown'])document.addEventListener(type,begin,{once:true});
  return {listen,hold:outside.hold,chime:outside.chime,
   lower(value){if(value===share)return;share=value;player?.setVolume(musicLevel());outside.setVolume(outsideLevel());},
   stop(){player?.isPlaying()&&player.pause();outside.stop();},resume:begin};})();
 const timer=(()=>{let now=QuietTimer.load(Date.now()),noticeTimer;const title=document.title;let asleep=false;
  const dark=value=>{document.body.style.setProperty('--dark',value.toFixed(3));document.body.classList.toggle('dusky',value>.25);};
  function paint(){const s=now&&QuietTimer.state(now,Date.now());$('timer-chip').hidden=!s;$('timer-stop').hidden=!s;if(s)text('timer-chip',QuietTimer.label(now,s.left));
   for(const k of ['sleep','focus'])attr(k+'-start','aria-pressed',now?.kind===k);dark(s?s.dark:0);sound.lower(s?s.sound:1);return s;}
  function closeNotice(){clearTimeout(noticeTimer);$('timer-notice').hidden=true;document.title=title;}
  function clear(){now=null;QuietTimer.save(null);sound.hold(false);paint();}
  function rest(){sound.stop();clear();asleep=true;document.body.classList.add('asleep');cards.close();setAboutQuietly();closePanels();awake.update();}
  function rise(){if(!asleep)return false;asleep=false;document.body.classList.remove('asleep');awake.update();sound.resume();goLive(false);wake();return true;}
  function ring(){const minutes=Math.round((now.end-now.start)/60000);sound.chime();clear();text('timer-notice',minutes+' 分鐘到了，抬頭看看遠方');$('timer-notice').hidden=false;if(document.hidden)document.title='時間到了 · 兩地之間';noticeTimer=setTimeout(closeNotice,60000);}
  function tick(){if(!now)return;if(paint().done){if(now.kind==='sleep')rest();else ring();}}
  function start(k){closeNotice();const at=Date.now();now={kind:k,start:at,end:at+Number($(k+'-minutes').value)*60000};QuietTimer.save(now);sound.hold(k==='focus');paint();setAbout(false);}
  for(const k of ['sleep','focus'])$(k+'-start').addEventListener('click',()=>start(k));
  $('timer-stop').addEventListener('click',()=>{clear();wake();});$('timer-chip').addEventListener('click',()=>setAbout($('about').hidden));$('timer-notice').addEventListener('click',()=>{closeNotice();wake();});
  $('night').addEventListener('click',rise);setInterval(tick,1000);paint();
  return {rise,isAsleep:()=>asleep};})();
 // The browser drops a wake lock whenever the page is hidden, so ask again on return.
 const awake=(()=>{const box=$('keep-awake'),supported='wakeLock' in navigator;let lock=null;box.disabled=!supported;if(!supported)text('awake-note','這個瀏覽器不支援，請調整系統的螢幕關閉時間。');box.checked=supported&&read('quiet-hours.keep-awake')===true;
  async function update(){if(!supported||document.hidden)return;if(!box.checked||timer.isAsleep()){await lock?.release();lock=null;return;}if(lock&&!lock.released)return;try{lock=await navigator.wakeLock.request('screen');text('awake-note','');if(!box.checked||timer.isAsleep())update();}catch{text('awake-note','系統目前不允許，可能是省電模式。');}}
  box.addEventListener('change',()=>{write('quiet-hours.keep-awake',box.checked);update();wake();});return {update};})();

 function frame(stamp){requestAnimationFrame(frame);if(document.hidden||timer.isAsleep()){previous=0;return;}if(!previous)previous=stamp;const dt=Math.min((stamp-previous)/1000,.15);previous=stamp;
  instant=M.advance(instant,dt,mode,Date.now());if(mode==='rehearse'&&instant>=rehearsalEnd)goLive(false);drawBudget+=dt;uiBudget+=dt;
  if(drawBudget>=1/24){const passed=drawBudget;drawBudget=0;if(isJoined())joined.tick(passed);if(!isJoined()||!settled())each(w=>w.tick(passed));}
  if(uiBudget<.2)return;const passed=uiBudget;uiBudget=0;
  if(mode==='live'){newDay();if(!only)cards.tick(passed,keys.filter(slot=>!windows[slot].held).map(scene).filter(Boolean));}relayMove();sync();sound.listen();ui();}

 care=globalThis.ScreenCare?.attach()||null;
 cards=Postcard.attach({base,today:()=>DayPlan.calendarDay(),snapshot,isLive:()=>mode==='live',wake,onOpen(){setAboutQuietly();closePanels();closeOffer();}});
 function setAboutQuietly(){$('about').hidden=true;attr('about-button','aria-expanded',false);}
 // Before the first paint, so the visit starts at the right stop.
 const invitedAlong=!only&&params.get('relay')==='1'&&near;if(!only&&!gift&&NewYear.relay(Date.now())&&(kind==='daily'||invitedAlong))relayFollow(true);
 $('card-text').placeholder=phase()==='now'?'今天見面了，寫一句話':$('card-text').placeholder;
 setMotion();each((w,slot)=>{w.resize();loadSlot(slot);});sync();showPair();offerDaily();showGift();awake.update();
 Visit.send(Visit.record(today,{existing:Boolean(saved||oldPair)}));
 ui();wake();requestAnimationFrame(frame);
})();
