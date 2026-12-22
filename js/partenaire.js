// Mode à deux : l'autre joueur, tel qu'on le voit et l'entend. Il a la même forme que le Joueur (p, oeil, avant, yeux, bruit…) pour que le Collecteur le perçoive de la même façon.
import * as T from 'three';
import {modele,modeleHeros} from './construire.js';
import {Q} from './moteur.js';
const c01=x=>Math.max(0,Math.min(1,x)),dA=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
const ECART=.66; // les bras sont modélisés écartés (outils/heros.py) : on les rabat ici
const HAUT={adrien:1,lucie:.955},GLACE={adrien:'bonhomme_c',lucie:'bonhomme_a'};
export class Partenaire{
  constructor(G,role){Object.assign(this,{G,role,p:V(),but:V(),oeil:V(0,1.66,0),avant:V(0,0,-1),lacet:0,tangage:0,yeux:0,bruit:0,pL:0,vr:0,tc:0,souffle:1,cacheE:null,retient:false,lampe:false,intouchable:false,lit:false,pris:false,siffle:0,tapage:0,secousse:0,net:null,phase:0,ry:0,A:0,marche:0,present:false});
    this.spot=new T.SpotLight(0xffeacb,0,26,.44,.55,1.35);const l=this.spot;l.castShadow=true;l.shadow.mapSize.setScalar(Q.niveau==='haut'?1024:512);l.shadow.camera.near=.25;l.shadow.camera.far=26;l.shadow.bias=-.002;l.shadow.normalBias=.03;l.shadow.autoUpdate=false;l.shadow.needsUpdate=true;this.nOmbre=0;
    // le faisceau, visible dans l'air froid : on repère l'autre de loin
    const g=new T.ConeGeometry(1,1,28,1,true);g.translate(0,-.5,0);g.rotateX(-Math.PI/2);this.cone=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{k:{value:0}},
      vertexShader:'varying float d;varying vec3 n,v;void main(){d=position.z;n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',
      fragmentShader:'varying float d;varying vec3 n,v;uniform float k;void main(){float f=pow(abs(dot(normalize(n),normalize(v))),1.6);gl_FragColor=vec4(vec3(1.,.90,.74)*k*f*pow(1.-d,2.4)*smoothstep(-.02,.02,d),1.);}'}));this.cone.name='faisceau';this.cone.userData.garde=true;this.cone.frustumCulled=false;this.cone.renderOrder=5}
  async prepare(){const s=await modeleHeros(this.role);s.traverse(m=>{if(m.isMesh)m.userData.garde=true});this.corps=s;this.os={};let sk;s.traverse(m=>{if(m.isSkinnedMesh){sk=sk||m;m.castShadow=m.receiveShadow=true;m.frustumCulled=false;const n=m.material.name||'';m.material.roughness=/oeil/.test(n)?.12:/peau/.test(n)?.62:.93;m.material.metalness=0;m.material.envMapIntensity=.6;if(/verre/.test(n)||m.material.isMeshBasicMaterial){this.verre=m.material=new T.MeshBasicMaterial({color:0x111111,name:'verre'})}}});s.updateMatrixWorld(true);
    sk.skeleton.bones.forEach(b=>{const P=new T.Quaternion();b.parent.getWorldQuaternion(P);if(/^(avant|main)/.test(b.name))P.premultiply(new T.Quaternion().setFromAxisAngle(V(0,0,1),b.name.endsWith('G')?-ECART:ECART));this.os[b.name]={b,P,Pi:P.clone().invert(),R:b.quaternion.clone()}});this.g=new T.Group();this.g.add(s);this.g.scale.setScalar(HAUT[this.role]);this.g.name='partenaire';
    this.glace=modele(GLACE[this.role]);this.glace.visible=false;this.glace.name='prisonnier'}
  entre(Z){Z.scene.add(this.spot,this.spot.target,this.cone);Z.racine.add(this.g,this.glace);this.phase=0;this.net=null;this.present=false;this.statue=false;this.cacheE=null;this.g.visible=false;this.glace.visible=false;this.spot.intensity=0;this.cone.material.uniforms.k.value=0}
  D(n,x,y=0,z=0){const o=this.os[n];if(!o)return;const q=this._q||(this._q=new T.Quaternion()),e=this._e||(this._e=new T.Euler());q.setFromEuler(e.set(x,y,z,'YXZ'));o.b.quaternion.copy(o.Pi).multiply(q).multiply(o.P).multiply(o.R)}
  // --- état reçu : position, regard, yeux, lampe, cachette…
  recoit(s,Z){const n=this.net;this.but.set(s[0],s[1],s[2]);if(!n||this.p.distanceTo(this.but)>4){this.p.copy(this.but);this.ry=s[3]+Math.PI}this.net=s;const f=s[6];this.lampe=!!(f&1);this.retient=!!(f&2);this.intouchable=!!(f&4);this.lit=!!(f&8);this.court=!!(f&32);this.abri=!!(f&64);this.bruit=Math.max(this.bruit,s[7]);this.cacheE=s[8]<0?null:Z.caches[s[8]]||null;this.tc=s[9];this.vv=s[10];this.pL=s[11];this.souffle=s[12];this.present=true}
  // --- à chaque image
  maj(dt){const G=this.G,Z=G.Z,n=this.net,g=this.g;if(!n||!this.present){g.visible=false;return}
    const ox=this.p.x,oz=this.p.z;this.p.lerp(this.but,1-Math.exp(-dt*13));this.lacet+=dA(n[3],this.lacet)*(1-Math.exp(-dt*15));this.tangage+=(n[4]-this.tangage)*(1-Math.exp(-dt*15));this.yeux+=(n[5]-this.yeux)*(1-Math.exp(-dt*16));
    const d=Math.hypot(this.p.x-ox,this.p.z-oz);this.vr+=((dt>0?d/dt:0)-this.vr)*Math.min(1,dt*9);this.bruit=Math.max(0,this.bruit-dt*14);this.tapage=Math.max(this.tapage-dt*4,this.bruit+(this.siffle>G.temps?20:0));
    const ct=Math.cos(this.tangage);this.avant.set(-Math.sin(this.lacet)*ct,Math.sin(this.tangage),-Math.cos(this.lacet)*ct);const e=this.cacheE;if(e)this.oeil.set(e.dedans.x,e.dedans.y+e.oeil,e.dedans.z);else this.oeil.set(this.p.x,this.p.y+(this.pris?1.4:1.66*HAUT[this.role]),this.p.z);
    // pas, entendus là où il marche
    const a0=this.phase;this.phase+=d*(this.court?1.22:1.72);if(!e&&!this.pris&&this.vr>.4&&Math.floor(this.phase/Math.PI)!==Math.floor(a0/Math.PI)){const sf=Z.surface(this.p.x,this.p.z,this.p.y);G.S.joue('pas_'+sf,{p:this.p.clone(),v:this.court?.95:.62,ref:1.6,rev:.5,r:this.role==='lucie'?1.08:.96});Z.trace?.(this.p.x,this.p.z,this.lacet,Math.floor(this.phase/Math.PI)%2)}
    const vis=!e&&!this.pris;g.visible=vis;this.glace.visible=this.pris;if(this.pris){this.glace.position.copy(this.p);this.glace.rotation.y=this.lacet+Math.PI}
    if(vis)this.pose(dt);this.lumiere(dt,vis)}
  pose(dt){const g=this.g,G=this.G,t=G.temps,v=this.vr,D=(n,x,y,z)=>this.D(n,x,y,z);let cap=this.lacet+Math.PI;const e=dA(cap,this.ry);this.ry+=e*Math.min(1,dt*(v>.3||Math.abs(e)>.7?7:1.2));const tor=Math.max(-.9,Math.min(.9,dA(cap,this.ry)));g.position.copy(this.p);
    this.A+=(c01(v/2.2)-this.A)*Math.min(1,dt*8);const A=this.A,R=c01((v-2.6)/1.6),s=Math.sin(this.phase),c=Math.cos(this.phase),ta=this.tangage,y=this.yeux;g.position.y-=.022*Math.abs(s)*A;g.rotation.y=this.ry;const res=Math.sin(t*1.5)*.012;
    D('bassin',.05*A+.10*R,s*.09*A+tor*.12,s*.03*A);D('dos',.03+res-ta*.10+.06*R,-s*.10*A+tor*.20,-s*.03*A);D('torse',.02+res-ta*.12,-s*.08*A+tor*.22,0);D('cou',-ta*.18,tor*.16,0);D('tete',-ta*.42+y*.34+.02*Math.sin(t*.7),tor*.30+.03*Math.sin(t*.43),.02*Math.sin(t*.9));
    for(const[k,q]of[['G',1],['D',-1]]){const S=q*s,C=q*c;D('cuisse'+k,-S*(.46+.22*R)*A,0,0);D('tibia'+k,Math.max(0,C)*(.75+.5*R)*A+.03,0,0);D('pied'+k,Math.max(0,-C)*.25*A,0,0);
      if(k==='G'){D('brasG',S*(.40+.35*R)*A+.04,0,.10+.04*R-ECART);D('avantG',-.16-(.25+.7*R)*A,0,0);D('mainG',0,0,0)}}
    // le bras droit tient la lampe devant lui ; la main suit le regard
    this.leve=(this.leve??0)+((this.lampe||this.pL>.05?1:0)-(this.leve??0))*Math.min(1,dt*5);const L=this.leve,b=-.62*L+(1-L)*(-s*.36*A),f=-.86*L-(1-L)*(.16+.3*A);D('brasD',b-ta*.25*L,0,-.10*L-.08*(1-L)+ECART);D('avantD',f-ta*.20*L,.22*L,0);D('mainD',-(b+f+.05)*L-ta*.12*L,-.22*L,0);if(this.verre)this.verre.color.setRGB(...(this.pL>.05?[9*this.pL,7.6*this.pL,5.8*this.pL]:[.05,.05,.05]))}
  lumiere(dt,vis){const G=this.G,Z=G.Z,l=this.spot,a=this.avant,k=vis?this.pL*(Z.lampeF??1):0,L=G.opt.lampe,o=V();
    if(this.statue){l.intensity=0;this.cone.material.uniforms.k.value=0}
    else if(this.pris){ // sa lampe est tombée au pied du bonhomme de neige : elle l'éclaire par en dessous
      o.set(this.p.x-Math.sin(this.lacet)*.95,this.p.y+.22,this.p.z-Math.cos(this.lacet)*.95);l.position.copy(o);l.target.position.set(this.p.x,this.p.y+1.35,this.p.z);l.intensity=9*(G.opt.clign?.8:.7+.3*Math.sin(G.temps*17)*Math.sin(G.temps*7.3));this.cone.material.uniforms.k.value=0}
    else{const m=this.os?.mainD?.b;if(m&&vis){m.getWorldPosition(o);o.addScaledVector(a,.13)}else o.copy(this.oeil);l.position.copy(o);l.target.position.copy(o).addScaledVector(a,8);l.intensity+=((Z.boites&&Z.dedans!==false?26:36)*k*L-l.intensity)*Math.min(1,dt*18);const u=this.cone;u.position.copy(o);u.scale.set(1.55,1.55,4.6);u.lookAt(o.x+a.x,o.y+a.y,o.z+a.z);u.material.uniforms.k.value+=((k>.05?.105*k:0)-u.material.uniforms.k.value)*Math.min(1,dt*10)}
    l.target.updateMatrixWorld();this.nOmbre-=dt;if(l.intensity>.05&&this.nOmbre<=0){const d=this.p.distanceTo(G.J.p);this.nOmbre=(d<14?.03:d<30?.09:.3)*(Q.niveau==='haut'?1:Q.niveau==='moyen'?1.6:3);l.shadow.needsUpdate=true}}
}
