let job = 0;
function show(clips, where, skipped = []) {
  const r = compare(clips), left = skipped.length ? ` I couldn't read ${skipped.length === 1 ? skipped[0] : skipped.length + ' files'}. The command below may.` : '';
  put(countCard({ where, num: r.trouble, what: r.trouble ? `of ${r.list.length} clips to convert before you start` : `problems in ${r.list.length} ${r.list.length === 1 ? 'clip' : 'clips'}`, read: `Most of your footage is ${timeline(r)}.${left}`, buttons: [picture('mixed-footage', cardSize(r), x => drawCard(x, r))] }),
    listOf(r.list.map(c => bullet(c.level, c.name, el('div', 'specs', ...shown(c).map(([k, t]) => el('span', c.odd.includes(k) ? 'tag odd' : 'tag', t))), ...c.why.map(x => el('div', '', american(x[1])))))));
}
onDrop($('drop'), $('file'), async files => {
  const mine = ++job, clips = [], skipped = []; $('result').replaceChildren(el('p', 'soft', `Reading ${files.length} ${files.length === 1 ? 'clip' : 'clips'}...`));
  for (const f of files.slice(0, 500)) { let c = null; try { const found = await readMp4(async (at, n) => new Uint8Array(await f.slice(at, at + n).arrayBuffer()), f.size); c = found && readClip(f.name, found); } catch { /* it goes on the list below */ } if (mine !== job) return; if (c) clips.push(c); else skipped.push(f.name); }
  if (!clips.length) return oops("I couldn't read those. This page takes MP4 and MOV. The command below reads other formats too."); show(clips, null, skipped);
});
onDemo(() => { job++; show(DEMO.map(([name, json]) => readClip(name, json)), 'made-up shoot'); });
