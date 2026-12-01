const http=require('http');
const fs=require('fs');
const path=require('path');
const root=__dirname;
const port=Number(process.env.RC_PREVIEW_PORT)||4173;
const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.json':'application/json; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.avif':'image/avif','.woff2':'font/woff2','.webp':'image/webp'};
http.createServer((req,res)=>{
 let name;try{name=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);}catch{res.writeHead(400).end();return;}
 for(const base of ['/Agency','/Astradale']){
  if(name===base){res.writeHead(302,{Location:base+'/'}).end();return;}
  if(name.startsWith(base+'/')){name=name.slice(base.length);break;}
 }
 const file=path.resolve(root,'.'+(name.endsWith('/')?name+'index.html':name));
 if(!file.startsWith(path.resolve(root)+path.sep)){res.writeHead(403).end();return;}
 fs.readFile(file,(err,data)=>{if(err){fs.readFile(path.join(root,'404.html'),(error,body)=>res.writeHead(404,{'Content-Type':'text/html; charset=utf-8'}).end(error?'Página no encontrada':body));return;}res.writeHead(200,{'Content-Type':types[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'}).end(data);});
}).listen(port,'127.0.0.1',()=>console.log('Rodrigo Cuahonte Agency: http://127.0.0.1:'+port));
