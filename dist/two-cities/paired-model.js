globalThis.PairedDay=(()=>{
  const C=globalThis.CityCatalog,zones=Object.fromEntries(Object.entries(C).map(([city,{zone}])=>[city,zone]));
  const starts=[0,300,420,540,720,840,1020,1140],ends=[300,420,540,720,840,1020,1140,1440];
  const formatters=Object.fromEntries(Object.entries(zones).map(([city,timeZone])=>[city,new Intl.DateTimeFormat('en-GB',{timeZone,hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'})]));
  function minute(city,instant){const p=formatters[city].formatToParts(new Date(instant)),n=k=>Number(p.find(x=>x.type===k).value);return n('hour')*60+n('minute')+n('second')/60;}
  const indexAt=n=>starts.findIndex((s,i)=>n>=s&&n<ends[i]);
  function nextInstant(city,instant,index){
    const plan=globalThis.DayPlan,periods=C[city]?.scenes;
    if(!zones[city]||!Number.isInteger(index)||index<0||index>=periods.length)throw new RangeError('Invalid city or scene');
    const base=Math.ceil(instant/60000)*60000;
    // A scene from another season is not in the coming days; its own hours are used instead.
    const coming=plan&&[0,1,2].some(d=>plan.segments(city,base+d*86400000).some(s=>s.index===index));
    let best=null,distance=Infinity,entered=false;
    // Search the next occurrence in actual UTC minutes. This also handles
    // nonexistent/repeated local times on the Paris clock-change day.
    for(let step=0;step<=2880;step++){
      const candidate=base+step*60000,found=coming?plan.at(city,candidate):{...periods[index],index,minute:minute(city,candidate)};
      if(found.index===index&&found.minute>=found.start&&found.minute<found.end){entered=true;const delta=Math.abs(found.minute-(found.start+found.end)/2);if(delta<distance){distance=delta;best=candidate;}if(delta===0)return candidate;}
      else if(entered)break;
    }
    if(best===null)throw new RangeError('Scene not found');return best;
  }
  const advance=(instant,dt,mode,now)=>mode==='live'?now:instant+dt*(mode==='tour'?720000:1000);
  const difference=instant=>((minute('taipei',instant)-minute('paris',instant)+1440)%1440)/60;
  function offset(city,instant){const f=new Intl.DateTimeFormat('en-GB',{timeZone:zones[city],year:'numeric',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}),p=f.formatToParts(new Date(instant)),n=k=>Number(p.find(v=>v.type===k).value);return (Date.UTC(n('year'),n('month')-1,n('day'),n('hour'),n('minute'),n('second'))-Math.floor(instant/1000)*1000)/3600000;}
  const differenceBetween=(left,right,instant)=>offset(right,instant)-offset(left,instant);
  // Names, airport codes and time zones that visitors or old addresses may use.
  function cityOf(text){const value=(text||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();return Object.keys(C).find(city=>C[city].aliases.has.some(part=>value.includes(part))||C[city].aliases.is.includes(value))||null;}
  return Object.freeze({zones,cityOf,minute,indexAt,nextInstant,advance,difference,differenceBetween});
})();
