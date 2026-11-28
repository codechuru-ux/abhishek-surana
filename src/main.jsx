import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import App from "./App";
import { loadSiteTheme } from "./lib/theme";
// Fonts are imported here, not in index.css: Tailwind inlines CSS imports and breaks their file paths.
import "@fontsource-variable/plus-jakarta-sans/wght.css";
import "@fontsource-variable/source-sans-3/wght.css";
import "@fontsource/noto-sans-devanagari/devanagari-400.css";
import "@fontsource/noto-sans-devanagari/devanagari-600.css";
import "./index.css";

// The site-wide theme the admin chose (public and admin pages alike).
loadSiteTheme();

// A data router is needed for the admin's "unsaved changes" guard (useBlocker).
const router = createBrowserRouter([{ path: "*", Component: App }]);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
);
