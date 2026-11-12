const http=require('http'),fs=require('fs'),path=require('path');
const root=__dirname;
const mime={'.js':'text/javascript; charset=utf-8','.html':'text/html; charset=utf-8','.png':'image/png','.css':'text/css; charset=utf-8','.md':'text/plain; charset=utf-8','.txt':'text/plain; charset=utf-8'};
http.createServer((req,res)=>{
 let name;
 try{name=decodeURIComponent(new URL(req.url,'http://localhost').pathname)}catch{res.writeHead(400);return res.end()}
 if(name==='/')name='/index.html';
 const file=path.resolve(root,'.'+name),relative=path.relative(root,file);
 if(relative.startsWith('..')||path.isAbsolute(relative)||relative.split(path.sep).includes('node_modules')||!mime[path.extname(file)]){res.writeHead(403);return res.end()}
 fs.stat(file,(error,stat)=>{if(error||!stat.isFile()){res.writeHead(404);return res.end()}
 res.writeHead(200,{'Content-Type':mime[path.extname(file)],'Cache-Control':'no-store'});
 fs.createReadStream(file).pipe(res)});
}).listen(4173,'127.0.0.1',()=>console.log('METIS 3D preview: http://127.0.0.1:4173'));
