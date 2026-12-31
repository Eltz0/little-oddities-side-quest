'use strict';
// Sorts standing approvals into plain words. It reads text, never files, so the page and the command share it.
// Each line of the receipt. The first match wins, so the widest approvals come first.
// "heavy" means one bad instruction could cost you something you can't get back.
const LINES = [
  { id: 'anything', heavy: true, label: 'Run ANY command', test: c => c.tool === 'Bash' && (c.cmd === null || /^\*?$/.test(c.cmd)) || c.tool === 'PowerShell' && (c.cmd === null || c.cmd === '*') },
  { id: 'shell', heavy: true, label: 'Open a shell and run anything', cmd: /^(?:sudo\s+)?(?:bash|sh|zsh|cmd(?:\.exe)?|powershell|pwsh)\b(?:\s+(?:-c|\/c|-command)\b.*|\s*\*|)$/i },
  { id: 'root', heavy: true, label: 'Act as administrator', cmd: /^(?:sudo|doas|runas)\b/i },
  { id: 'delete', heavy: true, label: 'Delete files', cmd: /^(?:rm|rmdir|del|rd|unlink|shred|Remove-Item)\b|\bfind\b.*-delete\b|^git\s+clean\b/i },
  { id: 'rewrite', heavy: true, label: 'Throw away or rewrite git work', cmd: /^git\s+(?:reset|rebase|filter-branch|push\s+(?:.*\s)?(?:-f|--force)|checkout\s+--|restore|branch\s+-D)/i },
  { id: 'git-any', heavy: true, label: 'Any git command, force push too', cmd: /^git\s*\*?$/i },
  { id: 'push', heavy: true, label: 'Push code', cmd: /^git\s+push\b/i },
  { id: 'publish', heavy: true, label: 'Publish or deploy', cmd: /^(?:npm|pnpm|yarn)\s+publish\b|^(?:vercel|netlify|flyctl|fly|railway|wrangler|twine|firebase)\b/i },
  { id: 'cloud', heavy: true, label: 'Change servers and cloud', cmd: /^(?:aws|gcloud|az|kubectl|terraform|helm|docker|ssh|scp|rsync|ansible|pulumi)\b/i },
  { id: 'database', heavy: true, label: 'Talk to databases', cmd: /\b(?:psql|mysql|mongosh?|redis-cli|sqlite3|supabase)\b/i },
  { id: 'code', heavy: true, label: 'Run any script it writes', cmd: /^(?:python[\d.]*|node|npx|uvx|deno|bun|ruby|perl|php|tsx|ts-node)(?:\s+(?:-c|-e|--eval|-y|run)\b.*|\s*\*|)$/i },
  { id: 'web', heavy: true, label: 'Send or fetch anything online', test: c => c.cmd && /^(?:curl|wget|nc|Invoke-WebRequest|iwr)\b/i.test(c.cmd) || c.tool === 'WebFetch' && (c.spec === null || c.spec === 'domain:*') },
  { id: 'outside', heavy: true, label: 'Edit files outside the project', test: c => ['Edit', 'Write', 'MultiEdit', 'NotebookEdit'].includes(c.tool) && c.spec && /^(?:\/\/|~\/|\/?\*\*?$)/.test(c.spec) },
  { id: 'secretsread', heavy: true, label: 'Read files outside the project', test: c => c.tool === 'Read' && c.spec && /^(?:\/\/|~\/)/.test(c.spec) },
  { id: 'mcp-all', heavy: true, label: 'Every tool in a connected app', test: c => /^mcp__[^_].*?(?:__\*)?$/.test(c.tool) && (/__\*$/.test(c.tool) || c.tool.split('__').length === 2) },
  { id: 'edit', heavy: false, label: 'Edit files in the project', test: c => ['Edit', 'Write', 'MultiEdit', 'NotebookEdit'].includes(c.tool) },
  { id: 'install', heavy: false, label: 'Install packages', cmd: /^(?:npm|pnpm|yarn|bun|pip3?|uv|poetry|brew|apt(?:-get)?|cargo|gem|go|winget|choco)\s+(?:i|install|add|get|sync|ci)\b/i },
  { id: 'git', heavy: false, label: 'Everyday git', cmd: /^git\b|^gh\b/i },
  { id: 'mcp', heavy: false, label: 'Single tools in connected apps', test: c => c.tool.startsWith('mcp__') },
  { id: 'site', heavy: false, label: 'Read named websites', test: c => c.tool === 'WebFetch' || c.tool === 'WebSearch' },
  { id: 'build', heavy: false, label: 'Build, test and run scripts', cmd: /^(?:npm|pnpm|yarn|bun|make|cargo|go|pytest|jest|vitest|tsc|eslint|python[\d.]*|node|npx|uv|dotnet|gradle|mvn)\b/i },
  { id: 'look', heavy: false, label: 'Look around', test: c => ['Read', 'Glob', 'Grep', 'LS'].includes(c.tool) || c.cmd && /^(?:ls|dir|cat|head|tail|grep|rg|find|pwd|wc|tree|which|echo|stat|file|type|diff|sort|jq|cd)\b/i.test(c.cmd) },
  { id: 'other', heavy: false, label: 'Other single commands', test: () => true },
];

