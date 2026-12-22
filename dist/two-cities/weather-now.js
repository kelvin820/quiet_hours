/* Current model weather from Open-Meteo; city coordinates, no geolocation. */
globalThis.WeatherNow=(()=>{
 const points={paris:[48.8566,2.3522],taipei:[25.033,121.5654],sf:[37.7749,-122.4194],london:[51.5074,-.1278],nyc:[40.7128,-74.0060],kyoto:[35.02107,135.75385],venice:[45.43713,12.33265],istanbul:[41.01384,28.94966],sydney:[-33.86785,151.20732],shanghai:[31.22222,121.45806]},TTL=900000,MAX_AGE=21600000,inflight=new Map();
 const rainy=new Set([51,53,55,56,57,61,63,65,66,67,80,81,82,95,96,99]),snowy=new Set([71,73,75,77,85,86]);
 // A small local SVG family: rounded silhouettes, warm light and soft blue rain.
 const sun='<circle cx="24" cy="24" r="8" fill="#f7cc76"/><path d="M24 9v-4m0 38v-4M9 24H5m38 0h-4M13.4 13.4l-2.8-2.8m26.8 26.8-2.8-2.8m0-21.2 2.8-2.8M10.6 37.4l2.8-2.8" stroke="#f7cc76"/>';
 const moon='<path d="M31 7a15.4 15.4 0 1 0 10 24 13.5 13.5 0 0 1-10-24Z" fill="#e6dcaa" stroke="#f4eac8"/><path d="M37 6v5m-2.5-2.5h5M43 16v3m-1.5-1.5h3" stroke="#f4eac8"/>';
 const cloud='<path d="M12 32a8 8 0 0 1-1-15.9 10.5 10.5 0 0 1 19.7-1.7A8.9 8.9 0 1 1 36 32Z" fill="#eeeadd" stroke="#b9c7c8"/>';
 const wetCloud='<path d="M12 26a7 7 0 0 1-.7-14 9.4 9.4 0 0 1 17.9-1.4A8 8 0 1 1 35 26Z" fill="#dce4e5" stroke="#a9bec7"/>';
 const rain='<path d="m16 32-2 5m12-5-2 5m12-5-2 5" stroke="#9bd3ed" stroke-width="3"/>';
 const shapes={
  sun,moon,
  'partly-day':'<g transform="translate(18 -2) scale(.65)">'+sun+'</g>'+cloud,
  'partly-night':'<g transform="translate(19 -1) scale(.65)">'+moon+'</g>'+cloud,
  cloud,
  drizzle:wetCloud+'<g fill="#aad8ec" stroke="none"><circle cx="16" cy="33" r="1.8"/><circle cx="25" cy="37" r="1.8"/><circle cx="34" cy="33" r="1.8"/></g>',
  rain:wetCloud+rain,
  thunder:wetCloud+'<path d="m25 28-7 10h6l-2 7 12-14h-8l3-3" fill="#f5ce7b" stroke="#f5ce7b"/><path d="m12 33-2 5m29-5-2 5" stroke="#9bd3ed" stroke-width="3"/>',
  snow:wetCloud+'<path d="M16 31v12m-5.2-9 10.4 6m-10.4 0 10.4-6M34 32v10m-4.3-7.5 8.6 5m-8.6 0 8.6-5" stroke="#c8e8ee"/>',
  fog:cloud+'<path d="M8 38h25m-18 6h25" stroke="#d4dfdc" stroke-width="2.5"/>',
  unavailable:'<path d="M12 32a8 8 0 0 1-1-15.9 10.5 10.5 0 0 1 19.7-1.7A8.9 8.9 0 0 1 42 26" stroke="#cad5d0" stroke-dasharray="3 4" fill="none"/><path d="m29 32 8 8m0-8-8 8" stroke="#cad5d0"/>'
 };
 function icon(name){const key=Object.hasOwn(shapes,name)?name:'unavailable';return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="none" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false" data-icon="'+key+'">'+shapes[key]+'</svg>';}
 function describe(code,isDay=true){
  if(code===0)return {effect:'sun',label:isDay?'晴天':'晴夜',icon:isDay?'sun':'moon'};
  if(code===1)return {effect:'sun',label:'大致晴朗',icon:isDay?'partly-day':'partly-night'};
  if(code===2)return {effect:'cloud',label:'多雲',icon:isDay?'partly-day':'partly-night'};
  if(code===3)return {effect:'cloud',label:'陰天',icon:'cloud'};
  if(code===45||code===48)return {effect:'cloud',label:'有霧',icon:'fog'};
  if(snowy.has(code))return {effect:'cloud',label:'下雪',icon:'snow'};
  if(rainy.has(code))return {effect:'rain',label:code>=95?'雷雨':code<60?'細雨':'下雨',icon:code>=95?'thunder':code<60?'drizzle':'rain'};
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
 return Object.freeze({TTL,MAX_AGE,describe,icon,parse,url,load});
})();
