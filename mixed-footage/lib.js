'use strict';
const rate = s => { const [a, b] = String(s || '0/1').split('/').map(Number); return b ? a / b : 0; };
const nice = f => String(Number(f.toFixed(2)));
const HDR = { 'arib-std-b67': 'HLG', smpte2084: 'HDR10' };
function readClip(name, json) {
  const v = (json.streams || []).find(s => s.codec_type === 'video' && !(s.disposition && s.disposition.attached_pic)), a = (json.streams || []).find(s => s.codec_type === 'audio'); if (!v) return null;
  const side = v.side_data_list || [], turn = Math.abs((side.find(d => d.rotation) || {}).rotation || 0) % 180 === 90, w = turn ? v.height : v.width, h = turn ? v.width : v.height, avg = rate(v.avg_frame_rate), top = rate(v.r_frame_rate);
  // Phones and screen recorders save uneven frame rates. The top rate and the average then disagree.
  const uneven = avg > 0 && top > 0 && Math.abs(top - avg) / avg > .01 && Math.abs(top / avg - 2) > .01;
  return { name, size: `${w}x${h}`, shape: Math.abs(w / h - 1) < .02 ? 'square' : w > h ? 'wide' : 'tall', small: Math.min(w, h), fps: nice(avg || top), uneven, color: HDR[v.color_transfer] || (v.color_transfer && /log/i.test(v.color_transfer) ? 'log' : 'normal'), sound: a ? `${Number(a.sample_rate) / 1000}k` : 'none', codec: v.codec_name || '?', length: Number((json.format || {}).duration || 0), interlaced: !!v.field_order && !/progressive|unknown/.test(v.field_order) };
}
// The timeline should match what most of the footage already is, counted in seconds and not in clips.
function most(clips, key) { const sum = new Map(); clips.forEach(c => sum.set(c[key], (sum.get(c[key]) || 0) + Math.max(c.length, .1))); return [...sum].sort((a, b) => b[1] - a[1])[0][0]; }
function compare(clips) {
  if (!clips.length) return null; const heard = clips.filter(c => c.sound !== 'none'), even = clips.filter(c => !c.uneven), common = { size: most(clips, 'size'), shape: most(clips, 'shape'), fps: most(even.length ? even : clips, 'fps'), color: most(clips, 'color'), sound: heard.length ? most(heard, 'sound') : 'none' }, target = Number(common.fps), base = Math.min(...common.size.split('x').map(Number));
  const list = clips.map(c => {
    const why = [], f = Number(c.fps), odd = [];
    if (c.uneven) { odd.push('fps'); why.push(['stop', 'Uneven frame rate, so sound can drift. Convert it first.']); }
    else if (c.fps !== common.fps) { odd.push('fps'); const times = f / target, near = Math.abs(times - 1) < .005; why.push(near ? ['look', `${c.fps} against ${common.fps} is close. A long clip drifts by a frame now and then.`] : times > 1 && Math.abs(times - Math.round(times)) < .02 ? ['look', `Exactly ${Math.round(times)} times the timeline, so it plays fine.`] : times > 1.9 ? ['look', `Can stutter at full speed. Slowed to ${Math.round(100 / times)}% it plays fine.`] : ['stop', `${c.fps} fps on a ${common.fps} timeline will stutter on slow pans.`]); }
    if (c.color !== common.color) { odd.push('color'); why.push(['stop', c.color === 'normal' ? `Normal colour among ${common.color} clips.` : `${c.color} colour looks wrong next to normal clips until you convert it.`]); }
    if (c.shape !== common.shape) { odd.push('size'); why.push(['look', `It is ${c.shape} and the rest are ${common.shape}.`]); } else if (c.small < base * .95) { odd.push('size'); why.push(['look', `Smaller than your timeline. It gets stretched ${(base / c.small).toFixed(1)} times.`]); }
    if (c.sound !== 'none' && c.sound !== common.sound) { odd.push('sound'); why.push(['look', `Sound is at ${c.sound}Hz and the rest is at ${common.sound}Hz.`]); } if (c.interlaced) why.push(['stop', 'It is interlaced. Expect comb lines on movement.']);
    return { ...c, odd, why, level: why.some(x => x[0] === 'stop') ? 'stop' : why.length ? 'look' : 'good' };
  });
  return { common, list, trouble: list.filter(c => c.level === 'stop').length };
}
const DEMO = (() => { const c = (name, w, h, r, avg, more = {}, sr = '48000', d = 60) => [name, { streams: [{ codec_type: 'video', codec_name: 'h264', width: w, height: h, r_frame_rate: r, avg_frame_rate: avg, ...more }, ...(sr ? [{ codec_type: 'audio', sample_rate: sr }] : [])], format: { duration: String(d) } }]; const p = '24000/1001';
  return [c('A001_interview.mov', 3840, 2160, p, p, {}, '48000', 900), c('A002_interview.mov', 3840, 2160, p, p, {}, '48000', 700), c('IMG_4471.MOV', 3840, 2160, '30/1', '30/1', { color_transfer: 'arib-std-b67' }), c('drone_harbour.mp4', 3840, 2160, '60000/1001', '60000/1001', {}, null), c('phone_story.mp4', 1920, 1080, '30/1', '2873/100', { side_data_list: [{ rotation: -90 }] }, '44100'), c('screen_recording.mp4', 1920, 1080, '60/1', '4711/100', {}, '44100'), c('stock_waves.mp4', 1920, 1080, '25/1', '25/1', {}, null)]; })();
module.exports = { readClip, compare, DEMO };
