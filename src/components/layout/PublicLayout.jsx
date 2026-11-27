import { useEffect, useRef } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import { SiteContext } from "./SiteContext";
import useFetch from "../../lib/useFetch";
import { getSite } from "../../services/public";

/* Shown until the API answers (and if it cannot be reached), so the page is never an empty frame. */
const OFFLINE_SITE = {
  settings: { officerName: "Abhishek Surana", displayName: "Abhishek Surana, IAS" },
  currentPosting: null,
  postings: [],
  articles: [],
};

/* The last site data this browser saw, so pages appear at once while the API wakes up. */
const CACHE_KEY = "as_site_v1";
const readCache = () => {
  try {
    const site = JSON.parse(localStorage.getItem(CACHE_KEY));
    return site?.settings?.officerName && Array.isArray(site.postings) ? site : null;
  } catch {
    return null;
  }
};
const cached = readCache();

export default function PublicLayout() {
  const { pathname } = useLocation();
  const { data } = useFetch(getSite, []);

  useEffect(() => {
    if (!data) return;
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify(data));
    } catch {
      /* storage full or blocked: the page still works */
    }
  }, [data]);

  useEffect(() => {
    if (!window.location.hash) window.scrollTo(0, 0);
  }, [pathname]);

  /* Main reaches down underneath the footer (see .page-main), so a page's sticky
     bar stays pinned until the very end of the page. The footer's height, with
     its top margin, is kept in --footer-h as it changes. */
  const shell = useRef(null);
  const footer = useRef(null);
  useEffect(() => {
    const box = footer.current?.firstElementChild;
    if (!box || !shell.current) return undefined;
    const measure = () =>
      shell.current?.style.setProperty(
        "--footer-h",
        `${box.offsetHeight + parseFloat(getComputedStyle(box).marginTop || 0)}px`
      );
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  return (
    <SiteContext.Provider value={data || cached || OFFLINE_SITE}>
      {/* The footer itself leaves room for the phone tab bar, so its band reaches the bottom. */}
      <div ref={shell} className="flex min-h-screen flex-col">
        <span aria-hidden="true" className="scroll-progress" />
        <Header />
        <main id="main" key={pathname} className="page-main flex-1 animate-rise">
          <Outlet />
        </main>
        <div ref={footer} className="contents">
          <Footer />
        </div>
      </div>
    </SiteContext.Provider>
  );
}
