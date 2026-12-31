module.exports = {
title: 'what people see of your description before "more"',
about: 'Paste a YouTube description and see the part people see without tapping, plus broken chapters and dead links.',
h1: ['What people see', 'before "...more"'],
lead: "Paste a YouTube description. You see the part people read without tapping, and the chapters, links and hashtags that won't work.",
demo: 'Try a made-up description',
own: 'Check mine',
libs: ['draw', 'time'],
css: '.fake { border-radius: 20px; background: var(--mist); padding: 20px; overflow-wrap: anywhere; animation: rise .45s both; } .fake b { font-weight: 700; } .fake .t { font-size: 19px; line-height: 1.45; } #length { max-width: 180px; }',
input: `<label class="top" for="text">Description</label><textarea class="input" id="text" style="min-height:190px" placeholder="Paste the description of a video here"></textarea>
<div class="row" style="margin-top:12px"><label for="length">Video length</label><input type="text" id="length" placeholder="12:34" inputmode="numeric"></div>`,
halves: [['It checks', ['The part people see before "...more"', "Chapters that won't show, and which rule they break", 'Links with no https://, more than 60 hashtags, and characters YouTube refuses']], ['It misses', ['Where YouTube really cuts the text. That changes with the screen, so about 100 characters is a safe guess.', 'Dead links. It never opens them.']]],
note: "The chapter and hashtag rules come from YouTube's help pages, read in December 2026. Nothing you paste leaves this page." };
