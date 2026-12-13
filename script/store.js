const ACH = [
  { id: 'first', name: 'Первый заряд', d: 'Выполни первое упражнение', t: s => s.done >= 1 },
  { id: 'elec', name: 'Электрик', d: 'Реши верно 10 упражнений', t: s => s.correct >= 10 },
  { id: 'streak', name: 'Без осечек', d: 'Серия из 5 верных ответов', t: s => s.best >= 5 },
  { id: 'super', name: 'Мастер суперпозиции', d: 'Реши 5 задач уровня 3', t: s => (s.byLvl[3] || 0) >= 5 },
  { id: 'pot', name: 'Повелитель потенциала', d: 'Реши 5 задач уровня 4', t: s => (s.byLvl[4] || 0) >= 5 },
];
const Store = (() => {
  const KEY = 'electrolab_v1';
  let s = Object.assign({ xp: 0, done: 0, correct: 0, streak: 0, best: 0, byLvl: {}, ach: [], read: [] }, JSON.parse(localStorage.getItem(KEY) || '{}'));
  const save = () => localStorage.setItem(KEY, JSON.stringify(s));
  const level = () => Math.floor(Math.sqrt(s.xp / 50)) + 1;
  const lvlRange = () => [50 * (level() - 1) ** 2, 50 * level() ** 2];
  function record(lvl, ok) {
    s.done++; if (ok) { s.correct++; s.streak++; s.best = Math.max(s.best, s.streak); s.byLvl[lvl] = (s.byLvl[lvl] || 0) + 1; s.xp += 10 + lvl * 5 + Math.min(s.streak, 5) * 2; } else s.streak = 0;
    const fresh = ACH.filter(a => !s.ach.includes(a.id) && a.t(s)); fresh.forEach(a => s.ach.push(a.id)); save(); return fresh;
  }
  return { get: () => s, save, level, lvlRange, record, markRead(i) { if (!s.read.includes(i)) { s.read.push(i); s.xp += 20; save(); } } };
})();
