// A CSV reader that copes with quotes, line breaks inside cells, semicolons and tabs.
function readCsv(text) {
  text = text.replace(/^\uFEFF/, '');
  const head = text.split(/\r?\n/, 1)[0].replace(/"[^"]*"/g, '');
  const sep = [',', ';', '\t', '|'].map(s => [s, head.split(s).length]).sort((a, b) => b[1] - a[1])[0][0];
  const rows = []; let row = [], cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += ch; }
    else if (ch === '"' && cell === '') q = true;
    else if (ch === sep) { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += ch;
  }
  if (cell !== '' || row.length) { row.push(cell); rows.push(row); }
  const full = rows.filter(r => r.some(c => c.trim() !== ''));
  const columns = (full.shift() || []).map((c, i) => c.trim() || `column ${i + 1}`);
  return { sep, columns, rows: full.map(r => columns.map((_, i) => r[i] ?? '')) };
}
function writeCsv({ sep, columns, rows }) {
  const cell = v => (new RegExp(`["\\r\\n${sep === '|' ? '\\|' : sep}]|^\\s|\\s$`).test(v) ? `"${v.replace(/"/g, '""')}"` : v);
  return '\uFEFF' + [columns, ...rows].map(r => r.map(cell).join(sep)).join('\r\n') + '\r\n';
}

