module.exports = {
title: "find the clips that won't match your timeline",
about: "Drop your footage in and see which clips have a different frame rate, size, color or sound before you start editing.",
h1: ['Which clips will', 'ruin your timeline?'],
lead: "Drop a shoot in before you edit. You see the clips with an odd frame rate, HDR color, the wrong size or different sound, and why each one matters.",
demo: 'Try a made-up shoot', own: 'Check my footage',
files: ['mixed-footage/lib.js', 'mixed-footage/mp4.js'],
css: `.specs { display: flex; flex-wrap: wrap; gap: 6px; margin: 6px 0; } .specs .tag { background: #fff; color: var(--ink); } .specs .tag.odd { background: var(--lime); } .list li h3 { margin: 0; }`,
input: `<div class="drop" id="drop"><label for="file">Drop your clips here</label><span class="soft small">MP4 and MOV. Only the index of each file is read, so big ones are quick.</span><input type="file" id="file" accept="video/mp4,video/quicktime,.mp4,.mov,.m4v" multiple></div>`,
halves: [['It compares', ['Frame rate, including the uneven rates that phones and screen recorders save', 'Size, and tall clips among wide ones', 'HDR color among normal clips', 'Sound at a different rate, and interlaced video']], ['It misses', ["Log footage. It usually isn't labelled, so it shows as normal.", 'Bad focus or a wrong white balance', 'Clips your editor already converts for you']]],
terminal: ['For MKV, WebM and other formats', 'The command reads anything ffmpeg can open, and a whole folder at once. You need Node 20 or newer, Git and ffmpeg.', 'mixed-footage ./footage'],
note: 'Your clips stay in this page. They are only read.' };
