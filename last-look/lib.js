'use strict';
// Turns what ffmpeg prints into a list of things worth a look before you upload.
const n = (s, re) => { const m = s.match(re); return m ? Number(m[1]) : null; };
function readLog(log, info) {
  const spans = [], length = info.length, push = (kind, from, to) => spans.push({ kind, from: Math.max(0, from), to: Math.min(length, to), long: Math.min(length, to) - Math.max(0, from) });
  for (const m of log.matchAll(/black_start:\s*(-?[\d.]+)\s+black_end:\s*([\d.]+)/g)) push('black', +m[1], +m[2]);
  for (const [kind, a, b] of [['frozen', /freeze_start:\s*(-?[\d.]+)/g, /freeze_end:\s*([\d.]+)/g], ['silent', /silence_start:\s*(-?[\d.]+)/g, /silence_end:\s*([\d.]+)/g]]) { const s = [...log.matchAll(a)].map(m => +m[1]), e = [...log.matchAll(b)].map(m => +m[1]); s.forEach((from, i) => push(kind, from, e[i] === undefined ? length : e[i])); }
  const tail = log.slice(log.lastIndexOf('Integrated loudness'));
  return { spans, loud: log.includes('Integrated loudness') ? n(tail, /I:\s*(-?[\d.]+)\s*LUFS/) : null, peak: log.includes('True peak') ? n(tail, /Peak:\s*(-?[\d.]+)\s*dBFS/) : null };
}
function readInfo(json) {
  const v = (json.streams || []).find(s => s.codec_type === 'video' && !(s.disposition && s.disposition.attached_pic)), a = (json.streams || []).find(s => s.codec_type === 'audio'); if (!v) return null;
  const [x, y] = (v.avg_frame_rate || '0/1').split('/').map(Number), turned = Math.abs(((v.side_data_list || []).find(d => d.rotation) || {}).rotation || 0) % 180 === 90;
  return { w: turned ? v.height : v.width, h: turned ? v.width : v.height, fps: y ? x / y : 0, length: Number((json.format || {}).duration || v.duration || 0), sound: !!a, vEnd: Number(v.duration) || null, aEnd: a ? Number(a.duration) || null : null };
}
const say = s => (s < 1 ? `${s.toFixed(2)} seconds` : `${s.toFixed(1)} seconds`);
function judge(info, log) {
  const { spans, loud, peak } = readLog(log, info), found = [], add = (level, at, what, why = '') => found.push({ level, at, what, why }), frame = 1 / (info.fps || 30), black = spans.filter(s => s.kind === 'black');
  const nearStart = s => s.from <= frame * 1.5, nearEnd = s => s.to >= info.length - Math.max(.12, frame * 3), inBlack = s => black.some(b => b.from <= s.from + .1 && b.to >= s.to - .1);
  for (const s of black) {
    if (nearStart(s) && nearEnd(s)) add('stop', 0, 'The whole video is black'); else if (nearStart(s)) add(s.long > .5 ? 'stop' : 'look', 0, `It opens on ${say(s.long)} of black`, 'People decide in the first second.');
    else if (nearEnd(s)) { if (s.long > 2) add(s.long > 5 ? 'stop' : 'look', s.from, `It ends on ${say(s.long)} of black`, 'Is the export range too long?'); }
    else if (s.long < .5) add('stop', s.from, `A flash of black, ${Math.max(1, Math.round(s.long / frame))} ${Math.round(s.long / frame) <= 1 ? 'frame' : 'frames'} long`, 'Usually a gap between two clips.'); else add('look', s.from, `${say(s.long)} of black in the middle`);
  }
  for (const s of spans.filter(x => x.kind === 'frozen' && !inBlack(x))) add(s.long > 8 ? 'stop' : 'look', s.from, `The picture doesn't move for ${say(s.long)}`, 'Fine for a still or a title card. A problem if a clip froze.');
  if (!info.sound) add('stop', 0, 'There is no sound at all', 'The file has no audio track.'); else {
    for (const s of spans.filter(x => x.kind === 'silent')) { if (s.long > info.length * .95) add('stop', 0, 'The whole video is silent', 'It has an audio track with nothing on it.'); else if (nearStart(s) && s.long > 1) add('look', 0, `No sound for the first ${say(s.long)}`); else if (nearEnd(s)) { if (s.long > 3) add('look', s.from, `No sound for the last ${say(s.long)}`); } else if (!nearStart(s)) add(s.long > 4 ? 'stop' : 'look', s.from, `${say(s.long)} of silence`, 'Is a clip muted, or is the music missing?'); }
    if (peak !== null && peak > 0) add('look', null, `The loudest moment is over the limit, at +${peak.toFixed(1)} dB`, 'It can crackle after upload. Turn the master down a little.');
    if (loud !== null && loud < -24 && loud > -69) add('look', null, `It is quiet, at ${loud.toFixed(0)} LUFS`, 'YouTube turns loud videos down but leaves quiet ones quiet.');
    if (info.vEnd && info.aEnd && info.aEnd - info.vEnd > .5) add('stop', info.vEnd, `The sound goes on ${say(info.aEnd - info.vEnd)} after the picture`); else if (info.vEnd && info.aEnd && info.vEnd - info.aEnd > 3) add('look', info.aEnd, `The picture goes on ${say(info.vEnd - info.aEnd)} after the sound`);
  }
  if (Math.min(info.w, info.h) < 720) add('look', null, `It is small, at ${info.w} x ${info.h}`, 'Is that the draft export?'); if (info.w % 2 || info.h % 2) add('look', null, `Odd size, ${info.w} x ${info.h}`, 'Some players need even numbers.');
  found.sort((a, b) => (a.at === null) - (b.at === null) || a.at - b.at); return { info, spans, loud, peak, found, bad: found.filter(f => f.level === 'stop').length };
}
// One character per slice of the video, for the strip in the terminal.
function strip(spans, length, kind, width = 60) { const row = Array(width).fill(false); for (const s of spans.filter(x => x.kind === kind)) { const a = Math.floor(s.from / length * width), b = Math.max(a + 1, Math.ceil(s.to / length * width - 1e-6)); for (let i = a; i < b && i < width; i++) row[i] = true; } return row; }
module.exports = { readLog, readInfo, judge, strip };
