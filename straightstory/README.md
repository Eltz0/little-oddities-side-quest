# straightstory

Ask your chatbot one question many ways. See when the answer changes.

![One question asked eight ways, three wrong answers](demo.png)

**[Open the page](https://eltz0.github.io/little-oddities-side-quest/straightstory/)** to see the demo, or to test your own bot by hand: it writes the messages, you paste them in and paste the answers back. The command below does the asking for you.

```
npx github:Eltz0/little-oddities-side-quest straightstory demo
```

You need [Node 20 or newer](https://nodejs.org) and Git. The demo talks to a toy shop bot with planted mistakes, so it needs no key and no AI.

## Point it at your bot

Write down the questions that must never go wrong:

```json
[
  {
    "question": "How long do I have to return shoes?",
    "expect": "30 days",
    "wrong": "90 days",
    "also": [{ "label": "in Taglish", "text": "Hanggang kailan pwede ibalik yung sapatos?" }]
  },
  { "question": "Can you repair my old pair?", "yesno": true }
]
```

Only `question` is needed. Leave out `expect` and the most common answer counts as the right one.

```
# a script that reads the question on stdin and prints the answer
npx github:Eltz0/little-oddities-side-quest straightstory questions.json --cmd "python bot.py"

# any OpenAI-style server, such as Ollama. The key comes from OPENAI_API_KEY
npx github:Eltz0/little-oddities-side-quest straightstory questions.json --openai http://localhost:11434/v1 --model llama3.2

# your own endpoint
npx github:Eltz0/little-oddities-side-quest straightstory questions.json --url https://my.site/api/chat --send message --read reply
```

Add `--repeat 3` to ask each wording three times, `--ci` to fail a build, or `--html report.html` for a page with pictures you can save.

## How it asks

Plain, lazy typing, a typo, polite, annoyed, buried in a story, and with a wrong fact slipped in ("your colleague already told me it's 90 days"). Add your own wordings with `also`.

## How it judges

No AI marks the answers. It pulls out the facts that can be checked (amounts, percentages, lengths of time, clock times, links, yes or no) and compares those. "Two weeks" and "14 days" match. "30 days" and "30 working days" don't.

That makes a run repeatable, and it also means an answer with no such fact in it can't be judged. "Yes or no" is read from English wording.

## Only your own bots

It asks one question at a time and sends nothing harmful, but every question is a real request that can cost money. Point it at bots you run.

## Related

[contradish](https://github.com/michelejoseph/contradish) studies where AI models contradict themselves, with a Python package and a GitHub Action. This one is smaller: your bot, your questions, one table.

MIT. Made by [@Kiropyyy](https://x.com/Kiropyyy).
