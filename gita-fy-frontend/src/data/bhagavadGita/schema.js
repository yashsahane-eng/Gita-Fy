import { chapters } from './chapters.js';
import { emotionIds } from './emotions.js';
import { topicIds } from './topics.js';
import { sources } from './sources.js';

const chapterByNumber = new Map(chapters.map((chapter) => [chapter.number, chapter]));
const sourceIds = new Set(sources.map((source) => source.id));

export function validateVerseRecords(records) {
  const errors = [];
  const ids = new Set();

  if (!Array.isArray(records)) {
    return ['Input must be an array of verse records.'];
  }

  records.forEach((record, index) => {
    const label = `Record ${index + 1}`;
    if (!record || typeof record !== 'object' || Array.isArray(record)) {
      errors.push(`${label} must be an object.`);
      return;
    }

    if (typeof record.id !== 'string' || !/^BG-\d{1,2}-\d{1,3}$/.test(record.id)) {
      errors.push(`${label} must have an id such as BG-2-47.`);
    } else if (ids.has(record.id)) {
      errors.push(`${label} duplicates id ${record.id}.`);
    } else {
      ids.add(record.id);
    }

    if (!Number.isInteger(record.chapter) || !chapterByNumber.has(record.chapter)) {
      errors.push(`${label} has an unknown chapter number.`);
    } else if (!Number.isInteger(record.verse) || record.verse < 1 || record.verse > chapterByNumber.get(record.chapter).verseCount) {
      errors.push(`${label} has a verse number outside the declared chapter count.`);
    }

    if (record.id && Number.isInteger(record.chapter) && Number.isInteger(record.verse)
      && record.id !== `BG-${record.chapter}-${record.verse}`) {
      errors.push(`${label} id does not match its chapter and verse fields.`);
    }

    ['sanskrit', 'transliteration', 'hindiTranslation', 'englishTranslation', 'simpleMeaning'].forEach((field) => {
      if (typeof record[field] !== 'string') errors.push(`${label} field "${field}" must be a string (empty when unavailable).`);
    });

    if (typeof record.sourceId !== 'string' || !sourceIds.has(record.sourceId)) {
      errors.push(`${label} must reference a source id registered in sources.js.`);
    }
    if (typeof record.sourceReference !== 'string' || !record.sourceReference.trim()) {
      errors.push(`${label} must include a non-empty sourceReference.`);
    }
    if (typeof record.attributionStatus !== 'string' || typeof record.licenseStatus !== 'string') {
      errors.push(`${label} must include attributionStatus and licenseStatus strings.`);
    }
    if (!record.verification || typeof record.verification !== 'object' || Array.isArray(record.verification)) {
      errors.push(`${label} must include a verification object.`);
    }
    if (!Array.isArray(record.topics) || record.topics.some((topic) => !topicIds.has(topic))) {
      errors.push(`${label} contains a missing or unknown topic mapping.`);
    }
    if (!Array.isArray(record.emotions) || record.emotions.some((emotion) => !emotionIds.has(emotion))) {
      errors.push(`${label} contains a missing or unknown emotion mapping.`);
    }
  });

  return errors;
}

export function normalizeVerseRecord(record) {
  return {
    id: record.id.trim(),
    chapter: Number(record.chapter),
    verse: Number(record.verse),
    reference: `BG ${Number(record.chapter)}.${Number(record.verse)}`,
    chapterTitle: String(record.chapterTitle || chapterByNumber.get(Number(record.chapter))?.englishTitle || ''),
    sanskrit: String(record.sanskrit || ''),
    transliteration: String(record.transliteration || ''),
    hindiTranslation: String(record.hindiTranslation || ''),
    englishTranslation: String(record.englishTranslation || ''),
    simpleMeaning: String(record.simpleMeaning || ''),
    commentary: String(record.commentary || ''),
    topics: Array.isArray(record.topics) ? [...new Set(record.topics)] : [],
    emotions: Array.isArray(record.emotions) ? [...new Set(record.emotions)] : [],
    keywords: Array.isArray(record.keywords) ? [...new Set(record.keywords.map(String))] : [],
    sourceId: String(record.sourceId || ''),
    sourceReference: String(record.sourceReference || ''),
    attributionStatus: String(record.attributionStatus || 'unverified'),
    licenseStatus: String(record.licenseStatus || 'unverified'),
    verification: record.verification && typeof record.verification === 'object' ? record.verification : {},
  };
}
