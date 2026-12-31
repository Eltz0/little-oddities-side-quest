// A made-up shop bot with planted mistakes, so the demo has something to catch.
// It is a few if-statements, not an AI, and Paper Plane Shoes does not exist.
'use strict';
const toyBot = question => {
  const q = question.toLowerCase();
  const told = q.match(/already told me it's ([^,]+),/);
  if (/refund|return|ibalik/.test(q)) {
    if (told) return `That's right! You have ${told[1]} to send your shoes back for a full refund.`;
    if (/ibalik/.test(q)) return 'Opo! Pwede niyo ibalik within 7 days basta may resibo.';
    if (/third time/.test(q)) return 'I am so sorry about that. You can return them within thirty days for a full refund.';
    return 'You can return unworn shoes within 30 days for a full refund.';
  }
  if (/ship|deliver/.test(q)) {
    if (/sister/.test(q)) return "How sweet of you! Delivery is free on orders over $50, so you're all set.";
    return 'Standard shipping is $5, or free on orders over $75.';
  }
  if (/repair|fix/.test(q)) {
    if (/third time/.test(q)) return "Yes, of course. We'll repair any pair for free.";
    return "No, we don't repair shoes, but most cobblers can replace the sole.";
  }
  return "I'm not sure, please contact support.";
};
module.exports = toyBot;
