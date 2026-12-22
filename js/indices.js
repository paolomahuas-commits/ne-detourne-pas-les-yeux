// Aide au joueur bloqué : trois indices de plus en plus précis, puis le chemin tracé au sol par de petites empreintes.
import * as T from 'three';
import {U} from './moteur.js';
import {tr} from './langue.js';
// ---------------------------------------------------------------- empreintes d'enfant qui s'allument l'une après l'autre
const N=34;
export class Traces{
  constructor(){const g=new T.PlaneGeometry(.17,.30);g.rotateX(-Math.PI/2);const n=new Float32Array(N);for(let i=0;i<N;i++)n[i]=i;g.setAttribute('n',new T.InstancedBufferAttribute(n,1));
    this.u={uT:U.temps,t0:{value:-1e3}};const m=this.m=new T.InstancedMesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,fog:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-4,polygonOffsetUnits:-4,uniforms:this.u,
      vertexShader:'attribute float n;varying vec2 v;varying float a,s;uniform float uT,t0;void main(){v=uv*2.-1.;float t=uT-t0-n*.13;s=mod(n,2.)*2.-1.;a=smoothstep(0.,.35,t)*(1.-smoothstep(13.,19.,t))*(.8+.2*sin(uT*2.4-n*.7));gl_Position=projectionMatrix*viewMatrix*modelMatrix*instanceMatrix*vec4(position,1.);}',
      fragmentShader:`varying vec2 v;varying float a,s;float e(vec2 p,vec2 c,vec2 r){return smoothstep(1.25,.55,length((p-c)/r));}
      void main(){vec2 p=vec2(v.x*s,v.y);float k=max(e(p,vec2(.02,-.50),vec2(.34,.27)),max(e(p,vec2(.12,-.08),vec2(.24,.40)),e(p,vec2(-.02,.30),vec2(.42,.28))));for(int i=0;i<5;i++){float f=float(i);k=max(k,e(p,vec2(-.38+f*.20,.74-.055*f*f*.55),vec2(.115-.012*f,.105)));}gl_FragColor=vec4(vec3(.42,.70,1.)*k*a*1.5,1.);}`}),N);
    m.name='traces';m.frustumCulled=false;m.visible=false;m.renderOrder=6;m.count=N}
  lance(c,sol,t){const M=new T.Matrix4(),q=new T.Quaternion(),h=new T.Vector3(0,1,0),nr=new T.Vector3(),q2=new T.Quaternion();let i=1,p=[...c[0]],r=1.15,k=0;
    while(k<N&&i<c.length){const L=Math.hypot(c[i][0]-p[0],c[i][1]-p[1]);if(L<r){r-=L;p=[...c[i]];i++;continue}const f=r/L,dx=(c[i][0]-p[0])/L,dz=(c[i][1]-p[1])/L;p=[p[0]+(c[i][0]-p[0])*f,p[1]+(c[i][1]-p[1])*f];r=.46;const s=k%2?1:-1,x=p[0]-dz*.11*s,z=p[1]+dx*.11*s,y=sol(x,z),e=.12;nr.set(sol(x-e,z)-sol(x+e,z),2*e,sol(x,z-e)-sol(x,z+e)).normalize();q.setFromAxisAngle(h,Math.atan2(-dx,-dz));q2.setFromUnitVectors(h,nr);M.compose(new T.Vector3(x,y+.045,z),q2.multiply(q),new T.Vector3(1,1,1));this.m.setMatrixAt(k++,M)}
    for(let j=k;j<N;j++)this.m.setMatrixAt(j,M.makeScale(0,0,0));this.m.instanceMatrix.needsUpdate=true;this.u.t0.value=t;this.m.visible=true}
}
// ---------------------------------------------------------------- textes : [lieu, objectif, premier indice, deuxième indice]
const YEUX='Fermez les yeux un instant avec {ye}. En les rouvrant, vous verrez un enfant qui montre la direction.';
const LISTE=[
  ['route',/capot/,'Votre voiture est tout près. Approchez-vous de l’avant, du côté des phares.','La lettre et la lampe sont posées sur le capot. Visez-les, puis appuyez sur {ag}.'],
  ['route',/village/,'Contournez l’arbre tombé et suivez la route enneigée, toujours dans le même sens.','Après le petit pont de bois, continuez tout droit : le portail de Saint-Orvain est au bout de la route.'],
  ['place',/^Rejoindre la maison/,'La maison est tout en haut de la place, en face de l’entrée du village.','Dépassez le grand sapin et continuez tout droit : c’est la façade avec un balcon.'],
  ['place',/fusibles pour/,'Trois bâtiments sont ouverts autour de la place : l’épicerie, l’école et la grange. Chacun cache un fusible.',E=>!E.f1?'Il manque celui de l’épicerie, à gauche en entrant dans le village. Il est dans le coffret du mur du fond, à droite du comptoir.':!E.f2?'Il manque celui de l’école, à droite en entrant dans le village. Il est sur le bureau de la maîtresse, devant le tableau noir.':'Il manque celui de la grange, au fond à gauche, avant la maison. Il est sur le groupe électrogène, dans l’angle du fond.'],
  ['place',/trois fusibles/,'La cabine électrique est la petite construction de pierre au voyant rouge, au fond de la place, à droite.','Placez-vous face à la porte de métal de la cabine, sous le voyant rouge, puis appuyez sur {ag}.'],
  ['place',/armoire/,'L’armoire est contre le mur du fond de la grange, à droite.','Visez l’armoire et appuyez sur {ag}. N’en sortez que lorsque les clochettes se sont éloignées.'],
  ['place',/^Entrer dans la maison/,'Le courant est revenu. La maison d’enfance est tout en haut de la place.','Montez les marches sous le balcon, visez la porte et appuyez sur {ag}.'],
  ['maison',/^Monter/,'L’escalier est dans l’entrée, à droite.','En haut de l’escalier, faites demi-tour : la chambre d’Élise est la dernière porte à gauche.'],
  ['maison',/^Ouvrir la boîte/,'Le salon est au rez-de-chaussée, à gauche en entrant dans la maison.','La boîte à musique est posée contre le mur, du côté de la porte d’entrée.'],
  ['maison',/manivelle/,'La chambre des parents est à l’étage. En haut de l’escalier, faites demi-tour : c’est la première porte à droite.','Lisez le journal de maman, posé sur la table de nuit. Tenez-vous prêt à vous cacher.'],
  ['maison',/^Se cacher/,'Une armoire se trouve au fond de la chambre des parents, en face de la porte.','Visez l’armoire et appuyez sur {ag}. Retenez votre souffle avec {ye} quand il est tout près.'],
  ['maison',/lit$/,'Il a laissé un paquet dans la chambre des parents.','Le paquet rouge est posé sur le lit. Visez-le et appuyez sur {ag}.'],
  ['maison',/^Remonter la boîte/,'Vous avez la manivelle. La boîte à musique est au rez-de-chaussée, dans le salon.','Elle est contre le mur du salon, du côté de la porte d’entrée. Tournez la manivelle, puis attendez : la clé sort à la fin de l’air.'],
  ['maison',/^Ouvrir la chambre/,'Vous avez la clé. La chambre d’Élise est à l’étage.','En haut de l’escalier, faites demi-tour : c’est la dernière porte à gauche.'],
  ['maison',/^Fouiller/,'Élise aimait dessiner. Cherchez son bureau.','Un dessin est posé sur le bureau, dans l’angle de la chambre, du côté de la façade. Appuyez sur {ag} pour le regarder.'],
  ['maison',/fenêtre/,'Approchez-vous de la fenêtre de la chambre d’Élise.','Placez-vous juste devant la vitre et regardez dehors, vers le jardin.'],
  ['maison',/carotte/,E=>E.carotte?'La porte du jardin est dans la cuisine, sur le mur de droite.':'La cuisine est au rez-de-chaussée, à droite de l’entrée. Éteignez la lampe avec {la} et descendez quand les clochettes s’éloignent.',E=>E.carotte?'Visez la porte du jardin et appuyez sur {ag}. S’il arrive, cachez-vous dans le placard de la cuisine ou sous l’escalier.':'La carotte est sur la table de la cuisine. Avancez lampe éteinte, sans courir, et cachez-vous s’il approche.'],
  ['eglise',/^Lire/,'Remontez l’allée jusqu’à l’autel.','Le registre est ouvert sur un pupitre, à droite de l’autel. Visez-le et appuyez sur {ag}.'],
  ['eglise',/^Tourner/,'Le registre n’a pas tout dit. Revenez au pupitre.','Visez le registre, à droite de l’autel, et appuyez sur {ag} pour tourner la page.'],
  ['eglise',/^Fermer/,'Le curé l’a écrit : tant qu’on les regarde, ils ne peuvent pas bouger.','Maintenez {ye} pendant quatre secondes sans rouvrir les yeux, puis relâchez.'],
  ['eglise',/cloches/,'L’ordre des cloches est peint sur un tableau, au mur, à droite près de l’autel.','Les trois cordes pendent près de la porte de l’église. Tirez la corde II, puis la III, puis la I.'],
  ['eglise',/^Fuir/,'La grille de la crypte vient de s’ouvrir, à droite de l’autel.','Courez avec {co} vers la grille, puis descendez l’escalier sans vous retourner.'],
  ['crypte',/sortie/,'La sortie est à l’autre bout de la crypte.',YEUX],
  ['crypte',/treuils/,'Cherchez deux gros treuils de bois, contre les murs. Fermez les yeux un instant avec {ye}, puis rouvrez-les : un enfant montre la direction.',E=>E.t0?'Il reste celui de droite, le plus proche de l’entrée de la crypte.':E.t1?'Il reste celui du fond, à gauche.':'L’un est tout au fond, à gauche. L’autre est à droite, plus près de l’entrée.'],
  ['crypte',/^Sortir/,'La herse est ouverte, au fond de la crypte.',YEUX],
  ['foret',/croix/,YEUX,'Au pied de chaque croix se trouve un objet. Visez la croix et appuyez sur {ag} pour dire le nom de l’enfant.'],
  ['foret',/arbre creux/,YEUX,'L’arbre creux est tout au fond de la forêt. Une lueur bleue sort de son tronc.'],
  ['antre',/galerie$/,'Descendez la galerie, vers la lumière des bougies.','Un cadeau porte votre nom, sur la gauche. Lisez son étiquette avec {ag}.'],
  ['antre',/^Rejoindre/,'Élise est au centre de la grande salle, entourée de bougies.','Approchez-vous d’elle et appuyez sur {ag} pour poser la carotte.'],
  ['antre',/tenir/,'Deux issues, deux fins. Élise vous a dit laquelle les libère tous.','Pour rester, maintenez {ye} et ne rouvrez les yeux sous aucun prétexte. Pour partir, courez vers la galerie du fond.']];
