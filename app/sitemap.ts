import type { MetadataRoute } from "next";
import { ORDER_URL } from "@/lib/kitchen";
import { siteUrl } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return [
    { url: siteUrl(), lastModified: now, priority: 1 },
    { url: `${siteUrl()}${ORDER_URL}`, lastModified: now, priority: 0.9 },
  ];
}
