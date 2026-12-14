/* Current model weather from Open-Meteo; city coordinates, no geolocation. */
globalThis.WeatherNow=(()=>{
 const points={paris:[48.8566,2.3522],taipei:[25.033,121.5654],sf:[37.7749,-122.4194],london:[51.5074,-.1278],nyc:[40.7128,-74.0060]},TTL=900000,MAX_AGE=21600000,inflight=new Map();
 const rainy=new Set([51,53,55,56,57,61,63,65,66,67,80,81,82,95,96,99]),snowy=new Set([71,73,75,77,85,86]);
 function describe(code,isDay=true){
  if(code===0)return {effect:'sun',label:isDay?'晴天':'晴夜'};
  if(code===1)return {effect:'sun',label:isDay?'大致晴朗':'大致晴朗'};
  if(code===2)return {effect:'cloud',label:'多雲'};if(code===3)return {effect:'cloud',label:'陰天'};
  if(code===45||code===48)return {effect:'cloud',label:'有霧'};
  if(snowy.has(code))return {effect:'cloud',label:'下雪'};
  if(rainy.has(code))return {effect:'rain',label:code>=95?'雷雨':code<60?'細雨':'下雨'};
  throw new TypeError('Unknown weather code');
 }
 function valid(reading,now){return reading&&[reading.temperature,reading.code,reading.observedAt,reading.cloudCover].every(Number.isFinite)&&typeof reading.isDay==='boolean'&&reading.temperature>=-100&&reading.temperature<=70&&reading.cloudCover>=0&&reading.cloudCover<=100&&reading.observedAt<=now+1800000&&now-reading.observedAt<=MAX_AGE;}
 function parse(body,now=Date.now()){
  const c=body?.current;if(!c||![c.time,c.temperature_2m,c.weather_code,c.cloud_cover].every(v=>typeof v==='number'&&Number.isFinite(v))||![0,1].includes(c.is_day))throw new TypeError('Invalid weather response');
  const reading={temperature:c.temperature_2m,code:c.weather_code,cloudCover:c.cloud_cover,isDay:c.is_day===1,observedAt:c.time*1000};
  describe(reading.code,reading.isDay);if(!valid(reading,now))throw new TypeError('Weather response outside valid range');return reading;
 }
 function url(city){if(!points[city])throw new RangeError('Unknown weather city');const [lat,lon]=points[city];return 'https://api.open-meteo.com/v1/forecast?latitude='+lat+'&longitude='+lon+'&current=temperature_2m,weather_code,cloud_cover,is_day&temperature_unit=celsius&timeformat=unixtime&forecast_days=1';}
 async function load(city,{fetcher=globalThis.fetch,storage=globalThis.localStorage,now=()=>Date.now()}={}){
  const endpoint=url(city),key='quiet-hours.weather.v1.'+city;let cached=null;
  try{const value=JSON.parse(storage?.getItem(key));if(valid(value?.reading,now())&&Number.isFinite(value.fetchedAt)&&value.fetchedAt<=now()+300000){describe(value.reading.code,value.reading.isDay);cached=value;}}catch{}
  if(cached&&now()-cached.fetchedAt<TTL&&now()-cached.reading.observedAt<3600000)return {...cached.reading,stale:false};
  if(inflight.has(city))return inflight.get(city);
  const request=(async()=>{let timer;try{
   if(typeof fetcher!=='function')throw new Error('Network unavailable');const controller=new AbortController();timer=setTimeout(()=>controller.abort(),8000);
   const response=await fetcher(endpoint,{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer'});if(!response.ok)throw new Error('Weather HTTP '+response.status);
   const reading=parse(await response.json(),now());try{storage?.setItem(key,JSON.stringify({reading,fetchedAt:now()}));}catch{}
   return {...reading,stale:now()-reading.observedAt>=3600000};
  }catch(error){if(cached&&valid(cached.reading,now()))return {...cached.reading,stale:true};throw error;}finally{clearTimeout(timer);}})();
  inflight.set(city,request);try{return await request;}finally{inflight.delete(city);}
 }
 return Object.freeze({TTL,MAX_AGE,describe,parse,url,load});
})();
