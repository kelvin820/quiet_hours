// Two people's lamps: the server's rules, the encrypted card, and two browsers meeting.
import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {createLights,lightsRoute,memoryStore,redisStore,storeFrom} from '../server/lights.mjs';
await import('../dist/two-cities/city-catalog.js');await import('../src/names.js');await import('../src/lights.js');
const HOUR=3600000,DAY=24*HOUR,ID='i'.repeat(43),A='a'.repeat(22),B='b'.repeat(22),X='x'.repeat(22);
function world(at='2026-12-24T09:07:00Z'){let now=Date.parse(at);const clock=()=>now,store=memoryStore(clock),handle=createLights({store,now:clock});return {store,clock,pass:ms=>now+=ms,ask:(what,key,card,id=ID)=>handle({do:what,id,key,...(card?{card}:{})})};}

test('both must agree: an invitation tells nothing until someone accepts, and only one person can',async()=>{
 const w=world();assert.deepEqual((await w.ask('invite',A,'cardA')).body,{joined:false,here:false,seen:null,card:null});assert.equal((await w.ask('visit',B)).status,404);
 const joined=await w.ask('join',B,'cardB');assert.deepEqual([joined.status,joined.body.joined,joined.body.here,joined.body.card],[200,true,true,'cardA']);
 assert.equal((await w.ask('join',X,'cardX')).status,409);assert.equal((await w.ask('visit',X)).status,404);assert.equal((await w.ask('join',B)).status,200);
 const back=await w.ask('visit',A);assert.deepEqual([back.body.joined,back.body.here,back.body.card],[true,true,'cardB']);assert.equal((await w.ask('invite',X)).status,409);assert.equal((await w.ask('join',B,undefined,'n'.repeat(43))).status,404);
});
test('the other side hears here now or a rounded time within two days, never more',async()=>{
 const w=world();await w.ask('invite',A);await w.ask('join',B);w.pass(9*60000);assert.equal((await w.ask('visit',A)).body.here,true);w.pass(2*60000);
 const later=(await w.ask('visit',A)).body;assert.equal(later.here,false);assert.equal(new Date(later.seen).toISOString(),'2026-12-24T09:00:00.000Z');w.pass(2*DAY);assert.equal((await w.ask('visit',A)).body.seen,null);
});
test('either can leave and everything is deleted at once; strangers cannot',async()=>{
 for(const key of [A,B]){const w=world();await w.ask('invite',A);await w.ask('join',B);await w.ask('leave',X);assert.equal(w.store.all.size,1);assert.equal((await w.ask('leave',key)).status,200);assert.equal(w.store.all.size,0);assert.equal((await w.ask('visit',key===A?B:A)).status,404);assert.equal((await w.ask('leave',key)).status,200);}
});
test('invitations end after two weeks; a pair lasts while either comes, and two silent months delete it',async()=>{
 const w=world();await w.ask('invite',A);for(let i=0;i<13;i++){w.pass(DAY);assert.equal((await w.ask('visit',A)).status,200);}w.pass(DAY);assert.equal((await w.ask('join',B)).status,404);
 const p=world();await p.ask('invite',A);await p.ask('join',B);for(let i=0;i<200;i++){p.pass(20*HOUR);assert.equal((await p.ask('visit',A)).status,200);}p.pass(61*DAY);assert.equal((await p.ask('visit',A)).status,404);
 // A visit that crosses with leaving must not bring back a record that lives for ever.
 const c=world();await c.store.write(ID,{as:'1'});c.pass(61*DAY);assert.deepEqual(await c.store.read(ID),{});
});
test('nothing readable is stored: keys are hashed and odd requests are refused',async()=>{
 const w=world();await w.ask('invite',A);assert.ok(!JSON.stringify([...w.store.all]).includes(A));
 const handle=createLights({store:w.store});for(const bad of [null,7,{},{do:'visit'},{do:'steal',id:ID,key:A},{do:'visit',id:'../x',key:A},{do:'visit',id:ID,key:A,card:'<b>'},{do:'visit',id:ID,key:A,card:'c'.repeat(401)}])assert.equal((await handle(bad)).status,400);
});
test('the hosted store speaks Redis, and every write leaves an end date',async()=>{
 const sent=[],store=redisStore({url:'https://store.test/',token:'t',fetch:async(url,o)=>{sent.push([url,JSON.parse(o.body)]);assert.equal(o.headers.Authorization,'Bearer t');return {ok:true,json:async()=>JSON.parse(o.body).map(c=>({result:c[0]==='HGETALL'?['a','1','as','2']:1}))};}});
 assert.deepEqual(await store.read('q'),{a:'1',as:'2'});assert.equal(await store.claim('q','a','k',9),true);await store.write('q',{as:'5',ac:'z'});await store.write('q',{as:'5'},60);await store.remove('q');
 assert.deepEqual(sent.map(s=>s[1]),[[['HGETALL','light:q']],[['HSETNX','light:q','a','k'],['EXPIRE','light:q',9,'NX']],[['HSET','light:q','as','5','ac','z'],['EXPIRE','light:q',5184000,'NX']],[['HSET','light:q','as','5'],['EXPIRE','light:q',60]],[['DEL','light:q']]]);assert.equal(sent[0][0],'https://store.test/multi-exec');
 await assert.rejects(redisStore({url:'https://x.test',token:'t',fetch:async()=>({ok:false,status:401,json:async()=>({error:'no'})})}).read('q'));
 assert.equal(storeFrom({VERCEL:'1'}),null);assert.ok(storeFrom({}).all);assert.equal(storeFrom({VERCEL:'1',KV_REST_API_URL:'https://x',KV_REST_API_TOKEN:'t'}).all,undefined);
});

