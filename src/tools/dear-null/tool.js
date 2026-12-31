module.exports = {
title: 'the most embarrassing emails in your list, before you send them',
about: 'Drop your contact list and your template. See the worst mail merges first. Nothing is uploaded.',
h1: ['Read your worst emails', 'before they do'],
lead: 'Add your contact list and your template. The mail merges that would make you wince come first.',
demo: 'Try a made-up list',
own: 'Check my list',
css: `.two > div { display: flex; flex-direction: column; } .two .drop { flex: 1; } #body { min-height: 170px; flex: 1; } #subject { margin-bottom: 12px; }
.inbox details { border-radius: 16px; background: var(--mist); margin-bottom: 8px; animation: rise .45s both; } .inbox summary { list-style: none; cursor: pointer; padding: 14px 18px; } .inbox summary::-webkit-details-marker { display: none; } .first { font-weight: 600; font-size: 18px; line-height: 1.45; overflow-wrap: anywhere; } .why { color: #a5241b; } .to { color: var(--soft); font-size: 14.5px; overflow-wrap: anywhere; }
.inbox mark { background: #ffd3cb; color: #7a1a14; border-radius: 5px; padding: 0 4px; } .mail { margin: 0 8px 8px; padding: 14px 16px; border-radius: 12px; background: #fff; white-space: pre-wrap; overflow-wrap: anywhere; }`,
input: `<div class="two"><div><div class="drop" id="drop"><label for="file">Drop your contact list here</label><span class="soft small">A CSV file. It stays in this page.</span><input type="file" id="file" accept=".csv,.tsv,.txt,text/csv"><span class="small" id="fileinfo"></span></div></div>
<div><label for="subject">Subject</label><input type="text" id="subject" value="Quick question, {{first_name}}"><label for="body">Email</label><textarea id="body">Hi {{first_name}},

I was looking at {{company}} and had one idea for you.

Worth a short call?</textarea></div></div>`,
halves: [['It catches', ['Names that are blank, "null", "test2", an email address or "info"', 'Private notes, like "Dana (DO NOT CALL)"', 'SHOUTING, no capitals, scrambled accents and stray spaces', `"Harbour Bikes, Inc." where you'd say Harbour Bikes`, 'Tags with no matching column, repeated and broken addresses']], ['It misses', ['A wrong name that looks like a name', 'People and companies that spell themselves their own way. Skim the fixed list before you send.']]],
note: 'Your list stays in this page. Your original file is never touched.' };
