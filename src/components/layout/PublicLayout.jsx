import { useEffect } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";

/*
 * Opening an initiative changes the address to /postings/:slug/initiatives/:id
 * over the same district page; the page (and its scroll position) stays.
 */
const pageOf = (pathname) => pathname.replace(/^(\/postings\/[^/]+)\/initiatives\/[^/]+\/?$/, "$1");

export default function PublicLayout() {
  const { pathname } = useLocation();
  const page = pageOf(pathname);

  useEffect(() => {
    if (!window.location.hash) window.scrollTo(0, 0);
  }, [page]);

  return (
    // The footer itself leaves room for the phone tab bar, so its band reaches the bottom.
    <div className="flex min-h-screen flex-col">
      <span aria-hidden="true" className="scroll-progress" />
      <Header />
      <main id="main" key={page} className="page-main flex-1 animate-rise">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
