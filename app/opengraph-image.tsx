import { ogCard } from "@/lib/og";

export const alt = "Queenzy's Kitchen: made with love, served with class";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return ogCard({ tag: "Order online", title: "Made with love, served with class.", sub: "Fresh meals from Queenzy's Kitchen. Pickup or delivery, pay with MoMo or card.", accent: "#f5c518" });
}
