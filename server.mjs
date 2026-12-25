import http from 'node:http';
import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {lightsRoute,storeFrom} from './server/lights.mjs';
// This server also runs in production: Vercel starts it as a Node project.
const root=path.resolve('dist');
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.css':'text/css; charset=utf-8','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.txt':'text/plain; charset=utf-8','.mp3':'audio/mpeg','.ttf':'font/ttf','.webmanifest':'application/manifest+json; charset=utf-8'};
// s-maxage lets Vercel's network keep each file until the next deployment. Browsers
// re-check code every time (a small 304), and reuse artwork for a day.
// A file named after its own content never changes, so browsers may keep it for good.
const EDGE=', s-maxage=31536000',CODE='public, max-age=0, must-revalidate'+EDGE,ART='public, max-age=86400'+EDGE,AUDIO='public, max-age=86400',FOREVER='public, max-age=31536000, immutable',NAMED=/\.[0-9a-f]{10}\.(webp|js|css)$/,CHUNK=1048576;
const lights=lightsRoute({store:storeFrom(process.env)});
async function handler(req,res){
  try{
    let pathname=decodeURIComponent(new URL(req.url,'http://localhost').pathname);if(pathname==='/api/lights')return await lights(req,res);if(pathname.endsWith('/'))pathname+='index.html';
    const file=path.resolve(root,'.'+pathname);if(!file.startsWith(root+path.sep)){res.writeHead(403);res.end();return;}
    const content=await readFile(file),ext=path.extname(file),etag='"'+createHash('sha1').update(content).digest('base64url')+'"';
    const headers={'Content-Type':types[ext]||'application/octet-stream','Cache-Control':NAMED.test(file)?FOREVER:ext==='.mp3'?AUDIO:['.jpg','.png'].includes(ext)?ART:CODE,ETag:etag};
    if((req.headers['if-none-match']||'').split(',').some(tag=>tag.trim().replace(/^W\//,'')===etag)){res.writeHead(304,headers);res.end();return;}
    if(ext==='.mp3'){
      // Safari only plays audio from servers that answer byte ranges.
      headers['Accept-Ranges']='bytes';const range=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range||'');
      if(range&&(range[1]||range[2])){
        const start=range[1]?Number(range[1]):Math.max(0,content.length-Number(range[2])),end=Math.min(range[1]&&range[2]?Number(range[2]):content.length-1,content.length-1,start+CHUNK-1);
        if(start>=content.length||end<start){res.writeHead(416,{'Content-Range':'bytes */'+content.length});res.end();return;}
        res.writeHead(206,{...headers,'Content-Range':'bytes '+start+'-'+end+'/'+content.length,'Content-Length':end-start+1});res.end(req.method==='HEAD'?undefined:content.subarray(start,end+1));return;
      }
    }
    res.writeHead(200,{...headers,'Content-Length':content.length});res.end(req.method==='HEAD'?undefined:content);
  }catch{res.writeHead(404);res.end('Not found');}
}
http.createServer(handler).listen(Number(process.env.PORT)||4173,'0.0.0.0',()=>console.log('Local: http://localhost:'+(process.env.PORT||4173)));
