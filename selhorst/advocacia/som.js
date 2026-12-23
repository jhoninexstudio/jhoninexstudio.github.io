/* som da pagina: tudo sintetizado aqui, sem arquivo de audio. Comeca desligado; so toca depois do toque da pessoa, e cada som tem uma causa na tela */
(function(){'use strict';
function motor(c){
 var R=Math.random,sai=c.createDynamicsCompressor(),fx=c.createGain(),mestre=c.createGain(),seco=c.createGain(),eco=c.createGain(),cv=c.createConvolver();
 sai.threshold.value=-10;sai.ratio.value=8;sai.attack.value=.004;sai.release.value=.2;mestre.connect(sai);sai.connect(c.destination);fx.gain.value=4.6;fx.connect(mestre);seco.connect(fx);eco.connect(cv);cv.connect(fx);
 var n=c.sampleRate*2.4|0,ir=c.createBuffer(2,n,c.sampleRate),k,i;for(k=0;k<2;k++){var d=ir.getChannelData(k),b=0;for(i=0;i<n;i++){var x=i/n;b+=((R()*2-1)-b)*(.55-.42*x);d[i]=b*Math.pow(1-x,2.6)*(i<900?i/900:1)}}cv.buffer=ir;
 var ru=c.createBuffer(1,c.sampleRate*2,c.sampleRate),q=ru.getChannelData(0);for(i=0;i<q.length;i++)q[i]=R()*2-1;
 function via(g,pan,mol,bus){var p=c.createStereoPanner?c.createStereoPanner():c.createGain();if(p.pan)p.pan.value=Math.max(-1,Math.min(1,pan||0));g.connect(p);p.connect(bus||seco);if(mol){var m=c.createGain();m.gain.value=mol;p.connect(m);m.connect(eco);if(bus)bus.manda.push(m)}}
 function env(t,a,v,d){var g=c.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+a);g.gain.exponentialRampToValueAtTime(.0001,t+a+d);return g}
 function sino(f,t,v,d,pan,par,mol,bus){par.forEach(function(p){var o=c.createOscillator(),g=env(t,.003,v*p[1],d*p[2]);o.frequency.value=f*p[0]*(1+(R()-.5)*.003);o.connect(g);via(g,pan,mol,bus);o.start(t);o.stop(t+d*p[2]+.05)})}
 function sopro(t,a,d,v,f0,f1,Q,pan,mol,bus){var s=c.createBufferSource(),f=c.createBiquadFilter(),g=env(t,a,v,d);s.buffer=ru;s.loop=true;f.type='bandpass';f.Q.value=Q;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+a+d);s.connect(f);f.connect(g);via(g,pan,mol,bus);s.start(t,R());s.stop(t+a+d+.05)}
 var OURO=[[1,1,1],[2.004,.34,.7],[3.01,.16,.45],[5.43,.06,.22]],BRONZE=[[1,1,1],[1.506,.62,.8],[2.34,.5,.55],[3.17,.3,.4],[4.42,.2,.25],[6.1,.1,.14]];
 var ESC=[293.66,369.99,440,554.37,587.33,739.99,880,1108.73,1174.66,1479.98,1760];
 var S={c:c,mestre:mestre,
 // a trilha de ouro escrevendo a logo: chega voando, corre, faisca e fecha num acorde
 trilha:function(){S.acende(1,5.2);var t=c.currentTime+.02,bus=c.createGain();bus.manda=[];bus.connect(seco);
  sopro(t,.26,.22,.05,700,3800,1.6,-.7,.5,bus);var a=t+.35,k;
  for(k=0;k<40;k++){var u=k/39,q=a+u*3.55+(R()-.5)*.05,no=Math.min(10,Math.max(0,Math.round(2+u*6+Math.sin(u*9)*2.2+(R()-.5)*1.6)));sino(ESC[no]*2,q,.012+.011*u,.34+R()*.3,-.6+u*1.2,OURO,.7,bus)}
  for(k=0;k<3;k++)sopro(a+k*1.15,.35,1.1,.010,4200+k*700,7200,.9,-.5+k*.5,.3,bus);
  [[.0,146.83],[.0,293.66],[1.15,440],[2.5,587.33]].forEach(function(z){var g=env(a+z[0],.5,.018,2.2),o=c.createOscillator();o.type='triangle';o.frequency.value=z[1];o.connect(g);via(g,0,.5,bus);o.start(a+z[0]);o.stop(a+z[0]+2.8)});
  var f=t+4.4;[293.66,440,587.33,739.99,1174.66].forEach(function(h,i){sino(h,f+i*.055,.045-.004*i,2.1,-.4+i*.2,OURO,.9,bus)});sopro(f,.4,.7,.018,3000,8200,1.1,.2,.6,bus);
  return function(){var z=c.currentTime;bus.gain.setTargetAtTime(0,z,.08);bus.manda.forEach(function(m){m.gain.setTargetAtTime(0,z,.08)})}},
 corrente:function(v,pan){var t=c.currentTime+.01,n=4+R()*3|0;for(var i=0;i<n;i++)sino(2300+R()*2600,t+i*.035+R()*.05,.009*v*(1-i/n*.6),.07+R()*.08,(pan||0)+(R()-.5)*.2,BRONZE,.35)},
 // peso de bronze caindo no prato
 peso:function(v,pan){S.acende(.6,.7);var t=c.currentTime+.005,o=c.createOscillator(),g=env(t,.004,.12*v,.20);o.frequency.setValueAtTime(150,t);o.frequency.exponentialRampToValueAtTime(62,t+.16);o.connect(g);via(g,pan,.15);o.start(t);o.stop(t+.3);sopro(t,.002,.035,.12*v,2600,1500,.7,pan,.2);sino(498+R()*34,t,.058*v,1.25,pan,BRONZE,.55);S.corrente(1.1*v,pan)},
 toca:function(pan){sino(740+R()*60,c.currentTime+.005,.018,.6,pan,BRONZE,.5);S.corrente(1.2,pan)},
 carta:function(pan){var t=c.currentTime+.01;sopro(t,.10,.30,.030,420,1500,.8,pan,.35);sino(587.33,t+.12,.012,.5,pan,OURO,.6)},
 abre:function(b){var t=c.currentTime+.005;sopro(t,.003,.05,.035,1700,900,1,0,.25);sino(b?587.33:440,t,.022,.42,-.05,OURO,.45);sino(b?880:293.66,t+.075,.018,.5,.05,OURO,.5)},
 clique:function(){var t=c.currentTime+.004;sopro(t,.002,.03,.03,2100,1400,1.2,0,.15);sino(880,t,.010,.16,0,OURO,.25)},
 liga:function(){var t=c.currentTime+.02;[293.66,440,739.99].forEach(function(f,i){sino(f,t+i*.07,.03,.9,0,OURO,.7)})}};
 // trilha sonora: toca abafada e acende (abre o brilho e sobe) quando o ouro corre na tela
 var mf=c.createBiquadFilter(),mg=c.createGain(),mo=null;mf.type='lowpass';mf.frequency.value=2600;mf.Q.value=.4;mg.gain.value=0;mf.connect(mg);mg.connect(mestre);
 S.musica=function(buf){if(mo)return;mo=c.createBufferSource();mo.buffer=buf;mo.loop=true;mo.loopStart=1;mo.loopEnd=1+55.6521768707;mo.connect(mf);mo.start(c.currentTime+.02,1);mg.gain.setTargetAtTime(.62,c.currentTime,.35)};
 S.acende=function(q,dur){var t=c.currentTime;mf.frequency.cancelScheduledValues(t);mg.gain.cancelScheduledValues(t);mf.frequency.setTargetAtTime(2600+q*9000,t,.35);mg.gain.setTargetAtTime(.62+.22*q,t,.45);mf.frequency.setTargetAtTime(2600,t+dur,1.1);mg.gain.setTargetAtTime(.62,t+dur,1.1)};
 // o bronze subindo na estatua: so soa enquanto a pessoa rola
 var g=c.createGain(),lp=c.createBiquadFilter();g.gain.value=0;lp.type='lowpass';lp.frequency.value=500;lp.connect(g);via(g,0,.5);var viva=0,os=[];
 S.corre=function(p,vel){if(!viva){viva=1;[[73.42,.5],[146.83,.4],[220,.3],[293.66,.16],[440.6,.12]].forEach(function(z){var o=c.createOscillator(),h=c.createGain();o.type='sawtooth';o.frequency.value=z[0]*(1+(R()-.5)*.004);h.gain.value=z[1];o.connect(h);h.connect(lp);o.start();os.push(o)})}
  var t=c.currentTime,v=Math.min(1,vel)*.050;g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(v,t,.10);g.gain.setTargetAtTime(0,t+.14,.28);lp.frequency.setTargetAtTime(320+p*1500,t,.12);if(vel>.05&&t-(S.ua||0)>.12){S.ua=t;S.acende(Math.min(1,.35+vel),.5)}};
 return S}
