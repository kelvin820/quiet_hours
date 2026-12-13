globalThis.PairedDay=(()=>{
  const zones={paris:'Europe/Paris',taipei:'Asia/Taipei'};
  const starts=[0,300,420,540,720,840,1020,1140],ends=[300,420,540,720,840,1020,1140,1440];
  const formatters=Object.fromEntries(Object.entries(zones).map(([city,timeZone])=>[city,new Intl.DateTimeFormat('en-GB',{timeZone,hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'})]));
  function minute(city,instant){const p=formatters[city].formatToParts(new Date(instant)),n=k=>Number(p.find(x=>x.type===k).value);return n('hour')*60+n('minute')+n('second')/60;}
  const indexAt=n=>starts.findIndex((s,i)=>n>=s&&n<ends[i]);
  function nextInstant(city,instant,index){
    if(!zones[city]||!Number.isInteger(index)||index<0||index>7)throw new RangeError('Invalid city or scene');
    const target=(starts[index]+ends[index])/2,base=Math.ceil(instant/60000)*60000;
    let best=null,distance=Infinity,entered=false;
    // Search the next occurrence in actual UTC minutes. This also handles
    // nonexistent/repeated local times on the Paris clock-change day.
    for(let step=0;step<=1800;step++){
      const candidate=base+step*60000,local=minute(city,candidate);
      if(indexAt(local)===index){entered=true;const delta=Math.abs(local-target);if(delta<distance){distance=delta;best=candidate;}if(delta===0)return candidate;}
      else if(entered)break;
    }
    if(best===null)throw new RangeError('Scene not found');return best;
  }
  const advance=(instant,dt,mode,now)=>mode==='live'?now:instant+dt*(mode==='tour'?720000:1000);
  const difference=instant=>((minute('taipei',instant)-minute('paris',instant)+1440)%1440)/60;
  return Object.freeze({zones,minute,indexAt,nextInstant,advance,difference});
})();
