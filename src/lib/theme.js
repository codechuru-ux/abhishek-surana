import { useState } from "react";

/* Light is the default; the reader's choice is remembered on this device. */
const KEY = "as_theme";

const stored = () => {
  try {
    return localStorage.getItem(KEY) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
};

export function useTheme() {
  const [theme, setTheme] = useState(() => document.documentElement.dataset.theme || stored());

  const toggle = () => {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = next;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute("content", next === "dark" ? "#0d1922" : "#f7f4ee");
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* storage unavailable: the choice lasts for this page only */
    }
    setTheme(next);
  };

  return [theme, toggle];
}
