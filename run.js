#!/usr/bin/env node
'use strict';
// One command for every tool here that runs in a terminal: little-oddities-side-quest <tool> ...
const path = require('path');
const TOOLS = {
  "lastyear": "Finds what your website still says from last year.",
  "yes-receipt": "Prints a receipt of every \"don't ask again\" you gave Claude Code.",
  "straightstory": "Asks your chatbot one question many ways and shows when the answer changes.",
  "final-final": "Finds the real newest version among your \"final\" files.",
  "last-look": "Watches your export and tells you what broke before you upload.",
  "mixed-footage": "Finds the clips that won't match your timeline before you start editing.",
};
const [name, ...rest] = process.argv.slice(2);
if (Object.hasOwn(TOOLS, name || '')) { const file = path.join(__dirname, name, `${name}.js`); process.argv = [process.argv[0], file, ...rest]; require(file); }
else {
  const help = !name || name === '--help' || name === '-h';
  if (!help) console.error(`There's no tool called ${name} that runs here.`);
  console.log(`\n${Object.entries(TOOLS).map(([t, w]) => `  ${t.padEnd(15)} ${w}`).join('\n')}\n\nAdd a tool's name, then demo, to try it on made-up data. The other tools are web pages:\nhttps://eltz0.github.io/little-oddities-side-quest/\n`);
  process.exitCode = help ? 0 : 2;
}
