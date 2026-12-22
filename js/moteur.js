// Rendu : matériaux, ciel, neige qui tombe, chaîne de post-traitement.
import * as T from 'three';
export const Q={niveau:'moyen',
  bas:{px:.75,msaa:0,ombre:512,lune:1024,ao:false,flocons:2600,sapins:.55,bloom:3},
  moyen:{px:1,msaa:4,ombre:1024,lune:2048,ao:false,flocons:6000,sapins:.8,bloom:4},
  haut:{px:1.25,msaa:4,ombre:2048,lune:4096,ao:true,flocons:11000,sapins:1,bloom:5},
  get v(){return this[this.niveau]}};
export const U={temps:{value:0},vent:{value:1},lampePos:{value:new T.Vector3()},lampeDir:{value:new T.Vector3(0,0,-1)},lampeOn:{value:1},ambiance:{value:new T.Color(.05,.07,.1)}};
const LM=new T.LoadingManager();let nTex=0;LM.onStart=()=>nTex=1;LM.onLoad=()=>nTex=0;export const texturesPretes=()=>new Promise(r=>{const f=()=>nTex?setTimeout(f,30):r();setTimeout(f,0)});
const tl=new T.TextureLoader(LM),cache={};let aniso=4;
export function texture(n,srgb,rep=true){const k=n+srgb;if(cache[k])return cache[k];const t=cache[k]=tl.load('assets/tex/'+n,()=>{},undefined,()=>console.warn('texture absente',n));
  if(rep)t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=aniso;if(srgb)t.colorSpace=T.SRGBColorSpace;return t}
