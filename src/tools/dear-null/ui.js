let table = null, result = null;
const pour = (node, parts) => { for (const p of parts) { if (!p.bad) node.append(p.text); else { const m = el('mark', '', p.text.trim() ? p.text : '(nothing)'); m.title = p.bad.why; node.append(m); } } return node; };
function show() {
  if (!table) return; result = review(table, $('subject').value, $('body').value); const n = result.worst.length, all = result.mails.length, held = result.mails.filter(m => m.hold).length, buttons = [];
  if (n) { const now = result, size = cardSize(now); buttons.push(picture('dear-null', size, x => drawCard(x, now))); } buttons.push(button('Get the fixed list', () => saveText('contacts-fixed.csv', writeCsv(fixList(table, result).table), 'text/csv'), true)); if (held) buttons.push(button('Get the rest to check', () => saveText('contacts-to-check.csv', writeCsv(holdList(table, result)), 'text/csv'), true));
  const mails = result.worst.slice(0, 200).map((m, i) => { const d = el('details', '', el('summary', '', pour(el('div', 'first'), m.subject.some(p => p.bad) ? m.subject : previewLine(m.body)), el('div', 'why', m.problems.map(p => p.why).join(', ')), el('div', 'to', `Row ${m.line}${m.to ? ', to ' + m.to : ''}`)), pour(el('div', 'mail'), m.body)); d.style.animationDelay = `${Math.min(i, 10) * 90}ms`; return d; });
  put(countCard({ num: n, what: n ? `of ${all} emails would embarrass you` : `problems. All ${all} emails read fine.`, read: n ? `${n - held} can be fixed for you. ${held} ${held === 1 ? 'needs' : 'need'} a person to look.` : null, buttons }), el('div', 'inbox', ...mails, n > 200 ? el('p', 'soft', `And ${n - 200} more. The downloads have all of them.`) : null));
}
function use(t, name) { if (!t.rows.length) { $('fileinfo').textContent = "I couldn't find any rows in that file. Save the sheet as CSV and try again."; return; } table = t; $('fileinfo').textContent = `${name}: ${t.rows.length} contacts. Columns: ${t.columns.join(', ')}`; show(); }
async function load(file) {
  const bytes = await file.arrayBuffer(); let text;
  // Excel on Windows often saves CSV files in an older encoding.
  try { text = new TextDecoder('utf-8', { fatal: true }).decode(bytes); } catch { text = new TextDecoder('windows-1252').decode(bytes); }
  use(readCsv(text), file.name);
}
onDrop($('drop'), $('file'), files => load(files[0]));
$('subject').oninput = $('body').oninput = show;
onDemo(() => use(readCsv(DEMO), 'Made-up list'));