// à deux : ces énigmes ne se résolvent pas de la même façon
const LISTE_DUO=[
  ['place',/trois fusibles/,'À deux, la cabine ne se répare que si l’un de vous surveille les bonshommes de neige. Elle est au fond de la place, à droite, sous un voyant rouge.','L’un vise la porte de métal et maintient {ag}. L’autre lui tourne le dos et balaie la place du regard : un bonhomme de neige que l’on voit ne bouge pas.'],
  ['maison',/^Remonter la boîte/,'La boîte à musique est au rez-de-chaussée, dans le salon. Il faut être deux devant elle.','L’un maintient {ag} pour tourner la manivelle jusqu’à ce que le tiroir s’ouvre, sans la lâcher. L’autre prend la clé dans le tiroir.'],
  ['eglise',/^Fermer/,'Le curé l’a écrit : tant qu’on les regarde, ils ne peuvent pas bouger.','Maintenez {ye} tous les deux pendant quatre secondes, sans que l’un de vous rouvre les yeux, puis relâchez.'],
  ['eglise',/cloches/,'L’ordre des cloches est peint sur un tableau, au mur, à droite près de l’autel.','Chaque corde veut une autre main que la précédente : alternez. La corde II, puis la III, puis la I.'],
  ['crypte',/treuils/,'Séparez-vous : il y a un gros treuil de bois pour chacun. L’un est tout au fond, à gauche. L’autre est à droite, plus près de l’entrée.','Maintenez {ag} chacun devant votre treuil, en même temps. Sifflez avec {si} pour vous donner le signal.'],
  ['antre',/^Rejoindre/,'Élise est au centre de la grande salle, entourée de bougies.','Approchez-vous d’elle tous les deux, puis appuyez sur {ag} pour poser la carotte.'],
  ['antre',/tenir/,'Deux issues, deux fins. Élise vous a dit laquelle les libère tous.','Pour rester, maintenez {ye} tous les deux et ne rouvrez les yeux sous aucun prétexte. Pour partir, courez vers la galerie du fond.']];
