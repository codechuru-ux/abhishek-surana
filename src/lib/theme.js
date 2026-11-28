import { createContext, createElement, useContext, useEffect, useState } from "react";
import { getSettings } from "../services/public";

/*
 * Two independent themes, "light" or "dark", that never touch each other:
 *
 * - The public website: each visitor's own choice, from the toggle in the main
 *   navbar, remembered on this device in localStorage("as_theme"). Light is the
 *   default. The inline script in index.html applies it before first paint.
 * - The admin panel: the Super Admin's choice from My Account, saved on the server
 *   (PATCH /admin/settings, read back with GET /settings). It is shown only while
 *   the admin panel is open and is never written to the visitor's preference.
 *
 * Both paint the same <html data-theme>, so the admin panel takes it over while it
 * is mounted and hands it back to the visitor's theme when it closes.
 */
const KEY = "as_theme";
const COLORS = { light: "#f7f4ee", dark: "#0d1922" };
const valid = (theme) => (theme === "dark" ? "dark" : "light");

/* Shows a theme on the page (no saving). */
function paint(theme) {
  const value = valid(theme);
  document.documentElement.dataset.theme = value;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", COLORS[value]);
  return value;
}

/* ---------------- Public website ---------------- */

/* The visitor's saved theme on this device. */
export function publicTheme() {
  try {
    return valid(localStorage.getItem(KEY));
  } catch {
    return "light";
  }
}

/* [theme, toggle] for the main navbar's switch: applies at once and is remembered. */
export function usePublicTheme() {
  const [theme, setTheme] = useState(publicTheme);
  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark";
    paint(next);
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* storage unavailable: the choice lasts for this page only */
    }
    setTheme(next);
  };
  return [theme, toggle];
}

/* ---------------- Admin panel ---------------- */

const AdminThemeContext = createContext(null);

/*
 * Wraps the admin panel. Loads the admin's saved theme, paints it while the panel
 * is open, and restores the visitor's theme when the panel closes.
 */
export function AdminThemeProvider({ children }) {
  const [theme, setTheme] = useState(null);

  useEffect(() => {
    let active = true;
    getSettings()
      .then((settings) => active && setTheme((current) => current ?? valid(settings?.theme)))
      .catch(() => active && setTheme((current) => current ?? "light"));
    return () => {
      active = false;
    };
  }, []);

  // Until the saved value arrives the panel shows light, never the visitor's theme.
  useEffect(() => {
    paint(theme ?? "light");
  }, [theme]);
  useEffect(() => () => paint(publicTheme()), []);

  return createElement(AdminThemeContext.Provider, { value: { theme: theme ?? "light", loading: theme === null, setTheme } }, children);
}

/* { theme, loading, setTheme } of the admin panel (setTheme only shows it; saving is the caller's). */
export const useAdminTheme = () => useContext(AdminThemeContext);
