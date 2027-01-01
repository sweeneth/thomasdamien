import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Trailing-slash redirects run before rewrites, so /private-f2xqcezuya/
  // would 308 away from the public index.html. Skip them; this rewrite
  // matches the path with or without the slash.
  skipTrailingSlashRedirect: true,
  async rewrites() {
    return [
      {
        source: "/private-f2xqcezuya",
        destination: "/private-f2xqcezuya/index.html",
      },
    ];
  },
  async headers() {
    const privateHeaders = [
      { key: "Cache-Control", value: "private, no-store, max-age=0, must-revalidate" },
      { key: "X-Robots-Tag", value: "noindex, nofollow" },
    ];
    return [
      { source: "/life", headers: privateHeaders },
      { source: "/life/:path*", headers: privateHeaders },
      { source: "/api/life", headers: privateHeaders },
      { source: "/api/life/:path*", headers: privateHeaders },
    ];
  },
};

export default nextConfig;
