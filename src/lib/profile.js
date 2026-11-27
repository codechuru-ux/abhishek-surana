/*
 * The officer's photos. An upload from Admin → Site settings always wins;
 * the photos that ship with the site are used until then.
 */
const DEFAULT_FACE = "/images/profile/portrait.webp";
const DEFAULT_STANDING = "/images/profile/about.webp";

/* Square, face centred: avatars and structured data. */
export const facePhoto = (settings) => settings?.portrait || DEFAULT_FACE;

/* The photograph the officer supplied for the Home and About heroes (796 × 815). */
const DEFAULT_HERO = "/images/profile/officer.webp";
export const heroPhoto = (settings) => settings?.portrait || DEFAULT_HERO;
export const HERO_SIZE = { width: 796, height: 815 };

/* Tall frames: Home's About preview and sharing images. */
export const standingPhoto = (settings) => settings?.aboutPortrait || settings?.portrait || DEFAULT_STANDING;
