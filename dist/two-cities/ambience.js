/* Optional background music for the paired view. Nothing downloads until play. */
globalThis.Ambience=(()=>{
 const tracks={paris:{name:'Afternoon by the Seine',file:'assets/music/paris-afternoon-seine.mp3'},taipei:{name:'淡水河岸的暮色',file:'assets/music/taipei-riverside-dusk.mp3'}};
 // Prefer music from a city on screen; when both or neither have some, take turns daily.
 function pick(cities,day){const shown=cities.filter(c=>tracks[c]),list=shown.length?shown:Object.keys(tracks);return list[day%list.length];}
 function create({base='',onState=()=>{},audio=new Audio()}={}){
  let city=null,playing=false,volume=.25,token=0,timer=null;audio.preload='none';audio.loop=true;audio.volume=0;
  const report=error=>onState({playing,name:city?tracks[city].name:'',error:Boolean(error)});
  function fade(target,ms,done){clearInterval(timer);const from=audio.volume,begin=Date.now();timer=setInterval(()=>{const t=Math.min(1,(Date.now()-begin)/ms);audio.volume=from+(target-from)*t;if(t===1){clearInterval(timer);done?.();}},25);}
  async function play(next){
   const request=++token;if(city!==next){audio.pause();audio.volume=0;audio.src=base+tracks[next].file;city=next;}
   try{await audio.play();}catch{if(request===token){playing=false;report(true);}return;}
   if(request!==token)return;playing=true;report();fade(volume,1000);
  }
  function pause(){token++;playing=false;report();fade(0,400,()=>audio.pause());}
  audio.addEventListener('error',()=>{if(!playing)return;playing=false;report(true);});
  return {play,pause,isPlaying:()=>playing,setVolume(value){volume=Math.max(0,Math.min(1,value));if(playing)fade(volume,150);}};
 }
 return Object.freeze({tracks,pick,create});
})();
