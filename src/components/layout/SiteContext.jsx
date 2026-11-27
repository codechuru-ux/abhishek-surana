import { createContext, useContext } from "react";

export const SiteContext = createContext(null);

/* Public site settings, postings and sidebar articles (from GET /api/site). */
export const useSite = () => useContext(SiteContext);
