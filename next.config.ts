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
};

export default nextConfig;
