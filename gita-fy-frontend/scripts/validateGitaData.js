import { applicationCategories, modernApplications } from '../src/data/bhagavadGita/modernApplications.js';
import { challenges } from '../src/data/bhagavadGita/challenges.js';
import { chapters } from '../src/data/bhagavadGita/chapters.js';
import { emotions } from '../src/data/bhagavadGita/emotions.js';
import { glossary } from '../src/data/bhagavadGita/glossary.js';
import { sources } from '../src/data/bhagavadGita/sources.js';
import { topics } from '../src/data/bhagavadGita/topics.js';
import { verses } from '../src/data/bhagavadGita/verses.js';
import { validateVerseRecords } from '../src/data/bhagavadGita/schema.js';

const expectedVerses = chapters.reduce((total, chapter) => total + chapter.verseCount, 0);
const structuralErrors = validateVerseRecords(verses);
const knownVerseIds = new Set(verses.map((verse) => verse.id));
const chapterNumbers = new Set(chapters.map((chapter) => chapter.number));

if (chapters.length !== 18) structuralErrors.push(`Expected 18 chapter guides, found ${chapters.length}.`);
if (chapterNumbers.size !== chapters.length) structuralErrors.push('Chapter numbers must be unique.');
chapters.forEach((chapter) => {
  if (!chapter.englishTitle || !chapter.sanskritTitle || !Number.isInteger(chapter.verseCount) || chapter.verseCount < 1) {
    structuralErrors.push(`Chapter ${chapter.number} is missing required title or verse-count metadata.`);
  }
});

emotions.forEach((emotion) => {
  emotion.verseIds.forEach((id) => {
    if (!knownVerseIds.has(id)) structuralErrors.push(`${emotion.id} refers to missing verse ${id}.`);
  });
});

modernApplications.forEach((application) => {
  application.verseIds.forEach((id) => {
    if (!knownVerseIds.has(id)) structuralErrors.push(`${application.id} refers to missing verse ${id}.`);
  });
});

challenges.forEach((challenge) => {
  if (challenge.days.length !== 7) structuralErrors.push(`${challenge.id} must define seven challenge days.`);
  challenge.days.forEach((day) => {
    if (!knownVerseIds.has(day.verseId)) structuralErrors.push(`${challenge.id}, day ${day.day} refers to missing verse ${day.verseId}.`);
  });
});

glossary.forEach((entry) => {
  entry.verseIds.forEach((id) => {
    if (!knownVerseIds.has(id)) structuralErrors.push(`${entry.term} refers to missing verse ${id}.`);
  });
});

const importedByChapter = new Map(chapters.map((chapter) => [chapter.number, 0]));
verses.forEach((verse) => importedByChapter.set(verse.chapter, importedByChapter.get(verse.chapter) + 1));
const verifiedVerses = verses.filter((verse) => (
  verse.attributionStatus === 'verified'
  && verse.licenseStatus === 'verified'
  && verse.verification.reference
  && verse.verification.englishTranslation
)).length;
const filledLanguageFields = {
  Sanskrit: verses.filter((verse) => Boolean(verse.sanskrit)).length,
  Transliteration: verses.filter((verse) => Boolean(verse.transliteration)).length,
  Hindi: verses.filter((verse) => Boolean(verse.hindiTranslation)).length,
  English: verses.filter((verse) => Boolean(verse.englishTranslation)).length,
};
const applicationTargets = {
  'Career & work': 18,
  Education: 14,
  Relationships: 14,
  'Mental wellbeing': 18,
  'Money & material life': 10,
  'Personal growth': 15,
  'Digital life': 10,
};

console.log('Gita-Fy local scripture data report');
console.log('------------------------------------');
console.log(`Chapters defined: ${chapters.length}/18`);
console.log(`Listed chapter verse-count total: ${expectedVerses} (edition-dependent)`);
console.log(`Verse records imported: ${verses.length}/${expectedVerses} (${(verses.length / expectedVerses * 100).toFixed(2)}%)`);
console.log(`Source/license-verified verse records: ${verifiedVerses}`);
console.log(`Filled fields (not a verification count): ${JSON.stringify(filledLanguageFields)}`);
console.log(`Chapters with no imported verse records: ${chapters.filter((chapter) => importedByChapter.get(chapter.number) === 0).length}`);
console.log(`Topics / emotions: ${topics.length} / ${emotions.length}`);
console.log(`Modern-life applications: ${modernApplications.length} across ${applicationCategories.length} categories`);
Object.entries(applicationTargets).forEach(([category, target]) => {
  const actual = modernApplications.filter((item) => item.category === category).length;
  console.log(`  ${category}: ${actual}/${target}`);
});
console.log(`Glossary terms: ${glossary.length}`);
console.log(`Seven-day challenges: ${challenges.length}`);
console.log(`Source records: ${sources.length} (${sources.filter((source) => source.status === 'unverified').length} unverified legacy content source)`);
console.log('Coverage is intentionally partial. No missing Sanskrit, transliteration, Hindi or attribution has been invented.');

if (structuralErrors.length) {
  console.error('\nData validation errors:');
  structuralErrors.forEach((error) => console.error(`- ${error}`));
  process.exitCode = 1;
} else {
  console.log('Structural validation: passed');
}
