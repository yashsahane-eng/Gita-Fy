import { useEffect, useState } from 'react';
import { gitaWisdom } from './gitaData';
import LoginPage from './LoginPage';
import RegisterPage from './RegisterPage';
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
};

const pathPages = Object.fromEntries(
  Object.entries(pagePaths).map(([page, path]) => [path, page]),
);

const protectedPages = new Set(['guidance', 'profile', 'history', 'suggestions', 'about']);

const keywordTerms = {
  compassion: ['kindness', 'compassion', 'care', 'empathy', 'love'],
  detachment: ['attachment', 'letting go', 'detach', 'outcome', 'control'],
  fearlessness: ['courage', 'brave', 'fearless', 'confidence'],
  forgiveness: ['forgive', 'resentment', 'hurt', 'tolerant'],
  peace: ['peace', 'calm', 'stress', 'overwhelmed', 'restless', 'quiet'],
  humility: ['humble', 'pride', 'arrogant', 'ego'],
  desire: ['desire', 'craving', 'want', 'temptation', 'lust'],
  anger: ['anger', 'angry', 'furious', 'rage', 'frustrated', 'frustration'],
  greed: ['greed', 'greedy', 'envy', 'possessive', 'more'],
  ego: ['ego', 'pride', 'control', 'selfish'],
  fear: ['fear', 'afraid', 'scared', 'anxious', 'anxiety', 'worry', 'worried'],
  delusion: ['confused', 'confusion', 'lost', 'uncertain', 'direction', 'bewildered'],
  grief: ['grief', 'grieving', 'loss', 'mourning', 'sad', 'sadness', 'heartbroken'],
  jealousy: ['jealous', 'jealousy', 'envious', 'envy'],
  surrender: ['surrender', 'faith', 'trust', 'acceptance'],
  equanimity: ['balance', 'balanced', 'equanimity', 'success', 'failure', 'pressure'],
  contentment: ['content', 'contentment', 'satisfied', 'dissatisfied', 'enough'],
};

const relatedCategories = {
  compassion: ['forgiveness', 'contentment', 'humility'],
  detachment: ['equanimity', 'contentment', 'surrender'],
  fearlessness: ['fear', 'equanimity', 'surrender'],
  forgiveness: ['compassion', 'peace', 'equanimity'],
  peace: ['equanimity', 'contentment', 'detachment'],
  humility: ['ego', 'compassion', 'contentment'],
  desire: ['detachment', 'contentment', 'equanimity'],
  anger: ['equanimity', 'forgiveness', 'peace'],
  greed: ['contentment', 'detachment', 'equanimity'],
  ego: ['humility', 'surrender', 'compassion'],
  fear: ['fearlessness', 'surrender', 'equanimity'],
  delusion: ['equanimity', 'humility', 'peace'],
  grief: ['fear', 'surrender', 'compassion'],
  jealousy: ['compassion', 'contentment', 'humility'],
  surrender: ['fearlessness', 'detachment', 'peace'],
  equanimity: ['peace', 'detachment', 'contentment'],
  contentment: ['detachment', 'peace', 'gratitude'],
};

function getWisdomChoices(query, preferredCategory) {
  const tokens = new Set(query.toLowerCase().match(/[a-z]+/g) || []);
  const categories = Object.keys(gitaWisdom);
  const rankedCategories = categories
    .map((category, index) => ({
      category,
      index,
      score: (keywordTerms[category] || [category]).reduce(
        (score, term) => score + (tokens.has(term) ? 1 : 0),
        0,
      ),
    }))
    .sort((left, right) => right.score - left.score || left.index - right.index);
  const match = preferredCategory
    ? rankedCategories.find((item) => item.category === preferredCategory)
    : rankedCategories.find((item) => item.score > 0);

  if (!preferredCategory && (!match || match.score === 0)) {
    const defaultOrder = ['peace', ...(relatedCategories.peace || []), ...categories];
    return {
      choices: [...new Set(defaultOrder)].flatMap((category) =>
        (gitaWisdom[category] || []).map((wisdom) => ({ category, wisdom })),
      ),
      matchedCategory: 'peace',
      usedDefault: true,
    };
  }

  const primaryCategory = preferredCategory || match.category;
  const orderedCategories = [
    primaryCategory,
    ...(relatedCategories[primaryCategory] || []),
    ...rankedCategories.map((item) => item.category),
  ];
  const uniqueCategories = [...new Set(orderedCategories)];

  return {
    choices: uniqueCategories.flatMap((category) =>
      (gitaWisdom[category] || []).map((wisdom) => ({ category, wisdom })),
    ),
    matchedCategory: primaryCategory,
    usedDefault: false,
  };
}

