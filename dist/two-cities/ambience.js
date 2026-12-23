/* Optional background music: two suites, each played in this order and then again from its first song.
   The homecoming suite is the default and never mixes with the other one.
   Nothing downloads until play. To add a song, put the file in assets/music and name it here.
   gain evens out loudness (1 is the level of the first two songs; gain × peak × 0.6 stays below 1). */
globalThis.Ambience=(()=>{
 // The suite: old Taiwanese tunes, arranged for this site and played on CC0 instrument samples. lap is its short hand-over in seconds.
 const suite=(name,file,gain,by)=>({set:'home',name,file:`assets/music/${file}.mp3`,gain,lap:3,by:by+'，Quiet Hours 編曲',license:'樂器取樣 CC0 1.0',source:'https://github.com/sgossner/VSCO-2-CE'});
 const suites={home:'回家組曲',second:'組曲 2'};
 const tracks={
  wang:suite('望春風','wang-chun-feng',1.13,'鄧雨賢 作曲'),
  moli:suite('六月茉莉','liu-yue-mo-li',1.08,'台灣民謠'),
  siji:suite('四季紅','si-ji-hong',1.12,'鄧雨賢 作曲'),
  yuye:suite('雨夜花','yu-ye-hua',1.29,'鄧雨賢 作曲'),
  yueye:suite('月夜愁','yue-ye-chou',1.12,'鄧雨賢 作曲'),
  manmian:suite('滿面春風','man-mian-chun-feng',1.11,'鄧雨賢 作曲'),
  bahtsang:suite('燒肉粽','shao-rou-zong',1.2,'張邱東松 作曲'),
  dusk:{name:'Returning at Dusk',file:'assets/music/returning-at-dusk.mp3',gain:.9},
  threshold:{name:'Stillness at the Threshold',file:'assets/music/stillness-at-the-threshold.mp3',gain:.86},
  ajar:{name:'The Door Left Ajar',file:'assets/music/the-door-left-ajar.mp3',gain:.87},
  paris:{name:'Afternoon by the Seine',file:'assets/music/paris-afternoon-seine.mp3',gain:1},
  taipei:{name:'淡水河岸的暮色',file:'assets/music/taipei-riverside-dusk.mp3',gain:1},
  morning:{name:'Morning',file:'assets/music/morning.mp3',gain:2,by:'Kevin MacLeod',license:'CC BY 4.0',source:'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN2300003'},
  evening:{name:'Evening',file:'assets/music/evening.mp3',gain:1.15,by:'Kevin MacLeod',license:'CC BY 4.0',source:'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN2300002'},
  tale:{name:'Midnight Tale',file:'assets/music/midnight-tale.mp3',gain:1.65,by:'Kevin MacLeod',license:'CC BY 4.0',source:'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1900004'},
  gymnopedie:{name:'Gymnopédie No. 1',file:'assets/music/gymnopedie-1.mp3',gain:1.65,by:'Erik Satie 作曲，Kevin MacLeod',license:'CC BY 4.0',source:'https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1100787'},
  nocturne:{name:'Nocturne Op. 9 No. 2',file:'assets/music/nocturne-9-2.mp3',gain:1.7,by:'Frédéric Chopin 作曲，Musopen',license:'CC0 1.0',source:'https://archive.org/details/musopen-chopin'},
  winter:{name:'Winter Blues',file:'assets/music/winter-blues.mp3',gain:1,by:'HoliznaCC0',license:'CC0 1.0',source:'https://opengameart.org/content/sad-lo-fi-lofi-collectioni'}
 };
 // Seconds: fade in, fade out, usual overlap between songs, and how early the next one starts loading.
 const IN=3,OUT=1.6,CROSS=9,AHEAD=40,SUITE='quiet-hours.suite.v1';
 const setOf=track=>tracks[track]?.set||'second';
 // The song after this one in its suite, then its first song again. Without a song: the suite's first.
 function next(track,set=setOf(track)){const list=Object.keys(tracks).filter(t=>setOf(t)===set);return list[(list.indexOf(track)+1)%list.length];}
 const saved=()=>{try{const set=localStorage.getItem(SUITE);return Object.hasOwn(suites,set)?set:'home';}catch{return 'home';}};
 const save=set=>{try{localStorage.setItem(SUITE,set);}catch{}};
 function create({base='',onState=()=>{},newAudio=()=>new Audio(),Context=globalThis.AudioContext||globalThis.webkitAudioContext}={}){
  let context=null,decks=null,active=0,playing=false,volume=.25,token=0,stopTimer,upcoming=null,crossing=false,alone=false,set=saved();
  const lap=deck=>tracks[deck.track].lap??CROSS;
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
    audio.addEventListener('ended',()=>{if(current()&&!crossing)begin(active,upcoming||next(deck.track,set),token);});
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
   deck.heard=true;active=index;upcoming=null;level(deck,volume,fade);report();return true;
  }
  function watch(deck){
   const left=deck.audio.duration-deck.audio.currentTime;if(!(left<AHEAD))return;
   const other=decks[1-active];if(!upcoming){upcoming=next(deck.track,set);other.track=null;level(other,0,.05);load(other,upcoming);other.audio.preload='auto';other.audio.load?.();}
   if(left<lap(deck)&&!crossing&&!alone)cross(deck);
  }
  async function cross(from,time=lap(from),now=false){
   const request=token;crossing=request;
   try{if(await begin(1-active,upcoming,request,time/1.5)){level(from,0,time);setTimeout(()=>{if(decks[active]!==from)from.audio.pause();},time*1200);}}
   catch{if(request!==token)return;alone=true;if(now||from.audio.ended)begin(active,upcoming,request).catch(()=>{playing=false;report(true);});}
   finally{if(crossing===request)crossing=false;}
  }
  // Changing suites while a song plays: blend into the first song of the other suite.
  function choose(id){
   if(!Object.hasOwn(suites,id)||id===set)return;set=id;if(!playing)return;
   token++;const from=decks[active],other=decks[1-active];upcoming=null;level(other,0,.05);
   if(setOf(from.track)===set){other.audio.pause();other.track=null;return;}
   upcoming=next(null,set);if(alone)begin(active,upcoming,token).catch(()=>{playing=false;report(true);});else cross(from,OUT,true);
  }
  async function play(){
   const request=++token;clearTimeout(stopTimer);open();context?.resume?.()?.catch?.(()=>{});playing=true;
   try{await begin(active,setOf(decks[active].track)===set&&decks[active].track||next(null,set),request);}
   catch{if(request===token){playing=false;report(true);}}
  }
  function pause(){
   token++;playing=false;report();if(!decks)return;for(const deck of decks)level(deck,0,OUT);
   clearTimeout(stopTimer);stopTimer=setTimeout(()=>{for(const deck of decks)deck.audio.pause();context?.suspend?.()?.catch?.(()=>{});},OUT*1100);
  }
  // Phones stop the sound engine during a call or in the background.
  globalThis.document?.addEventListener?.('visibilitychange',()=>{if(playing&&!document.hidden)context?.resume?.()?.catch?.(()=>{});});
  return {play,pause,choose,isPlaying:()=>playing,setVolume(value){volume=Math.max(0,Math.min(1,value));if(playing&&decks[active].heard)level(decks[active],volume,.4);}};
 }
 return Object.freeze({tracks,suites,next,saved,save,create});
})();
