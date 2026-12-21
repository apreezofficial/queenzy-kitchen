import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";
import OrderingDemo from "@/components/OrderingDemo";
import { MENU } from "@/lib/db";
import { KITCHEN, ORDER_URL } from "@/lib/kitchen";
import { laravelOn, lvStoreData } from "@/lib/laravel";
import { siteUrl } from "@/lib/seo";

export const metadata: Metadata = { alternates: { canonical: "/" } };
export const revalidate = 60;

const photo = (id: string, w = 700) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=72`;

const HERO_CARDS = [
  { tag: "Jollof & rice", img: "photo-1604329760661-e71dc83f8f26" },
  { tag: "Grilled chicken", img: "photo-1598103442097-8b74394b95c6" },
  { tag: "Noodles", img: "photo-1569718212165-3a8278d5f624" },
  { tag: "Local favourites", img: "photo-1547592180-85f173990554" },
  { tag: "Fresh & hot", img: "photo-1626645738196-c2a7c87a8f58" },
];

type Dish = { id: string; name: string; price: number; description: string; image: string; category: string };

/** The real menu when the backend is reachable, the built-in sample otherwise. The page never breaks if the menu is empty or the backend is down. */
async function featuredDishes(): Promise<Dish[]> {
  try {
    const menu: Dish[] = laravelOn() ? ((await lvStoreData(KITCHEN.slug))?.menu ?? []) : MENU;
    return menu.filter((m) => m.category !== "Extras" && m.image).slice(0, 6);
  } catch {
    return [];
  }
}

const STATS = [["Fresh", "made to order"], ["MoMo & card", "secure checkout"], ["Live", "order tracking"], ["Pickup", "or delivery"], ["Table QR", "order from your seat"]] as const;

export default async function Home() {
  const dishes = await featuredDishes();
  const sameAs = KITCHEN.instagram ? [KITCHEN.instagram.startsWith("http") ? KITCHEN.instagram : `https://instagram.com/${KITCHEN.instagram.replace(/^@/, "")}`] : [];
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite", "@id": `${siteUrl()}/#website`, url: siteUrl(), name: KITCHEN.name, inLanguage: "en-GH", publisher: { "@id": `${siteUrl()}/#restaurant` },
      },
      {
        "@type": "Restaurant", "@id": `${siteUrl()}/#restaurant`, name: KITCHEN.name, url: siteUrl(), image: `${siteUrl()}/logo.webp`, logo: `${siteUrl()}/logo.webp`, slogan: KITCHEN.tagline,
        description: "Fresh, home-style meals made with love and served with class. Order online for pickup or delivery.",
        acceptsReservations: false, paymentAccepted: "Mobile money, Card", currenciesAccepted: "GHS",
        hasMenu: `${siteUrl()}${ORDER_URL}`,
        ...(KITCHEN.phone && { telephone: KITCHEN.phone }), ...(KITCHEN.email && { email: KITCHEN.email }), ...(KITCHEN.address && { address: KITCHEN.address }), ...(KITCHEN.hours && { openingHours: KITCHEN.hours }),
        ...(sameAs.length && { sameAs }),
        potentialAction: { "@type": "OrderAction", target: { "@type": "EntryPoint", urlTemplate: `${siteUrl()}${ORDER_URL}`, actionPlatform: ["http://schema.org/DesktopWebPlatform", "http://schema.org/MobileWebPlatform"] }, deliveryMethod: ["http://purl.org/goodrelations/v1#DeliveryModePickUp", "http://purl.org/goodrelations/v1#DeliveryModeOwnFleet"] },
      },
    ],
  };

  return (
    <main className="overflow-x-clip bg-cream text-ink">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <SiteHeader />

      {/* Hero */}
      <section className="hero-pattern relative isolate overflow-hidden pb-24 pt-14 text-center sm:pt-20">
        <div className="mx-auto max-w-5xl px-5">
          <h1 className="rise font-display text-[2.9rem] font-semibold leading-[1.02] tracking-tight text-white sm:text-7xl lg:text-8xl" style={{ animationDelay: ".08s" }}>
            Made with love,<br /><span className="gold-text italic">served with class.</span>
          </h1>
          <p className="rise mx-auto mt-6 max-w-xl text-base font-medium leading-relaxed text-silver/80 sm:text-lg" style={{ animationDelay: ".16s" }}>
            Fresh, home-style meals made to order. Order online for pickup or delivery, pay with mobile money or card, and follow your order live.
          </p>
          <div className="rise mt-9 flex flex-wrap items-center justify-center gap-3" style={{ animationDelay: ".24s" }}>
            <Link href={ORDER_URL} className="inline-flex items-center gap-2 rounded-full bg-gold px-8 py-4 text-base font-extrabold text-ink shadow-[0_6px_0_#8a6508] transition hover:-translate-y-0.5 hover:bg-gold-light active:translate-y-1 active:shadow-none">Order now <ArrowUpRight size={18} /></Link>
            <Link href={ORDER_URL} className="inline-flex items-center gap-2 rounded-full border border-white/25 px-7 py-4 text-base font-bold text-white transition hover:bg-white/10">See the menu</Link>
          </div>
        </div>

        <div className="no-scrollbar mx-auto mt-14 flex max-w-6xl snap-x gap-4 overflow-x-auto px-5 pb-2 sm:justify-center">
          {HERO_CARDS.map((c, i) => (
            <div key={c.tag} className="rise relative aspect-[3/4.3] w-44 shrink-0 snap-center overflow-hidden rounded-[28px] sm:w-48" style={{ animationDelay: `${0.3 + i * 0.07}s`, transform: `translateY(${i % 2 ? 14 : 0}px)` }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo(c.img, 500)} alt={c.tag} loading={i < 3 ? "eager" : "lazy"} className="h-full w-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-night/60 via-transparent to-transparent" />
              <span className="absolute left-3 top-3 rounded-full bg-night/80 px-3 py-1 text-[11px] font-bold text-white backdrop-blur">{c.tag}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Menu */}
      <section id="menu" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-20 sm:py-24">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.25em] text-gold-deep">From our kitchen</p>
            <h2 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">Hot, fresh and <span className="italic text-forest">made for you.</span></h2>
          </div>
          <Link href={ORDER_URL} className="inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-extrabold transition hover:bg-ink hover:text-white">Full menu <ArrowUpRight size={16} /></Link>
        </div>
        {dishes.length > 0 ? (
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {dishes.map((d) => (
              <Link key={d.id} href={ORDER_URL} className="group overflow-hidden rounded-3xl bg-white card-soft transition hover:shadow-[6px_6px_0_#06140d]">
                <div className="aspect-[4/3] overflow-hidden bg-mint">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={d.image} alt={d.name} loading="lazy" className="h-full w-full object-cover" />
                </div>
                <div className="flex items-start justify-between gap-3 p-5">
                  <div className="min-w-0">
                    <p className="truncate text-lg font-extrabold">{d.name}</p>
                    <p className="mt-1 line-clamp-2 text-sm font-medium text-ink/60">{d.description}</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-gold px-3 py-1.5 text-sm font-extrabold">GH₵{d.price.toFixed(2)}</span>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="mt-10 rounded-3xl border-2 border-dashed border-ink/30 bg-white p-10 text-center">
            <p className="font-display text-2xl font-semibold">Our menu is being plated.</p>
            <p className="mx-auto mt-2 max-w-md text-sm font-medium text-ink/60">Dishes appear here as soon as they are added in the kitchen. You can already open the ordering page.</p>
            <Link href={ORDER_URL} className="mt-5 inline-flex items-center gap-2 rounded-full bg-gold px-6 py-3 text-sm font-extrabold">Open ordering <ArrowUpRight size={16} /></Link>
          </div>
        )}
      </section>

      {/* Big feature cards */}
      <section className="mx-auto max-w-6xl px-5 pb-20">
        <h2 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">Ordering that feels <span className="italic text-forest">effortless.</span></h2>
        <OrderingDemo />
      </section>

      {/* Stats */}
      <section className="mx-auto max-w-6xl px-5 pb-20">
        <div className="grid grid-cols-2 border-y-2 border-ink/15 py-8 sm:grid-cols-5 sm:divide-x-2 sm:divide-ink/15">
          {STATS.map(([big, small]) => (
            <div key={big} className="px-2 py-4 text-center">
              <p className="font-display text-2xl font-semibold sm:text-3xl">{big}</p>
              <p className="mt-1 text-xs font-semibold text-ink/55">{small}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-5 py-20 sm:grid-cols-3">
        {[
          { href: "/how-it-works", title: "How it works", text: "Three steps from menu to table or door." },
          { href: "/about", title: "About us", text: "Good food, made to order, served with class." },
          { href: "/visit", title: "Visit us", text: "Find us, opening hours and how to reach us." },
        ].map((c) => (
          <Link key={c.href} href={c.href} className="rounded-3xl bg-white card-soft p-6 transition hover:shadow-[6px_6px_0_#06140d]">
            <span className="text-lg font-extrabold">{c.title} <ArrowUpRight size={16} className="inline" /></span>
            <span className="mt-2 block text-sm font-medium text-ink/65">{c.text}</span>
          </Link>
        ))}
      </section>

      <SiteFooter />
    </main>
  );
}
