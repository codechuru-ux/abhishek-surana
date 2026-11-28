import { useEffect, useId, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  ImageOff,
  ImagePlus,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  Upload,
} from "lucide-react";
import Img from "../ui/Img";
import Button from "../ui/Button";
import { Skeleton } from "../ui/States";
import { IMAGE_ACCEPT, checkImage } from "../../lib/media";
import { formatBytes } from "../../lib/format";
import useDebounced from "../../lib/useDebounced";

/* Server field errors ([{ field, message }]) as { field: message }. */
export const errorMap = (error) =>
  Object.fromEntries((error?.fields || []).map(({ field, message }) => [field, message]));

/*
 * A readable message for a failed save. The server's own message comes first: it
 * is written for the admin and says which upload problem happened (too large, not
 * an image, storage not set up, timed out, …). These are fallbacks for answers
 * without one.
 */
const FALLBACKS = {
  413: "The image is larger than 10 MB. Choose a smaller one.",
  415: "Choose a JPEG, PNG, WebP, AVIF or GIF image.",
  429: "Too many requests. Please wait a moment and try again.",
  502: "The image could not be uploaded. Please try again.",
  503: "The server cannot store images right now. Please try again later.",
  504: "The image upload took too long. Please try again.",
};
export function saveMessage(error) {
  return error?.message || FALLBACKS[error?.status] || "Something went wrong. Please try again.";
}

/* Moves focus to the first field marked invalid inside `root`. */
export function focusFirstInvalid(root) {
  requestAnimationFrame(() => root?.querySelector('[aria-invalid="true"]')?.focus());
}

/* "Create Update" / "Add Posting": icon only on small screens, icon and text from sm up. */
export function CreateButton({ to, label, icon: Icon = Plus }) {
  return (
    <Button to={to} aria-label={label} className="px-3 sm:px-4">
      <Icon size={17} aria-hidden="true" />
      <span className="hidden sm:inline">{label}</span>
    </Button>
  );
}

