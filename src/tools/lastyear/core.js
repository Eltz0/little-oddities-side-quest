// Pasted text can be a whole page's code or just its words.
const readAny = (name, text) => (/\.html?$/i.test(name) || !/\.\w+$/.test(name) && /<(?:!doctype|html|head|body|div|p|footer|title|h1)\b/i.test(text) ? readHtml(text) : readSource(text));
const dayFrom = iso => new Date(iso + 'T00:00:00Z');
const checkPages = (pages, now) => Object.entries(pages).map(([page, text]) => ({ page, found: check(readAny(page, text), now) }));
const place = g => (g.pages ? `on ${g.pages} pages` : g.page === '/' ? 'home page' : g.page);
// What a visitor would notice comes first.
const NOTICED = ['footer', 'deadline', 'promise', 'season', 'title', 'search data'], rank = f => (NOTICED.indexOf(f.kind) + 7) % 7;
const flat = s => s.groups.flatMap(g => g.list.map(f => ({ ...f, place: place(g) }))).sort((a, b) => rank(a) - rank(b));
const phrase = n => `${n === 1 ? 'thing' : 'things'} still living in the past`;
// A reply for the person whose site it is. X allows 280 characters, and links count as 23.
function replyText(name, s) {
  if (!s.things) return `ran lastyear on ${name} and found nothing stale. nice`;
  const all = flat(s), long = t => t.replace(/(?:https?:\/\/)?[\w-]+(?:\.[\w-]+)+\S*/g, 'x'.repeat(23)).length; let out = `ran lastyear on ${name}, found ${s.things} ${s.things === 1 ? 'thing' : 'things'} from the past:\n`, n = 0;
  for (const f of all) { const q = f.quote.length > 60 ? f.quote.slice(0, 57) + '...' : f.quote, next = `${out}\n"${q}" (${f.place})`; if (long(next) > 262) break; out = next; n++; }
  return n < all.length ? `${out}\n\nand ${all.length - n} more` : out;
}
const cardSize = () => ({ w: 1200, h: 675 });
function drawCard(ctx, name, s) {
  const { w, h } = cardSize(); drawSky(ctx, w, h); drawCloud(ctx, makeCloud(97, 300), 250, 74); drawCloud(ctx, makeCloud(388, 260, true), 1010, 80); drawCloud(ctx, makeCloud(679, 340), 930, 640, 0, [[0, 622, w, h]], .8);
  ctx.textBaseline = 'alphabetic'; dark(ctx, 48, 96, 384, 500); ctx.fillStyle = '#d6e2ee'; ctx.font = `500 18px ${CODE}`; ctx.fillText(fit(ctx, name, 324), 78, 142);
  ctx.fillStyle = '#c8f751'; const size = s.things > 99 ? 170 : s.things > 9 ? 230 : 270; ctx.font = `500 ${size}px ${TEXT}`; ctx.save(); ctx.translate(70, 420); ctx.scale(.94, 1); ctx.fillText(String(s.things), 0, 0); ctx.restore();
  ctx.fillStyle = '#fff'; ctx.font = `500 28px ${TEXT}`; lines(ctx, phrase(s.things), 300).forEach((l, i) => ctx.fillText(l, 78, 490 + i * 36)); ctx.fillStyle = '#aebccb'; ctx.font = `400 18px ${TEXT}`; ctx.fillText(`${s.read} ${s.read === 1 ? 'page' : 'pages'} read`, 78, 566);
  const all = flat(s), show = all.length > 4 ? all.slice(0, 4) : all, x = 448, bw = w - 48 - x;
  if (!show.length) { box(ctx, x, 96, bw, 500, 26, '#fff'); ctx.fillStyle = '#0b1016'; ctx.font = `500 52px ${TEXT}`; ctx.fillText('Up to date.', x + 40, 330); ctx.font = `400 24px ${TEXT}`; ctx.fillStyle = '#55616f'; ctx.fillText('Nothing here is stuck in last year.', x + 40, 376); }
  const more = all.length - show.length, bh = show.length ? Math.min(128, (500 - (show.length - 1) * 10 - (more ? 50 : 0)) / show.length) : 0;
  show.forEach((f, i) => {
    const y = 96 + i * (bh + 10); box(ctx, x, y, bw, bh, 20, '#fff'); ctx.font = `600 25px ${TEXT}`; const q = fit(ctx, f.quote, bw - 52), n = ctx.measureText(q).width; ctx.fillStyle = '#d5f97c'; ctx.fillRect(x + 24, y + bh / 2 - 10, n + 4, 13); ctx.fillStyle = '#0b1016'; ctx.fillText(q, x + 26, y + bh / 2 - 2);
    ctx.font = `500 16px ${CODE}`; const p = fit(ctx, f.place, 190), pw = ctx.measureText(p).width; ctx.fillStyle = '#0e4f9f'; ctx.fillText(p, x + bw - 26 - pw, y + bh / 2 + 32); ctx.font = `400 20px ${TEXT}`; ctx.fillStyle = '#3b4652'; ctx.fillText(fit(ctx, f.what, bw - 80 - pw), x + 26, y + bh / 2 + 32);
  });
  if (more) { ctx.fillStyle = '#0b1016'; ctx.font = `600 22px ${TEXT}`; ctx.fillText(`and ${more} more`, x + 26, 96 + 4 * (bh + 10) + 26); }
  sign(ctx, w, h, 'lastyear');
}
