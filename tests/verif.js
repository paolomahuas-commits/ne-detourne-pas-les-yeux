// Vérification complète : un joueur automatique mène la partie de la route jusqu'à chacune des deux fins, avec de vraies captures.
// node tests/verif.js   (code 0 = tout va bien)
const http=require('http'),fs=require('fs'),path=require('path'),{spawn}=require('child_process');
const R=path.resolve(__dirname,'..'),T={'.html':'text/html','.js':'text/javascript','.json':'application/json','.webmanifest':'application/manifest+json','.glb':'model/gltf-binary','.jpg':'image/jpeg','.png':'image/png','.mp3':'audio/mpeg','.woff2':'font/woff2'};
const s=http.createServer((q,r)=>{const f=path.join(R,decodeURIComponent(new URL(q.url,'http://x').pathname));if(!f.startsWith(R+path.sep)||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end()}r.writeHead(200,{'Content-Type':T[path.extname(f)]||'application/octet-stream'});fs.createReadStream(f).pipe(r)});
const joue=(url,fin,graine)=>new Promise(ok=>{const p=spawn('node',[path.join(__dirname,'robot.js'),'zone=route&etape=0','',String(fin),'0',String(graine),'400'],{env:{...process.env,RACINE:url}});let t='';p.stdout.on('data',d=>t+=d);p.stderr.on('data',d=>t+=d);p.on('close',()=>ok(t))});
s.listen(0,'127.0.0.1',async()=>{const url=`http://127.0.0.1:${s.address().port}/`;const E=[[0,'FIN L’aube'],[1,'FIN Un Noël de plus']];let bon=true;
  const L=await Promise.all(E.map(([f])=>joue(url,f,3)));L.forEach((t,i)=>{const r=t.includes(E[i][1])&&!/EXCEPTION|COINCÉ|TROP |DÉPASSÉ|pageerror/.test(t);bon&&=r;const m=t.match(/"total":([\d.]+).*"morts":(\d+)/);console.log(r?'bon   ':'ÉCHEC ',E[i][1],m?`${Math.round(m[1])} s simulées, ${m[2]} capture(s)`:'');if(!r)console.log(t.slice(-1200))});
  console.log(bon?'Tout est bon':'Vérification en échec');s.close();process.exit(bon?0:1)});
