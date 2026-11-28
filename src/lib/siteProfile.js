/*
 * The officer's identity and the site's fixed copy. None of this is managed in the
 * admin panel (the API serves posts, postings, photos, initiatives and the theme);
 * these are the values the site has always shown. Do not add facts without a
 * source (see docs/ABOUT_SOURCES.md).
 */
import { INTRO } from "../data/journey";

export const PROFILE = {
  officerName: "Abhishek Surana",
  displayName: "Abhishek Surana, IAS",
  // "IAS · Rajasthan cadre · 2018 batch" (sourced: docs/ABOUT_SOURCES.md).
  serviceLine: ["IAS", "Rajasthan cadre", "2018 batch"],
  shortBio: INTRO,
  footerNote: "This is the personal website of Abhishek Surana. It is not an official government portal.",
  // Only verified profile addresses belong here; none have been provided yet.
  socialLinks: {},
  // The official district services link, when there is one.
  officialServicesLink: null,
};

/* The officer's photograph: the one supplied for the Home hero, used everywhere he appears. */
export const PHOTO = "/images/profile/officer.webp";
export const PHOTO_SIZE = { width: 796, height: 815 };
