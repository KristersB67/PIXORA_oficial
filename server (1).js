// PIXORA: сервер без зависимостей. Запуск: node server.js  (нужен Node.js 16+)
const http=require('http'),fs=require('fs'),path=require('path');
const F=process.env.DATA_FILE||path.join(__dirname,'data.json'),PORT=process.env.PORT||3000;
let db={};try{db=JSON.parse(fs.readFileSync(F,'utf8'))}catch(e){}
const ver={},V=n=>ver[n]||(ver[n]=Date.now()),col=p=>p.split('/')[0];let tm=null;
const save=()=>{clearTimeout(tm);tm=setTimeout(()=>fs.writeFile(F,JSON.stringify(db),()=>{}),300)};
http.createServer((q,r)=>{
 const u=new URL(q.url,'http://x'),send=(c,o,t='application/json')=>{r.writeHead(c,{'Content-Type':t,'Cache-Control':'no-store'});r.end(o)};
 if(u.pathname==='/api/ping')return send(200,'{"ok":1}');
 if(u.pathname==='/api/col'){const n=u.searchParams.get('n')||'',v=+u.searchParams.get('v')||0,cv=V(n);if(v===cv)return send(204,'');
  return send(200,JSON.stringify({v:cv,items:Object.keys(db).filter(k=>k.startsWith(n+'/')).map(k=>db[k])}))}
 if(u.pathname==='/api/doc'){const p=u.searchParams.get('p')||'';if(!/^[\w\-./]{1,300}$/.test(p)||p.includes('..'))return send(400,'{}');
  if(q.method==='GET')return send(200,JSON.stringify(db[p]===undefined?null:db[p]));
  if(q.method==='DELETE'){delete db[p];ver[col(p)]=V(col(p))+1;save();return send(200,'null')}
  if(q.method==='PUT'){let b='';q.on('data',c=>{b+=c;if(b.length>3e6)q.destroy()});q.on('end',()=>{try{db[p]=JSON.parse(b)}catch(e){return send(400,'{}')}ver[col(p)]=V(col(p))+1;save();send(200,'null')});return}}
 fs.readFile(path.join(__dirname,'index.html'),(e,d)=>e?send(404,'index.html not found','text/plain'):send(200,d,'text/html; charset=utf-8'));
}).listen(PORT,()=>console.log('PIXORA: http://localhost:'+PORT));
