export const DEMO_CREDENTIALS = {
  email: 'demo@gitafy.app',
  password: 'GitaFy@123',
};

const profilesKey = 'gitafy:profiles';
const sessionKey = 'gitafy:session';
const historyKey = (email) => `gitafy:history:${encodeURIComponent(email.toLowerCase())}`;

function readProfiles() {
  const profiles = JSON.parse(localStorage.getItem(profilesKey) || '{}');
  if (!profiles || typeof profiles !== 'object' || Array.isArray(profiles)) {
    throw new Error('Stored demo profiles are not in a valid format.');
  }
  return profiles;
}

function saveSession(profile, remember = true) {
  const value = JSON.stringify({ email: profile.email.toLowerCase() });
  if (remember) {
    localStorage.setItem(sessionKey, value);
    sessionStorage.removeItem(sessionKey);
  } else {
    sessionStorage.setItem(sessionKey, value);
    localStorage.removeItem(sessionKey);
  }
}

function readSession() {
  const value = localStorage.getItem(sessionKey) || sessionStorage.getItem(sessionKey);
  const session = JSON.parse(value || 'null');
  return session && typeof session.email === 'string' ? session : null;
}

export function getActiveProfile() {
  const session = readSession();
  if (!session) return null;
  return readProfiles()[session.email.toLowerCase()] || null;
}

export function authenticateDemoUser(email, password, remember = true) {
  const normalizedEmail = email.trim().toLowerCase();
  const profiles = readProfiles();
  let profile = profiles[normalizedEmail];

  if (normalizedEmail === DEMO_CREDENTIALS.email && password === DEMO_CREDENTIALS.password) {
    profile = profile || {
      username: 'Demo User',
      email: DEMO_CREDENTIALS.email,
      createdAt: new Date().toISOString(),
    };
    profiles[normalizedEmail] = profile;
    localStorage.setItem(profilesKey, JSON.stringify(profiles));
    saveSession(profile, remember);
    return profile;
  }

  if (!profile || profile.password !== password) return null;
  saveSession(profile, remember);
  return profile;
}

export function registerDemoProfile({ username, email, password }) {
  const normalizedEmail = email.trim().toLowerCase();
  if (normalizedEmail === DEMO_CREDENTIALS.email) {
    return { error: 'This email is reserved for the predefined demo account.' };
  }

  const profiles = readProfiles();
  if (profiles[normalizedEmail]) {
    return { error: 'A demo profile with this email already exists in this browser.' };
  }

  const profile = {
    username: username.trim(),
    email: normalizedEmail,
    password,
    createdAt: new Date().toISOString(),
  };
  profiles[normalizedEmail] = profile;
  localStorage.setItem(profilesKey, JSON.stringify(profiles));
  saveSession(profile);
  return { profile };
}

export function logoutDemoAccount() {
  localStorage.removeItem(sessionKey);
  sessionStorage.removeItem(sessionKey);
}

export function getWisdomHistory(email) {
  return JSON.parse(localStorage.getItem(historyKey(email)) || '[]');
}

export function saveWisdomHistoryEntry(email, entry) {
  const history = getWisdomHistory(email);
  const updatedHistory = [entry, ...history];
  localStorage.setItem(historyKey(email), JSON.stringify(updatedHistory));
  return updatedHistory;
}

export function clearWisdomHistory(email) {
  localStorage.removeItem(historyKey(email));
}
