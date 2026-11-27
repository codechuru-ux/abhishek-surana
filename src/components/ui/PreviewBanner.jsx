export default function PreviewBanner({ status }) {
  return (
    <div
      role="status"
      className="border-b border-brass/40 bg-brass-soft px-4 py-2 text-center text-sm text-brass-ink"
    >
      Preview, visible only to you{status === "draft" ? " (this is a draft and is not public)" : ""}.
    </div>
  );
}
