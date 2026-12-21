import type { Metadata } from "next";
import { Crown } from "@/components/Logo";
import Link from "next/link";
import { SiteFrame } from "@/components/SiteChrome";
import { ORDER_URL } from "@/lib/kitchen";

export const metadata: Metadata = {
  title: "About us",
  description: "Queeny's Kitchen: fresh, home-style meals made to order, served with class.",
  alternates: { canonical: "/about" },
};

const VALUES = [
  { title: "Cooked to order", text: "Nothing sits under a lamp. Your meal is made when you order, so it reaches you hot and fresh." },
  { title: "Real Ghanaian food", text: "Jollof, waakye, banku, kenkey and the dishes you grew up on, made the way they should be." },
  { title: "Easy to order", text: "Pick your dishes, pay with mobile money or card, and follow your order live until it is ready." },
] as const;

export default function About() {
  return (
    <SiteFrame>
      <section className="bg-night px-5 py-24 text-white sm:py-32">
        <div className="mx-auto max-w-4xl">
          <div className="mb-8 flex items-center gap-3"><Crown size={34} /><span className="text-xs font-extrabold uppercase tracking-[0.3em] text-gold-light">About us</span></div>
          <h1 className="font-display text-3xl font-medium leading-[1.25] sm:text-5xl">
            Good food deserves <span className="gold-text italic">good service.</span>
          </h1>
          <p className="mt-8 font-display text-2xl font-medium leading-[1.35] text-white/80 sm:text-4xl">
            At Queeny&apos;s Kitchen every plate is made with love and served with class, from the first order to the last bite.
          </p>
          <p className="mt-8 max-w-2xl text-base font-medium leading-relaxed text-white/45 sm:text-lg">
            We cook to order, so your meal reaches you hot and fresh. Order online, pay in seconds, and we will take care of the rest.
          </p>
          <div className="mt-12 overflow-hidden rounded-3xl border-2 border-gold/40">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.webp" alt="Queeny's Kitchen: made with love, served with class" width={1536} height={1024} className="h-auto w-full" />
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-5 py-20">
        <h2 className="font-display text-3xl font-semibold tracking-tight">What we care about</h2>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {VALUES.map((v) => (
            <div key={v.title} className="rounded-3xl bg-white card-soft p-6">
              <h3 className="text-lg font-extrabold">{v.title}</h3>
              <p className="mt-2 text-sm font-medium leading-relaxed text-ink/65">{v.text}</p>
            </div>
          ))}
        </div>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link href={ORDER_URL} className="inline-flex items-center rounded-full bg-gold px-7 py-3.5 text-sm font-extrabold text-ink">See the menu</Link>
          <Link href="/visit" className="inline-flex items-center rounded-full border border-ink/20 px-7 py-3.5 text-sm font-bold">Find us</Link>
        </div>
      </section>
    </SiteFrame>
  );
}