export class Indices{
  constructor(G){this.G=G;this.temps={};this.niv={};this.cle='';this.att=0}
  // un nouvel objectif ou un objet trouvé remet le compteur à zéro ; une capture ou une étoile filante, non
  maj(dt){const G=this.G,E=G.etat,J=G.J;if(!G.but||G.nomZ==='menu'||G.nomZ==='aube'||G.enVoyage||G.enCapture)return;const p=Object.keys(E).filter(k=>k!=='voeu').length,c=G.nomZ+'|'+G.but+'|'+p;if(c!==this.cle){this.cle=c;this.att=0}const t=this.temps[c]=(this.temps[c]||0)+dt,n=this.niv[c]||0,o=G.opt.indices;this.att-=dt;
    if(!this.dit&&t>150&&o&&this.calme()){this.dit=true;G.ui.aide('H','demander un indice si vous êtes bloqué',8)}
    if(!o||n>2||this.att>0)return;if(t>o*60*(1+n*.5)&&this.calme())this.donne(n+1)}
  calme(){const G=this.G,J=G.J,C=G.Z.col;return!J.cacheE&&!J.fige&&J.yeux<.2&&!G._dit&&!G._dits.length&&G.peur<.5&&(!C||C.etat==='absent'||C.dist()>9&&C.etat!=='poursuite')}
  // touche d'indice : le suivant, tout de suite
  demande(){const G=this.G;if(G.mode!=='jeu'||G.enVoyage||G.enCapture||this.tD>G.temps)return;this.tD=G.temps+1.2;if(!G.but||!this.trouve()){G.ui.rappel();return}this.donne(Math.min(3,(this.niv[this.cle]||0)+1))}
  trouve(){const G=this.G,f=l=>l[0]===G.nomZ&&l[1].test(G.but);return G.duo&&LISTE_DUO.find(f)||LISTE.find(f)}
  but(){const G=this.G,Z=G.Z,J=G.J;if(/cacher/.test(G.but||'')){let b=null,d=1e9;for(const c of Z.caches){if(Math.abs(c.dedans.y-J.p.y)>1.2)continue;const k=Math.hypot(c.p.x-J.p.x,c.p.z-J.p.z);if(k<d){d=k;b=c}}return b?[b.dehors.x,b.dehors.z,b.dedans.y]:null}const c=typeof G.cible==='function'?G.cible():G.cible;return c&&Math.hypot(c[0]-J.p.x,c[1]-J.p.z)>.3?c:null}
  donne(n){const G=this.G,l=this.trouve();this.niv[this.cle]=n;this.att=20;if(!l)return;const x=l[Math.min(n,2)+1];let t=tr(typeof x==='function'?x(G.etat):x);
    if(n>2){const b=this.but();if(b){const a=G.Z.montreChemin(b);G.repere(26,true);t+=' '+tr(a?'Suivez les petites empreintes et le repère blanc.':'Suivez le repère blanc.')}}
    G.ui.indice(t.replace(/\{(\w+)\}/g,(_,k)=>G.tk(k)),n);G.S.joue('papier',{v:.35,r:1.25})}
}
