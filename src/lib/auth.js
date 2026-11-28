/*
 * The admin session itself is an HttpOnly cookie that scripts cannot read.
 * Only the CSRF token lives here, in memory: it is sent with requests that
 * change data and is fetched again from /admin/me after a page reload.
 * Nothing about the session is kept in localStorage.
 */
let csrfToken = null;

export const getCsrfToken = () => csrfToken;
export const setCsrfToken = (token) => {
  csrfToken = token || null;
};

/* Fired when the server says the session has ended (expired, or signed out elsewhere). */
export const SESSION_ENDED = "admin:session-ended";

// Earlier versions stored a bearer token here; remove any copy left in the browser.
try {
  localStorage.removeItem("adminToken");
} catch {
  /* storage unavailable */
}
