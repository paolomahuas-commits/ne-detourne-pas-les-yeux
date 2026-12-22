// Liaison directe entre deux ordinateurs (WebRTC). Un service public gratuit (PeerJS) ne sert qu'à la mise en relation, à partir d'un code tiré au hasard ;
// ensuite tout passe d'un joueur à l'autre. Secours sans aucun service : deux longs codes à s'échanger. Pour les essais : ?reseau=local (deux onglets).
export const VERSION=8,SITE='https://paolomahuas-commits.github.io/ne-detourne-pas-les-yeux/';
const A='23456789ABCDEFGHJKMNPQRSTVWXYZ',par=new URLSearchParams(location.search);
export const nouveauCode=()=>[...crypto.getRandomValues(new Uint32Array(6))].map(v=>A[v%A.length]).join('');
export const lisCode=t=>{const m=/rejoindre=([^&#\s]+)/.exec(t||'');t=(m?m[1]:t||'').toUpperCase().replace(/[^0-9A-Z]/g,'').replace(/[01OILU]/g,'');return t.length===6?t:null};
const jeton=()=>nouveauCode()+nouveauCode();
const ICE=[{urls:'stun:stun.l.google.com:19302'},{urls:['turn:eu-0.turn.peerjs.com:3478','turn:us-0.turn.peerjs.com:3478'],username:'peerjs',credential:'peerjsp'}];
let lib=null;const peerjs=()=>lib||(lib=new Promise((ok,non)=>{const s=document.createElement('script');s.src='lib/peerjs.min.js';s.onload=()=>ok(window.peerjs.Peer);s.onerror=()=>{lib=null;non(Error('bibliothèque'))};document.head.append(s)}));
const id=c=>'ndply-'+c.toLowerCase();
// options du service : le service public par défaut, ou un serveur d'essai (?serveur=localhost:9000)
const service=()=>{const s=par.get('serveur');if(!s)return{debug:0,config:{iceServers:ICE,sdpSemantics:'unified-plan'}};const[host,port]=s.split(':');return{host,port:+port||9000,path:'/',secure:false,debug:0,config:{iceServers:[]}}};
// ---------------------------------------------------------------- un lien ouvert : envoie(objet), ferme(), surMessage, surFerme
class Lien{constructor(){this.surMessage=null;this.surFerme=null;this.ouvert=true;this.file=[]}
  recoit(t){let o;try{o=typeof t==='string'?JSON.parse(t):t}catch{return}if(this.surMessage)this.surMessage(o);else this.file.push(o)}
  ecoute(f){this.surMessage=f;const L=this.file;this.file=[];for(const o of L)f(o)}
  finit(){if(!this.ouvert)return;this.ouvert=false;this.surFerme?.()}
  retard(){return 0}}
class LienCanal extends Lien{ // canal WebRTC ouvert à la main
  constructor(pc,dc){super();this.pc=pc;this.dc=dc;dc.onmessage=e=>this.recoit(e.data);dc.onclose=()=>this.finit();pc.addEventListener('connectionstatechange',()=>{if(/failed|closed/.test(pc.connectionState))this.finit()})}
  envoie(o){if(this.dc.readyState==='open')try{this.dc.send(JSON.stringify(o))}catch{}}
  retard(){return this.dc.bufferedAmount||0}
  ferme(){this.ouvert=false;try{this.dc.close();this.pc.close()}catch{}}}
class LienPeer extends Lien{
  constructor(c){super();this.c=c;c.on('data',d=>this.recoit(d));c.on('close',()=>this.finit());c.on('error',()=>this.finit());c.peerConnection?.addEventListener('connectionstatechange',()=>{if(c.peerConnection?.connectionState==='failed')this.finit()})}
  envoie(o){try{if(this.c.open)this.c.send(JSON.stringify(o))}catch{}}
  retard(){return this.c.dataChannel?.bufferedAmount||0}
  ferme(){this.ouvert=false;try{this.c.close()}catch{}}}
class LienOnglet extends Lien{ // deux onglets du même navigateur, pour les essais
  constructor(b,moi){super();this.b=b;this.moi=moi;b.addEventListener('message',this.h=e=>{const d=e.data;if(d.de===moi||!this.ouvert)return;if(d.fin)return this.finit();if(d.m)this.recoit(d.m)})}
  envoie(o){if(this.ouvert&&!this.coupe)this.b.postMessage({de:this.moi,m:JSON.stringify(o)})}
  ferme(){if(!this.ouvert)return;this.ouvert=false;this.b.postMessage({de:this.moi,fin:1});this.b.removeEventListener('message',this.h)}}
// ---------------------------------------------------------------- l'hôte attend, l'invité rejoint
// Les deux renvoient {ferme()}. rappels : lien(l) à chaque liaison établie, etat(texte), erreur(nature)
export function heberge(code,r){if(par.get('reseau')==='local'){const b=new BroadcastChannel('ndply-'+code);let l=null;b.addEventListener('message',e=>{if(e.data.cherche){l?.ferme?.call({ouvert:false});b.postMessage({de:'h',trouve:1});l=new LienOnglet(b,'h');r.lien(l)}});r.etat?.('attente');return{ferme(){l?.ferme();b.close()}}}
  let p=null,fini=false,essai=0,t=null;const ouvre=async()=>{let P;try{P=await peerjs()}catch{return r.erreur('service')}if(fini)return;p=new P(id(code),service());const garde=setTimeout(()=>{if(!fini&&!p.open)r.erreur('service')},15000);
      p.on('open',()=>{clearTimeout(garde);essai=0;r.etat?.('attente')});p.on('connection',c=>{c.on('open',()=>{if(!fini)r.lien(new LienPeer(c))})});p.on('disconnected',()=>{if(!fini)t=setTimeout(()=>{if(!fini&&p&&!p.destroyed)p.reconnect()},Math.min(20000,1500*++essai))}); // le lien entre joueurs survit à une coupure du service
      p.on('error',e=>{if(fini)return;if(e.type==='unavailable-id'){clearTimeout(garde);p.destroy();r.erreur('pris')}else if(!p.open&&essai>2||/browser-incompatible|ssl-unavailable|invalid/.test(e.type)){clearTimeout(garde);r.erreur(e.type==='browser-incompatible'?'navigateur':'service')}})};
  ouvre();return{ferme(){fini=true;clearTimeout(t);try{p?.destroy()}catch{}}}}
export function rejoint(code,r){if(par.get('reseau')==='local'){const b=new BroadcastChannel('ndply-'+code);let l=null;const t=setTimeout(()=>r.erreur('introuvable'),4000);b.addEventListener('message',e=>{if(e.data.trouve&&!l){clearTimeout(t);l=new LienOnglet(b,'i'+jeton());r.lien(l)}});b.postMessage({cherche:1});return{ferme(){clearTimeout(t);l?.ferme();b.close()}}}
  let p=null,fini=false,lie=false;(async()=>{let P;try{P=await peerjs()}catch{return r.erreur('service')}if(fini)return;p=new P(service());const garde=setTimeout(()=>{if(!fini&&!lie)r.erreur(p.open?'liaison':'service')},22000);
      p.on('open',()=>{r.etat?.('cherche');const c=p.connect(id(code),{reliable:true,serialization:'raw'});c.on('open',()=>{if(fini)return;lie=true;clearTimeout(garde);r.lien(new LienPeer(c))})});
      p.on('error',e=>{if(fini||lie)return;clearTimeout(garde);r.erreur(e.type==='peer-unavailable'?'introuvable':e.type==='browser-incompatible'?'navigateur':'service')})})();
  return{ferme(){fini=true;try{p?.destroy()}catch{}}}}
// ---------------------------------------------------------------- secours : l'invitation et la réponse tiennent chacune dans un texte à copier
const serre=async t=>{const s=new Blob([t]).stream().pipeThrough(new CompressionStream('deflate-raw')),b=new Uint8Array(await new Response(s).arrayBuffer());return btoa(String.fromCharCode(...b)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const ouvreT=async t=>{const b=Uint8Array.from(atob(t.trim().replace(/\s/g,'').replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));return new Response(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text()};
const complet=pc=>new Promise(r=>{if(pc.iceGatheringState==='complete')return r();const t=setTimeout(r,3500);pc.addEventListener('icegatheringstatechange',()=>{if(pc.iceGatheringState==='complete'){clearTimeout(t);r()}})});
const nouveauPC=()=>new RTCPeerConnection({iceServers:par.has('serveur')?[]:ICE});
export async function invitation(r){const pc=nouveauPC(),dc=pc.createDataChannel('jeu',{ordered:true});dc.onopen=()=>r.lien(new LienCanal(pc,dc));await pc.setLocalDescription(await pc.createOffer());await complet(pc);
  return{texte:'I'+await serre(pc.localDescription.sdp),async accepte(t){t=t.trim();if(t[0]!=='R')throw Error('réponse');await pc.setRemoteDescription({type:'answer',sdp:await ouvreT(t.slice(1))})},ferme(){try{pc.close()}catch{}}}}
export async function repond(t,r){t=t.trim();if(t[0]!=='I')throw Error('invitation');const pc=nouveauPC();pc.ondatachannel=e=>{const dc=e.channel,ok=()=>r.lien(new LienCanal(pc,dc));if(dc.readyState==='open')ok();else dc.onopen=ok};await pc.setRemoteDescription({type:'offer',sdp:await ouvreT(t.slice(1))});await pc.setLocalDescription(await pc.createAnswer());await complet(pc);return{texte:'R'+await serre(pc.localDescription.sdp),ferme(){try{pc.close()}catch{}}}}
