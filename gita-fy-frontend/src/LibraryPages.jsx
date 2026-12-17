import { useEffect, useMemo, useState } from 'react';
import {
  chapterCountNote,
  chapterGroups,
  chapters,
  challenges,
  emotions,
  getChapter,
  getChapterCoverage,
  getDailyVerse,
  getVersesForChapter,
  glossary,
  glossaryNote,
  searchVerses,
  topics,
  verseById,
  verses,
} from './data/bhagavadGita';
import { applicationCategories, getApplicationById, modernApplications, searchModernApplications } from './data/bhagavadGita/modernApplications';
import { sources } from './data/bhagavadGita/sources';
import {
  addJournalEntry,
  deleteJournalEntry,
  getBookmarkedVerseIds,
  getChallengeProgress,
  getCompletedChapterNumbers,
  getJournalEntries,
  getRecentlyReadVerses,
  getSavedApplicationIds,
  recordVerseRead,
  toggleApplicationSaved,
  toggleChapterCompletion,
  toggleChallengeDay,
  toggleVerseBookmark,
} from './readingJourney';
import './LibraryPages.css';

const knowledgeNotice = 'This is a partial, offline learning library. Existing English renderings and explanations are retained from the earlier Gita-Fy dataset, but their source, translator and license were not recorded. They are not verified translations. Sanskrit, transliteration and Hindi text are not yet imported; missing content is deliberately left blank.';
const listedVerseCount = chapters.reduce((total, chapter) => total + chapter.verseCount, 0);

function PageHeading({ eyebrow, title, description, children }) {
  return (
    <header className="inner-page-heading library-heading reveal">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        {description && <p>{description}</p>}
      </div>
      {children}
    </header>
  );
}

function LibraryNotice({ children = knowledgeNotice }) {
  return <aside className="library-notice" role="note">{children}</aside>;
}

function VerseCard({ verse, onNavigate, compact = false }) {
  return (
    <article className={`library-verse-card glass-panel${compact ? ' is-compact' : ''}`}>
      <div className="library-card-meta">
        <span className="library-reference">{verse.reference}</span>
        <span className="library-status">Source unverified</span>
      </div>
      <h3>{verse.chapterTitle}</h3>
      <blockquote>{verse.englishTranslation}</blockquote>
      {verse.simpleMeaning && <p className="library-meaning">{verse.simpleMeaning}</p>}
      <button className="text-button" onClick={() => onNavigate({ page: 'verse', verseId: verse.id })}>
        Open verse record <span aria-hidden="true">→</span>
      </button>
    </article>
  );
}

function ChapterLink({ chapter, onNavigate, completed = false }) {
  const coverage = getChapterCoverage(chapter.number);
  return (
    <article className="chapter-card glass-panel">
      <div className="library-card-meta">
        <span className="chapter-number">Chapter {String(chapter.number).padStart(2, '0')}</span>
        {completed && <span className="journey-tag">Read</span>}
      </div>
      <h3>{chapter.englishTitle}</h3>
      <p className="chapter-sanskrit-title">{chapter.sanskritTitle}</p>
      <p>{chapter.summary}</p>
      <div className="chapter-card-bottom">
        <span>{coverage.imported}/{coverage.expected} verse records imported</span>
        <button className="text-button" onClick={() => onNavigate({ page: 'chapter', chapter: chapter.number })}>Open chapter →</button>
      </div>
    </article>
  );
}

function ApplicationCard({ application, onNavigate, isSaved = false, onToggleSave }) {
  return (
    <article className="application-card glass-panel">
      <div className="library-card-meta">
        <span className="application-category">{application.category}</span>
        <span className="library-status">Editorial guidance</span>
      </div>
      <h3>{application.title}</h3>
      <p>{application.understand}</p>
      <div className="application-card-actions">
        <button className="text-button" onClick={() => onNavigate({ page: 'applications', applicationId: application.id })}>Read guidance →</button>
        {onToggleSave && (
          <button className="text-button" onClick={() => onToggleSave(application.id)}>
            {isSaved ? 'Saved ✓' : 'Save'}
          </button>
        )}
      </div>
    </article>
  );
}

