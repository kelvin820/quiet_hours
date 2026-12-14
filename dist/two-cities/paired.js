(()=>{
 const $=id=>document.getElementById(id),M=PairedDay,C=CityCatalog,keys=['left','right'],frames=Object.fromEntries(keys.map(k=>[k,$(k)]));
 const alias=value=>{value=(value||'').toLowerCase();if(value.includes('taipei')||value==='tpe')return 'taipei';if(value==='sf'||value.includes('san_francisco')||value.includes('los_angeles')||value==='sfo')return 'sf';if(value.includes('london')||value==='lhr'||value==='lgw')return 'london';if(value.includes('paris')||value==='cdg')return 'paris';return null;};
 const params=new URLSearchParams(location.search);let saved={};try{saved=JSON.parse(localStorage.getItem('quiet-hours.pair.v2'))||{};}catch{}
 let slots={left:alias(params.get('left'))||alias(saved.left)||'london',right:alias(params.get('right'))||alias(saved.right)||'taipei'};
 let instant=Date.now(),mode='live',previous=0,budget=0,idleTimer,aboutTimer,care=null,uiIdle=false,swapped=false;
 const base=$('cities').dataset.base||'../';
 const dateFormatters=Object.fromEntries(Object.keys(C).map(city=>[city,new Intl.DateTimeFormat('zh-TW',{timeZone:C[city].zone,month:'long',day:'numeric',weekday:'short'})]));
 const text=(id,value)=>{if($(id).textContent!==value)$(id).textContent=value;};
 const attr=(id,key,value)=>{value=String(value);if($(id).getAttribute(key)!==value)$(id).setAttribute(key,value);};
 const displayKeys=()=>swapped?['right','left']:keys;
 function sendUI(idle){for(const frame of Object.values(frames))frame.contentWindow?.postMessage({type:'quiet-hours:ui',idle},'*');}
 function wake(){care?.activity();clearTimeout(aboutTimer);if(!$('about').hidden)aboutTimer=setTimeout(()=>setAbout(false),8000);document.body.classList.remove('quiet-idle');if(uiIdle){uiIdle=false;sendUI(false);}clearTimeout(idleTimer);idleTimer=setTimeout(()=>{if(!$('about').hidden||document.querySelector(':focus-visible'))return;uiIdle=true;document.body.classList.add('quiet-idle');sendUI(true);},4500);}
 function sendCare(){const value=care?.snapshot();if(value)for(const frame of Object.values(frames))frame.contentWindow?.postMessage({type:'quiet-hours:care',state:{...value,dim:false,rest:false}},'*');}
 function sync(selectedSlot=null,selectIndex=null,resetHold=false){for(const slot of keys)frames[slot].contentWindow?.postMessage({type:'quiet-hours:sync',instant,mode,resetHold,...(selectedSlot===slot?{selectIndex}:{})},'*');}
 function savePair(){const shown=displayKeys(),pair={left:slots[shown[0]],right:slots[shown[1]]};try{localStorage.setItem('quiet-hours.pair.v2',JSON.stringify(pair));const url=new URL(location.href);url.searchParams.set('left',pair.left);url.searchParams.set('right',pair.right);history.replaceState(null,'',url);}catch{}for(let i=0;i<2;i++)$(keys[i]+'-city').value=pair[keys[i]];}
 function loadSlot(slot){const city=slots[slot],config=C[city];text(slot+'-name',config.name);text(slot+'-english',config.english);frames[slot].title=config.name+' · '+config.scenes.length+' 景';frames[slot].src=base+config.path+'/index.html?embed=1';}
 function ui(){const shown=displayKeys(),a=slots[shown[0]],b=slots[shown[1]],diff=M.differenceBetween(a,b,instant);text('difference',diff===0?'兩地同時區':C[diff>0?b:a].name+'快 '+Math.abs(diff)+' 小時');for(const slot of keys)text(slot+'-date',dateFormatters[slots[slot]].format(new Date(instant)));text('mode',mode==='live'?'同一時刻 · 跟隨當下':mode==='tour'?'同一時刻 · 兩分鐘漫遊':'同一時刻 · 場景預覽');text('tour',mode==='tour'?'Ⅱ':'▷');attr('tour','aria-pressed',mode==='tour');attr('tour','aria-label',mode==='tour'?'停止漫遊':'兩地一起漫遊');}
 function setAbout(open){$('about').hidden=!open;attr('about-button','aria-expanded',open);wake();if(open)$('close-about').focus();else $('about-button').focus();}
 window.addEventListener('message',event=>{const slot=keys.find(k=>event.source===frames[k].contentWindow);if(!slot)return;const message=event.data;if(message?.type==='quiet-hours:ready'){sync();sendUI(uiIdle);sendCare();return;}if(message?.type==='quiet-hours:activity'){wake();return;}if(message?.type==='quiet-hours:request'&&message.command==='next'&&Number.isInteger(message.index)&&message.index>=0&&message.index<C[slots[slot]].scenes.length){instant=M.nextInstant(slots[slot],instant,message.index);mode='preview';sync(slot,message.index);ui();wake();}});
 for(const frame of Object.values(frames))frame.addEventListener('load',()=>{sync();sendUI(uiIdle);sendCare();});
 for(const side of keys)$(side+'-city').addEventListener('change',()=>{const physical=displayKeys()[keys.indexOf(side)],other=keys.find(k=>k!==physical),next=alias($(side+'-city').value);if(!next)return;const before=slots[physical];slots[physical]=next;if(slots[other]===next){slots[other]=before;loadSlot(other);}loadSlot(physical);savePair();sync();ui();wake();});
 $('tour').addEventListener('click',()=>{mode=mode==='tour'?'preview':'tour';sync();ui();wake();});
 $('live').addEventListener('click',()=>{instant=Date.now();mode='live';sync(null,null,true);ui();wake();});
 $('swap').addEventListener('click',()=>{swapped=!swapped;document.getElementById('cities').classList.toggle('swapped',swapped);savePair();ui();wake();});
 $('about-button').addEventListener('click',()=>setAbout($('about').hidden));$('close-about').addEventListener('click',()=>setAbout(false));
 $('fullscreen').addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen();else text('mode','目前已使用頁面滿版');}catch{text('mode','目前已使用頁面滿版');}wake();});
 document.addEventListener('fullscreenchange',()=>{text('fullscreen',document.fullscreenElement?'↙':'⛶');attr('fullscreen','aria-label',document.fullscreenElement?'退出全螢幕':'進入全螢幕');});
 document.addEventListener('keydown',event=>{wake();if(event.key==='Escape'&&!$('about').hidden)setAbout(false);});document.addEventListener('pointermove',wake,{passive:true});document.addEventListener('pointerdown',wake,{passive:true});document.addEventListener('focusin',wake);document.addEventListener('visibilitychange',()=>{previous=0;});
 function frame(stamp){requestAnimationFrame(frame);if(document.hidden){previous=0;return;}if(!previous)previous=stamp;const dt=Math.min((stamp-previous)/1000,.15);previous=stamp;instant=M.advance(instant,dt,mode,Date.now());budget+=dt;if(budget<.2)return;budget=0;sync();ui();}
 if(globalThis.ScreenCare)care=ScreenCare.attach(()=>sendCare());
 for(const slot of keys)loadSlot(slot);savePair();ui();wake();requestAnimationFrame(frame);
})();
