// Ne détourne pas les yeux — boucle principale et déroulement.
import * as T from 'three';
import {Moteur,Q,U,texturesPretes} from './moteur.js';
import {Son} from './son.js';
import {UI} from './ui.js';
import {Joueur} from './joueur.js';
import {charge} from './construire.js';
import {ZoneMenu} from './zones/menu.js';
import {ZoneRoute} from './zones/route.js';
import {ZonePlace,ZoneAube} from './zones/place.js';
import {ZoneMaison} from './zones/maison.js';
import {ZoneEglise} from './zones/eglise.js';
import {ZoneCrypte} from './zones/crypte.js';
import {ZoneForet} from './zones/foret.js';
import {ZoneAntre} from './zones/antre.js';
const $=i=>document.getElementById(i),c01=x=>Math.max(0,Math.min(1,x)),par=new URLSearchParams(location.search);
const CLE='ndply-sauvegarde',CLO='ndply-options';const lis=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},ecris=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const ZONES={menu:ZoneMenu,route:ZoneRoute,place:ZonePlace,maison:ZoneMaison,eglise:ZoneEglise,crypte:ZoneCrypte,foret:ZoneForet,antre:ZoneAntre,aube:ZoneAube};
const G=window.G={temps:0,mode:'charge',opt:{sens:1,vol:.9,lum:1,qualite:'moyen',inverse:false,secousses:1,balance:true,lampe:1,...(lis(CLO)||{})},etat:{yeux:false},peur:0,peurE:0,vacille:0,noirV:1,noirK:1.2,durees:{},morts:0,
  T,U,Q,_t:[],_g:[],
  attend(s,glob){return new Promise(r=>(glob?this._g:this._t).push({t:this.temps+s,r}))},
  jusqua(f,glob){return new Promise(r=>(glob?this._g:this._t).push({f,r}))},
  fondu(v,d=1){this.noirV=v;this.noirK=1/Math.max(.01,d);return this.attend(d,true)},
  // --- sous-titres : une réplique à la fois
  dit(t,o={}){const d=o.d??Math.max(2.2,1.3+t.length*.058);const q={t,d,cl:o.cl||''};return new Promise(r=>{q.r=r;if(o.coupe)this._dits=[];this._dits.push(q)})},
  _dits:[],_dit:null,
  majDits(dt){if(this._dit){this._dit.d-=dt;if(this._dit.d<=0){const q=this._dit;this._dit=null;this.ui.sous('');q.r();this._pd=.22}}else if(this._pd>0)this._pd-=dt;else if(this._dits.length){this._dit=this._dits.shift();this.ui.sous(this._dit.t,this._dit.cl)}},
  objectif(t,cible){this.but=t;this.cible=cible||null;this.tBut=this.temps;this.ui.objectif(t);if(t)this.S.joue('papier',{v:.18,r:.7})},
  choc(n='choc1',v=1,s=1){this.S.joue(n,{v:v*.95,bus:'mus',exact:true});this.J.secousse=Math.max(this.J.secousse,s);this.peurE=1;this.S.joue('sursaute',{v:.35,delai:.16})},
  peurs(v){this.peurE=Math.max(this.peurE,v)},
  async lit(d){this.S.joue('papier',{v:.6});this.mode='lecture';this.J.fige++;await this.ui.lire(d);this.J.fige--;this.mode='jeu';this.S.joue('papier',{v:.4,r:1.2})},
  aise(){return Math.min(.36,Math.max(0,(this.ici||0)-1)*.12)},
  sauve(z,e){this.ici=0;this.sauvegarde={z,e,etat:{...this.etat}};ecris(CLE,this.sauvegarde)},
  // --- changement de lieu
  async va(n,e=0,o={}){if(this.enVoyage)return;this.enVoyage=true;this.J.fige=2;if(this.Z&&!o.sec)await this.fondu(0,o.d??1.2);this.noirV=0;this.M.fx.noir=0;await this.charger(n,e);this.enVoyage=false},
  async charger(n,e){for(const k in this.boucles){this.boucles[k].stop(.5)}this.boucles={};this._t=[];this._dits=[];this._dit=null;this.ui.sous('');this.ui.invite(null);this.ui.finAide();this.ui.souffle(0,false);this.cible=null;const A=this.Z;if(A){A.dispose()}this.nomZ=n;this.J.fige=0;this.J.regard=null;this.J.forceYeux=false;this.J.auto=null;this.J.penche=0;this.J.intouchable=false;this.J.puis=1;this.J.cacheE=null;this.J.sortie=null;this.fovPlus=0;this.cri=null;this.M.cam.layers.set(0);Object.assign(this.M.fx,{peur:0,vignette:0,flou:0,satur:1,rouge:0,lumi:1,paupiere:0,pur:0});this.ui.hud(true);this.J.yeux=0;this.J.clos=false;this.S.sourdine(20000);this.noirTotal=false;this.peurE=0;this.peur=0;this.vacille=0;this.J.eye=1.66;this.enCapture=false;
    const Z=this.Z=new ZONES[n](this,e);this.J.lampe=this.J.aLampe;await Z.construit();Z.pret();await texturesPretes();this.J.entre(Z.scene);Z.demarre(e);this.J.maj(.0001);if(!par.has('sansrendu')){const C=Z.col,J=this.J;if(C&&C.etat==='absent'){C.g.position.set(J.p.x+J.avant.x*2.5,J.p.y,J.p.z+J.avant.z*2.5)}this.M.chauffe(Z.scene);this.M.rendre(Z.scene,0);if(C&&C.etat==='absent')C.g.position.y=-50}this.boucles.drone1=this.S.boucle('drone1',{v:Z.drone??.30,bus:'amb'});this.boucles.drone2=this.S.boucle('drone2',{v:0,bus:'amb'});this.boucles.pours=this.S.boucle('poursuite',{v:0,bus:'mus'});this.boucles.resp=this.S.boucle('respire',{v:0,rev:.1});this.noirV=1;this.noirK=.7;if(n!=='menu')this.mode='jeu'},
  boucles:{},
  // --- capture
  // sursaut sur fond noir : seul le Collecteur reste dessiné, quel que soit l'endroit (mur, escalier, armoire)
  crie(C,a){const o=this.J.oeil.clone(),Z=this.Z,L=5;this.cri={o,a,t0:this.temps};C.bondit(o,new T.Vector3(-Math.sin(a),0,-Math.cos(a)));Z.scene.traverse(l=>{if(l.isLight)l.layers.enable(L)});C.g.traverse(m=>m.layers.enable(L));for(const l of Z.flammes)l.userData.i=l.intensity=0;Z.scene.background=new T.Color(0);Z.hemi.userData.i*=.25;if(Z.lune)Z.lune.intensity=0;this.M.cam.layers.set(L);this.noirV=1;this.M.fx.noir=1;this.M.fx.pur=1;this.ui.hud(false);this.ui.invite(null);this.ui.sous('');this.ui.finAide()},
  async capture(){if(this.enCapture||this.enVoyage||this.triche)return;this.enCapture=true;this.morts++;const J=this.J,Z=this.Z,C=Z.col;this._dits=[];this._dit=null;J.fige=2;J.regard=null;let a=J.lacet;if(J.cacheE){a=J.cacheE.ry+Math.PI;this.S.joue('porte_claque',{v:.9,r:1.3})}else a=Math.atan2(-(C.p.x-J.oeil.x),-(C.p.z-J.oeil.z));this.crie(C,a);J.cacheE=null;J.sortie=null;
    this.S.joue('cri',{v:1,bus:'mus',exact:true});this.choc('choc1',1,1.5);await this.attend(1.5,true);this.M.fx.noir=0;this.noirV=0;this.noirTotal=true;if(C)C.disparait();this.S.joue('sourd',{v:.8,bus:'mus'});await this.attend(1.0,true);const L=['Il est presque fini.\nIl ne manque que toi.','Cinq minutes.\nIl n’en faut pas plus.','Une place de plus\nsur la place du village.','Tu avais dit que tu reviendrais.'];this.ui.texte(L[(this.morts-1)%L.length],'mort');await this.attend(3.1,true);this.ui.texte('');await this.attend(.5,true);const s=this.sauvegarde;for(const k in this.etat)delete this.etat[k];Object.assign(this.etat,s.etat);this.ici=(this.ici||0)+1;await this.charger(s.z,s.e)},
  // --- avance d'un pas de temps (sans affichage) : sert aussi aux tests
  pas(dt){this.temps+=dt;U.temps.value=this.temps;for(const L of['_t','_g']){const A=this[L];if(!A.length)continue;const p=[];this[L]=A.filter(q=>{if(q.f?q.f():this.temps>=q.t){p.push(q);return false}return true});for(const q of p)q.r()}
    const Z=this.Z,J=this.J,fx=this.M.fx;if(!Z||!Z.gr)return;this.durees[this.nomZ]=(this.durees[this.nomZ]||0)+dt;J.maj(dt);for(const b of Z.bonh)b.maj(dt);Z.col?.maj(dt);Z.maj_(dt,this.temps);this.majDits(dt);
    // peur : proximité du Collecteur + événements
    const C=Z.col&&Z.col.etat!=='absent'?Z.col:null;let p=Z.peurMin??0;if(C&&C.etat!=='capture'){const d=C.dist();p=Math.max(p,c01(1-(d-3)/(C.etat==='poursuite'?40:22))*(C.etat==='poursuite'?1:.8));this.vacille+=(c01(1-(d-2)/13)*.75-this.vacille)*Math.min(1,dt*2)}else this.vacille+=((Z.vacilleMin||0)-this.vacille)*Math.min(1,dt*2);
    this.peurE=Math.max(0,this.peurE-dt*.22);p=Math.max(p,this.peurE);this.peur+=(p-this.peur)*Math.min(1,dt*(p>this.peur?3:.6));const pe=this.peur=c01(this.peur);const B=this.boucles;B.drone2?.vol(Math.pow(pe,1.4)*.55);B.pours?.vol(C&&C.etat==='poursuite'||Z.poursuiteForcee?.75:0,.5);B.resp?.vol(J.retient?0:Math.max(pe>.55?(pe-.55)*.9:0,(1-J.endur)*.55,J.cacheE?.28:0));this.tc=(this.tc||0)-dt;if(pe>.32&&this.tc<=0){this.tc=1.12-pe*.66;this.S.joue('coeur',{v:.25+pe*.75,rev:0,exact:true})}
    fx.peur+=(Math.pow(pe,2)*.9-fx.peur)*Math.min(1,dt*4);fx.vignette=pe*.55+(J.cacheE?.35:0);fx.paupiere=J.yeux;fx.satur=(Z.satur??1)*(1-pe*.28);fx.lumi=this.opt.lum*(Z.expo??1);if(!this.enCapture)fx.noir+=Math.max(-this.noirK*dt,Math.min(this.noirK*dt,this.noirV-fx.noir));
    // interface
    const c=J.cible;this.ui.point(c?'act':'');if(this.cri)this.ui.invite(null);else if(J.cacheE&&J.sortie==null){this.ui.invite('E','Sortir')}else if(c)this.ui.invite('E',typeof c.txt==='function'?c.txt():c.txt);else this.ui.invite(null);this.ui.souffle(J.souffle,!!J.cacheE||J.souffle<.98&&J.souffle>0&&!!J.cacheE);Z.indice&&this.temps-this.tBut>75&&(this.tBut=this.temps,this.ui.rappel(),Z.indice())},
  options(){ecris(CLO,this.opt);this.S.regle(this.opt.vol);if(this.opt.qualite!==Q.niveau){Q.niveau=this.opt.qualite;this.taille()}},
  taille(){this.M.taille(innerWidth,innerHeight)}
};
// ---------------------------------------------------------------- commandes
const cv=$('jeu');G.verrou=false;
const verrouille=()=>{if(par.has('test'))return;try{const p=cv.requestPointerLock({unadjustedMovement:false});p?.catch?.(()=>{G.sansVerrou=true})}catch{G.sansVerrou=true}};
document.addEventListener('pointerlockchange',()=>{const v=document.pointerLockElement===cv;if(G.verrou&&!v&&G.mode==='jeu')pause();G.verrou=v});document.addEventListener('pointerlockerror',()=>{G.sansVerrou=true;$('noteS').classList.add('vis')});
addEventListener('mousemove',e=>{if(G.mode!=='jeu')return;if(G.verrou||(G.sansVerrou&&(e.buttons||true)))if(Math.abs(e.movementX)<400&&Math.abs(e.movementY)<400)G.J.tourne(e.movementX,e.movementY)});
addEventListener('keydown',e=>{if(e.ctrlKey||e.metaKey||e.altKey)return;if(['Space','ArrowUp','ArrowDown','Tab'].includes(e.code)&&G.mode!=='menu'&&G.mode!=='pause')e.preventDefault();if(e.repeat){if(G.mode==='jeu'&&!['KeyE','KeyF','Tab','KeyP','Escape'].includes(e.code))G.J.t.add(e.code);return} // une touche restée enfoncée pendant une lecture compte toujours
 
  if(G.mode==='lecture'){if(['KeyE','Space','Enter','Escape'].includes(e.code)){e.preventDefault();G.ui.ferme()}return}
  if(G.mode==='jeu'){G.J.t.add(e.code);if(G.J.cacheE&&/^(Key[WASD]|Arrow)/.test(e.code))G.ui.insiste();if(e.code==='KeyE')G.J.agit();if(e.code==='KeyF')G.J.bascule();if(e.code==='Tab')G.ui.rappel();if(e.code==='KeyP'||e.code==='Escape'&&!G.verrou)pause()}else if(G.mode==='pause'&&e.code==='Escape')reprend()});