function KnowledgeHomePage({ onNavigate }) {
  const dailyVerse = getDailyVerse();
  const importedChapters = chapters.filter((chapter) => getVersesForChapter(chapter.number).length > 0).length;
  return (
    <main className="inner-page knowledge-page page-enter">
      <PageHeading
        eyebrow="A living learning library"
        title="Explore the Bhagavad Gita."
        description="Browse chapter context, search the partial local verse dataset, and keep a personal reading journey on this device."
      />
      <LibraryNotice />
      <section className="library-stat-grid" aria-label="Current library coverage">
        <div className="library-stat glass-panel"><strong>{chapters.length}</strong><span>chapter guides</span></div>
        <div className="library-stat glass-panel"><strong>{verses.length}/{listedVerseCount}</strong><span>existing records · {(verses.length / listedVerseCount * 100).toFixed(2)}% of listed references</span></div>
        <div className="library-stat glass-panel"><strong>{importedChapters}/{chapters.length}</strong><span>chapters with records</span></div>
        <div className="library-stat glass-panel"><strong>{modernApplications.length}</strong><span>modern-life guides</span></div>
      </section>
      <section className="knowledge-shortcuts">
        <button className="knowledge-shortcut glass-panel" onClick={() => onNavigate('chapters')}>
          <span className="eyebrow">01 · Read</span><strong>Chapter explorer</strong><span>Chapter summaries, expected counts and imported records.</span>
        </button>
        <button className="knowledge-shortcut glass-panel" onClick={() => onNavigate('search')}>
          <span className="eyebrow">02 · Find</span><strong>Search the library</strong><span>Search existing English text, themes, emotions and references.</span>
        </button>
        <button className="knowledge-shortcut glass-panel" onClick={() => onNavigate('daily')}>
          <span className="eyebrow">03 · Reflect</span><strong>Daily wisdom</strong><span>A stable, offline selection from the available local records.</span>
        </button>
        <button className="knowledge-shortcut glass-panel" onClick={() => onNavigate('applications')}>
          <span className="eyebrow">04 · Apply</span><strong>Modern-life guidance</strong><span>Practical, clearly labeled contemporary interpretations.</span>
        </button>
        <button className="knowledge-shortcut glass-panel" onClick={() => onNavigate('journey')}>
          <span className="eyebrow">05 · Continue</span><strong>My reading journey</strong><span>Bookmarks, recent reading, saved guidance and notes.</span>
        </button>
        <button className="knowledge-shortcut glass-panel" onClick={() => onNavigate('glossary')}>
          <span className="eyebrow">06 · Understand</span><strong>Glossary</strong><span>Brief orientation notes for frequently used terms.</span>
        </button>
        <button className="knowledge-shortcut glass-panel" onClick={() => onNavigate('sources')}>
          <span className="eyebrow">07 · Verify</span><strong>Sources & coverage</strong><span>Review provenance, licensing gaps and current corpus coverage.</span>
        </button>
      </section>
      {dailyVerse && (
        <section className="daily-preview">
          <div className="subsection-title"><h2>Today’s local selection</h2><button onClick={() => onNavigate('daily')}>Open daily wisdom →</button></div>
          <VerseCard verse={dailyVerse} onNavigate={onNavigate} compact />
        </section>
      )}
      <section className="chapter-preview">
        <div className="subsection-title"><h2>Begin with the chapter guide</h2><button onClick={() => onNavigate('chapters')}>All 18 chapters →</button></div>
        <div className="chapter-card-grid">
          {chapters.slice(0, 3).map((chapter) => <ChapterLink key={chapter.number} chapter={chapter} onNavigate={onNavigate} />)}
        </div>
      </section>
    </main>
  );
}

function ChapterExplorerPage({ email, onNavigate }) {
  const [completed, setCompleted] = useState([]);
  const [error, setError] = useState('');
  useEffect(() => {
    try {
      setCompleted(getCompletedChapterNumbers(email));
    } catch {
      setError('Reading progress could not be loaded from browser storage.');
    }
  }, [email]);

  return (
    <main className="inner-page knowledge-page page-enter">
      <PageHeading eyebrow="Read by chapter" title="Eighteen chapter guides." description="Summaries are original orientation notes, not translations or a substitute for commentarial traditions." />
      <LibraryNotice>{chapterCountNote} Current records are incomplete; counts are shown as a browsing aid, not a claim that the dataset contains every verse.</LibraryNotice>
      {error && <p className="form-error" role="alert">{error}</p>}
      {chapterGroups.map((group) => (
        <section className="chapter-group" key={group.id}>
          <div className="subsection-title">
            <h2>{group.label}</h2>
            <span>{group.note}</span>
          </div>
          <div className="chapter-card-grid">
            {group.chapters.map((number) => {
              const chapter = getChapter(number);
              return <ChapterLink key={number} chapter={chapter} onNavigate={onNavigate} completed={completed.includes(number)} />;
            })}
          </div>
        </section>
      ))}
    </main>
  );
}

