const $ = id => document.getElementById(id);
const el = (tag, cls, ...kids) => { const n = document.createElement(tag); if (cls) n.className = cls; n.append(...kids.filter(k => k !== undefined && k !== null)); return n; };
const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, calm ? 0 : ms));
function saveBlob(name, blob) { const a = document.createElement('a'); a.download = name; a.href = URL.createObjectURL(blob); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
const saveText = (name, text, type = 'text/plain') => saveBlob(name, new Blob([text], { type }));
// Pictures are drawn at twice the size, so they stay sharp in a post.
const fontsIn = () => (document.fonts ? Promise.all(['500 20px "Plus Jakarta Sans"', '500 20px "DM Mono"'].map(f => document.fonts.load(f))).catch(() => {}) : Promise.resolve());
async function savePicture(name, size, draw) { await fontsIn(); const c = document.createElement('canvas'); c.width = size.w * 2; c.height = size.h * 2; const x = c.getContext('2d'); x.scale(2, 2); draw(x); c.toBlob(b => saveBlob(name + '.png', b), 'image/png'); }
async function copyText(button, text) { const was = button.textContent; let ok = true; try { await navigator.clipboard.writeText(text); } catch { const t = el('textarea'); t.value = text; document.body.append(t); t.select(); ok = document.execCommand && document.execCommand('copy'); t.remove(); } button.textContent = ok ? 'Copied' : "Couldn't copy"; setTimeout(() => { button.textContent = was; }, 1800); }
function onDrop(box, input, take) {
  input.addEventListener('change', () => { if (input.files.length) take([...input.files]); input.value = ''; });
  for (const n of ['dragenter', 'dragover']) box.addEventListener(n, e => { e.preventDefault(); box.classList.add('over'); });
  for (const n of ['dragleave', 'drop']) box.addEventListener(n, () => box.classList.remove('over'));
  box.addEventListener('drop', e => { e.preventDefault(); if (e.dataTransfer.files.length) take([...e.dataTransfer.files]); });
}
function openTab(id) { for (const b of document.querySelectorAll('[role=tab]')) { const on = b.id === id; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; $(b.getAttribute('aria-controls')).hidden = !on; } }
document.querySelectorAll('[role=tab]').forEach((b, i, all) => { b.onclick = () => openTab(b.id); b.onkeydown = e => { const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (step) { const n = all[(i + step + all.length) % all.length]; openTab(n.id); n.focus(); } }; });
// Every tool shows its answer the same way: one dark card with the number, and the details beside it.
const button = (text, act, plain) => { const b = el('button', plain ? 'btn plain' : 'btn', text); b.onclick = () => act(b); return b; };
const picture = (name, size, draw) => button('Save picture', () => savePicture(name, framed(size), x => drawFramed(x, size, name, draw)));
const row = (...kids) => el('div', 'row', ...kids);
const bullet = (cls, head, ...kids) => { const li = el('li', cls, el('h3', '', head), ...kids.filter(Boolean).map(k => (typeof k === 'string' ? el('div', '', k) : k))); return li; };
const listOf = items => { const o = el('ol', 'list', ...items); [...o.children].forEach((li, i) => { li.style.animationDelay = `${Math.min(i, 12) * 90}ms`; }); return o; };
const countCard = ({ where, num, what, read, buttons = [] }) => { const n = String(num); return el('div', 'count dark', where && el('p', 'where', where), el('div', 'num' + (n.length > 5 ? ' long' : n.length > 2 ? ' mid' : ''), n), el('p', 'what', what), read && el('p', 'read', read), buttons.length ? row(...buttons) : null); };
function put(card, side, ...below) { $('stage').classList.add('ran'); $('result').replaceChildren(side ? el('div', 'found', card, side) : card, ...below.filter(Boolean).map(b => { b.classList.add('below'); return b; })); }
function clear() { $('stage').classList.remove('ran'); $('result').replaceChildren(); }
const oops = text => $('result').replaceChildren(el('p', 'oops', text));
// The same drawing the saved picture uses, shown on the page.
function view(size, draw, label) { const c = el('canvas', 'view'); c.setAttribute('role', 'img'); c.setAttribute('aria-label', label); c.width = size.w * 2; c.height = size.h * 2; const go = () => { const x = c.getContext('2d'); x.setTransform(2, 0, 0, 2, 0, 0); draw(x); }; go(); fontsIn().then(go); return c; }
function onDemo(run) { $('demo').onclick = () => { $('stage').scrollIntoView({ block: 'start' }); run(); }; }
document.querySelectorAll('[data-copy]').forEach(b => { b.onclick = () => copyText(b, $(b.dataset.copy).textContent); });
// The clouds behind the headline.
{
  const c = document.querySelector('.hero .sky'), x = c && c.getContext('2d');
  if (x) {
    const small = innerWidth < 700, list = [[1, small ? 170 : 300, .2, .3, 5], [4, small ? 150 : 240, .72, .24, -4], [7, small ? 120 : 260, .02, .74, 4], [12, small ? 140 : 250, .97, .8, -3]].map(([s, w, at, y, v], i) => ({ c: makeCloud(s * 97, w, i % 2 === 1), at, y, v })); let seen = true, last = 0;
    const paint = ms => {
      const t = ms / 1000, b = c.getBoundingClientRect(), k = Math.min(2, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight; if (!w) return; if (c.width !== Math.round(w * k) || c.height !== Math.round(h * k)) { c.width = Math.round(w * k); c.height = Math.round(h * k); } x.setTransform(k, 0, 0, k, 0, 0); x.clearRect(0, 0, w, h);
      const quiet = [...document.querySelectorAll('.hero h1, .hero .lede, .hero .btn, .nav a')].map(e => { const q = e.getBoundingClientRect(); return [q.left - b.left - 12, q.top - b.top, q.right - b.left + 12, q.bottom - b.top]; });
      for (const o of list) { const span = w + o.c.wide * 1.4; drawCloud(x, o.c, ((o.at * w + o.v * t + o.c.wide * .7) % span + span) % span - o.c.wide * .7, o.y * h + Math.sin(t * .35 + o.at * 9) * 6, t, quiet); }
    };
    if (typeof IntersectionObserver === 'function') new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(c);
    const loop = ms => { if (seen && ms - last > 60) { last = ms; paint(ms); } requestAnimationFrame(loop); }; paint(0); if (document.fonts) document.fonts.ready.then(() => paint(0)); if (calm) addEventListener('resize', () => paint(0)); else requestAnimationFrame(loop);
  }
}
