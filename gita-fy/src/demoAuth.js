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

function readSession() {
  const session = JSON.parse(localStorage.getItem(sessionKey) || 'null');
  if (!session || typeof session.email !== 'string') return null;
  return session;
}

function saveSession(profile) {
  localStorage.setItem(sessionKey, JSON.stringify({ email: profile.email.toLowerCase() }));
}

export function getActiveProfile() {
  const session = readSession();
  if (!session) return null;
  const profiles = readProfiles();
  return profiles[session.email.toLowerCase()] || null;
}

export function authenticateDemoUser(email, password) {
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
    saveSession(profile);
    return profile;
  }

  if (!profile || profile.password !== password) return null;
  saveSession(profile);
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
