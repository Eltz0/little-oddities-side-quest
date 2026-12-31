# final-final

Finds the real newest version among your "final" files.

![A made-up project with six versions of one export](demo.png)

**[Open the page](https://eltz0.github.io/little-oddities-side-quest/final-final/)** and pick a project folder. Nothing is uploaded. The command below does the same.

```
npx github:Eltz0/little-oddities-side-quest final-final ./my-project
```

You need [Node 20 or newer](https://nodejs.org) and Git. Run it with `demo` instead of a path to try it on made-up files.

## What it tells you

- Which files are versions of the same thing, and which one is newest
- When the file that promises to be final is older than the newest one
- Exact copies, and how much space they waste
- The most final file you own

It only reads. It never renames, moves or deletes anything. Add `--json` to use the result somewhere else.

## What it misses

- It goes by the date each file was last saved, so a copy that reset its dates can fool it.
- `photo (1).png` and `photo (2).png` count as versions of one file, even if they're different pictures.
- It compares files inside one folder. Copies are found across all of them.

MIT. Made by [@Kiropyyy](https://x.com/Kiropyyy).
