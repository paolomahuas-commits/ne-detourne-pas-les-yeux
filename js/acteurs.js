// Les bonhommes de neige (ils bougent quand on ne les regarde pas) et le Collecteur.
import * as T from 'three';
import {modele} from './construire.js';
const dA=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),V=(x,y,z)=>new T.Vector3(x,y,z),c01=x=>Math.max(0,Math.min(1,x));
const REPOS={G:V(.62,-.60,.30).normalize(),D:V(-.62,-.60,.30).normalize()};
export class Bonhomme{
  // mode : fige | tourne (fait face au joueur) | suit (s'approche) | guide (va au point suivant)
  constructor(Z,v,x,z,ry=0,o={}){this.Z=Z;this.G=Z.G;this.v=v;this.g=modele('bonhomme_'+v);this.ech=o.ech??(.92+Math.random()*.16);this.g.scale.setScalar(this.ech);this.bG=this.g.getObjectByName('brasG');this.bD=this.g.getObjectByName('brasD');this.p=V(x,0,z);this.p.y=o.y??Z.sol(x,z,o.y0??1e3);this.ry=ry;this.mode=o.mode||'fige';this.dmin=o.dmin??2.4;this.vit=o.vit??1.5;this.nv=0;this.bute=null;this.bruit=o.bruit!==false;this.col={x,z,r:.42*this.ech,y0:this.p.y-1,y1:this.p.y+1.6,on:o.col!==false,vue:false};if(o.fixe)Z.colliders.push(this.col);else Z.mobiles.push(this.col);this.g.traverse(m=>{if(m.isMesh&&o.ombre===false)m.castShadow=false});Z.racine.add(this.g);Z.bonh.push(this);this.pointe(null);this.applique()}
  applique(){this.g.position.copy(this.p);this.g.rotation.y=this.ry;this.col.x=this.p.x;this.col.z=this.p.z;this.Z.ombreSale=true}
  oriente(b,cote,dir){b.quaternion.setFromUnitVectors(REPOS[cote],dir.normalize())}
  pointe(x,z){if(x===null||x===undefined){const r=Math.random;this.oriente(this.bG,'G',V(.62+r()*.2,-.75+r()*.5,.2+r()*.3));this.oriente(this.bD,'D',V(-.62-r()*.2,-.75+r()*.5,.2+r()*.3));this.vise=null;return}this.vise=V(x,0,z);this.brasVers()}
  brasVers(){if(!this.vise)return;const a=Math.atan2(this.vise.x-this.p.x,this.vise.z-this.p.z)-this.ry;const d=V(Math.sin(a),.06,Math.cos(a));if(Math.sin(a)>=0)this.oriente(this.bG,'G',d);else this.oriente(this.bD,'D',d)}
  tendu(){this.oriente(this.bG,'G',V(.25,.10,1));this.oriente(this.bD,'D',V(-.25,.10,1))}
  aFace(){return Math.atan2(this.G.J.p.x-this.p.x,this.G.J.p.z-this.p.z)}
  vu(){const G=this.G,J=G.J;if(J.yeux>.85||G.noirTotal||(G.M.fx.noir<.05))return false;const o=J.oeil,dx=this.p.x-o.x,dz=this.p.z-o.z,d=Math.hypot(dx,dz);if(d<.4)return true;if(d>(this.Z.porteeVue||46))return false;const f=J.avant,h=Math.hypot(f.x,f.z)||1,ca=(dx*f.x+dz*f.z)/(d*h);const lim=Math.cos(Math.atan(Math.tan(G.M.cam.fov*Math.PI/360)*G.M.cam.aspect)+.12+.45/Math.max(.6,d));if(ca<lim&&Math.abs(J.tangage)<1.1)return false;return this.Z.voit(o,V(this.p.x,this.p.y+1.35*this.ech,this.p.z),.3)||this.Z.voit(o,V(this.p.x+.35,this.p.y+.7,this.p.z),.3)||this.Z.voit(o,V(this.p.x-.35,this.p.y+.7,this.p.z),.3)}
  va(x,z,ry){this.but={x,z,ry};}
  tele(x,z,ry,y){this.p.set(x,y??this.Z.sol(x,z,this.p.y+1),z);if(ry!==undefined)this.ry=ry;this.applique()}
  maj(dt){const vu=this.vu();this.estVu=vu;if(vu){this.nv=0;this.dejaVu=true;return}this.nv+=dt;if(this.nv<.28||this.mode==='fige'&&!this.but)return;let m=false;const J=this.G.J.p;
    if(this.but){const dx=this.but.x-this.p.x,dz=this.but.z-this.p.z,d=Math.hypot(dx,dz),k=Math.min(d,(this.but.v||this.vit*2.2)*dt);if(d>.06){this.p.x+=dx/d*k;this.p.z+=dz/d*k;this.p.y=this.Z.sol(this.p.x,this.p.z,this.p.y+.3);m=true}else{if(this.but.ry!==undefined)this.ry=this.but.ry;const f=this.but.fn;this.but=null;f?.();if(this.vise)this.brasVers();m=true}}
    else if(this.mode==='suit'){const dx=J.x-this.p.x,dz=J.z-this.p.z,d=Math.hypot(dx,dz);if(d>this.dmin&&d<(this.dmax||60)){const k=Math.min(d-this.dmin,this.vit*dt);const nx=this.p.x+dx/d*k,nz=this.p.z+dz/d*k,q=V(nx,this.p.y,nz);this.Z.pousse(q,.42,1.5,this.col);this.p.x=q.x;this.p.z=q.z;this.p.y=this.Z.sol(q.x,q.z,this.p.y+.3);m=k>.002}}
    if(this.mode==='tourne'||this.mode==='suit'||this.mode==='guide'&&!this.but){const a=this.aFace();if(Math.abs(dA(a,this.ry))>.08){this.ry=a;m=true;if(this.vise)this.brasVers()}}
    if(m){this.applique();this.ts=(this.ts||0)-dt;if(this.bruit&&this.ts<=0&&(this.but||this.mode==='suit')){this.ts=.8+Math.random()*.5;this.G.S.joue('glisse',{p:this.p.clone(),v:.75,ref:2.5})}}}
}
// ---------------------------------------------------------------- Le Collecteur
const HB={avantG:1.10,avantD:1.10,mainG:1.16,mainD:1.16,doigtsG:1.1,doigtsD:1.1,tete:1.02,cou:1.05};
let corps=null;
// la jupe et la ceinture suivent le bassin, jamais les mains : sans cela le tissu remonte devant son visage quand il tend les bras
function recoud(sk){const g=sk.geometry,P=g.attributes.position,I=g.index.array,W=g.attributes.skinWeight,S=g.attributes.skinIndex,N=sk.skeleton.bones.map(b=>b.name),n=P.count,bras=N.map(x=>/^(bras|avant|main|doigts)/.test(x)),ib=N.indexOf('bassin'),it=N.indexOf('torse');
  const lie=(si)=>{const U=Int32Array.from({length:n},(_,i)=>i),f=i=>{while(U[i]!==i)i=U[i]=U[U[i]];return i},M=new Map();for(let i=0;i<n;i++){if(!si(i))continue;const k=P.getX(i).toFixed(4)+','+P.getY(i).toFixed(4)+','+P.getZ(i).toFixed(4),j=M.get(k);if(j===undefined)M.set(k,i);else U[f(i)]=f(j)}for(let i=0;i<I.length;i+=3){const[a,b,c]=[I[i],I[i+1],I[i+2]];if(si(a)&&si(b)&&si(c)){U[f(a)]=f(b);U[f(c)]=f(b)}}const B=new Map();for(let i=0;i<n;i++){const r=f(i);let q=B.get(r);if(!q)B.set(r,q={n:0,y0:9,y1:-9,x:0});q.n++;q.y0=Math.min(q.y0,P.getY(i));q.y1=Math.max(q.y1,P.getY(i));q.x=Math.max(q.x,Math.abs(P.getX(i)))}return i=>B.get(f(i))};
  const tout=lie(()=>true),bas=lie(i=>P.getY(i)<1.5);
  for(let i=0;i<n;i++){const y=P.getY(i),x=Math.abs(P.getX(i)),t=tout(i);let vers=-1;if(t.y0>1.40&&t.y1<1.60&&t.x<.38)vers=ib;else if(t.n>9000){const b=bas(i);if(y<1.5&&b.y0<.6&&b.n>2000)vers=ib;else if(y>=1.5&&y<1.95&&x<.31)vers=it}if(vers<0)continue;let p=0;for(let k=0;k<4;k++)if(bras[S.getComponent(i,k)]){p+=W.getComponent(i,k);W.setComponent(i,k,0)}if(!p)continue;let c=-1;for(let k=0;k<4;k++)if(S.getComponent(i,k)===vers&&W.getComponent(i,k)>0)c=k;if(c<0)for(let k=0;k<4;k++)if(W.getComponent(i,k)===0){c=k;S.setComponent(i,k,vers);break}W.setComponent(i,c,W.getComponent(i,c)+p)}
  W.needsUpdate=S.needsUpdate=true}
