module.exports = {
title: 'find the real newest version among your "final" files',
about: 'Pick a project folder and see which of your "final" files is really the newest, and which are exact copies.',
h1: ['Which "final"', 'is the final one?'],
lead: 'Pick a project folder. You see every file that has more than one version, which one is newest, and which are exact copies.',
demo: 'Try a messy project', own: 'Check my folder',
files: ['final-final/names.js'],
css: `.chain { border-radius: 18px; background: var(--mist); padding: 16px 18px; margin-bottom: 8px; animation: rise .45s both; } .chain ol { list-style: none; margin: 10px 0 0; padding: 0; } .chain li { display: flex; flex-wrap: wrap; gap: 2px 12px; align-items: baseline; justify-content: space-between; padding: 7px 0; border-top: 1px solid var(--line); overflow-wrap: anywhere; } .chain .new { font-weight: 600; } .chain .new b { background: var(--lime); border-radius: 7px; padding: 2px 9px; font: 500 13px var(--mono); margin-left: 8px; } .chain .liar { color: #a5241b; } .chain .when { color: var(--soft); font-size: 14.5px; } .chain .note { margin: 10px 0 0; color: #a5241b; font-weight: 600; } .chain h3 { overflow-wrap: anywhere; margin: 0; } .copies div { padding: 8px 0; border-top: 1px solid var(--line); } .copies div:first-of-type { border: 0; }`,
input: `<div class="drop" id="drop"><label for="file">Pick or drop a project folder</label><span class="soft small">Your browser may call this an upload. Nothing is sent: this page can't contact anything.</span><input type="file" id="file" webkitdirectory multiple></div>`,
halves: [['It tells you', ['Which files are versions of the same thing, and which one is newest', 'When the file that promises to be final is older than the newest one', 'Exact copies, and how much space they waste', 'The most final file you own']], ['It misses', ['Files whose dates were reset by a copy or a download. It goes by when each file was last saved.', 'The difference between "photo (1)" and "photo (2)". They count as versions of one file, even if they show different things.']]],
terminal: ['For a very big folder', 'The same check runs in a terminal, on any folder you point it at. You need Node 20 or newer and Git.', 'final-final ./my-project'],
note: 'It only looks. It never renames, moves or deletes anything.' };
