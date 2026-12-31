const $ = id => document.getElementById(id);
const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text !== undefined) n.textContent = text; return n; };
function download(name, text, type = 'text/plain') { const a = document.createElement('a'); a.download = name; a.href = URL.createObjectURL(new Blob([text], { type })); a.click(); }
// Shows the tool's own picture on the page and saves the same thing.
function paintInto(canvas, size, draw) { canvas.width = size.w; canvas.height = size.h; draw(canvas.getContext('2d')); }
function savePicture(name, size, draw) { const c = document.createElement('canvas'); paintInto(c, size, draw); const a = document.createElement('a'); a.download = name + '.png'; a.href = c.toDataURL('image/png'); a.click(); }
function onDrop(box, input, take) {
  input.addEventListener('change', () => input.files.length && take([...input.files]));
  for (const n of ['dragenter', 'dragover']) box.addEventListener(n, e => { e.preventDefault(); box.classList.add('over'); });
  for (const n of ['dragleave', 'drop']) box.addEventListener(n, () => box.classList.remove('over'));
  box.addEventListener('drop', e => { e.preventDefault(); if (e.dataTransfer.files.length) take([...e.dataTransfer.files]); });
}
