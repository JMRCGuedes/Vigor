import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Vigor",
    short_name: "Vigor",
    description: "Treino, alimentação e progresso — o teu plano de saúde.",
    start_url: "/",
    display: "standalone",
    background_color: "#F4F5F0",
    theme_color: "#F4F5F0",
    lang: "pt-PT",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
