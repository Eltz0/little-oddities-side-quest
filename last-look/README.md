# last-look

Watches your export and tells you what broke before you upload.

![A made-up export with black frames and a silent part](demo.png)

**[Open the page](https://eltz0.github.io/little-oddities-side-quest/last-look/)** to see it on a made-up export. Your own video needs the command, because a browser can skip frames.

```
npx github:Eltz0/little-oddities-side-quest last-look my-video.mp4
```

You need [Node 20 or newer](https://nodejs.org) and Git, and [ffmpeg](https://ffmpeg.org/download.html). Run it with `demo` instead of a path to try it on made-up files.

## What it looks for

- Black at the start, at the end, or for a few frames in the middle
- A picture that stops moving
- Silence, a missing audio track, or sound that runs past the picture
- Sound that is over the limit or very quiet, and a small draft export

Add `--ci` to stop a script when something needs fixing, or `--json` for the raw result. Your video is only read, and nothing is uploaded.

## What it misses

- A still picture held on purpose looks the same as a frozen clip, so it asks and you decide.
- It can't tell a wrong clip from a right one, or spot a typo.
- A long 4K file takes a while, because it reads every frame.

MIT. Made by [@Kiropyyy](https://x.com/Kiropyyy).
