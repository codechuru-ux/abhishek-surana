import useFetch from "./useFetch";
import { getCurrentDistrict, getDistricts } from "../services/public";

/*
 * Data several parts of a page need (the header's Postings menu, the footer,
 * Home, About, the Postings page) is fetched once per visit and shared. A failed
 * request is not kept, so the next use tries again. Changes made in the admin
 * panel show after a reload.
 */
const cache = new Map();

function once(key, load) {
  if (!cache.has(key)) {
    const request = load().catch((error) => {
      cache.delete(key);
      throw error;
    });
    cache.set(key, request);
  }
  return cache.get(key);
}

/* Every posting, current first (GET /districts). */
export const useDistricts = () => useFetch(() => once("districts", getDistricts), []);

/* The current posting, or null when none is current (GET /districts/current). */
export const useCurrentDistrict = () => useFetch(() => once("current", getCurrentDistrict), []);