window.asMotor=motor;
var A=window.AudioContext||window.webkitAudioContext;if(!A)return;
var b=document.createElement('button'),m=null,pediu=false,on=false,para=null;b.type='button';b.className='as-som as-vd';b.setAttribute('aria-pressed','false');b.innerHTML='<i aria-hidden="true"><u></u><u></u><u></u><u></u></i><span>Ativar som</span>';document.body.appendChild(b);
// se o navegador barrar o arquivo, a mesma trilha vem embutida
function reserva(){return new Promise(function(o,e){var s=document.createElement('script');s.src='trilha.js';s.onerror=e;s.onload=function(){var t=atob(window.asMp3),u=new Uint8Array(t.length);for(var i=0;i<t.length;i++)u[i]=t.charCodeAt(i);window.asMp3=null;o(u.buffer)};document.head.appendChild(s)})}
function solta(){if(on&&m&&m.c.state!=='running'){var r=m.c.resume();if(r&&r.then)r.then(estado,function(){})}}
['touchend','pointerup','click','keydown'].forEach(function(n){addEventListener(n,solta,{passive:true,capture:true})});
function estado(){b.setAttribute('aria-pressed',on);b.lastChild.textContent=on?(m.c.state==='running'||!m.c.onstatechange?'Som ligado':'Toque na tela'):'Ativar som'}
// quem chama so chama: desligado nao faz nada
window.asSom=function(q,x,y){if(!on||!m||document.hidden)return;if(q==='trilha'){if(para)para();para=m.trilha();return}if(q==='cala'){if(para)para();para=null;return}if(m[q])m[q](x,y)};
b.addEventListener('click',function(){b.classList.add('as-usado');if(!m){try{m=motor(new A());m.c.onstatechange=function(){estado()}}catch(e){b.remove();return}}on=!on;var c=m.c;if(on){if(c.resume)c.resume();m.mestre.gain.cancelScheduledValues(0);m.mestre.gain.setTargetAtTime(1,c.currentTime,.03);if(!pediu){pediu=true;fetch('trilha.mp3').then(function(r){if(!r.ok)throw 0;return r.arrayBuffer()}).catch(reserva).then(function(a){return new Promise(function(o,e){c.decodeAudioData(a,o,e)})}).then(function(u){m.musica(u);window.asTrilha=1}).catch(function(){pediu=false})}var ev=new Event('as-som');window.asSomPegou=false;dispatchEvent(ev);if(!window.asSomPegou)m.liga()}else{m.mestre.gain.setTargetAtTime(0,c.currentTime,.06);if(para)para();para=null;setTimeout(function(){if(!on&&c.suspend)c.suspend()},400)}estado()});
document.addEventListener('visibilitychange',function(){if(m&&on){if(document.hidden)m.c.suspend();else m.c.resume()}});
document.addEventListener('click',function(e){if(!on||e.target.closest('.as-som'))return;var a=e.target.closest('.as-area-b');if(a){setTimeout(function(){asSom('abre',a.getAttribute('aria-expanded')==='true')},0);return}if(e.target.closest('summary')){asSom('abre',!e.target.closest('details').open);return}if(e.target.closest('a,button,label'))asSom('clique')});
addEventListener('scroll',function(){b.classList.toggle('as-min',scrollY>90)},{passive:true});
})();
