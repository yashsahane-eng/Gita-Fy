import { useEffect, useRef, useState } from 'react';
import LoginPage from './LoginPage';
import RegisterPage from './RegisterPage';
import { emotions, getVersesForEmotion, searchVerses, verseById } from './data/bhagavadGita';
import { searchModernApplications } from './data/bhagavadGita/modernApplications';
import { recordVerseRead } from './readingJourney';
import {
  ChapterExplorerPage,
  ChapterPage,
  ChallengesPage,
  DailyWisdomPage,
  GlossaryPage,
  JournalPage,
  KnowledgeHomePage,
  ModernApplicationsPage,
  ReadingJourneyPage,
  SearchPage,
  SourcesPage,
  VersePage,
} from './LibraryPages';
import {
  clearWisdomHistory,
  getActiveProfile,
  getWisdomHistory,
  logoutDemoAccount,
  saveWisdomHistoryEntry,
} from './demoAuth';
import './App.css';

const pagePaths = {
  login: '/login',
  register: '/register',
  guidance: '/guidance',
  profile: '/profile',
  history: '/history',
  suggestions: '/suggestions',
  about: '/about',
  explore: '/explore',
  chapters: '/chapters',
  search: '/search',
  applications: '/applications',
  daily: '/daily',
  journey: '/journey',
  journal: '/journal',
  challenges: '/challenges',
  glossary: '/glossary',
  sources: '/sources',
};

const staticPathPages = Object.fromEntries(
  Object.entries(pagePaths).map(([page, path]) => [path, page]),
);

const protectedPages = new Set([
  'guidance', 'profile', 'history', 'suggestions', 'about', 'explore', 'chapters',
  'chapter', 'search', 'applications', 'daily', 'journey', 'journal', 'challenges',
  'glossary', 'verse',
  'sources',
]);

function routeFromLocation() {
  const pathname = window.location.pathname.replace(/\/+$/, '') || '/';
  const staticPage = staticPathPages[pathname];
  if (staticPage) {
    return {
      page: staticPage,
      ...(staticPage === 'search' ? { topic: new URLSearchParams(window.location.search).get('topic') || '' } : {}),
    };
  }
  const chapterMatch = pathname.match(/^\/chapters\/(\d+)$/);
  if (chapterMatch) return { page: 'chapter', chapter: Number(chapterMatch[1]) };
  const verseMatch = pathname.match(/^\/verses\/(BG-\d+-\d+)$/i);
  if (verseMatch) return { page: 'verse', verseId: verseMatch[1].toUpperCase() };
  const applicationMatch = pathname.match(/^\/applications\/([a-z0-9-]+)$/i);
  if (applicationMatch) return { page: 'applications', applicationId: applicationMatch[1] };
  return null;
}

function routePath(route) {
  if (route.page === 'chapter') return `/chapters/${route.chapter}`;
  if (route.page === 'verse') return `/verses/${encodeURIComponent(route.verseId)}`;
  if (route.page === 'applications' && route.applicationId) return `/applications/${encodeURIComponent(route.applicationId)}`;
  if (route.page === 'search' && route.topic) return `/search?topic=${encodeURIComponent(route.topic)}`;
  return pagePaths[route.page] || null;
}

function getWisdomChoices(query, preferredCategory) {
  const applications = preferredCategory ? [] : searchModernApplications(query).slice(0, 5);
  const emotionVerses = preferredCategory ? getVersesForEmotion(preferredCategory) : [];
  const applicationVerses = applications.flatMap((application) => application.verseIds.map((id) => verseById.get(id)).filter(Boolean));
  const textVerses = preferredCategory ? [] : searchVerses({ query });
  const orderedVerses = [...emotionVerses, ...applicationVerses, ...textVerses];
  const uniqueVerses = [...new Map(orderedVerses.map((verse) => [verse.id, verse])).values()];
  const usedDefault = uniqueVerses.length === 0;
  const defaultVerses = usedDefault ? getVersesForEmotion('peace') : uniqueVerses;
  const choices = defaultVerses.map((verse) => ({
    category: preferredCategory
      ? emotions.find((emotion) => emotion.id === preferredCategory)?.label || preferredCategory
      : applications.find((application) => application.verseIds.includes(verse.id))?.category || 'Related themes',
    wisdom: {
      id: verse.id,
      verse: `Chapter ${verse.chapter}, Verse ${verse.verse}`,
      text: verse.englishTranslation,
      explanation: verse.simpleMeaning,
    },
  }));
  return { choices, usedDefault, applications };
}

