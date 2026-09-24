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
      { src: "/icons/mera-pratinidhi-72.png", sizes: "72x72", type: "image/png", purpose: "any" },
      { src: "/icons/mera-pratinidhi-96.png", sizes: "96x96", type: "image/png", purpose: "any" },
      { src: "/icons/mera-pratinidhi-128.png", sizes: "128x128", type: "image/png", purpose: "any" },
      { src: "/icons/mera-pratinidhi-144.png", sizes: "144x144", type: "image/png", purpose: "any" },
      { src: "/icons/mera-pratinidhi-152.png", sizes: "152x152", type: "image/png", purpose: "any" },
      {
        src: "/icons/mera-pratinidhi-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "maskable",
      },
      {
        src: "/icons/mera-pratinidhi-256.png",
        sizes: "256x256",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/mera-pratinidhi-384.png",
        sizes: "384x384",
        type: "image/png",
        purpose: "any",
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
