/**
 * Static diaspora landing pages must be served as HTML, not replaced by the
 * PWA app shell when a previously installed service worker handles navigation.
 */
export const PWA_NAVIGATION_FALLBACK_DENYLIST = [
  /^\/de(?:\/|$)/,
  /^\/srpski-za-decu(?:\/|$)/,
  /^\/vodic-[^/]+(?:\/|$)/,
  /^\/radni-list-[^/]+(?:\/|$)/,
  /^\/materijali-za-roditelje(?:\/|$)/,
  /^\/izazov-7-dana-srpski(?:\/|$)/,
  /^\/(?:sitemap\.xml|robots\.txt)$/
];
