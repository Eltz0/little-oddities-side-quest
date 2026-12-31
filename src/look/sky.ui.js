const $ = id => document.getElementById(id);
const el = (tag, cls, ...kids) => { const n = document.createElement(tag); if (cls) n.className = cls; n.append(...kids.filter(k => k !== undefined && k !== null)); return n; };
const calm = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = ms => new Promise(r => setTimeout(r, calm ? 0 : ms));
function saveBlob(name, blob) { const a = document.createElement('a'); a.download = name; a.href = URL.createObjectURL(blob); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); }
const saveText = (name, text, type = 'text/plain') => saveBlob(name, new Blob([text], { type }));
// Pictures are drawn at twice the size, so they stay sharp in a post.
async function savePicture(name, size, draw) { if (document.fonts) await Promise.all(['500 20px "Plus Jakarta Sans"', '500 20px "DM Mono"'].map(f => document.fonts.load(f))).catch(() => {}); const c = document.createElement('canvas'); c.width = size.w * 2; c.height = size.h * 2; const x = c.getContext('2d'); x.scale(2, 2); draw(x); c.toBlob(b => saveBlob(name + '.png', b), 'image/png'); }
async function copyText(button, text) { const was = button.textContent; let ok = true; try { await navigator.clipboard.writeText(text); } catch { const t = el('textarea'); t.value = text; document.body.append(t); t.select(); ok = document.execCommand && document.execCommand('copy'); t.remove(); } button.textContent = ok ? 'Copied' : "Couldn't copy"; setTimeout(() => { button.textContent = was; }, 1800); }
function onDrop(box, input, take) {
  input.addEventListener('change', () => { if (input.files.length) take([...input.files]); input.value = ''; });
  for (const n of ['dragenter', 'dragover']) box.addEventListener(n, e => { e.preventDefault(); box.classList.add('over'); });
  for (const n of ['dragleave', 'drop']) box.addEventListener(n, () => box.classList.remove('over'));
  box.addEventListener('drop', e => { e.preventDefault(); if (e.dataTransfer.files.length) take([...e.dataTransfer.files]); });
}
function openTab(id) { for (const b of document.querySelectorAll('[role=tab]')) { const on = b.id === id; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; $(b.getAttribute('aria-controls')).hidden = !on; } }
document.querySelectorAll('[role=tab]').forEach((b, i, all) => { b.onclick = () => openTab(b.id); b.onkeydown = e => { const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (step) { const n = all[(i + step + all.length) % all.length]; openTab(n.id); n.focus(); } }; });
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
