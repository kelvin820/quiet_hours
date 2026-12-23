/* Two kinds of quiet time. sleep: the picture darkens, the sound fades, then everything rests.
   focus: nothing changes until a soft chime. The end time survives a reload of the same tab. */
globalThis.QuietTimer=(()=>{
 const KEY='quiet-hours.timer.v1',MINUTE=60000,KINDS=['sleep','focus'];
 // The sound fades over the last fifth, but never for less than one or more than eight minutes.
 function state({kind,start,end},now){
  const total=end-start,left=Math.max(0,end-now),done=left===0;if(kind==='focus')return {left,done,dark:0,sound:1};
  const fade=Math.min(total,Math.max(MINUTE,Math.min(8*MINUTE,total/5))),p=Math.min(1,left/fade);
  return {left,done,dark:.72*Math.min(1,Math.max(0,1-left/total)),sound:p*p*(3-2*p)};
 }
 const valid=v=>KINDS.includes(v?.kind)&&Number.isFinite(v.start)&&Number.isFinite(v.end)&&v.end>v.start&&v.end-v.start<=180*MINUTE;
 function load(now,storage=globalThis.sessionStorage){try{const v=JSON.parse(storage.getItem(KEY));return valid(v)&&v.start<=now&&v.end>now?{kind:v.kind,start:v.start,end:v.end}:null;}catch{return null;}}
 function save(value,storage=globalThis.sessionStorage){try{if(value)storage.setItem(KEY,JSON.stringify(value));else storage.removeItem(KEY);}catch{}}
 const label=({kind},left)=>(kind==='sleep'?'睡前':'專注')+' · '+(left>=MINUTE?'還有 '+Math.ceil(left/MINUTE)+' 分':'最後一分鐘');
 return Object.freeze({state,load,save,label});
})();
