const PARTS = {
  hair: 'hair|ponytail|braids?|bun|dreadlocks|curls|mohawk|afro|bangs', eyes: 'eyes', beard: 'beard|moustache|mustache|stubble|goatee',
  head: 'hat|cap|beanie|helmet|hood|crown|headscarf|bandana|fedora|beret', glasses: 'glasses|sunglasses|spectacles|goggles|eyepatch',
  outer: 'jacket|coat|raincoat|trench ?coat|blazer|cloak|cape|parka|overcoat|cardigan|vest|robe|armou?r|spacesuit|suit|uniform|overalls|jumpsuit',
  top: 'shirt|t-shirt|tee|hoodie|sweater|jumper|blouse|tank top|turtleneck|dress|gown|kimono|tunic', legs: 'jeans|trousers|pants|skirt|shorts|leggings|kilt',
  feet: 'boots|shoes|sneakers|sandals|heels|slippers', extra: 'scarf|necklace|tie|bow tie|gloves|belt|backpack|satchel|bag|umbrella|sword|lantern|camera|ring|watch|earrings?|scar|tattoo',
};
const NAME = { outer: 'jacket or suit', top: 'top or dress', extra: 'props', head: 'hat', legs: 'legs', feet: 'shoes' };
// Words that describe a thing, so "a worn red leather jacket" keeps all of "worn red leather".
const DESCRIBES = new Set(`red blue green yellow orange purple pink black white grey gray brown navy teal crimson scarlet maroon burgundy gold golden silver beige tan cream olive khaki turquoise blonde blond auburn ginger brunette dark light pale bright deep faded neon long short shoulder-length shaved messy curly wavy straight braided tied slicked wet thick thin bushy trimmed full round square oversized baggy tight fitted torn ripped worn tattered old new vintage muddy clean dirty dusty leather denim wool woolen woollen cotton silk linen fur velvet knitted plaid striped checkered floral polka-dot hooded sleeveless long-sleeved puffy padded heavy patched high-heeled knee-high ankle running hiking rubber wide-brimmed straw baseball fishing pilot military school lab hazel amber small large big tiny double-breasted three-piece salt-and-pepper bald greying graying aviator reading mirrored brass wooden rusty paper`.split(' '));
const NOT_NAMES = new Set('The A An In On At As He She They It His Her Their Its Shot Scene Close Wide Medium Cut Camera Slow Then Now And But With Extreme Low High Over Aerial Tracking Pan Zoom Night Day Morning Evening Same Later Cinematic Establishing Inside Outside Rain Sunset Sunrise Dawn Dusk Interior Exterior INT EXT'.split(' '));

