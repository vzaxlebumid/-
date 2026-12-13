const App = (() => {
  const app = document.getElementById('app'), $ = s => document.querySelector(s);
  function refreshHud() { const s = Store.get(), [a, b] = Store.lvlRange(); $('#lvl').textContent = `УР.${Store.level()} · ${s.xp} XP · серия ${s.streak}`; $('#xpbar').style.width = ((s.xp - a) / (b - a) * 100) + '%'; $('#mute').textContent = Sfx.muted ? 'ЗВУК: ВЫКЛ' : 'ЗВУК: ВКЛ'; $('#mus').textContent = Sfx.musicOn ? 'МУЗЫКА: ВКЛ' : 'МУЗЫКА: ВЫКЛ'; }
  function toast(a) { Sfx.play('ach'); const t = $('#toast'); t.textContent = '★ ' + a.name; t.style.display = 'block'; setTimeout(() => t.style.display = 'none', 2600); }
  const screens = {
    menu() { app.innerHTML = `<h1>ELECTRO LAB</h1><div class="sub">Интерактивная лаборатория электрических явлений</div><nav class="menu">
      ${[['theory', 'НАЧАТЬ ОБУЧЕНИЕ'], ['theory', 'ТЕОРИЯ'], ['practice', 'ТРЕНАЖЁР'], ['lab', 'ЛАБОРАТОРИЯ'], ['ach', 'ДОСТИЖЕНИЯ']].map(([s, n]) => `<button class="px" data-go="${s}">${n}</button>`).join('')}</nav>`; },
    theory(i = 0) { const ch = THEORY[i];
      app.innerHTML = `<div class="row">${THEORY.map((c, k) => `<button class="px ${k === i ? 'on' : ''}" data-ch="${k}">ГЛАВА ${k + 1}</button>`).join('')}</div><div class="panel"><h2>${ch.title}</h2></div>` +
        ch.cards.map(c => `<div class="panel"><h2>${c.h}</h2><p>${c.p}</p>${c.f ? `<div class="f">${c.f}</div><p><b>Символы:</b> ${c.sym}</p><p><b>Пример:</b> ${c.ex}</p><p><b>Смысл:</b> ${c.ph}</p>` : ''}</div>`).join('') +
        `<button class="px" id="read">ГЛАВА ПРОЧИТАНА (+20 XP)</button>`;
      app.querySelectorAll('[data-ch]').forEach(b => b.onclick = () => { Sfx.init(); wipe(() => screens.theory(+b.dataset.ch), 'blinds'); });
      $('#read').onclick = () => { Sfx.play('ok'); Store.markRead(i); refreshHud(); }; },
    practice() { Practice.mount(app); },
    lab() { Lab.mount(app); },
    ach() { const s = Store.get(); app.innerHTML = `<div class="panel"><h2>ДОСТИЖЕНИЯ</h2><p>Решено верно: ${s.correct} из ${s.done} · лучшая серия: ${s.best}</p>${ACH.map(a => `<p class="ach ${s.ach.includes(a.id) ? 'got' : ''}">★ ${a.name} — ${a.d}</p>`).join('')}</div>`; }
  };
  let busy = false;
  const SND = { zap: 'zap', blinds: 'blind', crt: 'crt', iris: 'pulse', dissolve: 'dis' }, KIND = { menu: 'zap', theory: 'blinds', lab: 'crt', practice: 'dissolve', ach: 'iris' };
  function wipe(fn, kind = 'zap') {
    if (busy || matchMedia('(prefers-reduced-motion: reduce)').matches) return fn();
    busy = true; const w = $('#wipe'); Sfx.play(SND[kind]);
    if (kind === 'dissolve') return dissolve(w, fn);
    w.className = 'go k-' + kind; setTimeout(fn, 380); setTimeout(() => { w.className = ''; busy = false; }, 780);
  }
  function dissolve(w, fn) { // pixel mosaic fills the screen in random order, then clears
    const c = $('#wcv'), x = c.getContext('2d'), s = 24; c.width = innerWidth; c.height = innerHeight; w.className = 'go k-dissolve';
    const cols = Math.ceil(c.width / s), n = cols * Math.ceil(c.height / s), order = [...Array(n).keys()].sort(() => Math.random() - .5), t0 = performance.now(); let filled = 0, cleared = 0, swapped = false;
    const col = i => i % 29 === 0 ? '#ffd75e' : ['#1d2a30', '#22323a', '#2c3a40'][i % 3];
    (function step(now) {
      const p = Math.min((now - t0) / 720, 1), fillTo = Math.floor(Math.min(p * 2, 1) * n), clearTo = Math.floor(Math.max(p * 2 - 1, 0) * n);
      for (; filled < fillTo; filled++) { const i = order[filled]; x.fillStyle = col(i); x.fillRect((i % cols) * s, (i / cols | 0) * s, s, s); }
      if (p >= .5 && !swapped) { swapped = true; fn(); }
      for (; cleared < clearTo; cleared++) { const i = order[cleared]; x.clearRect((i % cols) * s, (i / cols | 0) * s, s, s); }
      if (p < 1) requestAnimationFrame(step); else { x.clearRect(0, 0, c.width, c.height); w.className = ''; busy = false; }
    })(performance.now());
  }
  function show(n, instant) { const sw = () => { document.body.classList.toggle('menu', n === 'menu'); screens[n](); window.scrollTo(0, 0); Sfx.setMood(n); }; instant ? sw() : wipe(sw, KIND[n]); }
  function go(n) { Sfx.init(); show(n); }
  document.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; Sfx.init(); if (b.dataset.go) go(b.dataset.go); else if (!b.classList.contains('opt')) Sfx.play('click'); });
  document.addEventListener('mouseover', e => { if (e.target.closest && e.target.closest('.px')) Sfx.play('hover', 60); });
  $('#home').onclick = () => show('menu');
  $('#mute').onclick = () => { Sfx.init(); Sfx.toggleMute(); refreshHud(); };
  $('#mus').onclick = () => { Sfx.init(); Sfx.toggleMusic(); refreshHud(); };
  $('#mvol').value = Sfx.musicVol * 100; $('#mvol').oninput = e => { Sfx.init(); Sfx.setMusicVol(e.target.value / 100); };
  $('#vol').value = Sfx.vol * 100; $('#vol').oninput = e => { Sfx.init(); Sfx.setVol(e.target.value / 100); Sfx.play('ok'); };

  // ---- Pixel laboratory scene (1 logical px = 4 screen px) ----
  const cv = $('#bg'), g = cv.getContext('2d'), S = 4; let W, H, f = 0, sparks = [], dust = [];
  const size = () => { W = Math.ceil(innerWidth / S); H = Math.ceil(innerHeight / S); cv.width = W; cv.height = H; };
  size(); addEventListener('resize', size);
  for (let i = 0; i < 60; i++) dust.push({ x: Math.random(), y: Math.random(), v: Math.random() * .02 + .005, p: Math.random() * 6 });
  const R = (x, y, w, h, c) => { g.fillStyle = c; g.fillRect(x | 0, y | 0, w, h); };
  const disc = (cx, cy, r, c) => { g.fillStyle = c; for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) if (x * x + y * y <= r * r + r * .5) g.fillRect((cx + x) | 0, (cy + y) | 0, 1, 1); };
  const line = (x0, y0, x1, y1, c) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1); for (let i = 0; i <= n; i++) R(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, 1, 1, c); };
  function scene(t) {
    const ty = H - 46;
    R(0, 0, W, H, '#27353b'); for (let x = 0; x < W; x += 14) R(x, 0, 1, ty - 18, '#2f4046');
    R(0, ty - 18, W, 3, '#5a3a22'); R(0, ty - 15, W, H, '#4a2f1e'); for (let x = 0; x < W; x += 14) R(x, ty - 15, 1, H, '#3f271a');
    const wx = W * .72 | 0, wy = 18; R(wx - 2, wy - 2, 44, 44, '#2a1a10'); R(wx, wy, 40, 40, '#16213a');
    for (let i = 0; i < 9; i++) if (Math.sin(t * 2 + i * 1.7) > -.3) R(wx + 4 + (i * 13) % 34, wy + 3 + (i * 7) % 30, 1, 1, '#fff7e0');
    disc(wx + 29, wy + 11, 5, '#f4e9b8'); R(wx + 19, wy, 2, 40, '#2a1a10'); R(wx, wy + 19, 40, 2, '#2a1a10');
    R(0, ty, W, 5, '#a8714a'); R(0, ty, W, 1, '#c48a5c'); R(0, ty + 5, W, 3, '#6b4429'); R(0, ty + 8, W, H, '#3a2415');
    for (let x = 8; x < W; x += 70) { R(x, ty + 14, 56, 26, '#4a2f1e'); R(x + 2, ty + 16, 52, 22, '#5a3a22'); R(x + 24, ty + 25, 8, 3, '#d9b77a'); }
    // lamp with flicker
    const lx = W * .5 | 0, fl = (Math.sin(t * 9) + Math.sin(t * 23)) > 1.5 ? .6 : 1;
    R(lx, 0, 1, 16, '#2a1a10'); R(lx - 7, 16, 15, 6, '#c9602a'); R(lx - 5, 14, 11, 2, '#a8501c'); disc(lx, 24, 3, fl < 1 ? '#d9b06a' : '#ffe08a');
    g.globalAlpha = .07 * fl; for (let i = 0; i < ty - 26; i += 2) R(lx - 4 - i * .5, 26 + i, 9 + i, 2, '#ffd75e'); g.globalAlpha = 1;
    // tesla coil
    const cx = W * .62 | 0, sy = ty - 76; R(cx - 16, ty - 6, 32, 6, '#5a4a3a'); R(cx - 16, ty - 6, 32, 1, '#7a6650');
    for (let i = 0; i < 14; i++) { const w = 14 - (i >> 1) * 1; R(cx - w / 2, ty - 12 - i * 4, w, 4, i % 2 ? '#8a5a2b' : '#b87333'); }
    disc(cx, sy, 9, '#aeb9be'); disc(cx - 3, sy - 3, 3, '#e8eef0');
    if (f % 5 === 0) { sparks = []; const n = 1 + (Math.random() * 3 | 0); for (let k = 0; k < n; k++) { const a = -Math.PI * Math.random(), L = 14 + Math.random() * 26, x = cx + Math.cos(a) * 9, y = sy + Math.sin(a) * 9, tx = x + Math.cos(a) * L, tyy = y + Math.sin(a) * L, pts = [[x, y]]; for (let s = 1; s <= 5; s++) pts.push([x + (tx - x) * s / 5 + (Math.random() - .5) * 7, y + (tyy - y) * s / 5 + (Math.random() - .5) * 7]); sparks.push(pts); } }
    sparks.forEach(p => { for (let i = 1; i < p.length; i++) line(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1], i % 2 ? '#7fe3ff' : '#ffffff'); });
    // flasks
    [[.77, '#7ed957'], [.84, '#ff9a3c'], [.9, '#6fd8e8']].forEach(([k, c], j) => {
      const x = W * k | 0, y = ty - 10; disc(x, y, 9, '#9fc2c6'); disc(x, y, 8, '#25363c');
      g.fillStyle = c; for (let yy = -1; yy <= 7; yy++) for (let xx = -7; xx <= 7; xx++) if (xx * xx + yy * yy <= 49) g.fillRect(x + xx, y + yy, 1, 1);
      R(x - 3, y - 17, 6, 9, '#9fc2c6'); R(x - 2, y - 17, 4, 9, '#25363c'); R(x - 3, y - 19, 6, 3, '#8a5a2b'); R(x - 6, y - 4, 2, 4, '#ffffff66');
      R(x - 2 + (j % 2) * 3 + Math.sin(t * 3 + j) * 1.5, y + 6 - ((t * 10 + j * 7) % 14), 2, 2, '#ffffffaa'); });
    // floating charges
    [[.58, .32, '#d6523f', 1], [.9, .28, '#3f7fcf', 0]].forEach(([kx, ky, c, plus], i) => { const x = W * kx | 0, y = H * ky + Math.sin(t * 1.6 + i * 2) * 4 | 0;
      disc(x, y, 9, '#2a1a10'); disc(x, y, 8, c); disc(x - 3, y - 3, 2, '#ffffff66'); R(x - 4, y, 9, 2, '#fff7e0'); if (plus) R(x, y - 4, 2, 10, '#fff7e0'); });
    g.globalAlpha = .5; dust.forEach(d => { d.y -= d.v * .016; d.x += Math.sin(t + d.p) * .0004; if (d.y < 0) d.y = 1; R(d.x * W, d.y * H, 1, 1, '#ffe9a8'); }); g.globalAlpha = 1;
  }
  (function loop(ts) { f++; scene(ts / 1000); requestAnimationFrame(loop); })(0);
  show('menu', 1); refreshHud();
  return { refreshHud, toast, wipe };
})();
