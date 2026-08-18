import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Huntinglords Field Notes",
    short_name: "Huntinglords",
    description: "Deer recovery and blood-tracking fieldcraft.",
    start_url: "/",
    display: "standalone",
    background_color: "#f7f4ec",
    theme_color: "#123c30",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
      {
        src: "/icons/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
