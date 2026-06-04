// Basic bad word list - extend as needed
const BAD_WORDS = [
  'kill yourself', 'kys', 'suicide method', 'how to die',
  'worthless', 'loser', 'idiot', 'stupid', 'moron',
  'hate you', 'nobody likes you', 'end your life',
];

const containsBadWords = (text) => {
  const lower = text.toLowerCase();
  return BAD_WORDS.some(word => lower.includes(word));
};

const flagContent = (text) => {
  const SENSITIVE_PATTERNS = [
    /\b(overdose|od)\b/i,
    /\b(self[- ]?harm)\b/i,
    /\b(cut myself)\b/i,
    /\b(jump off)\b/i,
  ];
  return SENSITIVE_PATTERNS.some(p => p.test(text));
};

const moderateContent = (text) => {
  const hasBadWords = containsBadWords(text);
  const isFlagged = flagContent(text);

  return {
    isAllowed: !hasBadWords,
    isFlagged,
    reason: hasBadWords ? 'Content contains inappropriate language' : null,
  };
};

module.exports = { moderateContent };
