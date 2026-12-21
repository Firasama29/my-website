import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  outputFileTracingRoot: path.join(__dirname),
  // The blog listing used to filter/paginate via /blog?tag=…&page=…, which forced
  // /blog to render per request. Those states now have static path-based URLs;
  // keep old links working. Order matters: most specific rule first.
  async redirects() {
    return [
      {
        source: "/blog",
        has: [
          { type: "query", key: "tag", value: "(?<tag>[a-z0-9-]+)" },
          { type: "query", key: "page", value: "(?<page>[2-9]|[1-9][0-9]+)" },
        ],
        destination: "/blog/filter/:tag/page/:page",
        permanent: true,
      },
      {
        source: "/blog",
        has: [{ type: "query", key: "tag", value: "(?<tag>[a-z0-9-]+)" }],
        destination: "/blog/filter/:tag",
        permanent: true,
      },
      {
        source: "/blog",
        has: [{ type: "query", key: "page", value: "(?<page>[2-9]|[1-9][0-9]+)" }],
        destination: "/blog/page/:page",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
