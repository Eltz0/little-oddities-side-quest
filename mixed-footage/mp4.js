'use strict';
// Reads what an MP4 or MOV file says about itself, without ffmpeg. Only the index at the start or end is read, never the picture.
// get(from, length) hands back a Uint8Array. The answer has the same shape as ffprobe's, so readClip can take either.
const kind = (d, at) => String.fromCharCode(d.getUint8(at), d.getUint8(at + 1), d.getUint8(at + 2), d.getUint8(at + 3));
function* boxesIn(d, from, to) {
  while (from + 8 <= to) { let size = d.getUint32(from), head = 8; const type = kind(d, from + 4); if (size === 1) { if (from + 16 > to) return; size = Number(d.getBigUint64(from + 8)); head = 16; } else if (size === 0) size = to - from; if (size < head || from + size > to) return; yield { type, from: from + head, to: from + size }; from += size; }
}
const inside = (d, b, ...path) => path.reduce((at, t) => at && [...boxesIn(d, at.from, at.to)].find(x => x.type === t), b);
function readTrack(d, trak) {
  const mdia = inside(d, trak, 'mdia'), hdlr = inside(d, mdia, 'hdlr'), what = hdlr && kind(d, hdlr.from + 8); if (what !== 'vide' && what !== 'soun') return null;
  const mdhd = inside(d, mdia, 'mdhd'), long = d.getUint8(mdhd.from) === 1, scale = d.getUint32(mdhd.from + (long ? 20 : 12)), table = inside(d, mdia, 'minf', 'stbl'), stsd = inside(d, table, 'stsd'), entry = stsd && [...boxesIn(d, stsd.from + 8, stsd.to)][0]; if (!entry) return null;
  if (what === 'soun') { const v = d.getUint16(entry.from + 8), hz = v === 2 ? d.getFloat64(entry.from + 32) : d.getUint32(entry.from + 24) / 65536; return { codec_type: 'audio', codec_name: entry.type.trim(), sample_rate: String(Math.round(hz >= 1000 ? hz : scale)) }; }
  const w = d.getUint16(entry.from + 24), h = d.getUint16(entry.from + 26), more = [...boxesIn(d, entry.from + 78, entry.to)], out = { codec_type: 'video', codec_name: entry.type.trim(), width: w, height: h };
  const colr = more.find(b => b.type === 'colr' && /nclx|nclc/.test(kind(d, b.from))), curve = colr && d.getUint16(colr.from + 6); if (curve === 16) out.color_transfer = 'smpte2084'; if (curve === 18) out.color_transfer = 'arib-std-b67';
  const fiel = more.find(b => b.type === 'fiel'); if (fiel && d.getUint8(fiel.from) === 2) out.field_order = 'tt';
  // The phone writes which way up it was held as a small grid of numbers.
  const tkhd = inside(d, trak, 'tkhd'), grid = tkhd.from + (d.getUint8(tkhd.from) === 1 ? 52 : 40), a = d.getInt32(grid), b = d.getInt32(grid + 4); if (a === 0 && b !== 0) out.side_data_list = [{ rotation: b > 0 ? -90 : 90 }];
  // How long each frame stays up. One odd frame at the end is normal. More than that is an uneven frame rate.
  const stts = inside(d, table, 'stts'), n = stts ? d.getUint32(stts.from + 4) : 0, holds = new Map(); let frames = 0, ticks = 0; for (let i = 0; i < n; i++) { const count = d.getUint32(stts.from + 8 + i * 8), hold = d.getUint32(stts.from + 12 + i * 8); holds.set(hold, (holds.get(hold) || 0) + count); frames += count; ticks += count * hold; }
  if (!frames || !ticks) return null; const usual = [...holds].sort((x, y) => y[1] - x[1])[0][0], odd = [...holds].reduce((s, [hold, count]) => s + (Math.abs(hold - usual) > Math.max(1, usual * .1) ? count : 0), 0), uneven = odd > Math.max(1, frames * .005);
  out.avg_frame_rate = uneven ? `${frames * scale}/${ticks}` : near(frames * scale / ticks, scale / usual); out.r_frame_rate = uneven ? `${frames * scale * 1.5}/${ticks}` : out.avg_frame_rate; out.seconds = ticks / scale; return out;
}
// 29.97 and 23.976 are really 30000/1001 and 24000/1001.
const RATES = [[24000, 1001], [24, 1], [25, 1], [30000, 1001], [30, 1], [48000, 1001], [48, 1], [50, 1], [60000, 1001], [60, 1], [100, 1], [120000, 1001], [120, 1], [240, 1]];
const near = (...found) => { for (const f of found) { const hit = RATES.map(([a, b]) => [Math.abs(a / b - f) / f, a, b]).sort((x, y) => x[0] - y[0])[0]; if (hit[0] < .0004) return `${hit[1]}/${hit[2]}`; } return `${Math.round(found[0] * 1000)}/1000`; };
async function readMp4(get, size) {
  let at = 0, moov = null;
  for (let i = 0; i < 200 && at + 8 <= size; i++) { const b = await get(at, Math.min(16, size - at)), d = new DataView(b.buffer, b.byteOffset, b.byteLength); let len = d.getUint32(0); const type = kind(d, 4); if (!i && !/ftyp|moov|mdat|wide|free|skip|pnot/.test(type)) return null; if (len === 1 && b.byteLength >= 16) len = Number(d.getBigUint64(8)); if (!len) len = size - at; if (type === 'moov') { moov = [at, len]; break; } if (len < 8) return null; at += len; }
  if (!moov || moov[1] > 2e8) return null; const b = await get(...moov), d = new DataView(b.buffer, b.byteOffset, b.byteLength), top = [...boxesIn(d, 0, d.byteLength)][0]; if (!top) return null; const streams = [...boxesIn(d, top.from, top.to)].filter(x => x.type === 'trak').map(t => readTrack(d, t)).filter(Boolean), v = streams.find(s => s.codec_type === 'video'); return v ? { streams, format: { duration: String(v.seconds) } } : null;
}
module.exports = { readMp4 };
