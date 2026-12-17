import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { normalizeVerseRecord, validateVerseRecords } from '../src/data/bhagavadGita/schema.js';
import { sources } from '../src/data/bhagavadGita/sources.js';

const inputPath = process.argv[2];

if (!inputPath) {
  console.error('Usage: node scripts/importGitaJson.js <verified-verse-records.json>');
  process.exitCode = 1;
} else {
  try {
    const records = JSON.parse(readFileSync(resolve(inputPath), 'utf8'));
    const errors = validateVerseRecords(records);
    if (errors.length) {
      errors.forEach((error) => console.error(`- ${error}`));
      process.exitCode = 1;
    } else {
      const sourceById = new Map(sources.map((source) => [source.id, source]));
      const unverified = records.filter((record) => {
        const source = sourceById.get(record.sourceId);
        const fields = ['sanskrit', 'transliteration', 'hindiTranslation', 'englishTranslation', 'simpleMeaning'];
        return !fields.some((field) => record[field].trim())
          || record.attributionStatus !== 'verified'
          || record.licenseStatus !== 'verified'
          || source?.status !== 'verified'
          || record.verification.reference !== true
          || fields.some((field) => record[field] && record.verification[field] !== true);
      });
      if (unverified.length) {
        console.error(`Import blocked: ${unverified.length} record(s) lack verified source, license, reference or filled-field checks.`);
        process.exitCode = 1;
      } else {
        process.stderr.write(`Validated ${records.length} records. Output contains normalized JSON only; review attribution and license before merging.\n`);
        process.stdout.write(`${JSON.stringify(records.map(normalizeVerseRecord), null, 2)}\n`);
      }
    }
  } catch (error) {
    console.error(`Could not import verse records: ${error.message}`);
    process.exitCode = 1;
  }
}
