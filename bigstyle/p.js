const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],rs=n=>'R$ '+n.toLocaleString('pt-BR');
// menu acompanha a rolagem
const nav=$('nav'),ln=$$("nav a[href^=\"#\"]");
const io=new IntersectionObserver(L=>L.forEach(e=>{if(!e.isIntersecting)return;ln.forEach(a=>{const o=a.hash==='#'+e.target.id;a.classList.toggle('on',o);if(o)nav.scrollTo({left:a.offsetLeft-nav.offsetLeft-60,behavior:'smooth'})})}),{rootMargin:'-45% 0px -50% 0px'});$$('main>section').forEach(s=>io.observe(s));
// reels
const tela=$('#tela'),v=tela.querySelector('video');
$$('.reel').forEach(b=>b.onclick=()=>{v.poster=b.dataset.p;v.src=b.dataset.v;tela.showModal();v.play().catch(()=>{})});
$('#fecha').onclick=()=>tela.close();tela.onclick=e=>{if(e.target===tela)tela.close()};tela.onclose=()=>{v.pause();v.removeAttribute('src');v.load()};
// carrosseis
$$('.abas button').forEach(b=>b.onclick=()=>{$$('.abas button').forEach(x=>x.setAttribute('aria-selected',x===b));$$('.trilho').forEach(t=>{t.hidden=t.id!=='c-'+b.dataset.c;t.scrollLeft=0})});
$$('.setas button').forEach(b=>b.onclick=()=>{const t=$('.trilho:not([hidden])');t.scrollBy({left:b.dataset.d*(t.firstElementChild.offsetWidth+14),behavior:'smooth'})});
// pacotes
const PAC={1:['Vitrine',300],2:['Vitrine + Automação',600],3:['Completo',1500],4:['Completo + App da Barbearia',2200]},MAN={0:'Sem plano mensal',100:'Site',150:'App',200:'Site + App'},f=$('#f');let txt='',ant=null;
function calcula(){const p=f.pac.value;if(!p)return;const app=p==='4';$('#man').disabled=false;$('.aj').textContent=app?'O app precisa de manutenção. O primeiro mês no ar é grátis.':'Opcional. Após a entrega, 2 ajustes já estão inclusos no primeiro mês.';
 $$('.ops label').forEach(l=>l.hidden=app?+l.dataset.m<150:+l.dataset.m>100);
 if(ant===null||app!==(ant==='4'))f.man.value=app?'200':'0';ant=p;
 const m=+f.man.value,[n,val]=PAC[p],L=[['Produção',rs(val)],['Entrada',rs(val/2)],['Na entrega do site',rs(val/2)],['Manutenção',m?`${MAN[m]}, ${rs(m)} por mês`:MAN[0]]];if(app)L.push(['Primeiro mês do app','Grátis']);
 $('#r-n').textContent=n;$('#r-l').innerHTML=L.map(([a,b])=>`<div><dt>${a}</dt><dd>${b}</dd></div>`).join('');$('#res').hidden=false;$('#barra').hidden=false;$('#b-n').textContent=n;$('#b-v').textContent=rs(val)+(m?` + ${rs(m)}/mês`:'');
 txt=`Oi, Jhoni! Vi a proposta da Big Style e escolhi:\n\n*Pacote ${p}: ${n}*\n`+L.map(([a,b])=>`${a}: ${b}`).join('\n')+'\n\nQual é o próximo passo?';$('#r-z').href='https://wa.me/?text='+encodeURIComponent(txt)}
f.onchange=calcula;calcula();
$('#r-c').onclick=async()=>{let ok=true;try{await navigator.clipboard.writeText(txt)}catch{const t=document.createElement('textarea');t.value=txt;document.body.append(t);t.select();ok=document.execCommand('copy');t.remove()}$('#r-a').textContent=ok?'Copiado. Agora é só colar na conversa com o Jhoni.':'Não deu para copiar. Use o botão do WhatsApp.'};
new IntersectionObserver(e=>$('#barra').classList.toggle('sai',e[0].isIntersecting)).observe($('#res'));
