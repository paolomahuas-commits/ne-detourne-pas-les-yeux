// Salon du mode à deux : créer une partie et donner son code, rejoindre avec un code, choisir son personnage, puis se retrouver après une coupure.
import {heberge,rejoint,invitation,repond,nouveauCode,lisCode,SITE,VERSION} from './reseau.js';
import {Duo,NOMS,autre} from './duo.js';
import {Partenaire} from './partenaire.js';
import {modeleHeros} from './construire.js';
import {tr} from './langue.js';
import {DIFF} from './reglages.js';
import {chapitre,nomP} from './parties.js';
const $=i=>document.getElementById(i),PANS=['dChoix','dHote','dInvite','dManuel','dAilleurs'];
const ERR={service:'Le service de mise en relation ne répond pas. Vérifiez votre connexion internet, ou passez par la connexion manuelle.',pris:'Ce code est déjà utilisé. Créez une nouvelle partie.',introuvable:'Aucune partie ne correspond à ce code. Vérifiez-le, et demandez à votre ami de garder sa page ouverte.',
  liaison:'Vos deux connexions n’arrivent pas à se joindre. Essayez la connexion manuelle, ou un autre réseau.',navigateur:'Ce navigateur ne permet pas de jouer à deux. Essayez avec Chrome, Edge ou Firefox.',version:'Vous n’avez pas la même version du jeu. Rechargez la page tous les deux, puis recommencez.',complet:'Cette partie a déjà ses deux joueurs.'};
