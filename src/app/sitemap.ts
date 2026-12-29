import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const lastModified = new Date();
  return [
    { url: `${base}/`, priority: 1, changeFrequency: "monthly", lastModified },
    {
      url: `${base}/reserver`,
      priority: 0.8,
      changeFrequency: "weekly",
      lastModified,
    },
    {
      url: `${base}/reservation`,
      priority: 0.4,
      changeFrequency: "monthly",
      lastModified,
    },
  ];
}
