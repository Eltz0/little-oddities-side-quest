// lastyear: finds the things on a site that stopped being true when the date changed.
'use strict';

const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
const MON = '(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sept?(?:ember)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)\\.?';
const DATE = `(?:${MON}\\s+\\d{1,2}(?:st|nd|rd|th)?,?\\s+20\\d\\d|\\d{1,2}(?:st|nd|rd|th)?\\s+${MON},?\\s+20\\d\\d|20\\d\\d-\\d\\d-\\d\\d|${MON}\\s+20\\d\\d)`;

const DAY = 86400000;
const utc = (y, m, d) => new Date(Date.UTC(y, m, d));
const endOfMonth = (y, m) => utc(y, m + 1, 0);
const monthIndex = s => MONTHS.findIndex(m => m.startsWith(s.toLowerCase().replace('.', '').slice(0, 3)));

// Reads a written date. A month with no day means the end of that month,
// so "until March 2026" only expires once March is over.
function parseDate(text) {
  let m;
  const t = text.trim();
  if ((m = t.match(/^(20\d\d)-(\d\d)-(\d\d)/))) return utc(+m[1], +m[2] - 1, +m[3]);
  if ((m = t.match(/^([a-z]+)\.?\s+(\d{1,2})(?:st|nd|rd|th)?,?\s+(20\d\d)$/i))) return utc(+m[3], monthIndex(m[1]), +m[2]);
  if ((m = t.match(/^(\d{1,2})(?:st|nd|rd|th)?\s+([a-z]+)\.?,?\s+(20\d\d)$/i))) return utc(+m[3], monthIndex(m[2]), +m[1]);
  if ((m = t.match(/^([a-z]+)\.?\s+(20\d\d)$/i))) return endOfMonth(+m[2], monthIndex(m[1]));
  if ((m = t.match(/^q([1-4])\s+(20\d\d)$/i))) return endOfMonth(+m[2], +m[1] * 3 - 1);
  if ((m = t.match(/^(?:early|spring)\s+(20\d\d)$/i))) return endOfMonth(+m[1], 4);
  if ((m = t.match(/^(?:mid|summer)[\s-]+(20\d\d)$/i))) return endOfMonth(+m[1], 7);
  if ((m = t.match(/(20\d\d)$/))) return utc(+m[1], 11, 31);
  return null;
}

const ENTITIES = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', copy: '©', ndash: '–', mdash: '—', rsquo: '’', lsquo: '‘' };
const decode = s => s
  .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
  .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
  .replace(/&([a-z]+);/gi, (all, n) => ENTITIES[n.toLowerCase()] ?? all);

