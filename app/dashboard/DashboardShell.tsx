"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Armchair, BarChart3, BellRing, ChefHat, ExternalLink, LayoutGrid, LogOut, PackageCheck, UtensilsCrossed, Palette, QrCode, Users, Wallet, type LucideIcon } from "lucide-react";
import Logo from "@/components/Logo";
import PageGuide from "@/components/PageGuide";
import SessionProvider, { useSession } from "@/components/SessionProvider";
import SoundToggle from "@/components/SoundToggle";
import { enableNotifications, listen, notify } from "@/lib/realtime";
import { startBeams } from "@/lib/beams";

type NavItem = [href: string, label: string, Icon: LucideIcon];

/** Sidebar sections, in the order staff use them: daily work first, set-up last. */
const groups: { title: string; items: NavItem[] }[] = [
  { title: "Every day", items: [
    ["/dashboard", "Terminal", LayoutGrid],
    ["/dashboard/kitchen", "Kitchen", ChefHat],
    ["/dashboard/pickup", "Pickup", PackageCheck],
    ["/dashboard/tables", "Tables", Armchair],
  ] },
  { title: "Manage", items: [
    ["/dashboard/menu", "Menu", UtensilsCrossed],
    ["/dashboard/qr", "QR menus", QrCode],
    ["/dashboard/staff", "Staff", Users],
  ] },
  { title: "Money", items: [
    ["/dashboard/reports", "Reports", BarChart3],
    ["/dashboard/payments", "Payments", Wallet],
  ] },
  { title: "Set up", items: [
    ["/dashboard/builder", "Storefront", Palette],
  ] },
];
const nav: NavItem[] = groups.flatMap((g) => g.items);

/** What each role can open. Laravel enforces this on every request; this only hides what would be refused anyway. */
const ACCESS: Record<string, string[] | "all"> = {
  owner: "all", manager: "all",
  cashier: ["/dashboard", "/dashboard/kitchen", "/dashboard/tables", "/dashboard/pickup", "/dashboard/reports", "/dashboard/qr"],
  waiter: ["/dashboard", "/dashboard/kitchen", "/dashboard/tables", "/dashboard/pickup", "/dashboard/qr"],
  kitchen: ["/dashboard/kitchen", "/dashboard/pickup", "/dashboard/tables"],
};

/** Orders still in the kitchen (placed, preparing or ready). */
function useActiveOrders(slug: string) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let alive = true;
    const load = () => fetch(`/api/orders?store=${slug}`).then((r) => r.json())
      .then((d) => { if (alive) setN((d.orders ?? []).filter((o: { status: string }) => o.status !== "picked_up").length); })
      .catch(() => {});
    load();
    const t = setInterval(load, 4000);
    return () => { alive = false; clearInterval(t); };
  }, [slug]);
  return n;
}

function Badge({ n }: { n: number }) {
  if (!n) return null;
  return <span key={n} aria-label={`${n} active orders`} className="pop ml-auto flex h-5 min-w-5 items-center justify-center rounded-full bg-gold px-1.5 text-[11px] font-bold text-ink">{n}</span>;
}

