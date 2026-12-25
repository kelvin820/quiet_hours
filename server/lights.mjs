// Two people's windows: when one opens the page, a lamp lights in the other's.
// Kept for each pair: when either side last came, and a card with a name and a city
// that their browsers encrypt with a key only the two of them hold. No account, no
// address, nothing readable here. Every record deletes itself.
import {createHash} from 'node:crypto';
const DAY=86400000,INVITE=14*86400,KEEP=60*86400,HERE=10*60000,ROUND=15*60000,TOLD=2*DAY,MOST=2048,MINUTE_LIMIT=90;
const OK=/^[\w-]{16,64}$/,CARD=/^[\w-]{1,400}$/,hash=key=>createHash('sha256').update(key).digest('base64url');

export function createLights({store,now=Date.now}){
  // Only "here now" and a time within the last two days, to the quarter hour, are ever told.
  function view(record,other){
    const seen=Number(record[other+'s'])||0,age=now()-seen;
    return {joined:Boolean(record.b),here:Boolean(seen)&&age<HERE,seen:seen&&age<TOLD?Math.floor(seen/ROUND)*ROUND:null,card:record[other+'c']||null};
  }
  const answer=(status,body)=>({status,body}),no=(status,why)=>answer(status,{error:why});
  return async function handle(ask){
    if(!ask||typeof ask!=='object'||!['invite','join','visit','leave'].includes(ask.do)||!OK.test(ask.id)||!OK.test(ask.key)||(ask.card!==undefined&&!CARD.test(ask.card)))return no(400,'bad');
    const {id,card}=ask,key=hash(ask.key),mark=side=>({[side+'s']:String(now()),...(card?{[side+'c']:card}:{})});
    if(ask.do==='invite'){
      if(!await store.claim(id,'a',key,INVITE)&&(await store.read(id)).a!==key)return no(409,'taken');
      await store.write(id,mark('a'));return answer(200,view(await store.read(id),'b'));
    }
    const record=await store.read(id),side=record.a===key?'a':record.b===key?'b':null;
    if(ask.do==='leave'){if(side)await store.remove(id);return answer(200,{left:true});}
    if(!record.a)return no(404,'gone');
    if(ask.do==='join'&&!side){
      // The first person to accept has the other lamp; a forwarded link finds it taken.
      if(record.b||!await store.claim(id,'b',key,KEEP))return no(409,'taken');
      await store.write(id,mark('b'),KEEP);return answer(200,view({...record,b:key},'a'));
    }
    if(!side)return no(404,'gone');
    // The two months start again on each day someone comes. An invitation does not wait longer.
    const day=at=>Math.floor(at/DAY),first=day(now())!==day(Number(record[side+'s'])||0);
    await store.write(id,mark(side),record.b&&first?KEEP:null);
    return answer(200,view(record,side==='a'?'b':'a'));
  };
}

// For work on one computer and for tests. Never used on Vercel, where memory is not shared.
export function memoryStore(now=Date.now){
  const all=new Map(),get=id=>{const e=all.get(id);if(e&&e.until<=now()){all.delete(id);return null;}return e;};
  const open=(id,seconds)=>{let e=get(id);if(!e)all.set(id,e={fields:{},until:now()+KEEP*1000});if(seconds)e.until=now()+seconds*1000;return e;};
  return {all,
    async read(id){return {...get(id)?.fields};},
    async claim(id,field,value,seconds){if(get(id)?.fields[field])return false;open(id,seconds).fields[field]=value;return true;},
    async write(id,fields,seconds=null){Object.assign(open(id,seconds).fields,fields);},
    async remove(id){all.delete(id);}};
}
// Redis over HTTP (Upstash). The address and token come from the Vercel project's settings.
export function redisStore({url,token,fetch=globalThis.fetch}){
  async function run(...commands){
    const reply=await fetch(url.replace(/\/$/,'')+'/multi-exec',{method:'POST',headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},body:JSON.stringify(commands),signal:AbortSignal.timeout(4000)});
    const rows=await reply.json().catch(()=>null);if(!reply.ok||!Array.isArray(rows)||rows.some(r=>r.error))throw Error('Store unavailable: '+reply.status);
    return rows.map(r=>r.result);
  }
  const name=id=>'light:'+id,life=(id,seconds)=>seconds?['EXPIRE',name(id),seconds]:['EXPIRE',name(id),KEEP,'NX'];
  return {
    async read(id){const [flat]=await run(['HGETALL',name(id)]);if(!Array.isArray(flat))return flat||{};const record={};for(let i=0;i<flat.length;i+=2)record[flat[i]]=flat[i+1];return record;},
    // Never without an end, even when a visit crosses with the other side leaving.
    async claim(id,field,value,seconds){return (await run(['HSETNX',name(id),field,value],['EXPIRE',name(id),seconds,...(field==='a'?['NX']:[])]))[0]===1;},
    async write(id,fields,seconds=null){await run(['HSET',name(id),...Object.entries(fields).flat()],life(id,seconds));},
    async remove(id){await run(['DEL',name(id)]);}};
}
export function storeFrom(env){
  const url=env.KV_REST_API_URL||env.UPSTASH_REDIS_REST_URL,token=env.KV_REST_API_TOKEN||env.UPSTASH_REDIS_REST_TOKEN;
  return url&&token?redisStore({url,token}):env.VERCEL?null:memoryStore();
}

async function readBody(req){let size=0;const parts=[];for await(const part of req){size+=part.length;if(size>MOST)return null;parts.push(part);}try{return JSON.parse(Buffer.concat(parts).toString('utf8'));}catch{return null;}}
export function lightsRoute({store,now=Date.now}){
  const handle=store&&createLights({store,now});let minute=0,counts=new Map();
  // Slows down guessing. Addresses stay in memory for a minute and are never written.
  function tooMany(req){const m=Math.floor(now()/60000);if(m!==minute){minute=m;counts=new Map();}const who=String(req.headers['x-forwarded-for']||req.socket?.remoteAddress).split(',')[0],n=(counts.get(who)||0)+1;counts.set(who,n);return n>MINUTE_LIMIT;}
  return async function route(req,res){
    const send=(status,body)=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(body));};
    // Other sites cannot send JSON here without asking first, and are never told yes.
    if(req.method!=='POST'||!/^application\/json\b/.test(req.headers['content-type']||''))return send(405,{error:'post'});
    if(!handle)return send(503,{error:'off'});
    if(tooMany(req))return send(429,{error:'slow'});
    try{const {status,body}=await handle(await readBody(req));send(status,body);}
    catch(error){console.error('lights:',error.message);send(503,{error:'off'});}
  };
}
