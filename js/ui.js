// Interface : sous-titres, objectif, indices, repère, lettres, parties, pause.
import {code,chapitre,ilYA,minutes,nomP} from './parties.js';
import {ACTIONS} from './touches.js';
import {DIFF} from './reglages.js';
import {tr,langue} from './langue.js';
const $=i=>document.getElementById(i);const esc=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
const el=(b,c,t)=>{const e=document.createElement(b);if(c)e.className=c;if(t!==undefined)e.textContent=t;return e};
const maj=t=>t[0].toUpperCase()+t.slice(1),insec=t=>t.replace(/\((\d) (sur|of) (\d)\)$/,'($1\u00a0$2\u00a0$3)'),MENUS=['menu','avert','parties','pause','fin','reglages','commandes'];
// sons décrits pour qui joue sans le son ; les pas du joueur n'en font pas partie
const SONS={grelots:'Clochettes',cri:'Hurlement',coups:'Coups sourds',murmure:'Murmures d’enfants',fredonne:'Une enfant fredonne',souffle_lui:'Respiration rauque',porte_claque:'Une porte claque',racle:'Raclement',craque:'Craquement',glisse:'Un glissement dans la neige',pas_lui:'Pas lourds',cloche1:'Cloche',cloche2:'Cloche',cloche3:'Cloche',boite:'Boîte à musique',hautparleur:'Musique de Noël déformée',etincelle:'Étincelles'};
export class UI{
  constructor(G){this.G=G;this.file=[];this.vS={}}
  prog(p,t){$('barre').style.width=(p*100).toFixed(0)+'%';if(t)$('etatc').textContent=t}
  sous(t,cl=''){const e=$('sous');if(!this.G.opt.sst)t='';e.className='sous '+cl+(t?' vis':'');if(t)e.textContent=t}
  objectif(t){const e=$('obj');if(!t){clearTimeout(this.to);e.classList.remove('vis');$('objt').textContent=$('pobj').textContent='';return}$('objt').textContent=$('pobj').textContent=insec(tr(t));this.voitObj(9)}
  voitObj(d){const e=$('obj');e.classList.add('vis');clearTimeout(this.to);if(this.G.opt.objBref)this.to=setTimeout(()=>e.classList.remove('vis'),d*1000)} // l'objectif reste affiché, sauf réglage contraire
  rappel(){const e=$('obj');if(!$('objt').textContent)return;this.voitObj(5);e.classList.remove('note');void e.offsetWidth;e.classList.add('note')}
  invite(k,t){const e=$('inv');const c=k?k+'|'+t:'';if(c===this.ci)return;this.ci=c;e.classList.toggle('vis',!!k);if(k){$('invk').textContent=this.G.tk(k);$('invt').textContent=tr(t)}}
  insiste(){const e=$('inv');e.classList.remove('bat');void e.offsetWidth;e.classList.add('bat')} // dans une cachette, les touches de marche rappellent la touche pour sortir
  aide(k,t,d=7){const e=$('aide');$('aidek').textContent=this.G.tk(k);t=tr(t).replace(/\b(Maj|Shift)\b/,this.G.tk('co'));$('aidet').textContent=t[0].toUpperCase()+t.slice(1);e.classList.add('vis');clearTimeout(this.ta);this.ta=setTimeout(()=>e.classList.remove('vis'),d*1000)}
  hud(v){$('hud').style.visibility=v?'':'hidden'}
  finAide(){clearTimeout(this.ta);$('aide').classList.remove('vis');this.finIndice()}
  indice(t,n){$('indiceN').textContent=tr('Indice {n} sur 3',{n});$('indiceT').textContent=t;$('indiceK').textContent=this.G.tk('in');$('indiceS').hidden=n>2;$('indice').classList.add('vis');clearTimeout(this.ti);this.ti=setTimeout(()=>this.finIndice(),(9+t.length*.075)*1000)}
  finIndice(){clearTimeout(this.ti);$('indice').classList.remove('vis')}
  sauvee(){const e=$('sauv');e.classList.add('vis');clearTimeout(this.ts);this.ts=setTimeout(()=>e.classList.remove('vis'),2600)}
  // repère du but : losange posé sur l'endroit, ou flèche au bord de l'écran quand il est hors champ
  repere(p,cam,d){const e=$('rep');if(!p){if(this.rv){this.rv=false;e.classList.remove('vis')}return}const W=innerWidth,H=innerHeight,v=p.clone().project(cam),der=p.clone().applyMatrix4(cam.matrixWorldInverse).z>0;let x=v.x,y=v.y;const hors=der||Math.abs(x)>.93||Math.abs(y)>.88;let a=0;if(hors){if(der){x=-x;y=-y}if(der&&Math.abs(y)<.3)y=-.3;const k=1/Math.max(Math.abs(x)/.93,Math.abs(y)/.86,1e-6);x*=k;y*=k;a=Math.atan2(x*W,y*H)*180/Math.PI}
    e.classList.toggle('bord',hors);if(hors)e.style.setProperty('--a',a.toFixed(0)+'deg');e.style.transform=`translate(${((x*.5+.5)*W).toFixed(1)}px,${((.5-y*.5)*H).toFixed(1)}px)`;const t=Math.max(1,Math.round(d))+' m';if(t!==this.rd){this.rd=t;e.lastElementChild.textContent=t}if(!this.rv){this.rv=true;e.classList.add('vis')}}
  ips(v){const e=$('ips');e.hidden=!v;if(v)e.textContent=v+tr(' i/s')}
  cam(t){const s=Math.floor(t);if(s===this.vC)return;this.vC=s;const d=v=>String(v).padStart(2,'0');$('recT').textContent=`24.12.2006   ${d(Math.floor(s/3600))}:${d(Math.floor(s/60)%60)}:${d(s%60)}`}
  // description des sons, avec leur direction
  son(n,o){const G=this.G,t=SONS[n],S=G.S;if(!G.opt.sons||!t||G.mode!=='jeu')return;const now=performance.now();if(now-(this.vS[n]||0)<4200)return;let d='';if(o.p&&S.oreille){const x=o.p.x-S.oreille.x,z=o.p.z-S.oreille.z,k=Math.hypot(x,z);if(k>30)return;if(k>.8){const f=S.avant,q=Math.hypot(f.x,f.z)||1,av=(x*f.x+z*f.z)/q/k,dr=(x*-f.z+z*f.x)/q/k;d=', '+tr(Math.abs(dr)>.5?(dr>0?'à droite':'à gauche'):av<0?'derrière vous':'devant vous')}}this.vS[n]=now;const e=el('div','',tr(t)+d);$('sons').append(e);setTimeout(()=>e.remove(),2800);while($('sons').children.length>4)$('sons').firstChild.remove()}
  souffle(v,on){const e=$('souf');if(on!==this.so){this.so=on;e.classList.toggle('vis',on);$('hud').classList.toggle('jauge',on);if(on)$('soufT').textContent=tr('{k} : retenir son souffle',{k:this.G.tk('ye')})}if(on)$('soufb').style.transform=`scaleX(${v.toFixed(3)})`}
  point(v){const o=this.G.opt.viseur,c=v+o;if(c!==this.pv){this.pv=c;const e=$('pt');e.className=v;e.hidden=o==='jamais'||o==='cible'&&!v}}
  carte(n,t){const e=$('carte');$('carten').textContent=tr(n);$('cartet').textContent=tr(t);e.classList.add('vis');setTimeout(()=>e.classList.remove('vis'),4600)}
  texte(t,cl=''){const e=$('plein');e.className=(t?'vis ':'')+cl;if(t)e.innerHTML=esc(tr(t)).replace(/\n/g,'<br>')}
  lire(d){const e=$('lettre');$('kLit').textContent=this.G.tk('ag');$('feuille').className='feuille '+(d.style||'')+(d.dessin&&d.style!=='tableau'?' avec':'');$('ltitre').textContent=tr(d.titre||'');{const c=$('ldessin');c.hidden=!d.dessin;if(d.dessin){const[f,w,h]=d.dessin;c.width=w;c.height=h;f(c.getContext('2d'),w,h);c.setAttribute('aria-label',tr(d.legende||'Dessin'))}}$('ltexte').innerHTML=esc(tr(d.texte||'')).split('\n\n').filter(p=>p).map(p=>'<p>'+p.replace(/\n/g,'<br>')+'</p>').join('');$('lsigne').textContent=tr(d.signe||'');$('feuille').scrollTop=0;e.classList.add('vis');this.lit=true;return new Promise(r=>this.finL=r)}
  ferme(){if(!this.lit)return false;this.lit=false;$('lettre').classList.remove('vis');const f=this.finL;this.finL=null;f?.();return true}
  montre(id,v){$(id).classList.toggle('vis',v);document.body.classList.toggle('menus',MENUS.some(i=>$(i).classList.contains('vis')))}
  // apparence choisie dans les réglages
  apparence(o){const h=$('hud');h.style.setProperty('--st',o.sstT);$('sous').dataset.f=o.sstF;if(!o.sst)this.sous('');document.body.classList.toggle('lisible',o.lisible);document.body.classList.toggle('cam',o.style==='camescope');if(this.G.but)this.voitObj(9);if(!o.compteur)this.ips(0);this.ci=null}
  // --- langue : deux drapeaux en haut à droite de tous les menus
  drapeaux(){for(const b of $('langues').children)b.onclick=()=>{this.G.opt.langue=b.lang;this.G.options('langue')}}
  langue(){for(const b of $('langues').children)b.setAttribute('aria-pressed',b.lang===langue());const G=this.G;this.ci=this.pv=null;if(G.but){$('objt').textContent=$('pobj').textContent=insec(tr(G.but))}this.commandes();this.accueil();this.difficultes(document.querySelector('#nListe input:checked')?.value||G.opt.diff);if(G.mode==='pause')this.pause();if(G.finT){$('fint').textContent=tr(G.finT[0]);$('fins').textContent=tr(G.finT[1])}this.so=undefined;$('rec').firstElementChild.textContent=langue()==='en'?'REC':'ENR'}
  // --- parties
  boutonCode(p){const b=el('button','code');b.type='button';const c=code(p),s=el('span','',c);b.append(tr('Code de reprise :')+' ',s);b.title=tr('Copier le code');b.setAttribute('aria-label',tr('Copier le code')+' '+c);b.onclick=()=>{const fait=t=>{b.lastChild.textContent=c+t;clearTimeout(b.t);b.t=setTimeout(()=>b.lastChild.textContent=c,2200)};const secours=()=>{const r=document.createRange();r.selectNodeContents(s);const q=getSelection();q.removeAllRanges();q.addRange(r);fait('  '+tr('sélectionné'))};try{navigator.clipboard.writeText(c).then(()=>fait('  '+tr('copié')),secours)}catch{secours()}};return b}
  accueil(){const P=this.G.parties,d=P.derniere();$('bContinuer').hidden=!d;if(d)$('cSous').textContent=`${nomP(d)}. ${chapitre(d)}. ${maj(ilYA(d.maj))}.`;this.parties()}
  parties(){const G=this.G,P=G.parties,z=$('pListe');z.textContent='';const L=P.tri();$('pVide').hidden=!!L.length;$('pOu').textContent=P.ou();
    for(const p of L){const d=el('div','partie');d.append(el('b','',nomP(p)));const a=el('div','act'),r=el('button','pt',tr(p.fini?'Revivre la fin':'Reprendre')),s=el('button','pt sup',tr('Supprimer'));r.onclick=()=>G.reprendsPartie(p);s.onclick=()=>{if(!s.dataset.sur){s.dataset.sur=1;s.textContent=tr('Confirmer');setTimeout(()=>{delete s.dataset.sur;s.textContent=tr('Supprimer')},3500);return}P.supprime(p.id);this.accueil()};r.setAttribute('aria-label',r.textContent+', '+nomP(p));s.setAttribute('aria-label',tr('Supprimer')+', '+nomP(p));a.append(r,s);
      const g=el('div');g.append(el('p','',`${p.fini?tr('Terminée, fin « {t} »',{t:tr(p.fini)}):chapitre(p)}. ${maj(tr('{t} de jeu',{t:minutes(p.duree)}))}. ${tr('Difficulté : {t}',{t:tr(p.diff)})}. ${maj(ilYA(p.maj))}.`),this.boutonCode(p));d.append(a,g);z.append(d)}}
  difficultes(v){const z=$('nListe');z.textContent='';for(const[k,t]of DIFF){const l=el('label'),i=el('input');i.type='radio';i.name='diff';i.value=k;i.checked=k===v;l.append(i,tr(t));z.append(l)}}
  commandes(){const z=$('cListe'),G=this.G;z.textContent='';const P=G.manette?.actif?G.manette:null,n=a=>P?P.nom(a):G.touches.nom(a),L=[[tr('Se déplacer'),P?P.nom('bouger'):['av','ga','re','dr'].map(n).join(' ')],[tr('Regarder autour de soi'),tr(P?'Stick droit':'Souris')],...['co','ag','la','ye','ob','in'].map(a=>[tr(ACTIONS[a][0]),P?n(a):a==='ag'?tr('{k} ou clic gauche',{k:n(a)}):a==='la'?tr('{k} ou clic droit',{k:n(a)}):n(a)]),[tr('Mettre en pause'),P?n('pa'):tr('Échap ou {k}',{k:n('pa')})]];if(P)L.push([tr('Revenir en arrière dans les menus'),n('b')]);for(const[a,b]of L){const d=el('div','lig');d.append(el('span','',a),el('kbd','',b));z.append(d)}}
  pause(){const G=this.G,p=G.partie,z=$('pinfo');z.textContent='';if(p){z.append(el('div','',`${nomP(p)}. ${maj(tr('{t} de jeu',{t:minutes(p.duree)}))}. ${tr('Dernière sauvegarde {t}.',{t:ilYA(p.maj)})}`),this.boutonCode(p))}}
}
