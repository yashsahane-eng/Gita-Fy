function storageKey(type, email) {
  if (!email || typeof email !== 'string') {
    throw new Error('A signed-in profile email is required for reading-journey storage.');
  }
  return `gitafy:journey:${type}:${encodeURIComponent(email.trim().toLowerCase())}`;
}

function readValue(type, email, fallback) {
  const raw = window.localStorage.getItem(storageKey(type, email));
  if (raw === null) return fallback;
  const parsed = JSON.parse(raw);
  if (Array.isArray(fallback) && !Array.isArray(parsed)) {
    throw new Error(`Saved ${type} data is not a list.`);
  }
  if (!Array.isArray(fallback) && (!parsed || typeof parsed !== 'object' || Array.isArray(parsed))) {
    throw new Error(`Saved ${type} data is invalid.`);
  }
  return parsed;
}

function writeValue(type, email, value) {
  window.localStorage.setItem(storageKey(type, email), JSON.stringify(value));
}

export function getBookmarkedVerseIds(email) {
  return readValue('bookmarks', email, []);
}

export function toggleVerseBookmark(email, verseId) {
  const bookmarks = getBookmarkedVerseIds(email);
  const isBookmarked = bookmarks.includes(verseId);
  const next = isBookmarked ? bookmarks.filter((id) => id !== verseId) : [verseId, ...bookmarks];
  writeValue('bookmarks', email, next);
  return !isBookmarked;
}

export function getRecentlyReadVerses(email) {
  return readValue('recent-verses', email, []);
}

export function recordVerseRead(email, verseId) {
  const recent = getRecentlyReadVerses(email).filter((entry) => entry.verseId !== verseId);
  writeValue('recent-verses', email, [{ verseId, viewedAt: new Date().toISOString() }, ...recent].slice(0, 50));
}

export function getCompletedChapterNumbers(email) {
  return readValue('completed-chapters', email, []);
}

export function toggleChapterCompletion(email, chapterNumber) {
  const completed = getCompletedChapterNumbers(email);
  const isCompleted = completed.includes(chapterNumber);
  const next = isCompleted
    ? completed.filter((number) => number !== chapterNumber)
    : [...completed, chapterNumber].sort((left, right) => left - right);
  writeValue('completed-chapters', email, next);
  return !isCompleted;
}

export function getSavedApplicationIds(email) {
  return readValue('saved-applications', email, []);
}

export function toggleApplicationSaved(email, applicationId) {
  const saved = getSavedApplicationIds(email);
  const isSaved = saved.includes(applicationId);
  writeValue('saved-applications', email, isSaved
    ? saved.filter((id) => id !== applicationId)
    : [applicationId, ...saved]);
  return !isSaved;
}

export function getJournalEntries(email) {
  return readValue('journal', email, []);
}

export function addJournalEntry(email, entry) {
  const text = typeof entry?.text === 'string' ? entry.text.trim() : '';
  if (!text) throw new Error('A journal entry cannot be empty.');
  if (text.length > 2000) throw new Error('Journal entries must be 2,000 characters or fewer.');
  const entries = getJournalEntries(email);
  const saved = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    text,
    verseId: entry.verseId || '',
    createdAt: new Date().toISOString(),
  };
  writeValue('journal', email, [saved, ...entries]);
  return saved;
}

export function deleteJournalEntry(email, entryId) {
  writeValue('journal', email, getJournalEntries(email).filter((entry) => entry.id !== entryId));
}

export function getChallengeProgress(email) {
  return readValue('challenge-progress', email, {});
}

export function toggleChallengeDay(email, challengeId, day) {
  const progress = getChallengeProgress(email);
  const completedDays = Array.isArray(progress[challengeId]) ? progress[challengeId] : [];
  const nextDays = completedDays.includes(day)
    ? completedDays.filter((completedDay) => completedDay !== day)
    : [...completedDays, day].sort((left, right) => left - right);
  writeValue('challenge-progress', email, { ...progress, [challengeId]: nextDays });
  return nextDays;
}
