// Mode à deux, chacun chez soi. Les deux ordinateurs jouent le même scénario ; ce qui doit être identique est partagé :
//  - une condition (« quand », « jusqua ») remplie chez l'un vaut pour les deux ; « tous » exige les deux joueurs ;
//  - une action (« use ») est arbitrée par l'hôte puis exécutée des deux côtés ;
//  - les bonshommes de neige, le Collecteur, les captures et les énigmes à deux sont calculés chez l'hôte.
import * as T from 'three';
import {tr,langue} from './langue.js';
import {Partenaire} from './partenaire.js';
import {REPLIQUES,TEXTES,FINS,NEUTRES} from './dialogues_duo.js';
export const NOMS={adrien:'Adrien',lucie:'Lucie'},autre=r=>r==='adrien'?'lucie':'adrien';
const hache=s=>{let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return(h>>>0).toString(36)};
const a3=v=>Math.round(v*1000)/1000,a2=v=>Math.round(v*100)/100,V=(x,y,z)=>new T.Vector3(x,y,z),dort=ms=>new Promise(r=>setTimeout(r,ms));
const LIMITE={histoire:75,normale:55,cauchemar:38}; // secondes pour délivrer son partenaire
const ETATS=['absent','pose','script','patrouille','enquete','cherche','poursuite','repu'];
export class Duo{
  constructor(G,{lien,hote,moi,code}){Object.assign(this,{G,hote,moi,lui:autre(moi),code,q:moi==='adrien'?'A':'L',ep:0,te:0,tb:0,tf:40+Math.random()*25,bar:new Set(),plusTard:[],dits:new Set(),perdue:false,mort:false,delai:15000,enRecit:true,vus:'',stat:{env:0,rec:0}});this.G.J.role=moi;this.vide();this.branche(lien);
    this.dernier=performance.now();this.coeur=setInterval(()=>{this.emet({t:'c'});if(!this.perdue&&performance.now()-this.dernier>(this.actif?this.delai:60000))this.perdu()},1000)}
  nom(r=this.lui){return NOMS[r]}
  branche(l){this.lien=l;l.surFerme=()=>this.perdu();l.ecoute(o=>this.recoit(o))}
  emet(o){this.stat.env++;this.lien?.envoie(o)}
  // tout ce qui appartient à un lieu est remis à zéro quand on en change
  vide(){this.recus=new Set();this.drap=new Map();this.miens=new Map();this.cpt={};this.captif={adrien:false,lucie:false};this.uAtt=[];this.eAtt=[];this.sur_={};this.envoyes=[];this.tache=null;this.abriT=0;this.enReprise=false;this.pl=0;this.finL=0;this.pauseFaux=0;const J=this.G.J;J.pris=J.abri=J.lit=false;J.tient='';J.siffle=0;J.grace=0;this.tMarque=0;this.fx=null;this.abriE=null;this.tenu=null;if(this.K)this.K.pris=false}
  // ---------------------------------------------------------------- conditions et actions partagées
  cle(s){const h=hache(s),n=this.cpt[h]=(this.cpt[h]||0)+1;return h+'.'+n}
  // rend une condition commune aux deux joueurs ; tous : il faut qu'elle soit remplie chez les deux au même moment
  partage(k,f,tous){let fait=false;return()=>{if(fait)return true;if(this.recus.has(k)){fait=true;return true}const v=!!f();if(tous){if(v){this.abriT=this.G.temps+.12;this.kAbri=k}if(!!this.miens.get(k)!==v){this.miens.set(k,v);this.emet({t:'f',k,v,ep:this.ep})}if(!v||!this.drap.get(k)||this.captif[this.moi]||this.captif[this.lui])return false}else if(!v)return false;fait=true;this.recus.add(k);this.emet({t:'k',k,ep:this.ep});return true}}
  inscrit(e){for(const m of this.uAtt)if(m.k===e.kd){this.uAtt=this.uAtt.filter(x=>x!==m);this.G.attend(.02).then(()=>this.execute(e,m.q))}}
  // le joueur d'ici agit sur e
  use(e){const G=this.G,r=typeof e.tous==='function'?e.tous():e.tous;if(r){const K=this.K;if(this.captif[this.lui]||Math.hypot(K.p.x-e.p.x,K.p.z-e.p.z)>r||Math.abs(K.p.y-e.p.y)>2.4){if(!(this.tSans>G.temps)){this.tSans=G.temps+4;G.dit_('Pas sans {n}.',{q:this.q,v:{n:this.nom()},d:2.2});this.emet({t:'viens',ep:this.ep});this.tMarque=G.temps+7}this.abriE=e;return}}
    if(e.tenir)return; // énigme à deux : c'est l'appui prolongé qui compte
    if(this.hote){if(e.repos&&e.tDer+e.repos>G.temps)return;e.tDer=G.temps;this.emet({t:'u',k:e.kd,q:this.moi,ep:this.ep});this.execute(e,this.moi)}else if(!(e.att>G.temps)){e.att=G.temps+.7;this.emet({t:'U',k:e.kd,ep:this.ep})}}
  trouve(k){return this.G.Z?.inter.find(e=>e.kd===k)}
  execute(e,q){this.G.acteur=q;try{e.fn(e)}finally{this.G.acteur=null}}
  // événement décidé par l'hôte (énigmes à deux) : exécuté des deux côtés
  sur(n,f){this.sur_[n]=f;const L=this.eAtt.filter(e=>e.n===n);this.eAtt=this.eAtt.filter(e=>e.n!==n);for(const e of L)f(e.v)}
  evt(n,v){if(!this.hote)return;this.emet({t:'e',n,v,ep:this.ep});this.sur_[n]?.(v)}
  // ---------------------------------------------------------------- réception
  recoit(o){this.dernier=performance.now();this.stat.rec++;if(o.ep!==undefined){if(o.ep<this.ep)return;if(o.ep>this.ep){if(o.t!=='m')this.plusTard.push(o);return}}this['r_'+o.t]?.(o)}
  r_k(o){this.recus.add(o.k)}
  r_f(o){this.drap.set(o.k,o.v);if(o.v&&!this.miens.get(o.k)&&!(this.tAtt>this.G.temps)){this.tAtt=this.G.temps+12;this.tMarque=this.G.temps+9;this.G.ui.aide('','{n} vous attend.',5,{n:this.nom()})}}
  // chacun a ses étoiles filantes : celui qui en voit une le dit à l'autre
  voeu(q){this.G.dit_('Une étoile filante. Élise aurait déjà fait son vœu.',{q:q==='adrien'?'A':'L'});if(q===this.moi)this.emet({t:'voeu',ep:this.ep})}
  r_voeu(){this.G.etat.voeu=1;this.voeu(this.lui)}
  r_viens(){this.tMarque=this.G.temps+8;this.G.ui.aide('','{n} vous attend.',5,{n:this.nom()})}
  r_U(o){const e=this.trouve(o.k);if(!e||!e.on||e.pris_>this.G.temps||e.repos&&e.tDer+e.repos>this.G.temps)return;e.tDer=this.G.temps;e.pris_=this.G.temps+.4;this.emet({t:'u',k:o.k,q:this.lui,ep:this.ep});this.execute(e,this.lui)}
  r_u(o){const e=this.trouve(o.k);if(e){e.att=0;this.execute(e,o.q)}else this.uAtt.push(o)}
  r_e(o){if(this.sur_[o.n])this.sur_[o.n](o.v);else this.eAtt.push(o)}
  r_b(o){this.bar.add(o.k)}
  r_m(o){const Z=this.G.Z;if(!Z?.gr||!this.K?.g)return;this.K.tient=o.i;this.K.recoit(o.j,Z);if(this.hote)this.vus=o.v||'';else{if(o.b)for(const b of o.b)Z.bonh[b[0]]?.recoit_(b);if(o.c&&Z.col)Z.col.net=o.c;if(o.p!==undefined)this.tache=o.p}}
  r_av(o){this.G.avertit(this.G.J,o.n)}
  r_siffle(o){const G=this.G,K=this.K;K.siffle=G.temps+2.5;K.bruit=26;G.S.joue('siffle',{p:K.oeil.clone(),v:1.3,ref:5,att:.7,rev:.9,exact:true,r:this.lui==='lucie'?1.16:.94});this.tMarque=G.temps+5}
  r_appel(){const G=this.G;G.S.joue('murmure',{p:this.K.oeil.clone(),v:1.5,ref:4,att:.7});this.tMarque=G.temps+4}
  r_faux(o){this.faux(o)}
  r_sort(o){const G=this.G,Z=G.Z,e=Z?.caches[o.i];if(e){Z.surSortie?.(e);Z.col?.surprend(e,this.K)}}
  r_pris(o){this.surPris(o.q)}
  r_libre(o){this.surLibre(o.q)}
  r_rep(o){this.surReprise(o.n)}
  r_pause(o){const G=this.G;if(o.v)G.pause(true);else if(G.mode==='pause'){G.reprend(true);if(!G.verrou&&!G.sansVerrou&&!G.manette?.actif)G.ui.aide('','Cliquez dans l’image pour reprendre la main',6)}}
  r_recharge(){if(this.hote)this.G.recharge()}
  r_quitte(){if(this.G.mode==='fin'){this.parti=true;return}this.parti=true;this.perdu()}
  r_retour(o){this.ep=o.ep;this.plusTard=[];if(this.G.mode==='pause')this.G.reprend(true)}
  r_diff(o){this.G.opt.diff=o.v}
  r_zone(o){this.zoneAtt=o;this.suit()}
  async suit(){while(this.enRecit||this.G.enVoyage){if(this.mort)return;await dort(30)}const o=this.zoneAtt;if(!o||this.mort)return;this.zoneAtt=null;const G=this.G;for(const k in G.etat)delete G.etat[k];Object.assign(G.etat,o.etat);G.ici=o.ici||0;if(G.mode==='pause'||G.mode==='fin')G.reprend(true);G.ui.montre('fin',false);await G.va_(o.n,o.e,o.o||{})}
  // ---------------------------------------------------------------- changement de lieu, ensemble
  async va(n,e=0,o={}){const G=this.G;if(!this.hote||G.enVoyage)return;this.emet({t:'zone',n,e,o:{sec:o.sec,d:o.d},etat:{...G.etat},ici:G.ici||0});G.ui.montre('fin',false);await G.va_(n,e,o)}
  entreZone(){this.actif=false;this.ep++;this.vide()}
  // les deux ordinateurs s'attendent : personne ne commence avant l'autre
  async barriere(n){const k=this.ep+'/'+n,G=this.G,t0=performance.now();this.emet({t:'b',k});let dit=false;while(!this.bar.has(k)&&!this.mort&&this.libre!==this.ep){await dort(25);if(!dit&&performance.now()-t0>1600){dit=true;G.ui.texte(tr('En attente de {n}…',{n:this.nom()}),'attente')}}if(dit)G.ui.texte('');this.actif=true}
  entre(Z){const G=this.G;this.K.pris=false;this.K.entre(Z);const L=this.plusTard;this.plusTard=[];for(const o of L)this.recoit(o)}
  // l'invité commence à côté de l'hôte, jamais dans un mur
  place(){const G=this.G,J=G.J,Z=G.Z;this.K.recoit([J.p.x,J.p.y,J.p.z,J.lacet,0,0,J.lampe?1:0,0,-1,0,0,0,1],Z);this.K.present=false;if(this.hote||Z.placeDuo)return;const p=J.p.clone(),c=Math.cos(J.lacet),s=Math.sin(J.lacet);for(const[k,b]of[[.95,0],[-.95,0],[.8,.7],[-.8,.7],[0,1.2],[.6,-.8],[-.6,-.8],[.5,0],[-.5,0]]){const q=V(p.x+c*k+s*b,p.y,p.z-s*k+c*b),r=q.clone();Z.pousse(r,.27);if(r.distanceTo(q)>.12||Math.abs(Z.sol(q.x,q.z,p.y)-p.y)>.45||!Z.voit(V(p.x,p.y+1,p.z),V(q.x,p.y+1,q.z)))continue;J.p.set(q.x,Z.sol(q.x,q.z,p.y),q.z);break}}
  // ---------------------------------------------------------------- à chaque pas de temps
  avant(dt){if(this.actif)this.K.maj(dt)}
  apres(dt){if(!this.actif)return;const G=this.G,J=G.J,Z=G.Z,K=this.K,C=Z.col;{const a=this.abriE;if(a&&(!a.on||Math.hypot(a.p.x-J.p.x,a.p.z-J.p.z)>a.r+.9))this.abriE=null}J.abri=this.abriT>G.temps||!!this.abriE;J.tapage=Math.max((J.tapage||0)-dt*4,J.bruit+(J.siffle>G.temps?20:0));this.bruit=Math.max(this.bruit||0,J.bruit);
    // appui prolongé
    const e=this.tenu,t=J.pris?false:J.t.has('KeyE')||J.t.has('Clic');if(J.cible?.tenir&&t&&!J.fige&&!J.cacheE&&G.mode==='jeu')this.tenu=J.cible;if(this.tenu&&(!t||J.fige>0||!this.tenu.on||Math.hypot(this.tenu.p.x-J.p.x,this.tenu.p.z-J.p.z)>this.tenu.r+.7||G.mode!=='jeu')){this.tenu=null}const n=this.tenu;J.tient=n?(n.kt||n.kd):'';if(n&&n.regarde!==false&&(n!==e||!J.regard))J.regard={p:n.p.clone(),v:5};if(!n&&e&&e.regarde!==false)J.regard=null;
    if(this.hote)this.arbitre(dt);
    // jauge de l'appui, ou du temps qui reste au prisonnier
    const pr=n?(n.kt==='libre'?this.pl:typeof this.tache==='number'?this.tache:0):0;G.ui.tenir(n?pr:null);const cap=this.captif[this.moi]?this.moi:this.captif[this.lui]?this.lui:null;G.ui.gel(cap?Math.max(0,this.finL-G.temps)/this.limite:null,cap?tr(cap===this.moi?'Vous êtes un bonhomme de neige. {n} peut encore vous délivrer.':this.lui==='lucie'?'Lucie est prise dans la neige. Délivrez-la vite.':'Adrien est pris dans la neige. Délivrez-le vite.',{n:this.nom()}):'',cap===this.moi&&!G.cri);
    // repère vers l'autre : quand il siffle, quand il est pris, quand il attend, ou avec la touche d'objectif
    const m=this.captif[this.lui]||this.tMarque>G.temps;G.ui.repere(m&&!G.cri&&G.mode==='jeu'&&!(K.pris&&Math.hypot(K.p.x-J.p.x,K.p.z-J.p.z)<4)?V(K.p.x,K.p.y+2.05,K.p.z):null,G.M.cam,Math.hypot(K.p.x-J.p.x,K.p.z-J.p.z),'rep2',this.nom());
    if(J.fige<0)J.fige=0;if(J.abri&&!G._dit&&!(this.tAb>G.temps)){this.tAb=G.temps+9;G.ui.aide('','Attendez {n}.',5,{n:this.nom()});this.tMarque=G.temps+6}
    this.te-=dt;if(this.te<=0){this.te=Math.max(-.02,this.te+.05);if(this.lien.retard()<24000)this.etat()}}
  etat(){const G=this.G,J=G.J,Z=G.Z,f=(J.lampe&&J.pL>.02?1:0)|(J.retient?2:0)|(J.intouchable?4:0)|(J.lit?8:0)|(J.vr>3?32:0)|(J.abri?64:0);const o={t:'m',ep:this.ep,j:[a3(J.p.x),a3(J.p.y),a3(J.p.z),a3(J.lacet),a3(J.tangage),a2(J.yeux),f,a2(this.bruit||0),J.cacheE&&J.sortie==null?Z.caches.indexOf(J.cacheE):-1,a2(J.tc||0),a2(J.vr||0),a2(J.cacheE?0:(J.pL||0)*(J.ka??1)),a2(J.souffle)]};this.bruit=0;if(J.tient)o.i=J.tient;
    if(this.hote){const b=[];Z.bonh.forEach((x,i)=>{if(x.local)return;const s=x.etat_(i),k=s.join();if(this.envoyes[i]!==k){this.envoyes[i]=k;b.push(s)}});if(b.length)o.b=b;if(Z.col)o.c=this.cGel||Z.col.etat_();if(this.tache!==null)o.p=this.tache===true?1:this.tache}
    else{let v='';Z.bonh.forEach((x,i)=>{if(x.vuMoi)v+=(v?',':'')+i});if(v)o.v=v}this.emet(o)}
  vuParLui(i){return(','+this.vus+',').includes(','+i+',')}
  // ---------------------------------------------------------------- hôte : captures, délivrance, faux appels
  capture(j){if(!this.hote||this.enReprise||this.G.enVoyage||this.G.triche||j.pris||j.grace>this.G.temps)return;const q=j===this.G.J?this.moi:this.lui;this.G.morts++;this.G.Z.col?.repus(j);this.emet({t:'pris',q,ep:this.ep});this.surPris(q)}
  arbitre(dt){const G=this.G,J=G.J,K=this.K,Z=G.Z,C=Z.col;this.tb+=dt;const pj=this.captif[this.moi],pk=this.captif[this.lui],cj=pj?J:pk?K:null,au=cj===J?K:J;
    if(cj&&!this.enReprise){if(au.tient==='libre'&&Math.hypot(au.p.x-cj.p.x,au.p.z-cj.p.z)<2.6)this.pl=Math.min(1,this.pl+dt/2.6);else this.pl=Math.max(0,this.pl-dt*.35);if(this.pl>=1){this.pl=0;const q=cj===J?this.moi:this.lui;this.emet({t:'libre',q,ep:this.ep});this.surLibre(q)}else if(pj&&pk)this.reprise('deux');else if(G.temps>this.finL)this.reprise('temps')}
    // le Collecteur imite le sifflet de l'autre pour vous séparer
    if(C&&/^(foret|crypte)$/.test(G.nomZ)&&/patrouille|enquete|cherche/.test(C.etat)&&!cj&&!J.fige&&!J.cacheE&&!K.cacheE&&(this.tf-=dt)<0){this.tf=55+Math.random()*40;const lui=Math.random()<.5,v=lui?K:J,x=lui?J:K,a=Math.atan2(v.p.x-x.p.x,v.p.z-x.p.z)+(Math.random()-.5)*1.2,o={x:v.p.x+Math.sin(a)*14,z:v.p.z+Math.cos(a)*14};if(lui)this.emet({t:'faux',...o,ep:this.ep});else this.faux(o)}}
  faux(o){const G=this.G;G.S.joue('siffle',{p:V(o.x,G.J.p.y+1.7,o.z),v:1.4,ref:5,att:.7,rev:1.6,exact:true,r:(this.lui==='lucie'?1.16:.94)*.93});if(!this.ditFaux){this.ditFaux=true;G.attend(3).then(()=>{this.emet({t:'fauxD',ep:this.ep});this.r_fauxD({moi:1})})}}
  r_fauxD(o){this.G.dit_('Ce n’était pas moi. Je n’ai pas sifflé.',{q:(o.moi?this.lui:this.moi)==='adrien'?'A':'L'})}
  reprise(n){if(this.enReprise)return;this.enReprise=true;this.emet({t:'rep',n,ep:this.ep});this.surReprise(n)}
  // ---------------------------------------------------------------- les deux côtés
  surPris(q){const G=this.G;if(this.captif[q]||this.enReprise)return;this.captif[q]=true;const deja=this.captif[autre(q)];if(!deja){this.limite=LIMITE[G.opt.diff]||55;this.finL=G.temps+this.limite+4;this.pl=0}if(q===this.moi)this.jeSuisPris();else this.luiEstPris(deja)}
  async jeSuisPris(){const G=this.G,J=G.J,Z=G.Z,C=Z.col,ep=this.ep;J.pris=true;G.ui.note(null);if(G.mode==='lecture')G.ui.ferme();if(G.mode==='pause')G.reprend(true);const coupees=[G._dit,...G._dits],finit=()=>{for(const d of coupees.splice(0))d?.r()};G._dits=[];G._dit=null;G.ui.sous('');const lampe=J.lampe,pos=J.p.clone();if(J.cacheE)pos.copy(J.cacheE.dehors);J.fige=2;J.regard=null;let a=J.lacet;
    if(C){if(J.cacheE)a=J.cacheE.ry+Math.PI;else a=Math.atan2(-(C.p.x-J.oeil.x),-(C.p.z-J.oeil.z));
      if(this.hote)this.cGel=C.etat_();const sv={bg:Z.scene.background,h:Z.hemi.userData.i,hi:Z.hemi.intensity,l:Z.lune?.intensity,f:Z.flammes.map(l=>[l,l.userData.i,l.intensity]),c:{etat:C.etat,muet:C.muet,voute:C.voute,tendV:C.tendV,pench:C.pench,haut:C.haut,vis:C.g.visible,p:C.p.clone(),ry:C.ry,chem:C.chem}};G.enCapture=true;G.crie(C,a);J.cacheE=null;J.sortie=null;G.S.joue('cri',{v:1,bus:'mus',exact:true});G.choc('choc1',1,1.5);await G.attend(1.5,true);G.M.fx.noir=0;G.noirV=0;G.S.joue('sourd',{v:.8,bus:'mus'});
      if(ep!==this.ep)return;G.cri=null;G.enCapture=false;C.ancre=null;Object.assign(C,{etat:sv.c.etat,muet:sv.c.muet,voute:sv.c.voute,tendV:sv.c.tendV,pench:sv.c.pench,haut:sv.c.haut||0,ry:sv.c.ry,chem:sv.c.chem});C.p.copy(sv.c.p);C.g.visible=sv.c.vis;this.cGel=null;G.M.cam.layers.set(0);G.M.fx.pur=0;Z.scene.background=sv.bg;Z.hemi.userData.i=sv.h;Z.hemi.intensity=sv.hi;if(Z.lune)Z.lune.intensity=sv.l;for(const[l,i,v]of sv.f){l.userData.i=i;l.intensity=v}G.ui.hud(true);await G.attend(.8,true);if(ep!==this.ep||this.enReprise)return}finit();
    J.cacheE=null;J.sortie=null;this.avLampe=lampe;J.lampe=false;if(!this.captif[this.moi])return this.degele();J.p.copy(pos);J.eye=1.40;J.fige=1;this.fx={satur:.34,lumi:2.4};G.S.sourdine(1300,.3);G.noirV=1;G.noirK=.8;G.ui.aide('E','appeler {n}',9,{n:this.nom()})}
  degele(){const G=this.G,J=G.J;J.pris=false;J.fige=0;J.eye=1.66;J.grace=G.temps+7;J.intouchable=false;this.fx=null;J.lampe=!!this.avLampe&&!G.Z.lampeNon;G.S.sourdine(20000,.2);G.noirV=1}
  luiEstPris(deja){const G=this.G,K=this.K,Z=G.Z,J=G.J;K.pris=true;G.S.joue('cri',{p:K.oeil.clone(),v:1.3,ref:9});G.S.joue('glace',{p:K.oeil.clone(),v:.8,ref:6,delai:1.2});G.peurs(1);J.secousse=Math.max(J.secousse,.5);if(deja)return;G.dit_(this.lui==='lucie'?'Lucie ! Non. Tiens bon, j’arrive.':'Adrien ! Non. Tiens bon, j’arrive.',{q:this.q,coupe:true});
    const e=this.uLibre=Z.use(K.p.x,K.p.y+1.15,K.p.z,'Briser la neige (maintenir)',()=>{},{r:2.3,ang:.8,local:true,tenir:true,kt:'libre',murs:false,si:()=>K.pris});this.tMarque=G.temps+3;const suit=()=>{if(!K.pris)return true;e.p.set(K.p.x,K.p.y+1.15,K.p.z);return false};G.jusqua(suit,false,{local:true}).then(()=>{e.on=false});G.ui.aide('E',this.lui==='lucie'?'près de Lucie : maintenir pour la délivrer':'près d’Adrien : maintenir pour le délivrer',9)}
  surLibre(q){const G=this.G;if(!this.captif[q])return;this.captif[q]=false;const p=q===this.moi?G.J.oeil:this.K.oeil;G.S.joue('glace',{p:p.clone(),v:1.2,ref:4});G.S.joue('expire',{p:p.clone(),v:.9,ref:3,delai:.3});if(q===this.moi){if(!G.cri)this.degele()}else{this.K.pris=false;this.K.grace=G.temps+7}{const C=G.Z.col,s=q===this.moi?this.K:G.J;if(this.hote&&C&&!/absent|script|pose|capture/.test(C.etat)&&!(C.etat==='poursuite'&&C.cj===s&&C.distA(s)<9)){C.repus(s,17,30);C.dRepu=0}}const Q=q==='adrien'?'A':'L';G.dit_('Je te tiens. Ne regarde pas derrière.',{q:Q==='A'?'L':'A'});if(!this.ditVois){this.ditVois=true;G.dit_('Je te voyais. Je ne pouvais pas crier.',{q:Q})}}
  async surReprise(n){const G=this.G,J=G.J;this.enReprise=true;while(G.cri&&!this.mort)await G.attend(.1,true);G._dits=[];G._dit=null;J.fige=2;G.S.sourdine(20000,.2);this.fx=null;await G.fondu(0,.9);G.noirV=0;G.S.joue('sourd',{v:.8,bus:'mus'});if(G.mode==='lecture')G.ui.ferme();G.ui.texte(n==='temps'?'Trop tard.\nLa neige s’est refermée.':'Deux places de plus\nsur la place du village.','mort');await G.attend(3.2,true);G.ui.texte('');await G.attend(.5,true);if(!this.hote)return;const s=G.sauvegarde;for(const k in G.etat)delete G.etat[k];Object.assign(G.etat,s.etat);G.ici=(G.ici||0)+1;await this.va(s.z,s.e,{sec:true})}
  // la touche d'action sert à appeler quand on est pris dans la neige ; renvoie vrai si elle a servi
  agit(){const G=this.G,J=G.J;if(!J.pris)return false;if(!G.cri&&!(this.tAp>G.temps)){this.tAp=G.temps+3;G.S.joue('murmure',{v:.7});this.emet({t:'appel',ep:this.ep})}return true}
  siffle(){const G=this.G,J=G.J;if(J.pris)return this.agit();if(J.fige||this.tSi>G.temps||J.retient)return;this.tSi=G.temps+1.8;J.siffle=G.temps+2.5;J.bruit=26;G.S.joue('siffle',{v:.65,exact:true,r:this.moi==='lucie'?1.16:.94});this.emet({t:'siffle',ep:this.ep});this.tMarque=G.temps+5}
  // ---------------------------------------------------------------- lecture : celui qui a pris la feuille la lit en grand, l'autre en a une copie sur le côté
  async lit(d){const G=this.G,k=this.cle('l'+(d.titre||'')+(d.texte||'')),ep=this.ep;if(G.acteur&&G.acteur!==this.moi){G.ui.note(d,this.nom());const min=G.temps+3;await G.jusqua(()=>this.recus.has(k),false,{local:true});const l=((d.texte||'').length)/17+4;G.attend(Math.max(0,Math.min(16,l)-(G.temps-min+3))).then(()=>G.ui.note(null));return}
    const J=G.J;G.S.joue('papier',{v:.6});G.mode='lecture';J.fige++;J.lit=true;await G.ui.lire(d);if(ep===this.ep){J.fige--;J.lit=false;this.recus.add(k);this.emet({t:'k',k,ep})}if(G.mode==='lecture')G.mode='jeu';G.S.joue('papier',{v:.4,r:1.2})}
  // ---------------------------------------------------------------- dialogues à deux voix
  dit(fr,o={}){const G=this.G,R=REPLIQUES[fr],q=o.cl?null:o.q||R?.q||(NEUTRES.has(fr)&&G.acteur==='lucie'?'L':'A');let p=G.dit_(R?.r??fr,{...o,q});if(R?.s&&!this.dits.has(fr)){this.dits.add(fr);for(const[w,t]of R.s)p=G.dit_(t,w==='E'?{cl:'enfant'}:{q:w})}return p}
  texte(t){return TEXTES[t]??t}
  fin(t,s){return[t,FINS[t]||s]}
  // ---------------------------------------------------------------- pause, départ, coupure
  pause(v){this.emet({t:'pause',v})}
  perdu(){if(this.perdue||this.mort)return;const G=this.G;if(G.mode==='fin'){this.ferme();return}this.perdue=true;this.surPerdu?.(this.parti)}
  rebranche(l){this.lien&&(this.lien.surFerme=null);try{this.lien?.ferme()}catch{}this.branche(l);this.dernier=performance.now();this.perdue=false;this.libre=this.ep;if(this.hote)(async()=>{const G=this.G;while(G.enVoyage){if(this.mort)return;await dort(30)}this.emet({t:'retour',ep:this.ep});if(G.mode==='pause')G.reprend(true);if(this.enRecit)return;const s=G.sauvegarde;for(const k in G.etat)delete G.etat[k];Object.assign(G.etat,s.etat);G.enCapture=false;await this.va(s.z,s.e,{d:.4})})()}
  quitte(){this.emet({t:'quitte'});this.ferme(250)}
  ferme(t=0){if(this.mort)return;this.mort=true;this.ep++;clearInterval(this.coeur);const l=this.lien,f=()=>{try{l?.ferme()}catch{}this.surFin?.()};if(l)l.surFerme=null;if(t)setTimeout(f,t);else f();document.getElementById('bRejouer').hidden=false;const G=this.G;if(G.duo===this)G.duo=null;Object.assign(G.J,{pris:false,abri:false,lit:false,tient:'',siffle:0,grace:0});G.ui.tenir(null);G.ui.gel(null);G.ui.note(null);G.ui.repere(null,G.M.cam,0,'rep2')}
}
export {ETATS,hache,Partenaire};
