// trilha do site: so toca quando a pessoa pede; a emenda e continua
(()=>{const b=document.querySelector('#som');let c,g,on=false,pronto;const DUR=60/90*4*16;
const monta=()=>{c=new(window.AudioContext||window.webkitAudioContext);g=c.createGain();g.gain.value=0;g.connect(c.destination);
 return fetch('v/trilha.mp3').then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(a=>new Promise((s,n)=>c.decodeAudioData(a,s,n))).then(f=>{const s=c.createBufferSource();s.buffer=f;s.loop=true;s.loopStart=.25;s.loopEnd=.25+DUR;s.connect(g);s.start(0,.5)})};
const vai=()=>{b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',on?'Desligar o som':'Ligar o som');if(!g)return;const t=c.currentTime;g.gain.cancelScheduledValues(t);g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(on?.45:0,t+(on?1.2:.35))};
b.onclick=()=>{on=!on;if(!pronto)pronto=monta().catch(()=>{on=false;pronto=0;c.close();c=g=0;vai()});if(on)c.resume();vai();if(pronto)pronto.then(vai)};
document.addEventListener('visibilitychange',()=>{if(!c)return;document.hidden?c.suspend():on&&c.resume()});
window._som=()=>({on,estado:c&&c.state,vol:g&&g.gain.value})})();
