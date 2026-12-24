/* Windows with a name: whose city it is, and a link that hands your own window to someone.
   Names stay in this browser. In a link they sit after the #, which browsers never send to a server. */
globalThis.WindowNames=(()=>{
 const KEY='quiet-hours.names.v1',MAX=12;
 const clean=value=>typeof value==='string'?[...value.replace(/\p{C}/gu,'').replace(/\s+/g,' ').trim()].slice(0,MAX).join('').trim():'';
 const title=name=>name?(name.endsWith('窗')?name:name+'的窗'):'';
 function load(storage=globalThis.localStorage){const names={};try{for(const [city,name] of Object.entries(JSON.parse(storage.getItem(KEY))||{}))if(Object.hasOwn(CityCatalog,city)&&clean(name))names[city]=clean(name);}catch{}return names;}
 function save(names,storage=globalThis.localStorage){try{storage.setItem(KEY,JSON.stringify(names));}catch{}}
 // The receiver sees the sender's city on the left, and their own on the right when it is known.
 function link(home,{mine,theirs=null,from,meet=null}){const url=new URL(home);url.search='';url.hash='';url.searchParams.set('left',mine);if(theirs&&theirs!==mine)url.searchParams.set('right',theirs);url.hash='from='+encodeURIComponent(clean(from))+(meet?'&meet='+encodeURIComponent(Meeting.pack(meet)):'');return String(url);}
 const sender=hash=>clean(new URLSearchParams((hash||'').replace(/^#/,'')).get('from')||'');
 const meeting=hash=>Meeting.unpack(new URLSearchParams((hash||'').replace(/^#/,'')).get('meet'));
 return Object.freeze({MAX,clean,title,load,save,link,sender,meeting});
})();