function ChapterPage({ chapterNumber, email, onNavigate }) {
  const chapter = getChapter(chapterNumber);
  const [completed, setCompleted] = useState(false);
  const [error, setError] = useState('');
  const chapterVerses = useMemo(() => getVersesForChapter(chapterNumber), [chapterNumber]);
  const coverage = getChapterCoverage(chapterNumber);
  const missing = chapter
    ? Array.from({ length: chapter.verseCount }, (_, index) => index + 1)
      .filter((verseNumber) => !chapterVerses.some((verse) => verse.verse === verseNumber))
    : [];

  useEffect(() => {
    if (!chapter) return;
    try {
      setCompleted(getCompletedChapterNumbers(email).includes(chapter.number));
      setError('');
    } catch {
      setError('Chapter progress could not be loaded from browser storage.');
    }
  }, [chapter, email]);

  if (!chapter) {
    return <main className="inner-page knowledge-page"><PageHeading eyebrow="Chapter not found" title="This chapter is unavailable." /><button className="button button-outline" onClick={() => onNavigate('chapters')}>Return to chapters</button></main>;
  }

  const handleCompletion = () => {
    try {
      setCompleted(toggleChapterCompletion(email, chapter.number));
      setError('');
    } catch {
      setError('Reading progress could not be saved. Check browser storage and try again.');
    }
  };

  return (
    <main className="inner-page knowledge-page page-enter">
      <button className="back-link" onClick={() => onNavigate('chapters')}>← All chapters</button>
      <PageHeading eyebrow={`Chapter ${chapter.number} · ${chapter.sanskritTitle}`} title={chapter.englishTitle} description={chapter.summary}>
        <button className={`button ${completed ? 'button-outline' : 'button-gold'}`} onClick={handleCompletion}>
          {completed ? 'Marked as read ✓' : 'Mark chapter as read'}
        </button>
      </PageHeading>
      <LibraryNotice>{chapterCountNote} This chapter guide contains {coverage.imported} existing record{coverage.imported === 1 ? '' : 's'} out of {coverage.expected} commonly cited verses. The remainder is not imported.</LibraryNotice>
      {error && <p className="form-error" role="alert">{error}</p>}
      <section className="chapter-detail-grid">
        <article className="chapter-context glass-panel">
          <p className="eyebrow">Orientation notes</p>
          <h2>Topics in this guide</h2>
          <div className="topic-chip-list">{chapter.themes.map((theme) => <span className="topic-chip" key={theme}>{theme}</span>)}</div>
          <p className="muted-copy">Related chapter guides</p>
          <div className="related-chapters">
            {chapter.relatedChapters.map((number) => <button key={number} onClick={() => onNavigate({ page: 'chapter', chapter: number })}>Chapter {number}: {getChapter(number)?.englishTitle}</button>)}
          </div>
          <div className="coverage-meter" aria-label={`${coverage.percentage.toFixed(1)} percent of listed verses imported`}>
            <div><span>Local data coverage</span><strong>{coverage.imported}/{coverage.expected}</strong></div>
            <span className="coverage-track"><i style={{ width: `${coverage.percentage}%` }} /></span>
          </div>
        </article>
        <article className="chapter-context glass-panel">
          <p className="eyebrow">Content integrity</p>
          <h2>What is and isn’t here</h2>
          <ul className="library-list">
            <li>{coverage.imported} existing English {coverage.imported === 1 ? 'record is' : 'records are'} available in this chapter.</li>
            <li>Sanskrit, transliteration and Hindi fields remain unfilled.</li>
            <li>Sources and reuse licenses for existing English text are unverified.</li>
            <li>Missing references are listed below; no verse text is generated to fill gaps.</li>
          </ul>
        </article>
      </section>
      <section className="chapter-verses">
        <div className="subsection-title"><h2>Imported verse records</h2><span>{chapterVerses.length} available</span></div>
        {chapterVerses.length
          ? <div className="library-verse-grid">{chapterVerses.map((verse) => <VerseCard key={verse.id} verse={verse} onNavigate={onNavigate} />)}</div>
          : <p className="empty-library glass-panel">No verse records from this chapter have been imported yet.</p>}
        {missing.length > 0 && (
          <details className="missing-references glass-panel">
            <summary>{missing.length} verse references have no imported record</summary>
            <p>These are reference numbers only, not verse text.</p>
            <div className="missing-reference-list">{missing.map((number) => <span key={number}>BG {chapter.number}.{number}</span>)}</div>
          </details>
        )}
      </section>
    </main>
  );
}

function VersePage({ verseId, email, onNavigate }) {
  const verse = verseById.get(verseId);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!verse) return;
    try {
      recordVerseRead(email, verse.id);
      setIsBookmarked(getBookmarkedVerseIds(email).includes(verse.id));
      setError('');
    } catch {
      setError('This verse could not be added to your local reading journey. Check browser storage.');
    }
  }, [email, verse]);

  if (!verse) {
    return <main className="inner-page knowledge-page"><PageHeading eyebrow="Verse not found" title="This verse record is unavailable." /><button className="button button-outline" onClick={() => onNavigate('search')}>Search available records</button></main>;
  }

  const related = verses.filter((candidate) => (
    candidate.id !== verse.id && candidate.topics.some((topic) => verse.topics.includes(topic))
  )).slice(0, 3);

  const handleBookmark = () => {
    try {
      setIsBookmarked(toggleVerseBookmark(email, verse.id));
      setError('');
    } catch {
      setError('The bookmark could not be saved. Check browser storage and try again.');
    }
  };

  return (
    <main className="inner-page knowledge-page page-enter verse-detail-page">
      <button className="back-link" onClick={() => onNavigate({ page: 'chapter', chapter: verse.chapter })}>← Chapter {verse.chapter}: {verse.chapterTitle}</button>
      <PageHeading eyebrow={`${verse.reference} · Chapter ${verse.chapter}`} title="Verse record" description="Only existing local material is shown. Unavailable source languages are identified rather than filled in." />
      {error && <p className="form-error" role="alert">{error}</p>}
      <article className="verse-detail-card glass-panel">
        <div className="library-card-meta"><span className="library-reference">{verse.reference}</span><span className="library-status">Reference and attribution unverified</span></div>
        <h2>{verse.chapterTitle}</h2>
        <div className="language-record"><h3>Sanskrit</h3><p className="missing-language">Not imported — no Sanskrit text is generated here.</p></div>
        <div className="language-record"><h3>Transliteration</h3><p className="missing-language">Not imported.</p></div>
        <div className="language-record"><h3>Hindi translation</h3><p className="missing-language">Not imported.</p></div>
        <div className="language-record">
          <h3>Existing English rendering <span className="library-status">Source/license unknown</span></h3>
          <blockquote>{verse.englishTranslation}</blockquote>
        </div>
        <div className="language-record">
          <h3>Existing explanatory note <span className="library-status">Editorial source unknown</span></h3>
          <p>{verse.simpleMeaning}</p>
        </div>
        <div className="source-attribution">
          <strong>Source record:</strong> Existing Gita-Fy local entry ({verse.sourceReference}). Edition, translator and license were not recorded in the source project.
        </div>
        <div className="topic-chip-list">{verse.topics.map((topicId) => {
          const topic = topics.find((item) => item.id === topicId);
          return topic ? <button className="topic-chip" key={topicId} onClick={() => onNavigate({ page: 'search', topic: topicId })}>{topic.label}</button> : null;
        })}</div>
        <div className="verse-actions">
          <button className={`button ${isBookmarked ? 'button-outline' : 'button-gold'}`} onClick={handleBookmark}>{isBookmarked ? 'Bookmarked ✓' : 'Bookmark verse'}</button>
          <button className="button button-outline" onClick={() => onNavigate('journal')}>Write a reflection</button>
          <button className="text-button" onClick={() => onNavigate('journey')}>My reading journey →</button>
        </div>
      </article>
      {related.length > 0 && (
        <section className="related-verse-section">
          <div className="subsection-title"><h2>Related available records</h2></div>
          <div className="library-verse-grid">{related.map((item) => <VerseCard key={item.id} verse={item} onNavigate={onNavigate} compact />)}</div>
        </section>
      )}
    </main>
  );
}