function scrollToSection(id) {
  const target = document.getElementById(id);
  if (!target) return;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
}

function Navigation({ profile, currentPage, onNavigate, onLogout }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const profileMenuRef = useRef(null);
  const links = [
    ['guidance', 'Guidance'],
    ['explore', 'Explore'],
    ['search', 'Search'],
    ['applications', 'Solutions'],
    ['daily', 'Daily'],
    ['journey', 'Journey'],
  ];
  const activePage = ['chapter', 'chapters', 'verse'].includes(currentPage) ? 'explore' : currentPage;

  useEffect(() => {
    const closeProfileMenu = (event) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
        setProfileOpen(false);
      }
    };
    document.addEventListener('pointerdown', closeProfileMenu);
    return () => document.removeEventListener('pointerdown', closeProfileMenu);
  }, []);

  const navigate = (page) => {
    onNavigate(page);
    setMobileOpen(false);
    setProfileOpen(false);
  };

  return (
    <header className="site-nav">
      <button className="site-brand" onClick={() => navigate('guidance')} aria-label="Gita-Fy home">
        <span className="brand-om" aria-hidden="true">ॐ</span>
        <span>Gita-Fy</span>
      </button>
      <button
        className={`mobile-nav-toggle${mobileOpen ? ' is-open' : ''}`}
        type="button"
        aria-expanded={mobileOpen}
        aria-label={mobileOpen ? 'Close navigation' : 'Open navigation'}
        onClick={() => setMobileOpen((open) => !open)}
      >
        <span /><span /><span />
      </button>
      <nav className={`site-nav-links${mobileOpen ? ' is-open' : ''}`} aria-label="Main navigation">
        {links.map(([page, label]) => (
          <button
            key={page}
            className={activePage === page ? 'is-current' : ''}
            onClick={() => navigate(page)}
          >
            {label}
          </button>
        ))}
        <div className="profile-menu-wrap" ref={profileMenuRef}>
          <button
            className="profile-menu-trigger"
            type="button"
            aria-expanded={profileOpen}
            onClick={() => setProfileOpen((open) => !open)}
          >
            <span className="nav-avatar">{profile.username.charAt(0).toUpperCase()}</span>
            <span>{profile.username}</span>
            <span aria-hidden="true">⌄</span>
          </button>
          {profileOpen && (
            <div className="profile-menu">
              <button onClick={() => navigate('profile')}>Your profile</button>
              <button onClick={() => navigate('history')}>Wisdom history</button>
              <button className="logout-action" onClick={onLogout}>Log out</button>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}

function Footer({ onNavigate }) {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-brand-block">
          <span className="footer-brand"><span className="brand-om" aria-hidden="true">ॐ</span>Gita-Fy</span>
          <p>Ancient wisdom for the modern mind.</p>
        </div>
        <nav className="footer-nav" aria-label="Footer navigation">
          <span className="eyebrow">Explore</span>
          <button onClick={() => onNavigate('guidance')}>Guidance</button>
          <button onClick={() => onNavigate('explore')}>Chapter library</button>
          <button onClick={() => onNavigate('search')}>Search verses</button>
          <button onClick={() => onNavigate('applications')}>Modern-life guidance</button>
          <button onClick={() => onNavigate('daily')}>Daily wisdom</button>
          <button onClick={() => onNavigate('journey')}>My journey</button>
          <button onClick={() => onNavigate('history')}>Wisdom history</button>
          <button onClick={() => onNavigate('journal')}>Journal</button>
          <button onClick={() => onNavigate('challenges')}>Challenges</button>
          <button onClick={() => onNavigate('glossary')}>Glossary</button>
          <button onClick={() => onNavigate('sources')}>Sources & coverage</button>
          <button onClick={() => onNavigate('suggestions')}>Suggestions</button>
          <button onClick={() => onNavigate('about')}>About</button>
        </nav>
        <div className="footer-social">
          <span className="eyebrow">Connect</span>
          <a href="https://github.com/yashsahane-eng" target="_blank" rel="noopener noreferrer">GitHub ↗</a>
          <a href="https://www.linkedin.com/in/yash-sahane-5a6340219" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} Gita-Fy · Portfolio demonstration</span>
        <span>Predefined wisdom · Browser storage · No backend</span>
      </div>
    </footer>
  );
}

