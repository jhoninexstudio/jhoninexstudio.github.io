/* Ritmo 30 · site do personal · @dt para @nex
   Só mexa neste topo. */

/* Imagens: ponha o caminho do arquivo em src (mesma pasta ou subpasta).
   Vazio = vaga cinza com o nome. */
const IMAGENS = {
  'foto-luan':       { src: 'perfil-luan.webp', alt: 'Retrato ilustrativo de Luan, criado por IA para a prévia' },   // 1:1, foto real de perfil
  'foto-capa':       { src: 'capa-luan.webp', alt: 'Imagem ilustrativa de Luan com o pé no step e círculo de luz verde, criada por IA para a prévia' },        // 9:16
  'foto-presencial': { src: 'presencial.webp', alt: 'Mãos do treinador ajustando a pegada na barra' }, // 4:5
  'foto-step':       { src: 'step.webp', alt: 'Tênis preto pisando no step' },                       // 4:5
  'foto-online':     { src: 'online.webp', alt: 'Celular na mão com o treino do dia aberto' }               // 4:5
};

/* Contato: vazio = a página mostra [CONFIRMAR]. */
const CONTATO = {
  instagram: '', // só o usuário, sem @. O botão abre o direct.
  cref: '',      // número do CREF
  local: ''      // onde é o presencial
};

const BPM = 128;           // batidas por minuto
const NOME_CURTO = 'Luan'; // quem recebe a mensagem

