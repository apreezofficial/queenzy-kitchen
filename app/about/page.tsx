import type { Metadata } from "next";
import { Crown } from "@/components/Logo";
import { SiteFrame } from "@/components/SiteChrome";

export const metadata: Metadata = {
  title: "About us",
  description: "Queeny's Kitchen: fresh, home-style meals made to order, served with class.",
  alternates: { canonical: "/about" },
};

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
    </SiteFrame>
  );
}
