const AUTH_STORAGE_KEY = 'cra.auth.session';

function getStorage(store) {
  return typeof window === 'undefined' ? null : window[store];
}

function readAuthFromStorage(storage) {
  if (!storage) {
    return null;
  }

  const rawValue = storage.getItem(AUTH_STORAGE_KEY);
  if (!rawValue) {
    return null;
  }

  try {
    return JSON.parse(rawValue);
  } catch {
    storage.removeItem(AUTH_STORAGE_KEY);
    return null;
  }
}

export function getStoredAuth() {
  return readAuthFromStorage(getStorage('localStorage')) || readAuthFromStorage(getStorage('sessionStorage'));
}

export function getStoredToken() {
  return getStoredAuth()?.accessToken || null;
}

export function saveAuthSession(authData, rememberMe = true) {
  const storage = getStorage(rememberMe ? 'localStorage' : 'sessionStorage');
  if (!storage) {
    return;
  }

  storage.setItem(AUTH_STORAGE_KEY, JSON.stringify(authData));
}

export function clearAuthSession() {
  const localStorageRef = getStorage('localStorage');
  const sessionStorageRef = getStorage('sessionStorage');

  localStorageRef?.removeItem(AUTH_STORAGE_KEY);
  sessionStorageRef?.removeItem(AUTH_STORAGE_KEY);
}