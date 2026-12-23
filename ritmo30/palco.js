/* palco da entrada: nome cai na batida, o circulo vira porta, e cada cena entra com pancada */
(function () {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)], pl = $('#pl'), tr = $('.pl-tr'), cv = $('.pl-gf'), x = cv.getContext('2d'), RED = matchMedia('(prefers-reduced-motion: reduce)').matches, som = (n, v) => window.lrSom && lrSom(n, v), B = 60000 / 128;
  const lim = v => v < 0 ? 0 : v > 1 ? 1 : v, su = v => { v = lim(v); return v * v * (3 - 2 * v); }, fa = (a, b) => lim((V - a) / (b - a)), n1 = $('.pl-n1'), n2 = $('.pl-n2'), corpo = $('.pl-corpo'), portal = $('.pl-portal'), disco = $('.pl-disco'), anel = $('.pl-anel'), fundo = $('.pl-fundo'), giro = $('.pl-giro'), txt = $('.pl-txt'), C = $$('.pl-c'), W = $$('.pl-w b'), pe = $('.pl-pe'), F = $$('.c3 i'), RP = $$('.c4 p'), t30 = $('.pl-30'), hud = $('.pl-hud'), num = $('.pl-num'), fita = $('.pl-fita p');
  const n2l = [...n2.querySelectorAll('.pl-l')]; let antRas = 0;
  let V = 0, vel = 0, L = 1, H = 1, U = 1, CX = 0, CY = 0, R0 = 0, ped = 0, ant = 0, cena = 0, tremeu = 0, forca = 0, P = [], A = [], onda = [], tempo = 0, timers = [], vis = true; const alvo = () => Math.max(0, Math.min(5.4, -pl.getBoundingClientRect().top / H));
  if (RED) { pl.classList.add('aceso'); return; }
  function mede() { L = innerWidth; H = $('.pl-f').offsetHeight; const d = Math.min(devicePixelRatio || 1, L < 900 ? 1.5 : 1.5); cv.width = L * d; cv.height = H * d; x.setTransform(d, 0, 0, d, 0, 0); U = n1.offsetWidth; CX = L / 2; CY = 66 + U * .6; R0 = U * .46; acorda(); }
  /* pancada: treme, levanta po, solta anel e marca o pulso no grafico */
  function pancada(px, py, f, n) { tremeu = 1; forca = f; for (let i = 0; i < n; i++) { const a = Math.PI + Math.random() * Math.PI, v = (90 + Math.random() * 620) * f; P.push({ x: px + (Math.random() - .5) * L * .22 * f, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v * .75, r: .7 + Math.random() * 2.3, t: 0, d: .5 + Math.random() * .9, c: Math.random() < .45 }); } A.push({ x: px, y: py, t: 0, f }); onda.push({ t: 0, f }); acorda(); }
  const lim2 = () => { timers.forEach(clearTimeout); timers = []; }, dep = (f, t) => timers.push(setTimeout(f, t));
  /* a entrada e um gesto so: rajada passa, traz o nome junto, freia macio e a luz corre por cima */
  const FREIA = 'cubic-bezier(.13,.86,.22,1)', risca = [];
  function entra() {
    lim2(); [corpo, anel, portal, ...$$('.pl-l,.pl-l img,.pl-br u')].forEach(e => e.getAnimations().forEach(a => a.cancel()));
    const t0 = 140; som('nome'); giro.animate([{ opacity: 0 }, { opacity: 0, offset: .7 }, { opacity: 1 }], 1900); anel.animate([{ scale: '.55', opacity: 0 }, { scale: '1', opacity: 1 }], { duration: 1500, easing: FREIA }); portal.style.transformOrigin = `${CX}px ${CY}px`; portal.animate([{ opacity: 0, scale: '.55' }, { opacity: 1, scale: '1' }], { duration: 1500, easing: FREIA });
    corpo.animate([{ opacity: 0, translate: '0 9%', scale: '1.16' }, { opacity: 1, offset: .3 }, { opacity: 1, translate: '0 0', scale: '1' }], { duration: 1700, easing: FREIA, fill: 'backwards' });
    [[n1, 1, 0], [n2, -1, 170]].forEach(([n, k, at]) => {
      const l = [...n.querySelectorAll('.pl-l')], q = l.length;
      l.forEach((e, i) => {
        const o = { duration: 1050, delay: t0 + at + (k > 0 ? i * 62 : (q - 1 - i) * 30), fill: 'backwards' };
        e.animate([{ transform: `translate3d(${k * L * 1.25}px,0,0)` }, { transform: 'none' }], { ...o, easing: FREIA });
        e.firstChild.animate([{ opacity: 1 }, { opacity: 1, offset: .10 }, { opacity: 0, offset: .46 }, { opacity: 0 }], o);
        e.lastChild.animate([{ opacity: 0 }, { opacity: 0, offset: .08 }, { opacity: 1, offset: .36 }, { opacity: 1 }], o);
      });
      n.querySelector('u').animate([{ transform: 'translateX(-20%)' }, { transform: 'translateX(400%)' }], { duration: 1100, delay: t0 + 1080 + at, easing: 'cubic-bezier(.45,0,.3,1)' });
    });
    for (let i = 0; i < 26; i++) risca.push({ t: -i * .012 - .05, k: i % 3 ? 1 : -1, y: n1.offsetTop + (n2.offsetTop + n2.offsetHeight - n1.offsetTop) * Math.random(), c: L * (.25 + Math.random() * .7), g: .6 + Math.random() * 2.6, v: 1.5 + Math.random() * 1.3 });
    acorda(); dep(() => pl.classList.add('aceso'), 1500);
  }
  const bate = (e) => e.animate([{ opacity: 0, transform: 'scale(2.7) skewX(-16deg)', easing: 'cubic-bezier(.6,0,1,.7)' }, { opacity: 1, transform: 'scale(.93) skewX(5deg)', offset: .42 }, { opacity: 1, transform: 'scale(1.03)', offset: .66 }, { opacity: 1, transform: 'none' }], { duration: 400, fill: 'forwards' });
  function troca(n) {
    const antes = cena; cena = n; lim2(); C.forEach((c, i) => c.classList.toggle('on', i + 1 === Math.max(1, n))); W.forEach((w, i) => { if (i + 1 !== n) w.getAnimations().forEach(a => a.cancel()); }); hud.classList.toggle('on', n > 0); num.textContent = Math.max(1, n) + '/4'; if (n > 0) pl.classList.add('aceso');
    if (n === 1) { bate(W[0]); dep(() => { pancada(CX, H * .7, .8, 40); som('pisada', 1); }, 165); }
    if (n === 2) { som('vento'); pe.animate([{ transform: 'translateY(-120%) rotate(-10deg)', easing: 'cubic-bezier(.6,0,1,.75)' }, { transform: 'none', offset: .5, easing: 'ease-out' }, { transform: 'translateY(1.1%)', offset: .62 }, { transform: 'none' }], { duration: 620, fill: 'forwards' }); dep(() => { const b = $('.pl-foto').getBoundingClientRect(), g = $('.pl-f').getBoundingClientRect(); pancada(Math.min(L * .9, b.left + b.width * .60), Math.min(H * .86, b.top - g.top + b.height * .715), 1.35, 110); som('pisada', 1.189); bate(W[1]); }, 310); }
    if (n === 3) { som('vento'); F.forEach((f, i) => f.animate([{ transform: `translateY(${i % 2 ? -103 : 103}%)`, easing: 'cubic-bezier(.6,0,1,.8)' }, { transform: `translateY(${i % 2 ? 2.2 : -2.2}%)`, offset: .72 }, { transform: 'none' }], { duration: 330, delay: i * 38, fill: 'both' })); dep(() => { pancada(CX, H * .55, 1.2, 90); som('pisada', 1.335); bate(W[2]); }, 390); }
    if (n === 4 && antes !== 5) { pancada(CX, H * .5, .9, 30); som('pisada', 1.5); }
    if (n === 5) { som('acende'); }
  }
  window.plNivel = () => V > .45 && V < 5.4 ? 2 : 0;
  function pinta(d) {
    x.clearRect(0, 0, L, H); let vivo = false;
    A = A.filter(a => (a.t += d) < .7); A.forEach(a => { const k = a.t / .7, r = (1 - Math.pow(1 - k, 3)) * L * (.3 + .5 * a.f); x.strokeStyle = `rgba(190,255,140,${(1 - k) * .8})`; x.lineWidth = 1 + 7 * (1 - k) * a.f; x.beginPath(); x.ellipse(a.x, a.y, r, r * .26, 0, 0, 7); x.stroke(); });
    P = P.filter(p => (p.t += d) < p.d); P.forEach(p => { p.vy += 780 * d; p.vx *= 1 - 1.9 * d; p.x += p.vx * d; p.y += p.vy * d; const k = 1 - p.t / p.d; x.strokeStyle = p.c ? `rgba(166,255,100,${k})` : `rgba(226,234,222,${k * .75})`; x.lineWidth = p.r; x.lineCap = 'round'; x.beginPath(); x.moveTo(p.x, p.y); x.lineTo(p.x - p.vx * .018, p.y - p.vy * .018); x.stroke(); });
    for (let i = risca.length; i--;) { const o = risca[i]; if ((o.t += d) > 1.1) { risca.splice(i, 1); continue; } if (o.t < 0) continue; const h = o.k > 0 ? L + o.c - o.t * o.v * (L + o.c) * 1.6 : -o.c + o.t * o.v * (L + o.c) * 1.6, g = x.createLinearGradient(h, 0, h + o.k * o.c, 0); g.addColorStop(0, 'rgba(226,255,204,.85)'); g.addColorStop(1, 'rgba(80,240,70,0)'); x.fillStyle = g; x.fillRect(Math.min(h, h + o.k * o.c), o.y, o.c, o.g); }
    /* pulso: linha que so salta quando alguma coisa bate */
    onda = onda.filter(o => (o.t += d) < 1.5); const gv = V > .5 && V < 5 ? 1 : 0; if (gv) { const y0 = H - 82, a = lim((V - .5) * 4) * lim((5 - V) * 4); x.strokeStyle = `rgba(166,245,107,${.85 * a})`; x.lineWidth = 2; x.lineJoin = 'round'; x.beginPath(); for (let i = 0; i <= L; i += 3) { let y = 0; onda.forEach(o => { const c = L * (.08 + o.t * .95), q = (i - c) / 13; y += (Math.exp(-q * q) * -58 + Math.exp(-(q - 2.1) * (q - 2.1)) * 30 + Math.exp(-(q + 2.2) * (q + 2.2)) * 12) * o.f * (1 - o.t / 1.5); }); i ? x.lineTo(i, y0 + y) : x.moveTo(i, y0 + y); } x.stroke(); }
    if (tremeu > .01) { tremeu *= Math.exp(-d * 7.5); tempo += d; const q = tremeu * tremeu * forca; tr.style.transform = `translate(${Math.sin(tempo * 71) * 13 * q}px,${Math.cos(tempo * 88) * 17 * q}px) rotate(${Math.sin(tempo * 63) * .55 * q}deg)`; vivo = true; } else if (tremeu) { tremeu = 0; tr.style.transform = ''; }
    return vivo || A.length || P.length || onda.length || risca.length;
  }
  function quadro(t) {
    ped = 0; const d = Math.max(0, Math.min(.04, (t - ant) / 1000 || .016)); ant = t; const al = alvo(), v0 = V; V += (al - V) * (1 - Math.exp(-d * 11)); if (Math.abs(al - V) < .0006) V = al; vel = (V - v0) / d;
    const n = V < .78 ? 0 : V < 1.72 ? 1 : V < 2.72 ? 2 : V < 3.72 ? 3 : V < 4.72 ? 4 : 5; if (n !== cena) troca(n);
    const s = fa(.06, .85), e = su(s), so = lim(1 - fa(.05, .42)), heroi = V < .98; $('#lr-entrada').style.visibility = heroi ? '' : 'hidden'; if (heroi) { txt.style.opacity = so; txt.style.transform = `translateY(${-60 * (1 - so)}px)`; txt.style.pointerEvents = so < .3 ? 'none' : ''; n1.style.transform = `translate(-50%,${-e * H * .62}px) scale(${1 + e * .9})`; n2.style.transform = `translate(calc(-50% + ${-Math.pow(s, 1.6) * L * 1.7}px),0) skewX(${lim(Math.abs(vel) / 3) * -9}deg)`; const ras = lim(s * 2.2 - .15); if (ras !== antRas) { antRas = ras; n2l.forEach(e => { e.firstChild.style.opacity = ras; e.lastChild.style.opacity = 1 - ras; }); } corpo.style.transform = `translateY(${e * H * .42}px) scale(${1 + Math.pow(s, 1.7) * 2.1})`; corpo.style.opacity = 1 - fa(.6, .95); }
    fundo.style.transform = `translateX(${-V * L * .75 - L * .08}px)`;
    const mx = Math.hypot(Math.max(CX, L - CX), Math.max(CY, H - CY)) + 30, f = fa(4.72, 5.22), r = V < 1 ? R0 + (mx - R0) * Math.pow(fa(.1, .92), 1.9) : f ? mx + (Math.min(L * .39, H * .33) - mx) * su(f) : 1e4, cy = f ? CY + (H / 2 - CY) * su(f) : CY; portal.style.clipPath = r > 9e3 ? 'none' : `circle(${r.toFixed(1)}px at ${CX}px ${cy.toFixed(1)}px)`;
    giro.style.opacity = V < 1 ? 1 - fa(.02, .16) : 0; anel.style.visibility = r > 9e3 ? 'hidden' : ''; anel.style.transform = r > 9e3 ? '' : `translateY(${cy - CY}px) scale(${r / R0})`; disco.style.transformOrigin = `${CX}px ${CY}px`; disco.style.transform = `translateY(${(cy - CY).toFixed(1)}px) scale(${Math.min(7, r / R0).toFixed(3)})`; disco.style.opacity = V < 1 ? 1 - su(fa(.14, .62)) : su(f) * .92; C[0].firstChild.style.transform = `scale(${1.42 - .3 * fa(.1, 1.9)})`; $('.pl-foto').style.scale = 1 + .10 * fa(1.72, 2.72);
    if (V > 3.6) RP.forEach((p, i) => { const k = i % 2 ? 1 : -1; p.style.transform = `translateX(${(k > 0 ? -L * 1.5 : -L * .1) + k * (V - 3.6) * L * .85}px) skewX(${Math.max(-10, Math.min(10, -vel * 3 * k))}deg)`; });
    t30.style.opacity = su((f - .12) / .3); t30.lastChild.style.opacity = su((f - .75) / .25); t30.style.visibility = f > .1 ? 'visible' : 'hidden'; t30.firstChild.style.transform = `translateX(-2%) scale(${2.3 - 1.3 * su((f - .1) / .9)})`; if (f) hud.classList.remove('on');
    pl.classList.toggle('pl-fora', (V > 1 && !f) || V > 5.38);
    const vivo = pinta(d); if (V !== al || vivo) pede();
  }
  function pede() { if (!ped) ped = requestAnimationFrame(quadro); } function acorda() { if (!ped) ant = performance.now(); pede(); }
  addEventListener('scroll', () => { if (pl.getBoundingClientRect().bottom > -50 || V < 5.39) acorda(); const b = fita.getBoundingClientRect(); if (b.top < innerHeight + 100 && b.bottom > -100) fita.style.transform = `translateX(${(b.top / innerHeight - 1) * innerWidth * .55}px)`; }, { passive: true });
  addEventListener('resize', mede); mede(); V = alvo(); window.PL = { v: () => V, cena: () => cena, entra };
  const im = $$('.pl-l img,.pl-corpo'); n1.style.visibility = n2.style.visibility = corpo.style.visibility = 'hidden'; const vai = () => { n1.style.visibility = n2.style.visibility = corpo.style.visibility = ''; if (V < .3) entra(); else pl.classList.add('aceso'); }; Promise.race([Promise.all(im.map(i => i.decode().catch(() => { }))), new Promise(o => setTimeout(o, 3500))]).then(vai);
  addEventListener('lr-som', () => { if (V < .3) setTimeout(entra, 200); });
})();
