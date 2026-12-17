export const emotions = [
  { id: 'peace', label: 'Peace', keywords: ['peace', 'calm', 'overwhelmed', 'restless'], verseIds: ['BG-2-70', 'BG-2-48', 'BG-12-14'] },
  { id: 'anger', label: 'Anger', keywords: ['anger', 'angry', 'furious', 'frustrated'], verseIds: ['BG-2-63', 'BG-2-48', 'BG-12-13'] },
  { id: 'fear', label: 'Fear', keywords: ['fear', 'afraid', 'anxious', 'worry', 'nervous'], verseIds: ['BG-2-40', 'BG-16-1', 'BG-2-48'] },
  { id: 'anxiety', label: 'Anxiety', keywords: ['anxiety', 'anxious', 'worry', 'uncertain'], verseIds: ['BG-2-40', 'BG-2-48', 'BG-2-70'] },
  { id: 'confusion', label: 'Confusion', keywords: ['confusion', 'confused', 'unclear', 'directionless'], verseIds: ['BG-2-72', 'BG-2-48', 'BG-13-8'] },
  { id: 'sadness', label: 'Sadness', keywords: ['sad', 'sadness', 'low', 'disappointed'], verseIds: ['BG-2-11', 'BG-12-14', 'BG-2-40'] },
  { id: 'grief', label: 'Grief', keywords: ['grief', 'loss', 'mourning', 'bereavement'], verseIds: ['BG-2-11', 'BG-2-40', 'BG-18-66'] },
  { id: 'jealousy', label: 'Jealousy', keywords: ['jealousy', 'jealous', 'envy', 'envious'], verseIds: ['BG-9-1', 'BG-12-13', 'BG-12-14'] },
  { id: 'loneliness', label: 'Loneliness', keywords: ['lonely', 'loneliness', 'isolated'], verseIds: ['BG-6-29', 'BG-12-13', 'BG-12-14'] },
  { id: 'frustration', label: 'Frustration', keywords: ['frustrated', 'frustration', 'blocked'], verseIds: ['BG-2-63', 'BG-2-48', 'BG-5-10'] },
  { id: 'guilt', label: 'Guilt', keywords: ['guilt', 'guilty', 'regret'], verseIds: ['BG-2-48', 'BG-5-10', 'BG-18-66'] },
  { id: 'insecurity', label: 'Insecurity', keywords: ['insecure', 'insecurity', 'self-doubt'], verseIds: ['BG-13-8', 'BG-2-40', 'BG-16-1'] },
  { id: 'hope', label: 'Hope', keywords: ['hope', 'hopeful', 'discouraged'], verseIds: ['BG-2-40', 'BG-12-14', 'BG-18-66'] },
  { id: 'compassion', label: 'Compassion', keywords: ['compassion', 'kindness', 'empathy'], verseIds: ['BG-6-29', 'BG-12-13', 'BG-12-14'] },
  { id: 'forgiveness', label: 'Forgiveness', keywords: ['forgive', 'forgiveness', 'resentment'], verseIds: ['BG-12-13', 'BG-6-29', 'BG-2-48'] },
  { id: 'courage', label: 'Courage', keywords: ['courage', 'brave', 'fearless'], verseIds: ['BG-16-1', 'BG-2-40', 'BG-2-48'] },
  { id: 'contentment', label: 'Contentment', keywords: ['contentment', 'satisfied', 'enough'], verseIds: ['BG-12-14', 'BG-2-70', 'BG-16-21'] },
  { id: 'detachment', label: 'Detachment', keywords: ['detachment', 'attached', 'letting go'], verseIds: ['BG-5-10', 'BG-2-48', 'BG-2-70'] },
  { id: 'surrender', label: 'Surrender', keywords: ['surrender', 'trust', 'acceptance'], verseIds: ['BG-18-66', 'BG-5-10', 'BG-2-40'] },
  { id: 'equanimity', label: 'Equanimity', keywords: ['equanimity', 'balance', 'success', 'failure'], verseIds: ['BG-2-48', 'BG-2-70', 'BG-5-10'] },
];

export const emotionIds = new Set(emotions.map((emotion) => emotion.id));
