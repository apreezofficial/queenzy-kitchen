import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight, Check, Clock, AtSign, Mail, MapPin, Menu as MenuIcon, MessageCircle, Phone, QrCode, ShieldCheck, Smartphone, Truck } from "lucide-react";
import Logo, { Crown } from "@/components/Logo";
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

const NAV = [["Menu", "#menu"], ["How it works", "#how"], ["About", "#about"], ["Visit", "#visit"]] as const;
const STATS = [["Fresh", "made to order"], ["MoMo & card", "secure checkout"], ["Live", "order tracking"], ["Pickup", "or delivery"], ["Table QR", "order from your seat"]] as const;
const STEPS = [
  { n: "01", title: "Pick your dishes", text: "Browse the menu with photos, add extras and notes, and use your points or a discount code." },
  { n: "02", title: "Pay securely", text: "Pay with mobile money or card on a secure checkout. Your order only reaches the kitchen once the payment is confirmed." },
  { n: "03", title: "Track it live", text: "Watch your order go from placed to preparing to ready, then collect it with your pickup code." },
] as const;

export default async function Home() {
  const dishes = await featuredDishes();
  const contact = [
    KITCHEN.address && { icon: MapPin, label: "Find us", value: KITCHEN.address, href: undefined },
    KITCHEN.hours && { icon: Clock, label: "Opening hours", value: KITCHEN.hours, href: undefined },
    KITCHEN.phone && { icon: Phone, label: "Call", value: KITCHEN.phone, href: `tel:${KITCHEN.phone.replace(/[^\d+]/g, "")}` },
    KITCHEN.whatsapp && { icon: MessageCircle, label: "WhatsApp", value: "Chat with us", href: `https://wa.me/${KITCHEN.whatsapp}` },
    KITCHEN.instagram && { icon: AtSign, label: "Instagram", value: KITCHEN.instagram.replace(/^https?:\/\/(www\.)?instagram\.com\//, "@").replace(/\/$/, ""), href: KITCHEN.instagram.startsWith("http") ? KITCHEN.instagram : `https://instagram.com/${KITCHEN.instagram.replace(/^@/, "")}` },
    KITCHEN.email && { icon: Mail, label: "Email", value: KITCHEN.email, href: `mailto:${KITCHEN.email}` },
  ].filter(Boolean) as { icon: typeof Mail; label: string; value: string; href?: string }[];

  const jsonLd = {
    "@context": "https://schema.org", "@type": "Restaurant", name: KITCHEN.name, url: siteUrl(), image: `${siteUrl()}/logo.webp`, slogan: KITCHEN.tagline,
    ...(KITCHEN.phone && { telephone: KITCHEN.phone }), ...(KITCHEN.address && { address: KITCHEN.address }), ...(KITCHEN.hours && { openingHours: KITCHEN.hours }),
    potentialAction: { "@type": "OrderAction", target: `${siteUrl()}${ORDER_URL}` },
  };

  return (
    <main className="overflow-x-clip bg-cream text-ink">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      {/* Nav */}
      <header className="sticky top-0 z-50 border-b border-white/10 bg-night/90 backdrop-blur-md">
        <nav className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <Link href="/" aria-label="Queenzy's Kitchen home"><Logo size={42} /></Link>
          <div className="hidden items-center gap-8 text-sm font-semibold text-silver/80 md:flex">
            {NAV.map(([l, h]) => <a key={h} href={h} className="transition hover:text-gold">{l}</a>)}
          </div>
          <div className="flex items-center gap-2">
            <Link href="/login" className="hidden px-3 text-sm font-semibold text-silver/80 transition hover:text-gold sm:block">Staff login</Link>
            <Link href={ORDER_URL} className="inline-flex items-center gap-1.5 rounded-full bg-gold px-5 py-2.5 text-sm font-extrabold text-ink transition hover:-translate-y-0.5 hover:bg-gold-light">Order now <ArrowUpRight size={15} /></Link>
            <details className="relative md:hidden">
              <summary className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-full border border-white/20 text-white [&::-webkit-details-marker]:hidden" aria-label="Open menu"><MenuIcon size={18} /></summary>
              <div className="absolute right-0 top-12 w-52 rounded-2xl border border-white/15 bg-night-2 p-2 shadow-xl">
                {NAV.map(([l, h]) => <a key={h} href={h} className="block rounded-xl px-4 py-3 text-sm font-semibold text-white hover:bg-white/10">{l}</a>)}
                <Link href="/login" className="block rounded-xl px-4 py-3 text-sm font-semibold text-silver/70 hover:bg-white/10">Staff login</Link>
              </div>
            </details>
          </div>
        </nav>
      </header>

      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-gradient-to-b from-night via-forest-deep to-forest pb-24 pt-14 text-center sm:pt-20">
        <div className="pointer-events-none absolute -right-32 -top-32 -z-10 h-[28rem] w-[28rem] rounded-full bg-gold/15 blur-3xl" aria-hidden />
        <div className="pointer-events-none absolute -bottom-40 -left-24 -z-10 h-[24rem] w-[24rem] rounded-full bg-leaf/15 blur-3xl" aria-hidden />
        <div className="mx-auto max-w-5xl px-5">
          <div className="rise mx-auto mb-6 flex w-fit items-center gap-2 rounded-full border border-gold/40 bg-white/5 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.2em] text-gold-light"><Crown size={20} /> Queenzy&apos;s Kitchen</div>
          <h1 className="rise font-display text-[2.9rem] font-semibold leading-[1.02] tracking-tight text-white sm:text-7xl lg:text-8xl" style={{ animationDelay: ".08s" }}>
            Made with love,<br /><span className="gold-text italic">served with class.</span>
          </h1>
          <p className="rise mx-auto mt-6 max-w-xl text-base font-medium leading-relaxed text-silver/80 sm:text-lg" style={{ animationDelay: ".16s" }}>
            Fresh, home-style meals made to order. Order online for pickup or delivery, pay with mobile money or card, and follow your order live.
          </p>
          <div className="rise mt-9 flex flex-wrap items-center justify-center gap-3" style={{ animationDelay: ".24s" }}>
            <Link href={ORDER_URL} className="inline-flex items-center gap-2 rounded-full bg-gold px-8 py-4 text-base font-extrabold text-ink shadow-[0_6px_0_#8a6508] transition hover:-translate-y-0.5 hover:bg-gold-light active:translate-y-1 active:shadow-none">Order now <ArrowUpRight size={18} /></Link>
            <a href="#menu" className="inline-flex items-center gap-2 rounded-full border border-white/25 px-7 py-4 text-base font-bold text-white transition hover:bg-white/10">See the menu</a>
          </div>
        </div>

        <div className="no-scrollbar mx-auto mt-14 flex max-w-6xl snap-x gap-4 overflow-x-auto px-5 pb-2 sm:justify-center">
          {HERO_CARDS.map((c, i) => (
            <div key={c.tag} className="rise relative aspect-[3/4.3] w-44 shrink-0 snap-center overflow-hidden rounded-[28px] border-2 border-gold/50 sm:w-48" style={{ animationDelay: `${0.3 + i * 0.07}s`, transform: `translateY(${i % 2 ? 14 : 0}px)` }}>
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
          <Link href={ORDER_URL} className="inline-flex items-center gap-2 rounded-full border-2 border-ink px-6 py-3 text-sm font-extrabold transition hover:bg-ink hover:text-white">Full menu <ArrowUpRight size={16} /></Link>
        </div>
        {dishes.length > 0 ? (
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {dishes.map((d) => (
              <Link key={d.id} href={ORDER_URL} className="group overflow-hidden rounded-3xl border-2 border-ink bg-white transition hover:-translate-y-1 hover:shadow-[6px_6px_0_#06140d]">
                <div className="aspect-[4/3] overflow-hidden bg-mint">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={d.image} alt={d.name} loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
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
        <div className="mt-10 grid gap-5 lg:grid-cols-2">
          <article className="overflow-hidden rounded-[2rem] border-2 border-ink bg-forest p-6 text-white sm:p-8">
            <div className="rounded-2xl bg-cream p-5 text-ink shadow-lg">
              <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-forest"><ShieldCheck size={15} /> Secure payment</p>
              <div className="mt-3 space-y-2 text-sm font-bold">
                <div className="flex justify-between"><span>Smoky jollof, assorted meat</span><span>GH₵120.00</span></div>
                <div className="flex justify-between"><span>Fried plantain</span><span>GH₵10.00</span></div>
                <div className="flex justify-between border-t-2 border-ink/10 pt-2 text-base font-extrabold"><span>Total</span><span>GH₵130.00</span></div>
              </div>
              <div className="mt-4 flex gap-2 text-xs font-extrabold"><span className="rounded-full bg-gold px-3 py-1.5">Mobile money</span><span className="rounded-full border-2 border-ink px-3 py-1.5">Card</span></div>
            </div>
            <h3 className="mt-7 font-display text-2xl font-semibold sm:text-3xl">Pay your way</h3>
            <p className="mt-1 max-w-md text-sm font-medium text-silver/80">Mobile money or card, confirmed instantly. Your order goes to the kitchen the moment your payment is verified.</p>
          </article>
          <article className="overflow-hidden rounded-[2rem] border-2 border-ink bg-gold p-6 sm:p-8">
            <div className="rounded-2xl bg-cream p-5 shadow-lg">
              <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-forest"><Truck size={15} /> Order #214</p>
              <ol className="mt-4 space-y-3 text-sm font-bold">
                {([["Placed", true], ["Preparing", true], ["Ready for pickup", false]] as const).map(([l, done]) => (
                  <li key={l} className="flex items-center gap-3">
                    <span className={`flex h-7 w-7 items-center justify-center rounded-full border-2 border-ink ${done ? "bg-forest text-white" : "bg-white text-ink/30"}`}>{done ? <Check size={14} /> : null}</span>
                    <span className={done ? "" : "text-ink/40"}>{l}</span>
                  </li>
                ))}
              </ol>
            </div>
            <h3 className="mt-7 font-display text-2xl font-semibold sm:text-3xl">Watch it come together</h3>
            <p className="mt-1 max-w-md text-sm font-medium text-ink/70">Follow your order live, then collect it with your pickup code. No guessing, no waiting by the counter.</p>
          </article>
        </div>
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

      {/* How it works */}
      <section id="how" className="mx-auto max-w-6xl scroll-mt-20 px-5 pb-24">
        <p className="text-xs font-extrabold uppercase tracking-[0.25em] text-gold-deep">How it works</p>
        <h2 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">Three taps to <span className="italic text-forest">dinner.</span></h2>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {STEPS.map((s) => (
            <div key={s.n} className="rounded-3xl border-2 border-ink bg-white p-7 transition hover:-translate-y-1 hover:shadow-[6px_6px_0_#06140d]">
              <span className="font-display text-5xl font-semibold italic text-gold-deep">{s.n}</span>
              <h3 className="mt-3 text-xl font-extrabold">{s.title}</h3>
              <p className="mt-2 text-sm font-medium leading-relaxed text-ink/65">{s.text}</p>
            </div>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-3 rounded-3xl border-2 border-ink bg-butter p-5 text-sm font-bold">
          <QrCode size={20} /> Dining with us? Scan the QR code on your table to order from your seat.
          <Smartphone size={20} className="ml-auto hidden sm:block" />
        </div>
      </section>

      {/* Statement */}
      <section id="about" className="scroll-mt-20 bg-night px-5 py-24 text-white sm:py-32">
        <div className="mx-auto max-w-4xl">
          <div className="mb-8 flex items-center gap-3"><Crown size={34} /><span className="text-xs font-extrabold uppercase tracking-[0.3em] text-gold-light">About us</span></div>
          <p className="font-display text-3xl font-medium leading-[1.25] sm:text-5xl">
            Good food deserves <span className="gold-text italic">good service.</span>
          </p>
          <p className="mt-8 font-display text-2xl font-medium leading-[1.35] text-white/80 sm:text-4xl">
            At Queenzy&apos;s Kitchen every plate is made with love and served with class, from the first order to the last bite.
          </p>
          <p className="mt-8 max-w-2xl text-base font-medium leading-relaxed text-white/45 sm:text-lg">
            We cook to order, so your meal reaches you hot and fresh. Order online, pay in seconds, and we will take care of the rest.
          </p>
          <div className="mt-12 overflow-hidden rounded-3xl border-2 border-gold/40">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/logo.webp" alt="Queenzy's Kitchen: made with love, served with class" width={1536} height={1024} loading="lazy" className="h-auto w-full" />
          </div>
        </div>
      </section>

      {/* Visit */}
      <section id="visit" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-20 sm:py-24">
        <p className="text-xs font-extrabold uppercase tracking-[0.25em] text-gold-deep">Visit or get in touch</p>
        <h2 className="mt-2 font-display text-4xl font-semibold tracking-tight sm:text-5xl">We would love to <span className="italic text-forest">feed you.</span></h2>
        {contact.length > 0 && (
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {contact.map(({ icon: Icon, label, value, href }) => {
              const body = (
                <>
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl border-2 border-ink bg-gold"><Icon size={20} /></span>
                  <span className="mt-4 block text-xs font-extrabold uppercase tracking-widest text-ink/45">{label}</span>
                  <span className="mt-1 block break-words text-lg font-extrabold">{value}</span>
                </>
              );
              return href ? <a key={label} href={href} className="rounded-3xl border-2 border-ink bg-white p-6 transition hover:-translate-y-1 hover:shadow-[6px_6px_0_#06140d]">{body}</a> : <div key={label} className="rounded-3xl border-2 border-ink bg-white p-6">{body}</div>;
            })}
          </div>
        )}
        <div className="mt-10 flex flex-col items-center gap-5 rounded-[2rem] border-2 border-ink bg-forest px-6 py-12 text-center text-white">
          <Crown size={44} />
          <h3 className="font-display text-3xl font-semibold sm:text-4xl">Hungry? <span className="gold-text italic">Order now.</span></h3>
          <p className="max-w-md text-sm font-medium text-silver/75">Pickup or delivery, mobile money or card. Your meal is made fresh as soon as you pay.</p>
          <Link href={ORDER_URL} className="inline-flex items-center gap-2 rounded-full bg-gold px-8 py-4 text-base font-extrabold text-ink shadow-[0_6px_0_#8a6508] transition hover:-translate-y-0.5 active:translate-y-1 active:shadow-none">Start your order <ArrowUpRight size={18} /></Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-night px-5 py-10 text-silver/70">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-5">
          <Logo size={38} />
          <p className="text-xs font-medium">&copy; {new Date().getFullYear()} {KITCHEN.name}. {KITCHEN.tagline}</p>
          <div className="flex gap-5 text-xs font-bold">
            <Link href={ORDER_URL} className="hover:text-gold">Order online</Link>
            <Link href="/login" className="hover:text-gold">Staff login</Link>
          </div>
        </div>
      </footer>
    </main>
  );
}
