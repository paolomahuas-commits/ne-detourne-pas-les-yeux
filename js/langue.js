// Langue du jeu. Le français écrit dans le code sert de clé ; l'anglais vient de langue_en.js. Tout passe par tr(), y compris les textes peints.
import {EN,MOTIFS} from './langue_en.js';
let l='fr';export const manque=new Set(); // textes sans traduction, relevés par les essais
export const langue=()=>l;
export function tr(s,v){let t=s;if(l==='en'&&s){t=EN[s];if(t===undefined)for(const[r,q]of MOTIFS)if(r.test(s)){t=typeof q==='function'?q(tr,...r.exec(s)):s.replace(r,q);break}if(t===undefined){t=s;if(/[a-zà-ÿ]{2}/i.test(s))manque.add(s)}}return v?t.replace(/\{(\w+)\}/g,(m,k)=>v[k]??m):t}
let fixes=null; // textes écrits en dur dans la page, retenus en français au démarrage
export function choisit(v){l=v==='en'?'en':'fr';document.documentElement.lang=l;if(!fixes){fixes=[];const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);for(let n;n=w.nextNode();){const t=n.data.trim();if(t&&/[a-zà-ÿ]/i.test(t)&&!n.parentElement.closest('script,style,[data-fixe]'))fixes.push([t,x=>n.data=n.data.replace(n.data.trim(),x)])}for(const e of document.querySelectorAll('[aria-label]:not([data-fixe] *)'))fixes.push([e.getAttribute('aria-label'),x=>e.setAttribute('aria-label',x)])}
  for(const[t,f]of fixes)f(tr(t));document.title=tr('Ne détourne pas les yeux')}