export class Collecteur{
  constructor(Z,o={}){this.Z=Z;this.G=Z.G;if(!corps){const s=modele('collecteur');let sk;s.traverse(m=>{if(m.isSkinnedMesh)sk=m});s.updateMatrixWorld(true);corps={s,sk,os:{}};{const p=sk.geometry.attributes.position,c=sk.geometry.attributes.color;for(let i=0;i<p.count;i++)if(p.getZ(i)<-.08&&p.getY(i)>2.12){const a=c.getX(i),b=c.getY(i),d=c.getZ(i),m=(a+b+d)/3;c.setXYZ(i,(m+(a-m)*.45)*.30,(m+(b-m)*.45)*.27,(m+(d-m)*.45)*.25)}c.needsUpdate=true}recoud(sk);sk.skeleton.bones.forEach(b=>{const P=new T.Quaternion();b.parent.getWorldQuaternion(P);const w=new T.Vector3();b.getWorldPosition(w);corps.os[b.name]={b,P,Pi:P.clone().invert(),R:b.quaternion.clone(),pos:b.position.clone(),w}});for(const n in HB)corps.os[n].b.position.multiplyScalar(HB[n]);
      const t=corps.os.tete;const g=new T.SphereGeometry(.0065,8,6);corps.yeux=[];for(const x of[1,-1]){const e=new T.Mesh(g,new T.MeshBasicMaterial({color:new T.Color(3.4,3.1,2.6),fog:false}));const p=V(x*.043,2.565,.632);const inv=new T.Matrix4().compose(t.w,t.b.getWorldQuaternion(new T.Quaternion()),V(1,1,1)).invert();e.position.copy(p.applyMatrix4(inv));t.b.add(e);corps.yeux.push(e)}}
    this.k=corps;this.g=new T.Group();this.g.add(corps.s);this.lueur=new T.PointLight(0xff9a4a,0,7,1.6);this.lueur.position.set(0,1.75,-.62);this.g.add(this.lueur); // la braise au fond de la hotte : on devine sa silhouette avant de le voir
    this.ech=o.ech??1.10;this.g.scale.setScalar(this.ech);Z.racine.add(this.g);this.p=V(0,-50,0);this.ry=0;this.phi=0;this.voute=o.voute??.15;this.tend=0;this.etat='absent';this.v=0;this.soup=0;this.tb=0;this.tr=0;this.fin=null;this.g.visible=false;this.regarde=true;this.tetX=0;this.tetY=0;this.tw=0;this.niveau=0;this.vitP=o.vitP??3.7;this.danger=false;this.portee=o.portee??1;this.ouie=o.ouie??1;Z.col=this}
  D(n,x,y=0,z=0){const o=this.k.os[n];if(!o)return;const q=this._q||(this._q=new T.Quaternion()),e=this._e||(this._e=new T.Euler());q.setFromEuler(e.set(x,y,z,'YXZ'));o.b.quaternion.copy(o.Pi).multiply(q).multiply(o.P).multiply(o.R)}
  apparait(x,z,ry,y){this.p.set(x,y??this.Z.sol(x,z,1e3),z);this.ry=ry??0;this.g.visible=true;this.etat='pose';this.v=0;this.chem=null;this.pose_(0)}
  disparait(){this.ancre=null;this.g.visible=false;this.etat='absent';this.p.y=-50;this.v=0;this.soup=0;this.chem=null}
  // suit une liste de points puis rappelle fn
  suit(pts,v,fn){this.etat='script';this.chem=pts.slice();this.vs=v;this.fin=fn}
  // trajet scripté qui survit à une poursuite : s'il repère le joueur puis le perd, il reprend sa ronde là où il l'a laissée
  async trajet(pts,v){const G=this.G,f=pts[pts.length-1];this.suit(pts,v);for(;;){await G.jusqua(()=>this.etat!=='script');if(this.etat==='pose')return true;if(this.etat==='absent'||this.etat==='capture')return false;let t=0;await G.jusqua(()=>{t=this.etat==='patrouille'?t+1/60:0;return t>1.2||this.etat==='absent'||this.etat==='capture'});if(this.etat!=='patrouille')return false;const c=this.Z.chemin(this.p.x,this.p.z,f[0],f[1],this.Z.navY??0,.40);this.soup=0;if(!c)return true;this.suit(c.slice(1),v)}}
  // il surgit face au regard : ses yeux restent ancrés à la hauteur de ceux du joueur, puis il bondit
  bondit(o,dir,sol){const G=this.G;this.etat='capture';this.muet=true;this.chem=null;this.v=0;this.haut=0;this.voute=.55;this.tendV=1;this.g.visible=true;this.p.set(o.x+dir.x*1.45,sol,o.z+dir.z*1.45);this.ry=Math.atan2(-dir.x,-dir.z);const t0=G.temps;this.ancre=()=>{const k=1-Math.pow(1-c01((G.temps-t0)/.20),3),d=1.15-.55*k;return V(o.x+dir.x*d,o.y+.035-.02*k,o.z+dir.z*d)};for(let i=0;i<30;i++)this.pose_(.05)}
  tete3(){return this.k.os.tete.b.getWorldPosition(V(0,0,0))}
  dist(){return Math.hypot(this.p.x-this.G.J.p.x,this.p.z-this.G.J.p.z)}
  avance(dt,vit,tourne=4){if(!this.chem||!this.chem.length){this.v+=(0-this.v)*Math.min(1,dt*6);return true}const[tx,tz]=this.chem[0],dx=tx-this.p.x,dz=tz-this.p.z,d=Math.hypot(dx,dz);if(d<.28){this.chem.shift();return!this.chem.length}const a=Math.atan2(dx,dz),e=dA(a,this.ry);this.ry+=Math.max(-tourne*dt,Math.min(tourne*dt,e));const al=c01(1.25-Math.abs(e)*.8);this.v+=(vit*al-this.v)*Math.min(1,dt*5);const k=Math.min(d,this.v*dt);this.p.x+=dx/d*k;this.p.z+=dz/d*k;this.p.y+=(this.Z.sol(this.p.x,this.p.z,this.p.y+.5)-this.p.y)*Math.min(1,dt*10);return false}
  route(x,z){const c=this.Z.chemin(this.p.x,this.p.z,x,z,this.Z.navY??0,.40);this.chem=c?c.slice(1):null;return!!c}
  pat(pts,vit=1.35){this.pts=pts;this.ip=this.ip??0;this.vpat=vit;this.etat='patrouille';this.chem=null}
  // perception : 0 rien, >0 vitesse de repérage
  percoit(){const G=this.G,J=G.J;if(J.intouchable)return 0;const o=J.oeil,d=this.dist();const te=V(this.p.x,this.p.y+2.35,this.p.z);let r=0;const cache=J.cacheE;const clos=J.yeux>.9&&G.etat.yeux;
    if(!cache&&J.bruit>0&&d<J.bruit*this.ouie&&this.Z.nav){this.entendu={x:J.p.x,z:J.p.z};}
    if(cache)return 0;const vis=this.Z.voit(te,o,.2);if(!vis)return 0;const a=Math.abs(dA(Math.atan2(J.p.x-this.p.x,J.p.z-this.p.z),this.ry));const lum=J.pL>.05?1:.42;const ais=1-G.aise();let port=(17*lum+3)*this.portee*ais;if(clos)port*=J.vr<.5?.10:.45;
    if(d<port&&a<1.15)r=Math.max(r,(1-d/port)*1.9+.35);if(d<2.3&&!clos)r=Math.max(r,2.2);
    // « Tant qu'on Le regarde, Il nous voit »
    if(!clos&&d<34*this.portee){const v=te.sub(o).normalize();if(v.dot(J.avant)>.94)r=Math.max(r,.42+.5*(1-d/34))}return r}
  maj(dt){if(this.etat==='absent')return;const G=this.G,J=G.J,Z=this.Z;const d=this.dist();
    if(this.etat==='script'){if(this.avance(dt,this.vs)){const f=this.fin;this.fin=null;this.etat='pose';f?.()}}
    else if(this.etat==='pose'){this.v+=(0-this.v)*Math.min(1,dt*6)}
    else if(this.etat!=='capture'){const r=this.percoit();this.soup=c01(this.soup+(r>0?r*dt*1.25:-dt*.28));if(r>0){this.vuP={x:J.p.x,z:J.p.z};this.tv=G.temps}
      if(this.etat!=='poursuite'&&this.soup>=1){this.etat='poursuite';this.tc=0;G.S.joue('cri',{p:this.p.clone().setY(2.4),v:.8,ref:5});G.evt?.('repere')}
      if(this.etat==='patrouille'&&!this.pts){const a=Math.random()*6.28;this.vpat=1.7;this.ip=0;this.pts=[0,1,2,3].map(i=>[J.p.x+Math.cos(a+i*1.6)*5,J.p.z+Math.sin(a+i*1.6)*5])}
      if(this.etat==='patrouille'){if(this.entendu&&!J.cacheE){this.etat='enquete';this.but=this.entendu;this.entendu=null;this.route(this.but.x,this.but.z);this.ta=0}else{if(!this.chem||!this.chem.length){this.ta=(this.ta||0)+dt;this.v*=1-Math.min(1,dt*5);if(this.ta>1.2+((this.ip*7)%3)*.5){this.ta=0;this.ip=(this.ip+1)%this.pts.length;if(!this.route(...this.pts[this.ip]))this.ta=1}}else this.avance(dt,this.vpat)}}
      else if(this.etat==='enquete'||this.etat==='cherche'){if(this.entendu&&!J.cacheE){this.but=this.entendu;this.entendu=null;this.route(this.but.x,this.but.z);this.ta=0}if(!this.chem||!this.chem.length){this.ta+=dt;this.v*=1-Math.min(1,dt*5);this.ry+=Math.sin(this.ta*1.3)*dt*.7;if(this.ta>(this.etat==='cherche'?4.2:3)){this.etat='patrouille';this.soup=0;this.chem=null;this.ta=0}}else this.avance(dt,this.etat==='cherche'?1.7:2.0)}
      else if(this.etat==='poursuite'){this.tc-=dt;const vis=r>0;if(vis||G.temps-this.tv<1.1){if(this.tc<=0){this.tc=.28;const q=J.cacheE?J.cacheE.dehors:J.p;if(!this.route(q.x,q.z)&&d>3)this.vuP=null}}
        else if(!this.chem||!this.chem.length){this.etat='cherche';this.ta=0;this.soup=.45;G.evt?.('perdu')}
        this.avance(dt,this.vitP*(d<3?.92:1)*(1-.4*G.aise()),7);
        if(J.cacheE&&G.temps-this.tv<.7&&d<8&&!J.cacheE.vuEntrer){J.cacheE.vuEntrer=true}
        if(J.cacheE&&!J.cacheE.vuEntrer&&G.temps-this.tv>1.0){this.route(J.cacheE.dehors.x+Math.random()*1.4-.7,J.cacheE.dehors.z+Math.random()*1.4-.7);this.etat='cherche';this.ta=0;this.soup=.3;G.evt?.('perdu')}}}
    if(this.etat==='script'||this.etat==='pose'){if(this.danger&&!J.cacheE){const r=this.percoit();this.soup=c01(this.soup+(r>0?r*dt*1.25:-dt*.3));if(this.soup>=1){this.etat='poursuite';this.tc=0;this.tv=G.temps;this.fin=null;G.S.joue('cri',{p:this.p.clone().setY(2.4),v:.8,ref:5})}}}
    if(this.etat!=='capture'&&(this.danger||this.etat!=='script'&&this.etat!=='pose')){
      // capture
      if(!J.cacheE&&d<1.25&&Math.abs(J.p.y-this.p.y)<1.6&&!J.intouchable){if(J.yeux>.9&&G.etat.yeux&&this.etat!=='poursuite'){this.tf=(this.tf||0)+dt;this.v=0;this.chem=null;if(this.tf>3){this.tf=0;this.etat='patrouille';this.soup=0;J.intouchable=true;G.attend(3).then(()=>J.intouchable=false)}}else return G.capture()}
      if(J.cacheE){if(J.cacheE.vuEntrer&&d<1.9){J.cacheE.vuEntrer=false;return G.capture()}
        if(d<3.1){this.ts=(this.ts||0)+(J.retient?-dt*1.5:dt*(J.cacheE.calme??1));this.ts=Math.max(0,this.ts);if(this.ts>2.1){this.ts=0;return G.capture()}}else this.ts=0}else if(J.cacheE===null)for(const e of Z.caches)e.vuEntrer=false}
    this.pose_(dt);
    // sons
    this.tb-=dt;const act=this.v>.15;if(this.tb<=0&&!this.muet){this.tb=act?.62/Math.max(.6,this.v)*1.15:2.6+Math.random()*2;G.S.joue('grelots',{p:this.p.clone().setY(this.p.y+1.4),v:act?.95:.35,ref:3.4,att:.85,r:.92,rev:.9})}
    this.tr-=dt;if(this.tr<=0&&d<11){this.tr=2.6+Math.random()*2.2;G.S.joue('souffle_lui',{p:this.p.clone().setY(this.p.y+2.2),v:.85,ref:1.8})}}
  pose_(dt){const G=this.G;const v=this.v;const a0=this.phi;this.phi+=v*dt*(v>2.5?1.55:1.9);if(Math.floor(this.phi/Math.PI)!==Math.floor(a0/Math.PI)&&v>.2)G.S.joue('pas_lui',{p:this.p.clone(),v:.8,ref:3});const s=Math.sin(this.phi),c=Math.cos(this.phi),A=c01(v/1.6),R=c01((v-2)/2),t=G.temps,vo=this.voute+R*.10,D=(n,x,y,z)=>this.D(n,x,y,z);this.tend+=((this.tendV??(this.etat==='poursuite'?c01(1.6-this.dist()/7):0))-this.tend)*Math.min(1,dt*3.2||1);const te=this.tend;
    this.tw-=dt;if(this.tw<0){this.tw=.8+Math.random()*3.5;this.tx=(Math.random()-.5)*.35;this.tz=(Math.random()-.5)*.55}this.tz*=1-Math.min(1,dt*1.5);const tk=Math.random()<.02?.12:0;
    const pl=vo*1.15;D('bassin',pl*.30+.05*A,s*.10*A,s*.05*A);D('dos',.10+pl*.42+Math.sin(t*.9)*.012,-s*.08*A,-s*.05*A);D('torse',.12+pl*.46,-s*.07*A,.03*s*A);D('cou',.05-pl*.15,0,0);
    const J=G.J,h=this.p.y+2.2*this.ech*(1-vo*.22),dy=J.oeil.y-h,dh=Math.max(.5,this.dist());let ly=this.regarde?dA(Math.atan2(J.p.x-this.p.x,J.p.z-this.p.z),this.ry):0;ly=Math.max(-1.15,Math.min(1.15,ly));let lx=this.regarde?-Math.atan2(dy,dh):0;if(this.ancre){lx=.02;ly=0}lx-=.22+pl*1.05+.05*A;this.tetX+=(Math.max(-1.6,Math.min(.6,lx))-this.tetX)*Math.min(1,dt*3||1);this.tetY+=(ly-this.tetY)*Math.min(1,dt*3||1);D('tete',this.tetX+tk,this.tetY,(this.tz||0)+.10*Math.sin(t*.6)+(this.pench||0));
    for(const[k,q]of[['G',1],['D',-1]]){const S=q*s,C=q*c;D('cuisse'+k,-S*.52*A-vo*.85-.05,0,0);D('tibia'+k,Math.max(0,C)*.85*A*.9+vo*1.45+.10,0,0);D('pied'+k,vo*-.35,0,0);
      const sw=S*.30*A;D('bras'+k,(-.16-pl*1.05+sw)*(1-te)+(-1.62-pl*1.0+.10*Math.sin(t*3+q))*te,q*-.12*te,q*(.07+.10*vo)*(1-te)+q*-.06*te);D('avant'+k,(-.10-.14*A)*(1-te)+(-.10)*te,0,0);D('main'+k,.12*(1-te)+(-.35)*te,0,q*-.05);D('doigts'+k,(-.18+.10*Math.sin(t*1.7+q*2))*(1-te)+(-.20+.22*Math.sin(t*5+q))*te,0,0)}
    this.lu=(this.lu??2.6)+((G.J.cacheE?13:2.6)-(this.lu??2.6))*Math.min(1,dt*1.5);this.lueur.intensity=this.lu*(.8+.2*Math.sin(t*7.3)*Math.sin(t*4.1+1));this.g.position.set(this.p.x,this.p.y-(.035*Math.abs(s)*A+vo*.20)*this.ech+(this.haut||0),this.p.z);this.g.rotation.y=this.ry;if(this.ancre){this.g.updateMatrixWorld(true);const[a,b]=this.k.yeux.map(e=>e.getWorldPosition(V(0,0,0)));this.g.position.add(this.ancre().sub(a.add(b).multiplyScalar(.5)));this.g.updateMatrixWorld(true)}this.Z.ombreSale=true}
}
