import api, { unwrap } from "../lib/api";
import { isAdmin } from "../lib/auth";
import { visitorId } from "../lib/visitor";

/* `?preview=1` shows drafts, only to a logged-in admin. */
export const isPreview = (search) => isAdmin() && new URLSearchParams(search).get("preview") === "1";

const path = (preview, publicPath, previewPath) => (preview ? `/admin/preview${previewPath}` : publicPath);

export const getSite = async () => unwrap(await api.get("/site"));

export const getFeed = async ({ type = "all", cursor, limit = 10 } = {}) =>
  unwrap(await api.get("/blogs/feed", { params: { type, cursor, limit, visitorId: visitorId() } }));

export const getPost = async (slug, preview) =>
  unwrap(
    await api.get(path(preview, `/blogs/${slug}`, `/blogs/${slug}`), { params: { visitorId: visitorId() } })
  );

export const getPostings = async () => unwrap(await api.get("/postings"));

export const getPosting = async (slug, preview) =>
  unwrap(await api.get(path(preview, `/postings/${slug}`, `/postings/${slug}`)));

export const getInitiative = async (postingSlug, slug, preview) =>
  unwrap(
    await api.get(
      path(
        preview,
        `/postings/${postingSlug}/initiatives/${slug}`,
        `/postings/${postingSlug}/initiatives/${slug}`
      )
    )
  );

export const locateLegacyInitiative = async (slug) => unwrap(await api.get(`/initiatives/${slug}`));

export const getGallery = async ({ posting, page = 1 } = {}) =>
  (await api.get("/gallery", { params: { posting, page, limit: 30 } })).data;

export const getComments = async (postId) =>
  (await api.get(`/blogs/${postId}/comments`, { params: { limit: 50 } })).data.data;

export const addComment = async (postId, { name, content }) =>
  unwrap(await api.post(`/blogs/${postId}/comments`, { visitorId: visitorId(), name, content }));

export const react = async (postId, reactionType) =>
  unwrap(await api.post(`/blogs/${postId}/reactions`, { visitorId: visitorId(), reactionType }));
