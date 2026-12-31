// What people say before they get to the point. Order matters: the first match names the sentence.
const KINDS = {
  hello: /^(?:(?:hey|hi|hello|yo|what'?s up|what is up|sup|good (?:morning|evening|afternoon)|greetings|howdy)\b|welcome (?:back|to)\b|(?:my name is|it'?s (?:me|your (?:boy|girl))|i'?m [A-Z]\w+(?: here)?[,.!])|(?:how are you|hope you'?re))/i,
  ad: /\b(?:sponsor(?:ed|s|ing)?|today'?s video is brought to you|brought to you by|use (?:my )?code|promo code|percent off your first|link in the description for|thanks to \w+ for)\b/i,
  plug: /\b(?:subscribe|subscribed|hit (?:the|that) (?:like|bell)|smash (?:the|that)|like button|notification bell|drop a like|leave a like|give (?:this|it) a (?:like|thumbs)|follow me|join (?:the|my) (?:channel|discord|newsletter|patreon)|check out my|new here|on this channel|this channel|comment (?:down )?below)\b/i,
  windup: /\b(?:in (?:this|today'?s) video|today (?:we'?re|we are|i'?m|i am|we'?ll|i'?ll)|before we (?:start|begin|get (?:started|into)|dive)|without (?:further|any) (?:ado|delay)|let'?s (?:get (?:started|into it|right into)|dive (?:right )?in|jump (?:right )?in|begin)|(?:i'?m|we'?re) going to (?:show|talk|be talking|cover|go over|discuss)|stick around|stay (?:tuned|until|till)|watch (?:until|till) the end|a (?:lot|bunch) of you (?:have )?(?:asked|been asking)|i'?ve been (?:wanting|meaning) to|so,? yeah|sorry (?:for|about)|it'?s been a while)\b/i,
};
const LABEL = { hello: 'hello', plug: 'channel plug', windup: 'winding up', ad: 'ad' };
const kindOf = s => Object.keys(KINDS).find(k => KINDS[k].test(s.trim())) || null;

// Gives every sentence a start and an end. Real times win over a guess from the word count.
function timeline(text, wpm) {
  const cues = readSrt(text); let list = [];
  const spread = (s, from, to) => { const parts = sentencesIn(s), total = wordsIn(s).length || 1; let t = from; for (const p of parts) { const d = (to - from) * wordsIn(p).length / total; list.push({ text: p, from: t, to: t + d }); t += d; } };
  if (cues.length) {
    // Captions break anywhere, so join them first and keep the time of every word.
    const at = []; let all = '';
    for (const c of cues) { const w = c.text.replace(/\s+/g, ' ').split(' '); w.forEach((x, i) => at.push(c.from + (c.to - c.from) * i / w.length)); all += w.join(' ') + ' '; }
    let n = 0; for (const p of sentencesIn(all)) { const k = p.split(/\s+/).length; list.push({ text: p, from: at[n], to: at[Math.min(n + k, at.length - 1)] }); n += k; }
    return { list, timed: true };
  }
  // YouTube's own transcript: a time on its own line, or in front of the words.
  const rows = [...text.matchAll(/(?:^|\n)[ \t]*((?:\d+:)?\d{1,2}:\d{2})[ \t]*\n?([^\n]*)/g)];
  if (rows.length > 2) {
    rows.forEach((r, i) => { const from = toSeconds(r[1]), to = rows[i + 1] ? toSeconds(rows[i + 1][1]) : from + wordsIn(r[2]).length / wpm * 60; if (r[2].trim()) spread(r[2], from, Math.max(to, from)); });
    return { list, timed: true };
  }
  spread(text, 0, wordsIn(text).length / wpm * 60);
  return { list, timed: false };
}

// The video starts at the first sentence that isn't a warm-up, as long as the talk
// doesn't go straight back to warming up.
function findStart(text, wpm = 150) {
  const { list, timed } = timeline(text, wpm);
  list.forEach(s => { s.kind = kindOf(s.text); });
  let at = list.findIndex((s, i) => { if (s.kind) return false; const next = list.slice(i + 1, i + 3); return !(next.length === 2 && next.every(n => n.kind)); });
  const never = at < 0; if (never) at = list.length;
  const start = never ? (list.length ? list[list.length - 1].to : 0) : list[at].from;
  const spent = {}; list.slice(0, at).forEach(s => { const k = s.kind || 'other'; spent[k] = (spent[k] || 0) + s.to - s.from; });
  return { list, timed, at, start, never, spent, end: list.length ? list[list.length - 1].to : 0 };
}
const headline = r => (!r.list.length ? '' : r.never ? 'This never gets to the point.' : r.start < 1 ? 'It starts right away.' : `Your video starts at ${clock(r.start)}`);

const DEMO = `Hey guys, welcome back to the channel. If you're new here, my name is Sam and I make videos about old watches. Before we get started, make sure you hit the like button and subscribe, it really helps. A lot of you have been asking about this one, so I'm finally doing it. In today's video I'm going to show you something pretty crazy. So without further ado, let's get into it. This watch cost four dollars at a flea market. The seller told me it was broken. It wasn't, and what I found inside the case back is worth more than my car.`;
const COLORS = { hello: '#ff9d8d', plug: '#ffcf4a', windup: '#ffb37a', ad: '#a9afff', other: '#d8d2c4' };

function cardSize() { return { w: 1200, h: 675 }; }
function drawCard(ctx, r) {
  const { w, h } = cardSize(); ctx.fillStyle = '#fffdf7'; ctx.fillRect(0, 0, w, h);
  ctx.fillStyle = '#1b1a17'; ctx.font = `700 74px ${SANS}`; ctx.fillText(headline(r), 56, 124);
  const span = Math.max(10, Math.min(r.end, r.start * 1.7 || 30)), x = t => 56 + (w - 112) * Math.min(1, t / span), top = 184, bh = 116;
  for (const [i, s] of r.list.entries()) { if (s.from >= span) break; ctx.fillStyle = i < r.at ? COLORS[s.kind || 'other'] : '#1b1a17'; ctx.fillRect(x(s.from), top, x(s.to) - x(s.from) - 3, bh); }
  if (!r.never && r.start >= 1) { ctx.fillStyle = '#e23d28'; ctx.fillRect(x(r.start) - 4, top - 22, 8, bh + 44); }
  ctx.fillStyle = '#6b665a'; ctx.font = `500 26px ${SANS}`; ctx.fillText('0:00', 56, top + bh + 52); const e = clock(span); ctx.fillText(e, w - 56 - ctx.measureText(e).width, top + bh + 52);
  let y = 420; ctx.font = `600 32px ${SANS}`;
  for (const [k, sec] of Object.entries(r.spent).sort((a, b) => b[1] - a[1]).slice(0, 4)) { ctx.fillStyle = COLORS[k]; ctx.fillRect(56, y - 26, 30, 30); ctx.fillStyle = '#1b1a17'; ctx.fillText(`${Math.max(1, Math.round(sec))} seconds of ${LABEL[k] || 'other talk'}`, 104, y); y += 50; }
  if (!r.never && r.list[r.at]) { ctx.fillStyle = '#6b665a'; ctx.font = `400 28px ${SANS}`; const l = wrap(ctx, `First real line: "${r.list[r.at].text}"`, w - 112); ctx.fillText(l.length > 1 ? clip(ctx, l[0] + ' ' + l[1], w - 112) : l[0], 56, h - 38); }
}
