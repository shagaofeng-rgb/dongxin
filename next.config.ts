import type { NextConfig } from "next";
import { publicRedirects } from "./lib/public-redirects";
import { PUBLIC_SITE_URL } from "./lib/site-url";

const vercelProjectHost = [{ type: "host" as const, value: "dongxin\\.vercel\\.app" }];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  devIndicators: false,
  async redirects() {
    return [
      ...publicRedirects(),
      { source: "/", has: vercelProjectHost, destination: PUBLIC_SITE_URL + "/", permanent: true },
      {
        source: "/:path((?!api(?:/|$)|auth(?:/|$)|admin(?:/|$)|login(?:/|$)|_next(?:/|$)).+)",
        has: vercelProjectHost,
        destination: PUBLIC_SITE_URL + "/:path",
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
