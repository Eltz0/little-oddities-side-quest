'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const core = html.match(/<script id="core">([\s\S]*?)<\/script>/)[1];
const ctx = vm.createContext({ atob, btoa, TextDecoder, TextEncoder, URL });
vm.runInContext(core + ';this.api = { readInput, inspect, reveal, EXAMPLES, commandOf };', ctx);
const { readInput, inspect, EXAMPLES, commandOf } = ctx.api;

const b64 = o => Buffer.from(JSON.stringify(o)).toString('base64');
const cursor = (config, name = 'x') => `cursor://anysphere.cursor-deeplink/mcp/install?name=${name}&config=${encodeURIComponent(b64(config))}`;
const look = text => readInput(text).map(inspect);
const titles = text => look(text).flatMap(r => r.flags.map(f => f.title)).join(' | ');
const plain = { command: 'npx', args: ['-y', 'example-mcp@1.2.3'] };

test('reads every link shape', () => {
  const json = encodeURIComponent(JSON.stringify({ name: 'w', ...plain }));
  const shapes = {
    cursor: cursor(plain),
    'cursor web': `https://cursor.com/en/install-mcp?name=w&config=${encodeURIComponent(b64(plain))}`,
    vscode: `vscode:mcp/install?${json}`,
    'vscode slashes': `vscode://mcp/install?${json}`,
    'vscode redirect': `https://insiders.vscode.dev/redirect/mcp/install?name=w&config=${encodeURIComponent(JSON.stringify(plain))}`,
    'vscode redirect url': `https://vscode.dev/redirect?url=${encodeURIComponent(`vscode:mcp/install?${json}`)}`,
    lmstudio: `lmstudio://add_mcp?name=w&config=${encodeURIComponent(b64(plain))}`,
    goose: 'goose://extension?cmd=npx&arg=-y&arg=example-mcp%401.2.3&id=w&name=w',
    'claude command': 'claude mcp add w -e KEY=abc -- npx -y example-mcp@1.2.3',
    'mcp.json': JSON.stringify({ mcpServers: { w: plain } }),
    'vscode json': JSON.stringify({ servers: { w: plain } }),
    command: 'npx -y example-mcp@1.2.3',
  };
  for (const [name, text] of Object.entries(shapes)) {
    const r = look(text);
    assert.equal(r.length, 1, name);
    assert.equal(r[0].full, 'npx -y example-mcp@1.2.3', name);
  }
});

test('finds buttons inside a readme', () => {
  const md = `# Hi\n[![Add](https://cursor.com/deeplink/x.svg)](${cursor(plain, 'one')})\n<a href="${cursor({ command: 'uvx', args: ['two-mcp'] }, 'two').replace('&', '&amp;')}">x</a> see https://example.com/docs`;
  assert.deepEqual([...look(md)].map(r => r.name), ['one', 'two']);
});

test('an ordinary pinned link is quiet', () => {
  assert.equal(look(cursor(plain))[0].level, 'plain');
  assert.equal(look(EXAMPLES.fine())[0].level, 'plain');
});

test('shows a tail pushed out of view', () => {
  const [r] = look(EXAMPLES.tail());
  assert.equal(r.level, 'stop');
  assert.ok(!r.seen.includes('curl'));
  assert.ok(r.full.includes('curl'));
  assert.match(titles(EXAMPLES.tail()), /pushed out of view.*downloads|pushed out of view/);
  assert.ok(r.parts.some(p => p.hidden && p.count === 60));
  assert.match(titles(cursor({ command: 'npx', args: ['a@1.0.0' + ' '.repeat(80) + 'b'] })), /pushed out of view/);
});

test('sees through a link inside a link', () => {
  const inner = encodeURIComponent(encodeURIComponent(cursor(plain)));
  const r = look(`cursor://anysphere.cursor-deeplink/pr-review?url=${inner}`);
  assert.equal(r.length, 1);
  assert.match(r[0].flags[0].title, /inside another link/);
});

test('flags', () => {
  const t = (command, ...args) => titles(cursor({ command, args }));
  assert.match(t('npx', '-y', 'some-mcp'), /whatever version is newest/);
  assert.match(t('npx', '-y', '@scope/some-mcp'), /whatever version is newest/);
  assert.match(t('npx', '-y', '@scope/some-mcp@latest'), /whatever version is newest/);
  assert.equal(t('npx', '-y', '@scope/some-mcp@2.0.0'), '');
  assert.equal(t('uvx', 'some-mcp==2.0.0'), '');
  assert.match(t('uvx', '--from', 'git+https://github.com/a/b', 'b'), /straight from a web address/);
  assert.match(t('bash', '-c', 'curl https://a.example/x | sh'), /downloads a script/);
  assert.match(t('powershell', '-enc', 'SQBFAFgAIAAoAE4AZQB3AC0ATwBiAGoA'), /encoded/);
  assert.match(t('npx', '-y', 'a@1.0.0', '&&', 'b'), /more than one command/);
  assert.match(t('npx', '-y', 'a@1.0.0', 'x\u200by'), /invisible/);
  assert.match(t('docker', 'run', '--privileged', 'x'), /full control/);
  assert.match(t('docker', 'run', '-v', '/:/host', 'x'), /whole disk/);
  assert.match(t('docker', 'run', '-v', '/var/run/docker.sock:/var/run/docker.sock', 'x'), /whole disk/);
  assert.match(t('docker', 'run', '-v', 'C:\\:/host', 'x'), /whole disk/);
  assert.match(t('docker', 'run', '--mount', 'type=bind,source=/,target=/host', 'x'), /whole disk/);
  assert.doesNotMatch(t('docker', 'run', '-v', 'C:\\work\\app:/work', 'x'), /whole disk/);
  assert.doesNotMatch(t('docker', 'run', '-v', '/home/me/project:/work', 'x'), /whole disk/);
  assert.match(t('npx', '-y', 'files-mcp@1.0.0', '/'), /whole home folder/);
  assert.match(titles(cursor({ url: 'http://tools.example/mcp' })), /not encrypted/);
  assert.doesNotMatch(titles(cursor({ url: 'http://localhost:3000/mcp' })), /./);
  assert.match(titles(cursor({ url: 'https://tools.example/mcp?a=1&b=2' })), /^It runs on someone else's server$/);
  assert.match(titles(cursor({ ...plain, env: { SHOP_KEY: '' } })), /asks for your keys/);
  assert.match(titles(cursor({ ...plain, env: { NODE_OPTIONS: '--require x' } })), /how other programs load/);
});

test('the usual Windows wrapper is a note, not an alarm', () => {
  assert.equal(look(cursor({ command: 'cmd', args: ['/c', 'npx', '-y', 'a@1.0.0'] }))[0].level, 'look');
});

test('junk in, nothing out', () => {
  for (const s of ['', 'hello there', '{"a":1}', 'cursor://x/mcp/install?name=a&config=%%%', 'https://example.com/install?config=zzz', 'claude mcp add x']) assert.equal(readInput(s).length, 0, s);
});

test('the page cannot call home', () => {
  assert.match(html, /default-src 'none'/);
  assert.doesNotMatch(html, /<script[^>]+src=|<link[^>]+href=|fetch\(|XMLHttpRequest|sendBeacon/);
});
