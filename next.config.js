/** @type {import("next").NextConfig} */
const config = {
  cacheComponents: true,
  partialPrefetching: true,
  // A stray package-lock.json in ~ makes Next guess the wrong workspace root.
  turbopack: {
    root: import.meta.dirname,
  },
  cacheLife: {
    games: {
      stale: 5 * 60, // 5 minutes
      revalidate: 60 * 60, // 1 hour
    },
  },
};

export default config;