/* ------------------------------------------------------------------ */
(function () {
  'use strict';
  const doc = document.documentElement;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.prototype.slice.call((r || document).querySelectorAll(s));
  const quieto = window.matchMedia('(prefers-reduced-motion: reduce)');
  const altoBastante = window.matchMedia('(min-height: 700px)');
  doc.classList.add('lr-js');
  doc.style.setProperty('--lr-batida', (60 / BPM).toFixed(5) + 's');

  /* imagens */
  Object.keys(IMAGENS).forEach(function (k) {
    const im = IMAGENS[k];
    $$('[data-lr-vaga="' + k + '"]').forEach(function (vaga) {
      if (!im || !im.src) return;
      const img = new Image();
      img.alt = im.alt || '';
      img.decoding = 'async';
      if (k !== 'foto-capa') img.loading = 'lazy';
      img.onload = function () { vaga.classList.add('lr-com-foto'); };
      img.onerror = function () { img.remove(); };
      img.src = im.src;
      vaga.appendChild(img);
    });
  });

  /* contato */
  const usuario = String(CONTATO.instagram || '').replace(/^@/, '').trim();
  $$('[data-lr-contato]').forEach(function (el) {
    const k = el.getAttribute('data-lr-contato');
    const v = String(CONTATO[k] || '').trim();
    if (k === 'instagram') el.textContent = v ? '' : 'em breve';
    else el.textContent = v || 'em breve';
  });
  const direct = $('#lr-direct');
  if (usuario) {
    direct.href = 'https://ig.me/m/' + encodeURIComponent(usuario);
    direct.target = '_blank';
    direct.rel = 'noopener';
    direct.removeAttribute('aria-disabled');
    direct.firstChild.textContent = 'Abrir o direct';
  } else {
    direct.addEventListener('click', function (e) { e.preventDefault(); });
  }

  /* batida */
  const botaoParar = $('#lr-parar');
  let guardado = null;
  try { guardado = localStorage.getItem('lr-batida'); } catch (e) { /* sem armazenamento */ }
  function batida(liga, salvar) {
    doc.classList.toggle('lr-batendo', liga);
    botaoParar.setAttribute('aria-pressed', liga ? 'false' : 'true');
    $('.lr-parar-t', botaoParar).textContent = liga ? 'Parar batida' : 'Ligar batida';
    if (salvar) { try { localStorage.setItem('lr-batida', liga ? 'on' : 'off'); } catch (e) { /* ok */ } }
  }
  batida(guardado ? guardado === 'on' : !quieto.matches, false);
  botaoParar.addEventListener('click', function () {
    batida(!doc.classList.contains('lr-batendo'), true);
  });

  /* cartões: um aberto por vez */
  const cartoes = $$('.lr-cartao');
  function abre(c, sim) {
    const b = $('.lr-cartao-b', c);
    const p = $('.lr-cartao-p', c);
    b.setAttribute('aria-expanded', sim ? 'true' : 'false');
    p.hidden = !sim;
    c.classList.toggle('lr-aberto', sim);
  }
  cartoes.forEach(function (c) {
    abre(c, $('.lr-cartao-b', c).getAttribute('aria-expanded') === 'true');
    $('.lr-cartao-b', c).addEventListener('click', function () {
      const ja = c.classList.contains('lr-aberto');
      cartoes.forEach(function (o) { abre(o, o === c && !ja); });
    });
  });
  $$('.lr-escolhe').forEach(function (b) {
    b.addEventListener('click', function () {
      const r = $('#lr-o-' + b.getAttribute('data-lr-onde'));
      if (r) { r.checked = true; monta(); }
      const alvo = $('#lr-monte');
      alvo.scrollIntoView({ behavior: quieto.matches ? 'auto' : 'smooth', block: 'start' });
      alvo.focus({ preventScroll: true });
    });
  });

  /* 30 quadradinhos */
  const qs = [];
  $$('.lr-qs').forEach(function (linha) {
    const n = parseInt(linha.getAttribute('data-lr-qs'), 10) || 7;
    for (let i = 0; i < n; i++) {
      const q = document.createElement('span');
      q.className = 'lr-q';
      linha.appendChild(q);
      qs.push(q);
    }
  });
  const contador = $('.lr-contador-n');

  /* escada */
  const como = $('#lr-como');
  const blocos = $$('.lr-bloco');
  const passos = $$('.lr-passo');
  function rolaEscada() { return !quieto.matches && altoBastante.matches; }
  function modoEscada() { doc.classList.toggle('lr-escada-rola', rolaEscada()); }
  modoEscada();

  /* degraus */
  const degraus = $$('[data-lr-degrau]');
  const mini = $$('.lr-mini i');
  const numero = $('#lr-degrau-n');

  function limita(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  let pedido = false;
  function quadro() {
    pedido = false;
    const H = window.innerHeight;

    /* degrau atual */
    let atual = 0;
    degraus.forEach(function (d, i) { if (d.getBoundingClientRect().top <= H * 0.45) atual = i; });
    degraus.forEach(function (d, i) { d.classList.toggle('lr-aqui', i === atual); });
    mini.forEach(function (m, i) { m.classList.toggle('lr-on', i <= atual); });
    numero.textContent = String(atual + 1);

    /* ritmo 30: acende conforme rola */
    let acesos = qs.length;
    if (!quieto.matches) {
      const r = $('.lr-dias').getBoundingClientRect();
      const p = limita((H * 0.9 - r.top) / (r.height + H * 0.35));
      acesos = Math.round(p * qs.length);
    }
    qs.forEach(function (q, i) { q.classList.toggle('lr-on', i < acesos); });
    contador.textContent = String(acesos);

    /* escada: cada degrau cai no lugar; termina inteira na tela */
    let pe = 1;
    if (rolaEscada()) {
      const r = como.getBoundingClientRect();
      pe = limita(-r.top / Math.max(1, r.height - H));
    }
    blocos.forEach(function (b, i) {
      const local = limita((pe - i * 0.18) / 0.2);
      b.style.setProperty('--lr-p', local.toFixed(3));
      passos[i].classList.toggle('lr-on', local >= 1);
    });
  }
  function pede() { if (!pedido) { pedido = true; requestAnimationFrame(quadro); } }
  window.addEventListener('scroll', pede, { passive: true });
  window.addEventListener('resize', function () { modoEscada(); pede(); });
  function mudou(m, f) { if (m.addEventListener) m.addEventListener('change', f); else m.addListener(f); }
  mudou(quieto, function () { modoEscada(); pede(); });
  mudou(altoBastante, function () { modoEscada(); pede(); });
  quadro();

  /* monte seu ritmo */
  const form = $('#lr-form');
  const msg = $('#lr-msg');
  const status = $('#lr-copia-status');
  function lista(itens) {
    if (itens.length < 2) return itens.join('');
    return itens.slice(0, -1).join(', ') + ' e ' + itens[itens.length - 1];
  }
  function texto() {
    const d = form.querySelector('input[name="lr-dias"]:checked');
    const o = form.querySelector('input[name="lr-onde"]:checked');
    const q = $$('input[name="lr-quer"]:checked', form).map(function (i) { return i.value; });
    const partes = [];
    if (d) partes.push('Posso treinar ' + d.value + ' dias por semana.');
    if (o) partes.push(o.value === 'step' ? 'Quero as aulas de step.' : 'Quero o treino ' + o.value + '.');
    if (q.length) partes.push('Quero ' + lista(q) + '.');
    const meio = partes.length ? ' ' + partes.join(' ') : ' Quero entrar no ritmo.';
    return 'RITMO\nOi, ' + NOME_CURTO + '! Vi sua página.' + meio + ' Como a gente começa?';
  }
  function monta() { msg.textContent = texto(); status.textContent = ''; }
  form.addEventListener('change', monta);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  monta();

  function copiaVelho(t) {
    const area = document.createElement('textarea');
    area.value = t;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    area.remove();
    return ok;
  }
  function avisa(ok) {
    status.textContent = ok
      ? 'Mensagem copiada. Agora é só colar no direct.'
      : 'Não deu para copiar sozinho. Segure o dedo na mensagem e copie.';
  }
  $('#lr-copiar').addEventListener('click', function () {
    const t = texto();
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(t).then(function () { avisa(true); }, function () { avisa(copiaVelho(t)); });
    } else {
      avisa(copiaVelho(t));
    }
  });
})();

