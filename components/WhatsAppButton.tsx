import { MessageCircle } from "lucide-react";
import { KITCHEN } from "@/lib/kitchen";

/** A small WhatsApp button fixed to the bottom-left of the screen. Hidden when no number is set. */
export default function WhatsAppButton() {
  if (!KITCHEN.whatsapp) return null;
  const text = encodeURIComponent(`Hello ${KITCHEN.name}, I would like to ask about an order.`);
  return (
    <a
      href={`https://wa.me/${KITCHEN.whatsapp}?text=${text}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-4 left-4 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white transition hover:bg-[#1ebe5b] print:hidden sm:h-14 sm:w-14"
    >
      <MessageCircle size={24} />
    </a>
  );
}
