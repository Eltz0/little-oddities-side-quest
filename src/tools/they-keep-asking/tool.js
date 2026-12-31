module.exports = {
title: 'the question your comments keep asking',
about: 'Paste your comments and see which questions come up again and again in different words.',
h1: ['What do your viewers', 'keep asking?'],
lead: 'Paste the comments from your videos. Questions that ask the same thing in different words get counted together, so your next video idea is at the top.',
demo: 'Try made-up comments',
own: 'Check my comments',
libs: ['draw', 'words', 'alike'],
css: '.list li { display: grid; grid-template-columns: 64px minmax(0, 1fr); gap: 14px; } .list .times { font-weight: 500; font-size: 40px; line-height: 1; letter-spacing: -.05em; color: var(--blue); } .list ul { margin: 6px 0 0; padding-left: 18px; } .list ul li { display: list-item; background: none; padding: 0; margin: 0; animation: none; }',
input: '<label class="top" for="text">Comments, copied from the page or one per line</label><textarea class="input" id="text" style="min-height:190px" placeholder="Copy the whole comment section and paste it here"></textarea>',
halves: [['It shows', ['Questions grouped by what they ask, most asked first', 'Every wording under each one', 'Only the comments. Names, likes and "Reply" buttons are skipped, so you can copy straight from the page.']], ['It misses', ['Two questions with no words in common. "What gear is this" and "which camera" stay apart.', 'Some questions in languages other than English']]],
note: 'Nothing you paste leaves this page.' };
