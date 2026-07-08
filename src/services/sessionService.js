const SESSION_KEY = "auth_session";
const SESSION_EVENT = "auth-session-changed";
let cachedRawSession = null;
let cachedParsedSession = null;

function emitSessionChange() {
  window.dispatchEvent(new Event(SESSION_EVENT));
}

export function setSession(sessionData) {
  if (!sessionData || typeof sessionData !== "object") return;
  sessionStorage.setItem(SESSION_KEY, JSON.stringify(sessionData));
  emitSessionChange();
}

export function getSession() {
  const rawSession = sessionStorage.getItem(SESSION_KEY);
  if (!rawSession) return null;

  if (rawSession === cachedRawSession) {
    return cachedParsedSession;
  }

  try {
    cachedRawSession = rawSession;
    cachedParsedSession = JSON.parse(rawSession);
    return cachedParsedSession;
  } catch (error) {
    console.error("Invalid session payload in storage:", error);
    clearSession();
    return null;
  }
}

export function getSessionUser() {
  const session = getSession();
  if (!session) return null;
  return session.user || null;
}

export function getSessionToken() {
  const session = getSession();
  if (!session) return null;
  return session.token || null;
}

export function hasSession() {
  return Boolean(getSession());
}

export function clearSession() {
  sessionStorage.removeItem(SESSION_KEY);
  cachedRawSession = null;
  cachedParsedSession = null;
  emitSessionChange();
}

export function subscribeToSessionChanges(callback) {
  window.addEventListener(SESSION_EVENT, callback);
  window.addEventListener("storage", callback);

  return () => {
    window.removeEventListener(SESSION_EVENT, callback);
    window.removeEventListener("storage", callback);
  };
}

export function getSessionAuthSnapshot() {
  return hasSession();
}

export function getSessionUserSnapshot() {
  return getSessionUser();
}
