import { gitaWisdom } from '../../gitaData.js';
import { emotions } from './emotions.js';
import { chapters } from './chapters.js';

const categoryTopics = {
  compassion: ['compassion', 'devotion'],
  detachment: ['attachment', 'action', 'equanimity'],
  fearlessness: ['fear', 'self-mastery'],
  forgiveness: ['forgiveness', 'compassion', 'equanimity'],
  peace: ['peace', 'contentment', 'equanimity'],
  humility: ['humility', 'knowledge'],
  desire: ['attachment', 'anger', 'self-mastery'],
  anger: ['anger', 'discernment'],
  greed: ['contentment', 'attachment'],
  ego: ['humility', 'discernment'],
  fear: ['fear', 'courage', 'action'],
  delusion: ['discernment', 'knowledge'],
  grief: ['grief', 'knowledge'],
  jealousy: ['contentment', 'compassion'],
  surrender: ['surrender', 'devotion'],
  equanimity: ['equanimity', 'action'],
  contentment: ['contentment', 'devotion'],
};

const chapterByNumber = new Map(chapters.map((chapter) => [chapter.number, chapter]));

export const verses = Object.entries(gitaWisdom).flatMap(([category, entries]) =>
  entries.map((entry) => {
    const reference = entry.verse.match(/Chapter\s+(\d+),\s+Verse\s+(\d+)/i);
    if (!reference) {
      throw new Error(`Could not parse verse reference: ${entry.verse}`);
    }

    const chapter = Number(reference[1]);
    const verse = Number(reference[2]);
    const id = `BG-${chapter}-${verse}`;
    const chapterInfo = chapterByNumber.get(chapter);

    if (!chapterInfo) {
      throw new Error(`Verse ${id} refers to an unknown chapter.`);
    }

    return {
      id,
      chapter,
      verse,
      reference: `BG ${chapter}.${verse}`,
      chapterTitle: chapterInfo.englishTitle,
      sanskrit: '',
      transliteration: '',
      hindiTranslation: '',
      englishTranslation: entry.text,
      simpleMeaning: entry.explanation,
      commentary: '',
      topics: categoryTopics[category] || [],
      emotions: emotions
        .filter((emotion) => emotion.verseIds.includes(id))
        .map((emotion) => emotion.id),
      keywords: [category, ...(categoryTopics[category] || [])],
      sourceId: 'legacy-gitafy-content',
      sourceReference: `Existing local entry: ${category}`,
      attributionStatus: 'unknown',
      licenseStatus: 'unknown',
      verification: {
        reference: false,
        sanskrit: false,
        transliteration: false,
        hindiTranslation: false,
        englishTranslation: false,
        explanation: false,
      },
    };
  }),
);

export const verseById = new Map(verses.map((verse) => [verse.id, verse]));