function SearchPage({ onNavigate, initialTopic = '' }) {
  const [query, setQuery] = useState('');
  const [chapter, setChapter] = useState('');
  const [topic, setTopic] = useState(initialTopic);
  const [emotion, setEmotion] = useState('');
  const results = useMemo(() => searchVerses({ query, chapter, topic, emotion }), [query, chapter, topic, emotion]);
  const applicationMatches = useMemo(() => searchModernApplications(query).slice(0, 4), [query]);

  useEffect(() => {
    setTopic(initialTopic);
  }, [initialTopic]);

  return (
    <main className="inner-page knowledge-page page-enter">
      <PageHeading eyebrow="Local search · No external requests" title="Find a verse or theme." description="Search the imported English records and their editorial tags. Results are limited to the partial local dataset." />
      <LibraryNotice />
      <section className="library-search-panel glass-panel">
        <label htmlFor="library-search">Search words, references or themes</label>
        <input id="library-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try: anger, uncertainty, BG 2.48…" />
        <div className="filter-grid">
          <label>Chapter
            <select value={chapter} onChange={(event) => setChapter(event.target.value)}>
              <option value="">All chapters</option>
              {chapters.map((item) => <option value={item.number} key={item.number}>Chapter {item.number} · {item.englishTitle}</option>)}
            </select>
          </label>
          <label>Topic
            <select value={topic} onChange={(event) => setTopic(event.target.value)}>
              <option value="">All topics</option>
              {topics.map((item) => <option value={item.id} key={item.id}>{item.label}</option>)}
            </select>
          </label>
          <label>Emotion
            <select value={emotion} onChange={(event) => setEmotion(event.target.value)}>
              <option value="">All emotions</option>
              {emotions.map((item) => <option value={item.id} key={item.id}>{item.label}</option>)}
            </select>
          </label>
        </div>
      </section>
      <section className="search-results">
        <div className="subsection-title"><h2>Verse records</h2><span>{results.length} found · {verses.length} available total</span></div>
        {results.length
          ? <div className="library-verse-grid">{results.map((verse) => <VerseCard key={verse.id} verse={verse} onNavigate={onNavigate} compact />)}</div>
          : <p className="empty-library glass-panel">No available record matches those filters. The complete chapter text has not been imported.</p>}
      </section>
      {query.trim() && applicationMatches.length > 0 && (
        <section className="search-results">
          <div className="subsection-title"><h2>Related modern-life guidance</h2><span>Contemporary editorial content</span></div>
          <div className="application-grid">{applicationMatches.map((item) => <ApplicationCard key={item.id} application={item} onNavigate={onNavigate} />)}</div>
        </section>
      )}
    </main>
  );
}

