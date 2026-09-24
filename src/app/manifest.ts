import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Mera Pratinidhi",
    short_name: "Mera Pratinidhi",
    description: "A civic-tech platform for discovering the representatives relevant to your location in Delhi.",
    start_url: "/",
    display: "standalone",
    background_color: "#f4f8fb",
    theme_color: "#075985",
    orientation: "portrait-primary",
    icons: [
      {
        src: "/icons/mera-pratinidhi-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icons/mera-pratinidhi-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
