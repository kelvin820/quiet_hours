globalThis.makeCityDay=city=>{
 const C=CityCatalog[city],scenes=C.scenes.filter(s=>!s.season),wrap=n=>((n%1440)+1440)%1440,indexAt=n=>scenes.findIndex(s=>wrap(n)>=s.start&&wrap(n)<s.end);
 const formatter=new Intl.DateTimeFormat('en-GB',{timeZone:C.zone,hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
 const localMinute=(date=new Date())=>{const p=formatter.formatToParts(date),n=k=>Number(p.find(v=>v.type===k).value);return n('hour')*60+n('minute')+n('second')/60;};
 const middle=i=>(scenes[i].start+scenes[i].end)/2,create=n=>({minute:wrap(n),index:indexAt(n),held:false,mode:'live'});
 const advance=(state,dt,now)=>{const minute=state.mode==='live'?wrap(now):wrap(state.minute+dt*(state.mode==='tour'?12:1/60));return {...state,minute,index:state.held?state.index:indexAt(minute)};};
 const select=(state,index)=>{index=((index%scenes.length)+scenes.length)%scenes.length;return {...state,index,minute:middle(index),mode:'preview'};};
 return Object.freeze({cityId:city,cityName:C.name,timeZone:C.zone,nativePortrait:true,scenes,indexAt,middle,localMinute,create,advance,select,next:s=>select(s,s.index+1),hold:s=>({...s,held:!s.held,index:s.held?indexAt(s.minute):s.index}),tour:s=>({...s,mode:s.mode==='tour'?'preview':'tour'}),live:create,clock:n=>{n=Math.floor(wrap(n));return String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');}});
};
