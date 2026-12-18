/**
 * Pages that load on their own rather than with the home page: the Works page
 * and a case study (with every case-file block). Their loaders live here so a
 * flight can start fetching the page it is flying to the moment it takes off,
 * and the page is in by the time it lands. A module is fetched once; calling a
 * loader again returns the same promise.
 */
export const loadWorks = () => import('@/routes/Works');
export const loadCaseStudy = () => import('@/routes/CaseStudy');
export const loadAbout = () => import('@/routes/About');

/** Starts fetching a page without waiting for it; a failure shows on arrival. */
export function preload(load: () => Promise<unknown>) {
  void load().catch(() => undefined);
}
