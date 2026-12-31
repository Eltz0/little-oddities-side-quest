// yes-receipt: reads the standing approvals Claude Code keeps in its settings files.
'use strict';
const fs = require('fs');
const path = require('path');

const FILES = ['settings.json', 'settings.local.json'];
const SKIP = new Set(['node_modules', '.git', 'AppData', 'Library', '.cache', '.npm', '.cargo', '.rustup', 'venv', '.venv', '__pycache__', 'site-packages', '.Trash', '$RECYCLE.BIN', 'Windows', 'Program Files', 'Program Files (x86)', '.vscode', '.cursor', 'dist', 'build']);

function findSettings(root, depth = 6) {
  const out = [];
  (function look(dir, left) {
    let list;
    try { list = fs.readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const e of list) {
      if (!e.isDirectory()) continue;
      const full = path.join(dir, e.name);
      if (e.name === '.claude') {
        for (const f of FILES) { const p = path.join(full, f); if (fs.existsSync(p)) out.push(p); }
      } else if (left > 0 && !SKIP.has(e.name)) look(full, left - 1);
    }
  })(root, depth);
  return out;
}

const rules = require('./rules.js');
function read(file) {
  let text = '';
  try { text = fs.readFileSync(file, 'utf8'); } catch { /* it comes back as unreadable */ }
  return rules.readSettings(file, text);
}

module.exports = { findSettings, read, ...rules };
