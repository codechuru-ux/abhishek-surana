import Seo from "../components/ui/Seo";
import Button from "../components/ui/Button";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-read px-4 py-24 text-center">
      <Seo title="Page not found" noindex />
      <p className="eyebrow">404</p>
      <h1 className="mt-2 text-3xl">This page could not be found</h1>
      <p className="mt-3 text-slate">The address may have changed, or the page may no longer be public.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button to="/">Go to the home page</Button>
        <Button to="/postings" variant="secondary">
          See postings
        </Button>
      </div>
    </div>
  );
}
