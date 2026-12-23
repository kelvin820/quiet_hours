/* The visitor's album: one card a day and the cats met in real time.
   Kept only in this browser. A card stores what was on screen, not a picture. */
globalThis.Album=(()=>{
 const KEY='quiet-hours.album.v1',NOTE=60,CARD_SECONDS=60,CAT_SECONDS=10,C=globalThis.CityCatalog;
 const whole=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
 const sceneOf=(city,id)=>typeof city==='string'&&Object.hasOwn(C,city)?C[city].scenes.find(s=>s.id===id)||null:null;
 function weatherOf(w){if(!w||!whole(w.t,-100,70)||!whole(w.code,0,99)||typeof w.day!=='boolean')return null;try{WeatherNow.describe(w.code,w.day);}catch{return null;}return {t:w.t,code:w.code,day:w.day};}
 function sideOf(s){if(!sceneOf(s?.city,s?.scene))return null;const weather=weatherOf(s.weather);return {city:s.city,scene:s.scene,...(weather?{weather}:{})};}
 const noteOf=text=>typeof text==='string'?[...text.replace(/\s+/g,' ').trim()].slice(0,NOTE).join(''):'';
 function cardOf(c){const left=sideOf(c?.left),right=sideOf(c?.right);if(!left||!right||!whole(c.day,0,99999)||!Number.isFinite(c.at)||Math.abs(c.at)>8.64e15)return null;const note=noteOf(c.note);return {day:c.day,at:c.at,left,right,...(note?{note}:{})};}
 // Everything read back, from storage or a backup file, passes through here.
 function clean(value){
  const cards=new Map(),cats={};
  for(const raw of Array.isArray(value?.cards)?value.cards:[]){const card=cardOf(raw);if(card)cards.set(card.day,card);}
  for(const [key,day] of Object.entries(value?.cats&&typeof value.cats==='object'?value.cats:{})){const [city,id]=key.split('/');if(sceneOf(city,id)&&whole(day,0,99999))cats[city+'/'+id]=day;}
  const watch=whole(value?.watch?.day,0,99999)&&value.watch.seconds>=0?{day:value.watch.day,seconds:Math.min(CARD_SECONDS,value.watch.seconds)}:null;
  return {cards:[...cards.values()].sort((a,b)=>a.day-b.day),cats,watch};
 }
 // Merging never loses anything: this browser's card wins a shared day, and the earliest meeting stays.
 function merge(mine,theirs){
  const cards=new Map(theirs.cards.map(c=>[c.day,c]));for(const c of mine.cards)cards.set(c.day,!c.note&&cards.get(c.day)?.note?{...c,note:cards.get(c.day).note}:c);
  const cats={...theirs.cats};for(const [key,day] of Object.entries(mine.cats))cats[key]=Math.min(day,cats[key]??day);
  return {cards:[...cards.values()].sort((a,b)=>a.day-b.day),cats,watch:mine.watch};
 }
 function open(storage=globalThis.localStorage){
  let data=clean(null),saved=true;
  function reload(){try{const raw=storage.getItem(KEY);if(raw)data=clean(JSON.parse(raw));}catch{}}
  function change(fn){reload();data=fn(data)||data;try{storage.setItem(KEY,JSON.stringify(data));saved=true;}catch{saved=false;}return saved;}
  reload();
  return {
   reload,get cards(){return data.cards;},get cats(){return data.cats;},get watch(){return data.watch;},get saved(){return saved;},
   card:day=>data.cards.find(c=>c.day===day)||null,
   put(raw){const card=cardOf(raw);if(!card)return false;change(d=>({...d,cards:[...d.cards.filter(c=>c.day!==card.day),card].sort((a,b)=>a.day-b.day)}));return true;},
   write(day,text){const note=noteOf(text);change(d=>({...d,cards:d.cards.map(c=>{if(c.day!==day)return c;const {note:_old,...rest}=c;return note?{...rest,note}:rest;})}));return note;},
   meet(city,scene,day){if(!sceneOf(city,scene)||data.cats[city+'/'+scene]!==undefined)return false;change(d=>({...d,cats:{...d.cats,[city+'/'+scene]:Math.min(day,d.cats[city+'/'+scene]??day)}}));return true;},
   progress(day,seconds){change(d=>({...d,watch:{day,seconds}}));},
   backup:()=>JSON.stringify({app:'quiet-hours',version:1,cards:data.cards,cats:data.cats}),
   restore(text){let value;try{value=JSON.parse(text);}catch{return null;}if(value?.app!=='quiet-hours'||value.version!==1)return null;const theirs=clean(value);reload();const before={cards:data.cards.length,cats:Object.keys(data.cats).length};change(d=>merge(d,theirs));return {cards:data.cards.length-before.cards,cats:Object.keys(data.cats).length-before.cats,saved};}
  };
 }
 // Counts quiet looking at the present moment. The caller only ticks while live and visible.
 function watcher(album,{today,snapshot,onCard=()=>{},onCat=()=>{}}){
  let day=today(),seconds=album.watch?.day===day?album.watch.seconds:0,stored=seconds;const seen=new Map();
  return {remaining:()=>Math.ceil(CARD_SECONDS-seconds),tick(dt,scenes){
   const now=today();if(now!==day){day=now;seconds=stored=0;}
   for(const {city,scene} of scenes){const key=city+'/'+scene;if(album.cats[key]!==undefined)continue;const total=(seen.get(key)||0)+dt;seen.set(key,total);if(total>=CAT_SECONDS){seen.delete(key);if(album.meet(city,scene,day))onCat(key);}}
   if(album.card(day))return;seconds=Math.min(CARD_SECONDS,seconds+dt);
   if(seconds>=CARD_SECONDS){const card=snapshot();if(card&&album.put({...card,day}))onCard(day);}
   else if(seconds-stored>=10){stored=seconds;album.progress(day,seconds);}
  }};
 }
 return Object.freeze({KEY,NOTE,CARD_SECONDS,CAT_SECONDS,clean,merge,open,watcher,sceneOf});
})();
