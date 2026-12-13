/* Shared by the browser and the state-machine checks; no network dependency. */
globalThis.ParisDay = (() => {
  const scenes = [
    {id:'midnight',start:0,end:300,period:'深夜',title:'書房裡，留一盞燈',place:'奧賽博物館 · 塞納河對岸',caption:'翻過最後一頁，河對岸的鐘還醒著。',cat:'炭灰貓在閱讀椅上睡著',light:'night',weather:'cloud',focus:.72,kind:'window'},
    {id:'dawn',start:300,end:420,period:'晨曦',title:'在鐵塔醒來之前',place:'埃菲爾鐵塔 · 公寓窗邊',caption:'窗簾透進第一道光，今天先慢慢開始。',cat:'奶油白貓窩在沙發旁',light:'dawn',weather:'sun',focus:.72,kind:'window'},
    {id:'breakfast',start:420,end:540,period:'早餐',title:'蒙馬特的一杯咖啡',place:'聖心堂 · 街角咖啡店',caption:'咖啡還熱，山丘上的早晨已經開始。',cat:'虎斑貓在椅腳旁看街景',light:'morning',weather:'sun',focus:.64,kind:'awning'},
    {id:'morning',start:540,end:720,period:'上午',title:'廣場邊的一張椅子',place:'協和廣場 · 方尖碑與噴泉',caption:'把腳步放慢，聽噴泉與城市說話。',cat:'黑白貓躺在石沿上',light:'day',weather:'cloud',focus:.66,kind:'open'},
    {id:'noon',start:720,end:840,period:'正午',title:'拱廊下的午餐時間',place:'羅浮宮 · 玻璃金字塔',caption:'走進陰影裡，替午後留一點空白。',cat:'三花貓在鄰座打盹',light:'day',weather:'sun',focus:.66,kind:'arcade'},
    {id:'afternoon',start:840,end:1020,period:'午後',title:'大道旁，讀到一半',place:'香榭麗舍大道 · 凱旋門',caption:'書先停在這一頁，看看窗外經過的人。',cat:'紅棕長毛貓在椅子旁休息',light:'afternoon',weather:'rain',focus:.66,kind:'awning'},
    {id:'sunset',start:1020,end:1140,period:'黃昏',title:'把暮光留給塞納河',place:'巴黎聖母院 · 河岸長椅',caption:'天色慢慢變成玫瑰色，河水接住最後的光。',cat:'銀灰虎斑貓在長椅上看水',light:'sunset',weather:'cloud',focus:.64,kind:'river'},
    {id:'evening',start:1140,end:1440,period:'夜晚',title:'散場以後，還有一杯茶',place:'巴黎歌劇院 · 夜間露臺',caption:'城市亮起燈，今晚再多坐一會兒。',cat:'橘白貓蜷在藤椅上',light:'night',weather:'rain',focus:.66,kind:'awning'}
  ];
  const wrap = minute => ((minute % 1440) + 1440) % 1440;
  const indexAt = minute => scenes.findIndex(s => wrap(minute) >= s.start && wrap(minute) < s.end);
  const middle = index => (scenes[index].start + scenes[index].end) / 2;
  function parisMinute(date = new Date()) {
    const parts = new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/Paris',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(date);
    const n = key => Number(parts.find(p => p.type === key).value);
    return n('hour') * 60 + n('minute') + n('second') / 60;
  }
  function create(minute) { return {minute:wrap(minute),index:indexAt(minute),mode:'live',held:false}; }
  function advance(state,dt,liveMinute) {
    const minute = state.mode === 'live' ? wrap(liveMinute) : wrap(state.minute + dt * (state.mode === 'tour' ? 12 : 1/60));
    return {...state,minute,index:state.held ? state.index : indexAt(minute)};
  }
  function select(state,index) {
    const target = ((index % scenes.length) + scenes.length) % scenes.length;
    return {...state,index:target,minute:middle(target),mode:'preview'};
  }
  function next(state) { return select(state,state.index + 1); }
  function hold(state) { return {...state,held:!state.held,index:state.held ? indexAt(state.minute) : state.index}; }
  function live(minute) { return create(minute); }
  function tour(state) { return {...state,mode:state.mode === 'tour' ? 'preview' : 'tour'}; }
  function clock(minute) { const n=Math.floor(wrap(minute));return `${String(Math.floor(n/60)).padStart(2,'0')}:${String(n%60).padStart(2,'0')}`; }
  return Object.freeze({scenes,indexAt,middle,parisMinute,create,advance,select,next,hold,live,tour,clock});
})();
