# lastyear

Finds what your website still says from last year.

![Seven old things on a made-up candle shop](demo.png)

**[Open it](https://eltz0.github.io/little-oddities-side-quest/lastyear/)** and press "See it on a made-up shop", or paste the code of any page.

## Check a live site

A web page isn't allowed to read other websites, so that part runs on your computer:

```
npx github:Eltz0/little-oddities-side-quest lastyear ui
```

It opens the same page with a box for an address. Type one site after another, save each result as a picture, or copy it as a reply.

Prefer the terminal?

```
npx github:Eltz0/little-oddities-side-quest lastyear yoursite.com
```

You need [Node 20 or newer](https://nodejs.org) and Git. Try `lastyear demo` first if you want to see it work on a made-up shop.

## What it catches

- Footers stuck on an old year
- Offers, sign-ups and early birds with an end date that has passed
- "Coming Q4 2026" when Q4 2026 is over
- "Best X of 2026" in a page title, heading or search description
- Black Friday, Christmas and other seasonal offers out of season
- `priceValidUntil` and `validThrough` dates in the data search engines read
- An expired `security.txt`

It leaves alone the date on a blog post, "since 2016", and pages about a year long gone.

## More ways to run it in the terminal

```
npx github:Eltz0/little-oddities-side-quest lastyear ./my-site               # a folder of html, md, jsx, vue...
npx github:Eltz0/little-oddities-side-quest lastyear yoursite.com --on 2027-01-01   # what goes stale on that day
npx github:Eltz0/little-oddities-side-quest lastyear ./my-site --ci          # fail a build when something is stale
npx github:Eltz0/little-oddities-side-quest lastyear yoursite.com --json
```

## What it does to a live site

It reads up to 25 public pages of the one site you name, one at a time, the way a visitor would. It follows `robots.txt`, stays on that site and sends no forms. Use `--pages` to read more.

`lastyear ui` answers only the page it opened, on your own computer. Nothing about the sites you check is sent anywhere else.

## What it misses

- Text a site draws with JavaScript after the page loads. Point it at the source folder instead.
- Dates written as numbers, like 12/31/26, since that order means different days in different countries.
- Languages other than English.

MIT. Made by [@Kiropyyy](https://x.com/Kiropyyy).
