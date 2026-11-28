/* The two kinds of post (GET /posts?type=…); updates come first and are the default. */
export const TYPES = [
  ["update", "Updates"],
  ["article", "Articles"],
];

export const typeOf = (value) => (value === "article" ? "article" : "update");