const memory=()=>{const kept=new Map();return {getItem:k=>kept.get(k)??null,setItem:(k,v)=>kept.set(k,v),kept};};
async function serve(store,use){const route=lightsRoute({store}),seen=[],server=http.createServer((req,res)=>{seen.push(req.url);route(req,res);});await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+'/';try{await use(base,seen);}finally{server.closeAllConnections();server.close();}}
test('the route takes only JSON posts, is never cached, and says so when there is no store',async()=>{
 await serve(null,async base=>{const get=await fetch(base+'api/lights');assert.equal(get.status,405);assert.equal(get.headers.get('cache-control'),'no-store');assert.equal((await fetch(base+'api/lights',{method:'POST',body:'{}'})).status,405);assert.equal((await fetch(base+'api/lights',{method:'POST',headers:{'content-type':'application/json'},body:'{}'})).status,503);});
 await serve(memoryStore(),async base=>{const post=body=>fetch(base+'api/lights',{method:'POST',headers:{'content-type':'application/json'},body});assert.equal((await post('{nope')).status,400);assert.equal((await post('"'+'x'.repeat(3000)+'"')).status,400);let last;for(let i=0;i<95;i++)last=(await post('{}')).status;assert.equal(last,429);});
});
test('two browsers meet: names and cities cross encrypted, follow changes, and leaving is told once',async()=>{
 const store=memoryStore();await serve(store,async base=>{
  let nameA='女兒',nameB='';const newsA=[],newsB=[],keepB=memory(),a=Lights.create({base,me:()=>nameA,onChange:n=>newsA.push(...n),storage:memory()}),b=Lights.create({base,me:()=>nameB,onChange:n=>newsB.push(...n),storage:keepB});
  const lamp=a.invite('london'),link=new URL(Lights.inviteLink(WindowNames.link('https://x.test/',{mine:'london',from:nameA}),lamp.secret));assert.ok(!link.search.includes(lamp.secret));assert.equal(WindowNames.sender(link.hash),'女兒');assert.equal(link.searchParams.get('openExternalBrowser'),'1');
  const got=Lights.parse(link.hash);assert.deepEqual(got,{kind:'invite',secret:lamp.secret});await a.refresh();assert.equal(a.list()[0].joined,false);assert.equal(Lights.state(a.list()[0],Date.now()),null);
  assert.equal(await b.join({...got,name:'女兒',city:'london'},'taipei'),'ok');assert.equal(Lights.state(b.list()[0],Date.now()).text,'也在窗邊');await a.refresh();assert.deepEqual([newsA[0].kind,newsA[0].light.city,newsA[0].light.name],['joined','taipei','']);
  nameB='媽媽';await b.refresh();await a.refresh();assert.equal(a.list()[0].name,'媽媽');await a.moved('paris');await b.refresh();assert.equal(b.list()[0].city,'paris');assert.equal(newsA.length,1);assert.deepEqual([newsB.length,newsB[0].kind,newsB[0].before,newsB[0].light.city],[1,'moved','london','paris']);
  const kept=JSON.stringify([...store.all]);for(const plain of ['女兒','媽媽','taipei','london','paris',lamp.secret,lamp.key])assert.ok(!kept.includes(plain),plain);
  // The same lamp in another of your own browsers.
  const c=Lights.create({base,me:()=>'媽媽',storage:memory()}),moved=Lights.parse(new URL(Lights.carryLink('https://x.test/',b.list()[0],'媽媽')).hash);assert.deepEqual([moved.kind,moved.city,moved.name,moved.mine,moved.from],['carry','paris','女兒','taipei','媽媽']);await c.carry(moved);assert.equal(c.list()[0].joined,true);
  const third=Lights.create({base,me:()=>'誰',storage:memory()});assert.equal(await third.join({...got,name:'女兒',city:'london'},'rio'),'taken');assert.equal(third.list().length,0);
  await a.leave(lamp.secret);assert.equal(store.all.size,0);assert.equal(a.list().length,0);await b.refresh();assert.deepEqual(newsB.map(n=>n.kind),['moved','gone']);assert.equal(b.list().length,0);assert.equal(await third.join({...got,name:'女兒',city:'london'},'rio'),'gone');
 });
});
test('with the server away nothing is lost: invitations, answers and leaving are tried again',async()=>{
 const store=memoryStore(),away='http://127.0.0.1:9/',keepA=memory(),keepB=memory(),make=(base,storage,me)=>Lights.create({base,me:()=>me,storage});
 const lamp=make(away,keepA,'爸').invite('tokyo');await make(away,keepA,'爸').refresh();assert.equal(make(away,keepA,'爸').list().length,1);assert.equal(await make(away,keepB,'我').join({secret:lamp.secret,name:'爸',city:'kyoto'},'taipei'),'later');
 await serve(store,async base=>{const a=make(base,keepA,'爸'),b=make(base,keepB,'我');await a.refresh();await b.refresh();assert.equal(b.list()[0].joined,true);await make(away,keepB,'我').leave(lamp.secret);assert.equal(b.list().length,0);assert.equal(store.all.size,1);await b.refresh();assert.equal(store.all.size,0);});
});
test('a lamp says here now, today or yesterday, and nothing about longer silence',()=>{
 const now=new Date(2026,11,24,8,0).getTime(),say=(extra)=>Lights.state({joined:true,asked:now,...extra},now)?.text??null;
 assert.equal(say({here:true}),'也在窗邊');assert.equal(say({here:true,asked:now-HOUR,seen:now-HOUR}),'今天來過');assert.equal(say({seen:now-10*HOUR}),'昨天來過');assert.equal(say({seen:now-40*HOUR}),null);assert.equal(say({joined:false,here:true}),null);
 for(const bad of ['','#from=x','#light=short','#carry=a.b.c','#light='+'%3Cb%3E'.repeat(6)])assert.equal(Lights.parse(bad),null);
});
test('the longest name fits its card, and a damaged card is ignored',async()=>{
 const secret='s'.repeat(22),name='"'.repeat(12),one=await Lights.seal(secret,{name:'👩‍👧'.repeat(12),city:'copenhagen'}),two=await Lights.seal(secret,{name,city:'rio'});assert.equal(one.length,two.length);assert.ok(one.length<=400);assert.deepEqual(await Lights.open(secret,two),{name,city:'rio'});assert.equal(await Lights.open('t'.repeat(22),two),null);assert.equal(await Lights.open(secret,'zz'),null);
});