function AppShell({ profile, currentPage, onNavigate, onLogout, children }) {
  return (
    <div className="app-shell">
      <div className="scroll-progress" aria-hidden="true"><span /></div>
      <Navigation profile={profile} currentPage={currentPage} onNavigate={onNavigate} onLogout={onLogout} />
      {children}
      <Footer onNavigate={onNavigate} />
      <p className="global-demo-disclosure">
        Demo Mode — This application uses predefined data and browser storage. No real account or backend service is connected.
      </p>
    </div>
  );
}

function GuidancePage({ profile, currentPage, onNavigate, onLogout }) {
  const [customProblem, setCustomProblem] = useState('');
  const [selectedEmotion, setSelectedEmotion] = useState('');
  const [currentWisdom, setCurrentWisdom] = useState(null);
  const [choices, setChoices] = useState([]);
  const [relatedApplications, setRelatedApplications] = useState([]);
  const [choiceIndex, setChoiceIndex] = useState(0);
  const [usedDefault, setUsedDefault] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const [storageError, setStorageError] = useState('');
  const heroRef = useRef(null);
  const wisdomRef = useRef(null);

  useEffect(() => {
    if (!currentWisdom || !wisdomRef.current) return;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    wisdomRef.current.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  }, [currentWisdom]);

  const showWisdom = (choiceList, index, query) => {
    const choice = choiceList[index];
    if (!choice) return;
    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      emotion: query.emotion || 'Custom problem',
      problem: query.problem || '',
      queryType: query.emotion ? 'emotion' : 'custom',
      category: choice.category,
      verseId: choice.wisdom.id,
      verse: choice.wisdom.verse,
      text: choice.wisdom.text,
      explanation: choice.wisdom.explanation,
      viewedAt: new Date().toISOString(),
    };

    setCurrentWisdom(entry);
    setChoices(choiceList);
    setChoiceIndex(index);
    setUsedDefault(query.usedDefault === true);
    setRelatedApplications(query.applications || []);
    setStorageError('');
    try {
      saveWisdomHistoryEntry(profile.email, entry);
      setIsSaved(true);
    } catch {
      setIsSaved(false);
      setStorageError('This verse is shown, but browser storage is unavailable, so it could not be saved.');
    }
    try {
      recordVerseRead(profile.email, choice.wisdom.id);
    } catch {
      setStorageError((current) => `${current ? `${current} ` : ''}Reading progress could not be saved in this browser.`);
    }
  };

  const selectEmotion = (emotionId) => {
    const emotion = emotions.find((item) => item.id === emotionId);
    setSelectedEmotion(emotionId);
    setCustomProblem('');
    const result = getWisdomChoices(emotionId, emotionId);
    showWisdom(result.choices, 0, { emotion: emotion?.label || emotionId });
  };

  const submitProblem = (event) => {
    event.preventDefault();
    const problem = customProblem.trim();
    if (!problem) return;
    const result = getWisdomChoices(problem);
    setSelectedEmotion('');
    showWisdom(result.choices, 0, { problem, usedDefault: result.usedDefault, applications: result.applications });
  };

  const findAnotherVerse = () => {
    if (choices.length < 2 || !currentWisdom) return;
    const nextIndex = (choiceIndex + 1) % choices.length;
    const query = currentWisdom.queryType === 'emotion'
      ? { emotion: currentWisdom.emotion }
      : { problem: currentWisdom.problem, usedDefault, applications: relatedApplications };
    showWisdom(choices, nextIndex, query);
  };

  const saveCurrentWisdom = () => {
    if (!currentWisdom || isSaved) return;
    try {
      saveWisdomHistoryEntry(profile.email, currentWisdom);
      setIsSaved(true);
      setStorageError('');
    } catch {
      setStorageError('This verse could not be saved. Check that browser storage is enabled and try again.');
    }
  };

  const handleHeroPointerMove = (event) => {
    if (!heroRef.current || !window.matchMedia('(hover: hover)').matches) return;
    const bounds = heroRef.current.getBoundingClientRect();
    const offsetX = (event.clientX - bounds.left) / bounds.width - 0.5;
    const offsetY = (event.clientY - bounds.top) / bounds.height - 0.5;
    heroRef.current.style.setProperty('--pointer-x', `${offsetX * 14}px`);
    heroRef.current.style.setProperty('--pointer-y', `${offsetY * 10}px`);
  };

  const resetHeroPointer = () => {
    heroRef.current?.style.setProperty('--pointer-x', '0px');
    heroRef.current?.style.setProperty('--pointer-y', '0px');
  };

  return (
    <AppShell profile={profile} currentPage={currentPage} onNavigate={onNavigate} onLogout={onLogout}>
      <main className="guidance-page page-enter">
        <section
          className="cosmic-hero"
          ref={heroRef}
          onPointerMove={handleHeroPointerMove}
          onPointerLeave={resetHeroPointer}
          aria-labelledby="hero-title"
        >
          <div className="hero-stars" aria-hidden="true">
            {Array.from({ length: 14 }, (_, index) => <i key={index} className={`star star-${index + 1}`} />)}
          </div>
          <div className="hero-copy">
            <p className="eyebrow">शाश्वतं ज्ञानम् · Eternal Wisdom</p>
            <h1 id="hero-title">Find your<br /><span>inner clarity.</span></h1>
            <p className="hero-kicker">Ancient wisdom. A new perspective.</p>
            <p className="hero-description">
              Discover timeless teachings of the Bhagavad Gita and find a moment of clarity in everyday life.
            </p>
            <div className="hero-actions">
              <button className="button button-gold" onClick={() => scrollToSection('emotions')}>Begin Your Journey <span aria-hidden="true">↓</span></button>
              <button className="button button-quiet" onClick={() => scrollToSection('wisdom')}>Explore Wisdom <span aria-hidden="true">↘</span></button>
            </div>
            <p className="hero-welcome">Namaste, {profile.username}</p>
          </div>
          <div className="hero-art" aria-hidden="true">
            <div className="hero-art-halo" />
            <div className="hero-art-image" />
            <div className="hero-art-om">ॐ</div>
            <div className="hero-art-caption">A moment<br />of stillness</div>
          </div>
          <div className="hero-bottom-line"><span>01</span><span>Find a moment of clarity</span><span className="hero-line" /></div>
        </section>

        <section className="emotion-section section-wrap" id="emotions" aria-labelledby="emotion-title">
          <div className="section-heading reveal">
            <p className="eyebrow">Pause · Notice · Reflect</p>
            <h2 id="emotion-title">What is your heart feeling today?</h2>
            <p>Choose an emotion for a predefined reflection. The 20 choices are mapped to records currently in this partial library.</p>
          </div>
          <div className="emotion-grid">
            {emotions.map((emotion, index) => (
              <button
                key={emotion.id}
                className={`emotion-card reveal${selectedEmotion === emotion.id ? ' is-selected' : ''}`}
                style={{ '--reveal-delay': `${(index % 6) * 55}ms` }}
                onClick={() => selectEmotion(emotion.id)}
                aria-pressed={selectedEmotion === emotion.id}
              >
                <span className="emotion-card-index">{String(index + 1).padStart(2, '0')}</span>
                <span className="emotion-card-name">{emotion.label}</span>
                <span className="emotion-card-arrow" aria-hidden="true">↗</span>
              </button>
            ))}
          </div>
        </section>

        <section className="problem-section section-wrap reveal" id="problem" aria-labelledby="problem-title">
          <div className="problem-intro">
            <p className="eyebrow">Words can open a way forward</p>
            <h2 id="problem-title">Share what’s<br />on your mind.</h2>
            <p>Sometimes, putting your thoughts into words is the first step towards clarity.</p>
            <p className="content-disclosure">Keyword matching runs locally against predefined records and practical guides. No live AI service is used; existing verse text is not source-verified.</p>
          </div>
          <form className="problem-form" onSubmit={submitProblem}>
            <label className="visually-hidden" htmlFor="custom-problem">Describe what's on your mind</label>
            <textarea
              id="custom-problem"
              maxLength={500}
              value={customProblem}
              onChange={(event) => setCustomProblem(event.target.value)}
              placeholder="What has been weighing on your heart lately?"
            />
            <div className="problem-form-bottom">
              <span>{customProblem.length} / 500</span>
              <button className="button button-gold" type="submit" disabled={!customProblem.trim()}>
                Find Wisdom for My Problem <span aria-hidden="true">↗</span>
              </button>
            </div>
          </form>
        </section>

        {usedDefault && currentWisdom && (
          <p className="fallback-note" role="status">No close keyword match was found, so this is a general predefined verse.</p>
        )}
        {storageError && <p className="form-error section-wrap" role="alert">{storageError}</p>}

        {currentWisdom && (
          <section className="wisdom-section section-wrap" id="wisdom" ref={wisdomRef} aria-live="polite">
            <div className="wisdom-orbit" aria-hidden="true">✦</div>
            <article className="wisdom-card">
              <div className="wisdom-card-top">
                <span className="wisdom-label"><i /> Predefined Bhagavad Gita Wisdom</span>
                <span className="wisdom-category">{currentWisdom.category}</span>
              </div>
              <p className="eyebrow">{currentWisdom.queryType === 'emotion' ? 'A reflection for this moment' : 'A reflection for your situation'}</p>
              <h2>{currentWisdom.queryType === 'emotion' ? `Wisdom for ${currentWisdom.emotion}` : 'A moment of clarity'}</h2>
              {currentWisdom.problem && <p className="wisdom-problem">“{currentWisdom.problem}”</p>}
              <p className="wisdom-reference">{currentWisdom.verse}</p>
              <blockquote className="wisdom-verse">“{currentWisdom.text}”</blockquote>
              <p className="wisdom-provenance">Existing English text from the local dataset; source, translator and license were not recorded. No Sanskrit or Hindi text is inferred.</p>
              <div className="wisdom-divider"><span>✦</span></div>
              <p className="wisdom-explanation">{currentWisdom.explanation}</p>
              <div className="wisdom-actions">
                <button className="button button-gold" onClick={saveCurrentWisdom} disabled={isSaved}>
                  {isSaved ? 'Saved to History ✓' : 'Save to History'}
                </button>
                <button className="button button-outline" onClick={findAnotherVerse} disabled={choices.length < 2}>Find Another Verse <span aria-hidden="true">↻</span></button>
                <button className="wisdom-history-link" onClick={() => onNavigate({ page: 'verse', verseId: currentWisdom.verseId })}>Open record →</button>
                {isSaved && <button className="wisdom-history-link" onClick={() => onNavigate('history')}>View history →</button>}
              </div>
            </article>
          </section>
        )}
        {relatedApplications.length > 0 && (
          <section className="related-application-section section-wrap">
            <div className="subsection-title"><h2>Related modern-life guidance</h2><button onClick={() => onNavigate('applications')}>Browse all →</button></div>
            <div className="related-application-grid">
              {relatedApplications.slice(0, 3).map((application) => (
                <article className="related-application-card glass-panel" key={application.id}>
                  <span className="application-category">{application.category}</span>
                  <h3>{application.title}</h3>
                  <p>{application.understand}</p>
                  <button className="text-button" onClick={() => onNavigate({ page: 'applications', applicationId: application.id })}>Read the reflection →</button>
                </article>
              ))}
            </div>
          </section>
        )}
      </main>
    </AppShell>
  );
}

