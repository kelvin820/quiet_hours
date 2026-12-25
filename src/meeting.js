/* The day two people meet: a date, a city, and what to say until then.
   Kept in this browser; in a link it sits after the #, like the names. Days are counted in the city where they meet. */
globalThis.Meeting=(()=>{
 const KEY='quiet-hours.meeting.v1',DAY=86400000,LONGEST=60;
 const dayOf=text=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(text||'');if(!m)return null;const at=Date.UTC(+m[1],m[2]-1,+m[3]);return new Date(at).toISOString().slice(0,10)===text?at/DAY:null;};
 const textOf=day=>new Date(day*DAY).toISOString().slice(0,10);
 function clean(value){
  const from=dayOf(value?.from),city=value?.city;if(from===null||typeof city!=='string'||!Object.hasOwn(CityCatalog,city))return null;
  const to=dayOf(value.to);return {from:value.from,to:to===null||to<from?value.from:textOf(Math.min(to,from+LONGEST)),city};
 }
 function load(storage=globalThis.localStorage){try{return clean(JSON.parse(storage.getItem(KEY)));}catch{return null;}}
 function save(value,storage=globalThis.localStorage){try{storage.setItem(KEY,JSON.stringify(value));}catch{}}
 const pack=m=>m.from+(m.to===m.from?'':'~'+m.to)+'@'+m.city;
 function unpack(text){const m=/^([\d-]+)(?:~([\d-]+))?@([a-z]+)$/.exec(text||'');return m?clean({from:m[1],to:m[2],city:m[3]}):null;}
 const formats={},today=(city,at)=>dayOf((formats[city]??=new Intl.DateTimeFormat('en-CA',{timeZone:CityCatalog[city].zone,year:'numeric',month:'2-digit',day:'2-digit'})).format(new Date(at)));
 function state(m,at){const now=today(m.city,at),from=dayOf(m.from),to=dayOf(m.to);return {phase:now<from?'before':now<=to?'now':'after',left:from-now,day:now-from+1};}
 function words(m,at){const s=state(m,at);return s.phase==='after'?'':s.phase==='now'?s.day===1?'今天見面':'在一起的第 '+s.day+' 天':s.left===1?'明天見面':'再 '+s.left+' 天見面';}
 // Which of the paintings with two cats is on screen; null leaves the window to the city's own.
 // The door opens first, on the day itself and in the preview. Taipei then has an afternoon of its own on that day, and a night for every day together.
 function painting({city,day,minute,open,peek}){
  if(day===1&&open<(peek?9000:14000))return 'door';if(city!=='taipei')return null;
  return minute>=1140||minute<300?'night':day===1&&minute>=480&&minute<1020?'day':null;
 }
 const dateText=m=>new Intl.DateTimeFormat('zh-TW',{timeZone:'UTC',month:'long',day:'numeric'}).format(new Date(m.from));
 return Object.freeze({clean,load,save,pack,unpack,state,words,painting,today:(city,at)=>textOf(today(city,at)),dateText});
})();
