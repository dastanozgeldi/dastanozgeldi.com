import createMDX from "@next/mdx";

/** @type {import('next').NextConfig} */
const nextConfig = {
  pageExtensions: ["ts", "tsx", "js", "jsx", "md", "mdx"],
  experimental: {
    mdxRs: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "utfs.io",
        port: "",
        pathname: "/a/u0e5kx6sa4/**",
      },
      { protocol: "https", hostname: "image.uniqlo.com", pathname: "/UQ/**" },
      { protocol: "https", hostname: "tapsyr.dosek.xyz", pathname: "/card.png" },
      { protocol: "https", hostname: "reactjs.org", pathname: "/logo-og.png" },
      { protocol: "https", hostname: "i.imgur.com", pathname: "/WugTQUU.png" },
      { protocol: "https", hostname: "s.yimg.com", pathname: "/uu/api/res/**" },
      { protocol: "https", hostname: "admin.itsnicethat.com", pathname: "/images/**" },
    ],
  },
  async rewrites() {
    return [
      {
        source: "/ingest/static/:path*",
        destination: "https://us-assets.i.posthog.com/static/:path*",
      },
      {
        source: "/ingest/:path*",
        destination: "https://us.i.posthog.com/:path*",
      },
    ];
  },
  // This is required to support PostHog trailing slash API requests
  skipTrailingSlashRedirect: true,
};

const withMDX = createMDX({});
export default withMDX(nextConfig);
