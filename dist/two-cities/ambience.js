/* Optional background music: a random song on every visit, each one blending into the next.
   Nothing downloads until play. To add a song, put the file in assets/music and name it here.
   gain evens out loudness (1 is the level of the first two songs; gain × peak × 0.6 stays below 1). */
globalThis.Ambience=(()=>{
 const tracks={
  paris:{name:'Afternoon by the Seine',file:'assets/music/paris-afternoon-seine.mp3',gain:1},
  taipei:{name:'淡水河岸的暮色',file:'assets/music/taipei-riverside-dusk.mp3',gain:1},
  morning:{name:'Morning',file:'assets/music/morning.mp3',gain:2,by:'Kevin MacLeod',license:'CC BY 4.0',source:'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN2300003'},
  evening:{name:'Evening',file:'assets/music/evening.mp3',gain:1.15,by:'Kevin MacLeod',license:'CC BY 4.0',source:'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN2300002'},
  tale:{name:'Midnight Tale',file:'assets/music/midnight-tale.mp3',gain:1.65,by:'Kevin MacLeod',license:'CC BY 4.0',source:'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1900004'},
  gymnopedie:{name:'Gymnopédie No. 1',file:'assets/music/gymnopedie-1.mp3',gain:1.65,by:'Erik Satie 作曲，Kevin MacLeod',license:'CC BY 4.0',source:'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100787'},
  nocturne:{name:'Nocturne Op. 9 No. 2',file:'assets/music/nocturne-9-2.mp3',gain:1.7,by:'Frédéric Chopin 作曲，Musopen',license:'CC0 1.0',source:'https://archive.org/details/musopen-chopin'},
  winter:{name:'Winter Blues',file:'assets/music/winter-blues.mp3',gain:1,by:'HoliznaCC0',license:'CC0 1.0',source:'https://opengameart.org/content/sad-lo-fi-lofi-collectioni'}
 };
 // Seconds: fade in, fade out, overlap between songs, and how early the next one starts loading.
 const IN=3,OUT=1.6,CROSS=9,AHEAD=40,LAST='quiet-hours.last-song.v1';
 function pick(last,random=Math.random){const list=Object.keys(tracks).filter(t=>t!==last);return list[Math.floor(random()*list.length)]||last;}
 const remember=track=>{try{localStorage.setItem(LAST,track);}catch{}},lastSong=()=>{try{return localStorage.getItem(LAST);}catch{return null;}};
 function create({base='',onState=()=>{},random=Math.random,newAudio=()=>new Audio(),Context=globalThis.AudioContext||globalThis.webkitAudioContext}={}){
  let context=null,decks=null,active=0,playing=false,volume=.25,token=0,stopTimer,upcoming=null,crossing=false,alone=false;
  const report=error=>onState({playing,name:decks?.[active].track?tracks[decks[active].track].name:'',error:Boolean(error)});
  // The sound engine moves the volume, so a busy page cannot make a fade step or stall.
  // A new curve always starts from the level that is heard now.
  function level(deck,share,seconds){
   const value=share*(tracks[deck.track]?.gain??1);if(!deck.gain){deck.audio.volume=Math.min(1,value);return;}
   const now=context.currentTime,g=deck.gain.gain;g.cancelScheduledValues(now);g.setTargetAtTime(value,now,seconds/5);
  }
  function open(){
   if(decks)return;try{context=Context?new Context({latencyHint:'playback'}):null;}catch{context=null;}
   decks=[0,1].map(()=>{const audio=newAudio(),deck={audio,gain:null,track:null,heard:false};audio.preload='none';
    if(context){deck.gain=context.createGain();deck.gain.gain.value=0;context.createMediaElementSource(audio).connect(deck.gain).connect(context.destination);}else audio.volume=0;
    const current=()=>playing&&decks[active]===deck;
    audio.addEventListener('timeupdate',()=>{if(current())watch(deck);});
    // The next song could not start by itself: use this player, which may already play.
    audio.addEventListener('ended',()=>{if(current()&&!crossing)begin(active,upcoming||pick(deck.track,random),token);});
    audio.addEventListener('error',()=>{if(!current()||!deck.track)return;playing=false;token++;report(true);});
    // After a gap in the download, come back gently.
    audio.addEventListener('waiting',()=>{if(current()&&deck.heard)level(deck,0,.4);});
    audio.addEventListener('playing',()=>{if(current()&&deck.heard)level(deck,volume,IN);});
    return deck;});
  }
  // Start silently inside the click, and only fade in once enough has been downloaded.
  const ready=audio=>audio.readyState>=4?Promise.resolve():new Promise(done=>{const timer=setTimeout(done,5000);audio.addEventListener('canplaythrough',()=>{clearTimeout(timer);done();},{once:true});});
  function load(deck,track){if(deck.track===track)return;deck.track=track;deck.heard=false;deck.audio.src=base+tracks[track].file;}
  async function begin(index,track,request,fade=IN){
   const deck=decks[index];load(deck,track);if(deck.audio.ended)deck.audio.currentTime=0;
   await deck.audio.play();await ready(deck.audio);if(request!==token){if(!playing)deck.audio.pause();return false;}
   deck.heard=true;active=index;upcoming=null;remember(track);level(deck,volume,fade);report();return true;
  }
  function watch(deck){
   const left=deck.audio.duration-deck.audio.currentTime;if(!(left<AHEAD))return;
   const other=decks[1-active];if(!upcoming){upcoming=pick(deck.track,random);other.track=null;level(other,0,.05);load(other,upcoming);other.audio.preload='auto';other.audio.load?.();}
   if(left<CROSS&&!crossing&&!alone)cross(deck);
  }
  async function cross(from){
   const request=token;crossing=true;
   try{if(await begin(1-active,upcoming,request,CROSS/1.5)){level(from,0,CROSS);setTimeout(()=>{if(decks[active]!==from)from.audio.pause();},CROSS*1200);}}
   catch{alone=true;if(from.audio.ended&&request===token)begin(active,upcoming,request).catch(()=>{playing=false;report(true);});}
   finally{crossing=false;}
  }
  async function play(){
   const request=++token;clearTimeout(stopTimer);open();context?.resume?.()?.catch?.(()=>{});playing=true;
   try{await begin(active,decks[active].track||pick(lastSong(),random),request);}
   catch{if(request===token){playing=false;report(true);}}
  }
  function pause(){
   token++;playing=false;report();if(!decks)return;for(const deck of decks)level(deck,0,OUT);
   clearTimeout(stopTimer);stopTimer=setTimeout(()=>{for(const deck of decks)deck.audio.pause();context?.suspend?.()?.catch?.(()=>{});},OUT*1100);
  }
  // Phones stop the sound engine during a call or in the background.
  globalThis.document?.addEventListener?.('visibilitychange',()=>{if(playing&&!document.hidden)context?.resume?.()?.catch?.(()=>{});});
  return {play,pause,isPlaying:()=>playing,setVolume(value){volume=Math.max(0,Math.min(1,value));if(playing&&decks[active].heard)level(decks[active],volume,.4);}};
 }
 return Object.freeze({tracks,pick,create});
})();
