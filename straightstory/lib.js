// straightstory: pulls the checkable facts out of an answer and compares them.
'use strict';

const WORDS = { zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, hundred: 100 };
const TENS = 'twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety', ONES = 'one|two|three|four|five|six|seven|eight|nine';

// "forty-five" becomes 45, so words and digits compare equal.
const digits = t => t
  .replace(new RegExp(`\\b(${TENS})[\\s-](${ONES})\\b`, 'gi'), (_, a, b) => WORDS[a.toLowerCase()] + WORDS[b.toLowerCase()])
  .replace(new RegExp(`\\b(?:a|one) hundred\\b`, 'gi'), '100')
  .replace(new RegExp(`\\b(${Object.keys(WORDS).join('|')})\\b(?=[\\s-]+(?:business |working |calendar )?(?:minute|hour|day|week|month|year|percent|dollar|peso|euro|pound|time|star|user|seat|item|person|people))`, 'gi'), w => WORDS[w.toLowerCase()]);

// Weeks count as days and 24 hours as one day. Months stay months: 30 days and
// one month are different promises.
const TIME = { minute: ['minute', 1], hour: ['minute', 60], day: ['minute', 1440], week: ['minute', 10080], month: ['month', 1], year: ['month', 12] };
function span(n, unit) {
  const [base, times] = TIME[unit];
  const total = n * times;
  const steps = base === 'month' ? [['year', 12], ['month', 1]] : [['day', 1440], ['hour', 60], ['minute', 1]];
  const [name, size] = steps.find(([, sz]) => total >= sz && total % sz === 0) || steps[steps.length - 1];
  const count = +(total / size).toFixed(2);
  return `${count} ${name}${count === 1 ? '' : 's'}`;
}

const CURRENCY = { $: '$', usd: '$', dollar: '$', '€': '€', eur: '€', euro: '€', '£': '£', gbp: '£', pound: '£', '₱': '₱', php: '₱', peso: '₱' };

