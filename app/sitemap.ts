import type { MetadataRoute } from "next";
import { ORDER_URL } from "@/lib/kitchen";
import { siteUrl } from "@/lib/seo";

// Fixed at build time: a sitemap that claims every page changed "now" on each crawl teaches search engines to ignore lastmod.
const BUILT = new Date();

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: siteUrl(), lastModified: BUILT, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl()}${ORDER_URL}`, lastModified: BUILT, changeFrequency: "daily", priority: 0.9 },
  ];
}
