/* Taipei artwork and time slots; rendered by the same player as Paris. */
globalThis.CityDay = (() => {
  const scenes=[
    {id:'midnight',start:0,end:300,period:'深夜',title:'城市睡了，留一盞燈',place:'臺北公寓 · 窗外的 101',caption:'把書闔上，遠處的城市還亮著幾扇窗。',cat:'炭灰貓在地墊上睡著',light:'night',weather:'cloud',focus:.70,kind:'window'},
    {id:'dawn',start:300,end:420,period:'晨曦',title:'河邊，今天慢慢開始',place:'大稻埕碼頭 · 淡水河岸',caption:'帶一杯熱茶，等河面接住第一道光。',cat:'奶油橘貓在長椅上看河',light:'dawn',weather:'sun',focus:.65,kind:'river'},
    {id:'breakfast',start:420,end:540,period:'早餐',title:'蛋餅還熱，早安臺北',place:'中正紀念堂周邊 · 巷口早餐店',caption:'一份蛋餅、一杯豆漿，熟悉的一天從這裡開始。',cat:'棕虎斑貓窩在空椅下',light:'morning',weather:'sun',focus:.66,kind:'arcade'},
    {id:'morning',start:540,end:720,period:'上午',title:'廟口的風，騎樓的茶',place:'龍山寺 · 街口騎樓',caption:'街上正熱鬧，騎樓裡還有一小片安靜。',cat:'黑白貓躺在磁磚矮臺上',light:'day',weather:'cloud',focus:.65,kind:'arcade'},
    {id:'noon',start:720,end:840,period:'正午',title:'布行旁的一碗午餐',place:'迪化街 · 永樂市場周邊',caption:'在老街的陰影裡，慢慢吃完這一碗飯。',cat:'三花貓在木凳上打盹',light:'day',weather:'sun',focus:.66,kind:'arcade'},
    {id:'afternoon',start:840,end:1020,period:'午後',title:'把午後留在樹蔭下',place:'北投公園 · 木造圖書館',caption:'翻幾頁書，聽溪水和葉子慢慢說話。',cat:'橘色長毛貓在長椅邊休息',light:'afternoon',weather:'rain',focus:.66,kind:'river'},
    {id:'sunset',start:1020,end:1140,period:'黃昏',title:'在山邊，等城市亮起來',place:'象山 · 臺北天際線',caption:'最後一道暮光，落在熟悉的城市輪廓上。',cat:'銀灰虎斑貓坐看城市燈火',light:'sunset',weather:'cloud',focus:.66,kind:'open'},
    {id:'evening',start:1140,end:1440,period:'夜晚',title:'夜市轉角，再坐一下',place:'饒河街夜市 · 松山慈祐宮',caption:'胡椒餅還暖，熱鬧的街角也有安心的座位。',cat:'橘白貓蜷在空木凳上',light:'night',weather:'rain',focus:.67,kind:'awning'}
  ];
  const wrap=n=>((n%1440)+1440)%1440;
  const indexAt=minute=>scenes.findIndex(s=>wrap(minute)>=s.start&&wrap(minute)<s.end);
  const middle=index=>(scenes[index].start+scenes[index].end)/2;
  const formatter=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Taipei',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
  function localMinute(date=new Date()){const p=formatter.formatToParts(date),n=k=>Number(p.find(x=>x.type===k).value);return n('hour')*60+n('minute')+n('second')/60;}
  const create=minute=>({minute:wrap(minute),index:indexAt(minute),mode:'live',held:false});
  function advance(state,dt,liveMinute){const minute=state.mode==='live'?wrap(liveMinute):wrap(state.minute+dt*(state.mode==='tour'?12:1/60));return {...state,minute,index:state.held?state.index:indexAt(minute)};}
  function select(state,index){const target=((index%8)+8)%8;return {...state,index:target,minute:middle(target),mode:'preview'};}
  const next=state=>select(state,state.index+1);
  const hold=state=>({...state,held:!state.held,index:state.held?indexAt(state.minute):state.index});
  const tour=state=>({...state,mode:state.mode==='tour'?'preview':'tour'});
  function clock(minute){const n=Math.floor(wrap(minute));return `${String(Math.floor(n/60)).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`;}
  const rect=(x,y,w,h)=>[[x,y],[x+w,y],[x+w,y+h],[x,y+h]];
  const masks={
    midnight:{rain:[rect(.423,.083,.116,.48),rect(.567,.083,.318,.48),rect(.903,.083,.045,.48)],sky:[rect(.57,.09,.31,.14)],steam:[.403,.762]},
    dawn:{rain:[rect(.26,0,.74,.51),rect(.79,.51,.21,.38)],sky:[rect(.25,.02,.7,.24)],river:[rect(.55,.53,.40,.05),rect(.71,.60,.29,.17)],steam:null},
    breakfast:{rain:[[[.51,.20],[.89,.20],[1,.31],[1,.63],[.74,.63],[.74,.57],[.51,.57]]],sky:[rect(.60,.16,.26,.12)],steam:[.208,.60]},
    morning:{rain:[[[.55,.22],[1,.12],[1,.59],[.79,.59],[.79,.63],[.73,.63],[.73,.57],[.55,.57]]],sky:[rect(.61,.07,.3,.14)],steam:[.23,.72]},
    noon:{rain:[[[.52,.10],[1,.03],[1,.62],[.75,.62],[.75,.60],[.52,.60]]],sky:[rect(.61,.06,.27,.18)],steam:[.25,.665]},
    afternoon:{rain:[rect(.25,0,.75,.52),rect(.79,.52,.21,.37)],sky:[rect(.35,.03,.52,.20)],river:[rect(.75,.58,.10,.15),rect(.76,.74,.13,.10)],steam:[.44,.825]},
    sunset:{rain:[rect(.27,0,.73,.50),rect(.8,.5,.2,.28)],sky:[rect(.32,.02,.63,.24)],steam:null},
    evening:{rain:[rect(.41,.17,.59,.40)],sky:[rect(.45,.18,.48,.14)],steam:[.28,.68]}
  };
  return Object.freeze({cityId:'taipei',cityName:'臺北',timeZone:'Asia/Taipei',scenes,masks,indexAt,middle,localMinute,create,advance,select,next,hold,live:create,tour,clock});
})();
