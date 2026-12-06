/** @type {import('next').NextConfig} */
const nextConfig = {
  // cacheComponents / partialPrefetching (template defaults) are turned off for now:
  // this app renders in the browser against the backend API, and their dev-time
  // "instant navigation" validation flags our browser-only auth as an error.
  // Can be revisited later as a performance optimisation.
};

export default nextConfig;
