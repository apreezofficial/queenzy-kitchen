/** Digits only, in international form for wa.me links: 0545514179 becomes 233545514179. */
function toIntl(n: string): string {
  const d = n.replace(/[^\d]/g, "");
  return d.startsWith("0") ? `233${d.slice(1)}` : d;
}

// The one kitchen this site is for. Contact details come from environment variables so nothing is invented: anything left empty is simply not shown.
export const KITCHEN = {
  name: "Queeny's Kitchen",
  slug: process.env.KITCHEN_SLUG || "queenzy-kitchen",
  tagline: "Made with love, served with class.",
  phone: process.env.KITCHEN_PHONE || "+234 964 779 856",
  whatsapp: toIntl(process.env.KITCHEN_WHATSAPP || process.env.KITCHEN_PHONE || "+234 964 779 856"),
  email: process.env.KITCHEN_EMAIL || "",
  address: process.env.KITCHEN_ADDRESS || "Accra, Ghana",
  hours: process.env.KITCHEN_HOURS || "",
  instagram: process.env.KITCHEN_INSTAGRAM || "",
};

/** Customer ordering page. */
export const ORDER_URL = `/s/${KITCHEN.slug}`;
