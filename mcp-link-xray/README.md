# mcp-link-xray

See the whole command behind an "Add to Cursor" or "Install in VS Code" button before you click it.

![A made-up link whose second half is pushed out of view](demo.png)

**[Open it](https://eltz0.github.io/little-oddities-side-quest/mcp-link-xray/)**, right-click the button you're unsure about, copy the link address and paste it in.

You can also download `index.html` and open it. It's one file and works offline.

## Why

An install button is a link with a command packed inside. The editor's window may not show all of it: [Adversa's DeepJack research](https://adversa.ai/blog/cursor-security-deepjack-deeplink-vulnerability-mcp-rce/) filled a command with tab characters so that Cursor's one-line box showed only the harmless start. It was filed as CVE-2026-149027, for Cursor through 3.9.8.

## What it reads

- Install links for Cursor, VS Code and LM Studio, and Goose extension links, including the web versions
- Links hidden inside other links
- A whole readme, with every button in it
- `mcp.json` files, and `claude mcp add ...` commands

## What it points out

- Text pushed out of view, and invisible characters
- Downloading a script and running it, encoded commands, opening a shell
- Packages with no version pinned, or code straight from a web address
- Containers that can reach your whole disk
- Unencrypted or remote servers, and the keys you'd hand over

## What it can't do

It never opens the link, installs anything or looks a package up. "Nothing odd in the command" isn't "safe": a tidy command can still install a bad package.

What the install window shows is an estimate of how much fits in one line, not a copy of any editor's window.

Your link stays in the page. A content policy in the file blocks it from contacting anything.

MIT. Made by [@Kiropyyy](https://x.com/Kiropyyy).
