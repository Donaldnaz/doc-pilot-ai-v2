const STORAGE_KEY = 'docpilot_user_v1';
const ACCOUNTS_KEY = 'docpilot_accounts_v1';

export function isGmailAddress(email) {
  return String(email || '').trim().toLowerCase().endsWith('@gmail.com');
}

export function decodeJwtPayload(token) {
  const part = String(token || '').split('.')[1];
  if (!part) throw new Error('Invalid Google credential.');
  const padded = part.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(part.length / 4) * 4, '=');
  const json = decodeURIComponent(
    Array.from(atob(padded), (c) => `%${c.charCodeAt(0).toString(16).padStart(2, '0')}`).join('')
  );
  return JSON.parse(json);
}

/** Accept a Google profile only when the address is a verified Gmail account. */
export function acceptGmailProfile(profile) {
  const email = String(profile?.email || '').trim().toLowerCase();
  const verified = profile?.email_verified === true || profile?.email_verified === 'true';
  if (!verified || !isGmailAddress(email)) {
    return { ok: false, error: 'Use a Gmail address. Other Google accounts cannot sign in.' };
  }
  return {
    ok: true,
    user: {
      name: profile.name || email,
      email,
      picture: profile.picture || '',
    },
  };
}

/** Accept a Google ID token only when the address is a verified Gmail account. */
export function acceptGoogleCredential(credential) {
  let claims;
  try {
    claims = decodeJwtPayload(credential);
  } catch {
    return { ok: false, error: 'Google did not return a usable sign-in. Try again.' };
  }
  const email = String(claims.email || '').trim().toLowerCase();
  if (claims.email_verified !== true || !isGmailAddress(email)) {
    return { ok: false, error: 'Use a Gmail address. Other Google accounts cannot sign in.' };
  }
  return {
    ok: true,
    user: {
      name: claims.name || email,
      email,
      picture: claims.picture || '',
    },
  };
}

export function loadStoredUser() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const user = JSON.parse(raw);
    if (!user?.email || !isGmailAddress(user.email)) return null;
    return {
      name: user.name || user.email,
      email: String(user.email).toLowerCase(),
      picture: user.picture || '',
    };
  } catch {
    return null;
  }
}

export function storeUser(user) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
}

export function clearStoredUser() {
  localStorage.removeItem(STORAGE_KEY);
}

function loadAccounts() {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

/** Remember a Gmail the first time it is used. Returns true when the account is new. */
export function rememberAccount(user) {
  const accounts = loadAccounts();
  const existing = accounts[user.email];
  accounts[user.email] = {
    name: user.name,
    email: user.email,
    picture: user.picture || '',
    createdAt: existing?.createdAt || new Date().toISOString(),
  };
  localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  return !existing;
}