/* acabamento @nex: profundidade na rolagem (so transform, para com menos movimento) */
(function(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;var e=document.getElementById('lr-entrada'),f=[].slice.call(document.querySelectorAll('.lr-fundo')),a=0;
function v(){a=0;var h=innerHeight,y=scrollY;if(y<h*1.2)e.style.setProperty('--rol',Math.min(1,y/h).toFixed(4));f.forEach(function(x){var r=x.getBoundingClientRect();if(r.bottom>0&&r.top<h)x.style.setProperty('--p',((h-r.top)/(h+r.height)).toFixed(4));});}
addEventListener('scroll',function(){if(!a)a=requestAnimationFrame(v);},{passive:true});addEventListener('resize',v);v();})();

/* pele de vidro @nex: gota que desliza, anel dos 30 dias, chegada na tela */
(function(){var $=function(s,r){return[].slice.call((r||document).querySelectorAll(s))},q=matchMedia('(prefers-reduced-motion: reduce)').matches;
function gota(g,a){if(!a){g.style.opacity=0;return}g.style.width=a.offsetWidth+'px';g.style.transform='translateX('+a.offsetLeft+'px)';g.style.opacity=1}
var M=document.querySelector('.lr-menu'),L=$('a',M),alvo=L.map(function(a){return document.querySelector(a.getAttribute('href'))}),pe=0;
function menu(){pe=0;var n=-1,h=innerHeight*.5;alvo.forEach(function(s,i){if(s.getBoundingClientRect().top<h)n=i});L.forEach(function(a,i){i===n?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current')});gota(M.querySelector('.lr-gota'),L[n]);
 var c=document.querySelector('.lr-contador-n');c.style.setProperty('--n',(parseInt(c.textContent,10)||0)/30)}
addEventListener('scroll',function(){if(!pe)pe=requestAnimationFrame(function(){requestAnimationFrame(menu)})},{passive:true});
function segs(){$('.lr-seg').forEach(function(s){var c=s.querySelector('input:checked');gota(s.querySelector('.lr-gota'),c&&c.nextElementSibling)})}
document.addEventListener('change',segs);document.addEventListener('click',function(){setTimeout(segs,0)});addEventListener('resize',function(){menu();segs()});(document.fonts&&document.fonts.ready||Promise.resolve()).then(function(){menu();segs()});
if(q||!('IntersectionObserver'in window))return;document.documentElement.classList.add('lr-anda');
var A=$('.lr-degrau:not(.lr-entrada):not(.lr-como) > :not(.lr-fundo):not(.lr-cartoes):not(.lr-form):not(.lr-faq),.lr-cartao,.lr-form > *,.lr-faq > *,.lr-perfil-c');
A.forEach(function(e){e.classList.add('chega');e.style.setProperty('--at',Math.min(4,[].indexOf.call(e.parentNode.children,e)))});
var o=new IntersectionObserver(function(l){l.forEach(function(x){if(x.isIntersecting){x.target.classList.add('ja');o.unobserve(x.target)}})},{rootMargin:'0px 0px -7% 0px'});A.forEach(function(e){o.observe(e)});
})();