function ModernApplicationsPage({ applicationId, email, onNavigate }) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [savedIds, setSavedIds] = useState([]);
  const [error, setError] = useState('');
  const selected = applicationId ? getApplicationById(applicationId) : null;
  const results = useMemo(() => searchModernApplications(query, category), [query, category]);

  useEffect(() => {
    try {
      setSavedIds(getSavedApplicationIds(email));
      setError('');
    } catch {
      setError('Saved guidance could not be loaded from browser storage.');
    }
  }, [email]);

  const toggleSave = (id) => {
    try {
      const saved = toggleApplicationSaved(email, id);
      setSavedIds((current) => saved ? [id, ...current.filter((item) => item !== id)] : current.filter((item) => item !== id));
      setError('');
    } catch {
      setError('The guidance could not be saved. Check browser storage and try again.');
    }
  };

  if (applicationId && !selected) {
    return <main className="inner-page knowledge-page"><PageHeading eyebrow="Guidance not found" title="This guide is unavailable." /><button className="button button-outline" onClick={() => onNavigate('applications')}>Return to modern-life guidance</button></main>;
  }

  if (selected) {
    const relatedVerses = selected.verseIds.map((id) => verseById.get(id)).filter(Boolean);
    return (
      <main className="inner-page knowledge-page page-enter">
        <button className="back-link" onClick={() => onNavigate('applications')}>← All modern-life guidance</button>
        <PageHeading eyebrow={`${selected.category} · Contemporary interpretation`} title={selected.title} description={selected.understand}>
          <button className={`button ${savedIds.includes(selected.id) ? 'button-outline' : 'button-gold'}`} onClick={() => toggleSave(selected.id)}>{savedIds.includes(selected.id) ? 'Saved to journey ✓' : 'Save guidance'}</button>
        </PageHeading>
        {error && <p className="form-error" role="alert">{error}</p>}
        <LibraryNotice>These are original contemporary suggestions for reflection, not scriptural quotations, professional advice or a substitute for qualified support.</LibraryNotice>
        <section className="application-detail-grid">
          <article className="application-detail-block glass-panel"><p className="eyebrow">The teaching lens</p><h2>{selected.principle}</h2><p>{selected.simpleMeaning}</p></article>
          <article className="application-detail-block glass-panel"><p className="eyebrow">Apply it thoughtfully</p><h2>In modern life</h2><p>{selected.application}</p></article>
        </section>
        <section className="application-detail-block glass-panel">
          <p className="eyebrow">Try next</p><h2>Practical actions</h2>
          <ol className="library-list">{selected.actionSteps.map((step) => <li key={step}>{step}</li>)}</ol>
          <h3>Patterns to avoid</h3><ul className="library-list">{selected.habitsToAvoid.map((habit) => <li key={habit}>{habit}</li>)}</ul>
          <h3>Reflection questions</h3><ul className="library-list">{selected.reflectionQuestions.map((question) => <li key={question}>{question}</li>)}</ul>
          <h3>A daily practice</h3><p>{selected.dailyPractice}</p>
          <h3>Seven-day practice</h3><ol className="seven-day-list">{selected.sevenDayPractice.map((step, index) => <li key={step}><span>Day {index + 1}</span>{step}</li>)}</ol>
          <p className="application-closing">{selected.closingThought}</p>
        </section>
        <section className="related-verse-section">
          <div className="subsection-title"><h2>Related existing records</h2></div>
          <p className="muted-copy">These references are unverified and included as exploratory associations, not proof that the text addresses this modern situation directly.</p>
          {relatedVerses.length
            ? <div className="library-verse-grid">{relatedVerses.map((verse) => <VerseCard key={verse.id} verse={verse} onNavigate={onNavigate} compact />)}</div>
            : <p className="empty-library glass-panel">No local verse records are associated with this guide yet.</p>}
        </section>
      </main>
    );
  }

  return (
    <main className="inner-page knowledge-page page-enter">
      <PageHeading eyebrow="Contemporary interpretation · Local data" title="Wisdom for modern situations." description="A starter collection of practical reflections. Each is an original application, not a direct quotation or a claim that one verse solves a complex situation." />
      <LibraryNotice>Professional care, safety planning, legal advice and financial advice should come from qualified people. Spiritual reflection can be complementary, not a replacement.</LibraryNotice>
      {error && <p className="form-error" role="alert">{error}</p>}
      <section className="library-search-panel glass-panel">
        <label htmlFor="application-search">Search situations</label>
        <input id="application-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Try: exam anxiety, boundaries, notifications…" />
        <label htmlFor="application-category">Category</label>
        <select id="application-category" value={category} onChange={(event) => setCategory(event.target.value)}>
          <option value="">All categories</option>
          {applicationCategories.map((item) => <option value={item} key={item}>{item}</option>)}
        </select>
      </section>
      {applicationCategories.map((item) => {
        const categoryItems = results.filter((application) => application.category === item);
        if (!categoryItems.length) return null;
        return (
          <section className="application-category-section" key={item}>
            <div className="subsection-title"><h2>{item}</h2><span>{categoryItems.length} local guides</span></div>
            <div className="application-grid">{categoryItems.map((application) => (
              <ApplicationCard key={application.id} application={application} onNavigate={onNavigate} isSaved={savedIds.includes(application.id)} onToggleSave={toggleSave} />
            ))}</div>
          </section>
        );
      })}
      {!results.length && <p className="empty-library glass-panel">No guidance matches this search. Try another word or clear the category filter.</p>}
    </main>
  );
}

