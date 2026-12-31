const RATE = 12; let job = 0;
const seek = (v, t) => new Promise((ok, no) => { v.onseeked = ok; v.onerror = () => no(new Error('the browser stopped reading this clip')); v.currentTime = t; });
const keep = v => { const k = Math.min(1, 700 / Math.max(v.videoWidth, v.videoHeight)), c = document.createElement('canvas'); c.width = Math.round(v.videoWidth * k); c.height = Math.round(v.videoHeight * k); c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); return c; };
function show(r, pics) {
  const out = $('out'); out.replaceChildren(el('div', 'big', headline(r)), el('p', '', advice(r))); if (r.still) out.append(el('p', 'soft', 'This clip hardly moves, so even a small change shows.'));
  const c = el('canvas', 'view'); c.setAttribute('role', 'img'); c.setAttribute('aria-label', `The last frame, the first frame, and both on top of each other. ${headline(r)}`); paintInto(c, cardSize(), x => drawCard(x, r, pics)); out.append(c);
  const b = el('button', '', 'Save picture'); b.onclick = () => savePicture('does-it-loop', cardSize(), x => drawCard(x, r, pics)); const row = el('div', 'row'); row.append(b); out.append(row);
}
async function read(file) {
  const mine = ++job, out = $('out'), v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = URL.createObjectURL(file);
  try {
    await new Promise((ok, no) => { v.onloadeddata = ok; v.onerror = () => no(new Error("this browser can't open that kind of video. MP4 with H.264 works almost everywhere")); });
    if (!(v.duration > .3)) throw new Error('that clip is too short to check'); if (v.duration > 90) throw new Error('that clip is over 90 seconds');
    const n = Math.max(4, Math.round(v.duration * RATE)), end = v.duration - .03, bar = el('progress'); bar.max = n; out.replaceChildren(el('p', '', 'Reading the frames'), bar); const frames = []; let first, last;
    for (let i = 0; i < n; i++) { const t = end * i / (n - 1); await seek(v, t); if (mine !== job) return; frames.push({ t, d: pixelsOf(v, W, H) }); bar.value = i; if (!i) first = keep(v); if (i === n - 1) last = keep(v); }
    show(findLoop(frames), [last, first]);
  } catch (e) { if (mine === job) out.replaceChildren(el('p', '', `Sorry, ${e.message}.`)); } finally { URL.revokeObjectURL(v.src); }
}
onDrop($('drop'), $('file'), files => read(files[0]));
$('demo').onclick = () => { job++; const at = (t, s) => { const c = document.createElement('canvas'); c.width = c.height = s; drawDemo(c.getContext('2d'), t, s); return c; }, frames = Array.from({ length: 43 }, (_, i) => ({ t: i / 12, d: at(i / 12, W).getContext('2d').getImageData(0, 0, W, H).data })); show(findLoop(frames), [at(42 / 12, 700), at(0, 700)]); };
