import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Crown } from "@/components/Logo";
import { SiteFrame } from "@/components/SiteChrome";
import { contactItems } from "@/lib/contact";
import { ORDER_URL } from "@/lib/kitchen";

export const metadata: Metadata = {
  title: "Visit us",
  description: "Find Queeny's Kitchen, check opening hours, and get in touch.",
  alternates: { canonical: "/visit" },
};

export default function Visit() {
  const contact = contactItems();
  return (
    <SiteFrame>
      <section className="mx-auto max-w-6xl px-5 py-20 sm:py-24">
        <p className="text-xs font-extrabold uppercase tracking-[0.25em] text-gold-deep">Visit or get in touch</p>
        <h1 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">We would love to <span className="italic text-forest">feed you.</span></h1>
        {contact.length > 0 && (
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {contact.map(({ icon: Icon, label, value, href }) => {
              const body = (
                <>
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gold"><Icon size={20} /></span>
                  <span className="mt-4 block text-xs font-extrabold uppercase tracking-widest text-ink/45">{label}</span>
                  <span className="mt-1 block break-words text-lg font-extrabold">{value}</span>
                </>
              );
              return href ? <a key={label} href={href} className="rounded-3xl bg-white card-soft p-6 transition hover:shadow-[6px_6px_0_#06140d]">{body}</a> : <div key={label} className="rounded-3xl bg-white card-soft p-6">{body}</div>;
            })}
          </div>
        )}
        <div className="mt-10 flex flex-col items-center gap-5 rounded-[2rem] bg-forest px-6 py-12 text-center text-white">
          <Crown size={44} />
          <h2 className="font-display text-3xl font-semibold sm:text-4xl">Hungry? <span className="gold-text italic">Order now.</span></h2>
          <p className="max-w-md text-sm font-medium text-silver/75">Pickup or delivery, mobile money or card. Your meal is made fresh as soon as you pay.</p>
          <Link href={ORDER_URL} className="inline-flex items-center gap-2 rounded-full bg-gold px-8 py-4 text-base font-extrabold text-ink shadow-[0_6px_0_#8a6508] transition hover:-translate-y-0.5 active:translate-y-1 active:shadow-none">Start your order <ArrowUpRight size={18} /></Link>
        </div>
      </section>
    </SiteFrame>
  );
}