function DailyWisdomPage({ onNavigate }) {
  const verse = getDailyVerse();
  const [dateLabel, setDateLabel] = useState('');
  useEffect(() => {
    setDateLabel(new Intl.DateTimeFormat(undefined, { dateStyle: 'full', timeZone: 'UTC' }).format(new Date()));
  }, []);

  return (
    <main className="inner-page knowledge-page page-enter">
      <PageHeading eyebrow="A local daily selection" title="A moment for reflection." description={dateLabel ? `Selected consistently for ${dateLabel} from the records already stored in this app.` : 'A verse is selected from local predefined records.'} />
      <LibraryNotice>The daily item is selected deterministically from the partial local dataset. It is not a live feed, a new translation or a claim of daily scriptural sequencing.</LibraryNotice>
      {verse ? (
        <section className="daily-verse-wrap">
          <VerseCard verse={verse} onNavigate={onNavigate} />
          <div className="daily-actions">
            <button className="button button-outline" onClick={() => onNavigate('journal')}>Reflect in journal</button>
            <button className="button button-gold" onClick={() => onNavigate({ page: 'verse', verseId: verse.id })}>Open full record</button>
          </div>
        </section>
      ) : <p className="empty-library glass-panel">No verse records are available yet.</p>}
      <section className="daily-practice-card glass-panel">
        <p className="eyebrow">A gentle prompt</p>
        <h2>What is one small action you can take with care today?</h2>
        <p>This prompt is an original reflection aid, not a translated verse.</p>
        <button className="text-button" onClick={() => onNavigate('challenges')}>Try a seven-day practice →</button>
      </section>
    </main>
  );
}

function ReadingJourneyPage({ email, onNavigate }) {
  const [bookmarks, setBookmarks] = useState([]);
  const [recent, setRecent] = useState([]);
  const [completedChapters, setCompletedChapters] = useState([]);
  const [savedApplications, setSavedApplications] = useState([]);
  const [error, setError] = useState('');
  useEffect(() => {
    try {
      setBookmarks(getBookmarkedVerseIds(email));
      setRecent(getRecentlyReadVerses(email));
      setCompletedChapters(getCompletedChapterNumbers(email));
      setSavedApplications(getSavedApplicationIds(email));
      setError('');
    } catch {
      setError('Your reading journey could not be loaded. Check browser storage and refresh.');
    }
  }, [email]);

  const bookmarkVerses = bookmarks.map((id) => verseById.get(id)).filter(Boolean);
  const recentVerses = recent.map((entry) => ({ ...entry, verse: verseById.get(entry.verseId) })).filter((entry) => entry.verse);
  const savedGuides = savedApplications.map(getApplicationById).filter(Boolean);
  const removeBookmark = (id) => {
    try {
      toggleVerseBookmark(email, id);
      setBookmarks(getBookmarkedVerseIds(email));
      setError('');
    } catch {
      setError('The bookmark could not be removed. Check browser storage.');
    }
  };

  return (
    <main className="inner-page knowledge-page page-enter">
      <PageHeading eyebrow="Stored only in this browser" title="Your reading journey." description="Bookmarks, completion marks and recently viewed records are local to this demo profile and browser." />
      <LibraryNotice>Clearing browser data or switching browsers may remove this information. It is not synced to a server.</LibraryNotice>
      {error && <p className="form-error" role="alert">{error}</p>}
      <section className="journey-summary-grid">
        <div className="library-stat glass-panel"><strong>{bookmarkVerses.length}</strong><span>bookmarked verses</span></div>
        <div className="library-stat glass-panel"><strong>{recentVerses.length}</strong><span>recent records</span></div>
        <div className="library-stat glass-panel"><strong>{completedChapters.length}/18</strong><span>chapters marked read</span></div>
        <div className="library-stat glass-panel"><strong>{savedGuides.length}</strong><span>saved guides</span></div>
      </section>
      <JourneySection title="Bookmarked verses" empty="You have no bookmarks yet. Open a verse record and choose “Bookmark verse.”">
        {bookmarkVerses.map((verse) => <div className="journey-row glass-panel" key={verse.id}><div><strong>{verse.reference}</strong><span>{verse.chapterTitle}</span></div><button className="text-button" onClick={() => onNavigate({ page: 'verse', verseId: verse.id })}>Open →</button><button className="text-button" onClick={() => removeBookmark(verse.id)}>Remove</button></div>)}
      </JourneySection>
      <JourneySection title="Recently read" empty="Verse records you open will appear here.">
        {recentVerses.map(({ verse, viewedAt }) => <div className="journey-row glass-panel" key={verse.id}><div><strong>{verse.reference}</strong><span>{new Date(viewedAt).toLocaleString()}</span></div><button className="text-button" onClick={() => onNavigate({ page: 'verse', verseId: verse.id })}>Open →</button></div>)}
      </JourneySection>
      <JourneySection title="Saved modern-life guidance" empty="Save a guide from the modern-life guidance library to revisit it here.">
        {savedGuides.map((application) => <div className="journey-row glass-panel" key={application.id}><div><strong>{application.title}</strong><span>{application.category}</span></div><button className="text-button" onClick={() => onNavigate({ page: 'applications', applicationId: application.id })}>Open →</button></div>)}
      </JourneySection>
      <JourneySection title="Chapter reading marks" empty="Mark a chapter as read from its chapter guide.">
        {completedChapters.length > 0 && (
          <div className="completed-chapter-list">{chapters.filter((chapter) => completedChapters.includes(chapter.number)).map((chapter) => <button className="topic-chip" key={chapter.number} onClick={() => onNavigate({ page: 'chapter', chapter: chapter.number })}>Chapter {chapter.number} · {chapter.englishTitle}</button>)}</div>
        )}
      </JourneySection>
      <div className="journey-tools">
        <button className="button button-outline" onClick={() => onNavigate('journal')}>Open reflection journal</button>
        <button className="button button-outline" onClick={() => onNavigate('challenges')}>Open challenges</button>
      </div>
    </main>
  );
}

