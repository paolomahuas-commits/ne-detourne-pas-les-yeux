// Interface : sous-titres, objectif, lettres, menus.
const $=i=>document.getElementById(i);const esc=s=>s.replace(/[&<>]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;'}[c]));
export class UI{
  constructor(G){this.G=G;this.file=[]}
  prog(p,t){$('barre').style.width=(p*100).toFixed(0)+'%';if(t)$('etatc').textContent=t}
  sous(t,cl=''){const e=$('sous');e.className='sous '+cl+(t?' vis':'');if(t)e.textContent=t}
  objectif(t){const e=$('obj');if(!t){e.classList.remove('vis');return}$('objt').textContent=t;$('pobj').textContent=t;e.classList.add('vis');clearTimeout(this.to);this.to=setTimeout(()=>e.classList.remove('vis'),9000)}
  rappel(){const e=$('obj');if(!$('objt').textContent)return;e.classList.add('vis');clearTimeout(this.to);this.to=setTimeout(()=>e.classList.remove('vis'),5000)}
  invite(k,t){const e=$('inv');const c=k?k+'|'+t:'';if(c===this.ci)return;this.ci=c;e.classList.toggle('vis',!!k);if(k){$('invk').textContent=k;$('invt').textContent=t}}
  insiste(){const e=$('inv');e.classList.remove('bat');void e.offsetWidth;e.classList.add('bat')} // dans une cachette, les touches de marche rappellent la touche pour sortir
  aide(k,t,d=7){const e=$('aide');$('aidek').textContent=k;$('aidet').textContent=t[0].toUpperCase()+t.slice(1);e.classList.add('vis');clearTimeout(this.ta);this.ta=setTimeout(()=>e.classList.remove('vis'),d*1000)}
  hud(v){$('hud').style.visibility=v?'':'hidden'}
  finAide(){clearTimeout(this.ta);$('aide').classList.remove('vis')}
  souffle(v,on){const e=$('souf');if(on!==this.so){this.so=on;e.classList.toggle('vis',on)}if(on)$('soufb').style.transform=`scaleX(${v.toFixed(3)})`}
  point(v){if(v!==this.pv){this.pv=v;$('pt').className=v}}
  carte(n,t){const e=$('carte');$('carten').textContent=n;$('cartet').textContent=t;e.classList.add('vis');setTimeout(()=>e.classList.remove('vis'),4600)}
  texte(t,cl=''){const e=$('plein');e.className=(t?'vis ':'')+cl;if(t)e.innerHTML=esc(t).replace(/\n/g,'<br>')}
  lire(d){const e=$('lettre');$('feuille').className='feuille '+(d.style||'')+(d.dessin&&d.style!=='tableau'?' avec':'');$('ltitre').textContent=d.titre||'';{const c=$('ldessin');c.hidden=!d.dessin;if(d.dessin){const[f,w,h]=d.dessin;c.width=w;c.height=h;f(c.getContext('2d'),w,h);c.setAttribute('aria-label',d.legende||'Dessin')}}$('ltexte').innerHTML=esc(d.texte||'').split('\n\n').filter(p=>p).map(p=>'<p>'+p.replace(/\n/g,'<br>')+'</p>').join('');$('lsigne').textContent=d.signe||'';$('feuille').scrollTop=0;e.classList.add('vis');this.lit=true;return new Promise(r=>this.finL=r)}
  ferme(){if(!this.lit)return false;this.lit=false;$('lettre').classList.remove('vis');const f=this.finL;this.finL=null;f?.();return true}
  montre(id,v){$(id).classList.toggle('vis',v)}
}
