import { useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AlertCircle, LoaderCircle } from "lucide-react";
import Button from "../ui/Button";
import { Card, TextArea, TextInput, Toggle, useFeedback } from "./ui";
import { ImagePicker, errorMap, focusFirstInvalid, saveMessage } from "./kit";
import useUnsavedChanges from "./useUnsavedChanges";

const isUrl = (value) => /^https?:\/\/\S+$/i.test(value);

/* The starting values of the fields: the record's (when editing) or empty. */
const valuesOf = (fields, record) =>
  Object.fromEntries(fields.map((f) => [f.name, record?.[f.name] ?? (f.type === "switch" ? false : "")]));

/* What is wrong with one field's value, or "" when it is fine. */
function problemOf(field, value) {
  if (field.type === "switch") return "";
  const text = String(value || "").trim();
  if (field.required && !text) return `Enter ${field.label.toLowerCase()}.`;
  if (field.max && String(value || "").length > field.max) return `Use at most ${field.max} characters.`;
  if (field.type === "url" && text && !isUrl(text))
    return "Enter a full address starting with http:// or https://";
  return "";
}

/*
 * One create/edit form for posts, postings, photos and initiatives.
 *
 * fields: [{ name, label, type: "text" | "textarea" | "url" | "switch", required, max, hint, rows }]
 * image:  { label, hint, required, removable } (or null when there is no image)
 * record: the item being edited, or null to create one
 * save({ fields, file, onUploadProgress }) sends the request and returns the saved item;
 *   on create `fields` holds every value, on edit only what changed (with
 *   removeImage: "true" when the image is to be removed). The image is sent only
 *   when a new one was chosen.
 * done(saved) runs after the server confirmed the save (toast, navigation).
 * cancelTo: where Cancel goes (the list).
 *
 * Each field is checked as the admin leaves it; the submit button stays disabled
 * while a required field is empty or a value is invalid, and says what is missing.
 */