function ProfilePage({ profile, currentPage, onNavigate, onLogout }) {
  const history = getWisdomHistory(profile.email);
  const recent = history.slice(0, 3);

  return (
    <AppShell profile={profile} currentPage={currentPage} onNavigate={onNavigate} onLogout={onLogout}>
      <main className="inner-page page-enter">
        <header className="inner-page-heading reveal">
          <p className="eyebrow">Your journey</p>
          <h1>A space that’s yours.</h1>
          <p>Your profile and reflections are kept in this browser.</p>
        </header>
        <section className="profile-layout reveal">
          <div className="profile-identity glass-panel">
            <div className="profile-avatar-large">{profile.username.charAt(0).toUpperCase()}</div>
            <span className="account-badge"><i /> Demo Account</span>
            <h2>{profile.username}</h2>
            <p>{profile.email}</p>
          </div>
          <div className="profile-data glass-panel">
            <p className="eyebrow">Account details</p>
            <dl className="profile-details">
              <div><dt>Account type</dt><dd>Demo Account</dd></div>
              <div><dt>Date joined</dt><dd>{new Date(profile.createdAt).toLocaleDateString()}</dd></div>
              <div><dt>Wisdom interactions</dt><dd>{history.length}</dd></div>
            </dl>
            <div className="recent-activity">
              <div className="subsection-title"><h3>Recent activity</h3><button onClick={() => onNavigate('history')}>See history →</button></div>
              {recent.length === 0 ? (
                <p className="muted-copy">Your first reflection will appear here.</p>
              ) : recent.map((item) => (
                <div className="recent-row" key={item.id}>
                  <span>{item.emotion || 'Reflection'}</span>
                  <span>{item.verse}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </AppShell>
  );
}

function HistoryPage({ profile, currentPage, onNavigate, onLogout }) {
  const [history, setHistory] = useState(() => getWisdomHistory(profile.email));
  const [expandedId, setExpandedId] = useState(null);
  const [error, setError] = useState('');

  const handleClearHistory = () => {
    if (!window.confirm('Clear all saved wisdom from this browser? This cannot be undone.')) return;
    try {
      clearWisdomHistory(profile.email);
      setHistory([]);
      setExpandedId(null);
      setError('');
    } catch {
      setError('History could not be cleared. Please check browser storage and try again.');
    }
  };

  return (
    <AppShell profile={profile} currentPage={currentPage} onNavigate={onNavigate} onLogout={onLogout}>
      <main className="inner-page page-enter">
        <header className="inner-page-heading history-heading reveal">
          <div>
            <p className="eyebrow">A record of your reflections</p>
            <h1>Your wisdom, revisited.</h1>
            <p>{history.length} {history.length === 1 ? 'reflection' : 'reflections'} saved in this browser.</p>
          </div>
          {history.length > 0 && <button className="button button-outline" onClick={handleClearHistory}>Clear history</button>}
        </header>
        {error && <p className="form-error" role="alert">{error}</p>}
        {history.length === 0 ? (
          <section className="empty-history glass-panel reveal">
            <span className="empty-star" aria-hidden="true">✦</span>
            <h2>Your story is just beginning.</h2>
            <p>Choose an emotion or share what’s on your mind. The wisdom you find will be kept here.</p>
            <button className="button button-gold" onClick={() => onNavigate('guidance')}>Explore wisdom</button>
          </section>
        ) : (
          <ol className="history-grid">
            {history.map((item, index) => {
              const isExpanded = expandedId === item.id;
              return (
                <li className="history-card glass-panel reveal" key={item.id} style={{ '--reveal-delay': `${(index % 4) * 70}ms` }}>
                  <div className="history-card-meta">
                    <span className="history-emotion">{item.emotion || 'Reflection'}</span>
                    <time dateTime={item.viewedAt || item.createdAt}>
                      {new Date(item.viewedAt || item.createdAt || Date.now()).toLocaleDateString()}
                    </time>
                  </div>
                  {item.problem && <p className="history-problem">“{item.problem}”</p>}
                  <p className="history-card-reference">{item.verse}</p>
                  <blockquote>{isExpanded ? item.text : `${item.text.slice(0, 160)}${item.text.length > 160 ? '…' : ''}`}</blockquote>
                  {isExpanded && <p className="history-explanation">{item.explanation}</p>}
                  <button
                    className="history-detail-button"
                    onClick={() => setExpandedId(isExpanded ? null : item.id)}
                    aria-expanded={isExpanded}
                  >
                    {isExpanded ? 'Hide details' : 'View details'} <span aria-hidden="true">{isExpanded ? '↑' : '↓'}</span>
                  </button>
                </li>
              );
            })}
          </ol>
        )}
      </main>
    </AppShell>
  );
}

function SuggestionsPage({ profile, currentPage, onNavigate, onLogout }) {
  const resources = [
    {
      number: '01',
      title: 'Read',
      description: 'Explore a considered translation of the Bhagavad Gita and return to passages that stay with you.',
      links: [
        ['The Bhagavad Gita by Swami Sivananda (PDF)', 'https://www.gita-society.com/scriptures/gita-unveiled-english.pdf'],
        ['Gita Supersite · IIT Kanpur', 'https://www.gitasupersite.iitk.ac.in/'],
      ],
    },
    {
      number: '02',
      title: 'Listen',
      description: 'Make time for thoughtful talks and interpretations from teachers and scholars.',
      links: [
        ['Lectures by Swami Sarvapriyananda', 'https://www.youtube.com/watch?v=pYquV_bV_jA&list=PLjF8gGBEXce00M12vXAnQ-T_dote-h_h_'],
        ['Sadhguru on the Gita', 'https://www.youtube.com/@Sadhguru'],
      ],
    },
    {
      number: '03',
      title: 'Practice',
      description: 'Carry a teaching into an ordinary day with small, steady acts of reflection.',
      links: [],
    },
  ];

  return (
    <AppShell profile={profile} currentPage={currentPage} onNavigate={onNavigate} onLogout={onLogout}>
      <main className="inner-page page-enter">
        <header className="inner-page-heading reveal">
          <p className="eyebrow">Continue exploring</p>
          <h1>Wisdom beyond the page.</h1>
          <p>Ways to read, listen, and bring reflection into everyday life.</p>
        </header>
        <section className="suggestion-grid">
          {resources.map((resource) => (
            <article className="suggestion-card glass-panel reveal" key={resource.number}>
              <span className="suggestion-number">{resource.number}</span>
              <h2>{resource.title}</h2>
              <p>{resource.description}</p>
              {resource.number === '03' && (
                <ul className="practice-list">
                  <li>Try five minutes of quiet meditation.</li>
                  <li>Offer attention to one task without measuring its reward.</li>
                  <li>Reflect on a verse at the end of the day.</li>
                </ul>
              )}
              {resource.links.length > 0 && (
                <ul className="suggestion-links">
                  {resource.links.map(([label, href]) => (
                    <li key={href}><a href={href} target="_blank" rel="noopener noreferrer">{label} <span aria-hidden="true">↗</span></a></li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </section>
        <p className="external-note">External links open third-party resources. Gita-Fy does not send your profile or reflection data to them.</p>
      </main>
    </AppShell>
  );
}

function AboutPage({ profile, currentPage, onNavigate, onLogout }) {
  return (
    <AppShell profile={profile} currentPage={currentPage} onNavigate={onNavigate} onLogout={onLogout}>
      <main className="inner-page page-enter">
        <header className="inner-page-heading reveal">
          <p className="eyebrow">The thought behind the project</p>
          <h1>Ancient wisdom,<br />a modern space to reflect.</h1>
        </header>
        <section className="about-layout">
          <article className="about-story glass-panel reveal">
            <span className="about-ornament" aria-hidden="true">ॐ</span>
            <h2>Why Gita-Fy?</h2>
            <p>Gita-Fy was created to bring selected teachings of the Bhagavad Gita into a calm, approachable space for everyday reflection.</p>
            <p>This portfolio demonstration uses predefined verses and keyword matching. Profiles and history are held in browser storage; there is no backend or live AI service.</p>
            <p>The project was created by <strong>Yash Dilip Sahane</strong>, a final-year Electronics and Telecommunication engineering student from Smt. Kashibai Navale College of Engineering, Pune.</p>
          </article>
          <aside className="about-side">
            <div className="glass-panel about-stack reveal">
              <p className="eyebrow">Built with</p>
              <h2>A lightweight frontend</h2>
              <div className="stack-tags"><span>React</span><span>Vite</span><span>CSS</span><span>Browser storage</span></div>
            </div>
            <div className="glass-panel about-connect reveal">
              <p className="eyebrow">Connect</p>
              <a href="https://github.com/yashsahane-eng" target="_blank" rel="noopener noreferrer">GitHub <span>↗</span></a>
              <a href="https://www.linkedin.com/in/yash-sahane-5a6340219" target="_blank" rel="noopener noreferrer">LinkedIn <span>↗</span></a>
              <a href="mailto:yashsahane.skncoe.entc@gmail.com">Email <span>↗</span></a>
            </div>
          </aside>
        </section>
      </main>
    </AppShell>
  );
}

function App() {
  const [profile, setProfile] = useState(getActiveProfile);
  const [route, setRoute] = useState(() => {
    const requestedRoute = routeFromLocation();
    const activeProfile = getActiveProfile();
    if (!requestedRoute) return { page: activeProfile ? 'guidance' : 'login' };
    if (protectedPages.has(requestedRoute.page) && !activeProfile) return { page: 'login' };
    if (requestedRoute.page === 'login' && activeProfile) return { page: 'guidance' };
    return requestedRoute;
  });
  const currentPage = route.page;

  const navigate = (destination, replace = false) => {
    const nextRoute = typeof destination === 'string' ? { page: destination } : destination;
    const path = routePath(nextRoute);
    if (!path) throw new Error(`Unknown Gita-Fy route: ${nextRoute.page}`);
    window.history[replace ? 'replaceState' : 'pushState']({}, '', path);
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  useEffect(() => {
    const handlePopState = () => {
      const requestedRoute = routeFromLocation();
      if (!requestedRoute) {
        navigate(profile ? 'guidance' : 'login', true);
      } else if (protectedPages.has(requestedRoute.page) && !profile) {
        navigate('login', true);
      } else if (profile && (requestedRoute.page === 'login' || requestedRoute.page === 'register')) {
        navigate('guidance', true);
      } else {
        setRoute(requestedRoute);
      }
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [profile]);

  useEffect(() => {
    const requestedRoute = routeFromLocation();
    const currentPath = `${window.location.pathname}${window.location.search}`;
    if (!profile && requestedRoute && protectedPages.has(requestedRoute.page)) {
      navigate('login', true);
    } else if (profile && (currentPage === 'login' || currentPage === 'register')) {
      navigate('guidance', true);
    } else if (currentPath !== routePath(route)) {
      navigate(route, true);
    }
  }, [currentPage, profile, route]);

  useEffect(() => {
    let frame = 0;
    const updateProgress = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const scrollable = document.documentElement.scrollHeight - window.innerHeight;
        const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
        document.documentElement.style.setProperty('--scroll-progress', `${progress}%`);
      });
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
    return () => {
      window.removeEventListener('scroll', updateProgress);
      cancelAnimationFrame(frame);
    };
  }, []);

  useEffect(() => {
    if (!('IntersectionObserver' in window)) return undefined;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    document.querySelectorAll('.reveal').forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, [currentPage]);

  const handleLogin = (authenticatedProfile) => {
    setProfile(authenticatedProfile);
    navigate('guidance');
  };

  const handleLogout = () => {
    logoutDemoAccount();
    setProfile(null);
    navigate('login');
  };

  if (!profile && currentPage === 'register') {
    return <RegisterPage onRegisterSuccess={handleLogin} onNavigate={navigate} />;
  }
  if (!profile && currentPage === 'login') {
    return <LoginPage onLogin={handleLogin} onNavigate={navigate} />;
  }
  if (!profile) return null;

  const pageProps = {
    profile,
    currentPage,
    route,
    onNavigate: navigate,
    onLogout: handleLogout,
  };
  const renderInShell = (children) => (
    <AppShell profile={profile} currentPage={currentPage} onNavigate={navigate} onLogout={handleLogout}>
      {children}
    </AppShell>
  );

  switch (currentPage) {
    case 'profile':
      return <ProfilePage {...pageProps} />;
    case 'history':
      return <HistoryPage {...pageProps} />;
    case 'suggestions':
      return <SuggestionsPage {...pageProps} />;
    case 'about':
      return <AboutPage {...pageProps} />;
    case 'explore':
      return renderInShell(<KnowledgeHomePage onNavigate={navigate} />);
    case 'chapters':
      return renderInShell(<ChapterExplorerPage email={profile.email} onNavigate={navigate} />);
    case 'chapter':
      return renderInShell(<ChapterPage chapterNumber={route.chapter} email={profile.email} onNavigate={navigate} />);
    case 'verse':
      return renderInShell(<VersePage verseId={route.verseId} email={profile.email} onNavigate={navigate} />);
    case 'search':
      return renderInShell(<SearchPage initialTopic={route.topic || ''} onNavigate={navigate} />);
    case 'applications':
      return renderInShell(<ModernApplicationsPage applicationId={route.applicationId} email={profile.email} onNavigate={navigate} />);
    case 'daily':
      return renderInShell(<DailyWisdomPage onNavigate={navigate} />);
    case 'journey':
      return renderInShell(<ReadingJourneyPage email={profile.email} onNavigate={navigate} />);
    case 'journal':
      return renderInShell(<JournalPage email={profile.email} onNavigate={navigate} />);
    case 'challenges':
      return renderInShell(<ChallengesPage email={profile.email} onNavigate={navigate} />);
    case 'glossary':
      return renderInShell(<GlossaryPage onNavigate={navigate} />);
    case 'sources':
      return renderInShell(<SourcesPage />);
    default:
      return <GuidancePage {...pageProps} />;
  }
}

export default App;
