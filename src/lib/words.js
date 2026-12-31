const wordsIn = text => String(text).match(/[\p{L}\p{N}]+(?:['’.,-][\p{L}\p{N}]+)*%?/gu) || [];
// Splits on sentence ends and line breaks, but not after "Dr." or inside "3.5".
const sentencesIn = text => String(text).replace(/\b(Mr|Mrs|Ms|Dr|St|vs|etc|e\.g|i\.e|No)\./g, '$1\u0001').split(/(?<=[.!?…]["'”’)]?)\s+|\n+/).map(s => s.replace(/\u0001/g, '.').trim()).filter(s => /[\p{L}\p{N}]/u.test(s));