export default function ContentForm({
  fields,
  image,
  record,
  save,
  done,
  cancelTo,
  submitLabel,
  savedMessage,
  before,
}) {
  const { toast } = useFeedback();
  const navigate = useNavigate();
  const form = useRef(null);
  const sending = useRef(false);
  const initial = useMemo(() => valuesOf(fields, record), [fields, record]);
  const [values, setValues] = useState(initial);
  const [file, setFile] = useState(null);
  const [removed, setRemoved] = useState(false);
  const [touched, setTouched] = useState({});
  const [serverErrors, setServerErrors] = useState({});
  const [alert, setAlert] = useState("");
  const [progress, setProgress] = useState(null);
  const [saving, setSaving] = useState(false);

  const editing = Boolean(record);
  const existingImage = record?.image ?? record?.heroImage ?? null;
  const changed = Object.fromEntries(Object.entries(values).filter(([key, value]) => value !== initial[key]));
  const dirty = Object.keys(changed).length > 0 || Boolean(file) || removed;
  useUnsavedChanges(dirty && !saving);

  // Problems found in the browser; shown for a field once the admin has left it.
  const problems = Object.fromEntries(
    fields.map((f) => [f.name, problemOf(f, values[f.name])]).filter(([, problem]) => problem)
  );
  if (image?.required && !file && !(existingImage && !removed)) problems.image = "Choose an image to upload.";
  const blocking = fields.filter((f) => problems[f.name]).map((f) => f.label);
  if (problems.image) blocking.push(image.label);
  const errorOf = (name) => serverErrors[name] || (touched[name] ? problems[name] : undefined);

  const set = (name, value) => {
    setValues((v) => ({ ...v, [name]: value }));
    setServerErrors((e) => ({ ...e, [name]: undefined }));
  };
  const leave = (name) => setTouched((t) => (t[name] ? t : { ...t, [name]: true }));

  const submit = async (event) => {
    event.preventDefault();
    if (sending.current) return; // a second click while the first save is still running
    setAlert("");
    if (Object.keys(problems).length) {
      setTouched(Object.fromEntries(Object.keys(problems).map((k) => [k, true])));
      focusFirstInvalid(form.current);
      return;
    }
    // Text fields are sent trimmed; on edit only what changed.
    const clean = (obj) =>
      Object.fromEntries(Object.entries(obj).map(([k, v]) => [k, typeof v === "string" ? v.trim() : v]));
    const body = editing ? clean(changed) : clean(values);
    if (!editing) Object.keys(body).forEach((k) => body[k] === "" && delete body[k]);
    if (editing && removed && !file) body.removeImage = "true";
    if (editing && !Object.keys(body).length && !file) {
      toast("Nothing to save: no changes.");
      return;
    }

    sending.current = true;
    setSaving(true);
    setProgress(file ? 0 : null);
    try {
      // Success is shown only once the server has stored everything, the image included.
      const saved = await save({ fields: body, file, onUploadProgress: setProgress });
      toast(savedMessage);
      done(saved);
    } catch (error) {
      // Everything typed and the chosen file stay, so the admin can try again.
      setServerErrors(errorMap(error));
      setAlert(saveMessage(error));
      focusFirstInvalid(form.current);
    } finally {
      sending.current = false;
      setSaving(false);
      setProgress(null);
    }
  };

  const busyLabel = progress !== null && progress >= 100 ? "Processing…" : file ? "Uploading…" : "Saving…";

  return (
    <form ref={form} onSubmit={submit} noValidate className="max-w-3xl" aria-busy={saving}>
      {before}
      <Card>
        <p className="mb-5 text-sm text-mute">
          Fields marked <span className="font-semibold text-danger">*</span> are required.
        </p>
        {alert && (
          <p
            role="alert"
            className="mb-5 flex items-start gap-2 rounded-md border border-danger/40 bg-danger-soft p-3 text-sm text-danger"
          >
            <AlertCircle size={17} aria-hidden="true" className="mt-0.5 shrink-0" /> {alert}
          </p>
        )}
        <fieldset disabled={saving} className="grid min-w-0 gap-6">
          <legend className="sr-only">{submitLabel}</legend>
          {fields.map((f) =>
            f.type === "switch" ? (
              <Toggle
                key={f.name}
                label={f.label}
                hint={f.hint}
                checked={Boolean(values[f.name])}
                onChange={(v) => set(f.name, v)}
              />
            ) : f.type === "textarea" ? (
              <TextArea
                key={f.name}
                name={f.name}
                label={f.label}
                hint={f.hint}
                required={f.required}
                rows={f.rows || 6}
                maxLength={f.max}
                value={values[f.name]}
                onChange={(v) => set(f.name, v)}
                onBlur={() => leave(f.name)}
                error={errorOf(f.name)}
              />
            ) : (
              <TextInput
                key={f.name}
                name={f.name}
                label={f.label}
                hint={f.hint}
                required={f.required}
                type={f.type === "url" ? "url" : "text"}
                inputMode={f.type === "url" ? "url" : undefined}
                maxLength={f.max}
                value={values[f.name]}
                onChange={(v) => set(f.name, v)}
                onBlur={() => leave(f.name)}
                error={errorOf(f.name)}
              />
            )
          )}
          {image && (
            <ImagePicker
              label={image.label}
              hint={image.hint}
              required={image.required}
              current={existingImage}
              file={file}
              onFile={(chosen) => {
                setFile(chosen);
                leave("image");
                setServerErrors((e) => ({ ...e, image: undefined }));
              }}
              removed={removed}
              onRemove={image.removable ? () => setRemoved(true) : undefined}
              onRestore={() => setRemoved(false)}
              error={errorOf("image")}
              progress={progress}
            />
          )}
        </fieldset>
        <div className="mt-6 flex flex-col-reverse gap-3 border-t border-line pt-5 sm:flex-row sm:items-center">
          {cancelTo && (
            <Button variant="secondary" onClick={() => navigate(cancelTo)} disabled={saving}>
              Cancel
            </Button>
          )}
          <Button
            type="submit"
            disabled={saving || blocking.length > 0}
            aria-describedby={blocking.length && !saving ? "form-missing" : undefined}
          >
            {saving && <LoaderCircle size={16} aria-hidden="true" className="animate-spin" />}
            {saving ? busyLabel : submitLabel}
          </Button>
          {!saving && blocking.length > 0 && (
            <p id="form-missing" className="text-sm text-mute sm:ml-1">
              To continue, fill in: {blocking.join(", ")}.
            </p>
          )}
        </div>
      </Card>
    </form>
  );
}
