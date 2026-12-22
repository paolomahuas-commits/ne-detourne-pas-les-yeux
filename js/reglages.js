// Réglages : une seule table décrit chaque option ; l'écran en est tiré et le jeu, visible à droite, change en direct.
import {ACTIONS} from './touches.js';
import {BOUTONS} from './manette.js';
import {tr,langue} from './langue.js';
const $=i=>document.getElementById(i);
export const DEF={qualite:'moyen',reso:'auto',fov:68,lum:1,contraste:1,style:'normal',grain:1,halo:1,aberr:1,neige:1,ips:0,compteur:false,
  vol:.9,vFx:1,vAmb:1,vMus:1,vSurs:1,casque:true,nuit:false,mono:false,
  sens:1,inverse:false,lissage:0,courir:'tenir',yeux:'tenir',touches:{},sensM:1,boutons:{},
  langue:'fr',diff:'normale',indices:5,repere:'bloque',viseur:'toujours',objBref:false,
  secousses:1,balance:1,deform:1,clign:false,lisible:false,sst:true,sstT:1,sstF:'aucun',sons:false,lampe:1};
export const STYLES=['normal','film','camescope','nb','nuit','rouge'];
export function options(v){const o={...DEF,...(v||{})};if(v&&typeof v.balance==='boolean')o.balance=v.balance?1:0;o.touches={...(v?.touches||{})};o.boutons={...(v?.boutons||{})};for(const k in o)if(!(k in DEF))delete o[k];return o}
const pc=v=>Math.round(v*100)+(langue()==='en'?'%':' %'),dec=v=>langue()==='en'?v.toFixed(2):v.toFixed(2).replace('.',',');
const L=(k,t,d,o)=>({k,t,d,c:'liste',o}),C=(k,t,d,min,max,pas,f=pc)=>({k,t,d,c:'curseur',min,max,pas,f}),B=(k,t,d)=>({k,t,d,c:'bascule'});
export const DIFF=[['histoire','Histoire : il voit mal et vous laisse du temps'],['normale','Normale : l’expérience prévue'],['cauchemar','Cauchemar : il voit loin et court plus vite']];
const TABLE={
  Image:[L('qualite','Qualité de l’image','Le décor complet change au chapitre suivant.',[['bas','Légère'],['moyen','Moyenne'],['haut','Haute']]),
    L('reso','Résolution','« Automatique » baisse la finesse si l’image saccade.',[['auto','Automatique'],['1','Complète'],['0.75','Trois quarts'],['0.5','Moitié']]),
    C('fov','Champ de vision','Plus large, vous voyez davantage sur les côtés.',55,95,1,v=>v+'°'),
    C('lum','Luminosité','Les sapins du fond doivent rester à peine visibles.',.6,2,.05),C('contraste','Contraste','',.8,1.3,.02),
    L('style','Style d’image','',[['normal','Réaliste'],['film','Vieux film'],['camescope','Caméscope de 2006'],['nb','Noir et blanc'],['nuit','Nuit froide'],['rouge','Noir et rouge']]),
    C('grain','Grain de l’image','',0,2,.1),C('halo','Halo des lumières','',0,2,.1),C('aberr','Franges de couleur','Léger décalage des couleurs au bord de l’image.',0,2,.1),
    C('neige','Quantité de neige','La réduire allège aussi le calcul.',.2,1,.1),
    L('ips','Images par seconde','Limiter réduit le bruit du ventilateur.',[[0,'Sans limite'],[60,'60 au maximum'],[30,'30 au maximum']]),B('compteur','Afficher les images par seconde',''),{c:'bouton',t:'Plein écran',b:'Activer ou quitter',fn:'plein'}],
  Son:[C('vol','Volume général','',0,1,.02),C('vFx','Effets','Pas, portes, clochettes, souffle.',0,1,.05),C('vAmb','Ambiance','Vent et bourdonnements.',0,1,.05),C('vMus','Musique','',0,1,.05),C('vSurs','Sursauts','Les sons les plus violents.',.2,1,.05),
    L('casque','Écoute','Au casque, vous entendez d’où il vient.',[[true,'Casque'],[false,'Haut-parleurs']]),B('nuit','Mode nuit','Rapproche les sons faibles et les sons forts.'),B('mono','Son mono','Le même son dans les deux oreilles.'),{c:'bouton',t:'Tester le son',b:'Écouter les clochettes',fn:'test'}],
  Commandes:[C('sens','Sensibilité de la souris','',.2,3,.05,dec),B('inverse','Inverser l’axe vertical',''),C('lissage','Lissage de la souris','Mouvements plus doux, moins directs.',0,1,.1),
    L('courir','Courir','',[['tenir','Maintenir la touche'],['bascule','Appuyer une fois']]),L('yeux','Fermer les yeux, retenir son souffle','',[['tenir','Maintenir la touche'],['bascule','Appuyer une fois']]),{c:'touches'},{c:'boutons'}],
  Jeu:[L('diff','Difficulté','Modifiable à tout moment.',DIFF.map(([v,t])=>[v,t.split(' :')[0]])),L('indices','Indices si vous êtes bloqué','La touche d’indice fonctionne toujours.',[[0,'Jamais'],[3,'Après 3 minutes'],[5,'Après 5 minutes'],[10,'Après 10 minutes']]),
    L('repere','Repère du prochain but','Un losange et sa distance, à l’écran.',[['jamais','Jamais'],['bloque','Quand le jeu le juge utile'],['tab','Aussi avec la touche d’objectif'],['toujours','Toujours']]),B('objBref','Masquer l’objectif après quelques secondes','Sinon, il reste affiché en haut à gauche.'),L('viseur','Point au centre de l’écran','',[['toujours','Toujours'],['cible','Sur un objet seulement'],['jamais','Jamais']])],
  Confort:[C('secousses','Tremblements de l’image','',0,1,.1),C('balance','Balancement de la marche','',0,1,.1),C('deform','Déformation par la peur','L’image se trouble quand il est proche.',0,1,.1),B('clign','Réduire les clignotements','Lampe et lumières restent stables.'),
    B('sst','Sous-titres',''),L('sstT','Taille des sous-titres','',[[.85,'Petite'],[1,'Normale'],[1.3,'Grande'],[1.65,'Très grande']]),L('sstF','Fond des sous-titres','',[['aucun','Aucun'],['leger','Léger'],['plein','Opaque']]),B('sons','Décrire les sons importants','Par exemple : « Clochettes, à gauche ».'),B('lisible','Écriture simple pour les lettres','Remplace les écritures à la main.')]};
