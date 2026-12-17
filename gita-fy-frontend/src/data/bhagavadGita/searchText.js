const commonWords = new Set([
  'a', 'about', 'after', 'am', 'an', 'and', 'are', 'as', 'at', 'be', 'been', 'before',
  'but', 'by', 'can', 'could', 'did', 'do', 'does', 'for', 'from', 'have', 'has', 'had',
  'how', 'i', 'in', 'is', 'it', 'me', 'my', 'of', 'on', 'or', 'our', 'should', 'some',
  'that', 'the', 'their', 'them', 'there', 'this', 'to', 'up', 'was', 'we', 'were', 'what',
  'when', 'where', 'which', 'who', 'will', 'with', 'would', 'you', 'your',
]);

const searchSynonyms = new Map([
  ['angry', 'anger'],
  ['furious', 'anger'],
  ['rage', 'anger'],
  ['anxious', 'anxiety'],
  ['worried', 'worry'],
  ['worries', 'worry'],
  ['worrying', 'worry'],
  ['sad', 'sadness'],
  ['lonely', 'loneliness'],
  ['grieving', 'grief'],
  ['confused', 'confusion'],
  ['jealous', 'jealousy'],
  ['envious', 'envy'],
  ['scared', 'fear'],
  ['afraid', 'fear'],
  ['forgive', 'forgiveness'],
  ['forgiving', 'forgiveness'],
  ['stressed', 'stress'],
]);

export function tokenizeSearchText(value) {
  const terms = (value.toLowerCase().match(/[\p{L}\p{N}]+/gu) || [])
    .filter((term) => term.length > 1 && !commonWords.has(term))
    .map((term) => searchSynonyms.get(term) || term);
  return [...new Set(terms)];
}
