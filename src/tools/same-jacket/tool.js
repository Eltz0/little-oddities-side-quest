module.exports = {
title: 'catch your character changing clothes between shots',
about: 'Paste your AI video shot prompts and see where a character changes hair, clothes or props.',
h1: ['Is your character', 'still wearing the same jacket?'],
lead: 'Paste your AI video prompts, one shot per line. Every change of hair, clothes or props shows up in the grid.',
demo: 'Try made-up prompts',
own: 'Check my prompts',
libs: ['draw'],
css: 'table { border-collapse: separate; border-spacing: 6px; font-size: 15px; line-height: 1.35; } th, td { padding: 10px 12px; text-align: left; vertical-align: top; min-width: 120px; } th { font-weight: 600; } thead th { padding-bottom: 2px; font: 500 13px var(--mono); color: var(--soft); } tbody th { min-width: 90px; padding-left: 0; } td { border-radius: 12px; background: #fff; } td.changed { background: var(--lime); font-weight: 600; } td.gone { background: none; box-shadow: inset 0 0 0 1px var(--line); color: var(--soft); }',
input: `<label class="top" for="text">Shot prompts, one per line</label><textarea class="input" id="text" style="min-height:190px" placeholder="Mara, a woman in a red coat, walks onto the pier&#10;Mara looks out to sea, close-up"></textarea>
<label class="top" for="names" style="margin-top:12px">Character names, if it misses any</label><input type="text" id="names" placeholder="Mara, the old fisherman">`,
halves: [['It shows', ['A grid of hair, clothes, shoes and props for each character, shot by shot', 'Every detail that changed, in green', '"Not said" where the prompt leaves a detail out and the model has to guess']], ['It misses', ['The finished clips. It reads your prompts only.', 'Unusual outfits. It knows common English words for clothes, hair and props.']]],
note: 'Nothing you paste leaves this page.' };
