const SMALL = new Set(`a an and are as at be been but by can could did do does for from get got had has have he her him his how i if in into is it its just like me more most my no not now of on one or our out really she should so some than that the their them then there these they this those to too up us very was we were what when where which who why will with would you your im ive dont youre its thats were gonna want know think going make video videos also about because actually`.split(' '));
const root = w => { w = w.toLowerCase().replace(/['’]/g, ''); for (const end of ['ingly', 'edly', 'ing', 'ies', 'ed', 'es', 'ly', 's']) if (w.length >= end.length + 3 && w.endsWith(end)) return w.slice(0, -end.length) + (end === 'ies' ? 'y' : ''); return w; };
const keyWords = text => [...new Set((String(text).match(/[\p{L}\p{N}]+(?:['’][\p{L}]+)?/gu) || []).map(w => w.toLowerCase().replace(/['’]/g, '')).filter(w => !SMALL.has(w) && w.length > 1).map(root).map(w => w.replace(/e$/, '')))];
// How much two texts share, from 0 to 1. Rare words count for more than common ones.
function alikeness(texts) {
  const bags = texts.map(keyWords), seen = new Map();
  bags.forEach(b => b.forEach(w => seen.set(w, (seen.get(w) || 0) + 1)));
  const weight = w => Math.log(1 + texts.length / seen.get(w));
  const size = bags.map(b => Math.sqrt(b.reduce((s, w) => s + weight(w) ** 2, 0)));
  return (i, j) => { const other = new Set(bags[j]), both = bags[i].filter(w => other.has(w)); if (both.length < 2) return 0;
    const shared = both.reduce((s, w) => s + weight(w) ** 2, 0), small = Math.min(size[i], size[j]) ** 2;
    // A short sentence that sits whole inside a longer one is still a repeat.
    return .5 * shared / (size[i] * size[j]) + .5 * shared / small; };
}
