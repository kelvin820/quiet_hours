/* One sentence about the other side: the sky there, what someone is probably doing, and when to call. */
globalThis.FarLine=(()=>{
 const DAY=1440,OPEN=480,CLOSE=1320;
 function sky(minute,rise,set){
  if(rise!==null){if(minute>=rise-60&&minute<rise)return '天快亮了';if(minute>=rise&&minute<rise+60)return '天剛亮';if(minute>=set-45&&minute<set)return '天快黑了';if(minute>=set&&minute<set+60)return '天剛黑';}
  return minute<300?'還是深夜':minute<540?'是清晨':minute<690?'是上午':minute<810?'是中午':minute<1080?'是下午':minute<1320?'是晚上':'夜深了';
 }
 function air(weather){
  if(!weather)return '';const {effect}=WeatherNow.describe(weather.code,weather.day),{t}=weather;
  return effect==='rain'?'在下雨':effect==='snow'?'在下雪':effect==='fog'?'起霧了':t<=5?'只有 '+t+' 度':t>=32?'熱到 '+t+' 度':effect==='sun'?weather.day?'太陽很好':'沒有雲':'';
 }
 const doing=minute=>minute<390?'應該還在睡':minute<510?'大概剛起床':minute>=705&&minute<780?'大概在吃午餐':minute>=1080&&minute<1170?'大概在吃晚餐':minute>=CLOSE?'差不多要睡了':'';
 // The next moment when it is between eight in the morning and ten at night on both sides.
 function call(here,there){
  const fine=m=>(m%=DAY,m>=OPEN&&m<CLOSE);if(fine(here)&&fine(there))return '現在打過去剛好';
  let wait=1;while(wait<DAY&&!(fine(here+wait)&&fine(there+wait)))wait++;if(wait>=DAY)return '';
  if(wait<=360){const hours=Math.ceil(wait/60);return wait<=30?'再半小時打過去剛好':'再'+(hours===2?'兩':['','一','','三','四','五','六'][hours])+'小時打過去剛好';}
  const at=(here+wait)%DAY,hour=Math.ceil(at/60)%24;return '你這裡'+(hour<12?'早上':hour<13?'中午':hour<18?'下午':'晚上')+' '+(hour>12?hour-12:hour)+' 點打過去剛好';
 }
 // here and there are minutes of the day; short leaves out the guess, for narrow windows.
 function say({name,here,there,rise=null,set=null,weather=null,short=false}){
  const first=name+'那邊'+[sky(there,rise,set),air(weather)].filter(Boolean).join('，')+'。',guess=short?'':doing(there),when=here===there?'':call(here,there);
  return first+(guess||when?[guess,when].filter(Boolean).join('，')+'。':'');
 }
 return Object.freeze({say,call,sky});
})();
