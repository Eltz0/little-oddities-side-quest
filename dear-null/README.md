# dear-null

Read the most embarrassing emails in your mail merge before anyone else does.

![Six bad mail merges from a made-up list](demo.png)

**[Open it](https://eltz0.github.io/little-oddities-side-quest/dear-null/)**, drop in your contact list (CSV) and your template. The worst emails come first.

You can also download `index.html` and open it. It's one file and works offline.

## What it catches

Most checkers look at the template. The trouble is usually in the list:

- Names that are blank, "null", "test2", an email address or "info"
- Private notes, like `Dana (DO NOT CALL)`
- SHOUTING, no capitals, scrambled accents (`JosÃ©`), stray spaces
- `Harbour Bikes, Inc.` where you'd say Harbour Bikes
- Tags with no matching column, repeated and broken addresses

It understands `{{first_name}}`, `{{first_name|there}}`, `{First Name}`, `*|FNAME|*`, `%FIRST_NAME%`, `[First Name]` and `<<First Name>>`.

## What you get back

- **A fixed list.** Only repairs it's sure about, like capitals, accents and "Inc.", and only in the columns your template uses. Rows that need a person are left out.
- **A list to check.** The rows it held back, each with the reason.

Your original file isn't touched.

## Your list stays with you

Nothing is uploaded. A content policy in the file blocks the page from contacting anything, and you can turn off your internet before you open it.

## What it misses

A wrong name that looks like a name. It also can't know that `McKenzie` goes by Mac, or that a company really does write itself in capitals, so skim the fixed list before you send.

MIT. Made by [@Kiropyyy](https://x.com/Kiropyyy).
