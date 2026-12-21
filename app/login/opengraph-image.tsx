import { ogCard } from "@/lib/og";

export const alt = "Sign in to Queeny's Kitchen";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return ogCard({ tag: "Sign in", title: "Welcome back to Queeny's Kitchen.", sub: "Sign in to manage orders, the kitchen and your storefront.", accent: "#7be0b4" });
}
