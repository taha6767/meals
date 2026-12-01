const $ = (id) => document.getElementById(id);
const el = (tag, text, cls) => { const n = document.createElement(tag); if (text) n.textContent = text; if (cls) n.className = cls; return n; };
const range = ([a, b]) => (a === b ? `${a.toLocaleString()}` : `${a.toLocaleString()}–${b.toLocaleString()}`);
const nums = (x) => `${range(x.kcal)} cal · ${range(x.protein)} g protein`;
const fmt = (d, o) => new Date(`${d}T12:00Z`).toLocaleDateString('en-US', { timeZone: 'UTC', ...o });
const load = async (f) => { const r = await fetch(f, { cache: 'no-cache' }); if (!r.ok) throw new Error(r.status); return r.json(); };
const today = new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Los_Angeles' }).format(new Date());
let wanted;
async function show(date) {
  wanted = date;
  for (const b of $('days').children) b.dataset.date === date ? b.setAttribute('aria-current', 'date') : b.removeAttribute('aria-current');
  const out = [];
  try {
    const p = await load(`plans/${date}.json`);
    if (wanted !== date) return;
    const t = el('div', '', 'total');
    t.append(el('span', fmt(date, { weekday: 'long', month: 'long', day: 'numeric' }), 'mute'), el('b', nums(p.total)));
    out.push(t);
    for (const m of p.meals) {
      const s = el('section'), u = el('ul');
      s.append(el('h2', m.name)); if (m.hall) s.append(el('div', m.hall, 'hall'));
      for (const i of m.items) u.append(el('li', i));
      s.append(u, el('div', nums(m), 'mute')); out.push(s);
    }
    if (p.backups.length) { const s = el('section'); s.append(el('h2', 'Backups')); for (const b of p.backups) s.append(el('p', `${b.meal}, ${b.hall}: ${b.text}`)); out.push(s); }
    if (p.note) out.push(el('p', p.note, 'mute'));
    out.push(el('p', 'Numbers are estimates. Halls change dishes, so check the menu and the halal label before eating.', 'mute'));
  } catch { if (wanted !== date) return; out.push(el('p', 'This day could not be loaded.')); }
  $('plan').replaceChildren(...out);
}
try {
  const { days } = await load('plans/index.json');
  for (const d of days) { const b = el('button', d === today ? 'Today' : fmt(d, { weekday: 'short', month: 'short', day: 'numeric' })); b.dataset.date = d; b.onclick = () => { history.replaceState(null, '', `#${d}`); show(d); }; $('days').append(b); }
  if (days.length) show(days.includes(location.hash.slice(1)) ? location.hash.slice(1) : days[0]); else $('plan').append(el('p', 'No plans yet.'));
} catch { $('plan').append(el('p', 'Plans could not be loaded.')); }