const readShots = text => text.split(/\r?\n/).map(l => l.replace(/^\s*(?:shot|scene|clip)?\s*#?\d+\s*[.):-]?\s*/i, '').trim()).filter(l => /\p{L}/u.test(l));
const escapeRe = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// A name is a capitalised word that turns up in two shots or more.
function findNames(shots, extra = '') {
  const given = extra.split(',').map(s => s.trim()).filter(Boolean), seen = new Map();
  shots.forEach((s, i) => { for (const m of s.matchAll(/\b[A-Z][a-z]{2,}\b/g)) if (!NOT_NAMES.has(m[0]) && !Object.values(PARTS).some(p => new RegExp(`^(?:${p})$`, 'i').test(m[0]))) (seen.get(m[0]) || seen.set(m[0], new Set()).get(m[0])).add(i); });
  const found = [...seen].filter(([, at]) => at.size > 1).sort((a, b) => b[1].size - a[1].size).map(([n]) => n);
  return [...new Set([...given, ...found])].slice(0, 6);
}

function readLook(shot, names) {
  // Which name was mentioned last before a given spot? With none before it, the first one after.
  const at = names.flatMap(n => [...shot.matchAll(new RegExp(`(?<![\\p{L}])${escapeRe(n)}(?![\\p{L}])`, 'giu'))].map(m => ({ n, i: m.index }))).sort((a, b) => a.i - b.i);
  const owner = i => { const before = at.filter(x => x.i <= i); return before.length ? before[before.length - 1].n : at.length ? at[0].n : null; };
  const looks = new Map(at.map(x => [x.n, {}]));
  for (const [part, words] of Object.entries(PARTS)) for (const m of shot.matchAll(new RegExp(`(?<![\\w-])(?:${words})(?![\\w-])`, 'gi'))) {
    const who = owner(m.index); if (!who) continue;
    const said = shot.slice(0, m.index).split(/([,.;:])/).pop().trim().split(/\s+/), keep = [];
    while (said.length && (DESCRIBES.has(said[said.length - 1].toLowerCase()) || (keep.length && said[said.length - 1].toLowerCase() === 'and' && said.length > 1 && DESCRIBES.has(said[said.length - 2].toLowerCase())))) keep.unshift(said.pop().toLowerCase());
    const list = looks.get(who)[part] || (looks.get(who)[part] = []), text = [...keep, m[0].toLowerCase()].join(' '); if (!list.includes(text)) list.push(text);
  }
  return looks;
}
const same = (a, b) => { const bag = s => s.replace(/gray/g, 'grey').split(' ').filter(w => w !== 'and').sort().join(' '); return bag(a) === bag(b); };
// "red jacket" after "worn red leather jacket" says less, but it doesn't say anything different.
const agrees = (a, b) => { const x = a.replace(/gray/g, 'grey').split(' '), y = b.replace(/gray/g, 'grey').split(' '); return same(a, b) || x.every(w => y.includes(w)) || y.every(w => x.includes(w)); };

function checkShots(text, extra) {
  const shots = readShots(text), names = findNames(shots, extra), looks = shots.map(s => readLook(s, names)), people = [];
  for (const name of names) {
    const inShot = looks.map(l => l.get(name) || null), rows = [];
    for (const part of Object.keys(PARTS)) {
      let last = null; const cells = inShot.map(l => { if (!l) return { state: 'away' }; const now = l[part]; if (!now) return { state: last ? 'gone' : 'none', text: '' };
        const text = now.join(', '); const state = !last ? 'first' : now.some(n => last.some(o => agrees(n, o))) ? 'same' : 'changed'; if (state !== 'same' || !last.some(o => o.length > text.length)) last = now; return { state, text }; });
      if (cells.some(c => c.text)) rows.push({ part, name: NAME[part] || part, cells });
    }
    people.push({ name, shots: inShot.filter(Boolean).length, rows, changes: rows.reduce((n, r) => n + r.cells.filter(c => c.state === 'changed').length, 0), dropped: rows.reduce((n, r) => n + r.cells.filter(c => c.state === 'gone').length, 0) });
  }
  return { shots, people: people.filter(p => p.rows.length) };
}
const headline = r => { const n = r.people.reduce((s, p) => s + p.changes, 0); return !r.people.length ? "I couldn't find a character" : n ? `${r.people.reduce((a, b) => (b.changes > a.changes ? b : a)).name} changed ${n === 1 ? 'once' : n + ' times'} in ${r.shots.length} shots` : `Nobody changed in ${r.shots.length} shots`; };

const DEMO = `1. Wide shot, Mara with short black hair walks along the pier in a yellow raincoat and rubber boots, carrying a brass lantern
2. Close-up of Mara, short black hair, yellow raincoat, looking at the sea
3. Mara holds up the brass lantern, long black hair blowing, red jacket, storm behind her
4. Low angle, Mara climbs the ladder in a yellow raincoat and leather boots
5. Mara at the top, short black hair, yellow raincoat, wooden lantern in her hand`;

function cardSize(r) { const p = lead(r); return { w: 1400, h: 196 + (p ? p.rows.length : 0) * 104 + 60 }; }
const lead = r => [...r.people].sort((a, b) => b.changes - a.changes)[0];
function drawCard(ctx, r) {
  const { w, h } = cardSize(r), p = lead(r); ctx.fillStyle = '#fbeee6'; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#2a1416'; ctx.font = `700 50px ${SANS}`; ctx.fillText(headline(r), 48, 84); if (!p) return;
  const cols = Math.min(6, r.shots.length), left = 220, cw = (w - left - 48) / cols;
  ctx.font = `600 24px ${SANS}`; for (let i = 0; i < cols; i++) ctx.fillText(`Shot ${i + 1}`, left + i * cw + 12, 156);
  p.rows.forEach((row, k) => { const y = 176 + k * 104; ctx.fillStyle = '#2a1416'; ctx.font = `600 24px ${SANS}`; ctx.fillText(clip(ctx, row.name, left - 60), 48, y + 56);
    row.cells.slice(0, cols).forEach((c, i) => { const x = left + i * cw; ctx.fillStyle = c.state === 'changed' ? '#e8482f' : c.text ? '#fffaf6' : '#f4dfd4'; ctx.fillRect(x, y, cw - 8, 96); ctx.fillStyle = c.state === 'changed' ? '#fff' : '#2a1416'; ctx.font = `${c.state === 'changed' ? 700 : 400} 23px ${SANS}`; if (c.state === 'gone') { ctx.fillStyle = '#a98576'; ctx.fillText('not said', x + 12, y + 56); } else wrap(ctx, c.text || '', cw - 32).slice(0, 3).forEach((l, n, all) => ctx.fillText(clip(ctx, l, cw - 30), x + 12, y + 56 - (all.length - 1) * 14 + n * 28)); }); });
}