const BRUIT=`
float h31(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float vn3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
// options : givre (neige déposée), tri (triplanaire en repère objet), brillant (scintillement), vent, delave (variation à grande échelle)
export function habille(m,o={}){
  const tri=o.tri?texture(o.tri+'_n.jpg'):null;
  m.onBeforeCompile=s=>{
    s.uniforms.uT=U.temps;s.uniforms.uVent=U.vent;s.uniforms.uGivre={value:o.givre||0};if(tri){s.uniforms.uTri={value:tri};s.uniforms.uTriE={value:o.triE||2}}
    s.vertexShader='varying vec3 vWP;varying vec3 vWN;varying vec3 vOP;varying vec3 vON;uniform float uT;uniform float uVent;\n'+s.vertexShader
      .replace('#include <begin_vertex>',`#include <begin_vertex>
        ${o.vent?`{vec3 bp=(modelMatrix*${''}vec4(0.,0.,0.,1.)).xyz;
          #ifdef USE_INSTANCING
          bp=(instanceMatrix*vec4(0.,0.,0.,1.)).xyz;
          #endif
          float k=${o.vent===2?'color.r':'uv.y'};transformed.xz+=k*k*${o.vent===2?'.05':'.035'}*uVent*vec2(sin(uT*1.3+bp.x*.7+position.y*2.),cos(uT*1.1+bp.z*.6+position.y*1.7));}`:''}`)
      .replace('#include <project_vertex>',`#include <project_vertex>
        {vec4 w_=vec4(transformed,1.);vec3 n_=objectNormal;
        #ifdef USE_INSTANCING
        w_=instanceMatrix*w_;n_=mat3(instanceMatrix)*n_;
        #endif
        vWP=(modelMatrix*w_).xyz;vWN=normalize(mat3(modelMatrix)*n_);vOP=position;vON=normal;}`);
    s.fragmentShader='varying vec3 vWP;varying vec3 vWN;varying vec3 vOP;varying vec3 vON;uniform float uGivre;uniform float uT;\n'+(tri?'uniform sampler2D uTri;uniform float uTriE;\n':'')+BRUIT+'\n'+s.fragmentShader
      .replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
        float neige_=${o.brillant?'1.':'0.'};
        ${tri?`{vec3 b=pow(abs(vON),vec3(4.));b/=b.x+b.y+b.z;vec3 q=vOP*uTriE;vec2 a=(texture2D(uTri,q.zy).xy*2.-1.)*b.x+(texture2D(uTri,q.xz).xy*2.-1.)*b.y+(texture2D(uTri,q.xy).xy*2.-1.)*b.z;vec3 t_=normalize(cross(normal,vec3(.3,.9,.2)));vec3 b_=cross(normal,t_);normal=normalize(normal+(t_*a.x+b_*a.y)*${(o.triF||.8).toFixed(2)});}`:''}
        ${o.delave?`{float g=vn3(vWP*.55)*.6+vn3(vWP*1.9)*.4;diffuseColor.rgb*=mix(${(1-o.delave).toFixed(2)},1.12,g);}`:''}
        ${o.givre?`{float g=vn3(vWP*3.1)*.55+vn3(vWP*9.)*.45;float k=smoothstep(.42,.70,normalize(vWN).y+(g-.5)*.75)*uGivre;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.66,.72,.80),k);roughnessFactor=mix(roughnessFactor,.88,k);metalnessFactor*=1.-k;neige_=max(neige_,k);}`:''}`)
      .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
        ${o.brillant||o.givre?`{float d=length(vViewPosition);if(d<11.){vec3 c=floor(vWP*105.);float a=h31(c),b=h31(c+17.);float e=pow(fract(a*7.+dot(normalize(vViewPosition),vec3(a,b,a*b))*9.),46.);reflectedLight.directSpecular+=reflectedLight.directDiffuse*e*step(.84,b)*13.*neige_*(1.-d/11.);}}`:''}`);
  };m.customProgramCacheKey=()=>JSON.stringify(o)+(m.type);return m}
const MATS={};
export function mat(n){if(MATS[n])return MATS[n];
  const std=(t,e={},o={})=>habille(new T.MeshStandardMaterial({map:texture(t+'_c.jpg',true),normalMap:texture(t+'_n.jpg'),roughnessMap:texture(t+'_a.jpg'),metalnessMap:e.metal?texture(t+'_a.jpg'):null,metalness:e.metal?1:0,roughness:e.r??1,vertexColors:true,color:e.c??0xffffff,normalScale:new T.Vector2(e.n??1,e.n??1),side:e.side??T.FrontSide,envMapIntensity:e.env??1}),o);
  const uni=(c,e={},o={})=>habille(new T.MeshStandardMaterial({color:c,roughness:e.r??.8,metalness:e.m??0,vertexColors:true,emissive:e.em??0,emissiveIntensity:e.ei??1,transparent:!!e.op,opacity:e.op??1,side:e.side??T.FrontSide,depthWrite:!e.op}),o);
  const D={
    neige:()=>std('neige',{n:1.1},{brillant:1}),sol_neige:()=>std('neige',{n:1.5},{brillant:1,delave:.22}),
    planches:()=>std('planches',{},{givre:.55,delave:.3}),planches_int:()=>std('planches',{c:0xc9b8a4},{delave:.3}),pierre:()=>std('pierre',{},{givre:.8,delave:.25}),pierre_int:()=>std('pierre',{},{delave:.35}),tuile:()=>std('tuile',{},{givre:.6}),
    ecorce:()=>std('ecorce',{},{givre:.5}),metal:()=>std('metal',{metal:1},{givre:.7}),metal_int:()=>std('metal',{metal:1},{}),plancher:()=>std('plancher',{r:1},{delave:.3}),bois:()=>std('bois',{},{delave:.15}),bois_clair:()=>std('bois',{c:0xffe2bd},{delave:.2}),bois_ext:()=>std('bois',{c:0x9a8d80},{givre:.8}),
    platre:()=>std('platre',{},{delave:.35}),plafond:()=>std('plafond',{c:0xa8a298},{delave:.35}),faience:()=>std('faience',{},{delave:.35}),papier:()=>std('papier',{},{delave:.3}),papier_rose:()=>std('papier',{c:0xffb8a6},{delave:.3}),roche:()=>std('roche',{n:1.6},{delave:.3}),terre:()=>std('terre',{},{delave:.3}),dalles:()=>std('dalles',{},{delave:.3}),carrelage:()=>std('carrelage'),
    tissu:()=>std('tissu',{side:T.DoubleSide}),tissu_ext:()=>std('tissu',{side:T.DoubleSide},{givre:.6}),
    noir:()=>{const m=uni(0x020203,{r:.92});m.envMapIntensity=.15;return m},creme:()=>uni(0xb9ad95,{r:.7}),laiton:()=>uni(0x8a6a2c,{r:.35,m:.9}),fonte:()=>uni(0x15161a,{r:.55,m:.6}),peau_neige:()=>uni(0xffffff),
    verre_nuit:()=>uni(0x0a0d13,{r:.07,m:.0}),verre:()=>uni(0x9fb4c8,{r:.05,op:.10}),glace:()=>uni(0x8fb2cc,{r:.12,op:.55}),
    fenetre:()=>uni(0x181009,{r:.3,em:0xffa04a,ei:.0}),bougie:()=>uni(0xcfc3a4,{r:.5,em:0x6b3510,ei:.5}),flamme:()=>{const m=new T.MeshBasicMaterial({color:new T.Color(9,4.4,1.3),vertexColors:false,fog:false});return m},
    papier_blanc:()=>uni(0xb8b09c,{r:.9,side:T.DoubleSide}),sang:()=>uni(0x1c0203,{r:.25})};
  if(!D[n])throw Error('matériau inconnu '+n);const m=D[n]();m.name=n;return MATS[n]=m}
export const matModele={
  neige:habille(new T.MeshStandardMaterial({vertexColors:true,roughness:.86}),{tri:'neige',triE:2.2,triF:.5,brillant:1}),
  objets:habille(new T.MeshStandardMaterial({vertexColors:true,roughness:.92}),{tri:'tissu',triE:3.5,triF:.55}),
  collecteur:habille(new T.MeshStandardMaterial({vertexColors:true,roughness:.82}),{tri:'ecorce',triE:1.7,triF:.55}),
  roche:habille(new T.MeshStandardMaterial({vertexColors:true,roughness:.9}),{tri:'roche',triE:.8,triF:.9,givre:.95}),
  ecorce:habille(new T.MeshStandardMaterial({vertexColors:true,roughness:.95}),{tri:'ecorce',triE:.9,triF:.9,givre:.6}),
  carrosserie:habille(new T.MeshStandardMaterial({vertexColors:true,roughness:.34,metalness:.35}),{givre:1}),verre:habille(new T.MeshStandardMaterial({color:0x05070a,roughness:.06}),{givre:.9}),
  pieces:habille(new T.MeshStandardMaterial({vertexColors:true,roughness:.6}),{givre:.8}),phares:new T.MeshStandardMaterial({color:0xcfd2cc,emissive:0xffdca0,emissiveIntensity:0,roughness:.2}),feux:new T.MeshStandardMaterial({color:0x5a0707,emissive:0xff1a08,emissiveIntensity:0,roughness:.3})};
// ---------------------------------------------------------------- ciel
export function ciel(o={}){const m=new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{uT:U.temps,h:{value:new T.Color(o.horizon??0x0b1018)},z:{value:new T.Color(o.zenith??0x020309)},l:{value:new T.Vector3(...(o.lune||[-.45,.42,-.6])).normalize()},n:{value:o.nuages??.6},e:{value:o.etoiles??1},g:{value:new T.Color(o.halo??0x5a6f92)},gl:{value:o.disque??1}},
  vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(modelViewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
  fragmentShader:`varying vec3 d;uniform float uT,n,e,gl;uniform vec3 h,z,l,g;${BRUIT}
  void main(){vec3 v=normalize(d);float y=max(v.y,0.);vec3 c=mix(h,z,pow(smoothstep(0.,.75,y),.7));vec2 p=v.xz/(v.y+.18);float f=vn3(vec3(p*1.3+uT*.012,uT*.01))*.5+vn3(vec3(p*2.9+uT*.02,3.))*.3+vn3(vec3(p*6.1,7.))*.2;float nu=smoothstep(.42,.75,f)*n;
   float m=max(dot(v,l),0.);float st=step(.9972,h31(floor(v*190.)))*h31(floor(v*190.)+3.)*e*smoothstep(.08,.4,y);c+=st*(1.-nu)*.55;
   float di=smoothstep(.99945,.99962,m)*gl;c=mix(c,g*(.10+.55*pow(m,7.))*.55,nu*smoothstep(0.,.22,y));c+=g*(pow(m,900.)*.9+pow(m,60.)*.22+pow(m,9.)*.05)*(1.-.45*nu);c+=vec3(1.5,1.55,1.5)*di*(.75+.25*vn3(v*60.))*(1.-.8*nu);
   gl_FragColor=vec4(mix(c,h,smoothstep(.10,-.02,v.y)),1.);}`});
  const s=new T.Mesh(new T.SphereGeometry(400,32,20),m);s.frustumCulled=false;s.renderOrder=-10;return s}
// ---------------------------------------------------------------- neige
export function chute(n,o={}){const L=o.taille||26,g=new T.BufferGeometry(),p=new Float32Array(n*3),r=new Float32Array(n);for(let i=0;i<n;i++){p[i*3]=Math.random()*L;p[i*3+1]=Math.random()*L;p[i*3+2]=Math.random()*L;r[i]=Math.random()}
  g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('r',new T.BufferAttribute(r,1));
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.NormalBlending,uniforms:{uT:U.temps,L:{value:L},v:{value:new T.Vector3(...(o.vent||[.9,-1.15,.35]))},lp:U.lampePos,ld:U.lampeDir,lo:U.lampeOn,am:U.ambiance,tx:{value:texture('flocon.png',false,false)},px:{value:1},f:{value:o.brume??.035},gr:{value:o.grain??1},bx:{value:Array.from({length:8},()=>new T.Vector4(1e6,1e6,1e6,1e6))},bh:{value:new Float32Array(8)}},
  vertexShader:`attribute float r;uniform float uT,L,px,lo,f,gr;uniform vec3 v,lp,ld,am;uniform vec4 bx[8];uniform float bh[8];varying vec4 c;
   void main(){vec3 q=position+v*uT*(.7+.6*r)+vec3(sin(uT*(.6+r)+r*40.)*.35,0.,cos(uT*(.5+r)+r*70.)*.35);q=mod(q-cameraPosition+L*.5,L)-L*.5+cameraPosition;vec4 mv=viewMatrix*vec4(q,1.);float d=-mv.z;float ab=1.;for(int i=0;i<8;i++)if(q.x>bx[i].x&&q.x<bx[i].z&&q.z>bx[i].y&&q.z<bx[i].w&&q.y<bh[i])ab=0.;
    vec3 e=q-lp;float dl=length(e);float a=dot(e/dl,ld);float li=lo*smoothstep(.80,.97,a)*9./(1.+dl*dl*.35);
    c=vec4(am*2.6+vec3(1.,.93,.80)*li,smoothstep(.25,1.3,d)*(1.-smoothstep(L*.36,L*.5,d))*.8*ab*exp(-d*f));gl_Position=projectionMatrix*mv;gl_PointSize=clamp(px*(.007+.011*r*r)*gr/max(d,.1),1.,px*.02);}`,
  fragmentShader:'uniform sampler2D tx;varying vec4 c;void main(){float a=texture2D(tx,gl_PointCoord).a*c.a;if(a<.004)discard;gl_FragColor=vec4(c.rgb,a);}'});
  const P=new T.Points(g,m);P.frustumCulled=false;P.renderOrder=5;P.boites=l=>l.slice(0,8).forEach((b,i)=>{m.uniforms.bx.value[i].set(b[0],b[1],b[2],b[3]);m.uniforms.bh.value[i]=b[4]});P.onBeforeRender=(R,s,cam)=>{m.uniforms.px.value=R.getRenderTarget()?R.getRenderTarget().height*cam.projectionMatrix.elements[5]*.5*1.6:800};return P}
// ---------------------------------------------------------------- post-traitement
const VS='varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
export class Moteur{
  constructor(canvas){
    const R=this.R=new T.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',stencil:false});aniso=Math.min(8,R.capabilities.getMaxAnisotropy());
    R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;R.toneMapping=T.NoToneMapping;R.outputColorSpace=T.LinearSRGBColorSpace;R.info.autoReset=false;
    this.cam=new T.PerspectiveCamera(68,1,.06,420);this.quad=new T.Mesh(new T.PlaneGeometry(2,2));this.qs=new T.Scene();this.quad.frustumCulled=false;this.qs.add(this.quad);this.qc=new T.Camera();
    this.fx={paupiere:0,peur:0,noir:1,vignette:0,flou:0,satur:1,rouge:0,expo:1,lumi:1,secousse:0};
    const sm=(fs,u)=>new T.ShaderMaterial({vertexShader:VS,fragmentShader:'varying vec2 u;\n'+fs,uniforms:u,depthTest:false,depthWrite:false});
    this.mBas=sm(`uniform sampler2D t;uniform vec2 p;uniform float s;void main(){vec3 c=texture2D(t,u).rgb*4.;c+=texture2D(t,u+p).rgb+texture2D(t,u-p).rgb+texture2D(t,u+vec2(p.x,-p.y)).rgb+texture2D(t,u+vec2(-p.x,p.y)).rgb;c/=8.;c=min(c,vec3(40.));if(s>0.){float l=max(c.r,max(c.g,c.b));c*=smoothstep(s*.5,s*2.2,l);}gl_FragColor=vec4(c,1.);}`,{t:{value:null},p:{value:new T.Vector2()},s:{value:0}});
    this.mHaut=sm(`uniform sampler2D t,b;uniform vec2 p;void main(){vec3 c=vec3(0.);c+=texture2D(t,u+vec2(-2.,0.)*p).rgb+texture2D(t,u+vec2(2.,0.)*p).rgb+texture2D(t,u+vec2(0.,2.)*p).rgb+texture2D(t,u+vec2(0.,-2.)*p).rgb;c+=2.*(texture2D(t,u+p).rgb+texture2D(t,u-p).rgb+texture2D(t,u+vec2(p.x,-p.y)).rgb+texture2D(t,u+vec2(-p.x,p.y)).rgb);gl_FragColor=vec4(c/12.*.85+texture2D(b,u).rgb,1.);}`,{t:{value:null},b:{value:null},p:{value:new T.Vector2()}});
    this.mAO=sm(`uniform sampler2D z;uniform vec2 p;uniform mat4 ip;uniform float nr,fr,asp;
      float lz(vec2 q){float d=texture2D(z,q).x*2.-1.;return 2.*nr*fr/(fr+nr-d*(fr-nr));}
      vec3 vp(vec2 q){float d=lz(q);vec4 r=ip*vec4(q*2.-1.,1.,1.);return r.xyz/r.w*(d/(-r.z/r.w));}
      void main(){vec3 P=vp(u);float D=-P.z;if(D>38.){gl_FragColor=vec4(1.);return;}vec3 X=vp(u+vec2(p.x,0.))-P,X2=P-vp(u-vec2(p.x,0.)),Y=vp(u+vec2(0.,p.y))-P,Y2=P-vp(u-vec2(0.,p.y));vec3 N=normalize(cross(abs(X.z)<abs(X2.z)?X:X2,abs(Y.z)<abs(Y2.z)?Y:Y2));
       float an=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))))*6.283,o=0.;for(int i=0;i<12;i++){float k=(float(i)+.5)/12.,a=an+float(i)*2.4;vec2 q=u+vec2(cos(a),sin(a)*asp)*sqrt(k)*.55*.5/max(D,.5);vec3 S=vp(q)-P;float l=length(S);o+=max(0.,dot(S/max(l,.001),N)-.12)*smoothstep(.75,.08,l);}
       gl_FragColor=vec4(vec3(clamp(1.-o/12.*2.3,0.,1.)),1.);}`,{z:{value:null},p:{value:new T.Vector2()},ip:{value:new T.Matrix4()},nr:{value:.1},fr:{value:400},asp:{value:1.7}});
    this.mFin=sm(`uniform sampler2D t,b,ao;uniform vec2 res;uniform float T_,pau,peur,noir,vig,flou,sat,rouge,expo,lumi,aoF,bF,pur;
      float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
      float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
      vec3 aces(vec3 v){mat3 a=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777),c=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);v=a*v;v=(v*(v+.0245786)-.000090537)/(v*(.983729*v+.4329510)+.238081);return clamp(c*v,0.,1.);}
      void main(){vec2 q=u,c=q-.5;q+=c*peur*.012*sin(T_*7.3)*dot(c,c)*4.;float ca=.0012+peur*.0055;vec2 e=c*dot(c,c)*ca*4.;vec3 k;
       if(flou>.01){k=vec3(0.);float w=0.;for(int i=0;i<14;i++){float a=float(i)*2.4,r=sqrt(float(i)/14.)*flou*.012;k+=texture2D(t,q+vec2(cos(a),sin(a)*res.x/res.y)*r).rgb;w+=1.;}k/=w;}else k=vec3(texture2D(t,q+e).r,texture2D(t,q).g,texture2D(t,q-e).b);
       if(aoF>0.){float o=0.;vec2 px=2./res;for(int y=0;y<4;y++)for(int x=0;x<4;x++)o+=texture2D(ao,q+(vec2(x,y)-1.5)*px).r;k*=mix(1.,o/16.,aoF);}
       k+=texture2D(b,q).rgb*bF;k*=expo*lumi;k=aces(k*1.55);
       float l=dot(k,vec3(.2126,.7152,.0722));k=mix(vec3(l),k,sat*.92);k=mix(k,k*vec3(.90,1.,1.10)+vec3(.0,.002,.006),(1.-smoothstep(0.,.4,l))*.75*(1.-pur));k=max(k-pur*.0016,0.);k=mix(k,vec3(l*1.1,l*.12,l*.08),rouge);
       k=pow(k,vec3(1./2.2));k*=1.-smoothstep(.30,.98,length(c*vec2(1.05,.98)))*(.62+vig*.7);
       float g=h(gl_FragCoord.xy+fract(T_*7.13)*311.)-.5;k+=g*(.045+peur*.05)*(1.1-l)*mix(1.,smoothstep(.004,.05,l),pur);
       if(pau>.001){float w=.5-.5*pau;float cy=abs(q.y-.5+.03*(1.-pau))+.16*pau*c.x*c.x*4.*(1.-pau*.6);float li=smoothstep(w+.015,w-.07*(1.2-pau),cy);vec3 f=vec3(.020,.004,.004)*(.5+n2(c*vec2(5.,4.)+T_*.35)*1.1+.8*n2(c*22.+T_))*(1.-dot(c,c)*1.6);k=mix(f+g*.02,k,li*(1.-smoothstep(.93,1.,pau)));}
       gl_FragColor=vec4(k*noir,1.);}`,{t:{value:null},b:{value:null},ao:{value:null},res:{value:new T.Vector2()},T_:{value:0},pau:{value:0},peur:{value:0},noir:{value:1},vig:{value:0},flou:{value:0},sat:{value:1},rouge:{value:0},expo:{value:1},lumi:{value:1},aoF:{value:0},bF:{value:.16},pur:{value:0}});
    this.env=this.environnement()}
  environnement(){const s=new T.Scene(),b=(c,x,y,z,sx,sy,sz)=>{const m=new T.Mesh(new T.BoxGeometry(sx,sy,sz),new T.MeshBasicMaterial({color:c,side:T.DoubleSide}));m.position.set(x,y,z);s.add(m)};b(new T.Color(.02,.03,.05),0,0,0,20,12,20);b(new T.Color(.9,1.15,1.6),-6,4.5,-5,3,2.5,.1);b(new T.Color(.5,.35,.2),6,1.5,5,1.2,1.6,.1);b(new T.Color(.12,.16,.24),0,5.8,0,9,.1,9);
    const p=new T.PMREMGenerator(this.R),t=p.fromScene(s,.05).texture;p.dispose();return t}
  taille(w,h){const q=Q.v;let d=Math.min(this.dpr||devicePixelRatio||1,q.px>1?1.5:1)*Math.min(q.px,1);if(!this.dpr){d*=Math.min(1,Math.sqrt({bas:1.3e6,moyen:2.4e6,haut:3.8e6}[Q.niveau]/(w*h*d*d)));d*=this.echelle||1}this.R.setPixelRatio(1);this.R.setSize(Math.round(w*d),Math.round(h*d),false);const W=this.W=Math.round(w*d),H=this.H=Math.round(h*d);this.cam.aspect=w/h;this.cam.updateProjectionMatrix();
    for(const r of [this.rt,...(this.ch||[]),...(this.up||[]),this.ra])r?.dispose();const o={type:T.HalfFloatType,minFilter:T.LinearFilter,magFilter:T.LinearFilter,generateMipmaps:false};
    this.rt=new T.WebGLRenderTarget(W,H,{...o,samples:q.msaa,depthTexture:q.ao?new T.DepthTexture(W,H,T.UnsignedIntType):null});this.ch=[];this.up=[];for(let i=0,a=W>>1,b=H>>1;i<q.bloom+1;i++,a>>=1,b>>=1){this.ch.push(new T.WebGLRenderTarget(Math.max(2,a),Math.max(2,b),{...o,depthBuffer:false}));if(i<q.bloom)this.up.push(new T.WebGLRenderTarget(Math.max(2,a),Math.max(2,b),{...o,depthBuffer:false}))}
    this.ra=q.ao?new T.WebGLRenderTarget(W>>1,H>>1,{depthBuffer:false}):null}
  // affiche une fois tout ce que le lieu contient, même ce qui est encore caché : sans cela, l'image se figerait plusieurs secondes à la première apparition
  chauffe(scene){const R=this.R,V=[],F=[];scene.traverse(o=>{if(!o.visible){V.push(o);o.visible=true}if((o.isMesh||o.isPoints)&&o.frustumCulled)F.push(o)});R.compile(scene,this.cam);R.setRenderTarget(this.rt);R.clear();R.render(scene,this.cam);for(const o of F)o.frustumCulled=false;R.shadowMap.autoUpdate=false;R.render(scene,this.cam);R.shadowMap.autoUpdate=true;for(const o of F)o.frustumCulled=true;for(const o of V)o.visible=false;scene.traverse(l=>{if(l.isLight&&l.castShadow)l.shadow.needsUpdate=true});R.setRenderTarget(null)}
  passe(m,rt){this.quad.material=m;this.R.setRenderTarget(rt);this.R.render(this.qs,this.qc)}
  rendre(scene,t){const R=this.R,f=this.fx;R.info.reset();const F=this.mFin.uniforms;
    if(f.noir>.003){R.setRenderTarget(this.rt);R.clear();R.render(scene,this.cam)}
    const b=this.mBas.uniforms;let src=this.rt;this.ch.forEach((c,i)=>{b.t.value=src.texture;b.p.value.set(1/src.width,1/src.height);b.s.value=i?0:.55;this.passe(this.mBas,c);src=c});
    const h=this.mHaut.uniforms;for(let i=this.up.length-1;i>=0;i--){h.t.value=src.texture;h.b.value=this.ch[i].texture;h.p.value.set(.5/src.width,.5/src.height);this.passe(this.mHaut,this.up[i]);src=this.up[i]}
    if(this.ra){const a=this.mAO.uniforms;a.z.value=this.rt.depthTexture;a.p.value.set(1/this.W,1/this.H);a.ip.value.copy(this.cam.projectionMatrixInverse);a.nr.value=this.cam.near;a.fr.value=this.cam.far;a.asp.value=this.W/this.H;this.passe(this.mAO,this.ra);F.ao.value=this.ra.texture}
    F.aoF.value=this.ra?.85:0;F.t.value=this.rt.texture;F.b.value=src.texture;F.res.value.set(this.W,this.H);F.T_.value=t%97;F.pau.value=f.paupiere;F.peur.value=f.peur;F.noir.value=f.noir;F.vig.value=f.vignette;F.flou.value=f.flou;F.sat.value=f.satur;F.rouge.value=f.rouge;F.expo.value=f.expo;F.lumi.value=f.lumi;F.pur.value=f.pur||0;this.passe(this.mFin,null)}
}
