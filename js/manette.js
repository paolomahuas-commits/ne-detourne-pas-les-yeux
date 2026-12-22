// Manette (Xbox, PlayStation ou compatible) : déplacement, regard, actions et menus.
// Le clavier et la souris restent actifs ; les libellés suivent le dernier appareil utilisé.
import {tr} from './langue.js';
const $=i=>document.getElementById(i);
const MORTE=.16,ECRANS=['coupure','reglages','duo','commandes','parties','avert','fin','pause','menu'];
const B={A:0,B:1,X:2,Y:3,LB:4,RB:5,LT:6,RT:7,RETOUR:8,START:9,L3:10,HAUT:12,BAS:13,GAUCHE:14,DROITE:15};
// bouton d'origine de chaque action ; le joueur peut les changer dans les réglages
export const BOUTONS={ag:B.A,la:B.Y,ye:B.RT,co:B.LT,ob:B.X,in:B.RB,pa:B.START,si:B.LB};
const CROIX=['Croix haut','Croix bas','Croix gauche','Croix droite'],NOMS={xbox:['A','B','X','Y','LB','RB','LT','RT','Affichage','Menu','LS','RS',...CROIX],ps:['✕','○','□','△','L1','R1','L2','R2','Create','Options','L3','R3',...CROIX]};
// zone morte ronde, puis réponse progressive pour viser finement
function stick(x=0,y=0){const L=Math.hypot(x,y);if(L<MORTE)return[0,0,0];const k=Math.min(1,(L-MORTE)/(.95-MORTE));return[x/L*k,y/L*k,k]}
export class Manette{
  constructor(G){this.G=G;this.actif=false;this.ps=false;this.av=[];this.rep=null;this.pousse=false;this.tenu={};
    const autre=()=>{G.S?.reveille();this.utilise(false)};addEventListener('keydown',autre,true);addEventListener('mousedown',autre,true);
    addEventListener('mousemove',e=>{if(Math.abs(e.movementX)+Math.abs(e.movementY)>3)autre()},true);
    addEventListener('gamepaddisconnected',()=>{this.lache();this.av=[];if(this.actif&&this.G.mode==='jeu')this.G.pause();this.utilise(false)})}
  nom(a){if(a==='bouger')return tr('Stick gauche');const n=NOMS[this.ps?'ps':'xbox'][this.bt(a)];return n?/^(Croix|Affichage)/.test(n)?tr(n):n:tr('Bouton {n}',{n:this.bt(a)+1})}
  bt(a){return this.G.opt.boutons[a]??BOUTONS[a]}
  // attribue un bouton ; l'action qui le possédait reçoit l'ancien en échange
  mets(a,i){const T=this.G.opt.boutons,av=this.bt(a),pose=(k,v)=>{if(BOUTONS[k]===v)delete T[k];else T[k]=v};for(const k in BOUTONS)if(k!==a&&this.bt(k)===i)pose(k,av);pose(a,i)}
  // on passe du clavier à la manette, ou l'inverse : tous les libellés à l'écran sont refaits
  utilise(v){if(v===this.actif)return;this.actif=v;const G=this.G;document.body.classList.toggle('manette',v);if(!G.ui)return;G.ui.ci=null;G.ui.so=undefined;G.ui.commandes();if(!v)$('noteM').classList.remove('vis')}
  lire(){let L=[];try{L=navigator.getGamepads?.()||[]}catch{} // interdit dans certaines pages intégrées
    let q=null;for(const p of L)if(p&&p.connected&&(p.mapping==='standard'||!q))q=p;return q}
  lache(){const J=this.G.J;if(!J)return;J.stick=null;for(const k in this.tenu)J.t.delete(k);this.tenu={}}
  maj(dt){const p=this.lire();if(!p){if(this.av.length){this.lache();this.av=[]}return}
    const G=this.G,J=G.J,o=p.buttons.map(b=>b.pressed||b.value>.4),neuf=i=>o[i]&&!this.av[i];
    const[gx,gy,gk]=stick(p.axes[0],p.axes[1]),[dx,dy,dk]=stick(p.axes[2],p.axes[3]);
    if(o.some((v,i)=>v&&!this.av[i])||gk>.3||dk>.3){this.ps=/054c|sony|dualshock|dualsense|playstation|^wireless controller/i.test(p.id);this.utilise(true);
      // le navigateur ne débloque le son qu'après un clic ou une touche du clavier
      G.S.reveille();$('noteM').classList.toggle('vis',!!G.S.c&&G.S.c.state!=='running')}
    else if(G.S.c?.state==='running')$('noteM').classList.remove('vis');
    if(this.attente){const i=o.findIndex((v,i)=>v&&!this.av[i]);this.av=o;if(i>=0)this.attente(i);return}
    if(!this.actif){this.av=o;J.stick=null;return}
    J.stick=null;const Q=a=>neuf(this.bt(a)),l3=!Object.keys(BOUTONS).some(a=>this.bt(a)===B.L3),co=o[this.bt('co')]||l3&&o[B.L3],ye=o[this.bt('ye')];
    if(G.mode==='jeu'){
      if(Q('pa')){this.lache();G.pause()}
      else{
        if(gk){J.stick={x:gx,z:gy};if(J.cacheE&&gk>.5&&!this.pousse)G.ui.insiste()}
        if(dk){const s=(G.opt.sensM||1)/(G.opt.sens||1);J.tourne(dx*dk*1150*dt*s,dy*dk*800*dt*s)}
        this.tient('ShiftLeft',co,G.opt.courir==='bascule',Q('co')||l3&&neuf(B.L3));
        this.tient('Space',ye,G.opt.yeux==='bascule',Q('ye'));
        if(Q('ag'))J.agit();if(Q('la'))J.bascule();if(Q('in'))G.indices.demande();if(G.duo){if(Q('si'))G.duo.siffle();this.tient('KeyE',o[this.bt('ag')],false)}
        if(Q('ob')){G.ui.rappel();const r=G.opt.repere;if(G.Z.balise&&r!=='jamais'||r==='tab')G.repere(8)}
      }
    }else{
      // hors jeu, on relâche la course et les yeux dès que la gâchette remonte
      if(!co&&this.tenu.ShiftLeft){J.t.delete('ShiftLeft');delete this.tenu.ShiftLeft}
      if(this.tenu.KeyE&&!o[this.bt('ag')]){J.t.delete('KeyE');delete this.tenu.KeyE}
      if(!ye&&this.tenu.Space){J.t.delete('Space');delete this.tenu.Space}
      if(G.mode==='lecture'){if(Q('ag')||neuf(B.A)||neuf(B.B))G.ui.ferme();else $('feuille').scrollTop+=(dy||gy)*700*dt}
      else if(G.mode==='recit'){if(neuf(B.A))G.passe=true}
      else this.menus(o,neuf,gx,gy,dy,dt);
    }
    this.pousse=gk>.5;this.av=o}
  // une gâchette maintenue (ou, selon le réglage, pressée une fois) vaut la touche du clavier
  tient(k,appui,bascule,neuf){const J=this.G.J;if(bascule){delete this.tenu[k];if(neuf){if(J.t.has(k))J.t.delete(k);else J.t.add(k)}}
    else if(appui){J.t.add(k);this.tenu[k]=true}else if(this.tenu[k]){J.t.delete(k);delete this.tenu[k]}}
  // --- menus : croix ou stick gauche pour choisir, A pour valider, B pour revenir
  ecran(){return ECRANS.find(i=>$(i).classList.contains('vis'))}
  liste(id){const L=[...$(id).querySelectorAll('button,input,select'),...$('langues').children];
    return L.filter(e=>!e.disabled&&e.type!=='text'&&!e.closest('[hidden]')&&e.getClientRects().length&&!(e.getAttribute('role')==='tab'&&e.getAttribute('aria-selected')!=='true'))}
  menus(o,neuf,gx,gy,dy,dt){const G=this.G,id=this.ecran();if(!id)return;
    if(neuf(this.bt('pa'))&&G.mode==='pause'){G.reprend();return}
    if(neuf(B.B)){const R=G.reglages;if(R.fin)R.fin();else if(id==='fin')return;else if(G.retours[id])G.retours[id]();else if(id==='pause')G.reprend();return}
    const L=this.liste(id);if(!L.length)return;let e=document.activeElement,i=L.indexOf(e);
    const va=n=>{const c=L[(n+L.length)%L.length];c.focus();c.scrollIntoView({block:'nearest'})};
    if(id==='reglages'&&(neuf(B.LB)||neuf(B.RB))){const T=[...$('rOnglets').children],n=T.findIndex(t=>t.getAttribute('aria-selected')==='true'),q=T[(n+(neuf(B.RB)?1:-1)+T.length)%T.length];q.click();q.focus();return}
    const d=o[B.HAUT]||gy<-.6?'h':o[B.BAS]||gy>.6?'b':o[B.GAUCHE]||gx<-.6?'g':o[B.DROITE]||gx>.6?'d':null;
    if(!d)this.rep=null;else{const t=performance.now();if(!this.rep||this.rep.d!==d){this.rep={d,t:t+420};this.dirige(d,e,i,va)}else if(t>this.rep.t){this.rep.t=t+120;this.dirige(d,e,i,va)}}
    if(neuf(B.A)){if(i<0)va(0);else if(e.tagName==='SELECT')this.choisit(e,1,true);else if(e.type!=='range')e.click()}
    if(dy){const z=id==='reglages'?$('rListe'):$(id);z.scrollTop+=dy*700*dt}}
  dirige(d,e,i,va){if(i<0)return va(0);
    if(d==='h')return va(i-1);if(d==='b')return va(i+1);const s=d==='d'?1:-1;
    if(e.type==='range'){const v=e.value;s>0?e.stepUp():e.stepDown();if(e.value!==v)e.dispatchEvent(new Event('input',{bubbles:true}))}
    else if(e.tagName==='SELECT')this.choisit(e,s);
    else if(e.getAttribute('role')==='tab'){const T=[...$('rOnglets').children],q=T[(T.indexOf(e)+s+T.length)%T.length];q.click();q.focus()}
    else va(i+s)}
  choisit(e,s,boucle){const n=e.options.length,v=boucle?(e.selectedIndex+s+n)%n:Math.max(0,Math.min(n-1,e.selectedIndex+s));if(v!==e.selectedIndex){e.selectedIndex=v;e.dispatchEvent(new Event('change',{bubbles:true}))}}
}
