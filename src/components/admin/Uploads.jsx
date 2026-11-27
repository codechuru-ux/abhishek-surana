import { useRef, useState } from "react";
import { ImagePlus, Upload, X } from "lucide-react";
import Button from "../ui/Button";
import { imageUrl, uploadFile, UPLOAD_LIMITS } from "../../lib/media";
import { useFeedback } from "./ui";

function Progress({ value }) {
  return (
    <div
      className="h-1.5 w-full overflow-hidden rounded-full bg-sunk"
      role="progressbar"
      aria-valuenow={value}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      <div className="h-full bg-navy transition-[width]" style={{ width: `${value}%` }} />
    </div>
  );
}

/* One image (cover, portrait…): upload with progress, preview, remove. */
export function ImageField({ label, hint, value, onChange, folder, ratio = "16 / 9" }) {
  const input = useRef(null);
  const [progress, setProgress] = useState(null);
  const { toast } = useFeedback();

  const pick = async (file) => {
    if (!file) return;
    setProgress(0);
    try {
      const { asset } = await uploadFile(file, { folder, onProgress: setProgress });
      onChange(asset);
    } catch (error) {
      toast(error.message, "error");
    } finally {
      setProgress(null);
      input.current.value = "";
    }
  };

  return (
    <div>
      <p className="text-sm font-semibold">{label}</p>
      {hint && <p className="text-sm text-mute">{hint}</p>}
      <div className="mt-2 flex flex-wrap items-start gap-4">
        {value ? (
          <div
            className="relative w-48 overflow-hidden rounded-md border border-line bg-sunk"
            style={{ aspectRatio: ratio }}
          >
            <img src={imageUrl(value, 400)} alt="" className="h-full w-full object-cover" />
          </div>
        ) : (
          <div
            className="flex w-48 items-center justify-center rounded-md border border-dashed border-line-strong text-mute"
            style={{ aspectRatio: ratio }}
          >
            <ImagePlus size={22} aria-hidden="true" />
          </div>
        )}
        <div className="flex flex-col gap-2">
          <input
            ref={input}
            type="file"
            accept={UPLOAD_LIMITS.image.types.join(",")}
            className="sr-only"
            onChange={(e) => pick(e.target.files[0])}
            aria-label={`Choose ${label}`}
          />
          <Button
            variant="secondary"
            size="sm"
            onClick={() => input.current.click()}
            disabled={progress !== null}
          >
            <Upload size={15} aria-hidden="true" /> {value ? "Replace" : "Upload"}
          </Button>
          {value && (
            <Button variant="ghost" size="sm" onClick={() => onChange(null)}>
              <X size={15} aria-hidden="true" /> Remove
            </Button>
          )}
          {progress !== null && (
            <div className="w-40">
              <Progress value={progress} />
            </div>
          )}
          <p className="text-xs text-mute">{UPLOAD_LIMITS.image.label}</p>
        </div>
      </div>
    </div>
  );
}

/*
 * Select several files, upload each with its own progress bar, then let the
 * admin add alt text and captions before saving them all at once.
 */
export function MultiUpload({
  folder,
  resourceType = "image",
  max = 50,
  onDone,
  buttonLabel = "Choose photos",
}) {
  const input = useRef(null);
  const [items, setItems] = useState([]);
  const [saving, setSaving] = useState(false);
  const { toast } = useFeedback();

  const pick = async (files) => {
    const list = [...files].slice(0, max).map((file) => ({
      key: `${file.name}-${file.size}-${Math.random()}`,
      file,
      progress: 0,
      asset: null,
      error: "",
      alt: "",
      caption: "",
      duration: 0,
    }));
    setItems((current) => [...current, ...list]);
    input.current.value = "";
    await Promise.all(
      list.map(async (item) => {
        const update = (patch) =>
          setItems((current) => current.map((x) => (x.key === item.key ? { ...x, ...patch } : x)));
        try {
          const { asset, duration } = await uploadFile(item.file, {
            folder,
            resourceType,
            onProgress: (progress) => update({ progress }),
          });
          update({ asset, duration, progress: 100 });
        } catch (error) {
          update({ error: error.message });
        }
      })
    );
  };

  const ready = items.filter((i) => i.asset);
  const busy = items.some((i) => !i.asset && !i.error);
  const patch = (key, value) =>
    setItems((current) => current.map((x) => (x.key === key ? { ...x, ...value } : x)));

  const save = async () => {
    setSaving(true);
    try {
      await onDone(
        ready.map(({ asset, alt, caption, duration, file }) => ({
          asset,
          alt,
          caption,
          duration,
          name: file.name,
        }))
      );
      setItems([]);
    } catch (error) {
      toast(error.message, "error");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="rounded-lg border border-dashed border-line-strong p-4">
      <input
        ref={input}
        type="file"
        multiple={max > 1}
        accept={UPLOAD_LIMITS[resourceType].types.join(",")}
        className="sr-only"
        onChange={(e) => pick(e.target.files)}
        aria-label={buttonLabel}
      />
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="secondary" onClick={() => input.current.click()}>
          <Upload size={16} aria-hidden="true" /> {buttonLabel}
        </Button>
        <span className="text-sm text-mute">{UPLOAD_LIMITS[resourceType].label}</span>
      </div>

      {items.length > 0 && (
        <ul className="mt-4 space-y-3">
          {items.map((item) => (
            <li
              key={item.key}
              className="grid gap-3 rounded-md border border-line bg-surface p-3 sm:grid-cols-[6rem_minmax(0,1fr)_auto]"
            >
              <div className="aspect-[4/3] w-24 overflow-hidden rounded-sm bg-sunk">
                {item.asset && resourceType === "image" && (
                  <img src={imageUrl(item.asset, 200)} alt="" className="h-full w-full object-cover" />
                )}
              </div>
              <div className="min-w-0 space-y-2">
                <p className="truncate text-sm font-semibold">{item.file.name}</p>
                {item.error ? (
                  <p className="text-sm text-danger">{item.error}</p>
                ) : !item.asset ? (
                  <Progress value={item.progress} />
                ) : (
                  resourceType === "image" && (
                    <div className="grid gap-2 sm:grid-cols-2">
                      <input
                        aria-label={`Alt text for ${item.file.name}`}
                        placeholder="Alt text: what the photo shows"
                        value={item.alt}
                        onChange={(e) => patch(item.key, { alt: e.target.value })}
                        className={`${"w-full rounded-md border border-line-strong bg-surface px-3 py-2 text-sm"}`}
                      />
                      <input
                        aria-label={`Caption for ${item.file.name}`}
                        placeholder="Caption (optional)"
                        value={item.caption}
                        onChange={(e) => patch(item.key, { caption: e.target.value })}
                        className="w-full rounded-md border border-line-strong bg-surface px-3 py-2 text-sm"
                      />
                    </div>
                  )
                )}
              </div>
              <button
                type="button"
                onClick={() => setItems((c) => c.filter((x) => x.key !== item.key))}
                aria-label={`Remove ${item.file.name}`}
                className="flex size-10 items-center justify-center self-start rounded-md text-mute hover:bg-sunk"
              >
                <X size={16} />
              </button>
            </li>
          ))}
        </ul>
      )}

      {ready.length > 0 && (
        <div className="mt-4">
          <Button onClick={save} disabled={busy || saving}>
            {busy
              ? "Uploading…"
              : `Add ${ready.length} ${resourceType === "image" ? (ready.length === 1 ? "photo" : "photos") : ready.length === 1 ? "file" : "files"}`}
          </Button>
        </div>
      )}
    </div>
  );
}
