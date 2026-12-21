import { Clock, AtSign, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { KITCHEN } from "@/lib/kitchen";

export type ContactItem = { icon: typeof Mail; label: string; value: string; href?: string };

/** Contact details shown on the Visit page. Only the ones set in the environment are listed. */
export function contactItems(): ContactItem[] {
  const ig = KITCHEN.instagram;
  return [
    KITCHEN.address && { icon: MapPin, label: "Find us", value: KITCHEN.address, href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${KITCHEN.name} ${KITCHEN.address}`)}` },
    KITCHEN.hours && { icon: Clock, label: "Opening hours", value: KITCHEN.hours },
    KITCHEN.phone && { icon: Phone, label: "Call", value: KITCHEN.phone, href: `tel:${KITCHEN.phone.replace(/[^\d+]/g, "")}` },
    KITCHEN.whatsapp && { icon: MessageCircle, label: "WhatsApp", value: "Chat with us", href: `https://wa.me/${KITCHEN.whatsapp}` },
    ig && { icon: AtSign, label: "Instagram", value: ig.replace(/^https?:\/\/(www\.)?instagram\.com\//, "@").replace(/\/$/, ""), href: ig.startsWith("http") ? ig : `https://instagram.com/${ig.replace(/^@/, "")}` },
    KITCHEN.email && { icon: Mail, label: "Email", value: KITCHEN.email, href: `mailto:${KITCHEN.email}` },
  ].filter(Boolean) as ContactItem[];
}
