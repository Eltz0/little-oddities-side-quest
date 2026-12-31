# mixed-footage

Finds the clips that won't match your timeline before you start editing.

![A made-up shoot with four clips to convert](demo.png)

**[Open the page](https://eltz0.github.io/little-oddities-side-quest/mixed-footage/)** and drop in your MP4 and MOV clips. The command below also reads other formats and whole folders.

```
npx github:Eltz0/little-oddities-side-quest mixed-footage ./footage
```

You need [Node 20 or newer](https://nodejs.org) and Git, and [ffmpeg](https://ffmpeg.org/download.html). Run it with `demo` instead of a path to try it on made-up files.

## What it compares

- Frame rate, including the uneven rates that phones and screen recorders save
- Size, and tall clips among wide ones
- HDR and log colour among normal clips
- Sound at a different rate, and interlaced video

Your timeline should match most of your footage, counted in minutes and not in clips. The ones that don't match get a reason. Add `--ci` or `--json` if you run it from a script. Your files are only read.

## What it misses

- It trusts what the file says about itself. Log footage often isn't labelled, so it shows as normal.
- It can't see bad focus or a wrong white balance.
- Your editor may already convert some of these for you.

MIT. Made by [@Kiropyyy](https://x.com/Kiropyyy).