function JourneySection({ title, empty, children }) {
  const hasItems = Array.isArray(children) ? children.length > 0 : Boolean(children);
  return (
    <section className="journey-section">
      <div className="subsection-title"><h2>{title}</h2></div>
      {hasItems ? <div className="journey-list">{children}</div> : <p className="empty-library glass-panel">{empty}</p>}
    </section>
  );
}

function JournalPage({ email, onNavigate }) {
  const [text, setText] = useState('');
  const [verseId, setVerseId] = useState('');
  const [entries, setEntries] = useState([]);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    try {
      setEntries(getJournalEntries(email));
      setError('');
    } catch {
      setError('Journal entries could not be loaded from browser storage.');
    }
  }, [email]);

  const submitEntry = (event) => {
    event.preventDefault();
    try {
      addJournalEntry(email, { text, verseId });
      setEntries(getJournalEntries(email));
      setText('');
      setVerseId('');
      setNotice('Reflection saved in this browser.');
      setError('');
    } catch (saveError) {
      setError(saveError.message || 'Reflection could not be saved. Check browser storage.');
    }
  };

  const removeEntry = (entry) => {
    if (!window.confirm('Delete this reflection from this browser?')) return;
    try {
      deleteJournalEntry(email, entry.id);
      setEntries(getJournalEntries(email));
      setError('');
    } catch {
      setError('Reflection could not be deleted. Check browser storage.');
    }
  };

  return (
    <main className="inner-page knowledge-page page-enter">
      <PageHeading eyebrow="Private to this browser" title="Reflection journal." description="Write your own notes and optionally connect them to one of the currently available verse records." />
      <LibraryNotice>Journal entries are stored in local browser storage, are not encrypted or synced, and should not be used for sensitive information.</LibraryNotice>
      {error && <p className="form-error" role="alert">{error}</p>}
      {notice && <p className="form-success" role="status">{notice}</p>}
      <form className="journal-form glass-panel" onSubmit={submitEntry}>
        <label htmlFor="journal-entry">Your reflection</label>
        <textarea id="journal-entry" maxLength={2000} value={text} onChange={(event) => setText(event.target.value)} placeholder="What are you noticing, questioning or carrying forward?" required />
        <label htmlFor="journal-verse">Connect to a verse record (optional)</label>
        <select id="journal-verse" value={verseId} onChange={(event) => setVerseId(event.target.value)}>
          <option value="">No linked verse</option>
          {verses.map((verse) => <option key={verse.id} value={verse.id}>{verse.reference} · {verse.chapterTitle}</option>)}
        </select>
        <div className="journal-form-bottom"><span>{text.length}/2000 characters</span><button className="button button-gold" type="submit" disabled={!text.trim()}>Save reflection</button></div>
      </form>
      <section className="journey-section">
        <div className="subsection-title"><h2>Your reflections</h2><span>{entries.length} saved</span></div>
        {entries.length === 0 ? <p className="empty-library glass-panel">Your first reflection will appear here.</p> : (
          <div className="journal-entry-list">{entries.map((entry) => {
            const linkedVerse = verseById.get(entry.verseId);
            return (
              <article className="journal-entry glass-panel" key={entry.id}>
                <div className="library-card-meta"><time dateTime={entry.createdAt}>{new Date(entry.createdAt).toLocaleString()}</time>{linkedVerse && <button className="text-button" onClick={() => onNavigate({ page: 'verse', verseId: linkedVerse.id })}>{linkedVerse.reference} →</button>}</div>
                <p>{entry.text}</p>
                <button className="text-button" onClick={() => removeEntry(entry)}>Delete reflection</button>
              </article>
            );
          })}</div>
        )}
      </section>
    </main>
  );
}

