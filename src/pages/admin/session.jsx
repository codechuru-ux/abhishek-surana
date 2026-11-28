import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { setCsrfToken, SESSION_ENDED } from "../../lib/auth";
import { login, logout, me } from "../../services/admin";

/*
 * Whether the admin is signed in comes only from the server: on load (and so
 * after every refresh) GET /admin/me answers from the HttpOnly session cookie.
 * status: "checking" | "signed-in" | "signed-out" | "unreachable"
 */
const SessionContext = createContext(null);

export function SessionProvider({ children }) {
  // `notice` (in memory only) tells the sign-in page why the admin is there.
  const [state, setState] = useState({ status: "checking", admin: null, error: null, notice: "" });

  const check = useCallback(async () => {
    setState((s) => ({ ...s, status: "checking", error: null }));
    try {
      const { admin, csrfToken } = await me();
      setCsrfToken(csrfToken);
      setState({ status: "signed-in", admin, error: null });
    } catch (error) {
      setCsrfToken(null);
      setState(
        error.status === 401
          ? { status: "signed-out", admin: null, error: null }
          : { status: "unreachable", admin: null, error }
      );
    }
  }, []);

  useEffect(() => {
    // Runs once on mount; `check` only sets state after the request settles.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    check();
    const ended = () => {
      setCsrfToken(null);
      setState({ status: "signed-out", admin: null, error: null, notice: "Your session ended. Please sign in again." });
    };
    window.addEventListener(SESSION_ENDED, ended);
    return () => window.removeEventListener(SESSION_ENDED, ended);
  }, [check]);

  const signIn = useCallback(async (email, password) => {
    const { admin, csrfToken } = await login(email, password);
    setCsrfToken(csrfToken);
    setState({ status: "signed-in", admin, error: null, notice: "" });
  }, []);

  const signOut = useCallback(async () => {
    try {
      await logout();
    } finally {
      setCsrfToken(null);
      setState({ status: "signed-out", admin: null, error: null, notice: "" });
    }
  }, []);

  return (
    <SessionContext.Provider value={{ ...state, retry: check, signIn, signOut }}>
      {children}
    </SessionContext.Provider>
  );
}

export const useSession = () => useContext(SessionContext);
