/* som do Ritmo 30: comeca desligado. A musica abre conforme a pessoa sobe os degraus da pagina, e cada batida curta tem uma causa na tela */
(function () {
  'use strict'; const A = window.AudioContext || window.webkitAudioContext, bar = document.querySelector('.lr-barra'), D = document.documentElement; if (!A || !bar) return;
  const b = document.createElement('button'); b.type = 'button'; b.className = 'lr-som'; b.setAttribute('aria-pressed', 'false'); b.innerHTML = '<i aria-hidden="true"><u></u><u></u><u></u><u></u></i><span>Som</span>'; bar.appendChild(b);
  let c, mestre, lp, mg, fx, ru, on = false, tocando = null, t0 = 0, pediu = false; const BT = 60 / 128, ABRE = [5200, 6500, 15000, 9000, 6000, 4000], VOL = [.72, .66, .56, .56, .6, .64];
  function motor() {
    c = new A(); mestre = c.createGain(); mestre.gain.value = 0; const k = c.createDynamicsCompressor(); k.threshold.value = -9; k.ratio.value = 6; k.attack.value = .004; k.release.value = .16; mestre.connect(k); k.connect(c.destination);
    lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = .7; lp.frequency.value = 5200; mg = c.createGain(); mg.gain.value = .7; lp.connect(mg); mg.connect(mestre); fx = c.createGain(); fx.gain.value = .85; fx.connect(mestre);
    ru = c.createBuffer(1, c.sampleRate, c.sampleRate); const q = ru.getChannelData(0); for (let i = 0; i < q.length; i++)q[i] = Math.random() * 2 - 1;
  }
  const env = (t, v, d) => { const g = c.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + .003); g.gain.exponentialRampToValueAtTime(.0001, t + d); g.connect(fx); return g; };
  function nota(f, t, v, d, tipo) { const o = c.createOscillator(); o.type = tipo || 'sine'; o.frequency.value = f; o.connect(env(t, v, d)); o.start(t); o.stop(t + d + .05); return o; }
  function sopro(t, v, d, f, Q) { const s = c.createBufferSource(), z = c.createBiquadFilter(); s.buffer = ru; z.type = 'bandpass'; z.frequency.value = f; z.Q.value = Q || 1; s.connect(z); z.connect(env(t, v, d)); s.start(t, Math.random() * .5); s.stop(t + d + .05); }
  /* sem notinha: so ar, grave e estalo. O vento e gravado (zun.js), os graves nascem aqui */
  const grave = (a, b, v, d) => { const t = c.currentTime + .004, o = nota(a, t, v, d); o.frequency.exponentialRampToValueAtTime(b, t + d * .55); };
  let zuns = []; function zun(i, v, r, de) { if (!zuns[i]) return; const s = c.createBufferSource(), g = c.createGain(); s.buffer = zuns[i]; s.playbackRate.value = r; g.gain.value = v; s.connect(g); g.connect(fx); s.start(c.currentTime, de || 0); }
  const S = {
    nome() { zun(1, 1.5, 1, .3); zun(0, .9, .82, .1); setTimeout(() => on && zun(0, .7, 1.05, .12), 260); },
    acende() { zun(0, .5, .7, .1); },
    pisada() { const t = c.currentTime + .003; grave(140, 34, .95, .55); sopro(t, .8, .07, 1500, .6); sopro(t + .01, .34, .45, 380, .7); },
    vento() { zun(0, 1.2, 1.25, .12); },
    degrau() { grave(120, 44, .7, .34); sopro(c.currentTime + .004, .4, .06, 900, .7); },
    dia() { sopro(c.currentTime + .004, .16, .035, 6500, 1.6); },
    toque() { sopro(c.currentTime + .004, .22, .03, 2400, 1.2); },
    pronto() { zun(0, .7, 1.1, .12); grave(95, 45, .4, .3); }
  };
  window.lrSom = (n, v) => { if (on && c && c.state === 'running' && !document.hidden) S[n](v); };
  function reserva() { return new Promise((o, e) => { const s = document.createElement('script'); s.src = 'trilha.js'; s.onerror = e; s.onload = () => { const t = atob(window.lrMp3), u = new Uint8Array(t.length); for (let i = 0; i < t.length; i++)u[i] = t.charCodeAt(i); window.lrMp3 = null; o(u.buffer); }; document.head.appendChild(s); }); }
  function toca(buf) { tocando = c.createBufferSource(); tocando.buffer = buf; tocando.loop = true; tocando.loopStart = 1; tocando.loopEnd = 31; tocando.connect(lp); t0 = c.currentTime + .05; tocando.start(t0, 1); setTimeout(casa, 90); }
  /* a luz da pagina pulsa junto com o bumbo */
  function casa() { if (!tocando || !document.getAnimations) return; const f = ((c.currentTime - (c.outputLatency || 0) - t0) % BT + BT) % BT * 1000; document.getAnimations().forEach(a => { const n = a.animationName || ''; if (/^lr-?bat/i.test(n)) a.currentTime = f + BT * 1000; }); }
  const mostra = () => { b.setAttribute('aria-pressed', on); b.lastChild.textContent = on && c.state !== 'running' ? 'Toque' : 'Som'; };
  let nv = -1; function nivel() { const d = document.querySelectorAll('[data-lr-degrau]'); let i = 0; d.forEach((x, k) => { if (x.classList.contains('lr-aqui')) i = k; }); if (!i && window.plNivel) i = window.plNivel(); if (i !== nv && c) { nv = i; lp.frequency.cancelScheduledValues(0); lp.frequency.setTargetAtTime(ABRE[i], c.currentTime, .5); mg.gain.setTargetAtTime(VOL[i], c.currentTime, .5); } }
  b.addEventListener('click', () => {
    if (!c) { try { motor(); c.onstatechange = mostra; } catch (e) { b.remove(); return; } } on = !on;
    if (on) { c.resume(); mestre.gain.cancelScheduledValues(0); mestre.gain.setTargetAtTime(1, c.currentTime, .04); nv = -1; nivel(); if (!pediu) { pediu = true; Promise.all((window.lrZun || []).map(z => c.decodeAudioData(Uint8Array.from(atob(z), k => k.charCodeAt(0)).buffer))).then(z => { zuns = z; window.dispatchEvent(new Event('lr-som')); }); fetch('trilha.mp3').then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).catch(reserva).then(a => new Promise((o, e) => c.decodeAudioData(a, o, e))).then(toca).catch(() => { pediu = false; }); } else { setTimeout(casa, 200); window.dispatchEvent(new Event('lr-som')); } }
    else { mestre.gain.setTargetAtTime(0, c.currentTime, .06); setTimeout(() => { if (!on) c.suspend(); }, 400); } mostra();
  });
  const solta = () => { if (on && c.state !== 'running') c.resume(); };['touchend', 'pointerup', 'keydown'].forEach(n => addEventListener(n, solta, { passive: true, capture: true }));
  document.addEventListener('visibilitychange', () => { if (on) document.hidden ? c.suspend() : c.resume(); });
  addEventListener('scroll', () => { if (on) nivel(); }, { passive: true });
  document.addEventListener('click', e => { if (on && !e.target.closest('.lr-som,#lr-copiar') && e.target.closest('a,button,label')) lrSom('toque'); });
  /* degraus que caem no lugar e dias que acendem */
  const ps = [...document.querySelectorAll('.lr-passo')], qs = [...document.querySelectorAll('.lr-q')], M = new MutationObserver(l => { let di = 0; l.forEach(m => { const el = m.target, a = el.classList.contains('lr-on'), antes = / ?lr-on/.test(m.oldValue || ''); if (!a || antes) return; const i = ps.indexOf(el); if (i >= 0) lrSom('degrau', i); else di = Math.max(di, qs.indexOf(el) + 1); }); if (di) lrSom('dia', di); }); ps.concat(qs).forEach(e => M.observe(e, { attributes: true, attributeFilter: ['class'], attributeOldValue: true }));
  const cs = document.getElementById('lr-copia-status'); if (cs) new MutationObserver(() => { if (cs.textContent.startsWith('Mensagem copiada')) lrSom('pronto'); }).observe(cs, { childList: true });
})();
