const TOKEN_KEY = "calendra.demo.token";
const SESSION_EXPIRED_EVENT = "calendra:session-expired";

export function getSessionToken() {
  return window.sessionStorage.getItem(TOKEN_KEY);
}

export function setSessionToken(token: string | null) {
  if (token) {
    window.sessionStorage.setItem(TOKEN_KEY, token);
  } else {
    window.sessionStorage.removeItem(TOKEN_KEY);
  }
}

export function expireSession() {
  setSessionToken(null);
  window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
}

export function onSessionExpired(listener: () => void) {
  window.addEventListener(SESSION_EXPIRED_EVENT, listener);
  return () => window.removeEventListener(SESSION_EXPIRED_EVENT, listener);
}
