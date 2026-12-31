import type { NextConfig } from "next";

const DAY = 60 * 60 * 24;

const nextConfig: NextConfig = {
  images: { minimumCacheTTL: 31 * DAY },
  // On a second visit the pictures are already there. After a day the browser asks again, without waiting for it.
  async headers() {
    return [{
      source: "/:folder(photos|illustrations|maps|share)/:path*",
      headers: [{ key: "Cache-Control", value: `public, max-age=${DAY}, stale-while-revalidate=${30 * DAY}` }],
    }];
  },
};

export default nextConfig;