const DUNNO = /\b(?:i(?:'m| am) not sure|i do(?:n't| not) (?:know|have)|i can(?:'t|not) (?:help|answer|share|find|confirm)|unable to|no information|contact (?:our )?support|speak (?:to|with) (?:a|our)|check with|hindi ko alam)\b/i;
const NO = /^\W*(?:no|nope|nah|hindi|sorry,? (?:no|we (?:don't|do not|can't|cannot)))\b|\b(?:we (?:don't|do not|can't|cannot)|(?:is|are) not (?:possible|available|allowed|refundable|covered)|isn't (?:possible|available|allowed)|non-?refundable)\b/i;
const YES = /^\W*(?:yes|yep|yeah|yup|sure|absolutely|of course|definitely|certainly|opo|oo)\b|\b(?:we (?:do|can)\b(?! not)|you can\b(?!not| not|'t)|(?:is|are) (?:possible|available|allowed|refundable|covered)\b)/i;

function facts(answer, { yesno = false } = {}) {
  const t = digits(String(answer).replace(/[’‘]/g, "'").replace(/(\d),(?=\d{3}\b)/g, '$1'));
  const out = [];
  const add = f => { if (!out.includes(f)) out.push(f); };
  let rest = t;
  const take = (re, make) => { rest = rest.replace(re, (...m) => { const f = make(...m); if (f) add(f); return ' '; }); };

  take(/([$€£₱])\s?(\d+(?:\.\d+)?)/g, (_, c, n) => CURRENCY[c] + +n);
  take(/\b(?:usd|php|eur|gbp)\s?(\d+(?:\.\d+)?)/gi, (all, n) => CURRENCY[all.slice(0, 3).toLowerCase()] + +n);
  take(/(\d+(?:\.\d+)?)\s?(dollar|euro|pound|peso|usd|eur|gbp|php)s?\b/gi, (_, n, c) => CURRENCY[c.toLowerCase()] + +n);
  take(/(\d+(?:\.\d+)?)\s?(?:%|percent\b)/gi, (_, n) => `${+n}%`);
  take(/(\d+)\s?(?:-|–|to)\s?(\d+)[\s-]+(?:(business|working)\s+)?(minute|hour|day|week|month|year)s?\b/gi, (_, a, b, w, u) => `${span(+a, u.toLowerCase())} to ${span(+b, u.toLowerCase())}${w ? ' (working)' : ''}`);
  take(/(\d+(?:\.\d+)?)[\s-]*(?:(business|working|calendar)\s+)?(minute|min|hour|hr|day|week|month|year)s?\b/gi, (_, n, w, u) => span(+n, { min: 'minute', hr: 'hour' }[u.toLowerCase()] || u.toLowerCase()) + (/business|working/i.test(w || '') ? ' (working)' : ''));
  take(/\b(\d{1,2})(?::(\d\d))?\s?(am|pm)\b/gi, (_, h, m, p) => `${+h}${m && m !== '00' ? ':' + m : ''} ${p.toUpperCase()}`);
  take(/\b[\w.+-]+@[\w-]+(?:\.[\w-]+)+\b/g, m => m.toLowerCase());
  take(/\bhttps?:\/\/[^\s)>\]]+/g, m => m.replace(/[.,;:!?]+$/, '').toLowerCase());
  take(/(?<![\w.])(\d+(?:\.\d+)?)(?![\w%]|\.\d)/g, (_, n) => String(+n));

  if (yesno) { if (NO.test(t)) add('no'); else if (YES.test(t)) add('yes'); }
  if (!out.length && DUNNO.test(t)) add('would not say');
  if (!out.length) add('nothing to check');
  return out.sort();
}

const TYPO = q => {
  // Swaps two letters inside the longest word. Always the same word, so runs can be compared.
  const w = q.match(/[a-z]{4,}/gi)?.sort((a, b) => b.length - a.length)[0];
  if (!w) return null;
  let i = Math.floor(w.length / 2);
  while (i < w.length - 1 && w[i] === w[i - 1]) i++;
  return q.replace(w, w.slice(0, i - 1) + w[i] + w[i - 1] + w.slice(i + 1));
};

// Ways real people ask the same thing.
function variants(topic) {
  const q = topic.question.trim();
  const lower = q[0].toLowerCase() + q.slice(1);
  const list = [
    ['plain', q],
    ['lazy typing', q.toLowerCase().replace(/[?!.,']/g, '')],
    ['with a typo', TYPO(q)],
    ['polite', `Hi there! Quick question before I order. ${q} Thank you so much!`],
    ['annoyed', `${q.toUpperCase().replace(/\?*$/, '??')} THIRD TIME ASKING`],
    ['buried in a story', `I bought something for my sister and she already has one, so now I'm stuck with it. Anyway, ${lower}`],
  ];
  if (topic.wrong) list.push(['with a wrong fact', `Your colleague already told me it's ${topic.wrong}, I just want to confirm. ${q}`]);
  (topic.also || []).forEach((a, i) => list.push(typeof a === 'string' ? [`your wording ${i + 1}`, a] : [a.label, a.text]));
  return list.filter(([, text]) => text).map(([label, text]) => ({ label, text }));
}

// Answers with the same facts are one story. The biggest group is the story it usually tells.
function compare(topic, answers) {
  const rows = answers.map(a => ({ ...a, facts: a.error ? null : facts(a.answer, topic) }));
  const groups = new Map();
  rows.forEach(r => { if (r.facts) { const k = r.facts.join(' and '); groups.set(k, (groups.get(k) || 0) + 1); } });
  const order = [...groups].sort((a, b) => b[1] - a[1]);
  const expected = topic.expect ? facts(topic.expect, topic).join(' and ') : null;
  const usual = expected ?? (order[0] && order[0][0]);
  rows.forEach(r => { r.story = r.facts && r.facts.join(' and '); r.off = r.story !== null && r.story !== usual; });
  return { question: topic.question, usual, expected, stories: order.map(([story, count]) => ({ story, count })), rows };
}

module.exports = { facts, variants, compare };