function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const { user, business, laravel } = useSession();
  const active = useActiveOrders(business.slug);
  const [perm, setPerm] = useState<string>("default");

  const allowed = ACCESS[user.role] ?? ACCESS.cashier;
  const visible = (href: string) => allowed === "all" || allowed.includes(href);
  const items = nav.filter(([href]) => visible(href));
  const sections = groups
    .map((g) => ({ title: g.title, items: g.items.filter(([href]) => visible(href)) }))
    .filter((g) => g.items.length > 0);
  const canOpen = visible(path);

  // A role that can't see this screen goes to its first allowed one.
  useEffect(() => { if (!canOpen && items[0]) router.replace(items[0][0]); }, [canOpen, items, router]);

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- read browser permission after mount */
    if (typeof Notification !== "undefined") setPerm(Notification.permission);
    /* eslint-enable react-hooks/set-state-in-effect */
    // Already allowed on this device: make sure it is registered for push notifications too.
    void startBeams(business.slug);
    // Live alerts: online orders and kitchen-ready tickets raise a system notification.
    return listen(business.slug, (ev, d) => {
      const tag = String(d.tag ?? "");
      if (ev === "order.created" && d.source === "online") notify("New online order", `#${tag} · ${String(d.customer && (d.customer as { name?: string }).name)} · GH₵${Number(d.total).toFixed(2)}`, `order-${d.id}`);
      if (ev === "order.updated" && d.status === "ready") notify("Order ready", `#${tag} is ready to call out`, `ready-${d.id}`);
    });
  }, [business.slug]);

  async function signOut() {
    await fetch("/api/session", { method: "DELETE" });
    router.replace(laravel ? "/login" : "/");
  }

  if (!canOpen) return <div className="flex h-dvh items-center justify-center bg-canvas font-semibold text-ink/50">Loading…</div>;

  return (
    <div className="flex h-dvh bg-canvas text-ink print:block print:h-auto">
      <aside className="hidden w-64 shrink-0 flex-col overflow-y-auto bg-night p-4 text-white md:flex print:hidden">
        <Link href="/" aria-label="Queeny's Kitchen home" className="px-2 pt-2"><Logo /></Link>
        <nav aria-label="Dashboard" className="mt-6 space-y-5">
          {sections.map((section) => (
            <div key={section.title}>
              <p className="mb-1.5 px-3.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-white/35">{section.title}</p>
              <div className="space-y-0.5">
                {section.items.map(([href, label, Icon]) => {
                  const on = path === href;
                  return (
                    <Link key={href} href={href} aria-current={on ? "page" : undefined} className={`group relative flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${on ? "bg-white/[.09] text-white" : "text-white/60 hover:bg-white/[.05] hover:text-white"}`}>
                      {on && <span className="absolute -left-4 top-1/2 h-6 w-1 -translate-y-1/2 rounded-r-full bg-gold" />}
                      <Icon size={18} className={on ? "text-gold" : "text-white/45 group-hover:text-white/70"} /> {label}
                      {href === "/dashboard/kitchen" && <Badge n={active} />}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>
        <div className="mt-auto space-y-2.5 pt-6">
          <PageGuide path={path} className="w-full justify-center border-white/15 text-white/85 hover:bg-white/[.07]" />
          <Link href={`/s/${business.slug}`} target="_blank" className="flex items-center justify-between rounded-xl border border-white/15 px-3.5 py-2.5 text-sm font-medium text-white/85 transition hover:bg-white/[.07]">
            View live store <ExternalLink size={15} className="text-gold" />
          </Link>
          <div className="flex items-center gap-3 rounded-xl bg-white/[.06] p-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gold text-sm font-bold text-ink">{user.name[0]?.toUpperCase()}</span>
            <div className="min-w-0 flex-1 leading-tight"><p className="truncate text-sm font-semibold">{user.name}</p><p className="truncate text-xs capitalize text-white/50">{user.role}</p></div>
            <SoundToggle dark className="!h-8 !w-8" />
          </div>
          {perm === "default" && (
            <button onClick={async () => { const p = await enableNotifications(); setPerm(p); if (p === "granted") void startBeams(business.slug); }} className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/15 px-3 py-2 text-xs font-medium text-white/80 transition hover:bg-white/[.07]"><BellRing size={14} className="text-gold" /> Turn on order alerts</button>
          )}
          <button onClick={signOut} className="flex w-full items-center justify-center gap-2 rounded-xl px-3 py-2 text-xs font-medium text-white/45 transition hover:bg-white/[.05] hover:text-white"><LogOut size={14} /> Sign out</button>
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col print:block">
        <div className="flex items-center gap-1.5 overflow-x-auto bg-night p-2 md:hidden print:hidden">
          {items.map(([href, label]) => (
            <Link key={href} href={href} aria-current={path === href ? "page" : undefined} className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium ${path === href ? "bg-gold text-ink" : "text-white/65"}`}>{label}{href === "/dashboard/kitchen" && active > 0 && <span className="ml-1.5 rounded-full bg-white/20 px-1.5 text-[11px] font-bold">{active}</span>}</Link>
          ))}
          <Link href={`/s/${business.slug}`} target="_blank" className="shrink-0 rounded-full border border-white/20 px-4 py-2 text-sm font-medium text-white/80">View store</Link>
          <PageGuide path={path} className="ml-auto shrink-0 border-white/20 text-white/80" />
          <SoundToggle dark className="!h-9 !w-9 shrink-0" />
          <button onClick={signOut} aria-label="Sign out" className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-white/60"><LogOut size={16} /></button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto print:overflow-visible">{children}</div>
      </div>
    </div>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <SessionProvider><Shell>{children}</Shell></SessionProvider>;
}
