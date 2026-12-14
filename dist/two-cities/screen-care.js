/* A web-level comfort measure, not a replacement for the display's panel care. */
globalThis.ScreenCare=(()=>{
 const path=[[0,0],[3,1],[3,3],[0,3],[-3,2],[-3,0],[-2,-3],[1,-3]];
 function state(prefs,idleMs,now){const enabled=prefs.enabled===true,[x,y]=path[Math.floor(now/60000)%path.length];return {enabled,dim:enabled&&idleMs>=180000,rest:enabled&&prefs.rest===true&&idleMs>=1200000&&idleMs%1200000<30000,x:enabled?x:0,y:enabled?y:0};}
 function apply(value){if(!value||![value.enabled,value.dim,value.rest].every(v=>typeof v==='boolean')||![value.x,value.y].every(n=>Number.isFinite(n)&&Math.abs(n)<=8))return;
  document.body.classList.toggle('care-enabled',value.enabled);document.body.classList.toggle('care-dim',value.enabled&&value.dim);document.body.classList.toggle('care-rest',value.enabled&&value.rest);
  document.body.style.setProperty('--care-x',value.x+'px');document.body.style.setProperty('--care-y',value.y+'px');
 }
 function attach(onChange=()=>{}){
  let prefs={enabled:true,rest:false},lastActivity=Date.now(),timer,current,signature='',consumeUntil=0;try{const saved=JSON.parse(localStorage.getItem('quiet-hours.screen-care.v1'));if(typeof saved?.enabled==='boolean')prefs.enabled=saved.enabled;if(typeof saved?.rest==='boolean')prefs.rest=saved.rest;}catch{}
  const enabled=document.getElementById('care-enabled'),rest=document.getElementById('care-rest');if(enabled)enabled.checked=prefs.enabled;if(rest){rest.checked=prefs.rest;rest.disabled=!prefs.enabled;}
  function tick(){clearTimeout(timer);if(!document.hidden){current=state(prefs,Math.max(0,Date.now()-lastActivity),Date.now());const next=JSON.stringify(current);if(next!==signature){signature=next;apply(current);onChange(current);}}timer=setTimeout(tick,document.hidden?30000:1000);}
  function activity(){lastActivity=Date.now();tick();}
  function change(){prefs={enabled:enabled?enabled.checked:prefs.enabled,rest:rest?rest.checked:prefs.rest};if(rest)rest.disabled=!prefs.enabled;try{localStorage.setItem('quiet-hours.screen-care.v1',JSON.stringify(prefs));}catch{}activity();}
  enabled?.addEventListener('change',change);rest?.addEventListener('change',change);
  for(const type of ['pointermove','pointerdown','keydown','focusin'])document.addEventListener(type,event=>{const wasRest=current?.rest;activity();if(wasRest&&(type==='pointerdown'||type==='keydown')){consumeUntil=Date.now()+500;event.preventDefault();event.stopImmediatePropagation();}},{capture:true,passive:false});
  document.addEventListener('click',event=>{if(Date.now()<consumeUntil){event.preventDefault();event.stopImmediatePropagation();}},{capture:true});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)activity();else tick();});tick();return {activity,snapshot:()=>current};
 }
 return Object.freeze({state,apply,attach});
})();
