// The one kitchen this site is for. Contact details come from environment variables so nothing is invented: anything left empty is simply not shown.
export const KITCHEN = {
  name: "Queenzy's Kitchen",
  slug: process.env.KITCHEN_SLUG || "queenzy-kitchen",
  tagline: "Made with love, served with class.",
  phone: process.env.KITCHEN_PHONE || "",
  whatsapp: (process.env.KITCHEN_WHATSAPP || process.env.KITCHEN_PHONE || "").replace(/[^\d]/g, ""),
  email: process.env.KITCHEN_EMAIL || "",
  address: process.env.KITCHEN_ADDRESS || "",
  hours: process.env.KITCHEN_HOURS || "",
  instagram: process.env.KITCHEN_INSTAGRAM || "",
};

/** Customer ordering page. */
export const ORDER_URL = `/s/${KITCHEN.slug}`;