/* A search box that reports what was typed once typing pauses (300 ms). */
export function SearchBox({ value, onChange, label, placeholder }) {
  const [text, setText] = useState(value || "");
  const settled = useDebounced(text.trim());
  // Reports only when the settled text changes, not when the parent re-renders.
  useEffect(() => {
    if (settled !== (value || "")) onChange(settled);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [settled]);
  return (
    <label className="relative block w-full sm:max-w-sm">
      <span className="sr-only">{label}</span>
      <Search
        size={17}
        aria-hidden="true"
        className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-mute"
      />
      <input
        type="search"
        value={text}
        maxLength={100}
        onChange={(e) => setText(e.target.value)}
        placeholder={placeholder || label}
        className="w-full rounded-md border border-line-strong bg-surface py-2.5 pl-10 pr-3 text-base text-ink placeholder:text-mute focus:border-navy"
      />
    </label>
  );
}

/* Previous / next with "Page 2 of 5", from the API's meta. */
export function Pagination({ meta, onPage }) {
  if (!meta || meta.totalPages <= 1) return null;
  return (
    <nav aria-label="Pages" className="mt-6 flex items-center justify-between gap-3 text-sm">
      <Button variant="secondary" size="sm" disabled={meta.page <= 1} onClick={() => onPage(meta.page - 1)}>
        <ChevronLeft size={16} aria-hidden="true" /> Previous
      </Button>
      <span className="text-slate">
        Page {meta.page} of {meta.totalPages} · {meta.total} in all
      </span>
      <Button
        variant="secondary"
        size="sm"
        disabled={meta.page >= meta.totalPages}
        onClick={() => onPage(meta.page + 1)}
      >
        Next <ChevronRight size={16} aria-hidden="true" />
      </Button>
    </nav>
  );
}

/* One button per district (no "All"); a sideways-scrolling row on phones. */
export function DistrictSelector({ districts, value, onChange }) {
  return (
    <div
      role="group"
      aria-label="District"
      className="-mx-4 overflow-x-auto px-4 sm:mx-0 sm:px-0 [scrollbar-width:none]"
    >
      <div className="flex w-max gap-2 sm:w-auto sm:flex-wrap">
        {districts.map((d) => (
          <button
            key={d.id}
            type="button"
            aria-pressed={d.id === value}
            onClick={() => onChange(d.id)}
            className={`inline-flex min-h-10 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors ${d.id === value ? "border-navy bg-navy text-on-navy" : "border-line-strong bg-surface text-slate hover:text-ink"}`}
          >
            {d.name}
            {d.isCurrent && (
              <span
                className={`text-[0.625rem] font-bold uppercase tracking-wider ${d.id === value ? "text-brass" : "text-brass-ink"}`}
              >
                Current
              </span>
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

export function ListSkeleton({ rows = 4, grid = false }) {
  return (
    <div
      className={grid ? "grid gap-4 sm:grid-cols-2 lg:grid-cols-3" : "space-y-3"}
      role="status"
      aria-label="Loading"
    >
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} className={grid ? "h-56" : "h-20"} />
      ))}
    </div>
  );
}

/* A small image, or a neutral placeholder. */
export function Thumb({ image, className = "size-16" }) {
  return image ? (
    <Img
      image={image}
      alt=""
      ratio="1 / 1"
      width={200}
      sizes="4rem"
      className={`shrink-0 rounded-md ${className}`}
    />
  ) : (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-md bg-sunk text-mute ${className}`}
    >
      <ImagePlus size={18} />
    </span>
  );
}

/*
 * A temporary address for the chosen file, for its preview. It is made when the
 * file is chosen (in the event, not during rendering) and revoked when another
 * file replaces it, when it is removed, and when the picker goes away. (Before,
 * it was made in useMemo and revoked in an effect cleanup; React's development
 * double effects revoked it right after it was made, so the preview was empty.)
 */
function useObjectUrl() {
  const [preview, setPreview] = useState(null);
  const latest = useRef(null);
  const set = (file) => {
    if (latest.current) URL.revokeObjectURL(latest.current.url);
    latest.current = file ? { file, url: URL.createObjectURL(file) } : null;
    setPreview(latest.current);
  };
  useEffect(
    () => () => {
      if (latest.current) URL.revokeObjectURL(latest.current.url);
      latest.current = null;
    },
    []
  );
  return [preview, set];
}

/* An image that turns into a quiet placeholder when it cannot be loaded. */
function PreviewImage({ src, alt, className }) {
  const [broken, setBroken] = useState(false);
  if (!src) return <span aria-hidden="true" className={`block bg-sunk ${className}`} />;
  return broken ? (
    <span
      role={alt ? "img" : undefined}
      aria-label={alt || undefined}
      className={`flex items-center justify-center bg-sunk text-mute ${className}`}
    >
      <ImageOff size={18} aria-hidden="true" />
    </span>
  ) : (
    <img src={src} alt={alt} onError={() => setBroken(true)} className={`object-cover ${className}`} />
  );
}

/*
 * Choose an image: drop zone or button, preview, file name and size, type and
 * size checks before upload, upload progress then "Processing…". On edit it
 * shows the current image with Replace (and Remove when `onRemove` is given).
 */
export function ImagePicker({
  label,
  hint,
  required,
  current,
  file,
  onFile,
  removed,
  onRemove,
  onRestore,
  error,
  progress,
}) {
  const id = useId();
  const input = useRef(null);
  const [problem, setProblem] = useState("");
  const [over, setOver] = useState(false);
  const [chosen, setChosen] = useObjectUrl();
  // The preview belongs to the file the form holds; nothing is shown for any other.
  const preview = file && chosen?.file === file ? chosen.url : null;
  const pick = (next) => {
    setChosen(next);
    onFile(next);
  };

  const choose = (picked) => {
    if (!picked) return;
    const message = checkImage(picked);
    setProblem(message);
    if (!message) pick(picked);
  };

  const shown = file ? preview : !removed ? current?.url : null;
  const message = problem || error;
  const helpId = `${id}-help`;
  const replacing = Boolean(file && current && !removed);

  return (
    <div>
      <p className="flex items-baseline gap-1 text-sm font-semibold text-ink">
        <label htmlFor={id}>{label}</label>
        {required ? (
          <span className="text-danger" aria-hidden="true">
            *
          </span>
        ) : (
          <span className="ml-1 text-xs font-medium text-mute">Optional</span>
        )}
      </p>
      <input
        ref={input}
        id={id}
        type="file"
        accept={IMAGE_ACCEPT}
        className="sr-only"
        aria-invalid={message ? true : undefined}
        aria-describedby={helpId}
        onChange={(e) => {
          choose(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      {shown ? (
        <div
          className={`mt-1.5 flex flex-wrap items-start gap-4 rounded-lg border p-3 ${file ? "border-navy/50 bg-navy-soft/40" : "border-line bg-surface"}`}
        >
          <div className="relative">
            {/* key: a new address is a new image, so a previous error state never sticks. */}
            <PreviewImage
              key={shown}
              src={shown}
              alt={file ? "Preview of the chosen image" : "The current image"}
              className="h-32 w-48 rounded-md"
            />
            <span
              className={`absolute left-2 top-2 rounded-sm px-1.5 py-0.5 text-[0.6875rem] font-bold uppercase tracking-wider ${file ? "bg-navy text-on-navy" : "bg-surface/90 text-slate"}`}
            >
              {file ? "New image" : "Current image"}
            </span>
          </div>
          <div className="min-w-0 flex-1 text-sm">
            {file ? (
              <>
                <p className="truncate font-semibold text-ink">{file.name}</p>
                <p className="text-mute">{formatBytes(file.size)} · not uploaded yet</p>
                {replacing && (
                  <p className="mt-2 flex items-center gap-2 text-slate">
                    <PreviewImage src={current.url} alt="" className="size-8 rounded-sm opacity-70" />
                    Replaces the current image when you save.
                  </p>
                )}
              </>
            ) : (
              <p className="text-slate">
                Saved image. It stays unless you replace{onRemove ? " or remove" : ""} it.
              </p>
            )}
            <div className="mt-3 flex flex-wrap gap-2">
              <Button variant="secondary" size="sm" onClick={() => input.current?.click()}>
                <Upload size={15} aria-hidden="true" /> {file ? "Choose another" : "Replace"}
              </Button>
              {file ? (
                <Button variant="secondary" size="sm" onClick={() => pick(null)}>
                  {current && !removed ? (
                    <>
                      <RotateCcw size={15} aria-hidden="true" /> Keep current image
                    </>
                  ) : (
                    <>
                      <Trash2 size={15} aria-hidden="true" /> Remove
                    </>
                  )}
                </Button>
              ) : (
                onRemove &&
                current && (
                  <Button variant="danger" size="sm" onClick={onRemove}>
                    <Trash2 size={15} aria-hidden="true" /> Remove
                  </Button>
                )
              )}
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => input.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setOver(true);
          }}
          onDragLeave={() => setOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setOver(false);
            choose(e.dataTransfer.files?.[0]);
          }}
          className={`mt-1.5 flex w-full flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed px-4 py-8 text-center text-sm transition-colors ${over ? "border-navy bg-navy-soft" : message ? "border-danger/60" : "border-line-strong hover:border-navy"}`}
        >
          <ImagePlus size={22} aria-hidden="true" className="text-mute" />
          <span className="font-semibold text-ink">Choose an image or drop it here</span>
          <span className="text-mute">JPEG, PNG, WebP, AVIF or GIF, up to 10 MB</span>
        </button>
      )}
      {removed && current && !file && onRestore && (
        <p className="mt-2 text-sm text-slate">
          The image will be removed when you save.{" "}
          <button type="button" onClick={onRestore} className="font-semibold text-navy underline">
            Keep it
          </button>
        </p>
      )}
      {progress !== null && progress !== undefined && (
        <div className="mt-3" role="status" aria-live="polite">
          <div className="h-2 overflow-hidden rounded-full bg-sunk">
            <div
              className="h-full rounded-full bg-navy transition-[width] duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="mt-1 text-xs text-slate">
            {progress < 100 ? `Uploading… ${progress}%` : "Processing…"}
          </p>
        </div>
      )}
      <p id={helpId} className={`mt-1.5 text-sm ${message ? "text-danger" : "text-mute"}`}>
        {message || hint}
      </p>
    </div>
  );
}

/* A link back to a list. */
export function BackLink({ to, children }) {
  return (
    <Link
      to={to}
      className="mb-2 inline-flex min-h-9 items-center gap-1 text-sm font-semibold text-slate no-underline hover:text-ink"
    >
      <ChevronLeft size={16} aria-hidden="true" /> {children}
    </Link>
  );
}