function ChallengesPage({ email, onNavigate }) {
  const [progress, setProgress] = useState({});
  const [error, setError] = useState('');
  useEffect(() => {
    try {
      setProgress(getChallengeProgress(email));
      setError('');
    } catch {
      setError('Challenge progress could not be loaded from browser storage.');
    }
  }, [email]);

  const markDay = (challengeId, day) => {
    try {
      const completed = toggleChallengeDay(email, challengeId, day);
      setProgress((current) => ({ ...current, [challengeId]: completed }));
      setError('');
    } catch {
      setError('Challenge progress could not be saved. Check browser storage.');
    }
  };

  return (
    <main className="inner-page knowledge-page page-enter">
      <PageHeading eyebrow="Optional local practices" title="Seven-day challenges." description="Small, flexible exercises for reflection. Skip, adapt or stop any practice that does not suit you." />
      <LibraryNotice>Challenge progress is stored only in this browser. These original prompts are not scripture or clinical advice.</LibraryNotice>
      {error && <p className="form-error" role="alert">{error}</p>}
      <div className="challenge-grid">
        {challenges.map((challenge) => {
          const completedDays = progress[challenge.id] || [];
          return (
            <article className="challenge-card glass-panel" key={challenge.id}>
              <div className="library-card-meta"><span className="eyebrow">7 days</span><span>{completedDays.length}/7 complete</span></div>
              <h2>{challenge.title}</h2><p>{challenge.focus}</p>
              <div className="challenge-day-list">
                {challenge.days.map((day) => {
                  const done = completedDays.includes(day.day);
                  const verse = verseById.get(day.verseId);
                  return (
                    <div className={`challenge-day${done ? ' is-complete' : ''}`} key={day.day}>
                      <button type="button" className="challenge-day-toggle" aria-pressed={done} onClick={() => markDay(challenge.id, day.day)}>
                        <span className="challenge-check" aria-hidden="true">{done ? '✓' : day.day}</span>
                        <span><strong>Day {day.day}</strong><em>{day.action}</em></span>
                      </button>
                      <p className="challenge-question">{day.reflectionQuestion}</p>
                      {verse && <button className="text-button" onClick={() => onNavigate({ page: 'verse', verseId: verse.id })}>{verse.reference} · view existing record →</button>}
                    </div>
                  );
                })}
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}

function GlossaryPage({ onNavigate }) {
  const [query, setQuery] = useState('');
  const results = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase();
    return glossary.filter((item) => !normalized || `${item.term} ${item.transliteration} ${item.definition}`.toLocaleLowerCase().includes(normalized));
  }, [query]);

  return (
    <main className="inner-page knowledge-page page-enter">
      <PageHeading eyebrow="Orientation, not a definitive lexicon" title="A small glossary." description="Brief editorial notes on key terms used across the Gita’s philosophical vocabulary." />
      <LibraryNotice>{glossaryNote}</LibraryNotice>
      <section className="library-search-panel glass-panel"><label htmlFor="glossary-search">Find a term</label><input id="glossary-search" type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search a term or description…" /></section>
      <div className="glossary-grid">
        {results.map((item) => (
          <article className="glossary-card glass-panel" key={item.term}>
            <h2>{item.term}</h2>
            <p className="glossary-transliteration">Transliteration: {item.transliteration}</p>
            <p>{item.definition}</p>
            {item.verseIds.length > 0 && <div className="glossary-related">{item.verseIds.map((id) => {
              const verse = verseById.get(id);
              return verse ? <button className="topic-chip" key={id} onClick={() => onNavigate({ page: 'verse', verseId: id })}>{verse.reference}</button> : null;
            })}</div>}
          </article>
        ))}
      </div>
      {!results.length && <p className="empty-library glass-panel">No glossary terms match this search.</p>}
    </main>
  );
}

function SourcesPage() {
  return (
    <main className="inner-page knowledge-page page-enter">
      <PageHeading eyebrow="Content integrity" title="Sources & coverage." description="What the current data includes, what is missing and which resources are listed for future verification." />
      <LibraryNotice />
      <section className="source-summary-grid">
        <div className="library-stat glass-panel"><strong>{chapters.length}/18</strong><span>chapter guides defined</span></div>
        <div className="library-stat glass-panel"><strong>{verses.length}/{listedVerseCount}</strong><span>existing English records · count varies by edition</span></div>
        <div className="library-stat glass-panel"><strong>0</strong><span>records verified for source and license</span></div>
        <div className="library-stat glass-panel"><strong>0</strong><span>source-verified Sanskrit / Hindi records</span></div>
      </section>
      <section className="source-registry">
        <div className="subsection-title"><h2>Reference registry</h2><span>Links are reference-only; no text was imported from them.</span></div>
        <div className="source-registry-grid">
          {sources.map((source) => (
            <article className="source-registry-card glass-panel" key={source.id}>
              <div className="library-card-meta"><span className="library-status">{source.status}</span></div>
              <h3>{source.title}</h3>
              <p>{source.notes}</p>
              <dl>
                <div><dt>Translator</dt><dd>{source.translator || 'Not recorded / not applicable'}</dd></div>
                <div><dt>License</dt><dd>{source.license}</dd></div>
              </dl>
              {source.reference.startsWith('https://')
                ? <a href={source.reference} target="_blank" rel="noopener noreferrer">{source.reference} <span aria-hidden="true">↗</span></a>
                : <span className="source-local-reference">{source.reference}</span>}
            </article>
          ))}
        </div>
      </section>
      <section className="source-registry">
        <div className="subsection-title"><h2>Verse-level status</h2><span>{verses.length} records, all unverified</span></div>
        <div className="verse-source-table-wrap">
          <table className="verse-source-table">
            <thead><tr><th>Reference</th><th>Existing text source</th><th>Attribution</th><th>License</th></tr></thead>
            <tbody>{verses.map((verse) => (
              <tr key={verse.id}>
                <td>{verse.reference}</td>
                <td>Legacy Gita-Fy entry: {verse.sourceReference.replace('Existing local entry: ', '')}</td>
                <td>Unknown</td>
                <td>Unknown</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </section>
      <p className="source-footnote">The {listedVerseCount} count is the sum of chapter counts supplied in the project brief; it is edition-dependent and is not asserted as a universal canon count. Existing English renderings remain unverified and should not be redistributed until their provenance and reuse rights are established.</p>
    </main>
  );
}

export {
  ChapterExplorerPage,
  ChapterPage,
  DailyWisdomPage,
  GlossaryPage,
  KnowledgeHomePage,
  ModernApplicationsPage,
  ReadingJourneyPage,
  SearchPage,
  ChallengesPage,
  JournalPage,
  VersePage,
  SourcesPage,
};
