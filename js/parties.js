// Les parties : plusieurs parties en parallèle, enregistrées dans le navigateur (et dans le compte Claude quand le jeu y tourne), et un code de reprise.
import {tr,langue} from './langue.js';
const CLE='ndply-parties',VIEUX='ndply-sauvegarde';
export const lis=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}},ecris=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch{return false}};
export const CHAP={route:'La route',place:'Saint-Orvain',maison:'La maison',eglise:'L’église',crypte:'La crypte',foret:'La forêt des enfants',antre:'L’antre'};
const ZC=Object.keys(CHAP),ETAPES=[1,2,4,1,1,1,1],DR=['yeux','f1','f2','f3','courant','manivelle','cle','carotte','t0','t1','n0','n1','n2','voeu'],DF=['histoire','normale','cauchemar'],A32='0123456789ABCDEFGHJKMNPQRSTVWXYZ';
export const chapitre=s=>tr('Chapitre {n} : {t}',{n:ZC.indexOf(s.z)+1,t:tr(CHAP[s.z]||'')});
// --- code de reprise : 40 bits (lieu, étape, difficulté, objets trouvés, minutes, contrôle) en huit caractères sans ambiguïté
const controle=p=>{let h=2166136261;for(let i=0;i<5;i++){h^=(p>>>(i*6))&63;h=Math.imul(h,16777619)}h^=h>>>15;return h&2047},masque=c=>(Math.imul(c+77,2654435761)>>>3)&0x1fffffff;
export function code(s){if(!s||!ZC.includes(s.z))return'';let f=0;DR.forEach((k,i)=>{if(s.etat?.[k])f|=1<<i});const p=ZC.indexOf(s.z)|Math.min(7,s.e)<<3|Math.max(0,DF.indexOf(s.diff||'normale'))<<6|f<<8|Math.min(127,Math.round((s.duree||0)/60))<<22,c=controle(p);let v=BigInt((p^masque(c))>>>0)*2048n+BigInt(c),t='';for(let i=0;i<8;i++){t=A32[Number(v&31n)]+t;v>>=5n}return t.slice(0,4)+'-'+t.slice(4)}
export function decode(t){t=(t||'').toUpperCase().replace(/O/g,'0').replace(/[IL]/g,'1').replace(/U/g,'V').replace(/[^0-9A-Z]/g,'');if(t.length!==8)return null;let v=0n;for(const c of t){const i=A32.indexOf(c);if(i<0)return null;v=v*32n+BigInt(i)}const c=Number(v&2047n),p=(Number(v>>11n)^masque(c))>>>0;if(controle(p)!==c)return null;const z=p&7,e=p>>>3&7,d=p>>>6&3;if(z>=ZC.length||e>ETAPES[z]||d>2)return null;const etat={yeux:false};DR.forEach((k,i)=>{if(p>>>(8+i)&1)etat[k]=k==='yeux'?true:1});return{z:ZC[z],e,etat,diff:DF[d],duree:(p>>>22&127)*60}}
export const ilYA=t=>{const m=Math.round((Date.now()-t)/6e4);if(m<1)return tr('à l’instant');if(m<60)return tr(m>1?'il y a {n} minutes':'il y a une minute',{n:m});const h=Math.round(m/60);if(h<24)return tr(h>1?'il y a {n} heures':'il y a une heure',{n:h});const j=Math.round(h/24);return j<2?tr('hier'):j<30?tr('il y a {n} jours',{n:j}):tr('le {n}',{n:new Date(t).toLocaleDateString(langue()==='en'?'en-GB':'fr-FR',{day:'numeric',month:'long'})})};
export const nomP=p=>{const m=/^(?:Partie|Game) (\d+)$/.exec(p.nom);return m?tr('Partie {n}',{n:m[1]}):p.nom}; // les noms donnés d'office suivent la langue
export const minutes=s=>{const m=Math.round((s||0)/60);return m<1?tr('moins d’une minute'):m<60?tr(m>1?'{n} minutes':'une minute',{n:m}):`${Math.floor(m/60)} h ${String(m%60).padStart(2,'0')}`};
export class Parties{
  constructor(){const d=lis(CLE);this.liste=Array.isArray(d?.liste)?d.liste.filter(p=>p&&ZC.includes(p.z)):[];this.suppr=d?.suppr||[];this.local=ecris(CLE,d||{liste:[],suppr:[]});this.att={};this.surChange=null;
    const v=lis(VIEUX);if(v&&ZC.includes(v.z)&&!this.liste.length){this.ajoute('Partie 1','normale',{z:v.z,e:v.e,etat:v.etat||{}});try{localStorage.removeItem(VIEUX)}catch{}}}
  nom(){let n=1;const m=n=>tr('Partie {n}',{n});while(this.liste.some(p=>nomP(p)===m(n)))n++;return m(n)}
  ajoute(nom,diff,s={z:'route',e:0,etat:{yeux:false}}){const p={id:Date.now().toString(36)+Math.random().toString(36).slice(2,6),nom:(nom||'').trim().slice(0,28)||this.nom(),diff,z:s.z,e:s.e,etat:{...s.etat},duree:s.duree||0,maj:Date.now(),cree:Date.now(),morts:0,fini:null};this.liste.push(p);this.note(p);return p}
  note(p){p.maj=Date.now();this.garde();this.envoie('p-'+p.id,p)}
  supprime(id){this.liste=this.liste.filter(p=>p.id!==id);this.suppr=[...this.suppr,id].slice(-60);this.garde();this.envoie('p-'+id,{id,suppr:true,maj:Date.now()})}
  garde(){this.local=ecris(CLE,{liste:this.liste,suppr:this.suppr})}
  tri(){return[...this.liste].sort((a,b)=>b.maj-a.maj)}
  derniere(){return this.tri().find(p=>!p.fini)||null}
  // --- copie dans le compte Claude de la personne, visible d'elle seule ; absente partout ailleurs
  async relie(reglages){try{const c=window.claude;if(!c?.use)return;const[db,user]=await Promise.all([c.use('db'),c.use('user')]);const id=db&&user?await user.id():null;if(!id)return;const col=db.collection('data/users/'+id),s=await col.get();this.col=col;let neuf=false;const vus={};
      for(const d of s.docs){const p=structuredClone(d.data()||{});if(d.id==='reglages'){vus.reglages=p;continue}if(!p.id)continue;vus[p.id]=p;if(p.suppr){if(this.liste.some(q=>q.id===p.id)){this.liste=this.liste.filter(q=>q.id!==p.id);neuf=true}continue}if(this.suppr.includes(p.id)||!ZC.includes(p.z))continue;const q=this.liste.find(q=>q.id===p.id);if(!q){this.liste.push(p);neuf=true}else if(p.maj>q.maj){Object.assign(q,p);neuf=true}}
      for(const p of this.liste)if(!vus[p.id]||p.maj>vus[p.id].maj)this.envoie('p-'+p.id,p);for(const i of this.suppr)if(vus[i]&&!vus[i].suppr)this.envoie('p-'+i,{id:i,suppr:true,maj:Date.now()});
      if(neuf)this.garde();reglages?.(vus.reglages||null);this.surChange?.()}catch(e){console.warn('sauvegarde en ligne indisponible',e?.code||e)}}
  envoie(doc,v){if(!this.col)return;this.att[doc]=structuredClone(v);if(!this.enCours)this.vide()}
  async vide(){this.enCours=true;for(let k;k=Object.keys(this.att)[0];){const v=this.att[k];delete this.att[k];for(let i=0;i<2;i++){try{await this.col.doc(k).set(v);break}catch(e){if(i||e?.code!=='unavailable'){console.warn('sauvegarde en ligne refusée',e?.code||e);break}await new Promise(r=>setTimeout(r,900+Math.random()*900))}}}this.enCours=false}
  ou(){return tr(this.col?'Vos parties sont gardées dans votre compte Claude. Vous seul les voyez.':this.local?'Vos parties sont gardées dans ce navigateur. Le code permet de reprendre sur un autre ordinateur.':'Ce navigateur ne garde rien en mémoire. Notez le code de reprise avant de quitter.')}
}
