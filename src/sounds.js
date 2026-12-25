/* The sound outside each window: rain, water, waves, wind, birds, crickets, a distant street.
   Everything is made here from noise and simple tones, so nothing is downloaded or borrowed.
   The left window is heard a little to the left, the right one a little to the right. */
globalThis.Surround=(()=>{
 const RATE=24000,JOIN=1.5,LOUD=.08,SECONDS={rain:9,water:13,waves:23,wind:17,birds:29,crickets:11,street:19},KINDS=Object.keys(SECONDS);
 // What can be heard, from 0 to 1. effect is the weather on screen; t is the real temperature, if known.
 function mix(scene,effect='cloud',t=null){
  const level=Object.fromEntries(KINDS.map(k=>[k,0])),night=scene.light==='night',indoors=scene.kind==='window',wet=effect==='rain',snow=effect==='snow';
  const water=scene.kind==='river'||Boolean(scene.water);
  if(wet)level.rain=indoors?.8:1;
  if(scene.sound==='waves')level.waves=.9;else if(water&&!indoors)level.water=wet?.35:.6;
  level.wind=snow?.5:effect==='fog'?.2:wet?.12:scene.kind==='open'||water?.18:.06;
  if(!wet&&!snow){
   if(['dawn','morning'].includes(scene.light))level.birds=indoors?.25:.45;
   // Crickets sing on warm nights only.
   if(night&&(t===null||t>=16)&&!indoors)level.crickets=.3;
  }
  if(['awning','arcade'].includes(scene.kind))level.street=night?.3:.55;else if(indoors)level.street=.3;else if(!water)level.street=.2;
  if(snow)level.street*=.4;
  return {level,muffled:indoors};
 }

 function noise(seed){let s=seed>>>0;return ()=>((s=(s*1664525+1013904223)>>>0)/2147483648)-1;}
 const smooth=(rate,hz)=>{const a=1-Math.exp(-2*Math.PI*hz/rate);let y=0;return x=>y+=a*(x-y);};
 // A short tone gliding between two pitches, added around the end of the loop.
 function tone(out,rate,at,length,from,to,loud,shape=p=>Math.sin(Math.PI*p)){
  const n=Math.floor(length*rate),start=Math.floor(at*rate);let phase=0;
  for(let i=0;i<n;i++){const p=i/n;phase+=2*Math.PI*(from+(to-from)*p)/rate;out[(start+i)%out.length]+=Math.sin(phase)*loud*shape(p);}
 }
 const PAINT={
  rain(rate,seconds,white){const low=smooth(rate,500),top=smooth(rate,4200),soft=smooth(rate,4200),slow=smooth(rate,.5);return ()=>{const x=white(),y=soft(top(x-low(x)));return y*(1+6*slow(white()));};},
  water(rate,seconds,white){const a=smooth(rate,650),c=smooth(rate,800),b=smooth(rate,160),slow=smooth(rate,.7);return ()=>{const x=c(a(white()));return (x-b(x))*(.7+18*Math.abs(slow(white())));};},
  waves(rate,seconds,white){const deep=smooth(rate,260),mid=smooth(rate,1500),swell=p=>p<.28?(p/.28)**2:Math.exp(-(p-.28)*4.2)-Math.exp(-3.03)*(p-.28)/.72;
   return i=>{const t=i/rate/seconds,x=white(),e=Math.max(.08,swell(t*2%1)*(t%1<.5?1:.75));return deep(x)*2.2*(.35+.65*e)+mid(x)*e*e*1.6;};},
  wind(rate,seconds,white){const a=smooth(rate,480),b=smooth(rate,170),c=smooth(rate,480),slow=smooth(rate,.25);return ()=>{const x=c(a(white()));return (x-b(x))*(.5+30*Math.abs(slow(white())));};},
  street(rate,seconds,white){const a=smooth(rate,300),b=smooth(rate,300),c=smooth(rate,55),slow=smooth(rate,.2);return ()=>{const x=b(a(white()));return (x-c(x))*(.8+22*Math.abs(slow(white())));};}
 };
 const EXTRA={
  rain(out,rate,seconds,r){for(let i=0;i<seconds*38;i++){const f=1500+r()*2600;tone(out,rate,r()*seconds,.006+r()*.012,f,f*.8,.05+r()*.16,p=>(1-p)**2);}},
  water(out,rate,seconds,r){for(let i=0;i<seconds*2.2;i++){const f=330+r()*420;tone(out,rate,r()*seconds,.05+r()*.07,f,f*1.7,.02+r()*.035);}},
  birds(out,rate,seconds,r){for(let call=0;call<9;call++){const at=(call+r()*.7)*seconds/9,f=2500+r()*1900,far=.25+r()*.75,notes=2+Math.floor(r()*4),gap=.11+r()*.09;
   for(let n=0;n<notes;n++){const rise=r()>.45?1.22:.82;tone(out,rate,at+n*gap,.05+r()*.06,f*(1+r()*.12),f*rise,.3*far);}}},
  crickets(out,rate,seconds){for(const [f,every,loud,shift] of [[4150,.55,.3,0],[4480,.6875,.16,.21]])for(let at=shift;at<seconds;at+=every)for(let n=0;n<3;n++)tone(out,rate,at+n*.042,.03,f,f,loud);}
 };
 // One seamless loop, evened out to the same loudness.
 function render(kind,rate=RATE){
  const seconds=SECONDS[kind],n=Math.floor(seconds*rate),join=Math.floor(JOIN*rate),out=new Float32Array(n),index=KINDS.indexOf(kind);
  if(PAINT[kind]){
   const next=PAINT[kind](rate,seconds,noise(97+index*7919)),warm=rate;for(let i=0;i<warm;i++)next(n-warm+i);
   // The end runs on over the beginning, so the loop has no seam.
   for(let i=0;i<n+join;i++){const x=next(i);if(i<n)out[i]=i<join?x*Math.sin(Math.PI/2*i/join):x;else out[i-n]+=x*Math.cos(Math.PI/2*(i-n)/join);}
  }
  const scale=(level)=>{let sum=0;for(const x of out)sum+=x*x;const k=level/Math.sqrt(sum/n||1);for(let i=0;i<n;i++)out[i]*=k;};
  if(PAINT[kind])scale(LOUD);const r=noise(31+index*104729);EXTRA[kind]?.(out,rate,seconds,()=>(r()+1)/2);
  if(!PAINT[kind])scale(LOUD*.5);
  let peak=0;for(const x of out)peak=Math.max(peak,Math.abs(x));if(peak>.9)for(let i=0;i<n;i++)out[i]*=.9/peak;
  return out;
 }

 function create({Context=globalThis.AudioContext||globalThis.webkitAudioContext}={}){
  let context=null,master,on=false,volume=.4,held=false,stopTimer;const buffers={},windows=[];
  const glide=(param,value,seconds)=>{const now=context.currentTime;param.cancelScheduledValues(now);param.setTargetAtTime(value,now,seconds/4);};
  function open(){
   if(context||!Context)return Boolean(context);
   try{context=new Context();}catch{return false;}
   master=context.createGain();master.gain.value=0;master.connect(context.destination);return true;
  }
  const resume=()=>context.resume?.()?.catch?.(()=>{});
  function voice(place,kind){
   if(place.voices[kind])return place.voices[kind];
   let buffer=buffers[kind];if(!buffer){const data=render(kind);buffer=buffers[kind]=context.createBuffer(1,data.length,RATE);buffer.getChannelData(0).set(data);}
   const source=context.createBufferSource(),gain=context.createGain();source.buffer=buffer;source.loop=true;gain.gain.value=0;source.connect(gain).connect(place.filter);
   // Two windows with the same rain must not sound like one.
   source.start(0,place.index*SECONDS[kind]*.43);return place.voices[kind]=gain;
  }
  function apply(place){
   if(!on||!place?.wanted)return;
   if(!place.filter){place.filter=context.createBiquadFilter();place.filter.type='lowpass';place.pan=context.createStereoPanner?.();(place.pan?place.filter.connect(place.pan):place.filter).connect(master);}
   glide(place.filter.frequency,place.wanted.muffled?1300:11000,2);if(place.pan)glide(place.pan.pan,place.side,1);
   for(const kind of KINDS)if(place.wanted.level[kind]>0||place.voices[kind])glide(voice(place,kind).gain,place.wanted.level[kind],3);
  }
  // side: -1 left, 0 middle, 1 right.
  function hear(index,wanted,side=0){
   const place=windows[index]??={index,voices:{},key:''},key=JSON.stringify([wanted,side]);if(place.key===key)return;
   place.key=key;place.wanted=wanted;place.side=side*.45;apply(place);
  }
  function play(){if(!open())return false;clearTimeout(stopTimer);on=true;resume();windows.forEach(apply);glide(master.gain,volume,2);return true;}
  const rest=()=>{clearTimeout(stopTimer);stopTimer=setTimeout(()=>{if(!on&&!held)context.suspend?.()?.catch?.(()=>{});},4500);};
  function stop(){if(!on)return;on=false;glide(master.gain,0,1.5);rest();}
  // A timer that will ring keeps the sound engine awake from the click that started it.
  function hold(value){if(value===held)return;if(value&&!open())return;held=value;if(held)resume();else if(context&&!on)rest();}
  function chime(){
   if(!open())return;resume();const now=context.currentTime+.05;
   for(const [i,f] of [523.25,783.99,1046.5].entries()){const o=context.createOscillator(),g=context.createGain(),at=now+i*.35;o.frequency.value=f;g.gain.setValueAtTime(0,at);g.gain.linearRampToValueAtTime(.13/(i+1),at+.02);g.gain.exponentialRampToValueAtTime(.0001,at+3.5);o.connect(g).connect(context.destination);o.start(at);o.stop(at+3.6);}
  }
  // One firework far away: a soft low thud, only while the sound outside is on.
  function thud(side=0,strength=1){
   if(!on||!context)return;const now=context.currentTime+.02,source=context.createBufferSource(),low=context.createBiquadFilter(),gain=context.createGain(),pan=context.createStereoPanner?.();
   let buffer=buffers.thud;if(!buffer){const data=render('wind');buffer=buffers.thud=context.createBuffer(1,data.length,RATE);buffer.getChannelData(0).set(data);}
   source.buffer=buffer;low.type='lowpass';low.frequency.setValueAtTime(420,now);low.frequency.exponentialRampToValueAtTime(70,now+.8);gain.gain.setValueAtTime(.0001,now);gain.gain.exponentialRampToValueAtTime(2.2*strength,now+.03);gain.gain.exponentialRampToValueAtTime(.0001,now+1.3);
   source.connect(low).connect(gain);if(pan){pan.pan.value=side*.4;gain.connect(pan).connect(master);}else gain.connect(master);source.start(now,strength*3%1);source.stop(now+1.4);
  }
  globalThis.document?.addEventListener?.('visibilitychange',()=>{if(context&&(on||held)&&!document.hidden)resume();});
  return {play,stop,hear,hold,chime,thud,isPlaying:()=>on,setVolume(value){volume=Math.max(0,Math.min(1,value));if(on)glide(master.gain,volume,.4);}};
 }
 return Object.freeze({KINDS,RATE,mix,render,create});
})();
