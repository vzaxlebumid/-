// Lab: superposition (probe P) and work (points A, B). 1 px = 0.01 m
const Lab = (() => {
  const S = 0.01; let cv, g, charges, P, A, B, drag, qt = 1, mode = 'E';
  const toM = p => ({ x: p.x * S, y: p.y * S });
  const world = () => charges.map(c => ({ ...toM(c), q: c.q * 1e-6 }));
  function arrow(a, b, col, w = 3) {
    g.strokeStyle = g.fillStyle = col; g.lineWidth = w; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.stroke();
    const t = Math.atan2(b.y - a.y, b.x - a.x); g.beginPath(); g.moveTo(b.x, b.y);
    g.lineTo(b.x - 10 * Math.cos(t - .4), b.y - 10 * Math.sin(t - .4)); g.lineTo(b.x - 10 * Math.cos(t + .4), b.y - 10 * Math.sin(t + .4)); g.fill();
  }
  function calc() {
    const w = world(), r = Phys.superpose(w, toM(P)), pa = Phys.potential(w, toM(A)), pb = Phys.potential(w, toM(B));
    return { r, pa, pb, work: Phys.workFromPotentials(qt * 1e-6, pa, pb) };
  }
  const f = (x, d = 2) => Math.abs(x) >= 1e4 || (x !== 0 && Math.abs(x) < 1e-2) ? x.toExponential(d) : x.toFixed(d);
  function sprite(c, i) { // pixel-art charge: shaded disc, glyph, index and magnitude
    const u = 4, col = c.q > 0 ? ['#d6523f', '#f08a6a', '#8f2a1d'] : ['#3f7fcf', '#7fb2f0', '#24508f'];
    for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const d = x * x + y * y; if (d > 18) continue; g.fillStyle = d > 11 ? col[2] : col[0]; g.fillRect(c.x + x * u - 2, c.y + y * u - 2, u, u); }
    g.fillStyle = col[1]; g.fillRect(c.x - 10, c.y - 10, u, u); g.fillStyle = '#fff7e0'; g.fillRect(c.x - 8, c.y - 2, 16, 4); if (c.q > 0) g.fillRect(c.x - 2, c.y - 8, 4, 16);
    g.font = '13px "Pixelify Sans",monospace'; g.fillText(i + 1, c.x + 20, c.y - 14); g.fillText(Math.abs(c.q) + ' мкКл', c.x - 22, c.y + 34);
  }
  function draw() {
    g.clearRect(0, 0, cv.width, cv.height); g.fillStyle = '#2c3a40';
    for (let x = 0; x < cv.width; x += 20) for (let y = 0; y < cv.height; y += 20) g.fillRect(x, y, 2, 2);
    const { r, pa, pb, work } = calc(), sc = 40 / Math.max(...r.parts.map(Phys.mag), 1e-9), cap = v => { const m = Phys.mag(v) * sc; const k = m > 140 ? 140 / m : 1; return { x: P.x + v.x * sc * k, y: P.y + v.y * sc * k } };
    if (mode === 'E') {
      r.parts.forEach((v, i) => arrow(P, cap(v), charges[i].q > 0 ? '#e2523f' : '#4a8fe0', 2));
      const tot = Phys.mag(r.total), k = 100 / Math.max(tot, 1e-9) * Math.min(1, tot / (tot + 1e-9));
      const e = { x: P.x + r.total.x / tot * Math.min(120, 40 + 20 * Math.log10(tot + 1)), y: P.y + r.total.y / tot * Math.min(120, 40 + 20 * Math.log10(tot + 1)) };
      if (tot > 1e-6) arrow(P, e, '#e8b53c', 5);
    } else { arrow(A, B, '#7bc65a', 2); [[A, 'A'], [B, 'B']].forEach(([p, n]) => { g.fillStyle = '#7bc65a'; g.fillRect(p.x - 8, p.y - 8, 16, 16); g.fillStyle = '#000'; g.font = '10px monospace'; g.fillText(n, p.x - 3, p.y + 4) }); }
    if (mode === 'E') { g.fillStyle = '#e8b53c'; g.fillRect(P.x - 7, P.y - 7, 14, 14); g.fillStyle = '#000'; g.font = '10px monospace'; g.fillText('P', P.x - 3, P.y + 4); }
    charges.forEach(sprite);
    document.getElementById('out').innerHTML = mode === 'E'
      ? r.parts.map((v, i) => `E<sub>${i + 1}</sub> = ${f(Phys.mag(v))} В/м, (${f(v.x)}; ${f(v.y)})`).join('<br>') + `<br><b class="f">E = ${f(Phys.mag(r.total))} В/м</b>угол: ${f(Math.atan2(-r.total.y, r.total.x) * 180 / Math.PI, 1)}°`
      : `φ(A) = ${f(pa)} В<br>φ(B) = ${f(pb)} В<br>Δφ = ${f(pa - pb)} В<br><b class="f">A = q(φ₁−φ₂) = ${f(work, 3)} Дж</b>${work > 0 ? 'Поле совершает положительную работу' : work < 0 ? 'Работу совершают внешние силы' : 'Работа равна нулю'}`;
  }
  function pos(e) { const R = cv.getBoundingClientRect(); return { x: (e.clientX - R.left) * cv.width / R.width, y: (e.clientY - R.top) * cv.height / R.height }; }
  function mount(el) {
    el.innerHTML = `<div class="panel"><h2>ЛАБОРАТОРИЯ</h2><div class="row"><button class="px on" data-m="E">ОПЫТ А: СУПЕРПОЗИЦИЯ</button><button class="px" data-m="W">ОПЫТ Б: РАБОТА ПОЛЯ</button></div>
    <canvas id="lab" width="900" height="480"></canvas>
    <div class="row"><button class="px" id="addp">+ ЗАРЯД</button><button class="px" id="addn">− ЗАРЯД</button><button class="px" id="del">УДАЛИТЬ ВЫБРАННЫЙ</button><button class="px" id="flip">СМЕНИТЬ ЗНАК</button>
    <label>q, мкКл <input type="number" id="mag" step="0.5" value="2"></label><label id="qtl" hidden>пробный q, мкКл <input type="number" id="qt" step="0.5" value="1"></label></div>
    <p>Перетаскивай заряды и точки. Клик по заряду выбирает его; величина задаётся полем «q». 1 клетка ≈ 0,2 м.</p><div id="out" class="panel"></div></div>`;
    cv = el.querySelector('#lab'); g = cv.getContext('2d'); let sel = 0;
    charges = [{ x: 280, y: 240, q: 3 }, { x: 620, y: 240, q: -3 }]; P = { x: 450, y: 120 }; A = { x: 450, y: 200 }; B = { x: 450, y: 360 };
    const pick = p => { const hit = o => Math.abs(o.x - p.x) < 18 && Math.abs(o.y - p.y) < 18; const i = charges.findIndex(hit); if (i >= 0) return { o: charges[i], i }; const pts = mode === 'E' ? [P] : [A, B]; const o = pts.find(hit); return o ? { o } : null; };
    cv.onpointerdown = e => { Sfx.init(); drag = pick(pos(e)); if (drag) { cv.setPointerCapture(e.pointerId); if (drag.i != null) { sel = drag.i; el.querySelector('#mag').value = Math.abs(charges[sel].q); } Sfx.play('click'); } };
    cv.onpointermove = e => { if (!drag) return; const p = pos(e); drag.o.x = Math.max(14, Math.min(886, p.x)); drag.o.y = Math.max(14, Math.min(466, p.y)); Sfx.play('move', 60); if (Math.random() < .1) Sfx.play('zap', 200); draw(); };
    cv.onpointerup = () => drag = null;
    const on = (id, fn) => el.querySelector(id).onclick = () => { Sfx.init(); Sfx.play('click'); fn(); draw(); };
    const add = s => { if (charges.length < 6) charges.push({ x: 150 + Math.random() * 600, y: 80 + Math.random() * 320, q: s * (+el.querySelector('#mag').value || 1) }); sel = charges.length - 1; };
    on('#addp', () => add(1)); on('#addn', () => add(-1));
    on('#del', () => { if (charges.length > 1) { charges.splice(sel, 1); sel = 0; } });
    on('#flip', () => { if (charges[sel]) charges[sel].q *= -1; });
    el.querySelector('#mag').oninput = e => { const v = Math.abs(+e.target.value) || 0.1; if (charges[sel]) charges[sel].q = Math.sign(charges[sel].q) * v; draw(); };
    el.querySelector('#qt').oninput = e => { qt = +e.target.value || 0; draw(); };
    el.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { Sfx.init(); Sfx.play('trans'); mode = b.dataset.m; el.querySelectorAll('[data-m]').forEach(x => x.classList.toggle('on', x === b)); el.querySelector('#qtl').hidden = mode === 'E'; draw(); });
    draw();
  }
  return { mount };
})();
