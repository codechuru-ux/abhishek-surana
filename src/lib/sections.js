/* Built-in posting sections, in default order (mirrors the API). */
export const SECTIONS = {
  overview: "Overview",
  work: "Work and experience",
  initiatives: "Initiatives",
  photos: "Photos",
  videos: "Videos",
  links: "Media and links",
  documents: "Documents",
  testimonials: "Testimonials and thoughts",
  writings: "Related writings",
};

const hasText = (html) =>
  Boolean(
    String(html || "")
      .replace(/<[^>]*>/g, "")
      .trim()
  );

const HAS_CONTENT = {
  overview: (p) => hasText(p.overview),
  work: (p) => p.workEntries?.length > 0,
  initiatives: (p) => p.initiatives?.length > 0,
  photos: (p) => p.photos?.length > 0,
  videos: (p) => p.videos?.length > 0,
  links: (p) => p.links?.length > 0,
  documents: (p) => p.documents?.length > 0,
  testimonials: (p) => p.testimonials?.length > 0,
  writings: (p) => p.writings?.length > 0,
};

const customHasContent = (section) => {
  const d = section.data || {};
  switch (section.type) {
    case "richtext":
      return hasText(d.body);
    case "imageText":
      return Boolean(d.image) || hasText(d.body);
    case "quote":
      return Boolean(d.quote);
    case "embed":
      return Boolean(d.video);
    case "cards":
      return d.items?.length > 0;
    default:
      return false;
  }
};

/* Every section key in admin order: saved order first, then anything new. */
export function orderedKeys(posting) {
  const all = [...Object.keys(SECTIONS), ...(posting.customSections || []).map((s) => `custom:${s.key}`)];
  const saved = (posting.sectionOrder || []).filter((key) => all.includes(key));
  return [...saved, ...all.filter((key) => !saved.includes(key))];
}

/* Sections to show publicly: not hidden and not empty. */
export function visibleSections(posting) {
  const hidden = new Set(posting.hiddenSections || []);
  const custom = new Map((posting.customSections || []).map((s) => [`custom:${s.key}`, s]));

  return orderedKeys(posting)
    .filter((key) => !hidden.has(key))
    .map((key) => {
      if (custom.has(key)) {
        const section = custom.get(key);
        return customHasContent(section)
          ? { key, id: section.key, title: section.title, custom: section }
          : null;
      }
      return HAS_CONTENT[key](posting) ? { key, id: key, title: SECTIONS[key] } : null;
    })
    .filter(Boolean);
}
