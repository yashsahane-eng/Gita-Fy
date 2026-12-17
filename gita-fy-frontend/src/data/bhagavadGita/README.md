# Bhagavad Gita data model

This folder is the local, offline content boundary for the learning library. It contains chapter metadata, topic/emotion mappings, glossary entries, modern-life reflection prompts, reading challenges, source records, and a normalized verse-record adapter for the legacy `src\gitaData.js` entries.

## Current coverage

Run `npm run validate:data` from `gita-fy-frontend` for the generated report. At this checkpoint, the application has:

- 18 chapter guides and a listed total of 701 verses (the supplied chapter counts are edition-dependent).
- 17 existing English records, or 2.43% of that listed total; nine chapters currently have no verse records.
- Zero records with verified attribution and reuse-license metadata.
- No imported Sanskrit originals, transliteration, or Hindi translations.

The existing English text is retained for continuity only. Do not treat it as a verified translation or redistribute it until the source, translator, edition and license have been established. Reference websites in `sources.js` are for research only; this project has not imported text from them.

## Verse record shape

Records use stable IDs such as `BG-2-47`, numeric `chapter` and `verse`, separate `sanskrit`, `transliteration`, `hindiTranslation`, `englishTranslation` and `simpleMeaning` strings, topic/emotion IDs, source metadata, attribution/license states, and field-level verification flags. Use an empty string when a language field is unavailable; never fill a missing translation by inference.

## Import and validation

1. Review the selected edition and license; add its source record to `sources.js` with `status: 'verified'` only after rights and attribution review.
2. Prepare a JSON array with the record fields required by `schema.js`, valid chapter/verse numbers, known topic/emotion IDs, source references, and field-level verification flags.
3. Set `attributionStatus` and `licenseStatus` to `verified` only after review. Each populated language/meaning field and the verse reference must also have a corresponding `verification` flag set to `true`.
4. Normalize and validate without making a network request:

   ```powershell
   cmd /c "node scripts\importGitaJson.js C:\path\to\verified-records.json > C:\path\to\normalized-records.json"
   ```

5. Review the generated output and source/license evidence before merging records into the application data.
6. Run `npm run validate:data` and `npm run build`.

The import command writes normalized JSON to standard output and reports diagnostics to standard error. It refuses records whose attribution or license is not marked verified. Validation passing structural checks is not the same as scholarly or rights verification.
