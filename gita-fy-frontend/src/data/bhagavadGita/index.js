import { chapters, chapterGroups, chapterCountNote } from './chapters';
import { emotions } from './emotions';
import { topics } from './topics';
import { verses, verseById } from './verses';
import { glossary, glossaryNote } from './glossary';
import { challenges } from './challenges';
import { tokenizeSearchText } from './searchText.js';

export { chapters, chapterGroups, chapterCountNote, emotions, topics, verses, verseById, glossary, glossaryNote, challenges };

export function getChapter(number) {
  return chapters.find((chapter) => chapter.number === Number(number)) || null;
}

export function getVersesForChapter(number) {
  return verses.filter((verse) => verse.chapter === Number(number));
}

export function getVersesForEmotion(emotionId) {
  const emotion = emotions.find((item) => item.id === emotionId);
  return emotion ? emotion.verseIds.map((id) => verseById.get(id)).filter(Boolean) : [];
}

export function getDailyVerse(date = new Date()) {
  if (!verses.length) return null;
  const dayNumber = Math.floor(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()) / 86400000);
  return verses[((dayNumber % verses.length) + verses.length) % verses.length];
}

export function searchVerses({ query = '', chapter = '', topic = '', emotion = '' } = {}) {
  const normalizedQuery = query.trim().toLowerCase();
  const queryTerms = tokenizeSearchText(normalizedQuery);

  return verses
    .filter((verse) => {
      if (chapter && verse.chapter !== Number(chapter)) return false;
      if (topic && !verse.topics.includes(topic)) return false;
      if (emotion && !verse.emotions.includes(emotion)) return false;
      if (!normalizedQuery) return true;
      if (!queryTerms.length) return false;

      const searchable = [
        verse.id,
        verse.reference,
        verse.chapterTitle,
        verse.sanskrit,
        verse.transliteration,
        verse.hindiTranslation,
        verse.englishTranslation,
        verse.simpleMeaning,
        ...verse.topics,
        ...verse.emotions,
        ...verse.keywords,
      ].join(' ').toLowerCase();
      return queryTerms.some((term) => searchable.includes(term));
    })
    .map((verse) => {
      const searchable = [
        verse.id,
        verse.reference,
        verse.chapterTitle,
        verse.sanskrit,
        verse.transliteration,
        verse.hindiTranslation,
        verse.englishTranslation,
        verse.simpleMeaning,
        ...verse.topics,
        ...verse.emotions,
        ...verse.keywords,
      ].join(' ').toLowerCase();
      const score = queryTerms.reduce((total, term) => total + (searchable.includes(term) ? 1 : 0), 0);
      return { verse, score };
    })
    .sort((left, right) => right.score - left.score || left.verse.chapter - right.verse.chapter || left.verse.verse - right.verse.verse)
    .map(({ verse }) => verse);
}

export function getChapterCoverage(chapterNumber) {
  const chapter = getChapter(chapterNumber);
  if (!chapter) return null;
  const imported = getVersesForChapter(chapter.number).length;
  return {
    expected: chapter.verseCount,
    imported,
    missing: Math.max(0, chapter.verseCount - imported),
    percentage: chapter.verseCount ? (imported / chapter.verseCount) * 100 : 0,
  };
}
