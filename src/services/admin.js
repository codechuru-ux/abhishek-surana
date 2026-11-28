import api, { unwrap, unwrapList } from "../lib/api";

/*
 * The admin API, one function per endpoint (see docs/HANDOFF.md, "API").
 * Every request carries the session cookie; requests that change data also carry
 * the CSRF token (lib/api.js adds it). Lists that are paginated return { items, meta }.
 */

/*
 * A multipart body: text fields (booleans become "true"/"false"; undefined is left
 * out) and at most one file, in the field named "image". The browser sets the
 * Content-Type with its boundary, so it is never set here.
 */
export function toFormData(fields, file) {
  const form = new FormData();
  Object.entries(fields).forEach(([key, value]) => {
    if (value === undefined || value === null) return;
    form.append(key, typeof value === "boolean" ? String(value) : value);
  });
  if (file) form.append("image", file);
  return form;
}

/* `onUploadProgress(percent)` follows the upload; at 100 the server is still storing the image. */
const progress = (onUploadProgress) =>
  onUploadProgress && {
    onUploadProgress: (event) =>
      event.total && onUploadProgress(Math.round((event.loaded / event.total) * 100)),
  };

/* A create or edit body: FormData when there is a file, otherwise plain JSON. */
const body = (fields, file) => (file ? toFormData(fields, file) : fields);

/* Session */
export const login = async (email, password) => unwrap(await api.post("/admin/login", { email, password }));
export const logout = async () => unwrap(await api.post("/admin/logout"));
export const me = async () => unwrap(await api.get("/admin/me"));

/* My Account */
export const changePassword = async (fields) => unwrap(await api.patch("/admin/account/password", fields));

/* The admin panel's theme (the public website's theme is each visitor's own choice) */
export const settings = {
  get: async () => unwrap(await api.get("/admin/settings")),
  update: async (theme) => unwrap(await api.patch("/admin/settings", { theme })),
};

/*
 * Content collections. `create(fields, file, { onUploadProgress })` always sends
 * FormData; `update(id, fields, file, options)` sends FormData only with a new file.
 */
function collection(path) {
  return {
    list: async (params) => unwrapList(await api.get(path, { params })),
    get: async (id) => unwrap(await api.get(`${path}/${id}`)),
    create: async (fields, file, { onUploadProgress } = {}) =>
      unwrap(await api.post(path, toFormData(fields, file), progress(onUploadProgress))),
    update: async (id, fields, file, { onUploadProgress } = {}) =>
      unwrap(await api.patch(`${path}/${id}`, body(fields, file), progress(onUploadProgress))),
    remove: async (id) => unwrap(await api.delete(`${path}/${id}`)),
  };
}

/* type: "update" | "article" */
export const posts = collection("/admin/posts");
export const districts = collection("/admin/districts");
/* list({ district: <districtId>, search, page, limit }): the district is required. */
export const photos = collection("/admin/photos");
export const initiatives = collection("/admin/initiatives");
