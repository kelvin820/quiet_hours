/* New Year's Eve, handed from city to city. Everything here follows from the clock alone:
   which cities greet the year next, which window shows its night sky, and the fireworks in it. */
globalThis.NewYear=(()=>{
 const C=CityCatalog,MINUTE=60000,HOUR=60*MINUTE,SETTLE=10*MINUTE,LINGER=30*MINUTE,SHOW=10*60,LIFE=2.8;
 // The painting with the widest view of the night, shown around midnight.
 const NIGHT={paris:'midnight',taipei:'midnight',sf:'midnight',london:'midnight',nyc:'midnight',kyoto:'midnight',venice:'midnight',istanbul:'midnight',sydney:'midnight',shanghai:'midnight',copenhagen:'evening-winter'};
 // Places where the night stays dark: a bell, a fire or the stars instead of fireworks.
 const QUIET={kyoto:'寺院的鐘，慢慢敲了一百零八下',grandcanyon:'峽谷很靜，星星替大家倒數',uyuni:'天上一個新年，水裡也一個',paro:'山裡很靜，爐火還亮著'};
 const formatters={};
 function parts(city,at){const f=formatters[city]??=new Intl.DateTimeFormat('en-GB',{timeZone:C[city].zone,year:'numeric',month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});return Object.fromEntries(f.formatToParts(new Date(at)).map(p=>[p.type,Number(p.value)]));}
 // The moment a year begins in a city.
 const known=new Map();
 function midnight(city,year){
  const key=city+year;if(known.has(key))return known.get(key);const wall=Date.UTC(year,0,1);let at=wall;
  for(let i=0;i<3;i++){const p=parts(city,at);at+=wall-Date.UTC(p.year,p.month-1,p.day,p.hour,p.minute,p.second);}
  known.set(key,at);return at;
 }
 // The year whose beginning is nearest: in December the coming one, in January this one.
 const yearAt=at=>{const d=new Date(at+15*24*HOUR);return d.getUTCFullYear();};
 // Seconds since midnight in this city, negative before it; null outside the hours that matter.
 function since(city,at){const s=(at-midnight(city,yearAt(at)))/1000;return s>=-3600&&s<LINGER/1000?s:null;}
 function scene(city,at){
  const s=since(city,at);if(s===null||s<-SETTLE/1000)return null;
  // A painting made for this night comes first.
  const own=C[city].scenes.findIndex(x=>x.season==='yearend'&&x.light==='night'),index=own<0?C[city].scenes.findIndex(x=>x.id===(NIGHT[city]||'evening')):own;return index<0?null:index;
 }
 function words(city,at){
  const s=since(city,at);if(s===null)return null;const year=yearAt(at);
  if(s<0){const left=Math.ceil(-s);return {title:left>60?'再過 '+Math.ceil(left/60)+' 分鐘，就是 '+year:'再過 '+left+' 秒，就是 '+year,...(left<=10?{big:String(left)}:{})};}
  return {title:QUIET[city]||year+' 的第一個夜晚',...(s<14?{big:String(year),note:C[city].name+'，新年快樂'}:{})};
 }

 // The relay: every midnight on the way around the world, with the cities that share it.
 const routes=new Map();
 function route(year){
  if(routes.has(year))return routes.get(year);const stops=new Map();
  for(const city of Object.keys(C)){const at=midnight(city,year);stops.set(at,[...(stops.get(at)||[]),city]);}
  const list=Object.freeze([...stops].sort((a,b)=>a[0]-b[0]).map(([at,cities])=>Object.freeze({at,cities})));routes.set(year,list);return list;
 }
 // From half a day before the first city until an hour after the last one.
 function relay(at){
  const year=yearAt(at),stops=route(year),first=stops[0].at,last=stops.at(-1).at;if(at<first-12*HOUR||at>=last+HOUR)return null;
  // A stop keeps the window for a quarter of an hour, then the year moves on.
  const next=stops.findIndex(s=>at<s.at),here=stops.findLastIndex(s=>at>=s.at&&at<s.at+15*MINUTE),show=here>=0?here:next>=0?next:stops.length-1;
  return {year,stops,passed:next<0?stops.length:next,next:next<0?null:stops[next],here:here<0?null:stops[here],show:stops[show]};
 }
 const near=at=>{const stops=route(yearAt(at));return at>=stops[0].at-9*24*HOUR&&at<stops.at(-1).at+HOUR;};
 function left(ms){const m=Math.ceil(ms/MINUTE);return m<=1?'不到 1 分':m<60?m+' 分':Math.floor(m/60)+' 小時'+(m%60?' '+m%60+' 分':'');}

 // Fireworks. The same second always looks the same, in the window and on a card.
 const hash=(...n)=>{let h=2166136261;for(const v of n){h^=v+1;h=Math.imul(h,16777619);h^=h>>>13;}h=Math.imul(h^h>>>16,2246822507);return ((h^h>>>13)>>>0)/4294967296;};
 const COLOURS=[[255,205,120],[255,150,120],[255,236,200],[150,205,255],[190,235,190],[245,170,215]];
 // Which parts of a painting are night sky: roofs, leaves and window frames stay in front.
 function sky(image,mask,view,scale=1){
  const w=Math.max(1,Math.round(view.w*scale)),h=Math.max(1,Math.round(view.h*scale)),layer=document.createElement('canvas'),ctx=layer.getContext('2d',{willReadFrequently:true});layer.width=w;layer.height=h;
  const exact=mask.sky.some(p=>p.length>5),trace=list=>{ctx.beginPath();for(const p of list)p.forEach(([x,y],i)=>ctx[i?'lineTo':'moveTo'](x*w,y*h)),ctx.closePath();};
  trace(exact?mask.sky:mask.rain);ctx.save();ctx.clip();ctx.drawImage(image,0,0,w,h);ctx.restore();
  const data=ctx.getImageData(0,0,w,h),d=data.data,found=[];let top=h,bottom=0,area=0;
  for(let i=0;i<d.length;i+=4){
   if(!d[i+3])continue;const r=d[i],g=d[i+1],b=d[i+2],light=.3*r+.59*g+.11*b;
   // Night blue is clearly bluer than it is red; an exact outline needs only the lamps and branches left out.
   const open=exact?Math.min(1,Math.max(0,(b-r+30)/24)):Math.min(1,Math.max(0,(b-r-14)/16))*Math.min(1,Math.max(0,(128-light)/24));d[i+3]*=open;
   if(open>.6){const y=Math.floor(i/4/w);area++;if(y<top)top=y;if(y>bottom)bottom=y;if(area%37===0)found.push([(i/4)%w/w,y/h]);}
  }
  ctx.putImageData(data,0,0);const line=(top+(bottom-top)*.5)/h,high=found.filter(p=>p[1]<=line);
  return {layer,w,h,spots:high.length?high:[],size:Math.min(.24,Math.max(.075,Math.sqrt(area/(w*h))*.42))};
 }
 const every=t=>t<60?.62:t<300?1.5:3.1;
 function shell(ctx,k,start,age,{w,h,spots,size},salt){
  const spot=spots[Math.floor(hash(k,salt,1)*spots.length)],x=spot[0]*w,y=spot[1]*h,colour=COLOURS[Math.floor(hash(k,salt,2)*COLOURS.length)],rise=.55;
  if(age<rise){const p=age/rise,from=y+size*w*2.2,at=from+(y-from)*(1-(1-p)*(1-p));ctx.strokeStyle=`rgba(255,226,170,${.55*p})`;ctx.lineWidth=Math.max(.7,w/900);ctx.beginPath();ctx.moveTo(x,at);ctx.lineTo(x,at+size*w*.18);ctx.stroke();return;}
  const life=(age-rise)/(LIFE-rise),fade=Math.max(0,1-life)**1.5,open=1-(1-Math.min(1,life*1.25))**3,reach=size*w*(.75+hash(k,salt,3)*.6)*open,fall=size*w*.38*life*life,count=64;
  const glow=ctx.createRadialGradient(x,y,0,x,y,reach*1.7+1);glow.addColorStop(0,`rgba(${colour},${.42*fade})`);glow.addColorStop(1,`rgba(${colour},0)`);ctx.fillStyle=glow;ctx.fillRect(x-reach*1.8,y-reach*1.8,reach*3.6,reach*3.6);
  ctx.lineCap='round';
  if(life<.22){const core=ctx.createRadialGradient(x,y,0,x,y,size*w*.34),a=1-life/.22;core.addColorStop(0,`rgba(255,250,235,${a})`);core.addColorStop(1,'rgba(255,250,235,0)');ctx.fillStyle=core;ctx.fillRect(x-size*w*.34,y-size*w*.34,size*w*.68,size*w*.68);}
  for(let i=0;i<count;i++){
   const turn=i/count*6.283+hash(k,i,4)*.12,ring=i%3===0?.55:1,far=reach*ring*(.88+hash(k,i,5)*.2),px=x+Math.cos(turn)*far,py=y+Math.sin(turn)*far+fall,tail=.2+.22*(1-life),twinkle=life>.55?.45+.55*hash(k,i,Math.floor(age*12)):1;
   ctx.strokeStyle=`rgba(${colour},${.8*fade*twinkle})`;ctx.lineWidth=Math.max(1.1,w/430)*(1-.35*life);ctx.beginPath();ctx.moveTo(px-Math.cos(turn)*far*tail,py-Math.sin(turn)*far*tail-fall*.12);ctx.lineTo(px,py);ctx.stroke();
   // A bright head on every spark.
   const dot=Math.max(1.3,w/300)*(1-.3*life);ctx.fillStyle=`rgba(255,246,222,${fade*twinkle})`;ctx.fillRect(px-dot/2,py-dot/2,dot,dot);
  }
 }
 function star(ctx,t,{w,h,spots},salt){const k=Math.floor(t/7),age=t-k*7;if(age>1.1)return;const [sx,sy]=spots[Math.floor(hash(k,salt,6)*spots.length)],p=age/1.1,x=(sx-.05+p*.2)*w,y=(sy+p*.07)*h,g=ctx.createLinearGradient(x,y,x-.09*w,y-.032*h),a=Math.sin(p*Math.PI)*.9;g.addColorStop(0,`rgba(255,250,235,${a})`);g.addColorStop(1,'rgba(255,250,235,0)');ctx.strokeStyle=g;ctx.lineWidth=Math.max(1,w/620);ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-.09*w,y-.032*h);ctx.stroke();}
 // Draws one moment onto a window or a card; found is what sky() returned for that painting.
 function paint(ctx,city,t,found,x,y,w,h){
  if(t<0||t>=SHOW+LIFE||!found.spots.length)return;const salt=[...city].reduce((n,c)=>n*31+c.charCodeAt(0)|0,7)&65535;
  found.draw??=document.createElement('canvas');const layer=found.draw;if(layer.width!==found.w||layer.height!==found.h){layer.width=found.w;layer.height=found.h;}
  const c=layer.getContext('2d');c.globalCompositeOperation='source-over';c.clearRect(0,0,found.w,found.h);
  if(QUIET[city])star(c,t,found,salt);
  else{c.globalCompositeOperation='lighter';const gap=every(t),last=Math.floor(t/gap);for(let k=last;k>=0&&t-k*gap<LIFE;k--)if(k*gap<SHOW)shell(c,k,k*gap,t-k*gap,found,salt);}
  c.globalCompositeOperation='destination-in';c.drawImage(found.layer,0,0);
  ctx.save();ctx.globalCompositeOperation='screen';ctx.drawImage(layer,x,y,w,h);ctx.restore();
 }
 return Object.freeze({midnight,yearAt,since,scene,words,route,relay,near,left,sky,paint,every,QUIET,NIGHT,SHOW});
})();
