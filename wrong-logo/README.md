# wrong-logo

Your homepage headline, under six other companies' logos.

![The same generic headline on six made-up company sites](demo.png)

**[Open it](https://eltz0.github.io/little-oddities-side-quest/wrong-logo/)** and paste the top of your homepage. Under each company, tap "Works for them" or "Doesn't". If it works for a dog groomer and a gravel supplier, it isn't about you.

You can also download `index.html` and open it. It's one file and works offline.

## What it does

- Puts your words on six made-up sites, from a pool of twelve, and swaps in their name for yours
- Lets you be the judge, then gives you the score as a picture you can save
- Strikes out stock phrases like "all-in-one platform" and "work smarter"

There's no AI in it, and nothing you type leaves the page.

## What it can't do

It won't write a better headline. The stock phrase list is English, short and a matter of taste. It's `EMPTY_WORDS` in `src/tools/wrong-logo/core.js`, so change it to suit you and run `npm run build`.

## Add a company

Copy a line in `COMPANIES` in `src/tools/wrong-logo/core.js` and run `npm run build`. Made-up names only, please. `npm test` checks that the text is readable on its colours.

MIT. Made by [@Kiropyyy](https://x.com/Kiropyyy).
