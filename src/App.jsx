import { lazy, Suspense } from "react";
import { Navigate, Route, Routes, useLocation, useParams } from "react-router-dom";
import PublicLayout from "./components/layout/PublicLayout";
import { PageSkeleton } from "./components/ui/States";
import Home from "./pages/Home";
import { postingBySlug } from "./data/postings";
import { isPreview } from "./services/public";

const About = lazy(() => import("./pages/About"));
const Postings = lazy(() => import("./pages/Postings"));
const DistrictPage = lazy(() => import("./pages/DistrictPage"));
const PostingPage = lazy(() => import("./pages/PostingPage"));
const InitiativePage = lazy(() => import("./pages/InitiativePage"));
const Writings = lazy(() => import("./pages/Writings"));
const WritingPage = lazy(() => import("./pages/WritingPage"));
const Gallery = lazy(() => import("./pages/Gallery"));
const LegacyInitiative = lazy(() => import("./pages/LegacyInitiative"));
const NotFound = lazy(() => import("./pages/NotFound"));
const AdminApp = lazy(() => import("./pages/admin/AdminApp"));

function RedirectWithSlug({ to }) {
  const { slug } = useParams();
  return <Navigate to={`${to}/${slug}`} replace />;
}

/*
 * Postings are hardcoded (src/data/postings.js) and shown by DistrictPage; an
 * initiative link opens that initiative over its district page. The API-driven
 * pages remain for the admin's ?preview links and for any posting the admin adds
 * that is not in the data file yet.
 */
function PostingRoute() {
  const { slug, initiativeSlug } = useParams();
  const { search } = useLocation();
  const posting = !isPreview(search) && postingBySlug(slug);
  const known = posting && (!initiativeSlug || posting.initiatives.some((i) => i.slug === initiativeSlug));
  if (known) return <DistrictPage key={slug} posting={posting} initiativeSlug={initiativeSlug} />;
  return initiativeSlug ? <InitiativePage /> : <PostingPage />;
}

export default function App() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="postings" element={<Postings />} />
          <Route path="postings/:slug" element={<PostingRoute />} />
          <Route path="postings/:slug/initiatives/:initiativeSlug" element={<PostingRoute />} />
          <Route path="writings" element={<Writings />} />
          <Route path="writings/:slug" element={<WritingPage />} />
          <Route path="gallery" element={<Gallery />} />

          {/* Old addresses keep working. */}
          <Route path="journey" element={<Navigate to="/postings" replace />} />
          <Route path="journey/:slug" element={<RedirectWithSlug to="/postings" />} />
          <Route path="initiatives" element={<Navigate to="/postings" replace />} />
          <Route path="initiatives/:slug" element={<LegacyInitiative />} />
          <Route path="blogs" element={<Navigate to="/writings" replace />} />
          <Route path="blogs/:slug" element={<RedirectWithSlug to="/writings" />} />

          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path="admin/*" element={<AdminApp />} />
      </Routes>
    </Suspense>
  );
}
