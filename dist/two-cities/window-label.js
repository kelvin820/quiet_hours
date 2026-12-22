/* Chooses readable text over a painting: which ink, and how much soft veil. */
globalThis.WindowLabel=(()=>{
 const linear=Array.from({length:256},(_,i)=>{const v=i/255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4;});
 const DARK=[20,32,29],LIGHT=[244,240,226],CREAM=[255,248,233],INK=[29,43,36],TARGET=4.8,MOST=.72;
 const luminance=(r,g,b)=>.2126*linear[Math.round(r)]+.7152*linear[Math.round(g)]+.0722*linear[Math.round(b)];
 const contrast=(a,b)=>(Math.max(a,b)+.05)/(Math.min(a,b)+.05);
 // The hardest twentieth of the area decides, so a bright cloud or dark roof still reads.
 function hardest(data,veil,alpha,bright){
  const values=[];for(let i=0;i<data.length;i+=4)values.push(luminance(...[0,1,2].map(k=>data[i+k]*(1-alpha)+veil[k]*alpha)));
  values.sort((a,b)=>a-b);return values[Math.min(values.length-1,Math.floor(values.length*(bright?.95:.05)))];
 }
 function needed(data,text,veil,bright){const own=luminance(...text);for(let alpha=0;alpha<MOST;alpha+=.04)if(contrast(own,hardest(data,veil,alpha,bright))>=TARGET)return alpha;return MOST;}
 function choose(data){const cream=needed(data,CREAM,DARK,true),ink=needed(data,INK,LIGHT,false);return ink<cream?{ink:true,veil:ink}:{ink:false,veil:cream};}
 return Object.freeze({choose,contrast,luminance,TARGET});
})();
