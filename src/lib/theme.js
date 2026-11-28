import { getSettings } from "../services/public";

/*
 * The site-wide theme. The admin chooses it (My Account → Website theme) and it
 * applies to every visitor. localStorage("as_theme") is only a first-paint hint
 * for the inline script in index.html; the server's value always wins and
 * overwrites it.
 */
const KEY = "as_theme";
const COLORS = { light: "#f7f4ee", dark: "#0d1922" };

export function applyTheme(theme) {
  const value = theme === "dark" ? "dark" : "light";
  document.documentElement.dataset.theme = value;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", COLORS[value]);
  try {
    localStorage.setItem(KEY, value);
  } catch {
    /* storage unavailable: the theme still applies to this page */
  }
  return value;
}

/* Called once on start, for public and admin pages alike. */
export async function loadSiteTheme() {
  try {
    const settings = await getSettings();
    applyTheme(settings?.theme);
    return settings;
  } catch {
    // Unreachable API: keep the first-paint hint until the next visit.
    return null;
  }
}
