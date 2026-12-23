/* Draws a card from the original paintings and runs the album panel. */
globalThis.Postcard=(()=>{
 const W=1600,H=1200,PAPER='#f5f0e3',INK='#2b3d33',SOFT='#66756a',SERIF='Georgia,"PMingLiU","Songti TC","Noto Serif TC",serif',SANS='system-ui,-apple-system,"PingFang TC","Microsoft JhengHei",sans-serif',C=globalThis.CityCatalog;
 const DAY=86400000,dayText=day=>new Intl.DateTimeFormat('zh-TW',{timeZone:'UTC',year:'numeric',month:'long',day:'numeric',weekday:'long'}).format(new Date(day*DAY));
 const timeIn=(city,at)=>new Intl.DateTimeFormat('en-GB',{timeZone:C[city].zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(at));
 const dateIn=(city,at)=>new Intl.DateTimeFormat('zh-TW',{timeZone:C[city].zone,month:'long',day:'numeric',weekday:'short'}).format(new Date(at));
 const weatherText=w=>w?w.t+'° '+WeatherNow.describe(w.code,w.day).label:'';
 const describe=card=>dayText(card.day)+'。'+['left','right'].map(k=>{const s=card[k],scene=Album.sceneOf(s.city,s.scene);return [C[s.city].name+' '+timeIn(s.city,card.at),weatherText(s.weather),scene.place,scene.cat].filter(Boolean).join('，');}).join('；')+(card.note?'。'+card.note:'');
 const imageUrl=(base,city,id)=>globalThis.SceneArt?base+SceneArt.url(city,id,1182):base+C[city].path+'/'+(Album.sceneOf(city,id).asset||'portrait/'+id+'.jpg');
 const load=src=>new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=()=>reject(new Error('Image unavailable'));image.src=src;});
 // The same outdoor areas used by the live windows, so rain never falls indoors.
 let art;const areas=base=>art??=new Promise(resolve=>{if(globalThis.PortraitArt)return resolve(PortraitArt);const s=document.createElement('script');s.src=base+'paris-eight/portrait-art.js';s.onload=()=>resolve(globalThis.PortraitArt||null);s.onerror=()=>{art=null;resolve(null);};document.head.append(s);});
 // Window glass keeps crisp frame edges; fog in open air fades out.
 function haze(mask,scene,w,h){
  const layer=document.createElement('canvas'),ctx=layer.getContext('2d'),soft=scene.kind==='window'?0:w*.05,far=soft?w*2:0;layer.width=Math.round(w);layer.height=Math.round(h);
  ctx.shadowColor='#000';ctx.shadowBlur=soft;ctx.shadowOffsetX=far;for(const points of mask.rain){ctx.beginPath();points.forEach(([px,py],i)=>ctx[i?'lineTo':'moveTo'](px*w-far,py*h));ctx.closePath();ctx.fill();}
  ctx.shadowColor='transparent';ctx.shadowBlur=ctx.shadowOffsetX=0;ctx.globalCompositeOperation='source-in';const g=ctx.createLinearGradient(0,0,0,h),tone=scene.light==='night'?'126,142,160':'214,220,219';
  g.addColorStop(0,'rgba('+tone+',.42)');g.addColorStop(.42,'rgba('+tone+',.6)');g.addColorStop(.72,'rgba('+tone+',.22)');g.addColorStop(1,'rgba('+tone+',.06)');ctx.fillStyle=g;ctx.fillRect(0,0,w,h);return layer;
 }
 function sky(ctx,effect,mask,scene,x,y,w,h){const night=scene.light==='night';
  if(effect==='sun')return;ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
  ctx.globalCompositeOperation='multiply';ctx.fillStyle='rgba(120,138,146,'+(night?.12:.24)+')';ctx.fillRect(x,y,w,h);ctx.globalCompositeOperation='source-over';
  if(effect==='fog'&&mask)ctx.drawImage(haze(mask,scene,w,h),x,y);
  else if(effect!=='cloud'&&mask){let seed=71;const rand=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
   ctx.beginPath();for(const points of mask.rain){points.forEach(([px,py],i)=>ctx[i?'lineTo':'moveTo'](x+px*w,y+py*h));ctx.closePath();}ctx.clip();
   for(let i=0;i<(effect==='rain'?420:560);i++){const px=x+rand()*w,py=y+rand()*h,a=.25+rand()*.4;
    if(effect==='rain'){ctx.strokeStyle='rgba(222,234,242,'+a+')';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px-5,py+10+rand()*16);ctx.stroke();}
    else{ctx.fillStyle='rgba(248,250,251,'+(a+.25)+')';ctx.beginPath();ctx.arc(px,py,1.4+rand()*2.6,0,6.283);ctx.fill();}}}
  ctx.restore();
 }
 function fitted(ctx,text,x,y,size,max,family,weight=''){do{ctx.font=weight+size+'px '+family;if(ctx.measureText(text).width<=max)break;size-=1;}while(size>14);ctx.fillText(text,x,y);}
 async function draw(card,canvas,base){
  const sides=[card.left,card.right],[a,b,masks]=await Promise.all([...sides.map(s=>load(imageUrl(base,s.city,s.scene))),areas(base)]);
  const layer=document.createElement('canvas');layer.width=W;layer.height=H;const ctx=layer.getContext('2d');ctx.fillStyle=PAPER;ctx.fillRect(0,0,W,H);ctx.textBaseline='alphabetic';
  sides.forEach((s,i)=>{const x=40+i*780,y=40,w=740,h=832,scene=Album.sceneOf(s.city,s.scene);ctx.drawImage([a,b][i],x,y,w,h);
   if(s.weather)sky(ctx,WeatherNow.describe(s.weather.code,s.weather.day).effect,masks?.[s.city]?.[s.scene],scene,x,y,w,h);
   ctx.fillStyle=INK;ctx.textAlign='left';ctx.font='600 40px '+SANS;ctx.fillText(C[s.city].name,x+4,944);ctx.textAlign='right';ctx.font='300 44px '+SANS;ctx.fillText(timeIn(s.city,card.at),x+w-4,944);
   ctx.fillStyle=SOFT;ctx.textAlign='left';fitted(ctx,scene.place,x+4,990,29,390,SANS);ctx.textAlign='right';fitted(ctx,[dateIn(s.city,card.at),weatherText(s.weather)].filter(Boolean).join(' · '),x+w-4,990,29,330,SANS);});
  ctx.strokeStyle='#2b3d3326';ctx.beginPath();ctx.moveTo(44,1022);ctx.lineTo(W-44,1022);ctx.stroke();
  ctx.fillStyle=INK;ctx.textAlign='center';if(card.note){ctx.font='46px '+SERIF;const long=ctx.measureText(card.note).width>W-160,letters=[...card.note],half=Math.ceil(letters.length/2),space=letters.findIndex((c,i)=>i>=half-6&&i<=half+6&&/[\s，。！？、,.!?]/.test(c)),cut=space<0?half:space+1;
   if(long)[letters.slice(0,cut),letters.slice(cut)].forEach((part,i)=>fitted(ctx,part.join('').trim(),W/2,1070+i*46,36,W-160,SERIF));else ctx.fillText(card.note,W/2,1092);}
  ctx.fillStyle=SOFT;ctx.textAlign='left';ctx.font='27px '+SANS;ctx.fillText(dayText(card.day),44,1158);ctx.textAlign='right';ctx.fillText('兩地之間 · quiet-hours.vercel.app',W-44,1158);
  canvas.width=W;canvas.height=H;canvas.getContext('2d').drawImage(layer,0,0);
 }
 function save(blob,name){const link=document.createElement('a'),url=URL.createObjectURL(blob);link.href=url;link.download=name;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),30000);}
 // Safari may clear a site that has not been opened for a while; an installed copy keeps its own album.
 const needsCopy=()=>/^((?!chrome|android|crios|fxios).)*safari/i.test(navigator.userAgent||'')&&!(navigator.standalone||globalThis.matchMedia?.('(display-mode: standalone)').matches);
 function attach({base,today,snapshot,isLive,wake,onOpen}){
  const $=id=>document.getElementById(id),album=Album.open(),keys=Object.entries(C).flatMap(([city,c])=>c.scenes.map(s=>city+'/'+s.id));const rows=Math.ceil(keys.length/11);let shown=null,token=0,noticeTimer,writeTimer,pending=null;
  const text=(id,value)=>{if($(id).textContent!==value)$(id).textContent=value;};
  const watch=Album.watcher(album,{today,snapshot,onCard(){if($('postcards').hidden){$('cards-button').classList.add('fresh');$('cards-button').setAttribute('aria-label','明信片與遇見的貓，今天的明信片到了');$('card-notice').hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>{$('card-notice').hidden=true;},12000);}else show(today());},onCat(){if(!$('postcards').hidden)cats();}});
  function flush(){clearTimeout(writeTimer);if(!pending)return;const {day,value}=pending;pending=null;album.write(day,value);if(shown===day)render();}
  async function render(){const card=album.card(shown),mine=++token;if(!card)return;$('card-save').disabled=$('card-share').disabled=true;$('card-canvas').setAttribute('aria-label',describe(card));
   try{await draw(card,$('card-canvas'),base);if(mine===token){$('card-save').disabled=$('card-share').disabled=false;text('card-status',album.saved?'':'這個瀏覽器不讓網站保存資料，關閉後會消失。請先儲存圖片。');}}catch{if(mine===token)text('card-status','圖片暫時沒有載入，請稍後再開一次。');}}
  function show(day){flush();const cards=album.cards,index=cards.findIndex(c=>c.day===day),card=cards[index]||cards.at(-1);$('card-view').hidden=!card;const missing=!album.card(today());$('card-empty').hidden=!missing;
   if(missing)text('card-empty',cards.length?'今天的明信片還沒到。看著此刻滿一分鐘，它就會收進來。':'看著此刻滿一分鐘，今天的明信片就會收進這裡。每天最多一張，沒來的日子不會留空格。');
   if(!card){shown=null;return;}shown=card.day;const at=cards.indexOf(card);text('card-date',dayText(card.day));$('card-prev').disabled=at===0;$('card-next').disabled=at===cards.length-1;$('card-text').value=card.note||'';$('card-renew').hidden=card.day!==today();render();}
  function cats(){const met=Object.entries(album.cats).sort((a,b)=>b[1]-a[1]);text('cat-count',met.length?'遇見 '+met.length+' 隻，一共 '+keys.length+' 隻':'');text('cat-hint',met.length?'在真實的時刻看到牠，才算遇見。預覽時不計。':'每一景都有一隻貓。在真實的時刻看到牠，就會記在這裡。');
   $('cats').replaceChildren(...met.map(([key,day])=>{const [city,id]=key.split('/'),scene=Album.sceneOf(city,id),n=keys.indexOf(key),item=document.createElement('li'),face=document.createElement('span'),words=document.createElement('span'),place=document.createElement('small');face.className='cat-face';face.style.backgroundImage='url("'+base+(globalThis.SceneArt?.cats||'assets/cats.jpg')+'")';face.style.backgroundPosition=(n%11)*10+'% '+Math.floor(n/11)*100/(rows-1)+'%';face.style.backgroundSize='1100% '+rows*100+'%';words.textContent=scene.cat;place.textContent=C[city].name+' · '+scene.period+' · '+new Intl.DateTimeFormat('zh-TW',{timeZone:'UTC',month:'numeric',day:'numeric'}).format(new Date(day*DAY));words.append(place);item.append(face,words);return item;}));}
  function setOpen(open){if(open===!$('postcards').hidden)return;if(open){onOpen();album.reload();$('postcards').hidden=false;$('card-notice').hidden=true;$('cards-button').classList.remove('fresh');$('cards-button').setAttribute('aria-label','明信片與遇見的貓');text('card-status','');show(today());cats();$('copy-tip').hidden=!(album.cards.length>=3&&needsCopy());$('close-cards').focus();}
   else{flush();$('postcards').hidden=true;$('cards-button').focus();}$('cards-button').setAttribute('aria-expanded',String(open));wake();}
  const step=n=>{const cards=album.cards,next=cards[cards.findIndex(c=>c.day===shown)+n];if(next)show(next.day);wake();};
  const blob=()=>new Promise(resolve=>$('card-canvas').toBlob(resolve,'image/jpeg',.92)),fileName=()=>'quiet-hours-'+new Date(shown*DAY).toISOString().slice(0,10)+'.jpg';
  $('cards-button').addEventListener('click',()=>setOpen($('postcards').hidden));$('close-cards').addEventListener('click',()=>setOpen(false));$('card-notice').addEventListener('click',()=>setOpen(true));
  $('card-prev').addEventListener('click',()=>step(-1));$('card-next').addEventListener('click',()=>step(1));
  $('card-text').addEventListener('input',()=>{pending={day:shown,value:$('card-text').value};clearTimeout(writeTimer);writeTimer=setTimeout(flush,700);wake();});$('card-text').addEventListener('change',flush);
  $('card-renew').addEventListener('click',()=>{flush();const card=snapshot();if(!isLive()||!card){text('card-status','先回到此刻，再換成現在的畫面。');return;}const note=album.card(shown)?.note;album.put({...card,day:shown,...(note?{note}:{})});show(shown);});
  $('card-save').addEventListener('click',async()=>{const data=await blob();if(data)save(data,fileName());});
  const share=()=>{try{return Boolean(navigator.canShare?.({files:[new File([new Blob(['x'])],'x.jpg',{type:'image/jpeg'})]}));}catch{return false;}};$('card-share').hidden=!share();
  $('card-share').addEventListener('click',async()=>{const data=await blob();if(!data)return;try{await navigator.share({files:[new File([data],fileName(),{type:'image/jpeg'})]});}catch(error){if(error.name!=='AbortError')text('card-status','無法開啟分享，請改用「儲存圖片」。');}});
  $('album-export').addEventListener('click',()=>{flush();save(new Blob([album.backup()],{type:'application/json'}),'quiet-hours-album.json');text('album-note','已下載備份。');});
  $('album-import').addEventListener('change',async()=>{const file=$('album-import').files?.[0];if(!file)return;const result=file.size<=5e6?album.restore(await file.text()):null;$('album-import').value='';text('album-note',result?'已合併：多了 '+result.cards+' 張明信片、'+result.cats+' 隻貓。'+(result.saved?'':'但這個瀏覽器不讓網站保存。'):'這不是兩地之間的備份檔。');if(result){show(shown??today());cats();}});
  globalThis.window?.addEventListener('storage',event=>{if(event.key===Album.KEY)album.reload();});
  return {tick:watch.tick,close:()=>setOpen(false),isOpen:()=>!$('postcards').hidden,flush};
 }
 return Object.freeze({haze,draw,describe,attach,dayText,timeIn});
})();
