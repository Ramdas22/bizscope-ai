
/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: [
    "metric-showed-smallest-voluntary.trycloudflare.com",
  ],

  cacheComponents: true,
  partialPrefetching: true,

  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
