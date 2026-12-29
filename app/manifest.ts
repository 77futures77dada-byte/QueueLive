import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Очередь за здоровьем",
    short_name: "Очередь",
    description: "Kuhu ma nüüd lähen? · Куда мне сейчас? · Where do I go now?",
    start_url: "/",
    display: "standalone",
    background_color: "#f7f7f4",
    theme_color: "#0f5c5c",
    icons: [{ src: "/icon.svg", type: "image/svg+xml", sizes: "any" }],
  };
}
