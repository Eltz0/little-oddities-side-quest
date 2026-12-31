# little-oddities-side-quest

18 small free tools for people who make videos, websites and AI things. Each one does one job.

**[Open the pages](https://eltz0.github.io/little-oddities-side-quest/)** or pick one here.

## Before you write or film

| | |
|---|---|
| **[said-twice](said-twice/)** | Finds the point your script makes more than once. |
| **[they-keep-asking](they-keep-asking/)** | Finds the question your viewers keep asking in different words. |

## While you edit

| | |
|---|---|
| **[mixed-footage](mixed-footage/)** | Finds the clips that won't match your timeline before you start editing. |
| **[same-jacket](same-jacket/)** | Catches your AI video character changing clothes between prompts. |
| **[shots-dont-match](shots-dont-match/)** | Points out the shot that looks different from the rest. |
| **[does-it-loop](does-it-loop/)** | Shows the jump when your Short starts over, and where to cut so it loops. |
| **[final-final](final-final/)** | Finds the real newest version among your "final" files. |

## Before you upload

| | |
|---|---|
| **[last-look](last-look/)** | Watches your export and tells you what broke before you upload. |
| **[starts-at](starts-at/)** | Finds the second your video actually starts. |
| **[below-the-fold](below-the-fold/)** | Shows the part of your YouTube description people see, and what is broken in the rest. |
| **[credit-due](credit-due/)** | Checks the music and footage credits in your description. |

## Websites and email

| | |
|---|---|
| **[lastyear](lastyear/)** | Finds what your website still says from last year. |
| **[wrong-logo](wrong-logo/)** | Puts your homepage headline under six other companies' logos. |
| **[everyonesays](everyonesays/)** | Crosses out every phrase your page shares with your competitors. |
| **[dear-null](dear-null/)** | Shows the most embarrassing emails in your mail merge. |

## AI tools and bots

| | |
|---|---|
| **[mcp-link-xray](mcp-link-xray/)** | Shows the whole command behind an "Add to Cursor" button. |
| **[yes-receipt](yes-receipt/)** | Prints a receipt of every "don't ask again" you gave Claude Code. |
| **[straightstory](straightstory/)** | Asks your chatbot one question many ways and shows when the answer changes. |

## How to run them

Every tool has a web page. Open one, or download its `index.html` and use it offline. They have no accounts and no tracking, and a content policy in each file blocks it from sending anything anywhere.

6 of them also run in a terminal, where they can do more: lastyear, yes-receipt, straightstory, final-final, last-look, mixed-footage. last-look's page only shows a demo, because a browser can skip frames. You need [Node 20 or newer](https://nodejs.org) and Git. last-look and mixed-footage also need [ffmpeg](https://ffmpeg.org/download.html).

```
npx github:Eltz0/little-oddities-side-quest lastyear demo
```

Each has a demo with made-up data, so you can see what it does before you use your own. Each readme says what the tool misses.

## Changing them

No packages to install. `npm test` runs the tests. The pages are built from `src/`, so change them there and run `npm run build`.

MIT. Made by [@Kiropyyy](https://x.com/Kiropyyy).
