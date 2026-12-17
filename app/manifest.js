export default function manifest() {
  return {
    name: "Astro & Norrsken",
    short_name: "Astro",
    description: "Live-prognos för norrsken, stjärnor och S25-kameraguide",
    start_url: "/",
    display: "standalone",
    background_color: "#090d16",
    theme_color: "#090d16",
    icons: [
      {
        src: "/icon",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