addEventListener('keyup',e=>G.J.t.delete(e.code));addEventListener('blur',()=>{G.J?.t.clear();if(G.mode==='jeu'&&!par.has('test'))pause()});
cv.addEventListener('mousedown',e=>{if(G.mode==='jeu'){if(!G.verrou&&!G.sansVerrou)verrouille();else if(e.button===0)G.J.agit();else if(e.button===2)G.J.bascule()}});addEventListener('contextmenu',e=>{if(G.mode==='jeu')e.preventDefault()});
$('lettre').addEventListener('click',()=>G.ui.ferme());
function pause(){if(G.mode!=='jeu'||G.enCapture)return;G.mode='pause';G.J.t.clear();G.ui.montre('pause',true);G.S.regle(G.opt.vol*.25);if(document.pointerLockElement)document.exitPointerLock();$('bReprendre').focus()}
function reprend(){G.mode='jeu';G.ui.montre('pause',false);G.ui.montre('reglages',false);G.S.regle(G.opt.vol);verrouille()}
G.menu=async()=>{G.ui.montre('pause',false);G.ui.montre('fin',false);G.S.regle(G.opt.vol);G.J.aLampe=false;G.mode='menu';await G.va('menu',0,{d:.8});G.ui.montre('menu',true);$('bContinuer').hidden=!lis(CLE)};
async function commence(z,e,etat){G.S.reveille();verrouille();G.ui.montre('menu',false);G.ui.montre('avert',false);G.etat=etat||{yeux:false};G.J.aLampe=!(z==='route'&&e===0);G.sauvegarde={z,e,etat:{...G.etat}};if(z==='route'&&e===0)await G.prologue();await G.va(z,e,{d:z==='route'&&e===0?.1:1})}
G.commence=commence;
G.prologue=async()=>{G.mode='recit';await G.fondu(0,1.4);G.passe=false;const saute=e=>{if(['Space','KeyE','Enter'].includes(e.code)||e.type==='mousedown')G.passe=true};addEventListener('keydown',saute);addEventListener('mousedown',saute);const L=[['24 décembre 2006.\nJ’avais onze ans. Élise en avait sept.',4.8],['Nous faisions un bonhomme de neige dans le jardin.\nIl ne manquait que le nez.',5.2],['J’ai dit : « Je vais chercher une carotte.\nCinq minutes. »',4.8],['Quand je suis ressorti, le bonhomme de neige était fini.\nÉlise n’était plus là.',5.6],['Vingt ans plus tard, j’ai reçu une lettre.',4.4]];for(const[t,d]of L){G.passe=false;G.ui.texte(t);const f=G.temps+d;await G.jusqua(()=>G.temps>f||G.passe,true);G.ui.texte('');await G.attend(.7,true)}removeEventListener('keydown',saute);removeEventListener('mousedown',saute)};
G.fin=async(t,s)=>{G.mode='fin';G.J.t.clear();ecris(CLE,G.sauvegarde);if(document.pointerLockElement)document.exitPointerLock();$('fint').textContent=t;$('fins').textContent=s;G.ui.montre('fin',true);$('bRejouer').focus()};
$('bJouer').onclick=()=>{G.S.reveille();G.ui.montre('menu',false);G.ui.montre('avert',true);$('bPret').focus()};$('bPret').onclick=()=>commence('route',0);$('bContinuer').onclick=()=>{const s=lis(CLE);if(s)commence(s.z,s.e,s.etat)};
$('bReprendre').onclick=reprend;$('bQuitter').onclick=()=>G.menu();$('bRejouer').onclick=()=>{G.ui.montre('fin',false);commence('antre',1,{yeux:true})};$('bMenuFin').onclick=()=>G.menu();
for(const b of['bReglages','bReglages2'])$(b).onclick=()=>{G.ui.montre('reglages',true);$('oSens').focus()};$('bFermeR').onclick=()=>G.ui.montre('reglages',false);$('bCommandes').onclick=()=>{G.ui.montre('commandes',true);$('bFermeC').focus()};$('bFermeC').onclick=()=>G.ui.montre('commandes',false);
const plein=()=>{const d=document;if(d.fullscreenElement)d.exitFullscreen();else d.documentElement.requestFullscreen?.().catch(()=>{})};$('bPlein').onclick=plein;$('bPlein2').onclick=plein;
const lie=(id,k,f=v=>+v)=>{const e=$(id);if(e.type==='checkbox')e.checked=!!G.opt[k];else e.value=G.opt[k];e.oninput=()=>{G.opt[k]=e.type==='checkbox'?e.checked:f(e.value);G.options()}};lie('oSens','sens');lie('oVol','vol');lie('oLum','lum');lie('oQual','qualite',v=>v);lie('oInv','inverse');lie('oBal','balance');{const e=$('oSec');e.checked=G.opt.secousses>0;e.oninput=()=>{G.opt.secousses=e.checked?1:0;G.options()}}
// ---------------------------------------------------------------- démarrage
async function lance(){Q.niveau=par.get('q')||G.opt.qualite;const M=G.M=new Moteur(cv);if(par.has('dpr'))M.dpr=+par.get('dpr');const ui=G.ui=new UI(G);const S=G.S=new Son();S.volume=G.opt.vol;G.J=new Joueur(G);G.taille();addEventListener('resize',()=>G.taille());
  let a=0,b=0;const pr=()=>ui.prog(a*.6+b*.4);const polices=Promise.race([Promise.all(['40px "IM Fell DW Pica"','italic 40px "IM Fell DW Pica"','40px "Reenie Beanie"','40px Spectral'].map(p=>document.fonts.load(p,'Éàé').catch(()=>{}))),new Promise(r=>setTimeout(r,6000))]); // les textes peints dans le décor en ont besoin avant la construction
  await Promise.all([polices,charge(['bonhomme_elise','bonhomme_a','bonhomme_b','bonhomme_c','bonhomme_d','bonhomme_e','collecteur','rochers','arbres_morts','arbre_creux','voiture',...'ArmChair_01 CashRegister_01 ClassicNightstand_01 GothicBed_01 GothicCabinet_01 GothicCommode_01 Rockingchair_01 SchoolChair_01 SchoolDesk_01 Television_01 WoodenTable_03 barrel_stove covered_car electric_stove gothic_statue mantel_clock_01 ornate_mirror_01 painted_wooden_bench painted_wooden_cabinet painted_wooden_chair_01 rubber_boots sofa_03 street_lamp_01 vintage_grandfather_clock_01 wicker_basket_01 wine_barrel_01 wooden_bucket_01 wooden_crate_01 wooden_ladder'.split(' ').map(n=>'ph_'+n)],v=>{a=v;pr()}),S.charge(v=>{b=v;pr()})]);
  $('chargement').classList.remove('vis');G.sauvegarde=lis(CLE);
  if(par.has('zone')){G.J.aLampe=par.get('lampe')!=='0';G.etat.yeux=par.has('yeux');G.sauvegarde={z:par.get('zone'),e:+par.get('etape')||0,etat:{...G.etat}};await G.charger(par.get('zone'),+par.get('etape')||0)}else{G.mode='menu';await G.charger('menu',0);ui.montre('menu',true);$('bContinuer').hidden=!lis(CLE)}
  G.pretJeu=true;if(par.has('manuel'))return;let av=performance.now(),moy=16;const boucle=n=>{requestAnimationFrame(boucle);const dt=Math.max(0,Math.min(.05,(n-av)/1000));moy+=(Math.min(120,n-av)-moy)*.02;av=n;adapte(n,moy);if(G.mode!=='pause'&&G.mode!=='lecture')G.pas(dt);if(G.enVoyage&&M.fx.noir<=0)return;M.rendre(G.Z.scene,G.temps);G.msMoy=moy};requestAnimationFrame(boucle)}
// résolution adaptée à la puissance de la machine : on baisse vite, on remonte prudemment
let tAd=0,bon=0;function adapte(n,moy){if(par.has('dpr')||G.mode!=='jeu'||G.enVoyage||document.hidden){tAd=n+2500;return}if(n<tAd)return;tAd=n+1500;const M=G.M,e=M.echelle||1;if(moy>23&&e>.5){M.echelle=Math.max(.5,e*(moy>38?.75:.86));bon=0;G.taille()}else if(moy<13.5&&e<1){if(++bon>5){bon=0;M.echelle=Math.min(1,e*1.1);G.taille()}}else bon=0}
lance().catch(e=>{console.error(e);$('etatc').textContent='Le jeu n’a pas pu démarrer : '+e.message+'. Ce jeu a besoin d’un navigateur récent avec l’accélération graphique activée.'});
