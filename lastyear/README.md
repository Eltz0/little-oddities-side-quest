# lastyear

Finds what your website still says from last year.

![lastyear reading a made-up candle shop on January 1](demo.png)

```
npx github:Eltz0/little-oddities-side-quest lastyear yoursite.com
```

You need [Node 20 or newer](https://nodejs.org) and Git. Try `npx github:Eltz0/little-oddities-side-quest lastyear demo` first if you want to see it work on a made-up shop.

## What it catches

- Footers stuck on an old year
- Offers, sign-ups and early birds with an end date that has passed
- "Coming Q4 2026" when Q4 2026 is over
- "Best X of 2026" in a page title, heading or search description
- Black Friday, Christmas and other seasonal offers out of season
- `priceValidUntil` and `validThrough` dates in the data search engines read
- An expired `security.txt`

It leaves alone the date on a blog post, "since 2016", and pages about a year long gone.

## More ways to run it

```
npx github:Eltz0/little-oddities-side-quest lastyear ./my-site               # a folder of html, md, jsx, vue...
npx github:Eltz0/little-oddities-side-quest lastyear yoursite.com --on 2027-01-01   # what goes stale on that day
npx github:Eltz0/little-oddities-side-quest lastyear ./my-site --ci          # fail a build when something is stale
npx github:Eltz0/little-oddities-side-quest lastyear yoursite.com --json
```

## What it does to a live site

It reads up to 25 pages of the one site you name, one at a time, the way a visitor would. It follows `robots.txt`, stays on that site and sends no forms. Use `--pages` to read more.

## What it misses

- Text a site draws with JavaScript after the page loads. Point it at the source folder instead.
- Dates written as numbers, like 12/31/26, since that order means different days in different countries.
- Languages other than English.

MIT. Made by [@Kiropyyy](https://x.com/Kiropyyy).