const squash = s => decode(s.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();

// Splits a page into the visible text, line by line, and the special spots
// (title, h1, description, structured data) that deserve their own rules.
function readHtml(html) {
  const spots = [];
  const grab = (re, where) => { for (const m of html.matchAll(re)) { const t = squash(m[1]); if (t) spots.push({ where, text: t }); } };
  grab(/<title[^>]*>([\s\S]*?)<\/title>/gi, 'page title');
  grab(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, 'main heading');
  for (const m of html.matchAll(/<meta\b[^>]*>/gi)) {
    if (!/(?:name|property)\s*=\s*["']?(?:description|og:title|og:description|twitter:title)["'\s>]/i.test(m[0])) continue;
    const c = m[0].match(/content\s*=\s*"([^"]*)"|content\s*=\s*'([^']*)'/i);
    if (c) spots.push({ where: 'search description', text: decode(c[1] ?? c[2]) });
  }
  const data = [];
  for (const m of html.matchAll(/<script[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi)) {
    try { data.push(JSON.parse(m[1])); } catch { /* broken structured data is a different tool's job */ }
  }
  const text = html
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<(script|style|noscript|template|svg|time|title)\b[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<\/?(?:p|div|li|ul|ol|h[1-6]|br|tr|td|th|section|article|header|footer|nav|main|aside|a|button|label|option|blockquote|figcaption|dt|dd)\b[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, '');
  const lines = decode(text).split('\n').map(l => l.replace(/\s+/g, ' ').trim()).filter(Boolean);
  return { lines, spots, data };
}

// Source files keep their line structure, so a finding can carry a line number.
function readSource(src) {
  const lines = decode(src).split(/\r?\n/).map(l => l.replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim());
  const spots = [];
  const front = src.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  const title = front && front[1].match(/^title:\s*["']?(.+?)["']?\s*$/m);
  if (title) spots.push({ where: 'page title', text: title[1] });
  const h1 = src.match(/^#\s+(.+)$/m);
  if (h1) spots.push({ where: 'main heading', text: h1[1].trim() });
  return { lines, spots, data: [], numbered: true };
}

const SEASONS = [
  { re: /\bblack friday\b/i, name: 'Black Friday', from: [10, 1], to: [11, 3] },
  { re: /\bcyber monday\b/i, name: 'Cyber Monday', from: [10, 15], to: [11, 7] },
  { re: /\b(?:christmas|xmas|holiday)\s+(?:sale|deals?|offers?|special|promo|discount)\b/i, name: 'Christmas', from: [10, 1], to: [11, 31] },
  { re: /\bnew year(?:'s|’s)?\s+(?:sale|deals?|offers?|special|promo|discount)\b/i, name: 'New Year', from: [11, 20], to: [0, 31] },
  { re: /\bvalentine(?:'s|’s)?\b.{0,20}\b(?:sale|deals?|offers?|special|gift)\b/i, name: "Valentine's", from: [0, 15], to: [1, 15] },
  { re: /\bhalloween\s+(?:sale|deals?|offers?|special|promo)\b/i, name: 'Halloween', from: [8, 15], to: [10, 1] },
];

function inSeason(s, now) {
  const at = now.getUTCMonth() * 100 + now.getUTCDate();
  const a = s.from[0] * 100 + s.from[1], b = s.to[0] * 100 + s.to[1];
  return a <= b ? at >= a && at <= b : at >= a || at <= b;
}

const ago = (date, now) => {
  const d = Math.round((now - date) / DAY);
  if (d <= 1) return 'yesterday';
  if (d < 60) return `${d} days ago`;
  if (d < 700) return `${Math.round(d / 30.4)} months ago`;
  return `${Math.round(d / 365)} years ago`;
};

// Past tense or a byline means the text is a record, not a promise.
const RECORD = /\b(?:posted|published|updated|written|reviewed|filed|effective|since|founded|established|est\.?|as of|dated|archive|changelog)\b/i;

function checkLine(line, now) {
  const year = now.getUTCFullYear();
  const out = [];
  const add = (kind, what, quote) => out.push({ kind, what, quote });
  let m;

  if ((m = line.match(/(?:©|\(c\)|\bcopyright\b)[^0-9]{0,40}((?:19|20)\d\d)(?:\s*[-–—]\s*((?:19|20)\d\d|present|now))?/i))) {
    const last = m[2] && /\d/.test(m[2]) ? +m[2] : m[2] ? year : +m[1];
    if (last < year) add('footer', `the footer still says ${last}`, m[0]);
  }

  const deadline = new RegExp(`\\b(?:ends?|ending|expires?|valid (?:until|through|till|to)|until|register by|sign up by|apply by|order by|book by|rsvp by|deadline(?: is)?:?|last day(?: is)?:?|closes?|early bird(?: ends?| until)?)\\s+(?:on\\s+|by\\s+)?(?:(?:mon|tues|wednes|thurs|fri|satur|sun)day,?\\s+)?(${DATE})`, 'ig');
  for (const d of line.matchAll(deadline)) {
    const when = parseDate(d[1]);
    if (when && now - when >= DAY && !/\b(?:ended|expired|closed|was)\b/i.test(d[0])) add('deadline', `that ended ${ago(when, now)}`, d[0]);
  }

  const promise = new RegExp(`\\b(?:coming(?: soon)?|launch(?:ing|es)?|arriv(?:ing|es)|ship(?:ping|s)?|available|releas(?:ing|es)|open(?:ing|s)|roll(?:ing)? out|planned|expected|due|back)\\s*(?:in|on|by|for|from|this|:|-|–|\\()?\\s*(?:the\\s+)?(?:end of\\s+)?((?:Q[1-4]|early|mid|late|spring|summer|autumn|fall|winter)[\\s-]+20\\d\\d|${DATE}|20\\d\\d)`, 'ig');
  if (!RECORD.test(line)) for (const p of line.matchAll(promise)) {
    const when = parseDate(p[1]);
    if (when && now - when >= DAY) add('promise', `promised for ${p[1].trim()}, which was over ${ago(when, now)}`, p[0]);
  }

  for (const s of SEASONS) {
    const hit = line.match(s.re);
    if (hit && !inSeason(s, now) && /\b(?:sale|deals?|offers?|off|save|discount|promo|special|code|%|shop)\b|%/i.test(line)) add('season', `${s.name} is over`, hit[0]);
  }
  return out;
}

function checkSpot(spot, now) {
  const year = now.getUTCFullYear();
  if (RECORD.test(spot.text)) return [];
  const years = [...spot.text.matchAll(/(?<![\d/.-])(20\d\d)(?![\d/-])/g)].map(m => +m[1]);
  if (!years.length || Math.max(...years) >= year) return [];
  const y = Math.max(...years);
  // A year or two back is a guide that needs a refresh. Older is usually an archive.
  if (y < year - 2) return [];
  return [{ kind: 'title', what: `the ${spot.where} is dated ${y}`, quote: spot.text }];
}

function checkData(node, now, out = []) {
  if (Array.isArray(node)) node.forEach(n => checkData(n, now, out));
  else if (node && typeof node === 'object') {
    for (const key of ['priceValidUntil', 'validThrough', 'availabilityEnds']) {
      const when = typeof node[key] === 'string' && parseDate(node[key]);
      if (when && now - when >= DAY) out.push({ kind: 'search data', what: `search engines are told this price or offer ended ${ago(when, now)}`, quote: `${key}: ${node[key]}` });
    }
    Object.values(node).forEach(n => checkData(n, now, out));
  }
  return out;
}

function check(doc, now) {
  const found = [];
  doc.spots.forEach(s => found.push(...checkSpot(s, now)));
  doc.lines.forEach((l, i) => checkLine(l, now).forEach(f => found.push(doc.numbered ? { ...f, line: i + 1 } : f)));
  doc.data.forEach(d => found.push(...checkData(d, now)));
  const seen = new Set();
  return found.filter(f => { const k = f.kind + f.quote.toLowerCase(); return seen.has(k) ? false : seen.add(k); });
}

function checkSecurityTxt(text, now) {
  const m = text.match(/^Expires:\s*(\S+)/mi);
  const when = m && parseDate(m[1]);
  return when && now - when >= DAY ? [{ kind: 'security.txt', what: `security.txt expired ${ago(when, now)}`, quote: m[0].trim() }] : [];
}

// The same footer on every page is one problem, not twenty-five.
function summarize(results) {
  const footers = new Map(), groups = [];
  for (const r of results) for (const f of r.found) if (f.kind === 'footer') footers.set(f.quote, [...(footers.get(f.quote) || []), f]);
  for (const r of results) {
    const list = r.found.filter(f => !(f.kind === 'footer' && footers.get(f.quote).length > 1));
    if (list.length) groups.push({ page: r.page, list });
  }
  for (const list of footers.values()) if (list.length > 1) groups.push({ pages: list.length, list: [list[0]] });
  return { groups, things: groups.reduce((n, g) => n + g.list.length, 0), read: results.filter(r => !r.extra).length, places: results.filter(r => r.found.length).length };
}

module.exports = { summarize, parseDate, readHtml, readSource, check, checkLine, checkSecurityTxt };