function parseRule(rule) {
  const m = String(rule).match(/^([^(]+?)(?:\(([\s\S]*)\))?$/);
  const tool = m ? m[1].trim() : String(rule), spec = m && m[2] !== undefined ? m[2].trim() : null;
  const shell = tool === 'Bash' || tool === 'PowerShell';
  // "git push:*" and "git push *" mean the same thing. Leading VAR=value parts are not the command.
  const cmd = shell && spec !== null ? spec.replace(/:\*$/, ' *').replace(/^(?:[A-Za-z_]\w*=(?:"[^"]*"|'[^']*'|\S*)\s+)+/, '').trim() : null;
  return { rule: String(rule), tool, spec, cmd };
}

// Commands that only look are harmless even when the program behind them is not.
const ONLY_LOOKS = /^(?:kubectl\s+(?:get|describe|logs|top|version)|docker\s+(?:ps|images|logs|inspect|version|info)|(?:docker\s+compose|docker-compose)\s+(?:ps|logs|config)|terraform\s+(?:plan|show|validate|fmt)|aws\s+\S+\s+(?:describe|list|get|ls)\S*|gcloud\s+.*\b(?:list|describe))\b|(?:^|\s)(?:--version|--help)$/i;

const find = c => (c.cmd && ONLY_LOOKS.test(c.cmd) ? LINES.find(l => l.id === 'look') : LINES.find(l => (l.test ? l.test(c) : c.cmd !== null && l.cmd.test(c.cmd))));

// "npm test && rm -rf build" is filed under its riskiest half.
function classify(rule) {
  const c = parseRule(rule);
  if (!c.cmd) return find(c);
  const parts = c.cmd.replace(/"[^"]*"|'[^']*'/g, q => q.replace(/[;&|]/g, ' ')).split(/\s*(?:&&|\|\||[;|])\s*/).filter(Boolean);
  return parts.map(p => find(parseRule(`${c.tool}(${p})`))).sort((a, b) => LINES.indexOf(a) - LINES.indexOf(b))[0] || find(c);
}

const SECRETS = [
  ['OpenAI or Anthropic key', /\bsk-(?:ant-|proj-|svcacct-)?[A-Za-z0-9_-]{20,}/],
  ['GitHub token', /\b(?:gh[pousr]_[A-Za-z0-9]{30,}|github_pat_[A-Za-z0-9_]{40,})/],
  ['AWS key', /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/],
  ['Google key', /\bAIza[A-Za-z0-9_-]{30,}/],
  ['Slack token', /\bxox[abprs]-[A-Za-z0-9-]{10,}/],
  ['Stripe key', /\b[sr]k_(?:live|test)_[A-Za-z0-9]{16,}/],
  ['login token (JWT)', /\beyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{5,}/],
  ['database password', /\b[a-z][a-z0-9+]*:\/\/[^\s:/@"']+:([^\s@"'$*{<]{4,})@/i],
  ['authorization header', /\b(?:bearer|basic)\s+([A-Za-z0-9._~+/=-]{16,})/i],
  ['password or key', /\b(?:[A-Z0-9_]*(?:PASSWORD|PASSWD|SECRET|TOKEN|API_?KEY)|PGPASSWORD)\s*[=:]\s*["']?([^\s"'$*<>{}:]{8,})/i],
  ['password', /(?:^|[\s(])(?:sshpass\s+-p\s*|--password[= ])["']?([^\s"'$*]{4,})/],
];

// Says what kind of secret and how long it is. The value itself never leaves this function.
function findSecret(rule) {
  for (const [name, re] of SECRETS) {
    const m = rule.match(re);
    if (!m) continue;
    const value = m[1] || m[0];
    if (/^(?:x+|\*+|your[_-].*|example.*|changeme|placeholder|<.*)$/i.test(value)) continue;
    return { name, length: value.length };
  }
  return null;
}

function redact(rule) {
  let out = String(rule);
  for (const [, re] of SECRETS) {
    out = out.replace(new RegExp(re.source, re.flags.replace('g', '') + 'g'), (all, a) => {
      const v = typeof a === 'string' ? a : all;
      return all.replace(v, '█'.repeat(Math.min(8, v.length)));
    });
  }
  return out;
}

// Takes the text of one settings file.
function readSettings(file, text) {
  let data;
  try { data = JSON.parse(text.replace(/^\uFEFF/, '')); }
  catch (e) { return { file, error: 'could not be read as JSON' }; }
  const p = data && typeof data.permissions === 'object' && data.permissions || {};
  const list = v => (Array.isArray(v) ? v.filter(x => typeof x === 'string') : []);
  return {
    file,
    allow: list(p.allow).map(rule => ({ rule, line: classify(rule), secret: findSecret(rule) })),
    deny: list(p.deny).length,
    ask: list(p.ask).length,
    mode: typeof p.defaultMode === 'string' ? p.defaultMode : null,
    dirs: list(p.additionalDirectories).length,
  };
}

function total(files) {
  const rows = new Map(LINES.map(l => [l.id, { ...l, count: 0, places: new Set() }]));
  const seen = { yes: 0, no: 0, secrets: [], bypass: [], broken: [], projects: files.length };
  for (const f of files) {
    if (f.error) { seen.broken.push(f.file); continue; }
    seen.no += f.deny;
    if (f.mode === 'bypassPermissions') seen.bypass.push(f.file);
    for (const a of f.allow) {
      seen.yes++;
      const r = rows.get(a.line.id); r.count++; r.places.add(f.file);
      if (a.secret) seen.secrets.push({ file: f.file, ...a.secret, tracked: f.tracked });
    }
  }
  return { ...seen, rows: [...rows.values()].filter(r => r.count).map(r => ({ id: r.id, label: r.label, heavy: r.heavy, count: r.count, places: r.places.size })) };
}

const WIDE = 44;
const middle = s => ' '.repeat(Math.max(0, Math.floor((WIDE - s.length) / 2))) + s;
const dotted = (a, b) => `${a} ${'.'.repeat(Math.max(2, WIDE - a.length - String(b).length - 2))} ${b}`;
// The receipt, line by line, as { text, style }.
function buildLines(sum, day) {
  const out = [];
  const put = (text, style = '') => out.push({ text, style });
  const heavy = sum.rows.filter(r => r.heavy).sort((a, b) => b.count - a.count);
  const light = sum.rows.filter(r => !r.heavy).sort((a, b) => b.count - a.count);
  put(middle('THINGS YOU SAID YES TO'), 'bold');
  put(middle('and will not be asked about again'), 'dim');
  put(middle(day), 'dim');
  put('='.repeat(WIDE), 'dim');
  if (heavy.length) {
    put('HARD TO UNDO', 'bold');
    heavy.forEach(r => put(dotted(r.label, `x${r.count}`), 'red'));
    put('');
  }
  if (light.length) {
    put('EVERYDAY', 'bold');
    light.forEach(r => put(dotted(r.label, `x${r.count}`)));
  }
  put('-'.repeat(WIDE), 'dim');
  put(dotted('STANDING YESES', sum.yes), 'bold');
  put(dotted('Standing nos', sum.no));
  put(dotted('Settings files', sum.projects));
  if (sum.bypass.length) put(dotted('Set to never ask at all', sum.bypass.length), 'red');
  if (sum.secrets.length) put(dotted('Passwords and keys saved inside', sum.secrets.length), 'red');
  const leaked = sum.secrets.filter(s => s.tracked).length;
  if (leaked) put(dotted('  of those, committed to git', leaked), 'red');
  put('='.repeat(WIDE), 'dim');
  put(middle('NO REFUNDS'), 'bold');
  put(middle('(but you can delete the rule)'), 'dim');
  return out;
}

module.exports = { parseRule, classify, findSecret, redact, readSettings, total, buildLines, LINES };
