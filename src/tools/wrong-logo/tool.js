module.exports = {
title: 'does your headline still work for a dog groomer?',
about: "Paste your homepage headline and see it under six other companies' logos. If it still makes sense, it isn't about you.",
h1: ['Your headline,', "someone else's logo"],
lead: "Paste the top of your homepage. If the words still work for a dog groomer, they aren't saying anything about you.",
demo: 'See an example',
own: 'Try my headline',
css: `form { display: grid; gap: 12px; grid-template-columns: repeat(auto-fit, minmax(min(100%, 230px), 1fr)); } form label { display: grid; gap: 5px; } form .wide { grid-column: 1 / -1; }
#grid { display: grid; gap: 12px; grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr)); margin: 18px 0 14px; scroll-margin-top: 14px; } figure { margin: 0; display: flex; flex-direction: column; animation: rise .45s both; }
.site { flex: 1; min-height: 290px; padding: 18px 20px 24px; border-radius: 18px; display: flex; flex-direction: column; overflow-wrap: anywhere; } .site .logo { font-size: 15px; font-weight: 700; } .site .what { font-size: 13px; opacity: .85; } .site h2 { font-family: inherit; font-weight: 700; letter-spacing: 0; font-size: 26px; line-height: 1.14; margin: auto 0 8px; } .site p { font-size: 15px; margin: 0 0 14px; } .site .cta { display: block; margin: 0; align-self: flex-start; font-size: 14px; font-weight: 650; padding: 8px 14px; }
figcaption { display: flex; gap: 6px; padding-top: 6px; } figcaption button { flex: 1; min-height: 44px; border: 0; border-radius: 999px; background: var(--mist); font: 600 15px var(--font); color: var(--ink); cursor: pointer; } figcaption button:hover { background: #dfeaf6; } figcaption button[aria-pressed=true] { background: var(--ink); color: #fff; }
.score { border-radius: 20px; padding: clamp(20px, 3vw, 30px); } #score { font-size: clamp(26px, 3.6vw, 42px); line-height: 1.15; letter-spacing: -.035em; font-weight: 500; margin: 0 0 18px; max-width: 24ch; text-wrap: balance; }
#words { font-size: 21px; line-height: 1.5; font-weight: 500; } #words s { text-decoration: line-through 3px #e0483c; color: #66727f; } #words p { font-size: 16px; font-weight: 400; margin: 10px 0 0; }`,
input: `<form onsubmit="return false"><label class="wide">Headline <input type="text" id="headline" maxlength="140" value="The all-in-one platform that helps you work smarter"></label>
<label class="wide">Line under it <input type="text" id="sub" maxlength="220" value="Save time, delight your customers and grow with confidence."></label>
<label>Button <input type="text" id="cta" maxlength="30" value="Get started"></label><label>Your brand name, if it's in there <input type="text" id="brand" maxlength="40" placeholder="So it can be swapped"></label></form>
<div id="grid"></div>
<div class="score dark"><p id="score" aria-live="polite"></p><div class="row"><button class="btn" id="pic">Save picture</button><button class="btn plain" id="shuffle">Show other companies</button></div></div>
<div class="panel below" id="words"></div>`,
ask: 'How to use it',
halves: [['It does', ['Puts your words on six made-up sites and swaps in their name for yours', 'Lets you be the judge, then gives you the score as a picture', 'Strikes out stock phrases like "all-in-one platform" and "work smarter"']], ["It doesn't", ['Write a better headline. Try a number, a name, or the exact job you do.', 'Know every empty phrase. The list is English, short and a matter of taste.']]],
note: 'All of these companies are made up. Nothing you type leaves this page.' };
