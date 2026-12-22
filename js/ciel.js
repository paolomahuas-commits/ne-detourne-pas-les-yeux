// Le ciel : vraie face visible de la Lune, catalogue réel d'étoiles, Voie lactée, nuages, montagnes à l'horizon, étoiles filantes.
import * as T from 'three';
import {U,Q,BRUIT,texture} from './moteur.js';
let catalogue=null; // x, y, z équatoriaux, magnitude, indice de couleur (entiers 16 bits)
export async function chargeCiel(){try{const r=await fetch('assets/tex/etoiles.json');if(!r.ok)throw Error(r.status);catalogue=new DataView(Uint8Array.from(atob(await r.json()),c=>c.charCodeAt(0)).buffer)}catch(e){console.warn('étoiles absentes',e.message)}}
// Fonctions communes : les étoiles et les étoiles filantes passent derrière les mêmes nuages et les mêmes crêtes que le fond.
const COMMUN=BRUIT+`
uniform float uT,n,mo,vo;uniform vec3 l;
float fnua(vec3 v){vec2 p=v.xz/(max(v.y,0.)+.20);return vn3(vec3(p*1.25+uT*vec2(.011,.004),uT*.006))*.52+vn3(vec3(p*2.9+uT*vec2(.017,.006),3.))*.29+vn3(vec3(p*6.3+uT*.02,7.))*.19;}
float nuage(vec3 v){return clamp(smoothstep(.44,.72,fnua(v)+vo*.35)*(n+vo),0.,1.);}
float crete(vec2 c,float g,float f){float r=0.,a=.56;for(int i=0;i<4;i++){r+=a*(1.-abs(2.*vn3(vec3(c*f,g+float(i)*3.7))-1.));a*=.46;f*=2.17;}return r;}
float cime(vec3 v){return mo*(.20+.80*pow(crete(normalize(v.xz),5.3,3.1),1.75));}`;
export function ciel(o={}){
  const G=new T.Group(),l=new T.Vector3(...(o.lune||[-.45,.42,-.6])).normalize(),dr=new T.Vector3().crossVectors(l,new T.Vector3(0,1,0)).normalize(),ha=new T.Vector3().crossVectors(dr,l),soleil=o.etoiles===0;
  // orientation de la voûte : 46° nord, le 24 décembre vers 23 h, avec Orion dans la direction voulue
  const la=.803,ts=4.8*Math.PI/12,hor=(x,y,z)=>{const c=Math.cos(ts)*x+Math.sin(ts)*y,s=Math.sin(ts)*x-Math.cos(ts)*y;return[-s,Math.sin(la)*z+Math.cos(la)*c,Math.cos(la)*z-Math.sin(la)*c]}; // est, haut, nord
  const e0=hor(Math.cos(1.463),Math.sin(1.463),-.02),or=o.orion||[.6,-.8],rot=Math.atan2(or[0],-or[1])-Math.atan2(e0[0],e0[2]),cr=Math.cos(rot),sr=Math.sin(rot),monde=(x,y,z)=>{const[e,h,n]=hor(x,y,z);return[e*cr+n*sr,h,-(n*cr-e*sr)]};
  const gal=new T.Vector3(...monde(-.8677,-.1981,.4560)); // pôle nord de la Galaxie
  const u={uT:U.temps,h:{value:new T.Color(o.horizon??0x0b1018)},hz:{value:new T.Color(o.lueur??0x24385f)},z:{value:new T.Color(o.zenith??0x0a142e)},l:{value:l},dr:{value:dr},ha:{value:ha},gp:{value:gal},n:{value:o.nuages??.62},e:{value:o.etoiles??1},g:{value:new T.Color(o.halo??0x6f86ad)},gl:{value:o.disque??1},mo:{value:o.monts??.40},vo:{value:0},tl:{value:texture('lune.jpg',true,false)},px:{value:1}};
  const fond=new T.Mesh(new T.SphereGeometry(400,48,32),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,defines:{RELIEF:Q.niveau==='bas'?3:5,SOLEIL:soleil?1:0,FIN:Q.niveau==='bas'?0:1},uniforms:u,
    vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
    fragmentShader:`varying vec3 d;uniform float e,gl;uniform vec3 h,hz,z,g,dr,ha,gp;uniform sampler2D tl;${COMMUN}
    // relief des pentes : crêtes emboîtées, chacune plus marquée là où la précédente est haute
float relief(vec3 p){p+=(vn3(p*.8+11.)-.5)*.9;float r=0.,a=.58,m=1.;for(int i=0;i<RELIEF;i++){float n=1.-abs(2.*vn3(p)-1.);n*=n;r+=a*n*m;m=clamp(n*1.6,.25,1.);a*=.52;p=p*2.13+vec3(3.1,7.7,1.9);}return r;}
    void main(){vec3 v=normalize(d);float y=v.y,m=max(dot(v,l),0.);vec2 az=normalize(v.xz);
     vec3 c=mix(hz,z,pow(smoothstep(-.02,.80,y),.60));
     #if SOLEIL==0
     float b=dot(v,gp),ba=exp(-b*b*34.);if(ba>.02){float a=vn3(v*7.+2.)*.6+vn3(v*17.)*.4,po=smoothstep(.36,.74,vn3(v*8.+9.)*.40+vn3(v*19.+4.)*.35+vn3(v*43.)*.25)*exp(-b*b*300.);c+=vec3(.62,.70,1.)*ba*(.25+1.5*a*a)*(1.-.62*po)*.050*e*(1.-pow(m,5.)*.8);}
     #endif
     // lueur de l'astre, et l'anneau de glace que l'on voit par grand froid
     c+=g*(pow(m,420.)*.75+pow(m,46.)*.17+pow(m,7.)*.055);
     #if SOLEIL==0
     float an=acos(min(m,1.));c+=g*exp(-pow((an-.384)/.011,2.))*.020;
     #endif
     float nu=0.;if(y>.0){nu=nuage(v)*smoothstep(0.,.10,y);
      #if FIN==1
      float ep=clamp((fnua(v)-fnua(normalize(v+(l-v*dot(v,l))*.09)))*5.+.5,0.,1.);
      #else
      float ep=.5;
      #endif
      vec3 cn=mix(hz*.75,g*.20,.35)*(.55+.75*ep)+g*(pow(m,5.)*.16+pow(m,40.)*.50+pow(m,300.)*.8)*(.45+.8*ep)*(1.-.55*nu);c=mix(c,cn,nu*.90);}
     // l'astre lui-même
     vec2 p=vec2(dot(v,dr),dot(v,ha))/.0340;float r=length(p),di=dot(v,l)>0.?1.-smoothstep(.965,1.,r):0.;
     #if SOLEIL==1
     c+=vec3(1.5,1.35,1.05)*di*gl*(1.-.8*nu);
     #else
     if(di>0.){vec3 t=texture2D(tl,p*.4925+.5).rgb;c=mix(c,t*vec3(1.02,.98,.90)*1.15*gl,di*(1.-.86*nu));}
     #endif
     // montagnes enneigées : une chaîne lointaine au relief éclairé par l'astre, puis des pentes boisées
     if(mo>0.&&y<mo+.03){float A=cime(v),w=max(fwidth(y),.0008),k=smoothstep(-w,w,A-y);vec2 lx=normalize(l.xz),ta=vec2(-az.y,az.x);
      if(k>0.){float q=clamp(y/A,0.,1.),lt=dot(ta,lx),fa=.5-.5*dot(az,lx);vec3 p0=vec3(az*8.5,y*8.),dl=vec3(ta*lt*.85,.55)*.11;
       float r0=relief(p0),r1=relief(p0+dl),om=clamp(.52+(r0-r1)*2.6,0.,1.);
       float ro=smoothstep(.30,.75,r0*.55+vn3(vec3(az*60.,y*26.))*.45+(1.-q)*.18-om*.30);
       vec3 cl=SOLEIL==1?g*.62+hz*.50:g*.80+hz*.10,om2=SOLEIL==1?mix(z,hz,.45)*.80:hz*.62+g*.10,ne=mix(om2,cl*(.45+.55*fa),om);
       vec3 mt=mix(ne,hz*.40+g*.05*om,ro*.72);mt=mix(mt,hz,.22+.18*(1.-q));c=mix(c,mix(mt,h,smoothstep(.55,.0,q)*.75),k);}
      float B=mo*.42*(.25+crete(az,19.,3.6)*.9),k2=smoothstep(-w,w,B-y);if(k2>0.){float ar=vn3(vec3(az*150.,y*60.));c=mix(c,mix(hz*.22+g*.020*ar,h,smoothstep(B,.0,y)*.8),k2);}}
     c*=1.-.72*vo;gl_FragColor=vec4(mix(c,h,smoothstep(.055,-.02,y)),1.);}`}));
  fond.renderOrder=8;fond.frustumCulled=false;G.add(fond); // dessiné après le décor : seuls les pixels de ciel visibles coûtent quelque chose
  G.voile=v=>u.vo.value=v;G.meteores=[];if(soleil)return G;
  // --- étoiles
  const P=[],A=[],K=[],N0=catalogue?catalogue.byteLength/10:0,teinte=bv=>{const t=Math.max(0,Math.min(1,(bv+.3)/1.9));return[.62+.38*Math.min(1,t*2.2),.74+.20*Math.sin(Math.min(1,t*1.5)*1.57)-.16*Math.max(0,t-.55),1-.62*Math.max(0,t-.18)]};
  for(let i=0;i<N0;i++){const g=k=>catalogue.getInt16(i*10+k*2,true),q=monde(g(0)/32767,g(1)/32767,g(2)/32767);if(q[1]<.02)continue;P.push(...q);A.push(g(3)/1000,(i*.618034)%1);K.push(...teinte(g(4)/1000))}
  // poussière d'étoiles, trop faible pour le catalogue : plus dense le long de la Voie lactée
  let s=7;const al=()=>(s=(s*16807)%2147483647)/2147483647,v=new T.Vector3();for(let i=0,n=Q.niveau==='bas'?1500:4200;i<n;){v.set(al()*2-1,al(),al()*2-1);if(v.lengthSq()>1||v.y<.03)continue;v.normalize();const b=v.dot(gal);if(al()>.28+.72*Math.exp(-b*b*16))continue;P.push(v.x,v.y,v.z);A.push(6+al()*.9,al());K.push(...teinte(al()*1.2));i++}
  const ge=new T.BufferGeometry();ge.setAttribute('position',new T.Float32BufferAttribute(P,3));ge.setAttribute('a',new T.Float32BufferAttribute(A,2));ge.setAttribute('k',new T.Float32BufferAttribute(K,3));
  const et=new T.Points(ge,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false,uniforms:u,
    vertexShader:`attribute vec2 a;attribute vec3 k;varying vec3 c;uniform float px,e;${COMMUN}
    void main(){vec3 v=position;float f=pow(10.,-.4*(a.x-1.)),y=v.y;float sc=1.+(.16+.34*(1.-y))*sin(uT*(5.+8.*a.y)+a.y*90.)*sin(uT*(3.1+4.*a.y)+a.y*40.);float vi=(1.-.96*nuage(v))*smoothstep(-.004,.012,y-cime(v))*smoothstep(.0,.20,y)*(1.-smoothstep(.9960,.9994,dot(v,l)))*(1.-.9*vo);
     c=k*e*vi*sc*(.20+1.75*pow(f,.44));vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(v*300.,1.);gl_Position=vi<.02?vec4(2.,2.,2.,1.):p.xyww;gl_PointSize=max(1.,px*(1.55+3.3*min(pow(f,.36),2.3)));}`,
    fragmentShader:'varying vec3 c;void main(){vec2 q=gl_PointCoord*2.-1.;float r=dot(q,q);if(r>1.)discard;gl_FragColor=vec4(c*(exp(-r*4.5)*1.25+exp(-r*26.)*1.4),1.);}'}));
  et.renderOrder=9;et.frustumCulled=false;et.onBeforeRender=R=>{const t=R.getRenderTarget();u.px.value=(t?t.height:720)/720};G.add(et);
  // --- étoiles filantes : deux traînées réutilisées
  const gm=new T.BufferGeometry(),pm=[],im=[],S=14;for(let i=0;i<=S;i++)pm.push(i/S,-1,0,i/S,1,0);for(let i=0;i<S;i++)im.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2);gm.setAttribute('position',new T.Float32BufferAttribute(pm,3));gm.setIndex(im);
  for(let i=0;i<2;i++){const w={...u,a:{value:new T.Vector3(0,1,0)},t:{value:new T.Vector3(1,0,0)},p:{value:-1},L:{value:.3},q:{value:.14},f:{value:1}};
    const M=new T.Mesh(gm,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,fog:false,uniforms:w,
      vertexShader:`varying vec2 s;varying float k;uniform vec3 a,t;uniform float p,L,q,f;${COMMUN}
      void main(){float te=p*L,s0=max(0.,te-q*smoothstep(0.,.35,p)),x=mix(s0,te,position.x);vec3 v=normalize(a+t*x),c=normalize(cross(v,t));s=position.xy;k=f*smoothstep(0.,.12,p)*(1.-smoothstep(.72,1.,p))*(.7+.9*smoothstep(.45,.72,p))*(1.-.9*nuage(v))*step(cime(v),v.y);vec4 o=projectionMatrix*mat4(mat3(viewMatrix))*vec4((v+c*position.y*.0034*(.35+.65*position.x))*300.,1.);gl_Position=p<0.||p>1.?vec4(2.,2.,2.,1.):o.xyww;}`,
      fragmentShader:'varying vec2 s;varying float k;void main(){float t=pow(s.x,2.4),b=exp(-s.y*s.y*5.);vec3 c=mix(vec3(.35,.75,.95),vec3(1.,.97,.86),smoothstep(.55,1.,s.x));gl_FragColor=vec4(c*k*b*(t*1.5+3.5*smoothstep(.94,1.,s.x)),1.);}'}));
    M.renderOrder=9;M.frustumCulled=false;G.add(M);G.meteores.push(w)}
  // lance une étoile filante devant le joueur ; renvoie sa direction, ou null si aucune traînée n'est libre
  G.file=(avant,fort)=>{const w=G.meteores.find(w=>w.p.value<0);if(!w)return null;const a0=Math.atan2(avant.x,-avant.z)+(Math.random()-.5)*1.3,h=.46+Math.random()*.50,d=Math.random()<.5?-1:1,c=Math.cos(h);w.a.value.set(Math.sin(a0)*c,Math.sin(h),-Math.cos(a0)*c);w.t.value.set(Math.cos(a0)*d,-(.35+Math.random()*.55),Math.sin(a0)*d).normalize();w.t.value.addScaledVector(w.a.value,-w.t.value.dot(w.a.value)).normalize();w.L.value=.24+Math.random()*.26;w.q.value=.09+Math.random()*.11;w.f.value=fort?2.1:.55+Math.random()*.9;w.d=.45+Math.random()*.55+(fort?.35:0);w.p.value=0;return w.a.value.clone().addScaledVector(w.t.value,w.L.value*.6).normalize()};
  G.maj=dt=>{for(const w of G.meteores)if(w.p.value>=0){w.p.value+=dt/w.d;if(w.p.value>1)w.p.value=-1}};
  return G}
