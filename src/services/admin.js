import api, { unwrap } from "../lib/api";

const get = async (url, params) => unwrap(await api.get(url, { params }));
const post = async (url, body) => unwrap(await api.post(url, body));
const patch = async (url, body) => unwrap(await api.patch(url, body));
const del = async (url) => unwrap(await api.delete(url));

export const login = (email, password) => post("/auth/login", { email, password });
export const logout = () => post("/auth/logout");
export const dashboard = () => get("/admin/dashboard");

export const posts = {
  list: async (params) => (await api.get("/admin/blogs", { params })).data,
  get: (id) => get(`/admin/blogs/${id}`),
  create: (body) => post("/admin/blogs", body),
  update: (id, body) => patch(`/admin/blogs/${id}`, body),
  remove: (id) => del(`/admin/blogs/${id}`),
  publish: (id, publish) => patch(`/admin/blogs/${id}/publish`, { publish }),
  pin: (id, isPinned) => patch(`/admin/blogs/${id}/pin`, { isPinned }),
};

export const postings = {
  list: () => get("/admin/postings"),
  get: (id) => get(`/admin/postings/${id}`),
  create: (body) => post("/admin/postings", body),
  update: (id, body) => patch(`/admin/postings/${id}`, body),
  remove: (id) => del(`/admin/postings/${id}`),
};

const collection = (name) => ({
  list: (params) => get(`/admin/${name}`, params),
  get: (id) => get(`/admin/${name}/${id}`),
  create: (body) => post(`/admin/${name}`, body),
  update: (id, body) => patch(`/admin/${name}/${id}`, body),
  remove: (id) => del(`/admin/${name}/${id}`),
  reorder: (ids) => patch(`/admin/${name}/reorder`, { ids }),
});

export const initiatives = collection("initiatives");
export const testimonials = collection("testimonials");
export const gallery = { ...collection("gallery"), bulk: (body) => post("/admin/gallery/bulk", body) };

export const comments = {
  list: async (params) => (await api.get("/admin/comments", { params })).data,
  setStatus: (id, status) => patch(`/admin/comments/${id}/status`, { status }),
  remove: (id) => del(`/admin/comments/${id}`),
};

export const site = {
  get: () => get("/admin/site"),
  update: (body) => patch("/admin/site", body),
};

export const account = {
  get: () => get("/admin/account/profile"),
  update: (body) => patch("/admin/account/profile", body),
  password: (body) => patch("/admin/account/profile/password", body),
};
