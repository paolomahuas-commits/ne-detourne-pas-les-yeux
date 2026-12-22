// Banc d'essai du mode à deux : deux pages reliées par un canal local, avancées au même pas, sans attendre le temps réel.
// const {ouvre}=require('./banc_duo');const B=await ouvre({z:'place',e:0,etat:{},rendu:true});B.h, B.i : les pages ; await B.joue(secondes) ; await B.photo('h','nom')
const {chromium}=require('playwright');const RACINE=process.env.RACINE||'http://127.0.0.1:8123/jeu/';
const OUTILS=()=>{const ch=new BroadcastChannel('banc'),mc=new MessageChannel();let r=null;mc.port1.onmessage=()=>r();const cede=()=>new Promise(f=>{r=f;mc.port2.postMessage(0)});const B=window.BANC={t:0,tour:0,vus:{},robot:null,dt:1/30,cede};ch.onmessage=e=>B.vus[e.data[0]]=e.data[1];
  // un pas de jeu, une fois l'autre page arrivée au même point
  B.pas=async()=>{const t0=performance.now();for(;;){await cede();if(B.t<=(B.vus[B.tour]??0)+.1)break;if(performance.now()-t0>55000)throw Error('l’autre page n’avance plus : '+JSON.stringify(B.etat()))}B.t+=B.dt;ch.postMessage([B.tour,B.t])};
  B.fini=()=>ch.postMessage([B.tour,1e9]);
  B.joue=async(s,fin)=>{B.tour++;B.t=0;const T0=performance.now(),bout=v=>{ch.postMessage([B.tour,1e9]);return v};while(B.t<s){if(performance.now()-T0>70000)throw Error('trop long : '+JSON.stringify(B.etat()));await B.pas();if(B.robot)B.robot(B.dt);if(G.mode!=='pause')G.pas(B.dt);if(G.enVoyage)await new Promise(r=>setTimeout(r,1));if(fin&&fin())return bout(true)}return bout(false)};
  B.vise=(x,y,z)=>{const J=G.J,p=J.oeil;J.lacet=Math.atan2(-(x-p.x),-(z-p.z));J.tangage=Math.atan2(y-p.y,Math.hypot(x-p.x,z-p.z))};
  B.met=(x,z,y)=>{const J=G.J;J.p.set(x,y??G.Z.sol(x,z,J.p.y+1),z);J.v.set(0,0,0);J.oeil.set(J.p.x,J.p.y+(J.eye||1.66),J.p.z)};
  // se place devant un objet dont le texte correspond, le vise et agit ; renvoie faux s'il n'est pas utilisable
  B.trouve=re=>G.Z.inter.find(e=>e.on&&(!e.si||e.si())&&re.test(typeof e.txt==='function'?e.txt():e.txt));
  B.devant=(re,d=.9)=>{const e=B.trouve(re);if(!e)return null;const J=G.J,y=J.p.y;for(const k of[d,1.3,1.7])for(let a=0;a<16;a++){const x=e.p.x+Math.cos(a*.3927)*k,z=e.p.z+Math.sin(a*.3927)*k,q=e.p.clone();q.set(x,e.p.y-1,z);G.Z.pousse(q,.27);if(Math.hypot(q.x-x,q.z-z)>.05)continue;J.p.set(x,G.Z.sol(x,z,e.p.y),z);J.v.set(0,0,0);J.maj(.0001);B.vise(e.p.x,e.p.y,e.p.z);J.maj(.0001);if(J.cible===e)return e}return null};
  B.agit=re=>{const e=B.devant(re);if(!e)return false;G.J.agit();return true};
  B.lisA=()=>{if(G.mode==='lecture')G.ui.ferme()};
  B.etat=()=>{const D=G.duo,C=G.Z.col,v=p=>p.toArray().map(q=>+q.toFixed(2)).join(' ');return{z:G.nomZ,mode:G.mode,t:+G.temps.toFixed(1),ep:D?.ep,p:v(G.J.p),K:D&&v(D.K.p),pris:G.J.pris,kpris:D?.K.pris,col:C&&C.etat+' '+v(C.p),but:G.but,fige:G.J.fige,morts:G.morts}}};
exports.ouvre=async(o={})=>{const b=await chromium.launch({args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required','--mute-audio']});const c=await b.newContext({viewport:{width:o.l||(o.rendu?1280:160),height:o.h||(o.rendu?720:90)}});const B={b,c,ko:0};
  for(const n of['h','i']){const p=B[n]=await c.newPage();p.on('pageerror',e=>{B.ko++;console.log(n,'ERREUR',e.stack.slice(0,700))});p.on('console',m=>{if(m.type()==='error'&&!/ERR_|font|Failed to load/.test(m.text())){B.ko++;console.log(n,'·',m.text().slice(0,400))}});await p.addInitScript(OUTILS)}
  const q=`index.html?manuel&test&reseau=local&dpr=1&q=${o.q||'bas'}&langue=${o.langue||'fr'}${o.rendu?'':'&sansrendu'}`;await Promise.all(['h','i'].map(async n=>{await B[n].goto(RACINE+q);await B[n].waitForFunction(()=>window.G&&G.pretJeu,null,{timeout:90000})}));
  const patient=()=>B.tous(()=>{if(G.duo)G.duo.delai=120000});
  B.tous=(f,a)=>Promise.all([B.h.evaluate(f,a),B.i.evaluate(f,a)]);
  await B.h.evaluate(o=>{G.salon.ouvre();G.salon.cree();const r=o.role||'adrien';G.salon.role=r;if(o.z)G.salon.partie={id:'essai',nom:'Essai',duo:1,diff:o.diff||'normale',role:r,z:o.z,e:o.e||0,etat:{yeux:false,...o.etat},duree:0,morts:0,maj:Date.now()}},o);const code=await B.h.evaluate(()=>G.salon.code);
  await B.i.evaluate(c=>{G.salon.ouvre();G.salon.entre(c)},code);await B.h.waitForFunction(()=>G.salon.pret);await B.h.evaluate(d=>{G.salon.vueHote?.();document.getElementById('dDiff').value=d;G.salon.lance()},o.diff||'normale');
  B.joue=(s,f)=>B.tous(`BANC.joue(${s},${f?'()=>('+f+')':'null'})`);
  B.photo=async(n,f)=>{await B[n].evaluate(()=>{G.J.maj(.0001);if(G.duo?.K?.g){G.duo.K.spot.shadow.needsUpdate=true}G.M.rendre(G.Z.scene,G.temps);G.M.rendre(G.Z.scene,G.temps)});await B[n].screenshot({path:f,timeout:60000})};
  await B.h.waitForFunction(()=>G.duo);await B.i.waitForFunction(()=>G.duo);await patient();
  if(!o.attendPas){await B.joue(200,"G.nomZ==='"+(o.z||'route')+"'&&G.mode==='jeu'&&!G.enVoyage&&G.duo.actif||(G.passe=true,false)")}
  B.ferme=()=>b.close();return B};
