/* Remembers only the first day this browser opened the site, to answer one
   question: do people come back? No identity, names or city choices are read. */
globalThis.Visit=(()=>{
 const KEY='quiet-hours.first-day.v1';
 // Served by Vercel itself, so copies on other hosts load and send nothing.
 const SCRIPT='/_vercel/insights/script.js',HOST='.vercel.app';
 function label(first,today){if(first===null)return 'returning-before-count';const n=today-first;return n<=0?'new':n<=30?'day-'+n:'day-31-plus';}
 function record(today,{storage=globalThis.localStorage,existing=false}={}){
  let first=today;try{const saved=JSON.parse(storage.getItem(KEY));if(saved&&(saved.first===null||Number.isInteger(saved.first)))first=saved.first;else{first=existing?null:today;storage.setItem(KEY,JSON.stringify({first}));}}catch{}
  return label(first,today);
 }
 function send(visit){
  if(!location.hostname.endsWith(HOST))return;let sent=false;
  window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments);};
  // One page view per opening, with the city query replaced by the day label.
  window.va('beforeSend',event=>{if(sent)return null;sent=true;return {...event,url:location.origin+'/visit/'+visit};});
  const script=document.createElement('script');script.defer=true;script.src=SCRIPT;document.head.append(script);
 }
 return Object.freeze({label,record,send});
})();
