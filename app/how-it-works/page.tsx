import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, QrCode, Smartphone } from "lucide-react";
import { SiteFrame } from "@/components/SiteChrome";
import { KITCHEN, ORDER_URL } from "@/lib/kitchen";

export const metadata: Metadata = {
  title: "How it works",
  description: "Order online from Queeny's Kitchen in three steps: pick your dishes, pay securely with mobile money or card, then track it live.",
  alternates: { canonical: "/how-it-works" },
};

const STEPS = [
  { n: "01", title: "Pick your dishes", text: "Browse the menu with photos, add extras and notes, and use your points or a discount code." },
  { n: "02", title: "Pay securely", text: "Pay with mobile money or card on a secure checkout. Your order only reaches the kitchen once the payment is confirmed." },
  { n: "03", title: "Track it live", text: "Watch your order go from placed to preparing to ready, then collect it with your pickup code." },
] as const;

const GOOD_TO_KNOW = [
  { q: "How do I pay?", a: "With mobile money or card, on a secure checkout. We never see your card details." },
  { q: "Pickup or delivery?", a: "Choose when you check out. Pickup orders get a collection code to show when you arrive." },
  { q: "When does the kitchen start cooking?", a: "As soon as your payment is confirmed. Everything is cooked to order." },
  { q: "Can I order from my table?", a: "Yes. Scan the QR code on your table and your order goes straight to the kitchen." },
  { q: "Do I earn rewards?", a: "You earn points on every order, and you can use points or a discount code at checkout." },
  { q: "Something wrong with my order?", a: "Message us on WhatsApp or call us and we will sort it out." },
] as const;

export default function HowItWorks() {
  return (
    <SiteFrame>
      <section className="mx-auto max-w-6xl px-5 py-20 sm:py-24">
        <p className="text-xs font-extrabold uppercase tracking-[0.25em] text-gold-deep">How it works</p>
        <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">Three taps to <span className="italic text-forest">dinner.</span></h1>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {STEPS.map((s) => (
            <div key={s.n} className="rounded-3xl bg-white card-soft p-7 transition">
              <span className="font-display text-5xl font-semibold italic text-gold-deep">{s.n}</span>
              <h2 className="mt-3 text-xl font-extrabold">{s.title}</h2>
              <p className="mt-2 text-sm font-medium leading-relaxed text-ink/65">{s.text}</p>
            </div>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-3 rounded-3xl bg-butter p-5 card-soft text-sm font-bold">
          <QrCode size={20} /> Dining with us? Scan the QR code on your table to order from your seat.
          <Smartphone size={20} className="ml-auto hidden sm:block" />
        </div>
        <h2 className="mt-16 font-display text-3xl font-semibold tracking-tight">Good to know</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {GOOD_TO_KNOW.map((q) => (
            <div key={q.q} className="rounded-3xl bg-white card-soft p-6">
              <h3 className="text-base font-extrabold">{q.q}</h3>
              <p className="mt-2 text-sm font-medium leading-relaxed text-ink/65">{q.a}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 text-sm font-medium text-ink/60">Still have a question? Message us on WhatsApp using the green button, or call {KITCHEN.phone}.</p>
        <Link href={ORDER_URL} className="mt-10 inline-flex items-center gap-2 rounded-full bg-gold px-8 py-4 text-base font-extrabold text-ink transition">See the menu <ArrowUpRight size={18} /></Link>
      </section>
    </SiteFrame>
  );
}
