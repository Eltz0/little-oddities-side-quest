module.exports = {
title: 'see what an "Add to Cursor" button really runs',
about: 'Paste an MCP install link and see the whole command before you click it. Works offline, sends nothing.',
h1: ['What does that install button', 'really run?'],
lead: '"Add to Cursor" and "Install in VS Code" buttons carry a hidden command. Paste the link and read all of it first.',
actions: '<button class="btn" id="demo">Try a link with a hidden tail <i aria-hidden="true">&#8595;</i></button><button class="btn glass" id="fine">Try an ordinary one</button>',
css: `.verdict { border-radius: 20px; padding: clamp(20px, 3vw, 30px); animation: rise .4s both; } @media (min-width: 860px) { .verdict { position: sticky; top: 14px; } }
.verdict h2 { font-size: clamp(32px, 4vw, 46px); margin: 30px 0 14px; color: var(--lime); } .verdict.stop h2 { color: #ff8a78; } .verdict.look h2 { color: #ffcf6b; } .verdict p { color: #b9c7d6; } .verdict .where { font: 500 14px/1.4 var(--mono); overflow-wrap: anywhere; color: #fff; }
.code { border-radius: 14px; background: var(--ink); color: #eef5fb; padding: 14px 16px; margin: 0 0 18px; font: 500 14.5px/1.7 var(--mono); white-space: pre-wrap; overflow-wrap: anywhere; }
.code.dialog { white-space: pre; overflow: hidden; background: #fff; color: var(--ink); box-shadow: inset 0 0 0 1px var(--line); }
mark { background: #ff8a78; color: #2a0702; border-radius: 4px; padding: 0 3px; } mark.sp { background: #7c2f28; color: #ffd6cf; } summary { cursor: pointer; font-weight: 600; min-height: 44px; display: list-item; padding: 10px 0; } .site + .site { margin-top: 14px; }`,
input: `<label class="top" for="in">Install link, readme, mcp.json or command</label><textarea class="input" id="in" spellcheck="false" autocomplete="off" placeholder="cursor://anysphere.cursor-deeplink/mcp/install?name=...&amp;config=..."></textarea>
<p class="soft small" style="margin:10px 4px 0">Right-click the button you're unsure about, copy the link address and paste it here.</p>`,
ask: 'What it can tell you',
halves: [['It points out', ['Text pushed out of view, and invisible characters', 'Downloading a script and running it, encoded commands, opening a shell', 'Packages with no version pinned, or code straight from a web address', 'Containers that can reach your whole disk', 'Unencrypted servers, and the keys you would hand over']], ["It can't tell you", ['That a package is honest. A tidy command can still install a bad one.', 'What an editor shows exactly. The install window here is an estimate of what fits on one line.']]],
note: 'It never opens the link. Nothing you paste leaves this page.' };
