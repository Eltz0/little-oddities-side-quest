module.exports = {
title: 'check the music and footage credits in your description',
about: 'Paste your credits and see what each one is missing, and which licences do not fit a video that earns money.',
h1: ['Would your credits', 'hold up?'],
lead: "Paste the music and footage credits from your description. Each one is checked for the name, the source and the licence, and for licences that don't allow ads.",
demo: 'Try made-up credits',
own: 'Check mine',
libs: ['draw'],
input: `<label class="top" for="text">Credits, one per line or with a blank line between them</label><textarea class="input" id="text" placeholder="Paste your credits here"></textarea>
<div class="row" style="margin-top:8px;gap:4px 22px"><label class="check"><input type="checkbox" id="money" checked> This video earns money, or has a sponsor</label><label class="check"><input type="checkbox" id="changed" checked> I cut or changed the material</label></div>`,
halves: [['It checks', ['Whether each credit has a name, a source and a licence', "Licences that don't fit a video with ads, or a changed version", 'What to add to each one']], ['It misses', ['Whether the licence is real. It reads only what you wrote, so open the source page too.', 'Anything a lawyer would know. This is a checklist, not legal advice.']]],
note: 'Nothing you paste leaves this page.' };
