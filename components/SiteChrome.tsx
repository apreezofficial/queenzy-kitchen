import Link from "next/link";
import { ArrowUpRight, Menu as MenuIcon } from "lucide-react";
import Logo from "@/components/Logo";
import WhatsAppButton from "@/components/WhatsAppButton";
import { KITCHEN, ORDER_URL } from "@/lib/kitchen";

/** Real pages, so every link works on its own and can be shared. */
export const SITE_LINKS = [
  { label: "Menu", href: ORDER_URL },
  { label: "How it works", href: "/how-it-works" },
  { label: "About", href: "/about" },
  { label: "Visit", href: "/visit" },
] as const;

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-50 border-b border-gold/25 bg-night">
      <nav aria-label="Main" className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <Link href="/" aria-label="Queeny's Kitchen home"><Logo size={42} /></Link>
        <div className="hidden items-center gap-8 text-sm font-semibold text-silver/80 md:flex">
          {SITE_LINKS.map((l) => <Link key={l.href} href={l.href} className="transition hover:text-gold">{l.label}</Link>)}
        </div>
        <div className="flex items-center gap-2">
          <Link href={ORDER_URL} className="inline-flex items-center gap-1.5 rounded-full bg-gold px-5 py-2.5 text-sm font-extrabold text-ink transition hover:bg-gold-light">Order now <ArrowUpRight size={15} /></Link>
          <details className="relative md:hidden">
            <summary className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-full border border-white/20 text-white [&::-webkit-details-marker]:hidden" aria-label="Open menu"><MenuIcon size={18} /></summary>
            <div className="absolute right-0 top-12 w-52 rounded-2xl border border-white/15 bg-night-2 p-2 shadow-xl">
              {SITE_LINKS.map((l) => <Link key={l.href} href={l.href} className="block rounded-xl px-4 py-3 text-sm font-semibold text-white hover:bg-white/10">{l.label}</Link>)}
            </div>
          </details>
        </div>
      </nav>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="bg-night px-5 py-10 text-silver/70">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-5">
        <Logo size={38} />
        <p className="text-xs font-medium">&copy; {new Date().getFullYear()} Queeny&apos;s Kitchen. Made with love, served with class.</p>
        <div className="flex flex-wrap gap-5 text-xs font-bold">
          {SITE_LINKS.map((l) => <Link key={l.href} href={l.href} className="hover:text-gold">{l.label}</Link>)}
        </div>
      </div>
      <div className="mx-auto mt-6 flex max-w-6xl flex-wrap gap-x-6 gap-y-2 border-t border-white/10 pt-5 text-xs font-semibold">
        {KITCHEN.phone && <a href={`tel:${KITCHEN.phone.replace(/[^\d+]/g, "")}`} className="hover:text-gold">Call {KITCHEN.phone}</a>}
        {KITCHEN.whatsapp && <a href={`https://wa.me/${KITCHEN.whatsapp}`} target="_blank" rel="noopener noreferrer" className="hover:text-gold">WhatsApp</a>}
        {KITCHEN.address && <span>{KITCHEN.address}</span>}
      </div>
    </footer>
  );
}

/** Shared frame for the inner pages. */
export function SiteFrame({ children }: { children: React.ReactNode }) {
  return (
    <main className="min-h-dvh overflow-x-clip bg-cream text-ink">
      <SiteHeader />
      {children}
      <SiteFooter />
      <WhatsAppButton />
    </main>
  );
}
