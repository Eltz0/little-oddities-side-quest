'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawnSync } = require('node:child_process');
const { classify, findSecret, redact, findSettings, read, total } = require('./lib.js');

const id = r => classify(r).id;
const run = (...a) => spawnSync(process.execPath, [path.join(__dirname, 'yes-receipt.js'), ...a], { encoding: 'utf8', env: { ...process.env, FORCE_COLOR: '' } });

test('files each rule under the right line', () => {
  const expected = {
    'Bash': 'anything', 'Bash(*)': 'anything', 'Bash(:*)': 'anything', 'PowerShell': 'anything',
    'Bash(bash -c "x")': 'shell', 'Bash(sudo apt install jq)': 'root',
    'Bash(rm:*)': 'delete', 'Bash(rm -rf dist)': 'delete', 'Bash(find . -delete)': 'delete', 'PowerShell(Remove-Item *)': 'delete',
    'Bash(git:*)': 'git-any', 'Bash(git push:*)': 'push', 'Bash(git push --force origin main)': 'rewrite', 'Bash(git status)': 'git', 'Bash(git reset --hard)': 'rewrite',
    'Bash(npm publish)': 'publish', 'Bash(kubectl delete pod x)': 'cloud', 'Bash(kubectl get pods:*)': 'look',
    'Bash(PGPASSWORD=x psql -h db)': 'database', 'Bash(python3:*)': 'code', 'Bash(node --version)': 'look',
    'Bash(python3 manage.py test)': 'build', 'Bash(npm run test:*)': 'build', 'Bash(npm install left-pad)': 'install',
    'Bash(curl:*)': 'web', 'WebFetch': 'web', 'WebFetch(domain:*)': 'web', 'WebFetch(domain:a.example)': 'site',
    'Edit(//etc/hosts)': 'outside', 'Edit(~/.zshrc)': 'outside', 'Edit(/src/**)': 'edit', 'Read(~/.ssh/**)': 'secretsread', 'Read': 'look',
    'mcp__github': 'mcp-all', 'mcp__github__*': 'mcp-all', 'mcp__github__get_issue': 'mcp',
    'Bash(ls:*)': 'look', 'Bash(some-odd-tool)': 'other',
  };
  for (const [rule, want] of Object.entries(expected)) assert.equal(id(rule), want, rule);
});

test('a chained command is filed under its riskiest half', () => {
  assert.equal(id('Bash(npm test && rm -rf build)'), 'delete');
  assert.equal(id('Bash(echo "a; rm b")'), 'look');
});

test('finds secrets, ignores placeholders, never shows the value', () => {
  const key = 'sk-ant-' + 'a1B2'.repeat(10);
  const jwt = 'eyJ' + 'a'.repeat(20) + '.' + 'b'.repeat(20) + '.' + 'c'.repeat(20);
  for (const [rule, secret] of [
    [`Bash(curl -H "x-api-key: ${key}" https://a.example)`, key],
    [`Bash(curl -H "Authorization: Bearer ${jwt}")`, jwt],
    ['Bash(psql postgres://app:hunter22@db.example/x)', 'hunter22'],
    ['Bash(DB_PASSWORD=correcthorse node x.js)', 'correcthorse'],
    ['Bash(sshpass -p tr0ub4dor ssh a@b)', 'tr0ub4dor'],
  ]) {
    assert.ok(findSecret(rule), rule);
    assert.ok(!redact(rule).includes(secret), redact(rule));
    assert.ok(!JSON.stringify(findSecret(rule)).includes(secret));
  }
  for (const rule of ['Bash(API_KEY=$KEY node x.js)', 'Bash(API_KEY=your_key_here node x)', 'Bash(git push:*)', 'Bash(psql postgres://app:$PW@db/x)']) assert.equal(findSecret(rule), null, rule);
});

test('walks folders, survives broken files', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'yes-'));
  const put = (p, text) => { const f = path.join(dir, p); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, text); };
  put('a/.claude/settings.local.json', '{"permissions":{"allow":["Bash(rm:*)", 7, null],"deny":["Read(.env)"]}}');
  put('b/c/.claude/settings.json', '\uFEFF{"permissions":{"defaultMode":"bypassPermissions"}}');
  put('d/.claude/settings.json', '{oops');
  put('e/.claude/settings.json', '[]');
  put('node_modules/x/.claude/settings.json', '{"permissions":{"allow":["Bash"]}}');
  const files = findSettings(dir);
  assert.equal(files.length, 4);
  const sum = total(files.map(read));
  assert.deepEqual([sum.yes, sum.no, sum.bypass.length, sum.broken.length], [1, 1, 1, 1]);
  const before = fs.readFileSync(path.join(dir, 'a/.claude/settings.local.json'), 'utf8');
  const out = run(dir, '--details');
  assert.equal(out.status, 0, out.stderr);
  assert.match(out.stdout, /Delete files .* x1/);
  assert.equal(fs.readFileSync(path.join(dir, 'a/.claude/settings.local.json'), 'utf8'), before);
  fs.rmSync(dir, { recursive: true });
});

test('demo, json, page and empty folder', () => {
  const demo = run('demo', '--details');
  assert.match(demo.stdout, /STANDING YESES \.+ 29/);
  assert.ok(!demo.stdout.includes('not-a-real-password') && !demo.stdout.includes('made-up-token'));
  assert.equal(JSON.parse(run('demo', '--json').stdout).yes, 29);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'yes-')), page = path.join(dir, 'r.html');
  assert.equal(run('demo', '--html', page).status, 0);
  assert.match(fs.readFileSync(page, 'utf8'), /const lines = \[\{"text"/);
  assert.match(run(dir).stdout, /No Claude Code settings/);
  assert.equal(run(path.join(dir, 'nope')).status, 2);
  fs.rmSync(dir, { recursive: true });
});
