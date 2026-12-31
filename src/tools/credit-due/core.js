const LICENCES = [
  ['CC0', /\bcc[\s-]?0\b|creative ?commons zero|publicdomain\/zero/i, { free: true }], ['Public domain', /\bpublic domain\b|publicdomain\/mark/i, { free: true }],
  ['CC BY-NC-SA', /\bby-nc-sa\b/i, { nc: true, sa: true }], ['CC BY-NC-ND', /\bby-nc-nd\b/i, { nc: true, nd: true }], ['CC BY-NC', /\bby-nc\b|non-?commercial/i, { nc: true }], ['CC BY-ND', /\bby-nd\b|no ?derivatives/i, { nd: true }], ['CC BY-SA', /\bby-sa\b|share-?alike/i, { sa: true }], ['CC BY', /\bcc[\s-]?by\b|licenses\/by\/|creative commons attribution/i, {}],
  ['Pexels, Pixabay or Unsplash licence', /\b(?:pexels|pixabay|unsplash)\b/i, { own: true }], ['Paid or library licence', /\b(?:epidemic sound|artlist|storyblocks|envato|audiojungle|musicbed|soundstripe|shutterstock|getty|adobe stock|motion array)\b/i, { paid: true }], ['YouTube Audio Library', /\byoutube audio library\b/i, { own: true }],
];
function splitItems(text) {
  const t = text.replace(/\r/g, '').trim(); if (!t) return []; let parts = t.split(/\n\s*\n/);
  // One long list with no gaps: every line that isn't just a link or a licence starts a new credit.
  if (parts.length === 1) { parts = []; for (const l of t.split('\n')) { const tail = /^\s*(?:https?:|licen[cs]e|source|link|cc(?:[\s-]|0)|creative commons|music promoted|free download|artist|author|by\s)/i.test(l); if (tail && parts.length) parts[parts.length - 1] += '\n' + l; else parts.push(l); } }
  return parts.map(p => p.trim()).filter(p => /[\p{L}\p{N}]/u.test(p) && !/^(?:music|credits?|footage|sources?|attributions?|sound effects?)\s*:?$/i.test(p));
}
function checkCredit(raw, { money = true, changed = true } = {}) {
  const links = raw.match(/https?:\/\/[^\s)>\]]+/g) || [], licenceLink = links.find(l => /creativecommons\.org|\/licen[cs]e/i.test(l)), source = links.find(l => l !== licenceLink), found = LICENCES.find(([, re]) => re.test(raw)), rule = found ? found[2] : null, words = raw.replace(/https?:\/\/\S+/g, ' ');
  const by = words.match(/(?:\bby|\bartist:|\bauthor:|\bphoto(?:grapher)?:|©)\s+([\p{Lu}\p{N}@][^\n,;(|\[]*)/u) || words.match(/^[^\n]*?\S\s+[-–|]\s+([\p{L}\p{N}@][^\n(|\[]*)/u), title = words.split('\n')[0].replace(/^\s*(?:music|song|track|footage|video|photo|image|sound|sfx)\s*:\s*/i, '').split(/\s+(?:by|[-–|])\s+/i)[0].replace(/["“”]/g, '').trim();
  const has = { title: title.length > 1 && !/^(?:cc|creative|licen)/i.test(title), creator: !!by, source: !!source, licence: !!found, link: !!licenceLink || !!(rule && (rule.own || rule.paid || rule.free)) }, stop = [], ask = [], needs = !rule || !rule.free;
  if (!found) stop.push('It names no licence, so nobody can tell that you may use it.');
  if (rule && rule.nc && money) stop.push(`${found[0]} doesn't allow commercial use, and a video with ads or a sponsor usually counts.`);
  if (rule && rule.nd && changed) stop.push(`${found[0]} doesn't allow changed versions, and that includes setting music to picture.`); if (rule && rule.sa) ask.push('Share-alike can ask you to release your own version under the same licence. Read it before you use this one.');
  if (rule && rule.paid) ask.push('Keep the receipt or licence certificate. The credit alone won\'t clear a claim.');
  if (needs && !has.creator) (rule && !rule.own && !rule.paid ? stop : ask).push('It doesn\'t say who made it.'); if (needs && !has.source) (rule && !rule.own && !rule.paid ? stop : ask).push('It has no link to where you got it.'); if (found && /^CC BY/.test(found[0]) && !licenceLink) ask.push('Add a link to the licence.');
  return { raw, title: has.title ? title : 'Untitled', creator: by ? by[1].trim().replace(/[.\s]+$/, '') : null, licence: found ? found[0] : null, has, stop, ask, level: stop.length ? 'stop' : ask.length ? 'ask' : 'good' };
}
const checkCredits = (text, how) => splitItems(text).map(i => checkCredit(i, how));
const headline = l => { const n = l.filter(c => c.level === 'stop').length; return n ? `${n} of ${l.length} credits ${n === 1 ? 'needs' : 'need'} fixing` : l.some(c => c.level === 'ask') ? 'Nearly there' : 'Every credit is complete'; };
const DEMO = `Morning Tram by Lena Okafor\nhttps://music.example/morning-tram\nCC BY 4.0 https://creativecommons.org/licenses/by/4.0/\n\nNight Harbour by The Paper Lamps\nhttps://music.example/night-harbour\nCC BY-NC 4.0 https://creativecommons.org/licenses/by-nc/4.0/\n\nDrone shot of a lighthouse\nCC BY 3.0\n\nRain on tin roof, found on a forum\n\nOld harbour map, public domain\nhttps://maps.example/harbour`;
function cardSize(l) { return { w: 1200, h: 160 + Math.min(5, l.length) * 118 + 16 }; }
function drawCard(ctx, l) {
  const { w, h } = cardSize(l); ctx.fillStyle = '#f4f7f9'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#12232e'; ctx.font = `700 52px ${SANS}`; ctx.fillText(headline(l), 50, 92);
  l.slice(0, 5).forEach((c, i) => { const y = 140 + i * 118, hue = { stop: '#b3261e', ask: '#9a6700', good: '#14663c' }[c.level]; ctx.fillStyle = '#fff'; ctx.fillRect(50, y, w - 100, 104); ctx.strokeStyle = hue; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath(); if (c.level === 'good') { ctx.moveTo(78, y + 54); ctx.lineTo(92, y + 68); ctx.lineTo(116, y + 38); } else { ctx.moveTo(82, y + 38); ctx.lineTo(112, y + 68); ctx.moveTo(112, y + 38); ctx.lineTo(82, y + 68); } ctx.stroke(); ctx.fillStyle = '#12232e'; ctx.font = `650 31px ${SANS}`; ctx.fillText(clip(ctx, c.title, 640), 146, y + 44); ctx.fillStyle = '#5a6f7d'; ctx.font = `500 26px ${SANS}`; const t = c.licence || 'no licence'; ctx.fillText(t, w - 74 - ctx.measureText(t).width, y + 44); ctx.fillStyle = hue; ctx.font = `400 25px ${SANS}`; ctx.fillText(clip(ctx, c.stop[0] || c.ask[0] || 'Complete', w - 240), 146, y + 82); });
}