function UserBar({ profile, currentPage, onNavigate, onLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const pages = [
    ['guidance', 'Guidance'],
    ['history', 'History'],
    ['profile', 'Profile'],
    ['suggestions', 'Suggestions'],
    ['about', 'About'],
  ];

  const navigate = (page) => {
    onNavigate(page);
    setMenuOpen(false);
  };

  return (
    <header className="app-nav">
      <button className="brand-button" onClick={() => navigate('guidance')} aria-label="Gita-Fy home">
        <span className="brand-mark" aria-hidden="true">ॐ</span>
        <span>Gita-Fy</span>
      </button>
      <button
        className="mobile-menu-button"
        onClick={() => setMenuOpen((open) => !open)}
        aria-expanded={menuOpen}
        aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
      >
        {menuOpen ? 'Close' : 'Menu'}
      </button>
      <nav className={`app-nav-links${menuOpen ? ' is-open' : ''}`} aria-label="Main navigation">
        {pages.map(([page, label]) => (
          <button
            key={page}
            className={currentPage === page ? 'active' : ''}
            onClick={() => navigate(page)}
          >
            {label}
          </button>
        ))}
        <button className="nav-logout" onClick={onLogout}>Log out</button>
      </nav>
      <span className="nav-greeting">Namaste, {profile.username}</span>
    </header>
  );
}

function AppLayout({ profile, currentPage, onNavigate, onLogout, children }) {
  return (
    <div className="app-layout">
      <UserBar
        profile={profile}
        currentPage={currentPage}
        onNavigate={onNavigate}
        onLogout={onLogout}
      />
      {children}
      <footer className="demo-notice app-demo-notice">
        Demo Mode — This application uses predefined data and browser storage. No real account or backend service is connected.
      </footer>
    </div>
  );
}

function GuidancePage({ profile, currentPage, onNavigate, onLogout }) {
  const [customProblem, setCustomProblem] = useState('');
  const [currentWisdom, setCurrentWisdom] = useState(null);
  const [choices, setChoices] = useState([]);
  const [choiceIndex, setChoiceIndex] = useState(0);
  const [selectedEmotion, setSelectedEmotion] = useState('');
  const [notice, setNotice] = useState('');
  const [storageError, setStorageError] = useState('');

  const showWisdom = (choiceList, index, query) => {
    const choice = choiceList[index];
    const entry = {
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      emotion: query.emotion || 'Custom problem',
      problem: query.problem || '',
      queryType: query.emotion ? 'emotion' : 'custom',
      verse: choice.wisdom.verse,
      text: choice.wisdom.text,
      explanation: choice.wisdom.explanation,
      viewedAt: new Date().toISOString(),
    };

    setCurrentWisdom(entry);
    setChoices(choiceList);
    setChoiceIndex(index);
    setNotice(query.usedDefault ? 'No close keyword match was found, so here is a general predefined verse.' : '');
    setStorageError('');
    try {
      saveWisdomHistoryEntry(profile.email, entry);
    } catch {
      setStorageError('This verse is displayed, but browser storage is unavailable, so it could not be saved to history.');
    }
  };

  const selectEmotion = (emotion) => {
    setSelectedEmotion(emotion);
    setCustomProblem('');
    const result = getWisdomChoices(emotion, emotion);
    showWisdom(result.choices, 0, { emotion });
  };

  const submitProblem = (event) => {
    event.preventDefault();
    const problem = customProblem.trim();
    if (!problem) return;
    const result = getWisdomChoices(problem);
    setSelectedEmotion('');
    showWisdom(result.choices, 0, {
      problem,
      usedDefault: result.usedDefault,
    });
  };

  const findAnotherVerse = () => {
    if (choices.length < 2) return;
    const nextIndex = (choiceIndex + 1) % choices.length;
    const query = currentWisdom.queryType === 'emotion'
      ? { emotion: currentWisdom.emotion }
      : { problem: currentWisdom.problem, usedDefault: notice !== '' };
    showWisdom(choices, nextIndex, query);
  };

  return (
    <AppLayout
      profile={profile}
      currentPage={currentPage}
      onNavigate={onNavigate}
      onLogout={onLogout}
    >
      <main className="content-card guidance-card">
        <header className="page-heading">
          <p className="eyebrow">शाश्वतं ज्ञानम् · Eternal Wisdom</p>
          <h1>Find a moment of clarity</h1>
          <p>Choose how you feel, or describe what is on your mind.</p>
        </header>

        <section aria-labelledby="emotion-heading">
          <h2 id="emotion-heading" className="section-title">How are you feeling today?</h2>
          <div className="emotion-selector">
            {Object.keys(gitaWisdom).map((emotion) => (
              <button
                key={emotion}
                onClick={() => selectEmotion(emotion)}
                className={selectedEmotion === emotion ? 'selected' : ''}
                aria-pressed={selectedEmotion === emotion}
              >
                {emotion.charAt(0).toUpperCase() + emotion.slice(1)}
              </button>
            ))}
          </div>
        </section>

        <section className="problem-input-section" aria-labelledby="problem-heading">
          <h2 id="problem-heading" className="section-title">Or, describe your problem</h2>
          <form onSubmit={submitProblem}>
            <label className="visually-hidden" htmlFor="custom-problem">Describe what's on your mind</label>
            <textarea
              id="custom-problem"
              className="problem-textarea"
              placeholder="For example: I feel lost in my career and don't know what to do..."
              value={customProblem}
              onChange={(event) => setCustomProblem(event.target.value)}
              maxLength={1000}
            />
            <button type="submit" className="primary-button" disabled={!customProblem.trim()}>
              Find Wisdom for My Problem
            </button>
          </form>
        </section>

        <p className="content-disclaimer">
          Wisdom is selected from predefined Bhagavad Gita content using keyword matching. No live AI is used.
        </p>

        {notice && <p className="inline-notice" role="status">{notice}</p>}
        {storageError && <p className="error-message" role="alert">{storageError}</p>}

        {currentWisdom && (
          <section className="solution-card" aria-live="polite">
            <p className="eyebrow">Predefined Bhagavad Gita wisdom</p>
            <h2>{currentWisdom.queryType === 'emotion' ? `Wisdom for ${currentWisdom.emotion}` : 'Wisdom for your situation'}</h2>
            <h3 className="verse-reference">{currentWisdom.verse}</h3>
            <blockquote className="verse-text">“{currentWisdom.text}”</blockquote>
            <p className="explanation">{currentWisdom.explanation}</p>
            {choices.length > 1 && (
              <button className="secondary-button another-wisdom-button" onClick={findAnotherVerse}>
                Find Another Verse
              </button>
            )}
          </section>
        )}
      </main>
    </AppLayout>
  );
}

function ProfilePage({ profile, currentPage, onNavigate, onLogout }) {
  const interactionCount = getWisdomHistory(profile.email).length;

  return (
    <AppLayout profile={profile} currentPage={currentPage} onNavigate={onNavigate} onLogout={onLogout}>
      <main className="content-card profile-card">
        <div className="profile-header">
          <div className="profile-avatar" aria-hidden="true">{profile.username.charAt(0).toUpperCase()}</div>
          <p className="eyebrow">Your local profile</p>
          <h1>{profile.username}</h1>
          <p>{profile.email}</p>
        </div>
        <dl className="profile-details">
          <div className="info-item"><dt>Account type</dt><dd>Demo Account</dd></div>
          <div className="info-item"><dt>Date joined</dt><dd>{new Date(profile.createdAt).toLocaleDateString()}</dd></div>
          <div className="info-item"><dt>Wisdom interactions</dt><dd>{interactionCount}</dd></div>
        </dl>
        <p className="content-disclaimer">Profile details are stored only in this browser.</p>
      </main>
    </AppLayout>
  );
}

function HistoryPage({ profile, currentPage, onNavigate, onLogout }) {
  const [history, setHistory] = useState(() => getWisdomHistory(profile.email));
  const [storageError, setStorageError] = useState('');

  const clearHistory = () => {
    if (!window.confirm('Clear all of your saved wisdom history from this browser? This cannot be undone.')) return;
    try {
      clearWisdomHistory(profile.email);
      setHistory([]);
      setStorageError('');
    } catch {
      setStorageError('History could not be cleared from browser storage. Please try again.');
    }
  };

  return (
    <AppLayout profile={profile} currentPage={currentPage} onNavigate={onNavigate} onLogout={onLogout}>
      <main className="content-card history-card">
        <div className="page-title-row">
          <div><p className="eyebrow">Saved in this browser</p><h1>Your Wisdom History</h1></div>
          {history.length > 0 && <button className="text-button danger-text" onClick={clearHistory}>Clear history</button>}
        </div>
        {storageError && <p className="error-message" role="alert">{storageError}</p>}
        {history.length === 0 ? (
          <div className="empty-state">
            <span className="empty-state-symbol" aria-hidden="true">✦</span>
            <h2>Your history is waiting</h2>
            <p>Choose an emotion or describe a problem to save your first verse.</p>
            <button className="primary-button" onClick={() => onNavigate('guidance')}>Explore guidance</button>
          </div>
        ) : (
          <ol className="history-list">
            {history.map((item) => (
              <li className="history-item" key={item.id}>
                <div className="history-meta">
                  <strong>{item.emotion}</strong>
                  <time dateTime={item.viewedAt}>{new Date(item.viewedAt).toLocaleString()}</time>
                </div>
                {item.problem && <p className="history-problem">“{item.problem}”</p>}
                <p className="history-reference">{item.verse}</p>
                <blockquote>{item.text}</blockquote>
                <p className="explanation">{item.explanation}</p>
              </li>
            ))}
          </ol>
        )}
      </main>
    </AppLayout>
  );
}

function SuggestionsPage({ profile, currentPage, onNavigate, onLogout }) {
  return (
    <AppLayout profile={profile} currentPage={currentPage} onNavigate={onNavigate} onLogout={onLogout}>
      <main className="content-card">
        <header className="page-heading compact-heading">
          <p className="eyebrow">Continue your journey</p>
          <h1>Further Guidance</h1>
          <p>A few ways to explore the Bhagavad Gita and build a reflective practice.</p>
        </header>
        <section className="suggestion-section">
          <h2>Recommended reading</h2>
          <ul className="resource-list">
            <li><a href="https://www.gita-society.com/scriptures/gita-unveiled-english.pdf" target="_blank" rel="noopener noreferrer">The Bhagavad Gita by Swami Sivananda (PDF)</a></li>
            <li><a href="https://www.gitasupersite.iitk.ac.in/" target="_blank" rel="noopener noreferrer">Explore translations at Gita Supersite</a></li>
          </ul>
        </section>
        <section className="suggestion-section">
          <h2>Simple practices</h2>
          <ul className="resource-list">
            <li><strong>Try five minutes of meditation.</strong> Return your attention to your breath whenever it wanders.</li>
            <li><strong>Practice selfless action.</strong> Give care to one task without measuring its reward.</li>
            <li><strong>Reflect on a verse.</strong> Consider how its teaching might apply to one situation in your day.</li>
          </ul>
        </section>
      </main>
    </AppLayout>
  );
}

function AboutPage({ profile, currentPage, onNavigate, onLogout }) {
  return (
    <AppLayout profile={profile} currentPage={currentPage} onNavigate={onNavigate} onLogout={onLogout}>
      <main className="content-card">
        <header className="page-heading compact-heading">
          <p className="eyebrow">About Gita-Fy</p>
          <h1>Timeless wisdom, thoughtfully explored</h1>
        </header>
        <div className="about-copy">
          <p>Gita-Fy is a portfolio demonstration that connects everyday feelings and challenges with selected teachings from the Bhagavad Gita.</p>
          <p>Guidance comes from predefined verses and explanations in the application. Custom problems are matched locally against keywords; the app does not generate live AI responses.</p>
          <p>This frontend-only demo stores its account profile, session, and wisdom history in your browser. It is not production authentication and does not connect to a backend.</p>
        </div>
      </main>
    </AppLayout>
  );
}

function App() {
  const [profile, setProfile] = useState(getActiveProfile);
  const [currentPage, setCurrentPage] = useState(() => {
    const requestedPage = pathPages[window.location.pathname];
    const activeProfile = getActiveProfile();
    if (!requestedPage) return activeProfile ? 'guidance' : 'login';
    if (protectedPages.has(requestedPage) && !activeProfile) return 'login';
    if (requestedPage === 'login' && activeProfile) return 'guidance';
    return requestedPage;
  });

  const navigate = (page, replace = false) => {
    const path = pagePaths[page];
    if (!path) return;
    window.history[replace ? 'replaceState' : 'pushState']({}, '', path);
    setCurrentPage(page);
  };

  useEffect(() => {
    const handlePopState = () => {
      const requestedPage = pathPages[window.location.pathname];
      if (!requestedPage) {
        navigate(profile ? 'guidance' : 'login', true);
        return;
      }
      if (protectedPages.has(requestedPage) && !profile) {
        navigate('login', true);
        return;
      }
      setCurrentPage(requestedPage);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, [profile]);

  useEffect(() => {
    if (!profile && protectedPages.has(pathPages[window.location.pathname])) {
      navigate('login', true);
    } else if (profile && (currentPage === 'login' || currentPage === 'register')) {
      navigate('guidance', true);
    } else if (window.location.pathname !== pagePaths[currentPage]) {
      navigate(currentPage, true);
    }
  }, [currentPage, profile]);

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
    onNavigate: navigate,
    onLogout: handleLogout,
  };

  switch (currentPage) {
    case 'profile':
      return <ProfilePage {...pageProps} />;
    case 'history':
      return <HistoryPage {...pageProps} />;
    case 'suggestions':
      return <SuggestionsPage {...pageProps} />;
    case 'about':
      return <AboutPage {...pageProps} />;
    default:
      return <GuidancePage {...pageProps} />;
  }
}

export default App;
