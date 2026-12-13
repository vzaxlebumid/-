// ТРЕНАЖЁР: 5 levels x 10-question runs; types: mc, num, dir (vector direction), mis (find the mistake), dnd (drag & drop)
const Practice = (() => {
  const K = 9e9, N = 10, R = (a, b) => a + Math.floor(Math.random() * (b - a + 1)), pick = a => a[R(0, a.length - 1)],
    shuf = a => a.map(x => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map(x => x[1]);
  const SUP = { '-': '⁻', 0: '⁰', 1: '¹', 2: '²', 3: '³', 4: '⁴', 5: '⁵', 6: '⁶', 7: '⁷', 8: '⁸', 9: '⁹' };
  const fmt = x => { const s = Math.abs(x) >= 1e4 || (x && Math.abs(x) < 1e-2) ? x.toExponential(2) : String(+x.toFixed(2)); return s.replace(/e([+-]?)(\d+)/, (m, sg, d) => '·10' + [...((sg === '-' ? '-' : '') + d)].map(c => SUP[c]).join('')); };
  const DIR = [['→', 1, 0], ['↘', 1, 1], ['↓', 0, 1], ['↙', -1, 1], ['←', -1, 0], ['↖', -1, -1], ['↑', 0, -1], ['↗', 1, -1]];
  const MC = [
   { t: 'Куда направлен вектор E положительного точечного заряда?', o: ['К заряду', 'От заряда', 'По касательной к окружности', 'Вектор не имеет направления'], c: 1, e: 'Положительный заряд отталкивает пробный положительный, поэтому E направлен от него.' },
   { t: 'Как направлен вектор E отрицательного точечного заряда?', o: ['От заряда', 'К заряду', 'Перпендикулярно радиусу', 'Всегда вверх'], c: 1, e: 'Отрицательный заряд притягивает пробный положительный, поэтому E направлен к нему.' },
   { t: 'Напряжённость поля нескольких зарядов находят как…', o: ['сумму модулей', 'векторную сумму', 'разность модулей', 'среднее значение'], c: 1, e: 'Напряжённость — вектор, поэтому E = E₁ + E₂ + … + Eₙ складывается геометрически.' },
   { t: 'В каких единицах измеряется напряжённость поля?', o: ['Дж', 'В/м', 'Кл', 'Ф'], c: 1, e: 'E = F/q, поэтому Н/Кл, что равно В/м.' },
   { t: 'Как изменится E точечного заряда, если заряд увеличить вдвое (r не меняется)?', o: ['Не изменится', 'Увеличится в 2 раза', 'Увеличится в 4 раза', 'Уменьшится в 2 раза'], c: 1, e: 'E = k|q|/r² прямо пропорциональна заряду.' },
   { t: 'Как изменится E точечного заряда, если расстояние увеличить вдвое?', o: ['Уменьшится в 2 раза', 'Уменьшится в 4 раза', 'Увеличится в 4 раза', 'Не изменится'], c: 1, e: 'r стоит в знаменателе во второй степени: (2r)² = 4r².' },
   { t: 'От чего НЕ зависит работа электростатического поля?', o: ['От начальной точки', 'От конечной точки', 'От формы траектории', 'От величины заряда'], c: 2, e: 'Поле потенциально: работа определяется только концами пути.' },
   { t: 'Чему равна работа поля по замкнутой траектории?', o: ['q·E', 'Нулю', 'q·φ', 'Бесконечности'], c: 1, e: 'Начальная и конечная точки совпадают, значит φ₁ = φ₂ и A = 0.' },
   { t: 'Формула A = qEd верна…', o: ['для любого поля', 'только для однородного поля', 'только для точечного заряда', 'только в проводнике'], c: 1, e: 'E постоянна по величине и направлению только в однородном поле.' },
   { t: 'Потенциал φ — это величина…', o: ['векторная', 'скалярная', 'тензорная', 'всегда положительная'], c: 1, e: 'Потенциал — число (В), потенциалы складываются алгебраически.' },
   { t: 'Когда поле совершает положительную работу над положительным зарядом?', o: ['При переходе в точку с меньшим потенциалом', 'При переходе в точку с большим потенциалом', 'Только при покое', 'Никогда'], c: 0, e: 'A = q(φ₁ − φ₂) > 0 при q > 0, если φ₁ > φ₂.' },
  ];
  const mcQ = () => { const m = pick(MC.filter(x => !(S && S.seen.has(x.t)))) || pick(MC); return { ui: 'mc', t: m.t, o: shuf(m.o.map((s, i) => ({ s, ok: i === m.c }))), right: m.o[m.c], e: m.e }; };
  const num = (t, ans, u, e) => ({ ui: 'num', t, ans, u, right: fmt(ans) + ' ' + u, e });
  const g3 = () => { const q1 = R(1, 6) * pick([1, -1]), q2 = R(1, 6) * pick([1, -1]), r1 = R(1, 4) / 10, r2 = R(1, 4) / 10, a = K * 1e-6 * (q1 / (r1 * r1) - q2 / (r2 * r2)) / 1e3;
    return num(`Точка O лежит на прямой между зарядами q₁ = ${q1} мкКл (слева, ${r1} м от O) и q₂ = ${q2} мкКл (справа, ${r2} м от O). Найдите проекцию E в точке O на ось, направленную вправо, в кВ/м. k = 9·10⁹ Н·м²/Кл².`, a, 'кВ/м', `Eₓ = k(q₁/r₁² − q₂/r₂²): положительный заряд слева толкает точку вправо, справа — влево. Ответ: ${fmt(a)} кВ/м.`); };
  const g4 = () => { if (Math.random() < .5) { const q = R(1, 9), E = R(1, 9) * 1000, d = R(1, 9) / 10, a = q * E * d * 1e-3;
      return num(`Заряд ${q} мкКл перемещается вдоль силовой линии однородного поля E = ${E} В/м на d = ${d} м по направлению поля. Найдите работу поля в мДж.`, a, 'мДж', `A = qEd = ${q}·10⁻⁶·${E}·${d} = ${fmt(a)} мДж.`); }
    const q = R(1, 9), p1 = R(2, 9) * 100, p2 = R(1, 9) * 100, a = q * (p1 - p2) * 1e-3;
    return num(`Заряд ${q} мкКл переносят из точки с потенциалом φ₁ = ${p1} В в точку с φ₂ = ${p2} В. Найдите работу поля в мДж (со знаком).`, a, 'мДж', `A = q(φ₁ − φ₂) = ${q}·10⁻⁶·(${p1} − ${p2}) = ${fmt(a)} мДж.`); };
  const g5 = () => { const q = R(2, 6), r = R(1, 3) / 10, d = R(1, 5) / 10, E = K * q * 1e-6 / (r * r), a = E * d * 1e-3;
    return num(`Источник Q = ${q} мкКл. Найдите E на расстоянии ${r} м, затем, считая поле однородным, работу поля над зарядом 1 мкКл при смещении ${d} м вдоль поля. Ответ — работа в мДж. k = 9·10⁹.`, a, 'мДж', `E = kQ/r² = ${fmt(E)} В/м; A = qEd = ${fmt(a)} мДж.`); };
  const mis = (lines, bad, why) => ({ ui: 'mis', t: 'В решении спрятана ошибка. Нажмите на строку, в которой она допущена.', lines, bad, right: 'строка ' + (bad + 1), e: why });
  const mis3 = () => { const q = R(1, 6), r = R(1, 4) / 10, E = K * q * 1e-6 / (r * r) / 1e3, m = R(0, 2);
    const L = [`1) E₁ = k·q₁/r₁² = 9·10⁹·${q}·10⁻⁶ / ${r}² = ${fmt(E)} кВ/м`, '2) Заряды противоположных знаков по разные стороны от точки: оба поля направлены в одну сторону', '3) Векторы одного направления: E = E₁ + E₂ (модули складываем)'];
    const W = [[`1) E₁ = k·q₁/r₁ = 9·10⁹·${q}·10⁻⁶ / ${r} = ${fmt(E * r)} кВ/м`, 'расстояние в законе Кулона стоит в квадрате.'], [`1) E₁ = k·q₁/r₁² = 9·10⁹·${q}·10⁻⁶ / ${r}² = ${fmt(E * 1000)} кВ/м`, 'перепутаны В/м и кВ/м: результат завышен в 1000 раз.'], ['2) Заряды противоположных знаков по разные стороны от точки: поля направлены в противоположные стороны', 'положительный отталкивает, отрицательный притягивает — поля сонаправлены.']];
    const idx = [0, 0, 1][m]; L[idx] = W[m][0]; return mis(L, idx, `Ошибка в строке ${idx + 1}: ${W[m][1]}`); };
  const mis4 = () => { const q = R(1, 9), p1 = R(1, 9) * 100, p2 = R(1, 9) * 100 + 50, m = R(0, 2), d = p1 - p2, a = q * 1e-6 * d;
    const word = v => v > 0 ? 'A > 0: поле разгоняет заряд' : 'A < 0: поле тормозит заряд, работу совершают внешние силы';
    const L = [`1) Δφ = φ₁ − φ₂ = ${p1} − ${p2} = ${d} В`, `2) A = q·Δφ = ${q}·10⁻⁶·(${d}) = ${fmt(a)} Дж`, `3) ${word(a)}`];
    const W = [[`1) Δφ = φ₂ − φ₁ = ${p2} − ${p1} = ${-d} В`, 'разность потенциалов берётся как φ₁ − φ₂ (начало минус конец).'], [`2) A = q·Δφ = ${q}·10⁻³·(${d}) = ${fmt(a * 1000)} Дж`, 'микро — это 10⁻⁶, а не 10⁻³.'], [`3) ${word(-a)}`, 'знак вывода не соответствует знаку работы.']];
    L[m] = W[m][0]; return mis(L, m, `Ошибка в строке ${m + 1}: ${W[m][1]}`); };
  const dirQ = () => { const P = { x: 120, y: 120 }, ch = [];
    if (Math.random() < .5) { const [, dx, dy] = DIR[R(0, 7)], k = dx && dy ? .71 : 1; ch.push({ x: P.x + dx * 80 * k, y: P.y + dy * 80 * k, q: R(1, 5) * pick([1, -1]) }); }
    else { const q = R(1, 5); ch.push({ x: P.x - 80, y: P.y, q: q * pick([1, -1]) }, { x: P.x, y: P.y - 80, q: q * pick([1, -1]) }); }
    const E = Phys.superpose(ch.map(c => ({ x: c.x * .01, y: c.y * .01, q: c.q * 1e-6 })), { x: 1.2, y: 1.2 }).total, idx = (Math.round(Math.atan2(E.y, E.x) / (Math.PI / 4)) + 8) % 8;
    return { ui: 'dir', t: ch.length === 1 ? 'Куда направлен вектор E в точке P (жёлтый квадрат)?' : 'Заряды одинаковы по модулю и стоят на равных расстояниях от P. Куда направлен результирующий вектор E в точке P?', ch, idx, right: DIR[idx][0], e: 'Положительный заряд создаёт поле от себя, отрицательный — к себе; если зарядов два, векторы складываются. Верное направление: ' + DIR[idx][0] }; };
  const dndQ = () => { const set = shuf([['E = F / q', 'напряжённость поля'], ['φ = k·q / r', 'потенциал точечного заряда'], ['A = qEd', 'работа в однородном поле'], ['A = q(φ₁ − φ₂)', 'работа через разность потенциалов'], ['E = E₁ + E₂ + …', 'принцип суперпозиции']]).slice(0, 4);
    return { ui: 'dnd', t: 'Сопоставьте формулы и их смысл. Перетащите формулу в ячейку (или коснитесь формулы, затем ячейки).', set, right: set.map(s => s[0] + ' — ' + s[1]).join('; '), e: set.map(s => s[0] + ' — ' + s[1]).join('; ') + '.' }; };
  const PLAN = { 1: [mcQ, mcQ, mcQ, dndQ], 2: [dirQ, dirQ, dirQ, mcQ], 3: [g3, g3, mis3], 4: [g4, g4, mis4], 5: [g5, g5, dirQ, mcQ, mis4, mis3] };
  const INFO = { 1: 'Теория на разогрев: вопросы и формулы', 2: 'Куда смотрит поле: направления векторов', 3: 'Суперпозиция в числах', 4: 'Работа поля и потенциал', 5: 'Финал: обе темы вместе' };
  let el, S, cur;

  function levels() {
    const s = Store.get();
    el.innerHTML = `<div class="panel"><h2>ТРЕНАЖЁР</h2><p>Выбери уровень. В каждом забеге ${N} заданий, за верные ответы и серии растёт опыт.</p></div><div class="grid">${[1, 2, 3, 4, 5].map(l => `<div class="panel"><h2>УРОВЕНЬ ${l}</h2><p>${INFO[l]}</p><p>Верно решено: ${s.byLvl[l] || 0}</p><button class="px" data-l="${l}">ИГРАТЬ</button></div>`).join('')}</div>`;
    el.querySelectorAll('[data-l]').forEach(b => b.onclick = () => { Sfx.init(); App.wipe(() => start(+b.dataset.l), 'dissolve'); });
  }
  function start(l) { S = { l, i: 0, ok: 0, seen: new Set(), miss: [], xp0: Store.get().xp }; el.innerHTML = `<div class="panel"><div class="row"><b>УРОВЕНЬ ${l}</b><div class="bar"><i id="pb"></i></div><span id="cnt"></span><b id="combo"></b></div><div id="q" class="panel"></div></div>`; next(); }
  function next() {
    if (S.i >= N) return results();
    for (let k = 0; k < 8; k++) { cur = pick(PLAN[S.l])(); if (!S.seen.has(cur.t)) break; }
    S.seen.add(cur.t); S.i++; el.querySelector('#pb').style.width = ((S.i - 1) / N * 100) + '%'; el.querySelector('#cnt').textContent = S.i + '/' + N;
    const st = Store.get().streak; el.querySelector('#combo').textContent = st > 1 ? 'СЕРИЯ ×' + st : '';
    const box = el.querySelector('#q'); box.className = 'panel'; box.innerHTML = `<p><b>${cur.t}</b></p><div id="body"></div><div id="fb"></div>`;
    const body = box.querySelector('#body'), q = cur;
    if (q.ui === 'mc') { body.innerHTML = q.o.map((o, i) => `<button class="px opt" data-ok="${+o.ok}" data-i="${i}">${o.s}</button>`).join(''); body.querySelectorAll('.opt').forEach(b => b.onclick = () => done(q.o[+b.dataset.i].ok, b)); }
    if (q.ui === 'mis') { body.innerHTML = q.lines.map((s, i) => `<button class="px opt" data-ok="${+(i === q.bad)}" data-i="${i}">${s}</button>`).join(''); body.querySelectorAll('.opt').forEach(b => b.onclick = () => done(+b.dataset.i === q.bad, b)); }
    if (q.ui === 'num') { body.innerHTML = `<div class="row"><input type="number" id="ans" step="any" placeholder="ответ"> <b>${q.u}</b><button class="px" id="go">ПРОВЕРИТЬ</button></div>`; const inp = body.querySelector('#ans'), go = () => { const v = parseFloat(inp.value); if (!isNaN(v)) done(Math.abs(v - q.ans) <= Math.max(.02 * Math.abs(q.ans), .05)); }; body.querySelector('#go').onclick = go; inp.onkeydown = e => e.key === 'Enter' && go(); inp.focus(); }
    if (q.ui === 'dir') { body.innerHTML = `<canvas id="dc" width="240" height="240" style="max-width:100%;border:4px solid var(--edge)"></canvas><div class="compass">${[5, 6, 7, 4, -1, 0, 3, 2, 1].map(i => i < 0 ? '<span class="px mid">P</span>' : `<button class="px" data-ok="${+(i === q.idx)}" data-i="${i}">${DIR[i][0]}</button>`).join('')}</div>`; drawDir(body.querySelector('#dc'), q); body.querySelectorAll('.compass button').forEach(b => b.onclick = () => done(+b.dataset.i === q.idx, b)); }
    if (q.ui === 'dnd') dnd(body, q);
  }
  function drawDir(cv, q) { const g = cv.getContext('2d'); g.fillStyle = '#1a2327'; g.fillRect(0, 0, 240, 240); g.fillStyle = '#2c3a40'; for (let x = 10; x < 240; x += 20) for (let y = 10; y < 240; y += 20) g.fillRect(x, y, 2, 2);
    q.ch.forEach(c => { const col = c.q > 0 ? ['#d6523f', '#8f2a1d'] : ['#3f7fcf', '#24508f']; for (let y = -3; y <= 3; y++) for (let x = -3; x <= 3; x++) { const d = x * x + y * y; if (d > 10) continue; g.fillStyle = d > 6 ? col[1] : col[0]; g.fillRect(c.x + x * 5 - 2, c.y + y * 5 - 2, 5, 5); }
      g.fillStyle = '#fff7e0'; g.fillRect(c.x - 6, c.y - 2, 12, 4); if (c.q > 0) g.fillRect(c.x - 2, c.y - 6, 4, 12); g.font = '13px "Pixelify Sans",monospace'; g.fillText(Math.abs(c.q) + ' мкКл', c.x - 22, c.y + 28); });
    g.fillStyle = '#ffd75e'; g.fillRect(114, 114, 12, 12); g.fillStyle = '#2a1a10'; g.fillText('P', 118, 124); }
  function dnd(body, q) {
    body.innerHTML = `<div class="row" id="pool">${shuf(q.set.map(s => s[0])).map(c => `<span class="chip" draggable="true">${c}</span>`).join('')}</div>` + q.set.map(s => `<div class="slotrow"><span>${s[1]}</span><div class="slot"></div></div>`).join('') + '<button class="px" id="chk">ПРОВЕРИТЬ</button>';
    const pool = body.querySelector('#pool'), chips = [...body.querySelectorAll('.chip')], slots = [...body.querySelectorAll('.slot')]; let sel = null, drag = null;
    const place = (s, c) => { if (s.firstChild) pool.appendChild(s.firstChild); s.appendChild(c); chips.forEach(x => x.classList.remove('sel')); sel = null; Sfx.play('click'); };
    chips.forEach(c => { c.onclick = e => { e.stopPropagation(); sel = c; chips.forEach(x => x.classList.toggle('sel', x === c)); }; c.ondragstart = () => drag = c; });
    slots.forEach(s => { s.ondragover = e => e.preventDefault(); s.ondrop = e => { e.preventDefault(); if (drag) place(s, drag); }; s.onclick = () => { if (sel) place(s, sel); }; });
    pool.ondragover = e => e.preventDefault(); pool.ondrop = e => { e.preventDefault(); if (drag) pool.appendChild(drag); }; pool.onclick = () => { if (sel) { pool.appendChild(sel); sel = null; chips.forEach(x => x.classList.remove('sel')); } };
    body.querySelector('#chk').onclick = () => { if (slots.some(s => !s.firstChild)) return; done(slots.every((s, i) => s.firstChild.textContent === q.set[i][0])); };
  }
  function burst() { const r = el.querySelector('#q').getBoundingClientRect(); for (let i = 0; i < 18; i++) { const b = document.createElement('i'), a = Math.random() * 6.28, d = 50 + Math.random() * 90; b.className = 'bit'; b.style.cssText = `left:${r.left + r.width / 2}px;top:${r.top + 30}px;background:${pick(['#ffd75e', '#7fe3ff', '#7ed957', '#fff7e0'])};--dx:${Math.cos(a) * d}px;--dy:${Math.sin(a) * d}px`; document.body.appendChild(b); setTimeout(() => b.remove(), 750); } }
  function done(ok, me) {
    Sfx.init(); Sfx.play(ok ? 'ok' : 'bad'); const fresh = Store.record(S.l, ok), box = el.querySelector('#q'), body = box.querySelector('#body');
    body.style.pointerEvents = 'none'; body.querySelectorAll('[data-ok="1"]').forEach(b => b.classList.add('right')); if (!ok && me) me.classList.add('wrong');
    void box.offsetWidth; box.classList.add(ok ? 'pop' : 'shake'); if (ok) { S.ok++; burst(); } else S.miss.push({ t: cur.t, right: cur.right });
    box.querySelector('#fb').innerHTML = `<p class="${ok ? 'ok' : 'bad'}">${ok ? '✔ ВЕРНО!' : '✘ НЕВЕРНО. Правильно: ' + cur.right}</p><p>${cur.e}</p><button class="px" id="nx">${S.i >= N ? 'РЕЗУЛЬТАТ' : 'ДАЛЬШЕ'}</button>`;
    box.querySelector('#nx').onclick = () => { Sfx.play('click'); next(); }; box.querySelector('#nx').focus();
    el.querySelector('#pb').style.width = (S.i / N * 100) + '%'; App.refreshHud(); fresh.forEach((a, k) => setTimeout(() => App.toast(a), 500 + k * 2700));
  }
  function results() {
    const stars = S.ok >= 9 ? 3 : S.ok >= 7 ? 2 : S.ok >= 5 ? 1 : 0, gain = Store.get().xp - S.xp0; Sfx.play(stars ? 'win' : 'bad');
    el.innerHTML = `<div class="panel"><h2>ЗАБЕГ ЗАВЕРШЁН</h2><div class="f">${'★'.repeat(stars)}${'☆'.repeat(3 - stars)}</div><p>Верно: <b>${S.ok} из ${N}</b> · получено опыта: <b>+${gain} XP</b></p>
      ${S.miss.length ? '<h2>Разбор ошибок</h2>' + S.miss.map(m => `<p class="bad">• ${m.t}<br><span class="ok">Верно: ${m.right}</span></p>`).join('') : '<p class="ok">Без единой ошибки!</p>'}
      <div class="row"><button class="px on" id="again">ЕЩЁ РАЗ</button><button class="px" id="lv">К УРОВНЯМ</button></div></div>`;
    el.querySelector('#again').onclick = () => App.wipe(() => start(S.l), 'iris'); el.querySelector('#lv').onclick = () => App.wipe(levels, 'blinds');
  }
  return { mount(root) { el = root; levels(); }, _t: { g3, g4, g5, dirQ, mis3, mis4, dndQ, mcQ } };
})();