// le mode à deux a besoin d'une page ordinaire : dans la visionneuse de Claude, on renvoie vers l'adresse publique
const ici=()=>!window.claude&&/^https?:$/.test(location.protocol)&&!/claude/.test(location.hostname);
const copie=async(b,t)=>{const s=b.dataset.t||(b.dataset.t=b.textContent);let ok=true;try{await navigator.clipboard.writeText(t)}catch{ok=false}b.textContent=tr(ok?'Copié':'Sélectionnez le texte pour le copier');clearTimeout(b.tc);b.tc=setTimeout(()=>{b.textContent=s;delete b.dataset.t},2200)};
export class Salon{
  constructor(G){this.G=G;this.s=null;this.l=null;this.pan=null;this.role='adrien';this.ouvert=false;this.partie=null;
    $('bDeux').onclick=()=>this.ouvre();$('dCree').onclick=()=>this.cree();$('dRejoint').onclick=()=>this.montre('dInvite');for(const b of document.querySelectorAll('#duo .dRet'))b.onclick=()=>this.retour();
    $('dCopie').onclick=()=>copie($('dCopie'),this.code);$('dLien').onclick=()=>copie($('dLien'),this.adresse());$('dForm').onsubmit=e=>{e.preventDefault();this.entre($('dCode').value)};$('dLance').onclick=()=>this.lance();
    $('dMan1').onclick=$('dMan2').onclick=()=>this.manuel();$('dMForm').onsubmit=e=>{e.preventDefault();this.accepte()};$('dMCopie').onclick=()=>copie($('dMCopie'),$('dMSort').value);for(const i of['dMSort','dAdr'])$(i).onfocus=e=>e.target.select();
    $('cSeul').onclick=()=>this.seul();$('cQuitte').onclick=()=>{G.ui.montre('coupure',false);G.menu()}}
  adresse(){return(/\.github\.io$/.test(location.hostname)?location.origin+location.pathname:SITE)+'?rejoindre='+this.code}
  // --- navigation
  ouvre(p){this.partie=p||null;this.ouvert=true;const G=this.G;G.S.reveille();G.ui.montre('menu',false);G.ui.montre('parties',false);G.ui.montre('duo',true);if(!ici()){$('dAdr').value=SITE;return this.montre('dAilleurs')}if(p)this.cree();else this.montre('dChoix')}
  invite(c){this.ouvre();if(!ici())return;const v=lisCode(c);$('dCode').value=v||'';this.montre('dInvite');if(v)this.dit('dIEtat','Votre ami vous attend. Cliquez sur « Rejoindre ».');$('dGo').focus()}
  montre(id){this.pan=id;for(const p of PANS)$(p).hidden=p!==id;$('duo').scrollTop=0;const f=$(id).querySelector('input[type=text],button');f?.focus()}
  retour(){if(this.G.duo)return;const id=this.pan;this.libere();if(id==='dChoix'||id==='dAilleurs'||this.partie){this.ouvert=false;this.G.ui.montre('duo',false);this.G.ui.accueil();this.G.ui.montre('menu',true);this.partie=null}else this.montre('dChoix')}
  // coupe tout ce qui est en attente ; une partie en cours s'arrête elle-même avant
  libere(){clearTimeout(this.tR);this.D=null;this.lance_=false;if(this.l){this.l.surFerme=null;try{this.l.ferme()}catch{}this.l=null}const s=this.s;this.s=null;s?.ferme();this.man?.ferme?.();this.man=null;this.hote=undefined;for(const i of['dHEtat','dIEtat','dMEtat'])this.dit(i,'');$('dGo').disabled=false;$('dCode').disabled=false;$('dIInfo').hidden=true;$('dLance').disabled=true}
  dit(id,t,v,err){const e=$(id);e.textContent=t?tr(t,v):'';e.classList.toggle('err',!!err)}
  // --- côté hôte
  cree(){this.libere();this.hote=true;this.code=nouveauCode();this.jeton=nouveauCode()+nouveauCode();this.montre('dHote');this.pret=false;this.vueHote();this.dit('dHEtat','Ouverture de la partie…');this.essais=0;this.heberge()}
  heberge(){this.s=heberge(this.code,{lien:l=>this.arrive(l),etat:()=>{if(!this.l)this.dit('dHEtat','En attente de votre ami…')},erreur:e=>{if(e==='pris'&&this.essais++<3&&!this.D){this.s?.ferme();this.code=nouveauCode();$('dCodeV').textContent=this.code;return this.heberge()}if(!this.l)this.dit('dHEtat',ERR[e]||ERR.service,null,true)}})}
  vueHote(){const G=this.G,p=this.partie;$('dCodeV').textContent=this.code||'';if(p){this.role=p.role||'adrien'}for(const r of document.querySelectorAll('#dHote input[name=role]')){r.checked=r.value===this.role;r.onchange=()=>{this.role=r.value;this.salue();modeleHeros(autre(this.role)).catch(()=>{})}}
    const z=$('dDiff');z.textContent='';for(const[k,t]of DIFF){const o=document.createElement('option');o.value=k;o.textContent=tr(t.split(' :')[0]);z.append(o)}z.value=p?.diff||G.opt.diff;z.onchange=()=>this.salue();
    const d=$('dDepart'),L=G.parties.tri().filter(q=>q.duo&&!q.fini);d.textContent='';const o=document.createElement('option');o.value='';o.textContent=tr('Depuis le début');d.append(o);for(const q of L){const o=document.createElement('option');o.value=q.id;o.textContent=nomP(q)+'. '+chapitre(q);d.append(o)}d.value=p?.id||'';$('dDepartL').hidden=!L.length;d.onchange=()=>{const q=L.find(q=>q.id===d.value);this.partie=q||null;if(q){$('dDiff').value=q.diff;this.role=q.role||this.role;for(const r of document.querySelectorAll('#dHote input[name=role]'))r.checked=r.value===this.role}this.salue()};$('dLance').disabled=!this.pret}
  arrive(l){if(this.l&&this.l.ouvert&&!(this.D&&this.D.perdue)){l.ecoute(o=>{if(o.t!=='salut')return;if(this.D&&o.jeton===this.jeton){this.relie(l);return}l.envoie({t:'refus',e:'complet'});setTimeout(()=>l.ferme(),400)});return}
    if(this.D){l.ecoute(o=>{if(o.t!=='salut')return;if(o.jeton!==this.jeton){l.envoie({t:'refus',e:'complet'});setTimeout(()=>l.ferme(),400);return}this.relie(l)});return}
    this.l=l;l.surFerme=()=>{if(this.l!==l)return;this.l=null;this.pret=false;$('dLance').disabled=true;this.dit('dHEtat','Votre ami s’est déconnecté. En attente de son retour…')};
    l.ecoute(o=>{if(o.t!=='salut')return;if(o.v!==VERSION){l.envoie({t:'refus',e:'version'});this.dit('dHEtat',ERR.version,null,true);return}this.pret=true;$('dLance').disabled=false;this.dit('dHEtat','Votre ami est là. Vous pouvez commencer.');this.G.S.joue('grelots',{v:.35});this.salue();$('dLance').focus()})}
  relie(l){l.envoie({t:'salut',v:VERSION,reprise:true});this.l=l;this.G.ui.montre('coupure',false);this.D.rebranche(l)}
  infos(){const p=this.partie;return{role:autre(this.role),diff:$('dDiff').value,z:p?p.z:'route',e:p?p.e:0}}
  salue(){if(this.l&&this.pret)this.l.envoie({t:'salut',v:VERSION,...this.infos()})}
  async lance(){if(!this.l||!this.pret||this.D||this.lance_)return;this.lance_=true;const G=this.G,i=this.infos();let p=this.partie;if(!p){p=G.parties.ajoute(tr('{a} et {b}',{a:NOMS.adrien,b:NOMS.lucie}),i.diff);p.duo=1}p.role=this.role;p.diff=i.diff;G.parties.note(p);
    this.l.envoie({t:'debut',...i,etat:p.etat,jeton:this.jeton});this.demarre({hote:true,moi:this.role,diff:i.diff,z:p.z,e:p.e,etat:p.etat,partie:p})}
  // --- côté invité
  entre(t){const c=lisCode(t);if(!c){this.dit('dIEtat','Ce code n’est pas reconnu. Il compte six caractères.',null,true);$('dCode').focus();return}this.libere();this.hote=false;this.code=c;$('dCode').value=c;$('dGo').disabled=$('dCode').disabled=true;this.dit('dIEtat','Recherche de la partie…');
    this.s=rejoint(c,{lien:l=>this.recu(l),etat:()=>{},erreur:e=>{if(this.l)return;this.s?.ferme();this.s=null;$('dGo').disabled=$('dCode').disabled=false;this.dit('dIEtat',ERR[e]||ERR.service,null,true)}})}
  recu(l){this.l=l;l.envoie({t:'salut',v:VERSION});l.surFerme=()=>{if(this.l!==l)return;this.libere();this.montre('dInvite');this.dit('dIEtat','La liaison a été coupée. Vous pouvez réessayer.',null,true)};
    l.ecoute(o=>{if(o.t==='refus'){l.surFerme=null;this.libere();if(this.pan!=='dManuel')this.montre('dInvite');this.dit('dIEtat',ERR[o.e]||ERR.liaison,null,true)}
      else if(o.t==='salut'){if(o.role){this.montre('dInvite');$('dIInfo').hidden=false;$('dIRole').textContent=tr(o.role==='lucie'?'Vous jouez Lucie, la meilleure amie d’Élise.':'Vous jouez Adrien, le grand frère d’Élise.');$('dISuite').textContent=chapitre(o)+'. '+tr('Difficulté : {t}',{t:tr(o.diff)})+'.';modeleHeros(autre(o.role)).catch(()=>{});this.dit('dIEtat','Vous êtes reliés. La partie commence quand votre ami la lance.')}}
      else if(o.t==='debut'){this.jeton=o.jeton;this.demarre({hote:false,moi:o.role,diff:o.diff,z:o.z,e:o.e,etat:o.etat})}})}
  // --- les deux entrent en jeu
  async demarre(d){const G=this.G,l=this.l;G.opt.diff=d.diff;const D=this.D=new Duo(G,{lien:l,hote:d.hote,moi:d.moi,code:this.code});G.duo=D;this.ouvert=false;D.surPerdu=p=>this.perdu(p);D.surFin=()=>{if(this.D===D)this.libere()};D.K=new Partenaire(G,D.lui);G.ui.montre('duo',false);await D.K.prepare();if(D.mort)return;await G.commenceDuo(D,d.z,d.e,d.etat,d.partie)}
  // --- coupure : on tente de se retrouver tout seuls ; sinon, on continue sans l'autre
  perdu(parti){const G=this.G,D=this.D;if(!D)return;if(G.mode==='jeu'||G.mode==='lecture'){G.modeAv=G.mode;G.mode='pause'}G.J.t.clear();G.ui.montre('pause',false);if(document.pointerLockElement)document.exitPointerLock();
    $('cTitre').textContent=tr(parti?'{n} a quitté la partie':'Liaison interrompue',{n:D.nom()});const peut=!parti&&this.s;$('cTexte').textContent=tr(parti?'Vous pouvez continuer seul depuis le dernier point de sauvegarde, ou revenir à l’accueil.':peut?'Nous essayons de retrouver {n}. Gardez cette page ouverte.':'La liaison avec {n} est perdue. Vous pouvez continuer seul depuis le dernier point de sauvegarde.',{n:D.nom()});$('cRond').hidden=!peut;G.ui.montre('coupure',true);$('cSeul').focus();if(peut&&!this.hote)this.cherche()}
  cherche(){clearTimeout(this.tR);const D=this.D;if(!D||!D.perdue||D.mort)return;this.s?.ferme();const encore=()=>{clearTimeout(this.tR);this.tR=setTimeout(()=>this.cherche(),2500)};this.s=rejoint(this.code,{lien:l=>{l.envoie({t:'salut',v:VERSION,jeton:this.jeton});l.surFerme=encore;l.ecoute(o=>{if(o.t==='salut'){this.l=l;this.G.ui.montre('coupure',false);D.rebranche(l)}else if(o.t==='refus')encore()})},erreur:encore})}
  seul(){const G=this.G,D=G.duo,s=G.sauvegarde,recit=D?.enRecit;D?.ferme();this.libere();G.ui.montre('coupure',false);if(!G.partie)G.partie=G.parties.ajoute('',G.opt.diff,{z:s.z,e:s.e,etat:s.etat});G.partie.duo=0;G.parties.note(G.partie);G.enCapture=false;G.cri=null;G.gele=false;if(recit)return G.commence(s.z,s.e,s.etat,G.partie);const va=()=>{if(G.enVoyage)return setTimeout(va,60);G.recharge()};G.mode='pause';va()}
  // --- secours sans service : deux textes à s'envoyer
  async manuel(){const hote=this.hote!==false&&this.pan==='dHote';this.libere();this.hote=hote;if(hote){this.jeton=nouveauCode()+nouveauCode();this.code=null}this.montre('dManuel');$('dMSort').value=$('dMEntre').value='';$('dMAide').textContent=tr(hote?'Envoyez ce texte à votre ami, puis collez sa réponse dessous. Gardez la page ouverte.':'Collez ici le texte envoyé par votre ami. Une réponse apparaîtra : renvoyez-la-lui.');$('dM1').hidden=!hote;$('dMOk').textContent=tr(hote?'Se relier':'Préparer la réponse');
    if(!hote)return;try{this.dit('dMEtat','Préparation de l’invitation…');this.man=await invitation({lien:l=>{this.pret=false;this.montre('dHote');this.vueHote();$('dCodeV').textContent='…';this.arrive(l)}});$('dMSort').value=this.man.texte;this.dit('dMEtat','')}catch{this.dit('dMEtat',ERR.navigateur,null,true)}}
  async accepte(){const t=$('dMEntre').value;try{if(this.hote){await this.man.accepte(t);this.dit('dMEtat','Liaison en cours…')}else{this.man=await repond(t,{lien:l=>{this.recu(l)}});$('dMSort').value=this.man.texte;$('dM1').hidden=false;this.dit('dMEtat','Renvoyez cette réponse à votre ami. La liaison se fera toute seule.')}}catch{this.dit('dMEtat','Ce texte est incomplet. Copiez-le en entier et recommencez.',null,true)}}
}
