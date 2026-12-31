# yes-receipt

Every "yes, and don't ask again" you gave Claude Code, on one receipt.

![A receipt of made-up approvals](demo.png)

**[Open the page](https://eltz0.github.io/little-oddities-side-quest/yes-receipt/)** and drop in your settings files. The command below finds every project for you.

```
npx github:Eltz0/little-oddities-side-quest yes-receipt
```

You need [Node 20 or newer](https://nodejs.org) and Git. Run `npx github:Eltz0/little-oddities-side-quest yes-receipt demo` to see it on made-up projects.

## Why

Each "don't ask again" is saved in that project's `.claude/settings.local.json`, and it stays there. A year of projects adds up to a lot of standing permission that nobody has looked at since.

The saved rule is the whole command. If the command had a password in it, the password is in the file too. GitGuardian [found 31,088 secrets](https://www.csoonline.com/article/4247336/claude-codes-dont-ask-again-button-has-a-secrets-spilling-problem.html) in these files on public GitHub.

## What it shows

- How many standing yeses you have, sorted into plain words like "Delete files" and "Push code"
- Projects set to never ask at all
- Passwords and keys saved inside a rule, and whether git is already carrying them

```
npx github:Eltz0/little-oddities-side-quest yes-receipt ~/code --details     # each risky rule and the file it lives in
npx github:Eltz0/little-oddities-side-quest yes-receipt --html receipt.html  # a page with a "Save picture" button
npx github:Eltz0/little-oddities-side-quest yes-receipt --json
```

## Safe to run

It only reads settings files on your own computer. It changes nothing, sends nothing, and shows a secret's kind and length, never the secret.

Look at the picture before you post it. It has no names, paths or commands in it, only counts.

## What it misses

- Rules that come from a company's managed settings or the command line
- Projects more than six folders deep. Point it closer to them.
- Secrets in a shape it doesn't know. No finding isn't proof.

## Related

[claude-permissions-auditor](https://github.com/hui-zheng/claude-permissions-auditor) goes deeper on one project from inside Claude Code: duplicate rules, malformed rules and drift between worktrees. This one looks across every project at once.

MIT. Made by [@Kiropyyy](https://x.com/Kiropyyy). Not affiliated with Anthropic.
