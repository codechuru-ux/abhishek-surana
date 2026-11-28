import api, { unwrap, unwrapList } from "../lib/api";
import { visitorId } from "../lib/visitor";

/*
 * The public API, one function per endpoint (see docs/HANDOFF.md, "API").
 * Lists that are paginated return { items, meta }.
 */

/* Settings: the site-wide theme the admin chose. */
export const getSettings = async () => unwrap(await api.get("/settings"));

/* Postings (districts). */
export const getDistricts = async () => unwrap(await api.get("/districts"));
export const getCurrentDistrict = async () => unwrap(await api.get("/districts/current"));
export const getDistrict = async (slug) => unwrap(await api.get(`/districts/${slug}`));
export const getDistrictPhotos = async (slug, params) =>
  unwrapList(await api.get(`/districts/${slug}/photos`, { params }));
export const getDistrictInitiatives = async (slug, params) =>
  unwrapList(await api.get(`/districts/${slug}/initiatives`, { params }));
export const getDistrictInitiative = async (slug, initiativeSlug) =>
  unwrap(await api.get(`/districts/${slug}/initiatives/${initiativeSlug}`));

/* The newest initiative of each district that has any. */
export const getLatestInitiatives = async () => unwrap(await api.get("/initiatives/latest"));

/* The gallery: every photo newest first, or one district's (`district` is its slug). */
export const getPhotos = async (params) => unwrapList(await api.get("/photos", { params }));

/* My Blog: updates and articles. */
export const getPosts = async ({ type = "update", search, page, limit } = {}) =>
  unwrapList(
    await api.get("/posts", {
      params: { type, search: search || undefined, page, limit, visitorId: visitorId() },
    })
  );
export const getPost = async (slug) =>
  unwrap(await api.get(`/posts/${slug}`, { params: { visitorId: visitorId() } }));

/* Totals per type: { updates, articles, total }. */
export const getPostStats = async () => unwrap(await api.get("/posts/stats"));

/* The newest update and the newest article, each chosen on its own: { update, article } (either may be null). */
export const getLatestPosts = async () =>
  unwrap(await api.get("/posts/latest", { params: { visitorId: visitorId() } }));

/* Counts a view (the server counts a visitor once per post per 6 hours). */
export const countView = async (id) =>
  unwrap(await api.post(`/posts/${id}/view`, { visitorId: visitorId() }));

/*
 * The Blogs page: one view for each card it has loaded and shown (at most 50 ids).
 * Returns { views: [{ postId, views, counted }], missing: [postId] }.
 */
export const countViews = async (postIds) =>
  unwrap(await api.post("/posts/views", { visitorId: visitorId(), postIds }));

/* reaction: "heart" | "thumbsUp" | null (null removes the visitor's reaction). */
export const getReactions = async (id) =>
  unwrap(await api.get(`/posts/${id}/reactions`, { params: { visitorId: visitorId() } }));
export const setReaction = async (id, reaction) =>
  unwrap(await api.put(`/posts/${id}/reaction`, { visitorId: visitorId(), reaction }));
