const KEY = "visitor_id";

/* randomUUID exists only on https and localhost; getRandomValues works everywhere. */
const createId = () =>
  crypto.randomUUID?.() ??
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");

let sessionId;

/* Anonymous id so a visitor's reaction can be shown and changed. */
export function visitorId() {
  try {
    let id = localStorage.getItem(KEY) || localStorage.getItem("dm_churu_visitor_id");
    if (!id) {
      id = createId();
      localStorage.setItem(KEY, id);
    }
    return id;
  } catch {
    // Storage is blocked: keep one id for this page view.
    sessionId ??= createId();
    return sessionId;
  }
}
