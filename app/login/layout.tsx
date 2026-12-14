import type { Metadata } from "next";
import { pageMeta } from "@/lib/seo";

export const metadata: Metadata = pageMeta({ title: "Sign in", description: "Sign in to Queenzy's Kitchen to manage orders, the kitchen and your storefront.", path: "/login", noindex: true });

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
