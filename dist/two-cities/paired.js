(()=>{
  const $=id=>document.getElementById(id),M=PairedDay,cities=['paris','taipei'];
  let instant=Date.now(),mode='live',previous=0,budget=0,idleTimer,uiIdle=false;
  const frames=Object.fromEntries(cities.map(city=>[city,$(city)]));
  const dateFormatters=Object.fromEntries(cities.map(city=>[city,new Intl.DateTimeFormat('zh-TW',{timeZone:M.zones[city],month:'long',day:'numeric',weekday:'short'})]));
  const text=(id,value)=>{if($(id).textContent!==value)$(id).textContent=value;};
  const attr=(id,key,value)=>{value=String(value);if($(id).getAttribute(key)!==value)$(id).setAttribute(key,value);};
  function sendUI(idle){for(const frame of Object.values(frames))frame.contentWindow?.postMessage({type:'quiet-hours:ui',idle},'*');}
  function wake(){
    document.body.classList.remove('quiet-idle');
    if(uiIdle){uiIdle=false;sendUI(false);}
    clearTimeout(idleTimer);
    idleTimer=setTimeout(()=>{if(!$('about').hidden||document.querySelector(':focus-visible'))return;uiIdle=true;document.body.classList.add('quiet-idle');sendUI(true);},4500);
  }
  function sync(selectedCity=null,selectIndex=null,resetHold=false){for(const city of cities)frames[city].contentWindow?.postMessage({type:'quiet-hours:sync',instant,mode,resetHold,...(selectedCity===city?{selectIndex}:{})},'*');}
  function ui(){
    text('difference','臺北快 '+Math.round(M.difference(instant))+' 小時');
    for(const city of cities)text(city+'-date',dateFormatters[city].format(new Date(instant)));
    text('mode',mode==='live'?'同一時刻 · 跟隨當下':mode==='tour'?'同一時刻 · 兩分鐘漫遊':'同一時刻 · 場景預覽');
    text('tour',mode==='tour'?'Ⅱ':'▷');attr('tour','aria-pressed',mode==='tour');attr('tour','aria-label',mode==='tour'?'停止漫遊':'兩地一起漫遊');
  }
  function setAbout(open){$('about').hidden=!open;attr('about-button','aria-expanded',open);wake();if(open)$('close-about').focus();else $('about-button').focus();}
  window.addEventListener('message',event=>{
    const city=cities.find(name=>event.source===frames[name].contentWindow);if(!city)return;const message=event.data;
    if(message?.type==='quiet-hours:ready'){sync();sendUI(uiIdle);return;}
    if(message?.type==='quiet-hours:activity'){wake();return;}
    if(message?.type==='quiet-hours:request'&&message.command==='next'&&Number.isInteger(message.index)&&message.index>=0&&message.index<8){instant=M.nextInstant(city,instant,message.index);mode='preview';sync(city,message.index);ui();wake();}
  });
  for(const frame of Object.values(frames))frame.addEventListener('load',()=>{sync();sendUI(uiIdle);});
  $('tour').addEventListener('click',()=>{mode=mode==='tour'?'preview':'tour';sync();ui();wake();});
  $('live').addEventListener('click',()=>{instant=Date.now();mode='live';sync(null,null,true);ui();wake();});
  $('swap').addEventListener('click',()=>{
    const swapped=$('cities').classList.toggle('swapped');
    try{const url=new URL(location.href);url.searchParams.set('left',swapped?'taipei':'paris');url.searchParams.set('right',swapped?'paris':'taipei');history.replaceState(null,'',url);}catch{}
    wake();
  });
  try{const left=new URLSearchParams(location.search).get('left')||'';if(left.toLowerCase().includes('taipei'))$('cities').classList.add('swapped');}catch{}
  $('about-button').addEventListener('click',()=>setAbout($('about').hidden));$('close-about').addEventListener('click',()=>setAbout(false));
  $('fullscreen').addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else text('mode','目前已使用頁面滿版');}catch{text('mode','目前已使用頁面滿版');}wake();});
  document.addEventListener('fullscreenchange',()=>{text('fullscreen',document.fullscreenElement?'↙':'⛶');attr('fullscreen','aria-label',document.fullscreenElement?'退出全螢幕':'進入全螢幕');});
  document.addEventListener('keydown',event=>{wake();if(event.key==='Escape'&&!$('about').hidden)setAbout(false);});
  document.addEventListener('pointermove',wake,{passive:true});document.addEventListener('pointerdown',wake,{passive:true});document.addEventListener('focusin',wake);
  document.addEventListener('visibilitychange',()=>{previous=0;});
  function frame(stamp){requestAnimationFrame(frame);if(document.hidden){previous=0;return;}if(!previous)previous=stamp;const dt=Math.min((stamp-previous)/1000,.15);previous=stamp;instant=M.advance(instant,dt,mode,Date.now());budget+=dt;if(budget<.2)return;budget=0;sync();ui();}
  ui();wake();requestAnimationFrame(frame);
})();
