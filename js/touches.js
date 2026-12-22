// Touches : chaque action a une touche d'origine (le code interne du jeu) et une touche choisie par le joueur.
import {lis,ecris} from './parties.js';
import {tr,langue} from './langue.js';
export const ACTIONS={av:['Avancer','KeyW'],re:['Reculer','KeyS'],ga:['Aller à gauche','KeyA'],dr:['Aller à droite','KeyD'],co:['Courir','ShiftLeft'],ag:['Agir, lire, ouvrir, se cacher','KeyE'],la:['Allumer ou éteindre la lampe','KeyF'],ye:['Fermer les yeux, retenir son souffle','Space'],ob:['Revoir l’objectif','Tab'],in:['Demander un indice','KeyH'],si:['Siffler l’autre joueur (partie à deux)','KeyT'],pa:['Mettre en pause','KeyP']};
const AZERTY={KeyQ:'A',KeyW:'Z',KeyA:'Q',KeyZ:'W',KeyM:',',Semicolon:'M',Comma:';',Digit1:'&',Digit2:'É',Digit3:'"',Digit4:'’',Digit5:'(',Digit6:'-',Digit7:'È',Digit8:'_',Digit9:'Ç',Digit0:'À'};
const FIXES={Space:'Espace',ShiftLeft:'Maj',ShiftRight:'Maj droite',ControlLeft:'Ctrl',ControlRight:'Ctrl droite',Tab:'Tab',Enter:'Entrée',CapsLock:'Verr. Maj',Backspace:'Effacer',ArrowUp:'Haut',ArrowDown:'Bas',ArrowLeft:'Gauche',ArrowRight:'Droite',NumpadEnter:'Entrée (pavé)'};
const vues=lis('ndply-clavier')||{};
navigator.keyboard?.getLayoutMap?.().then(m=>{for(const[k,v]of m)if(v)vues[k]=v.toUpperCase()}).catch(()=>{});
// apprend le nom réel des touches au fil de la frappe : le jeu affiche alors Z sur un clavier français, W sur un clavier anglais
export const apprend=e=>{if(e.key?.length===1&&!e.shiftKey&&/^(Key|Digit|Semicolon|Comma|Period|Slash|Quote|Bracket|Minus|Equal|Back|Intl)/.test(e.code)){const v=e.key.toUpperCase();if(vues[e.code]!==v){vues[e.code]=v;ecris('ndply-clavier',vues)}}};
export const nomCode=c=>FIXES[c]?tr(FIXES[c]):vues[c]||langue()==='fr'&&AZERTY[c]||c.replace(/^(Key|Digit)/,'').replace(/^Numpad/,tr('Pavé')+' ');
export class Touches{
  constructor(G){this.G=G}
  code(a){return this.G.opt.touches[a]||ACTIONS[a][1]}
  nom(a){return nomCode(this.code(a))}
  // touche pressée -> code interne ; null si elle ne sert plus à rien
  canon(c){for(const a in ACTIONS)if(this.code(a)===c)return ACTIONS[a][1];if(c==='ShiftRight'&&this.code('co')==='ShiftLeft')return'ShiftLeft';for(const a in ACTIONS)if(ACTIONS[a][1]===c)return null;return c}
  // attribue une touche ; l'action qui la possédait reçoit l'ancienne en échange
  mets(a,c){const T=this.G.opt.touches,av=this.code(a);for(const b in ACTIONS)if(b!==a&&this.code(b)===c)this.pose(T,b,av);this.pose(T,a,c)}
  pose(T,a,c){if(ACTIONS[a][1]===c)delete T[a];else T[a]=c}
}
