const KEY = "adminToken";

const safe = (fn, fallback = null) => {
  try {
    return fn();
  } catch {
    return fallback;
  }
};

export const getToken = () => safe(() => localStorage.getItem(KEY));
export const setToken = (token) => safe(() => localStorage.setItem(KEY, token));
export const clearToken = () => safe(() => localStorage.removeItem(KEY));
export const isAdmin = () => Boolean(getToken());
