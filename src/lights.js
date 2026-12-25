/* Two people, one lamp each: when one opens the page, a lamp lights in the other's window.
   A link carries a random secret after the #, which browsers never send to a server. From it both
   sides work out the same address (a one-way fingerprint) and the same key. The name and city go to
   the server only encrypted with that key; the server can say when the other side last came. */
globalThis.Lights=(()=>{
 const KEY='quiet-hours.lights.v1',MAX=6,MINUTE=60000,EVERY=5*MINUTE,FORM=/^[\w-]{22}$/,PAD=192,bytes=text=>new TextEncoder().encode(text);
 const pack=data=>btoa(String.fromCharCode(...data)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
 const unpack=text=>Uint8Array.from(atob(text.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
 const supported=()=>Boolean(globalThis.crypto?.subtle&&globalThis.fetch);
 const random=()=>pack(crypto.getRandomValues(new Uint8Array(16)));
 const digest=async(use,secret)=>new Uint8Array(await crypto.subtle.digest('SHA-256',bytes('quiet-hours '+use+' '+secret)));
 const address=async secret=>pack(await digest('address',secret));
 const cipher=async secret=>crypto.subtle.importKey('raw',await digest('card',secret),'AES-GCM',false,['encrypt','decrypt']);
 const clean=card=>({name:WindowNames.clean(card?.name),city:Object.hasOwn(CityCatalog,card?.city)?card.city:null});
 // Always the same length, so the size does not hint at the name.
 async function seal(secret,card){
  const plain=new Uint8Array(PAD).fill(32),iv=crypto.getRandomValues(new Uint8Array(12));plain.set(bytes(JSON.stringify(clean(card))));
  const hidden=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},await cipher(secret),plain));return pack(new Uint8Array([...iv,...hidden]));
 }
 async function open(secret,text){try{const all=unpack(text);return clean(JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:all.slice(0,12)},await cipher(secret),all.slice(12)))));}catch{return null;}}

 // What a link brings: an invitation from someone, or one of your own lamps carried to another browser.
 function parse(hash){
  const values=new URLSearchParams((hash||'').replace(/^#/,'')),secret=values.get('light'),carry=(values.get('carry')||'').split('.');
  if(FORM.test(secret||''))return {kind:'invite',secret};
  if(carry.length===3&&FORM.test(carry[0])&&FORM.test(carry[1])&&/^[ab]$/.test(carry[2]))return {kind:'carry',secret:carry[0],key:carry[1],side:carry[2],city:clean({city:values.get('city')}).city,name:WindowNames.clean(values.get('name')||''),mine:clean({city:values.get('mine')}).city,from:WindowNames.clean(values.get('from')||'')};
  return null;
 }
 // LINE opens links in its own browser, which forgets what is kept; this asks it for the real one.
 const outside=url=>{url.searchParams.set('openExternalBrowser','1');return url;};
 function inviteLink(link,secret){const url=outside(new URL(link));url.hash+='&light='+secret;return String(url);}
 function carryLink(home,l,from=''){const url=outside(new URL(home));url.hash=String(new URLSearchParams({carry:[l.secret,l.key,l.side].join('.'),...(l.city?{city:l.city}:{}),...(l.name?{name:l.name}:{}),...(l.mine?{mine:l.mine}:{}),...(from?{from}:{})}));return String(url);}

 const sameDay=(a,b)=>new Date(a).toDateString()===new Date(b).toDateString();
 // Only ever: here now, today, yesterday. Longer silence is not counted or shown.
 function state(l,now){
  if(!l.joined||l.leaving)return null;const at=new Date(now);
  if(l.here&&now-l.asked<EVERY*2)return {on:true,text:'也在窗邊'};
  if(l.seen&&sameDay(l.seen,now))return {on:false,text:'今天來過'};
  at.setDate(at.getDate()-1);return l.seen&&sameDay(l.seen,at)?{on:false,text:'昨天來過'}:null;
 }

 function create({base='',me=()=>'',onChange=()=>{},storage=globalThis.localStorage}={}){
  const list=()=>{try{const all=JSON.parse(storage.getItem(KEY));return Array.isArray(all)?all.filter(l=>FORM.test(l?.secret||'')&&FORM.test(l.key||'')&&/^[ab]$/.test(l.side)).map(l=>({...l,...clean(l),mine:clean({city:l.mine}).city})):[];}catch{return [];}};
  const save=all=>{try{storage.setItem(KEY,JSON.stringify(all));}catch{}};
  // Another tab may have changed the list while we waited, so every change starts from what is stored.
  const patch=(secret,change)=>save(list().map(l=>l.secret===secret?{...l,...change}:l)),drop=secret=>save(list().filter(l=>l.secret!==secret)),find=secret=>list().find(l=>l.secret===secret)||null;
  async function ask(l,what){
   const mine=JSON.stringify([me(),l.mine]),card=what!=='leave'&&(l.sent!==mine||what!=='visit')?await seal(l.secret,{name:me(),city:l.mine}):undefined;
   let status=0,body=null;try{const reply=await fetch(base+'api/lights',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({do:what,id:await address(l.secret),key:l.key,...(card?{card}:{})}),signal:AbortSignal.timeout(6000)});status=reply.status;body=await reply.json();}catch{}
   return {status,body,...(card?{sent:mine}:{})};
  }
  async function take(l,reply){
   const {body,sent}=reply,theirs=body.card?await open(l.secret,body.card):null,before=find(l.secret);if(!before)return null;
   patch(l.secret,{made:true,joined:body.joined===true,here:body.here===true,seen:Number(body.seen)||null,asked:Date.now(),...(sent?{sent}:{}),...(theirs?{name:theirs.name||before.name,city:theirs.city||before.city}:{})});
   return find(l.secret);
  }
  // One quiet round: say we are here, hear whether they are.
  let busy=null,again=false,last=0;
  async function round(){
   const news=[];last=Date.now();
   await Promise.all(list().map(async l=>{
    if(l.leaving){const {status}=await ask(l,'leave');if(status===200||status===404)drop(l.secret);return;}
    const reply=await ask(l,l.made?'visit':l.side==='a'?'invite':'join');
    if(reply.status===404||reply.status===409){const now=find(l.secret);if(now&&!now.leaving){drop(l.secret);if(l.joined)news.push({kind:'gone',light:l});}return;}
    if(reply.status!==200)return;const now=await take(l,reply);if(now?.joined&&!l.joined&&!now.leaving)news.push({kind:'joined',light:now});
    else if(now?.joined&&!now.leaving&&l.city&&now.city!==l.city)news.push({kind:'moved',light:now,before:l.city});
   }));
   onChange(news);
  }
  // Asked during a round, another one follows, so a new lamp never waits for the next beat.
  function refresh(){again=true;return busy??=(async()=>{while(again){again=false;await round();}})().finally(()=>{busy=null;});}
  return {
   list:()=>list().filter(l=>!l.leaving),has:secret=>list().some(l=>l.secret===secret&&!l.leaving),full:()=>list().filter(l=>!l.leaving).length>=MAX,refresh,
   // Called when the page comes back into view; asks again only after a minute.
   returned(){if(Date.now()-last>=MINUTE)return refresh();},
   // The link must be ready at once: phones only share during the tap itself.
   invite(mine){const l={secret:random(),key:random(),side:'a',mine,at:Date.now()};save([...list(),l]);return l;},
   async join({secret,name,city},mine){
    // Kept before asking: if the answer gets lost, the next round asks again with the same key.
    const l={secret,key:random(),side:'b',mine,name,city};save([...list(),l]);const reply=await ask(l,'join');
    if(reply.status===409||reply.status===404||reply.status===400){drop(secret);return reply.status===409?'taken':'gone';}
    if(reply.status!==200)return 'later';
    await take(l,reply);onChange([]);return 'ok';
   },
   carry({secret,key,side,name,city,mine}){save([...list().filter(l=>l.secret!==secret),{secret,key,side,name,city,mine,made:true,joined:true}]);return refresh();},
   async leave(secret){const l=find(secret);if(!l)return;patch(secret,{leaving:true});onChange([]);const {status}=await ask(l,'leave');if(status===200||status===404)drop(secret);},
   moved(mine){save(list().map(l=>({...l,mine})));return refresh();}
  };
 }
 return Object.freeze({MAX,EVERY,supported,parse,inviteLink,carryLink,seal,open,address,state,create});
})();