export class Reglages{
  constructor(G){this.G=G;this.on='Image';const n=$('rOnglets');for(const k in TABLE){const b=document.createElement('button');b.id='ong-'+k;b.setAttribute('role','tab');b.setAttribute('aria-controls','rListe');b.onclick=()=>this.montre(k);n.append(b)}
    n.addEventListener('keydown',e=>{const K=Object.keys(TABLE),d=e.code==='ArrowRight'?1:e.code==='ArrowLeft'?-1:0;if(!d)return;e.preventDefault();this.montre(K[(K.indexOf(this.on)+d+K.length)%K.length]);$('ong-'+this.on).focus()});
    $('bOrigine').onclick=()=>{const b=$('bOrigine');if(!b.dataset.sur){b.dataset.sur=1;b.textContent=tr('Confirmer : tout remettre à zéro');clearTimeout(this.tO);this.tO=setTimeout(()=>this.calme(),4000);return}this.calme();const o=G.opt;for(const k in DEF)if(k!=='langue')o[k]=k==='touches'||k==='boutons'?{}:DEF[k];G.options();this.montre(this.on)}}
  calme(){const b=$('bOrigine');delete b.dataset.sur;b.textContent=tr('Rétablir les réglages d’origine')}
  ouvre(k){document.body.classList.add('regl');this.G.ui.montre('reglages',true);this.montre(k||this.on);$('ong-'+this.on).focus()}
  ferme(){this.fin?.();document.body.classList.remove('regl');this.G.ui.montre('reglages',false)}
  montre(k){this.fin?.();this.on=k;for(const q in TABLE){const b=$('ong-'+q),s=q===k;b.textContent=tr(q);b.setAttribute('aria-selected',s);b.tabIndex=s?0:-1}const z=$('rListe');z.textContent='';z.scrollTop=0;for(const l of TABLE[k])this.ligne(z,l)}
  ligne(z,l){const G=this.G,o=G.opt;if(l.c==='touches')return this.touches(z);if(l.c==='boutons')return this.boutons(z);const d=document.createElement('div');d.className='lig';const g=document.createElement('div');g.className='lib';const t=document.createElement(l.k?'label':'span');t.textContent=tr(l.t);g.append(t);if(l.d){const p=document.createElement('small');p.textContent=tr(l.d);p.id='d-'+l.k;g.append(p)}d.append(g);let e;
    const change=v=>{o[l.k]=v;G.options(l.k)};
    if(l.c==='bouton'){e=document.createElement('button');e.className='pt';e.textContent=tr(l.b);e.onclick=()=>G.actionR(l.fn)}
    else if(l.c==='liste'){e=document.createElement('select');for(const[v,n]of l.o){const q=document.createElement('option');q.textContent=tr(n);q.value=String(v);e.append(q)}e.value=String(o[l.k]);e.onchange=()=>change(l.o.find(q=>String(q[0])===e.value)[0])}
    else if(l.c==='bascule'){e=document.createElement('input');e.type='checkbox';e.checked=!!o[l.k];e.onchange=()=>change(e.checked)}
    else{const w=document.createElement('div');w.className='cur';e=document.createElement('input');e.type='range';e.min=l.min;e.max=l.max;e.step=l.pas;e.value=o[l.k];const n=document.createElement('output');n.textContent=l.f(+e.value);e.oninput=()=>{n.textContent=l.f(+e.value);change(+e.value)};w.append(e,n);d.append(w)}
    if(l.k){e.id='o-'+l.k;t.htmlFor=e.id;if(l.d)e.setAttribute('aria-describedby','d-'+l.k)}if(l.c!=='curseur')d.append(e);z.append(d)}
  touches(z){const G=this.G,h=document.createElement('h3');h.textContent=tr('Touches');z.append(h);const p=document.createElement('p');p.className='aideT';p.textContent=tr('Choisissez une ligne, puis appuyez sur la nouvelle touche. Les flèches et la souris fonctionnent toujours. Échap met en pause.');z.append(p);
    for(const a in ACTIONS){const d=document.createElement('div');d.className='lig';const s=document.createElement('span');s.textContent=tr(ACTIONS[a][0]);const b=document.createElement('button');b.className='kbd';b.id='t-'+a;b.textContent=G.touches.nom(a);b.setAttribute('aria-label',tr(ACTIONS[a][0])+', '+G.touches.nom(a));b.onclick=()=>this.ecoute(a,b);d.append(s,b);z.append(d)}}
  // manette : même principe, un bouton par action
  boutons(z){const M=this.G.manette,h=document.createElement('h3');h.textContent=tr('Manette');z.append(h);const p=document.createElement('p');p.className='aideT';p.textContent=tr('Choisissez une ligne, puis appuyez sur le nouveau bouton de la manette. Les sticks servent toujours à se déplacer et à regarder. Échap annule.');z.append(p);
    this.ligne(z,C('sensM','Sensibilité du regard à la manette','',.3,2.5,.05,dec));for(const a in BOUTONS){const d=document.createElement('div');d.className='lig';const s=document.createElement('span');s.textContent=tr(ACTIONS[a][0]);const b=document.createElement('button');b.className='kbd';b.id='m-'+a;b.textContent=M.nom(a);b.setAttribute('aria-label',tr(ACTIONS[a][0])+', '+M.nom(a));b.onclick=()=>this.ecouteB(a,b);d.append(s,b);z.append(d)}}
  ecouteB(a,b){this.fin?.();const G=this.G,M=G.manette;b.classList.add('att');b.textContent=tr(M.lire()?'Appuyez…':'Aucune manette');const f=e=>{if(e.code==='Escape'){e.preventDefault();e.stopImmediatePropagation();this.fin()}};
    this.fin=()=>{removeEventListener('keydown',f,true);this.fin=null;M.attente=null;for(const q in BOUTONS){const c=$('m-'+q);if(c){c.classList.remove('att');c.textContent=M.nom(q)}}};addEventListener('keydown',f,true);
    if(!M.lire()){setTimeout(()=>{if(b.classList.contains('att'))this.fin?.()},1800);return}M.attente=i=>{M.mets(a,i);G.options('boutons');this.fin?.()}}
  ecoute(a,b){this.fin?.();const G=this.G;b.classList.add('att');b.textContent=tr('Appuyez…');const f=e=>{e.preventDefault();e.stopImmediatePropagation();if(e.code&&e.code!=='Escape'&&!/^(Arrow|Meta|OS|F\d|Alt|Control)/.test(e.code)){G.touches.mets(a,e.code);G.options('touches')}this.fin()};
    this.fin=()=>{removeEventListener('keydown',f,true);this.fin=null;for(const q in ACTIONS){const c=$('t-'+q);if(c){c.classList.remove('att');c.textContent=G.touches.nom(q)}}};addEventListener('keydown',f,true)}
}
