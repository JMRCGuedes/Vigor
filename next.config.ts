import type { NextConfig } from "next";

// App 100% cliente (os dados vêm do Supabase no browser), por isso sem Cache Components.
const nextConfig: NextConfig = {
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