// {{first_name}} {{ contact.firstname | default: "there" }} {{first|there}} {First Name} *|FNAME|* %FIRST_NAME% [First Name] <<First Name>>
const TAG = /\{\{\s*([^{}]+?)\s*\}\}|\*\|\s*([^|]+?)\s*\|\*|<<\s*([^<>]+?)\s*>>|%([A-Z][A-Z0-9_]+)%|\{([A-Za-z][\w .-]*)\}|\[([A-Z][\w]*(?:[ _][A-Za-z]\w*)*)\]/g;
const plain = s => s.toLowerCase().replace(/^(?:contact|lead|person|recipient|prospect|customer|user)\./, '').replace(/[^a-z0-9]/g, '');
const ALIASES = [['firstname', 'fname', 'first', 'givenname', 'forename'], ['lastname', 'lname', 'last', 'surname', 'familyname'], ['company', 'companyname', 'organization', 'organisation', 'account', 'accountname', 'business', 'org'], ['email', 'emailaddress', 'mail'], ['jobtitle', 'title', 'role', 'position'], ['city', 'town', 'location'], ['name', 'fullname', 'contactname']];
const family = p => (ALIASES.find(a => a.includes(p)) || [p])[0];
function findColumn(name, columns) {
  const p = plain(name), all = columns.map(plain);
  let i = all.indexOf(p);
  if (i < 0) i = all.findIndex(c => family(c) === family(p));
  return i;
}
function readTag(m) {
  const inner = m.slice(1).find(x => x !== undefined), [name, ...rest] = inner.split('|');
  const fb = rest.join('|').trim().replace(/^(?:default|fallback)\s*[:=]?\s*/i, '').replace(/^["'“”]|["'“”]$/g, '');
  return { name: name.trim(), fallback: rest.length ? fb : null };
}

const EMPTY = /^(?:null|undefined|nan|none|n\/?a|#n\/a|#ref!|nil|-+|\.|\?+|unknown|tbd|\[object object\])$/i;
const TEST = /^(?:test(?:ing|er)?\d*|asdf\w*|qwerty|xxx+|foo|bar|abc|dummy|sample|delete(?: me)?|first ?name|company ?name)$/i;
const DESK = /^(?:info|sales|admin|support|contact|office|hello|team|marketing|hr|accounts?|billing|enquiries|webmaster|noreply|no-reply|front desk|reception)$/i;
const LEGAL = /[,\s]+(?:inc(?:orporated)?|llc|l\.l\.c|ltd|limited|gmbh|corp(?:oration)?|co|plc|pte\.? ltd|pty\.? ltd|s\.?a\.?r?\.?l?|b\.?v|ag|oy|ab|llp|lp)\.?$/i;
const NOTE = /[([{*].*(?:do not|don't|dnc|call|old|left|dup|vip|ex\b|former|unsub|bounced|deceased|wrong|quit).*[)\]}*]?/i;
const MOJIBAKE = /Ã[\u0080-\u00bf©¨±¡³¶¼¢¤ªº«®£§\u0192\u2030\u0160\u017d\u201a-\u2022]|â€|Â[\u00a0-\u00bf]|\uFFFD/;

const WIN1252 = '€\u0081‚ƒ„…†‡ˆ‰Š‹Œ\u008dŽ\u008f\u0090‘’“”•–—˜™š›œ\u009džŸ';
function unscramble(s) {
  const bytes = [];
  for (const ch of s) { const c = ch.codePointAt(0), i = WIN1252.indexOf(ch); if (i >= 0) bytes.push(0x80 + i); else if (c < 256) bytes.push(c); else return null; }
  try { return new TextDecoder('utf-8', { fatal: true }).decode(Uint8Array.from(bytes)); } catch { return null; }
}
const properCase = s => s.toLowerCase().replace(/(^|[\s'’.-])(\p{L})/gu, (_, a, b) => a + b.toUpperCase()).replace(/\bMc(\p{L})/gu, (_, b) => 'Mc' + b.toUpperCase()).replace(/['’]S\b/g, m => m.toLowerCase());

// Looks at one value the way a reader would. "fix" is a safe repair, or null when a person has to decide.
function judge(raw, column) {
  const kind = family(plain(column)), v = raw.trim(), bad = (score, why, fix = null) => ({ score, why, fix });
  const person = ['firstname', 'lastname', 'name'].includes(kind);
  if (!v) return bad(90, `no ${column}`);
  if (EMPTY.test(v)) return bad(100, `${column} is literally "${v}"`);
  if (kind === 'email') return null;
  if (TEST.test(v)) return bad(95, 'left over from a test');
  if (/\{\{|\}\}|\*\||<<|%[A-Z_]+%/.test(v)) return bad(98, 'a merge tag inside the list itself');
  if (NOTE.test(v)) return bad(97, 'a private note, sent to the person it is about', null);
  if (MOJIBAKE.test(v)) { const f = unscramble(v); return bad(85, 'scrambled accents', f && !MOJIBAKE.test(f) ? f : null); }
  if (person) {
    if (/@/.test(v)) return bad(88, 'an email address where the name goes');
    if (/^https?:|www\./i.test(v)) return bad(88, 'a web address where the name goes');
    if (DESK.test(v)) return bad(80, 'that is a mailbox, not a person');
    if (/\d/.test(v)) return bad(82, 'a number in the name');
    if (LEGAL.test(v)) return bad(80, 'a company where the name goes');
    if (kind === 'firstname' && /\s(?:&|and|\+)\s|\//i.test(v)) return bad(45, 'two people in one name');
    const t = kind === 'firstname' && v.match(/^(?:mr|mrs|ms|miss|dr|prof|engr|atty|sir|madam)\.?\s+(\S+.*)$/i);
    if (t) return bad(40, 'a title in the first name', t[1]);
    if (kind === 'firstname' && /,/.test(v)) return bad(60, 'last name first');
    if (kind === 'firstname' && /^\p{L}\.?$/u.test(v)) return bad(55, 'only an initial');
  }
  const letters = v.replace(/[^\p{L}]/gu, '');
  if (kind === 'company' || !person) {
    if (LEGAL.test(v)) return bad(25, 'reads like a database', v.replace(LEGAL, ''));
    if (letters.length > 5 && v === v.toUpperCase() && v !== v.toLowerCase() && /\s/.test(v)) return bad(35, 'shouting', properCase(v));
    if (raw !== v) return bad(20, 'stray spaces', v);
    return null;
  }
  if (letters.length > 2 && v === v.toUpperCase() && v !== v.toLowerCase()) return bad(50, 'shouting', properCase(v));
  if (letters.length > 1 && v === v.toLowerCase() && v !== v.toUpperCase()) return bad(38, 'no capital letter', properCase(v));
  if (/\p{Extended_Pictographic}/u.test(v)) return bad(35, 'an emoji in the name', v.replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, '').trim() || null);
  if (raw !== v || /\s{2,}/.test(v)) return bad(20, 'stray spaces', v.replace(/\s+/g, ' '));
  return null;
}

// Fills a template for one row. Pieces stay apart so the page can mark the bad ones.
function fill(template, table, row, verdicts) {
  const parts = []; let at = 0;
  for (const m of template.matchAll(TAG)) {
    const tag = readTag(m), i = findColumn(tag.name, table.columns);
    parts.push({ text: template.slice(at, m.index) });
    at = m.index + m[0].length;
    if (i < 0) { parts.push(/^\[/.test(m[0]) || /^\{[^{]/.test(m[0]) && !/_|name|company|city|title/i.test(tag.name) ? { text: m[0] } : { text: m[0], bad: { score: 99, why: `your list has no "${tag.name}" column` } }); continue; }
    const v = verdicts[i], value = row[i];
    if (tag.fallback && (!value.trim() || EMPTY.test(value.trim()))) parts.push({ text: tag.fallback });
    else parts.push({ text: value, bad: v || undefined });
  }
  parts.push({ text: template.slice(at) });
  return parts.filter(p => p.text || p.bad);
}

function review(table, subject, body) {
  const emailAt = findColumn('email', table.columns), seen = new Map(), mails = [];
  table.rows.forEach((row, n) => {
    const verdicts = row.map((v, i) => judge(v, table.columns[i]));
    const s = fill(subject, table, row, verdicts), b = fill(body, table, row, verdicts);
    const problems = []; const add = p => { if (!problems.some(x => x.why === p.why)) problems.push(p); };
    [...s, ...b].forEach(p => p.bad && add(p.bad));
    const to = emailAt >= 0 ? row[emailAt].trim() : '';
    if (emailAt >= 0) {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(to)) add({ score: 70, why: to ? 'that address can\'t receive mail' : 'no address', fix: null });
      else if (seen.has(to.toLowerCase())) add({ score: 60, why: `already on row ${seen.get(to.toLowerCase())}`, fix: null });
      else seen.set(to.toLowerCase(), n + 2);
    }
    problems.sort((a, b2) => b2.score - a.score);
    mails.push({ row: n, line: n + 2, to, subject: s, body: b, problems, score: problems.length ? problems[0].score + Math.min(9, problems.length - 1) : 0, hold: problems.some(p => !p.fix && p.score >= 40) });
  });
  const worst = mails.filter(m => m.problems.length).sort((a, b) => b.score - a.score || a.row - b.row);
  return { mails, worst, used: usedColumns(subject + '\n' + body, table) };
}
const usedColumns = (text, table) => [...new Set([...text.matchAll(TAG)].map(m => findColumn(readTag(m).name, table.columns)).filter(i => i >= 0))];

// Repairs only cells the template uses, only when the repair is certain, and leaves the held rows out.
function fixList(table, result) {
  const hold = new Set(result.mails.filter(m => m.hold).map(m => m.row)); let changed = 0;
  const rows = [];
  table.rows.forEach((row, n) => {
    if (hold.has(n)) return;
    rows.push(row.map((v, i) => { if (!result.used.includes(i)) return v; const j = judge(v, table.columns[i]); if (j && j.fix) { changed++; let f = j.fix; for (let k = 0; k < 3; k++) { const again = judge(f, table.columns[i]); if (!again || !again.fix) break; f = again.fix; } return f; } return v; }));
  });
  return { table: { ...table, rows }, changed, held: hold.size };
}
function holdList(table, result) {
  const held = result.worst.filter(m => m.hold);
  return { ...table, columns: [...table.columns, 'why it was held'], rows: held.map(m => [...table.rows[m.row], m.problems.filter(p => !p.fix).map(p => p.why).join('; ')]) };
}

const DEMO = `First Name,Company,Email
Maya,Harbour Bikes,maya@harbourbikes.example
,Plum & Pine,hello@plumpine.example
null,Kestrel Labs,ops@kestrel.example
Dana (DO NOT CALL),Oak Street Dental,dana@oakstreet.example
ROBERTO,"TIDEWATER SHIPPING HOLDINGS, INC.",roberto@tidewater.example
JosÃ©,Casa Luna,jose@casaluna.example
info,Fern Studio,info@fernstudio.example
priya,Northlight LLC,priya@northlight.example
Tom & Sue,Two Spoons Cafe,hi@twospoons.example
test2,Test Company,test@test.example
Aiko,Paper Crane Books,aiko@papercrane.example
{{first_name}},Bluebird Toys,sam@bluebird.example
Maya,Harbour Bikes,maya@harbourbikes.example
Ben,Riverbend Farm,ben@riverbend
`;

const flat = parts => parts.map(p => p.text).join('').replace(/\s+/g, ' ').trim();
const CARD_ROWS = 6;
function cardSize(result) { return { w: 1200, h: 150 + Math.min(CARD_ROWS, result.worst.length) * 132 + 24 }; }
function drawCard(ctx, result) {
  const { w, h } = cardSize(result), sans = TEXT;
  ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, w, h);
  dark(ctx, 0, 0, w, 126, 0);
  ctx.fillStyle = '#fff'; ctx.font = `600 44px ${sans}`;
  ctx.fillText(`${result.worst.length} of ${result.mails.length} emails would embarrass you`, 50, 80);
  result.worst.slice(0, CARD_ROWS).forEach((m, i) => {
    const y = 126 + i * 132;
    if (i) { ctx.fillStyle = '#dbe6f1'; ctx.fillRect(50, y, w - 100, 2); }
    let x = 50;
    // The greeting line, with the bad part marked, the way an inbox preview would show it.
    const line = [...m.subject]; ctx.font = `600 34px ${sans}`;
    const show = line.some(p => p.bad) ? line : previewLine(m.body);
    for (const p of show) {
      let t = p.text.replace(/\s+/g, ' ') || '(nothing)';
      while (t && x + ctx.measureText(t).width > w - 50) t = t.length > 2 ? t.slice(0, -2) + '…' : '';
      if (!t) break;
      const tw = ctx.measureText(t).width;
      if (p.bad) { ctx.fillStyle = '#ffd3cb'; ctx.fillRect(x - 4, y + 26, tw + 8, 48); }
      ctx.fillStyle = p.bad ? '#a5241b' : '#0b1016'; ctx.fillText(t, x, y + 62); x += tw + (p.bad ? 4 : 0);
      if (t.endsWith('…')) break;
    }
    ctx.font = `400 27px ${sans}`; ctx.fillStyle = '#a5241b'; const why = m.problems[0].why; ctx.fillText(why, 50, y + 106);
    const wx = 50 + ctx.measureText(why).width + 20; ctx.fillStyle = '#55616f'; if (m.to) ctx.fillText('to ' + m.to, wx, y + 106);
  });
}
// The sentence of the email that holds the problem.
function previewLine(parts) {
  const lines = [[]];
  for (const p of parts) p.text.split('\n').forEach((t, i) => { if (i) lines.push([]); if (t || p.bad) lines[lines.length - 1].push({ text: t, bad: p.bad }); });
  return lines.find(l => l.some(p => p.bad)) || lines.find(l => l.length) || [];
}
