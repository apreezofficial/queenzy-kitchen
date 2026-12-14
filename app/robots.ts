import type { MetadataRoute } from "next";
import { headers } from "next/headers";
import { siteUrl } from "@/lib/seo";

export default async function robots(): Promise<MetadataRoute.Robots> {
  const host = ((await headers()).get("x-forwarded-host") ?? (await headers()).get("host") ?? "").split(":")[0].toLowerCase();
  // The staff site is never listed in search.
  if (host.startsWith("admin.")) return { rules: [{ userAgent: "*", disallow: "/" }] };
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/dashboard", "/login", "/admin"] }], sitemap: `${siteUrl()}/sitemap.xml` };
}
