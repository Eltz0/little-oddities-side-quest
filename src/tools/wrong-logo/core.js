const SERIF = 'Georgia, "Times New Roman", serif', SANS = 'system-ui, "Segoe UI", Inter, sans-serif', MONO = 'ui-monospace, Consolas, "DejaVu Sans Mono", monospace';
const COMPANIES = [
  { name: 'Suds & Bubbles', what: 'Dog grooming', bg: '#bfe6ee', fg: '#123c4a', btn: '#123c4a', on: '#ffffff', font: SANS, round: 20 },
  { name: 'Marlowe Finch LLP', what: 'Tax lawyers', bg: '#f1ece2', fg: '#2b2620', btn: '#5a1f28', on: '#ffffff', font: SERIF, round: 0 },
  { name: "Big Ron's Septic", what: 'Tank emptying', bg: '#2f4a2c', fg: '#f4efcf', btn: '#e8a13a', on: '#231a08', font: SANS, round: 4 },
  { name: 'Orbit Kettlebell', what: 'Gym', bg: '#17171a', fg: '#f3f3f0', btn: '#ff5230', on: '#17171a', font: SANS, round: 0 },
  { name: 'Petal Post', what: 'Flower delivery', bg: '#fbdfe4', fg: '#5a1535', btn: '#a3224f', on: '#ffffff', font: SERIF, round: 24 },
  { name: 'Gravel Direct', what: 'Bulk gravel', bg: '#d9d5cc', fg: '#26251f', btn: '#26251f', on: '#ffffff', font: MONO, round: 0 },
  { name: 'Nightjar Security', what: 'Burglar alarms', bg: '#0e1f3d', fg: '#e6eeff', btn: '#e6eeff', on: '#0e1f3d', font: SANS, round: 6 },
  { name: 'Aunt Pilar Empanadas', what: 'Food truck', bg: '#f7b733', fg: '#4a1a05', btn: '#b3260d', on: '#ffffff', font: SERIF, round: 12 },
  { name: 'ToothFort Dental', what: 'Dentist', bg: '#e6f7f1', fg: '#0d4b3c', btn: '#0d7d63', on: '#ffffff', font: SANS, round: 999 },
  { name: 'Haul Yeah', what: 'Moving vans', bg: '#ff7a45', fg: '#2a0f04', btn: '#2a0f04', on: '#ffffff', font: SANS, round: 4 },
  { name: 'Quiet Pines', what: 'Campground', bg: '#dfe8d0', fg: '#253a1c', btn: '#3e6130', on: '#ffffff', font: SERIF, round: 6 },
  { name: 'Lumen & Sons', what: 'Lighthouse repair', bg: '#24304a', fg: '#ffeeb8', btn: '#ffeeb8', on: '#24304a', font: SERIF, round: 2 },
];
const PER = 6;
const pick = turn => Array.from({ length: PER }, (_, i) => COMPANIES[(turn * PER + i) % COMPANIES.length]);

// Longest first, so "all-in-one platform" is taken before "platform".
const EMPTY_WORDS = `all-in-one platform|all-in-one solution|work smarter|not harder|next level|next-level|take your business|save time|save money|time and money|grow with confidence|grow your business|with confidence|peace of mind|in one place|one place|made easy|made simple|made for you|built for you|built for teams|designed for you|trusted by thousands|trusted partner|best in class|best-in-class|world-class|cutting-edge|state-of-the-art|game-changing|game changer|end-to-end|one-stop shop|data-driven|ai-powered|powered by ai|results-driven|customer-centric|your way|you love|you need|like never before|the future of|the modern way|and more|so you can focus on what matters|what matters most|what matters|focus on what matters|delight your customers|delight customers|all-in-one|supercharge|supercharged|unlock|unleash|elevate|empower|empowers|empowering|streamline|streamlines|streamlined|transform|transforms|transforming|revolutionize|revolutionary|reimagine|reimagined|seamless|seamlessly|effortless|effortlessly|powerful|innovative|innovation|intelligent|smart|smarter|robust|scalable|scale|flexible|comprehensive|ultimate|leading|premier|premium|quality|excellence|solution|solutions|platform|experience|experiences|journey|success|potential|possibilities|productivity|efficiency|simple|easy|fast|better|faster|modern|holistic|synergy|leverage|optimize|boost|maximize|discover|delight|passionate|bespoke|curated`.split('|').sort((a, b) => b.length - a.length);
const EMPTY_RE = new RegExp(`(?<![\\w-])(?:${EMPTY_WORDS.map(w => w.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&').replace(/ /g, '\\s+')).join('|')})(?![\\w-])`, 'gi');
function markEmpty(text) {
  const parts = []; let at = 0, count = 0;
  for (const m of text.matchAll(EMPTY_RE)) { if (m.index > at) parts.push({ text: text.slice(at, m.index) }); parts.push({ text: m[0], empty: true }); at = m.index + m[0].length; count += m[0].split(/\s+/).length; }
  if (at < text.length) parts.push({ text: text.slice(at) });
  const words = (text.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) || []).length;
  return { parts, empty: count, words };
}

const escapeRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const rebrand = (text, brand, name) => (brand.trim() ? text.replace(new RegExp(`(?<![\\p{L}\\p{N}])${escapeRe(brand.trim())}(?![\\p{L}\\p{N}])`, 'giu'), () => name) : text);

function verdict(votes) {
  const done = votes.filter(v => v !== null).length, fits = votes.filter(v => v === true).length;
  if (done < votes.length) return done ? `${votes.length - done} left to judge.` : 'Does it work for them? Tap under each one.';
  if (!fits) return `It fits none of them. This one is yours.`;
  if (fits === votes.length) return `It works for all ${votes.length}. It could be anyone.`;
  return `It works for ${fits} of ${votes.length} companies that aren't you.`;
}

function wrapText(ctx, text, max) { const out = []; let line = ''; for (const w of text.split(/\s+/)) { const t = line ? line + ' ' + w : w; if (line && ctx.measureText(t).width > max) { out.push(line); line = w; } else line = t; } if (line) out.push(line); return out; }
function cardSize() { return { w: 1500, h: 1180 }; }
function drawCard(ctx, companies, copy, votes) {
  const { w, h } = cardSize(), gap = 28, side = 40, top = 40, cw = (w - side * 2 - gap * 2) / 3, ch = 460;
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h);
  companies.forEach((c, i) => {
    const x = side + (i % 3) * (cw + gap), y = top + Math.floor(i / 3) * (ch + gap), pad = 30;
    ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, cw, ch, 22); ctx.clip();
    ctx.fillStyle = c.bg; ctx.fillRect(x, y, cw, ch);
    ctx.fillStyle = c.fg; ctx.font = `700 25px ${c.font}`; ctx.fillText(c.name, x + pad, y + 50);
    ctx.globalAlpha = .8; ctx.font = `400 20px ${c.font}`; ctx.fillText(c.what, x + pad, y + 80); ctx.globalAlpha = 1;
    ctx.font = `600 20px ${c.font}`; const bw = ctx.measureText(copy.cta).width + 44, by = y + ch - pad - 48;
    ctx.font = `400 21px ${c.font}`; const sub = wrapText(ctx, rebrand(copy.sub, copy.brand, c.name), cw - pad * 2).slice(0, 3);
    let size = 40, head; do { ctx.font = `700 ${size}px ${c.font}`; head = wrapText(ctx, rebrand(copy.headline, copy.brand, c.name), cw - pad * 2); size -= 2; } while (size > 22 && head.length * size * 1.12 > by - y - 130 - sub.length * 28);
    size += 2;
    let ty = by - 28 - sub.length * 28 - 6 - head.length * size * 1.12 + size;
    ctx.fillStyle = c.fg; head.forEach(l => { ctx.fillText(l, x + pad, ty); ty += size * 1.12; });
    ctx.font = `400 21px ${c.font}`; ty = by - 24 - (sub.length - 1) * 28; sub.forEach(l => { ctx.fillText(l, x + pad, ty); ty += 28; });
    if (copy.cta) { ctx.fillStyle = c.btn; ctx.beginPath(); ctx.roundRect(x + pad, by, bw, 48, Math.min(c.round, 24)); ctx.fill(); ctx.fillStyle = c.on; ctx.font = `600 20px ${c.font}`; ctx.fillText(copy.cta, x + pad + 22, by + 31); }
    ctx.restore();
  });
  ctx.fillStyle = '#0b1016'; ctx.font = `600 52px ${TEXT}`;
  ctx.fillText(votes.every(v => v !== null) ? verdict(votes) : 'Same words. Which one is yours?', side, h - 62);
}
