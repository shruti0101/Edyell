
/** @type {import('next').NextConfig} */
const r2ImagePattern = process.env.R2_PUBLIC_URL
  ? (() => {
      const publicUrl = new URL(process.env.R2_PUBLIC_URL);
      return {
        protocol: publicUrl.protocol.slice(0, -1),
        hostname: publicUrl.hostname,
        pathname: `${publicUrl.pathname.replace(/\/$/, "")}/**`,
      };
    })()
  : null;

const nextConfig = {
  experimental: {
    globalNotFound: true,
  },

  images: {
    qualities: [75, 85, 90],

    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      ...(r2ImagePattern ? [r2ImagePattern] : []),

      {
        protocol: "https",
        hostname: "pub-da778913068840c39f196604837715d5.r2.dev",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
