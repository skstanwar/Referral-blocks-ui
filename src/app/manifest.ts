import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "AOSctrl — Affiliations of Services Controller",
    short_name: "AOSctrl",
    description:
      "Discover curated products and verified affiliate deals from trusted platforms.",
    start_url: "/",
    display: "standalone",
    background_color: "#fbfaff",
    theme_color: "#ec4899",
  };
}
