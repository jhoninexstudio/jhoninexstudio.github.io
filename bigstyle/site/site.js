{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],R=n=>n.toLocaleString('pt-BR',{style:'currency',currency:'BRL'});
const lim=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),calmo=matchMedia('(prefers-reduced-motion:reduce)').matches;
const esc=t=>String(t).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt()+';');
// --- produtos (textos dos rotulos; preco null = a confirmar)
const BASE=[
['ouro','Pomada Modeladora','Fixação forte, efeito seco e natural. 80 g',54.9,'Pomada',1],
['cobre','Pomada Modeladora Brilho','Gel âmbar, fixação forte, efeito molhado. 80 g',54.9,'Pomada',1],
['po','Pomada em Pó','Efeito seco, volume e definição. 10 g',null,'Pomada'],
['shampoo','Shampoo 2 em 1','Cabelo e barba, com tea tree e vitamina E. 240 ml',59.9,'Barba e cabelo'],
['oleo','Óleo para Barba','Hidrata, controla e dá brilho natural. 30 ml',64.9,'Barba e cabelo'],
['balm','Balm & Leave-in','Menos frizz, maciez e alinhamento. 100 g',69.9,'Barba e cabelo'],
['kit','Kit completo','Pomada, shampoo, óleo, balm e shaving juntos.',249.9,'Barba e cabelo',1,['ouro','shampoo','oleo','balm','shaving']],
['shaving','Shaving em Gel','Facilita o deslize da lâmina. 500 g',null,'Barbearia'],
['refil','Shaving Gel Refil','Pra quem usa todo dia. 1 kg',null,'Barbearia'],
['blend','Big Blend','Creme com biotina, pantenol e cafeína. 60 g',null,'Barba e cabelo'],
['oleoa','Óleo Premium','Brilho e maciez aos fios. 30 ml',null,'Barba e cabelo'],
['balma','Balm Leave-in','Hidratação e controle, uso diário. 120 g',null,'Barba e cabelo'],
['tatoo','Tatoo','Secagem rápida, sem oleosidade na pele. 80 g',null,'Barbearia']
].map(([id,n,t,p,c,g,fs])=>({id,n,t,p,c,g,fs,q:12,v:true}));
const CH='bigstyle-previa-1',ler=()=>{try{return JSON.parse(localStorage.getItem(CH))||{}}catch{return{}}};
let S=Object.assign({prod:{},sac:{},aviso:'Envio para todo o Brasil'},ler());
const salva=()=>{try{localStorage.setItem(CH,JSON.stringify(S))}catch{}};
const P=()=>BASE.map(b=>({...b,...S.prod[b.id]})),um=id=>P().find(p=>p.id===id);
const foto=p=>`c/${p.fs?p.fs[0]:p.id}.webp`;
let filtro='Tudo';
function loja(){
 $('#aviso').textContent=S.aviso;
 $('#filtros').innerHTML=['Tudo','Pomada','Barba e cabelo','Barbearia'].map(f=>`<button type="button" aria-pressed="${f===filtro}" data-f="${f}">${f}</button>`).join('');
 $('#grade').innerHTML=P().filter(p=>p.v&&(filtro==='Tudo'||p.c===filtro)).map(p=>`<article class="p ${p.g?'g':''} ${p.fs?'kit':''}" data-ver="${p.id}"><button class="mais" type="button" data-abre="${p.id}" aria-label="${p.fs?'Montar o kit':'Conhecer '+esc(p.n)}"></button><div class="f">${(p.fs||[p.id]).map(f=>`<img src="c/${f}.webp" alt="${p.fs?'':esc(p.n)}">`).join('')}</div><h3>${esc(p.n)}</h3><p>${esc(p.t)}</p><div class="pe"><b>${p.p==null?'Consultar':R(p.p)}</b>${p.q<1?'<button disabled type="button">Esgotado</button>':`<button type="button" data-add="${p.id}">Pôr na sacola</button>`}</div></article>`).join('');
 $$('[data-preco]').forEach(e=>{const p=um(e.dataset.preco);e.textContent=p.p==null?'':R(p.p)});
 sacola();mostraKit();vidro();
}
function sacola(){
 const l=Object.entries(S.sac).filter(([,q])=>q>0).map(([id,q])=>[um(id),q]).filter(x=>x[0]);
 $('#conta').textContent=l.reduce((s,[,q])=>s+q,0);
 $('#itens').innerHTML=l.length?l.map(([p,q])=>`<div class="it"><img src="${foto(p)}" alt=""><div><b>${esc(p.n)}</b><br>${p.p==null?'Preço a consultar':R(p.p*q)}</div><div class="q"><button type="button" data-q="${p.id}" data-d="-1" aria-label="Tirar um">−</button>${q}<button type="button" data-q="${p.id}" data-d="1" aria-label="Pôr mais um">+</button></div></div>`).join(''):'<p>A sacola está vazia. Comece pela pomada.</p>';
 $('#itens').insertAdjacentHTML('beforeend',l.length&&S.ded?`<p id="ded-s">Cartão${S.ded.para?' pra '+esc(S.ded.para):''}: “${esc(S.ded.msg||'sem mensagem')}”${S.ded.de?' · '+esc(S.ded.de):''} <button type="button" id="ded-x" class="linha">Tirar cartão</button></p>`:'');
 $('#total').textContent=R(l.reduce((s,[p,q])=>s+(p.p||0)*q,0))+(l.some(([p])=>p.p==null)?' + a consultar':'');
 $('#fecho').hidden=!l.length;$('#ok').textContent='';
}
function painel(){
 $('#p-aviso').value=S.aviso;
 $('#p-lista').innerHTML=P().map(p=>`<div class="lp"><img src="${foto(p)}" alt=""><b class="n">${esc(p.n)}</b><label class="pr">Preço (R$)<input id="pp-${p.id}" data-p="${p.id}" inputmode="decimal" value="${p.p==null?'':p.p.toFixed(2).replace('.',',')}" placeholder="consultar"></label><label>Estoque<input id="pq-${p.id}" data-e="${p.id}" type="number" min="0" value="${p.q}"></label><label class="vis">Na loja<input id="pv-${p.id}" type="checkbox" data-v="${p.id}" ${p.v?'checked':''}></label></div>`).join('');
}
const muda=(id,o)=>{S.prod[id]={...S.prod[id],...o};salva();loja()};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b){const a=e.target.closest('.p[data-ver]');if(a)abrePag(a.dataset.ver);return}const d=b.dataset;
 if(d.abre)abrePag(d.abre);
 else if('ir' in d)vaiCena(+d.ir);
 else if(d.add){const p=um(d.add);if(p.q<=(S.sac[p.id]||0)){$('#sacola').showModal();$('#ok').textContent='Não há mais unidades deste produto.';return}S.sac[d.add]=(S.sac[d.add]||0)+1;salva();sacola();$('#sacola').showModal()}
 else if(d.q){const n=(S.sac[d.q]||0)+ +d.d;S.sac[d.q]=lim(n,0,um(d.q).q);salva();sacola()}
 else if(d.f){filtro=d.f;loja()}
 else if(b.id==='ded-x'){delete S.ded;salva();sacola()}
 else if('fecha' in d)b.closest('dialog').close();
 else if(d.pag)$('#ok').textContent=`Demonstração: aqui abre o pagamento por ${d.pag}. O dinheiro cai direto na conta da Big Style.`;
 else if(d.ev)evolui(d.ev);
});
$$('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d)d.close()}));
$('#abre-sacola').onclick=()=>$('#sacola').showModal();
$('#abre-painel').onclick=()=>{painel();$('#painel').showModal()};
$('#p-zera').onclick=()=>{S.prod={};S.aviso='Envio para todo o Brasil';salva();painel();loja()};
$('#painel').addEventListener('input',e=>{const t=e.target,d=t.dataset;
 if(t.id==='p-aviso'){S.aviso=t.value;salva();loja()}
 else if(d.p){const s=t.value.replace(/\.(?=\d{3})/g,'').replace(',','.').trim(),n=parseFloat(s);muda(d.p,{p:s===''||!(n>=0)?null:n})}
 else if(d.e)muda(d.e,{q:Math.max(0,parseInt(t.value)||0)});
 else if(d.v)muda(d.v,{v:t.checked})});
// --- evolucao
const EV={ouro:'Pomada',cobre:'Pomada brilho',po:'Em pó',balm:'Balm',blend:'Big Blend'};
function evolui(k){$('#evs').innerHTML=Object.entries(EV).map(([i,n])=>`<button type="button" data-ev="${i}" aria-pressed="${i===k}">${n}</button>`).join('');
 for(const i of[0,1]){$('#ev'+i).src=`img/e-${k}-${i}.webp`;$('#ev'+i).alt=`${EV[k]}, embalagem de ${i?2026:k==='po'?2021:2020}`}$('.velho b').textContent=k==='po'?'2021':'2020'}
$('#corte').addEventListener('input',e=>$('#duelo').style.setProperty('--x',e.target.value+'%'));
// --- pedido da barbearia
$('#r-itens').innerHTML=['Pomadas','Shampoo','Óleo e balm','Shaving e refil','Linha completa'].map((n,i)=>`<label><input type="checkbox" value="${n}" id="ri${i}"><span>${n}</span></label>`).join('');
$('#pedido').addEventListener('submit',e=>{e.preventDefault();const n=$('#r-nome').value.trim(),c=$('#r-cidade').value.trim(),it=$$('#r-itens :checked').map(x=>x.value);
 const f=!n?['Escreva o nome da barbearia.','#r-nome']:!c?['Escreva a cidade.','#r-cidade']:!it.length?['Escolha pelo menos um item da linha.','#ri0']:0;
 $('#r-erro').textContent=f?f[0]:'';$('#r-saida').hidden=!!f;if(f){$(f[1]).focus();return}
 $('#r-msg').textContent=`Olá, Big Style! Sou da barbearia ${n}, de ${c}.\nTemos ${$('[name=cad]:checked').value}.\nQuero na bancada: ${it.join(', ')}.\nPode me passar preço e pedido mínimo?`});
$('#r-copia').onclick=async e=>{try{await navigator.clipboard.writeText($('#r-msg').textContent);e.target.textContent='Copiado'}catch{e.target.textContent='Selecione o texto e copie'}setTimeout(()=>e.target.textContent='Copiar mensagem',1800)};
// --- a lata: quadros do 3D andam com a rolagem; no fim, o dedo do visitante passa a pomada
const N=97,TOPO=68,cv=$('#lata'),cx=cv.getContext('2d'),Q=[];let prontos=0,atual=0,alvo=0,desenhado=-1,arr=0,preso=false;
const passo=2; // 49 quadros: leve no celular e liso na rolagem
const carrega=i=>new Promise(r=>{const m=new Image;m.onload=()=>{Q[i]=m;r()};m.onerror=r;m.src=`f/${String(i).padStart(3,'0')}.webp`}).then(()=>{prontos++;$('#carga').style.width=100*prontos/(Math.ceil(N/passo))+'%';if(prontos>=Math.ceil(N/passo))$('#carga').style.opacity=0;desenhado=-1});
(async()=>{await carrega(0);const f=[];for(const s of[16,8,4,2,1]){if(s<passo)break;for(let i=0;i<N;i+=s)if(!f.includes(i)&&i)f.push(i)}
 const vai=async()=>{while(f.length)await carrega(f.shift())};for(let k=0;k<6;k++)vai()})();
const perto=i=>{for(let d=0;d<N;d++){if(Q[i-d])return i-d;if(Q[i+d])return i+d}return -1};
function quadro(p){return p<.13?p/.13*8:p<.62?8+(p-.13)/.49*(TOPO-8):p<.8?TOPO:TOPO+(p-.8)/.17*(N-1-TOPO)}
const bs=$$('#abre .b'),hf=$('.retrato img'),mu=$$('#barba :is(img,video)'),ge=$$('#gesto figure');
function rola(){const h=innerHeight,s=$('#abre').getBoundingClientRect(),p=lim(-s.top/(s.height-h));
 alvo=lim(quadro(p),0,N-1);if(p<.62)arr=0;
 bs.forEach(b=>{const on=p>=+b.dataset.a&&p<=+b.dataset.z;b.classList.toggle('on',on);b.inert=!on});
 const mostra=p>.67&&p<.985&&arr<.05&&alvo<N-20;$('#dedo').style.opacity=mostra?1:0;
 const es=$('#efeitos'),er=es.getBoundingClientRect();if(er.top<h&&er.bottom>0){const k=suave(lim((-er.top/(er.height-h)-.18)/.6));es.style.setProperty('--k',k.toFixed(4));es.classList.toggle('mol',k>.5);const mv=es.querySelector('video');if(!calmo){if(mv.preload!=='auto')mv.preload='auto';if(k>.8&&!mv.dataset.on){mv.dataset.on=1;mv.play().catch(()=>{})}else if(k<.05&&mv.dataset.on){delete mv.dataset.on;mv.pause();mv.currentTime=0}}}
 const gs=$('#gesto').getBoundingClientRect(),gp=lim(-gs.top/(gs.height-h))*ge.length;
 const U=ge.length-1;ge.forEach((f,i)=>{const o=i?lim((gp-i+.12)/.24):1,sai=i<U?1-lim((gp-i-1+.12)/.24):1,v=o*sai>.01;f.style.opacity=i?o:1;f.style.visibility=v||(i<U&&gp<i+1.2&&gp>i-.2)?'visible':'hidden';f.lastElementChild.style.opacity=lim((gp-i+(i?-.02:1))/.12)*lim(i<U?(i+.95-gp)/.1:1);f.inert=gp<i-.1||(i<U&&gp>i+1);if(!calmo)f.firstElementChild.style.transform=`scale(${1.02+lim(gp-i+.2,0,1.3)*.16})`});
 if(calmo)return;
 for(const m of[hf,...mu]){const r=m.parentElement.getBoundingClientRect();m.style.transform=`translateY(${-lim((h-r.top)/(h+r.height))*(m===hf?9:15)}%)`}}
function anima(t){const fim=Math.max(alvo,arr?TOPO+arr*(N-1-TOPO):0);atual+=(fim-atual)*(calmo?1:.16);if(Math.abs(fim-atual)<.05)atual=fim;
 const i=perto(Math.round(atual));if(i!==desenhado&&i>=0){cx.drawImage(Q[i],0,0,760,760);desenhado=i}
 const d=$('#dedo');if(d.style.opacity==='1'){const k=calmo?0:(t%2200)/2200,r=cv.getBoundingClientRect(),pr=d.parentElement.getBoundingClientRect();d.style.left=r.left-pr.left+r.width*(.2+.42*k)+'px';d.style.top=r.top-pr.top+r.height*(.62-.24*Math.sin(k*1.5))+'px'}
 requestAnimationFrame(anima)}
cv.addEventListener('pointerdown',e=>{if(alvo>=TOPO-1){preso=true;cv.setPointerCapture(e.pointerId)}});
cv.addEventListener('pointermove',e=>{if(!preso)return;const r=cv.getBoundingClientRect(),x=lim(((e.clientX-r.left)/r.width-.16)/.52);arr=Math.max(arr,x,.001);rola()});
for(const n of['pointerup','pointercancel'])cv.addEventListener(n,()=>preso=false);
$('#denovo').onclick=()=>{arr=0;const s=$('#abre'),y=s.offsetTop+(s.offsetHeight-innerHeight)*.72;scrollTo({top:y,behavior:'instant'});atual=TOPO;desenhado=-1;let k=0;const t=setInterval(()=>{k+=.03;arr=Math.min(1,k);rola();if(k>=1)clearInterval(t)},30)};
addEventListener('scroll',rola,{passive:true});addEventListener('resize',rola);
if(!calmo){const olho=new IntersectionObserver(l=>l.forEach(x=>x.isIntersecting?x.target.play().catch(()=>{}):x.target.pause()),{rootMargin:'200px'});$$('video').forEach(v=>olho.observe(v))}

// --- vitrine: um produto por vez cresce no centro
// tamanho relativo de cada produto
const RODA=[['ouro',.62],['refil',1.12],['shampoo',1.2],['po',.62],['oleo',.86],['tatoo',1.02],['blend',1],['cobre',.62],['shaving',1.2],['balm',.98],['oleoa',.86],['balma',1.16]];
const VOLTA=2*Math.PI,vt=$('#vitrine'),mundo=$('#mundo'),ini=$('#roda');
const novaImg=(s,c)=>{const m=new Image;m.src=`c/${s}.webp`;m.alt='';m.className=c;m.draggable=false;mundo.append(m);return m};
const pecas=RODA.map(([id,al],i)=>({id,al,a:i/12*VOLTA,e:novaImg(id,'pc')}));
// [imagem, x, y, profundidade, tamanho, giro]; so o que esta no rotulo, mais a textura do produto
const suave=t=>t*t*(3-2*t),mist=(a,b,t)=>a+(b-a)*t;
const luzes=(raiz,x)=>raiz.querySelectorAll('.tx.d').forEach(e=>{const v=lim(x).toFixed(2);if(e.dataset.v!==v){e.dataset.v=v;e.style.opacity=v}});
const PLANTA=new Set(['folha','leque','cha','alecrim','hortela','aloe']),raio=(an,hw,hh,f)=>{const a=an/57.3,s=Math.sin(a),c=Math.cos(a),t=Math.min(hw/Math.max(.001,Math.abs(s)),hh/Math.max(.001,Math.abs(c)))+f;return[s*t,-c*t]};
const FILA=['ouro','shampoo','oleo','balm','po','blend','shaving','cobre','oleoa','balma','tatoo','refil'].map(id=>pecas.find(p=>p.id===id)),NF=FILA.length;
const nb=c=>{const m=new Image;m.src='c/base.webp';m.alt='';m.className='bs';m.draggable=false;mundo.append(m);return m},plat=nb(),bases=FILA.map(nb),elos=[0,1,2,3,4,5].map(()=>novaImg('i-gota','in'));
let vp=0,visto=-1,eloDe='',ponx=0,pony=0;
if(matchMedia('(hover:hover)').matches&&!calmo)for(const x of[vt,$('#atos')])x.addEventListener('pointermove',e=>{ponx=e.clientX/innerWidth-.5;pony=e.clientY/innerHeight-.5});
const irPasso=i=>{const h=vt.clientHeight;scrollTo({top:ini.offsetTop+(ini.offsetHeight-h)*lim(i/NF),behavior:calmo?'auto':'smooth'})};
$('#rd-ver').onclick=()=>{const p=FILA[visto];if(p)abrePag(p.id,p.e.getBoundingClientRect())};
{let a=null;vt.addEventListener('pointerdown',e=>a=e.target.closest('button,a')?null:[e.clientX,e.clientY]);vt.addEventListener('pointerup',e=>{if(!a)return;const dx=e.clientX-a[0],dy=e.clientY-a[1];a=null;if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.4)irPasso(lim(Math.round(vp)-Math.sign(dx),0,NF));else if(Math.hypot(dx,dy)<8&&FILA[visto]){const q=e.clientX/innerWidth,m=vt.clientWidth<861?.5:.68;q<m-.24?irPasso(Math.max(0,visto-1)):q>m+.24?irPasso(visto+1):$('#rd-ver').click()}})}
// a rolagem anda produto a produto e respira em cada um; o do centro cresce, os elementos dele abrem atras
function filma(t){
 const r=ini.getBoundingClientRect(),h=vt.clientHeight,w=vt.clientWidth;if(r.bottom<0||r.top>h)return;
 const q=lim(-r.top/(r.height-h))*NF,k0=Math.round(q),d0=q-k0,alvo=k0+Math.sign(d0)*.5*Math.pow(Math.abs(2*d0),1.75);vp+=(alvo-vp)*(calmo?1:.13);if(Math.abs(alvo-vp)<.0005)vp=alvo;
 const cel=w<861,m=calmo?0:1,s=t/1000,cx=cel?w/2:w*.68,chao=cel?h*.585:h*.80,A=cel?h*.43:h*.60,LG=cel?w*.80:w*.36,passo=cel?w*.60:w*.27,fim=suave(lim(vp-(NF-1))),n=Math.min(NF-1,Math.round(vp));
 luzes(vt,.5+.5*Math.sin(vp*1.7+s*.12*m));
 // camera na frente e um pouco acima da roda: k = tamanho pela distancia (1 na frente, .44 la atras)
 const RR=cel?Math.min(w*1.12,h*.60):Math.min(w*.46,h*.80),CY=RR*.5,PASSO=VOLTA/NF,vq=Math.min(vp,NF-1);
 if(!plat.dataset.ok){plat.dataset.ok=1;plat.src='c/plataforma.webp';plat.className='pl'}plat.style.opacity=(1-fim*.0).toFixed(2);plat.style.transform=`translate3d(${cx.toFixed(1)}px,${(chao-RR*.35).toFixed(1)}px,0) translateX(-50%) scale(${(1.9*RR/950).toFixed(4)})`;
 const onde=o=>{const a=o*PASSO,k=1.6/(2.6-Math.cos(a));return[cx+Math.sin(a)*RR*k,chao-CY*(1-k),k,Math.sin(a)]};
 FILA.forEach((p,i)=>{let o=((i-vq)%NF+NF*1.5)%NF-NF/2;const a=Math.abs(o);p.v=1;
  const[X,Y,kk,sn]=onde(o),g=suave(lim(1-a)),lar=p.e.naturalWidth/p.e.naturalHeight||.4,H0=Math.min(A*Math.min(1,.62+p.al*.33),LG/lar),e=kk*mist(.66,1,g),b=bases[i],lado=cel?1:lim((X-w*.36)/(w*.07));
  const bw=(lar>1?H0*lar*1.16:Math.max(H0*lar*1.75,A*.42))/.80*e,bo2=((1-fim)*lado);b.style.opacity=bo2.toFixed(2);if(bo2>.02){const z=Math.round(kk*200);if(b.dataset.z!=z){b.dataset.z=z;b.style.zIndex=z}const f=lim(.26+.80*Math.pow((kk-.44)/.56,1.5)).toFixed(1);if(b.dataset.f!==f){b.dataset.f=f;b.style.filter=f>=1?'none':`brightness(${f})`}b.style.transform=`translate3d(${X.toFixed(1)}px,${Y.toFixed(1)}px,0) translate(-50%,-50%) scale(${(bw/450).toFixed(4)})`}
  // no fim todos se juntam: altos atras, latas na frente
  let x=X,y=Y,H=H0*e,ry=-sn*36*(1-fim)+(g>.9?Math.sin(s*.7)*4*m:0);if(fim){const bx=p.al<=.7,G=FILA.filter(z=>(z.al<=.7)===bx),k=G.indexOf(p),c=(G.length-1)/2,R=cel?w*.86:w*.48,at=suave(lim(fim*1.5-Math.abs(k-c)*.08));x=mist(X,cx+(k-c)*R/(bx?3.1:G.length),at);y=mist(Y,chao+(bx?h*.055:0),at);H=mist(H,Math.min((bx?(p.id==='po'?.17:.105)*(cel?.86:1.35):p.al*.245*(cel?1:1.32))*h,bx?1e4:R/G.length*1.32/lar),at)}
  const op=fim?mist(lado,1,fim):lado,lz=mist(lim(.24+.80*Math.pow((kk-.44)/.56,1.5)),1,fim).toFixed(1);p.e.style.opacity=op.toFixed(2);const zi=Math.round(mist(kk*200+1,p.al<=.7?330:310,fim));if(p.zi!==zi){p.zi=zi;p.e.style.zIndex=zi}if(p.f!==lz){p.f=lz;p.e.style.filter=lz>=1?'none':`brightness(${lz})`}
  p.e.style.transform=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) translate(-50%,-100%) perspective(1400px) rotateY(${ry.toFixed(1)}deg) scale(${(H/600).toFixed(4)})`});
 // elementos do produto da vez
 const at=FILA[n],o=Math.abs(Math.min(vp,NF-1)-n),ab=lim((.46-o)/.20)*(1-lim(fim*2.5)),fx=FICHA[at.id];if(eloDe!==at.id&&ab<.05||!eloDe){eloDe=at.id;const u=[...new Set(fx.c.map(c=>c[0]))].sort((a,b)=>PLANTA.has(b)-PLANTA.has(a));elos.forEach((e,i)=>{e.n=u[(i>>1)%u.length];e.src=`c/i-${e.n}.webp`});$('#luz').style.setProperty('--lz',fx.luz)}
 const lar=at.e.naturalWidth/at.e.naturalHeight||.4,HC=Math.min(A*Math.min(1,.62+at.al*.33),LG/lar),bo=eloDe===at.id?1-Math.pow(1-ab,2.2):0;
 elos.forEach((e,i)=>{if(bo<.02){e.style.opacity=0;return}const[Xn,Yn,kn]=onde(n-vq),en=kn*mist(.66,1,suave(lim(1-o))),l=i%2?1:-1,f=i>>1,deita=lar>1,al=en*(cel?Math.min(w*.34,h*.17):h*.25)*[1,.92,.8][f]*mist(.3,1,bo),an=(deita?[20,50,80]:[24,68,138])[f],[ex,ey]=raio(an,HC*en*lar*(deita?.46:.42),HC*en*.46,al*(deita?.10:PLANTA.has(e.n)?.30:.22));
  e.style.opacity=lim(bo*3);e.style.zIndex=Math.round(kn*200)-f;e.style.transform=`translate3d(${(Xn+l*ex*bo).toFixed(1)}px,${(Yn-HC*en*.5+ey*bo+Math.sin(s*1.1+f*1.6)*2.5*m).toFixed(1)}px,0) translate(-50%,-50%) rotate(${(l*(PLANTA.has(e.n)?an*.9:6)*bo+Math.sin(s*.8+f)*2*l*m).toFixed(1)}deg) scale(${l*al/300/Math.max(1,Math.sqrt(e.naturalWidth/e.naturalHeight||1))},${al/300/Math.max(1,Math.sqrt(e.naturalWidth/e.naturalHeight||1))})`});
 const lu=$('#luz');lu.style.opacity=(.25+.6*ab).toFixed(2);lu.style.transform=`translate3d(${cx}px,${(chao-A*.5).toFixed(0)}px,0) translate(-50%,-50%) scale(${(A*2.1/900*mist(.7,1,ab)).toFixed(3)})`;
 $('#passo b').style.transform=`scaleX(${(vp/NF).toFixed(3)})`;
 const j=fim>.35?NF:n,mostra=j===NF||o<.30;if(j!==visto&&mostra){visto=j;if(j<NF){const p=um(FILA[j].id);$('#rd h2').textContent=p.n;$('#rd p').innerHTML=`${esc(p.t)} <b>${p.p==null?'Preço a consultar':R(p.p)}</b>`;$('#rd-add').dataset.add=p.id;$('#rd-add').disabled=p.q<1}}
 for(const[e,v]of[[$('#rd'),j<NF&&mostra],[$('#rf'),j===NF]])if(e.classList.contains('on')!==v){e.classList.toggle('on',v);e.inert=!v}
}
// --- tres banners: o produto vem do fundo e os elementos dele estouram por tras
// [imagem, angulo a partir do topo, raio, profundidade, tamanho, giro, ordem]. Cada linha vira um par espelhado (angulo 0 = so um, no centro)
const PAR=(hw,hh,L)=>L.flatMap(([n,an,fo,z,tm,gi,at])=>(an?[-1,1]:[1]).map(l=>{const k=1-z*.34,[x,y]=raio(an,hw,hh,fo);return[n,l*x*k,-y*k,z,tm*k,l*gi,at*.075,l]}));
const ATOS=[
 {id:'ouro',al:1.10,e:PAR(.80,.52,[['leque',0,.26,-.9,1.35,0,0],['leque',38,.20,-.8,1.30,36,1],['leque',68,.12,-.7,1.15,66,2],['favo',88,.13,-.4,.78,6,3],['cera',122,.10,-.2,.46,8,4]])},
 {id:'oleo',al:2.05,e:PAR(.36,1.0,[['folha',0,.12,-.9,1.0,0,0],['folha',19,.20,-.85,1.15,24,1],['folha',38,.34,-.75,1.15,50,2],['argan',84,.26,-.4,.72,-8,3],['gotas',146,.22,-.2,.62,0,4]])},
 {id:'shampoo',al:2.10,e:PAR(.36,1.02,[['cha',0,.10,-.9,1.2,0,0],['cha',18,.18,-.85,1.35,20,1],['cha',38,.36,-.75,1.35,48,2],['capsula',88,.24,-.4,.56,-6,3],['espuma',150,.20,-.2,.62,0,4]])}];
const ar=$('#ar'),atS=$('#inicio'),atP=$('#atos'),ceus=$$('.ceu'),atL=$$('#atos .c'),nova2=(s,c)=>{const m=new Image;m.src=`c/${s}.webp`;m.alt='';m.className=c;m.draggable=false;ar.append(m);return m};
ATOS.forEach(a=>{a.s=nova2('s-'+a.id,'pd');a.p=nova2(a.id,'pd');a.g=a.e.map(v=>({v,e:nova2('i-'+v[0],'ig')}))});
let at0=0,atV=-1;const mola=x=>x<=0?0:x>=1?1:1-Math.pow(1-x,4);
// cada parte da rolagem escolhe um produto; a troca e uma jogada no tempo (sempre opaca): o leque fecha, o produto sai voando, o outro entra e abre o leque
let av=0,aDe=0,aPa=0,aT=0,aSw=0;const vem=x=>{x=lim(x);const c=1.4;return 1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2)},io=x=>{x=lim(x);return x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2};
function atos(t){
 const r=atS.getBoundingClientRect(),h=atP.clientHeight,w=atP.clientWidth;if(r.bottom<0||r.top>h)return;at0=at0||t;
 const q0=lim(-r.top/(r.height-h))*3,n0=Math.min(2,Math.floor(q0));
 if(n0!==aPa){aDe=av;aPa=n0;aT=t}
 const dur=1500*Math.max(.6,Math.min(1.5,Math.abs(aPa-aDe)));av=calmo?aPa:mist(aDe,aPa,lim((t-aT)/dur));if(aT&&t-aT>=dur)av=aPa;
 aSw+=((Math.min(2.999,q0)-n0-.5)-aSw)*.08;
 const cel=w<861,U=cel?Math.min(w*.44,h*.235):Math.min(h*.365,w*.215),cx=cel?w/2:w*.70,cy=cel?64+(h*.60-64)/2:h*.52,m=calmo?0:1,s=t/1000,F=.34,i0=Math.min(1,Math.floor(av)),f=av-i0;
 ATOS.forEach((a,i)=>{const vivo=i===i0?f<1:i===i0+1&&f>0,sai=i===i0,L=w*(cel?.5:.36)+U*1.3;
  const ceu=ceus[i];if(!vivo){ceu.style.visibility='hidden';if(a.v!==0){a.v=0;a.p.style.opacity=a.s.style.opacity=0;a.g.forEach(g=>g.e.style.opacity=0)}return}a.v=1;ceu.style.visibility='visible';ceu.style.opacity=1;luzes(ceu,.5+.5*Math.sin((q0-i)*3.4+s*.16*m-1.2));
  ceu.style.clipPath=sai||f===1?'none':`circle(${(io((f-.12)/.48)*Math.hypot(w,h)).toFixed(0)}px at ${mist(w*1.05,cx,io((f-.12)/.48)).toFixed(0)}px ${cy.toFixed(0)}px)`;
  // j = lado (-1 saiu pela esquerda, +1 vem da direita); ab = leque aberto
  let j=0,intro=1;if(sai){const e=lim((f-.12)/.34);j=-e*e*(1+.6*e)/1.6}else j=1-vem((f-.26)/.40);if(!i&&!f&&!calmo)intro=lim((t-at0)/2100);
  const ei=1-Math.pow(1-intro,4),aj=Math.abs(j),fi=aSw*.22*m+Math.sin(s*.45)*.035*m+ponx*.3,cf=Math.cos(fi),sf=Math.sin(fi),zoom=1+(aSw+.5)*.09*m,perto=1+(cel?.34:.26)*m*(1-suave(lim(sai?1:(f-.68)/.30))+(!i&&!f?1-suave(lim((intro-.40)/.45)):0)*(sai?1:0));
  const H=a.al*U*zoom*perto*(1+aj*.38)*mist(.35,1,ei),X=cx+j*L*1.15,Y=cy+aj*aj*U*.34+Math.sin(s*1.05+i)*U*.018*m-pony*U*.06,rot=j*26,vira=mist(-70,0,ei)-j*48-fi*26;
  a.p.style.opacity=1;a.p.style.zIndex=100;
  a.p.style.transform=`translate3d(${X.toFixed(1)}px,${Y.toFixed(1)}px,0) translate(-50%,-50%) perspective(1400px) rotateY(${vira.toFixed(1)}deg) rotate(${rot.toFixed(1)}deg) scale(${(H/600).toFixed(4)})`;
  a.s.style.opacity=(.6*lim(1-aj*3)*ei).toFixed(2);a.s.style.zIndex=99;a.s.style.transform=`translate3d(${(X+U*.03).toFixed(1)}px,${(Y+U*.07).toFixed(1)}px,0) translate(-50%,-50%) rotate(${rot.toFixed(1)}deg) scale(${(H*1.03/600*1.1667).toFixed(4)})`;
  const lev=1+Math.sin(s*.8+i)*.012*m,gir=aSw*8*m+Math.sin(s*.4)*1.2*m,cg=Math.cos(gir/57.3),sg=Math.sin(gir/57.3);
  for(const g of a.g){const[n,g0,g1,gz,tm,gi,at,la]=g.v,gx=(g0*cg+g1*sg)*lev,gy=(g1*cg-g0*sg)*lev;
   const b=sai&&f?1-suave(lim((f-(.30-at)*.12)/.15)):!sai?vem((f-.68-at*.35)/.24):mola((intro-.42-at*.7)/.36),E=g.e;
   if(b<=.02){E.style.opacity=0;continue}
   const x0=gx*b,z0=(-.6+(gz+.6)*b),x=x0*cf+z0*sf,zz=z0*cf-x0*sf*.55,sc=1/(1-zz*F),tam=mist(.12,tm,b)*U*sc*.96/300;
   E.style.opacity=1;E.style.zIndex=Math.round(90+gz*50);
   E.style.transform=`translate3d(${(X+(x-ponx*gz*.25)*U*sc).toFixed(1)}px,${(Y-(gy*b*(cel?.94:1)+Math.sin(s*.9-at*12)*.014*m)*U*sc).toFixed(1)}px,0) translate(-50%,-50%) rotate(${(gi*b+gir+(1-b)*la*-40+Math.sin(s*.7+at*20)*1.6*la*m).toFixed(1)}deg) scale(${(la*tam).toFixed(4)},${tam.toFixed(4)})`}});
 const n=f>.45?i0+1:i0,mostra=Math.abs(av-n)<.30?n:-1;if(mostra!==atV){atV=mostra;atL.forEach((l,i)=>{l.classList.toggle('on',i===mostra);l.inert=i!==mostra})}
}
// --- pomada em po: vem do fundo, a luz acende, a nevoa abre
const nv=$('#nevoa'),nx=nv.getContext('2d'),NP=28,FP=[],poS=$('#po'),poT=$('#po .b'),poF=$('#po-f'),poTx=$$('#po .tx');const fc=document.createElement('canvas'),fg=fc.getContext('2d');let np0=0,puff=null;
// carrega cedo e na ordem que importa (dentro do link do Claude o aviso antecipado de rolagem nao funciona); se falhar, tenta de novo
const pegaPo=(i,v=0)=>new Promise(ok=>{const m=new Image;m.onload=()=>{FP[i]=m;ok()};m.onerror=()=>v<3?setTimeout(()=>pegaPo(i,v+1).then(ok),600*(v+1)):ok();m.src=`p/${String(i).padStart(2,'0')}.webp`});
(async()=>{await pegaPo(NP-1);await pegaPo(0);const f=[14,7,20,3,10,17,23];for(let i=0;i<NP;i++)if(!FP[i]&&!f.includes(i))f.push(i);const vai=async()=>{while(f.length)await pegaPo(f.shift())};vai();vai();vai()})();
const az=i=>{const v=Math.sin(i*127.1+11.7)*43758.5453;return v-Math.floor(v)};
function fazPuff(cor,sem){const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d');g.scale(.5,.5);let r=sem;const rn=()=>az(++r);
 for(let i=0;i<90;i++){const a=rn()*VOLTA,d=Math.sqrt(rn())*82,x=128+Math.cos(a)*d,y=128+Math.sin(a)*d,R=16+rn()*34,q=g.createRadialGradient(x,y,0,x,y,R);q.addColorStop(0,`rgba(${cor},.045)`);q.addColorStop(1,`rgba(${cor},0)`);g.fillStyle=q;g.fillRect(x-R,y-R,R*2,R*2)}return c}
const NUV=[...Array(innerWidth<861?18:30)].map((_,i)=>({x:az(i+200)*2.3-1.15,y:az(i+300)*2-1,s:.5+az(i+400)*.75,v:(i%2?1:-1)*(.02+az(i+500)*.05),f:i%3===0,g:i*1.7}));
// roteiro: flutua do fundo ate perto (rolagem); depois sobe um tico, despenca, bate em pe e levanta poeira (tempo)
let caiEm=0;const T_BATE=.44,PFH=0.6329,PFB=0.8224;
const PO=[...Array(innerWidth<861?38:64)].map((_,i)=>{const a=az(i+1)*VOLTA;return{c:Math.cos(a),s:Math.sin(a),v:.42+az(i+90)*.95,h:.03+az(i+170)*.30,z:.6+az(i+260)*.75,g:az(i+350)*6}}),COL=[...Array(innerWidth<861?12:20)].map((_,i)=>({x:az(i+500)*2-1,h:.35+az(i+540)*.6,z:.6+az(i+580)*.6,a:az(i+620)*.35,g:i})),GR=[...Array(150)].map((_,i)=>({x:(az(i+700)*2-1)*1.1,v:.45+az(i+860)*1.35,r:.6+az(i+1020)*1.7}));
function po3d(t){const r=poS.getBoundingClientRect(),h=poS.firstElementChild.clientHeight,w=poS.clientWidth;if(r.bottom<0||r.top>h)return;
 const q=lim(-r.top/(r.height-h)),m=calmo?0:1,s=m*t/1000;np0+=(q-np0)*(calmo?1:.12);
 if(np0>.46&&!caiEm&&FP[NP-1])caiEm=t;if(np0<.40)caiEm=0;
 const W=Math.min(1100,Math.round(w*Math.min(w<861?1.2:1.5,devicePixelRatio||1))),K=W/w,HH=Math.round(h*K);if(nv.width!==W||nv.height!==HH){nv.width=W;nv.height=HH}
 puff=puff||[fazPuff('250,238,218',0),fazPuff('206,182,148',300),fazPuff('112,88,62',600)];const cel=w<861,cx=W*(cel?.5:.68),gy=HH*(cel?.60:.88),alF=cel?Math.min(HH*.385,W*.80):HH*.66,c=nx,e=suave(lim(np0/.44)),tau=caiEm?(calmo?9:(t-caiEm)/1000):0,ti=tau-T_BATE,ja=ti>=0;
 const cai=caiEm?lim(tau/T_BATE):0;
 c.setTransform(1,0,0,1,0,0);c.globalCompositeOperation='source-over';c.globalAlpha=1;c.clearRect(0,0,W,HH);
 if(ja&&m){const k=Math.exp(-6.5*ti)*HH*.030;c.translate(Math.sin(ti*70)*k*.6,Math.cos(ti*58)*k)}
 const flash=ja?Math.exp(-4.5*ti):0,bri=.14+.62*e+.12*(ja?1:0);poTx[0].style.opacity=lim(bri*1.05+flash*.3).toFixed(2);poTx[1].style.opacity=(lim(bri*1.05)*(.5+.5*Math.sin(np0*5+s*.2))).toFixed(2);const cy=gy-alF*.55;
 c.globalCompositeOperation='lighter';
 const rg=c.createRadialGradient(cx,cy,0,cx,cy,HH*.62);rg.addColorStop(0,`rgba(214,150,58,${.17*bri+.30*flash})`);rg.addColorStop(.45,`rgba(120,72,22,${.10*bri+.14*flash})`);rg.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=rg;c.fillRect(-40,-40,W+80,HH+80);
 for(const[an,l,o]of[[-.32,.16,.20],[.05,.10,.16],[.36,.20,.17]]){c.save();c.translate(cx+an*HH*.5,-HH*.08);c.rotate(-an*.75+Math.sin(s*.3+an*9)*.03);const g=c.createLinearGradient(0,0,0,HH*1.1);g.addColorStop(0,`rgba(255,226,170,${o*bri*(cel?.42:.8)})`);g.addColorStop(1,'rgba(255,200,120,0)');c.fillStyle=g;c.beginPath();c.moveTo(-HH*.02,0);c.lineTo(HH*.02,0);c.lineTo(HH*l,HH*1.1);c.lineTo(-HH*l,HH*1.1);c.fill();c.restore()}
 // ceu: clarao la em cima enquanto o frasco vem; riscos de velocidade na queda
 if(!ja){const gc=c.createRadialGradient(cx,HH*.10,0,cx,HH*.10,HH*.5);gc.addColorStop(0,`rgba(255,226,168,${.42*bri})`);gc.addColorStop(.35,`rgba(190,120,44,${.20*bri})`);gc.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=gc;c.fillRect(0,0,W,HH);
  if(cai>0&&m){c.strokeStyle='#ffe3b0';for(let i=0;i<26;i++){const a=az(i+700)*VOLTA,d=(.10+((az(i+730)+cai*1.4)%1)*.75)*HH,l=HH*(.05+.16*cai);c.globalAlpha=.30*Math.sin(Math.PI*cai);c.lineWidth=K*(1+az(i+760)*1.6);c.beginPath();c.moveTo(cx+Math.cos(a)*d,HH*.16+Math.sin(a)*d);c.lineTo(cx+Math.cos(a)*(d+l),HH*.16+Math.sin(a)*(d+l));c.stroke()}c.globalAlpha=1}}
 // onda do impacto
 if(ja&&m&&ti<.9)for(const v of[1,.62]){const R=HH*.75*v*(1-Math.exp(-4.2*ti));c.globalAlpha=.55*v*Math.pow(1-ti/.9,2);c.strokeStyle='#ffdf9f';c.lineWidth=HH*.012*(1-ti/.9)+.5;c.beginPath();c.ellipse(cx,gy,R,R*.17,0,0,VOLTA);c.stroke()}c.globalAlpha=1;
 // chao iluminado
 c.save();c.translate(cx,gy);c.scale(1,.17);const pg=c.createRadialGradient(0,0,0,0,0,HH*.60);pg.addColorStop(0,`rgba(240,196,120,${(ja?.50:.07)*bri+.6*flash})`);pg.addColorStop(.5,`rgba(170,110,40,${(ja?.24:.04)*bri})`);pg.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=pg;c.fillRect(-HH,-HH,HH*2,HH*2);c.restore();
 // nevoa e poeira num quadro reduzido (leve)
 const QZ=5,nw=Math.ceil(W/QZ),nh=Math.ceil(HH/QZ);if(fc.width!==nw||fc.height!==nh){fc.width=nw;fc.height=nh}
 const poe=(x,y,T,a,gi,tom=1)=>{if(a<.012)return;fg.globalAlpha=Math.min(1,a);fg.setTransform(Math.cos(gi)/QZ,Math.sin(gi)/QZ,-Math.sin(gi)/QZ,Math.cos(gi)/QZ,x/QZ,y/QZ);fg.drawImage(puff[tom],-T/2,-T/2,T,T)};
 const abre=()=>{fg.setTransform(1,0,0,1,0,0);fg.globalAlpha=1;fg.clearRect(0,0,nw,nh)},fecha=()=>{c.globalCompositeOperation='source-over';c.globalAlpha=1;c.drawImage(fc,0,0,nw*QZ,nh*QZ)};
 const camada=fr=>{abre();
  for(const n of NUV)if(n.f===fr)poe(cx+(n.x*1.25+Math.sin(s*n.v*4+n.g)*.12)*HH*.5,cy+(n.y*.6+.2+Math.cos(s*n.v*3+n.g)*.06)*HH*.5,HH*n.s*.85,(fr?.05:.30)*(.25+.75*bri),s*n.v+n.g,2);
  if(ja){const ab=1-Math.exp(-2.7*ti),lev=1-Math.exp(-.85*ti),cr=1-Math.exp(-1.5*ti),nasce=lim(ti*16);
   for(const p of PO){if((p.s>0)!==fr)continue;poe(cx+p.c*p.v*HH*(cel?.40:.56)*ab,gy+p.s*HH*.06*ab-HH*p.h*lev,HH*(.09+.40*cr)*p.z,nasce*((fr?.50*Math.exp(-1.5*ti)+.015:.95*Math.exp(-.75*ti)+.05)),p.g+ti*.12*(p.c>0?1:-1),p.h<.12?2:p.h<.22?1:0)}
   for(const k of COL){if((k.g%4===0)!==fr)continue;const u=ti-k.a;if(u<0)continue;const l=1-Math.exp(-.75*u);poe(cx+k.x*HH*(.10+.20*l),gy-HH*k.h*l*(cel?.72:1),HH*(.10+.34*l)*k.z,lim(u*5)*((fr?.16*Math.exp(-1.2*u)+.01:.75*Math.exp(-.5*u)+.06)),k.g+u*.2,k.g%3)}
   if(ti>.9)for(let i=0;i<14;i++){const f=(ti*.10+az(i+40))%1;if((i%4===0)!==fr)continue;poe(cx+(az(i+60)*2-1)*HH*.34+Math.sin(s*.5+i)*HH*.03,gy-f*HH*.52,HH*(.16+.30*f),Math.sin(Math.PI*f)*(fr?.05:.34)*lim(ti-.9),i+s*.08,i%2)}}
  fecha()};
 camada(false);
 // frasco
 const se=calmo?1:lim(np0/.44),ii=ja?NP-1:Math.round((caiEm?mist(.44,1,Math.pow(cai,1.25)):se*.44)*(NP-1));let im=null;for(let d=0;d<NP&&!im;d++)im=FP[ii-d]||FP[ii+d];
 if(im){const al=alF*(ja?1:caiEm?mist(.86,1,cai)+.26*Math.sin(Math.PI*cai):mist(.17,.86,Math.pow(se,1.6))),Hi=al/PFH,Li=Hi*im.width/im.height,fimY=gy+al*.012-(PFB-.5)*Hi,ceuY=HH*(cel?mist(.18,.35,se):mist(.14,.36,se))+Math.sin(s*1.1)*HH*.006*(1-cai),pulo=ja&&m&&ti<.22?Math.sin(Math.PI*ti/.22)*HH*.020:0,y=ja?fimY-pulo:caiEm?mist(ceuY,fimY,Math.pow(cai,2.1)):ceuY,la=al*.65,rot=ja&&m?.05*Math.exp(-5*ti)*Math.sin(24*ti):ja?0:Math.sin(s*.9)*.05*(1-cai),pe=ja?1:Math.pow(cai,5);
  c.globalCompositeOperation='source-over';c.save();c.translate(cx,gy);c.scale(1,.13);const sg=c.createRadialGradient(0,0,0,0,0,la*.72);sg.addColorStop(0,`rgba(0,0,0,${.85*pe})`);sg.addColorStop(.6,`rgba(0,0,0,${.45*pe})`);sg.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=sg;c.fillRect(-la,-la,la*2,la*2);c.restore();
  c.save();c.globalAlpha=lim(np0*14);c.translate(cx,y+al*.5);c.rotate(rot);c.drawImage(im,-Li/2,-Hi/2-al*.5,Li,Hi);c.restore();c.globalAlpha=1}
 camada(true);
 if(ja&&m&&ti<2.2){c.globalCompositeOperation='lighter';c.fillStyle='#ffe9c4';for(const g of GR){const y=g.v*ti-.95*ti*ti;if(y<0)continue;c.globalAlpha=lim(1.25-ti*.62);const z=g.r*K*(cel?.8:1.1);c.fillRect(cx+g.x*alF*.30+g.x*HH*.46*(1-Math.exp(-1.7*ti)),gy-y*HH*.72,z,z)}}
 c.globalAlpha=1;c.globalCompositeOperation='source-over';c.setTransform(1,0,0,1,0,0);
 const on=ti>.45;poT.classList.toggle('on',on);poT.inert=!on;poF.classList.toggle('on',on)}
// --- vidro: os cartoes flutuam e inclinam com o dedo (rolagem) ou com o mouse
const grade=$('#grade'),soltas=$$('.solta img');
function vidro(){const h=innerHeight,g=grade.getBoundingClientRect();if(calmo||g.bottom<-200||g.top>h+200)return;
 for(const c of grade.children){const r=c.getBoundingClientRect(),v=lim((r.top+r.height/2)/h,-.2,1.2)-.5;c.style.setProperty('--ix',(v*-13).toFixed(1)+'deg');c.style.setProperty('--sobe',(Math.max(0,v)*46).toFixed(0)+'px')}
 soltas.forEach((m,i)=>m.style.transform=`translateY(${((g.top/h)*(i%2?90:-70)).toFixed(0)}px) rotate(${(g.top/h*(i%2?16:-22)+i*30).toFixed(1)}deg)`)}
if(matchMedia('(hover:hover)').matches&&!calmo){grade.addEventListener('pointermove',e=>{const c=e.target.closest('.p');if(!c)return;const r=c.getBoundingClientRect();c.style.setProperty('--gx',((.5-(e.clientY-r.top)/r.height)*10).toFixed(1)+'deg');c.style.setProperty('--gy',(((e.clientX-r.left)/r.width-.5)*14).toFixed(1)+'deg')});
 grade.addEventListener('pointerout',e=>{const c=e.target.closest('.p');if(c&&!c.contains(e.relatedTarget)){c.style.removeProperty('--gx');c.style.removeProperty('--gy')}})}
// --- kits: toca no produto e ele cai na caixa
const PRONTO={Cabelo:['ouro','po','blend'],Barba:['shampoo','oleo','balm','shaving'],Completo:['ouro','shampoo','oleo','balm','shaving'],Barbearia:['ouro','cobre','balma','shaving','refil'],Presente:['ouro','oleo','balm']};
let kit=[],kCx='Completo';
// produtos de pe dentro da caixa: altos no fundo, latas na frente (medidas em % do quadro 640x560)
const ALC={"shampoo":1.1,"shaving":1.02,"balm":0.98,"blend":0.98,"oleo":0.86,"balma":0.98,"refil":1.0,"po":0.62,"ouro":0.46,"cobre":0.46,"oleoa":0.86,"tatoo":0.92},ASP={"ouro":1.763,"cobre":1.74,"shampoo":0.238,"oleo":0.273,"balm":0.346,"po":0.519,"blend":0.287,"shaving":0.345,"balma":0.345,"refil":0.72,"oleoa":0.287,"tatoo":0.461};
// mesma conta usada no 3D: uma fila so quando cabe; senao altos atras e latas na frente
function lugares(ids){const G=.035,L=1.68,o=[...ids].sort((a,b)=>ALC[b]-ALC[a]),t=o.reduce((a,i)=>a+ALC[i]*ASP[i],0)+G*(o.length-1),fila=(I,mx,k,q,bt)=>{const w=I.map(i=>ALC[i]*ASP[i]),so=w.reduce((a,b)=>a+b,0),f=Math.min(mx,(L-G*(I.length-1))/so);let x=-(so*f+G*(I.length-1))/2;return I.map((id,i)=>{const r={id,x:50+(x+w[i]*f/2)*k,h:ALC[id]*f*q,b:bt,z:q>26?20:1};x+=w[i]*f+G;return r})};
 if(!o.length)return[];if(L/t>=.8)return fila(o,Math.min(1.22,1.12/ALC[o[0]]),23.05,26.25,30);return[...fila(o.filter(i=>ALC[i]>.7),1,22.57,25.71,31),...fila(o.filter(i=>ALC[i]<=.7),.86,23.21,26.42,29.7)]}
function arruma(dn,ids,pronto){[...dn.children].forEach(e=>{if(pronto||!ids.includes(e.dataset.i)){if(pronto){e.remove();return}if(!e.classList.contains('sai')){e.classList.add('sai');setTimeout(()=>e.remove(),calmo?0:320)}}});
 for(const q of lugares(ids)){let e=dn.querySelector(`[data-i="${q.id}"]:not(.sai)`);if(!e){e=new Image;e.src=`c/${q.id}.webp`;e.alt='';e.dataset.i=q.id;if(pronto)e.className='pr';dn.append(e)}e.style.left=q.x.toFixed(2)+'%';e.style.height=q.h.toFixed(2)+'%';e.style.bottom=q.b+'%';e.style.zIndex=q.z}}
const igual=(a,b)=>a.length===b.length&&a.every(x=>b.includes(x));
const EXT={Presente:'presente',Barbearia:'barbearia'},ext=n=>EXT[n]||'cabelo';let cxAn=[];
function poeCx(troca){const E=[$('#k-cx'),$('#k-dentro')],poe=pr=>{E[0].src=`kx/vazia-${ext(kCx)}.webp`;arruma(E[1],kit,pr)};cxAn.forEach(a=>a.cancel());cxAn=[];
 if(!troca||calmo||!E[0].animate){poe(troca);return}
 cxAn=E.map(e=>e.animate([{translate:'0 0'},{translate:'-75% 0'}],{duration:280,easing:'cubic-bezier(.5,0,.9,.5)',fill:'forwards'}));cxAn[0].onfinish=()=>{cxAn.forEach(a=>a.cancel());poe(true);cxAn=E.map(e=>e.animate([{translate:'75% 0'},{translate:'0 0'}],{duration:760,easing:'cubic-bezier(.16,.84,.3,1)'}))}}
function mostraKit(troca){
 const ps=P().filter(p=>!p.fs);kit=kit.filter(id=>ps.find(p=>p.id===id&&p.v&&p.q>0));
 $('#k-prontos').innerHTML=Object.keys(PRONTO).map(n=>`<button type="button" data-k="${n}" aria-pressed="${igual(PRONTO[n],kit)}">${n}</button>`).join('')+'<button type="button" data-k="" aria-pressed="false">Esvaziar</button>';
 $('#k-lista').innerHTML=ps.filter(p=>p.v&&p.q>0).map(p=>`<button type="button" data-ki="${p.id}" aria-pressed="${kit.includes(p.id)}"><img src="c/${p.id}.webp" alt=""><span>${esc(p.n)}</span></button>`).join('');
 const n=kit.length,cx=Object.keys(PRONTO).find(q=>igual(PRONTO[q],kit));if(cx)kCx=cx;poeCx(troca);
 const k=um('kit'),fechado=igual(PRONTO.Completo,kit)&&k.p!=null&&k.v&&k.q>0,l=kit.map(um),so=l.reduce((s,p)=>s+(p.p||0),0),con=l.some(p=>p.p==null);
 $('#k-n').textContent=n?(n===1?'1 produto':n+' produtos'):'Caixa vazia';$('#k-total').textContent=!n?'':fechado?R(k.p):so?R(so)+(con?' + a consultar':''):'A consultar';
 $('#k-leva').disabled=!n;$('#k-leva').dataset.modo=fechado?'kit':''}
document.addEventListener('click',e=>{const b=e.target.closest('[data-k],[data-ki]');if(!b)return;const d=b.dataset;
 if('k' in d)kit=[...(PRONTO[d.k]||[])];else kit=kit.includes(d.ki)?kit.filter(x=>x!==d.ki):[...kit,d.ki];
 mostraKit('k' in d&&!!d.k);const f=$('ki' in d?`[data-ki="${d.ki}"]`:`[data-k="${d.k}"]`);if(f)f.focus({preventScroll:true})});
const leva=ids=>{for(const id of ids)S.sac[id]=Math.min(um(id).q,(S.sac[id]||0)+1);salva();sacola();$('#sacola').showModal()};
$('#k-leva').onclick=e=>leva(e.currentTarget.dataset.modo==='kit'?['kit']:kit);
// --- cristaleira: o dedo abre as portas; o toque tira a caixa da prateleira, ela gira, abre e recebe os produtos
const KN=['Cabelo','Barba','Presente','Completo','Barbearia'],KF={Cabelo:'ripa',Barba:'veludo',Presente:'amarelo',Completo:'pedra',Barbearia:'couro'},KT={Cabelo:'Fixação, volume e cuidado.',Barba:'Limpa, hidrata, alinha e barbeia.',Presente:'Laço, forro de veludo e cartão com a sua dedicatória.',Completo:'O dia inteiro numa caixa.',Barbearia:'Pra bancada que não para.'};
const VAO=[0.0942, 0.0973, 0.8159, 0.7954],CXS={"cabelo": [0.1071, 0.1782, 0.3776, 0.1786], "barba": [0.5154, 0.1782, 0.3765, 0.1786], "presente": [0.312, 0.4583, 0.3756, 0.1773], "completo": [0.11, 0.7128, 0.3748, 0.1761], "barbearia": [0.5152, 0.7128, 0.3739, 0.1761]};
const cris=$('#cris'),crS=$('#kits'),arm=$('#arm'),arl=$('#arl'),pts=$$('.pt'),ck=$('#ck'),cpal=$('#ck-pal'),chi=$('#ck-hi'),SH={},CK=KN.map(()=>{const e=document.createElement('canvas');e.width=800;e.height=700;$('#ck-tr').append(e);return{e,g:e.getContext('2d'),d:'',q:-1}});
{const v=$('#vao').style;v.left=VAO[0]*100+'%';v.top=VAO[1]*100+'%';v.width=VAO[2]*100+'%';v.height=VAO[3]*100+'%';
 $('#cxs').innerHTML=KN.map((n,i)=>{const c=CXS[n.toLowerCase()];return`<button type="button" disabled data-ck="${i}" aria-label="Abrir o kit ${n}" style="left:${c[0]*100}%;top:${c[1]*100}%;width:${c[2]*100}%;height:${c[3]*100}%"><span>${n}</span></button>`}).join('')}
const pegaS=n=>{if(SH[n])return;const q=SH[n]=[],vai=(i,v=0)=>new Promise(ok=>{const m=new Image;m.onload=()=>{q[i]=m;ok()};m.onerror=()=>v<3?setTimeout(()=>vai(i,v+1).then(ok),500*(v+1)):ok();m.src=`kx/${n}-${i}.webp`});(async()=>{for(const i of n.startsWith('ext')?[1,0,2]:[2,0,1])await vai(i)})()},pegaK=n=>{pegaS('ext-'+ext(n));pegaS(n.toLowerCase())};
// desenha um quadro (0 a 11) da folha; se a folha ainda nao chegou, usa o quadro mais perto que ja chegou
const pinta=(k,n,f)=>{const q=SH[n]||[];for(let d=0;d<12;d++)for(const z of[f-d,f+d])if(z>=0&&z<12&&q[z>>2]){const id=n+z;if(k.d!==id){k.d=id;k.g.clearRect(0,0,800,700);k.g.drawImage(q[z>>2],0,(z&3)*700,800,700,0,0,800,700)}return true}return false};
let vk=0,vv=0,ab=0,cAnt=0,cAuto=true,cPausa=0;
let cri=0,cLiga=false,cK=null,cPed=0;
function abreKit(i,dir=0,auto){i=(i+KN.length)%KN.length;const n=KN[i],alvo=cK?cK.alvo+dir:i;pegaK(n);pegaK(KN[(i+1)%5]);pegaK(KN[(i+4)%5]);
 if(!cK){vk=alvo+(calmo?0:1.45);vv=0;ab=0}cK={i,n,alvo,auto:cK?cK.auto:auto};ck.hidden=false;cris.classList.add('kit');$('#cartao').classList.remove('on');
 $('#ck-n').textContent='Kit '+n;const ids=PRONTO[n].filter(id=>{const p=um(id);return p.v&&p.q>0}),l=ids.map(um),k=um('kit'),fe=n==='Completo'&&k.p!=null&&k.v&&k.q>0,so=l.reduce((a,p)=>a+(p.p||0),0),con=l.some(p=>p.p==null);cK.ids=ids;cK.fe=fe;
 $('#ck-t').innerHTML=`${KT[n]} ${l.map(p=>esc(p.n)).join(', ')}. <b>${fe?R(k.p):so?R(so)+(con?' + a consultar':''):'Preço a consultar'}</b>`;$('#ck-leva').textContent=n==='Presente'?'Quero presentear':'Pôr na sacola';$('#ck-ded').hidden=n!=='Presente';$('#ck-inf').style.opacity=0;arm.inert=true}
function fechaKit(auto){if(!cK)return;const i=cK.i;cK=null;ck.hidden=true;cris.classList.remove('kit');arm.inert=false;if(auto!==true){cAuto=false;cPausa=performance.now()+1500;$(`[data-ck="${i}"]`)?.focus({preventScroll:true})}}
function cartao(){const v=x=>$('#d-'+x).value.trim();$('#cartao small').textContent=v('para')?v('para')+',':'Pra você,';$('#cartao p').textContent=v('msg')||'Escreva aqui a sua dedicatória.';$('#cartao b').textContent=v('de')}
$('#ck-ded').addEventListener('input',cartao);cartao();
$('#cxs').addEventListener('click',e=>{const b=e.target.closest('[data-ck]');if(b)abreKit(+b.dataset.ck)});
$('#ck-a').onclick=()=>abreKit(cK.i-1,-1);$('#ck-p').onclick=()=>abreKit(cK.i+1,1);$('#ck-x').onclick=()=>fechaKit();
$('#ck-leva').onclick=()=>{if(cK.n==='Presente'){const v=x=>$('#d-'+x).value.trim();S.ded={para:v('para'),de:v('de'),msg:v('msg')}}leva(cK.fe?['kit']:cK.ids)};
$('#ck-troca').onclick=()=>{kit=[...cK.ids];kCx=cK.n;mostraKit(true);fechaKit();$('#monta').scrollIntoView({behavior:calmo?'auto':'smooth'})};
ck.addEventListener('keydown',e=>{if(e.target.tagName==='INPUT')return;if(e.key==='ArrowRight')abreKit(cK.i+1,1);if(e.key==='ArrowLeft')abreKit(cK.i-1,-1);if(e.key==='Escape')fechaKit()});
{let x0=null;$('#ck-tr').addEventListener('pointerdown',e=>x0=e.clientX);addEventListener('pointerup',e=>{if(x0===null||!cK){x0=null;return}const d=e.clientX-x0;x0=null;if(Math.abs(d)>45)abreKit(cK.i-Math.sign(d),-Math.sign(d))})}
function cristal(t){const r=crS.getBoundingClientRect(),h=cris.clientHeight,w=cris.clientWidth;if(!cPed&&r.top<h*4){cPed=1;KN.forEach((n,i)=>setTimeout(()=>pegaK(n),i*700))}
 const c=cris.getBoundingClientRect();if(c.bottom<0||c.top>h){if(cK&&c.bottom<-h*.2)fechaKit(true);return}
 const pr=-r.top/h;if(pr<.22){if(performance.now()>cPausa)cAuto=true;if(cK&&cK.auto)fechaKit(true)}else if(pr>.42&&cAuto&&!cK&&cri>.85){cAuto=false;abreKit(0,0,true)}
 // comeca a abrir quando a cristaleira encosta no topo e termina com meia tela de rolagem
 const alvo=lim((h*.42-c.top)/(h*.42)),cel=w<861,m=calmo?0:1,s=t/1000;cri+=(alvo-cri)*(calmo?1:.11);if(Math.abs(alvo-cri)<.001)cri=alvo;
 const a=suave(cri);pts[0].style.transform=`rotateY(${(-112*a).toFixed(1)}deg)`;pts[1].style.transform=`rotateY(${(112*a).toFixed(1)}deg)`;arl.style.opacity=lim((cri-.08)/.6).toFixed(2);luzes(cris,.5+.5*Math.sin(s*.25*m+cri*3));
 const lig=cri>.7;if(lig!==cLiga){cLiga=lig;$$('#cxs button').forEach(b=>b.disabled=!lig);$('#cris>.cab p').textContent=lig?'Toque numa caixa pra abrir.':'Desça o dedo e a cristaleira abre.'}
 if(!cK){cAnt=t;return}const K=cK,dt=Math.min(.05,(t-cAnt)/1000||.016),W=cpal.offsetWidth,A=W*.875,cx=cel?0:w*.20,pres=K.n==='Presente',E0=cel?Math.min(1,pres?(h-64-392)/(A*.55):h*.50/(A*.46)):1,yb=(cel?(pres?66+A*.355*E0:h*.335+A*.02*E0):h*.52)-A*.555;cAnt=t;
 // a fila de caixas anda; quando a da vez chega no meio, para e abre (o kit ja vem dentro)
 let d=K.alvo-vk;if(calmo){vk=K.alvo;ab=1}else{if(ab<.10){for(let z=0;z<4;z++){vv+=(30*(K.alvo-vk)-10.4*vv)*dt/4;vk+=vv*dt/4}}d=K.alvo-vk;const pa=Math.abs(d)<.012&&Math.abs(vv)<.06;if(pa){vk=K.alvo;vv=0}ab=lim(ab+(pa||(ab>=.10&&Math.abs(d)<.012)?dt/1.05:-dt/.34))}
 const as=suave(ab),passo=cel?w*.70:W*.44;
 CK.forEach((k,j)=>{let o=((j-vk)%5+7.5)%5-2.5;const ao=Math.abs(o),op=lim((1.75-ao)*2.2)*(ao>.5?1-as:1);if(op<.02){if(k.q){k.q=0;k.e.style.opacity=0}return}
  const g=suave(lim(1-ao)),E=E0*(ao<.5?mist(.60,mist(.86,1,as),g):.60),f=ao<.02?Math.round(ab*12)-1:-1;if(!(f>=0&&pinta(k,KN[j].toLowerCase(),f)))pinta(k,'ext-'+ext(KN[j]),Math.max(0,Math.min(10,5+Math.round(o*3.2))));
  k.q=op;k.e.style.opacity=op.toFixed(2);k.e.style.zIndex=Math.round(9-ao*3);k.e.style.transform=`translate3d(${(cx+Math.sign(o)*passo*Math.pow(ao,.92)+Math.sign(o)*(ao>.5?as*W*.12:0)).toFixed(1)}px,${(yb+(E0-E)*A*.17+Math.sin(s*1.2)*2.5*m*as*(ao<.5)).toFixed(1)}px,0) translateX(-50%) scale(${E.toFixed(4)})`;
  if(ao<.02)cpal.style.transform=k.e.style.transform});
 const hi=ab>=1;if(hi&&chi.dataset.k!==K.n){chi.dataset.k=K.n;chi.style.opacity=0;chi.src=`kx/${K.n.toLowerCase()}.webp`}chi.style.opacity=hi&&chi.complete&&chi.naturalWidth?1:0;$('#cartao').classList.toggle('on',pres&&ab>.78);
 $('#ck-inf').style.opacity=lim((ab-.30)/.35).toFixed(2);
 const fu=$('#ck-f'),fv=KF[K.n],ad=Math.min(1,Math.abs(d));if(fu.dataset.k!==fv&&ad<.5){fu.dataset.k=fv;fu.style.backgroundImage=`url(x/${fv}-e.webp)`}fu.style.opacity=(ad<.5?1-ad:ad).toFixed(2)}
new IntersectionObserver((l,o)=>{if(l[0].isIntersecting){o.disconnect();if(!kit.length){kit=[...PRONTO.Completo];mostraKit(true)}}},{threshold:.35}).observe($('#caixa'));
// --- globo de fotos: gira com o dedo, a foto embaixo dele cresce, o toque abre
const gl=$('#globo'),FT=[],nf=i=>String(i%15+1).padStart(2,'0');
for(const[la,d,L]of[[0,0,[0,1,2,3,4,5,6,7,8,9]],[.56,.3,[10,11,12,13,14,0,1,2]],[-.56,.3,[5,6,7,8,9,10,11,12]],[1.08,0,[6,8,0,11,13]],[-1.08,0,[3,14,10,1,2]]])L.forEach((n,i)=>{const e=new Image;e.src=`m/${nf(n)}.webp`;e.alt='';e.loading='lazy';e.draggable=false;gl.append(e);FT.push({e,la,lo:(i+d)/L.length*VOLTA,c:1,o:0})});
let gy=0,gvy=0,gtx=0,gvx=0,gp=null,gAb=-1,gAnt=0,gMov=0,gLim=0;
function globo(t){const r=gl.getBoundingClientRect(),dt=Math.min(50,t-gAnt||16);gAnt=t;if(r.bottom<0||r.top>innerHeight)return;
 const w=r.width,h=r.height,R=Math.min(w*.45,h*.405,430),F=2.9,rola=calmo?0:(r.top+h/2-innerHeight/2)/innerHeight*-.9;
 if(!gp&&gAb<0){gvy*=Math.pow(.95,dt/16);gvx*=.9;gy+=gvy*dt;gtx+=(0-gtx)*.03;if(!calmo&&!gLim)gy+=.00013*dt}
 let frente=-1,fz=-9;const ct=Math.cos(gtx),st=Math.sin(gtx),T=R*.47;
 FT.forEach((f,i)=>{const lo=f.lo+gy+rola,cl=Math.cos(f.la),x=Math.sin(lo)*cl,y0=Math.sin(f.la),z0=Math.cos(lo)*cl,y=y0*ct-z0*st,z=z0*ct+y0*st,k=F/(F-z),X=x*R*k,Y=-y*R*k;
  f.x=X;f.y=Y;f.z=z;const alvo=z<.1?0:gp?lim(1-Math.hypot(X-gp.x,Y-gp.y)/(T*1.1)):lim(1-Math.hypot(X,Y)/(T*1.1))*.8;f.c+=(1+alvo*.5-f.c)*.16;f.o+=((gAb===i?1:0)-f.o)*(calmo?1:.14);
  if(z>fz&&Math.abs(f.la)<.1){fz=z;frente=i}
  const o=f.o,S=T*k*f.c/300,G=Math.min(w*.86,h*.86,560)/300,ry=((lo+Math.PI)%VOLTA+VOLTA)%VOLTA-Math.PI;
  f.e.style.transform=`translate3d(${(X*(1-o)).toFixed(1)}px,${(Y*(1-o)).toFixed(1)}px,0) translate(-50%,-50%) perspective(1100px) rotateX(${((f.la-gtx)*-40*(1-o)*Math.sign(z||1)).toFixed(1)}deg) rotateY(${(ry*57.3*.8*(1-o)).toFixed(1)}deg) scale(${mist(S,G,o).toFixed(4)})`;
  f.e.style.zIndex=o>.02?900:Math.round(300+z*100+(f.c-1)*150);
  f.e.style.opacity=(mist(z<-.1?.13:mist(.13,1,lim((z+.1)/.35)),1,o)*(gAb>=0&&gAb!==i?.28:1)).toFixed(2)});
 gl.f=frente;gl.est={gy,ab:gAb}}
const gpos=e=>{const r=gl.getBoundingClientRect();return{x:e.clientX-r.left-r.width/2,y:e.clientY-r.top-r.height/2}};
gl.addEventListener('pointerdown',e=>{gp=gpos(e);gp.t=performance.now();gMov=0;gvy=0;gLim=1;gl.setPointerCapture(e.pointerId)});
gl.addEventListener('pointermove',e=>{if(!gp)return;const n=gpos(e),d=n.x-gp.x,v=n.y-gp.y,a=performance.now(),R=gl.clientWidth*.45;gMov+=Math.abs(d)+Math.abs(v);if(gMov>10&&gAb>=0)gAb=-1;if(gAb<0){gy+=d/R;gtx=lim(gtx+v/R*.5,-.45,.45);gvy=gvy*.5+d/R/Math.max(8,a-gp.t)*.5}gp={x:n.x,y:n.y,t:a}});
const solta=e=>{if(!gp)return;if(e.type==='pointerup'&&gMov<10){if(gAb>=0)gAb=-1;else{let m=-1,q=1e9;FT.forEach((f,i)=>{if(f.z<.15)return;const d=Math.hypot(f.x-gp.x,f.y-gp.y);if(d<q){q=d;m=i}});if(q<gl.clientWidth*.22)gAb=m}}if(performance.now()-gp.t>90)gvy=0;gp=null;setTimeout(()=>gLim=0,1500)};
gl.addEventListener('pointerup',solta);gl.addEventListener('pointercancel',solta);
gl.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){gAb=-1;gvy=0;gy+=(e.key==='ArrowLeft'?1:-1)*VOLTA/10;e.preventDefault()}else if(e.key==='Enter'||e.key===' '){gAb=gAb<0?gl.f:-1;e.preventDefault()}else if(e.key==='Escape')gAb=-1});
// --- pagina do produto: album de cenas; o dedo leva de uma pra outra e cada peca tem um lugar em cada cena
// c = [elemento, nome, o que faz]; ex = composicao de exemplo (rotulo nao informa); r = [etiqueta, x no produto, y no produto]; v = video
const FX=(luz,frase,c,r,v,ex)=>({luz,frase,c,r,v,ex});
const ALOE=[['aloe','Aloe vera','Refresca e acalma a pele'],['hortela','Mentol','Sensação gelada'],['agua','Glicerina','Segura a água na pele'],['gota','Pantenol','Maciez depois da lâmina'],['agua','Hialurônico','Hidratação'],['folha','Alantoína','Cuida da pele raspada']];
const FICHA={
 ouro:FX('#8a5a16','Segura o penteado sem pesar.',[['favo','Cera de abelha','Dá a fixação'],['leque','Carnaúba','Firmeza natural'],['cera','Blend de ceras','Textura que modela'],['gota','Óleos','Espalha fácil']],[['Fixação forte',.74,.73],['Aspecto natural',.86,.73],['80 g',.74,.88]],'seco',1),
 cobre:FX('#8e3d14','A mesma firmeza, com efeito molhado.',[['favo','Cera de abelha','Dá a fixação'],['leque','Carnaúba','Firmeza natural'],['gotas','Óleos','Brilho premium'],['cera','Blend de ceras','Textura que modela']],[['Fixação forte',.74,.73],['Brilho premium',.86,.73],['80 g',.74,.88]],'gel',1),
 po:FX('#6b5a41','Um toque e o cabelo ganha corpo.',[['pente','Volume','Levanta a raiz'],['coroa','Efeito seco','Sem brilho'],['pente','Definição','Separa as mechas'],['coroa','Leve','Não pesa no fio']],[['Efeito seco',.30,.75],['Volume e definição',.62,.75],['10 g, cabe no bolso',.5,.81]],'po'),
 shampoo:FX('#3f6a3c','Um só pra cabelo e barba.',[['cha','Tea tree','Melaleuca, limpeza refrescante'],['capsula','Vitamina E','Hidratação e maciez'],['espuma','Espuma','Limpa cabelo e barba'],['agua','Hidratação','Fios macios']],[['Tea tree e vitamina E',.5,.745],['Cabelo e barba',.5,.69],['240 ml',.5,.895]],'espuma'),
 oleo:FX('#8e3d14','Barba macia, brilho na medida.',[['argan','Argan','Maciez'],['gotas','Óleo leve','Brilho natural'],['folha','Botânicos','Cuidado diário'],['capsula','Vitamina E','Hidratação']],[['Hidrata',.24,.845],['Brilho natural',.72,.845],['30 ml',.5,.905]],'oleo',1),
 oleoa:FX('#7a4a10','O óleo na versão premium.',[['argan','Argan','Maciez'],['gotas','Óleo leve','Brilho'],['folha','Botânicos','Cuidado diário'],['capsula','Vitamina E','Hidratação']],[['Hidrata, suaviza',.5,.50],['Brilho e maciez aos fios',.5,.82],['Premium, 30 ml',.5,.88]],'oleo',1),
 balm:FX('#5d5f63','O frizz fica do lado de fora.',[['agua','Menos frizz','Fios no lugar'],['cera','Maciez','Toque leve'],['pente','Alinhamento','Barba e cabelo'],['folha','Leave-in','Não precisa enxaguar']],[['Reduz o frizz',.4,.775],['Maciez e alinhamento',.6,.80],['100 g',.5,.86]],'oleo'),
 balma:FX('#6a3a18','Hidratação e controle, todo dia.',[['agua','Hidratação','Pra todos os tipos de cabelo'],['pente','Controle','Define sem endurecer'],['cera','Menos frizz','Maciez e alinhamento'],['folha','Uso diário','Não precisa enxaguar']],[['Hidratação e controle',.5,.595],['Redução do frizz',.5,.755],['120 g',.5,.865]],'oleo'),
 shaving:FX('#7a5a1e','A lâmina desliza e você enxerga a linha.',ALOE,[['Facilita o deslize',.5,.745],['Prepara a pele',.5,.765],['500 g',.5,.845]],'barbeiro'),
 refil:FX('#5c6266','Um quilo, pra bancada que não para.',ALOE,[['Shaving gel',.5,.60],['1 kg',.74,.68],['Fórmula no rótulo',.42,.745]],'barbeiro'),
 blend:FX('#6b4a22','Seis ativos num creme só.',[['grao','Cafeína','Desperta o couro cabeludo'],['alecrim','Alecrim','Frescor'],['folha','Jaborandi','Clássico do cuidado capilar'],['capsula','Biotina','Vitamina dos fios'],['gota','Pantenol','Hidrata e amacia'],['agua','Niacinamida','Cuida da pele']],[['Blend de benefícios',.5,.655],['Biotina, pantenol, cafeína',.5,.74],['Creme, 60 g',.5,.92]],0),
 tatoo:FX('#565b63','Cor intensa por mais tempo.',[['agua','Hidratação','Pele cuidada'],['folha','Sem oleosidade','Toque seco'],['agua','Secagem rápida','Direto do rótulo'],['gota','Proteção','Cor intensa']],[['Cor intensa',.5,.555],['Secagem rápida',.5,.655],['80 g',.5,.775]],0)};
const pg=$('#prod'),pc=$('#pg-cena'),pcam=$('#pg-cam'),pli=$('#pg-lin');let G=null;
function abrePag(id,de0){const p=um(id),f=FICHA[id];if(!f){$('#kits').scrollIntoView({behavior:calmo?'auto':'smooth'});return}
 const de=de0||$(`.p[data-ver="${id}"] .f img`)?.getBoundingClientRect(),N=f.v?4:3;pg.style.setProperty('--luz',f.luz);
 pcam.innerHTML='';pli.innerHTML='';const im=(s,c)=>{const e=new Image;e.src=`c/${s}.webp`;e.alt='';e.draggable=false;e.className=c;pcam.append(e);return e};
 const sem=['balm','balma','po','tatoo'].includes(id),L=()=>{const l=document.createElementNS('http://www.w3.org/2000/svg','path');l.setAttribute('pathLength',1);pli.append(l);return l},T=(a,b,c)=>{const e=document.createElement('div');e.className='tg '+c;e.innerHTML=`<b>${esc(a)}</b>${b?`<span>${esc(b)}</span>`:''}`;pcam.append(e);return e};
 const vi=f.v?document.createElement('video'):0;if(vi){vi.src=`v/${f.v}.mp4`;vi.poster=`v/${f.v}.webp`;vi.muted=vi.loop=vi.playsInline=true;vi.preload='none';pcam.append(vi)}
 G={id,p,f,N,u:0,alvo:0,t0:0,de,vi,img:im(id,'pp'),el:f.c.map(c=>({e:im('i-'+c[0],'pe_'),t:T(c[1],c[2],'comp'),l:L()})),et:f.r.map(c=>({t:T(c[0],'','rot'),l:L()}))};
 G.img.alt=p.n;G.nc=['Produto',sem?'Benefícios':'Composição','Rótulo','Em uso'];
 $('#pg-n').textContent=p.n;$('#pg-preco').textContent=p.p==null?'Consultar':R(p.p);const b=$('#pg-add');b.dataset.add=id;b.disabled=p.q<1;b.textContent=p.q<1?'Esgotado':'Pôr na sacola';
 $('#pg-abas').innerHTML=G.nc.slice(0,N).map((n,i)=>`<button type="button" data-ir="${i}">${n}</button>`).join('');textoCena(0);pg.showModal();requestAnimationFrame(pagina)}
function textoCena(k){const f=G.f;$('#pg-t').textContent=[f.frase,G.nc[1]==='Benefícios'?'O que ele faz por você.':f.ex?'Composição de exemplo. Trocamos pela fórmula do seu rótulo.':G.id==='shaving'?'Fórmula do rótulo do refil. Confirmar se é a mesma no pote.':'Do rótulo, cada um no seu papel.',G.p.t,G.f.v==='gel'?'Do gel âmbar ao fio alinhado. Cena ilustrativa.':'Cena ilustrativa de uso.'][k];$$('#pg-abas button').forEach((b,i)=>b.setAttribute('aria-pressed',i===k));if(G.vi)k===3&&!calmo?G.vi.play().catch(()=>{}):G.vi.pause()}
const vaiCena=k=>{if(!G)return;k=lim(k,0,G.N-1);if(k!==G.alvo){G.alvo=k;textoCena(k)}};
const suv=x=>{x=lim(x);return x*x*(3-2*x)};
function pagina(t){if(!G||!pg.open)return;G.t0=G.t0||t;const W=pc.clientWidth,Hh=pc.clientHeight,s=calmo?0:t/1000,ent=calmo?1:lim((t-G.t0)/950),en=1-Math.pow(1-ent,4),larg=G.img.naturalWidth/G.img.naturalHeight||.4,deita=larg>1,m=calmo?0:1;
 const alvo=lim(G.alvo+(G.arr||0),-.25,G.N-.75);G.u+=(alvo-G.u)*(calmo?1:G.arr?.35:.13);if(Math.abs(alvo-G.u)<.0005)G.u=alvo;const u=G.u,a=Math.floor(lim(u,0,G.N-1)),b=Math.min(G.N-1,a+1),fr=lim(u-a),n=G.el.length,larga=W>700;
 // lugar do produto em cada cena: [x, y, altura, giro]
 const cabe=(al,la)=>Math.min(al,la/larg),PP=[[W/2,Hh*.52,cabe(Hh*.74,W*.74),0],[W/2,Hh*(deita?.50:.52),cabe(Hh*.60,deita?W*.60:W*.27),0],deita?[W*.5,Hh*.50,cabe(Hh*.8,W*(larga?.62:.92)),0]:[W*(larga?.60:.68),Hh*.54,cabe(Hh*.84,W*.60),0],[W*(larga?.26:deita?.27:.20),Hh*(deita&&!larga?.82:.70),cabe(Hh*.46,W*(deita?.44:.26)),-6]];
 const k=suv(fr),mx=(i)=>mist(PP[a][i],PP[b][i],k);let X=mx(0),Y=mx(1)+Math.sin(s*1.1)*Hh*.006*m,H=mx(2)*(1-.10*Math.sin(Math.PI*k)),gi=mx(3),gy=-(u-Math.round(u))*46*m+Math.sin(s*.7)*4*m+(G.px||0)*10;
 const r0=pc.getBoundingClientRect();if(G.de&&en<1){X=mist(G.de.left+G.de.width/2-r0.left,X,en);Y=mist(G.de.top+G.de.height/2-r0.top,Y,en);H=mist(G.de.height,H,en);gy+=(1-en)*-60}
 G.img.style.transform=`translate3d(${X}px,${Y}px,0) translate(-50%,-50%) perspective(1200px) rotateY(${gy.toFixed(1)}deg) rotate(${gi}deg) scale(${H/600})`;
 const PW=H*larg,emb=lim((ent-.45)/.55);
 // elementos: cena 0 em leque atras; cena 1 em colunas com etiqueta; depois saem pelas laterais
 const li=Math.ceil(n/2),col=(i)=>{const l=i%2?1:-1,f=Math.floor(i/2),y=deita?(f+.0)/(li-1||1)*.66+.19:(f+.5)/li;return[W/2+l*Math.min(W*(deita?.29:.335),330),Hh*(deita?y:mist(.09,1,y))-Hh*.045,Math.min(W*.20,Hh/li*.46,130)*(larga?1.15:1)]};
 G.el.forEach((g,i)=>{const l=i%2?1:-1,fi=Math.floor(i/2),an=(li===1?60:mist(38,122,fi/(li-1)))/57.3,RX=deita?PP[0][2]*larg*.50:PP[0][2]*larg*.5+W*.17,RY=deita?PP[0][2]*.86:PP[0][2]*.47,c1=col(i),alto=Math.min(W*.30,Hh*.27,210)*(1-fi*.13);
  const Q=[[W/2+l*Math.sin(an)*Math.min(RX,W*.40),Hh*.52-Math.cos(an)*RY,alto,l*an*18,1],[...c1,0,1],[W/2+l*W*.72,Hh*.5-Math.cos(an)*RY*1.2,alto*1.2,l*40,0],[W/2+l*W*.8,Hh*.5,alto,l*60,0]];
  const kk=suv(lim((fr-i*.035)/(1-n*.035))),q=j=>mist(Q[a][j],Q[b][j],kk),bo=1-Math.pow(1-lim((emb-i*.07)/.55),4);
  const x=mist(X,q(0),bo),y=mist(Y,q(1),bo)+Math.sin(s*1.2+i*1.3)*3*m,al=q(2)*mist(.3,1,bo),op=q(4)*lim(bo*3);
  g.e.style.transform=`translate3d(${x}px,${y}px,0) translate(-50%,-50%) rotate(${(q(3)+Math.sin(s*.8+i)*2*m).toFixed(1)}deg) scale(${al/300/Math.max(1,Math.sqrt(g.e.naturalWidth/g.e.naturalHeight||1))})`;g.e.style.opacity=op.toFixed(2);g.e.style.zIndex=u>.5?12:4;
  const v=lim((1-Math.abs(u-1)*2.6-i*.08)*2.2+.0),yt=c1[1]+c1[2]*.56,xt=c1[0];g.t.style.opacity=v.toFixed(2);g.t.style.transform=`translate3d(${xt}px,${yt+(1-v)*14}px,0) translateX(-50%)`;
  const bx=X-(-l)*PW*.5*(deita?.55:.92),by=deita?Y+(fi?1:-1)*H*.42:mist(Y,y,.55),ini=x-l*al*.42;g.l.setAttribute('d',deita?`M${mist(x,X,.18)} ${fi?y-al*.5:yt+g.t.offsetHeight+6} L${bx} ${by}`:`M${ini} ${y} L${(ini+bx)/2} ${y} L${bx} ${by}`);g.l.style.strokeDashoffset=1-v;g.l.style.opacity=v});
 // etiquetas do rotulo
 G.et.forEach((g,i)=>{const c=G.f.r[i],v=lim((1-Math.abs(u-2)*2.6-i*.12)*2),px=X+(c[1]-.5)*PW,py=Y+(c[2]-.5)*H,T=deita?[[W*.27,Hh*.19],[W*.73,Hh*.19],[W*.5,Hh*.86]][i]:[W*(larga?.26:.20),Hh*[.24,.52,.80][i]],bw=g.t.offsetWidth/2,x=Math.max(bw+8,T[0]);
  g.t.style.opacity=v.toFixed(2);g.t.style.transform=`translate3d(${x-(1-v)*24}px,${T[1]}px,0) translate(-50%,-50%)`;g.l.setAttribute('d',deita?`M${x} ${T[1]+(i<2?18:-18)} L${px} ${py}`:`M${x+bw} ${T[1]} L${(x+bw+px)/2} ${T[1]} L${px} ${py}`);g.l.style.strokeDashoffset=1-v;g.l.style.opacity=v});
 if(G.vi){const v=suv(lim(1-Math.abs(u-3)*1.25)),vh=Math.min(Hh*.86,W*(larga?.5:.72)*1.25);G.vi.style.height=vh+'px';G.vi.style.opacity=lim(v*1.6);G.vi.style.transform=`translate3d(${mist(W*1.5,W*(larga?.56:.60),v)}px,${Hh*.49}px,0) translate(-50%,-50%) perspective(1200px) rotateY(${(1-v)*-50}deg)`}
 G.img.style.zIndex=u>2.5?20:10;requestAnimationFrame(pagina)}
let pd=null;pc.addEventListener('pointerdown',e=>{if(!G)return;pd={x:e.clientX,t:performance.now()};pc.setPointerCapture(e.pointerId)});
pc.addEventListener('pointermove',e=>{if(!G)return;if(pd)G.arr=lim(-(e.clientX-pd.x)/(pc.clientWidth*.75),-1,1);else if(e.pointerType==='mouse')G.px=e.clientX/pc.clientWidth-.5});
for(const n of['pointerup','pointercancel'])pc.addEventListener(n,e=>{if(!pd||!G)return;const a=G.arr||0,rap=performance.now()-pd.t<350;pd=null;G.arr=0;if(Math.abs(a)>(rap?.06:.28))vaiCena(G.alvo+Math.sign(a))});
pg.addEventListener('keydown',e=>{if(e.key==='ArrowRight')vaiCena(G.alvo+1);if(e.key==='ArrowLeft')vaiCena(G.alvo-1)});
pg.addEventListener('close',()=>{if(G?.vi)G.vi.pause();pcam.innerHTML='';pli.innerHTML='';G=null});
const cine=t=>{if(pg.open){requestAnimationFrame(cine);return}globo(t);atos(t);filma(t);po3d(t);cristal(t);requestAnimationFrame(cine)};
addEventListener('scroll',vidro,{passive:true});
loja();evolui('ouro');rola();vidro();requestAnimationFrame(cine);requestAnimationFrame(anima);
}

// --- reflexo do filete de ouro: a luz fica parada na sala e o quadro passa por ela; no toque, segue o dedo
{const lim=v=>Math.max(0,Math.min(1,v)),vis=new Set,ob=new IntersectionObserver(l=>l.forEach(e=>e.isIntersecting?vis.add(e.target):vis.delete(e.target))),liga=()=>{vis.forEach(e=>e.isConnected||vis.delete(e));document.querySelectorAll('#grade .p,.vidro,#duelo').forEach(e=>{if(!e._s){const u=document.createElement('u');u.className='fio';u.setAttribute('aria-hidden','true');u.append(e._s=document.createElement('s'));e.append(u)}ob.observe(e)})},poe=(e,x,y)=>e._s.style.transform=`translate(${x.toFixed(0)}px,${y.toFixed(0)}px)`;let ant=-1,ped=0,dd=0;
const luz=()=>{ped=0;const h=innerHeight,L=[...vis].map(e=>[e,e.getBoundingClientRect()]);L.forEach(([e,r])=>{const k=lim((h-r.top)/(h+r.height)),v=k*2*(r.width+r.height)*.5+r.left*.35,x=v<r.width?v:r.width,y=v<r.width?0:v-r.width;poe(e,x,y)})};
liga();new MutationObserver(liga).observe(document.querySelector('#grade'),{childList:true});luz();
addEventListener('scroll',()=>{if(performance.now()<dd||Math.abs(scrollY-ant)<3||ped)return;ant=scrollY;ped=requestAnimationFrame(luz)},{passive:true});
addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;const q=e.target.closest?.('.p,.vidro,#duelo');if(!q)return;dd=performance.now()+500;const r=q.getBoundingClientRect();poe(q,e.clientX-r.left,e.clientY-r.top)},{passive:true})}
