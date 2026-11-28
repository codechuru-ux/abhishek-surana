import { lazy, Suspense } from "react";
import { Navigate, Route, Routes, useParams } from "react-router-dom";
import PublicLayout from "./components/layout/PublicLayout";
import { PageSkeleton } from "./components/ui/States";
import Home from "./pages/Home";

const About = lazy(() => import("./pages/About"));
const Postings = lazy(() => import("./pages/Postings"));
const DistrictPage = lazy(() => import("./pages/DistrictPage"));
const Writings = lazy(() => import("./pages/Writings"));
const WritingPage = lazy(() => import("./pages/WritingPage"));
const Gallery = lazy(() => import("./pages/Gallery"));
const NotFound = lazy(() => import("./pages/NotFound"));
const AdminApp = lazy(() => import("./pages/admin/AdminApp"));

function RedirectWithSlug({ to }) {
  const { slug } = useParams();
  return <Navigate to={`${to}/${slug}`} replace />;
}

export default function App() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="postings" element={<Postings />} />
          {/* One district page; the second address opens an initiative over it. */}
          <Route path="postings/:slug" element={<DistrictPage />} />
          <Route path="postings/:slug/initiatives/:initiativeSlug" element={<DistrictPage />} />
          <Route path="writings" element={<Writings />} />
          <Route path="writings/:slug" element={<WritingPage />} />
          <Route path="gallery" element={<Gallery />} />

          {/* Old addresses keep working. */}
          <Route path="journey" element={<Navigate to="/postings" replace />} />
          <Route path="journey/:slug" element={<RedirectWithSlug to="/postings" />} />
          <Route path="initiatives" element={<Navigate to="/postings" replace />} />
          <Route path="initiatives/:slug" element={<Navigate to="/postings" replace />} />
          <Route path="blogs" element={<Navigate to="/writings" replace />} />
          <Route path="blogs/:slug" element={<RedirectWithSlug to="/writings" />} />

          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path="admin/*" element={<AdminApp />} />
      </Routes>
    </Suspense>
  );
}
