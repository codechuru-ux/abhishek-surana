import { Navigate, useParams } from "react-router-dom";
import { PageSkeleton } from "../components/ui/States";
import NotFound from "./NotFound";
import useFetch from "../lib/useFetch";
import { locateLegacyInitiative } from "../services/public";

/* Old /initiatives/:slug links move to the initiative's page inside its posting. */
export default function LegacyInitiative() {
  const { slug } = useParams();
  const { data, loading, error } = useFetch(() => locateLegacyInitiative(slug), [slug]);
  if (loading) return <PageSkeleton />;
  if (error || !data) return <NotFound />;
  return <Navigate to={`/postings/${data.postingSlug}/initiatives/${data.slug}`} replace />;
}
