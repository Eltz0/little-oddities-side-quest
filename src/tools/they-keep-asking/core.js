const ASKS = /^(?:(?:hey|hi|ok|okay|so|but|and|wait|please|pls|bro|dude|yo|omg|lol|great video|love (?:this|it))[,!.]*\s+)*(?:how|what|whats|what's|where|wheres|where's|when|why|who|which|can|could|do|does|did|is|are|will|would|should|any(?:one|body)? (?:know|chance)|has anyone|can someone)\b/i;
// What the comment page adds around the words: names, ages, like counts, reply buttons.
const CHROME = /^(?:@[\w.-]+(?:\s*[•·]?\s*\d+ .* ago.*)?|\d+[.,]?\d*[KM]?|reply|\d+ repl(?:y|ies)|(?:show|hide|read) (?:more|less|repl.*)|\d+ (?:second|minute|hour|day|week|month|year)s? ago(?: \(edited\))?|(?:pinned|liked) by .*|translate to .*|like|dislike)$/i;
function findQuestions(text) {
  const lines = text.split(/\r?\n/).map(l => l.trim()).filter(l => l && !CHROME.test(l)), all = [];
  for (const l of lines) for (const s of sentencesIn(l)) { const q = s.replace(/^@[\w.-]+\s+/, '').trim(); if ((/\?["'”)]*$/.test(q) || ASKS.test(q) && wordsIn(q).length >= 4 && !/[!]$/.test(q)) && keyWords(q).length) all.push(q); }
  const seen = new Set(), list = all.filter(q => { const k = q.toLowerCase(); return seen.has(k) ? false : seen.add(k); }), copies = q => all.filter(a => a.toLowerCase() === q.toLowerCase()).length;
  // The most typical question leads each group. Others join the group they are closest to.
  const like = alikeness(list), order = list.map((_, i) => [i, list.reduce((s, __, j) => s + (i !== j && like(i, j) >= .4 ? 1 : 0), 0)]).sort((a, b) => b[1] - a[1] || a[0] - b[0]), groups = [];
  for (const [i] of order) { let best = null, top = .4; for (const g of groups) { const s = like(g.lead, i); if (s >= top) { best = g; top = s; } } if (best) best.at.push(i); else groups.push({ lead: i, at: [i] }); }
  const out = groups.map(g => ({ question: list[g.lead], asked: g.at.reduce((s, i) => s + copies(list[i]), 0), all: g.at.map(i => list[i]) })).sort((a, b) => b.asked - a.asked);
  return { comments: lines.length, questions: all.length, groups: out };
}
const headline = r => (!r.questions ? 'No questions in there' : r.groups[0].asked > 1 ? `Asked ${r.groups[0].asked} times, in ${r.groups[0].all.length === 1 ? 'the same words' : r.groups[0].all.length + ' different ways'}` : 'Nobody asked the same thing twice');
const DEMO = `What camera do you use for the night shots?\nThis was so relaxing\nwhich camera is that at night\nGreat video! How long did the restoration take?\nI need to know what camera you used\nlove from Cebu\nHow do you get the rust off without scratching it?\nHow long did this whole restoration take you\nbro what camera for night shots???\nWhere did you find the lamp?\ncan you do a video on the camera you use at night\nwhat do you use to get rust off\nThe ending got me\nDid you keep the lamp?`;
function cardSize(r) { return { w: 1200, h: 170 + r.groups.filter(g => g.asked > 1).slice(0, 4).length * 150 + 10 }; }
function drawCard(ctx, r) {
  const { w, h } = cardSize(r); ctx.fillStyle = '#dff3ec'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#0d2b25'; ctx.font = `700 50px ${SANS}`; ctx.fillText('What your viewers keep asking', 50, 90);
  r.groups.filter(g => g.asked > 1).slice(0, 4).forEach((g, i) => { const y = 136 + i * 150; ctx.fillStyle = '#e0592a'; ctx.font = `800 76px ${SANS}`; const n = String(g.asked); ctx.fillText(n, 50, y + 88); ctx.fillStyle = '#f6fdfa'; ctx.beginPath(); ctx.roundRect(170, y, w - 220, 128, [4, 24, 24, 24]); ctx.fill(); ctx.fillStyle = '#0d2b25'; ctx.font = `650 32px ${SANS}`; ctx.fillText(clip(ctx, g.question, w - 280), 200, y + 54); ctx.fillStyle = '#4f7369'; ctx.font = `400 26px ${SANS}`; const o = g.all.find(q => q !== g.question); if (o) ctx.fillText(clip(ctx, `also: ${o}`, w - 280), 200, y + 96); });
}
