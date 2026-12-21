"use client";
/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Crown } from "@/components/Logo";
import { Plus, Search, ShoppingBag, Gift, ShieldCheck, Truck } from "lucide-react";
import type { MenuItem, StoreSettings } from "@/lib/db";
import { ghs, useCart } from "@/lib/cart";
import SpinWheel from "./SpinWheel";
import ProductModal from "@/components/ProductModal";
import SoundToggle from "@/components/SoundToggle";
import { setSilenced } from "@/lib/sounds";

const fonts = { sans: "font-sans", serif: "font-serif", mono: "font-mono" } as const;

export default function Storefront({ store, menu, preview = false, tableInfo = null }: { store: StoreSettings; menu: MenuItem[]; preview?: boolean; tableInfo?: { table: string; token: string } | null }) {
  const { cart, addMany, count } = useCart(store.slug);
  const [cat, setCat] = useState("All");
  const [q, setQ] = useState("");
  const [spin, setSpin] = useState(false);
  const [open, setOpen] = useState<MenuItem | null>(null);
  // Sounds and Play & win only exist here when the owner has switched them on.
  const soundOn = store.soundEnabled === true, spinOn = store.spinEnabled === true;
  useEffect(() => { setSilenced(!soundOn && !preview); return () => setSilenced(false); }, [soundOn, preview]);
  // Remember a verified table QR for checkout.
  useEffect(() => {
    if (tableInfo && !preview) sessionStorage.setItem(`pasta:table:${store.slug}`, JSON.stringify(tableInfo));
  }, [tableInfo, preview, store.slug]);

  const dishes = menu.filter((m) => m.category !== "Extras");
  const extras = menu.filter((m) => m.category === "Extras");
  const cats = ["All", ...Array.from(new Set(dishes.map((m) => m.category)))];
  const items = useMemo(
    () => dishes.filter((m) => (cat === "All" || m.category === cat) && m.name.toLowerCase().includes(q.toLowerCase())),
    [dishes, cat, q],
  );
  const total = menu.reduce((s, m) => s + (cart[m.id] ?? 0) * m.price, 0);
  const brand = store.primaryColor;

  return (
    <div className="min-h-screen bg-canvas">
      <header className="relative">
        <div className="h-52 bg-cover bg-center sm:h-64" style={{ backgroundImage: `url(${store.headerImage})` }} />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" />
      </header>

      <div className="relative mx-auto -mt-16 max-w-5xl px-4">
        <div className="nb nb-shadow flex flex-wrap items-center gap-4 bg-white p-4 sm:p-5">
          <div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl text-3xl font-semibold text-white" style={{ background: brand }}>
            {store.logo ? <img src={store.logo} alt="" className="h-full w-full object-cover" /> : <Crown size={36} />}
          </div>
          <div className="min-w-[9rem] flex-1">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-widest" style={{ color: brand }}>
              <span className="pulse-ring inline-block h-2 w-2 rounded-full bg-leaf" /> Open for orders{tableInfo ? ` · Table ${tableInfo.table}` : ""}
            </p>
            <h1 className={`text-2xl font-semibold leading-tight tracking-tight sm:text-3xl ${fonts[store.headingFont]}`}>{store.name}</h1>
            <p className="mt-0.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold text-ink/60">
              <span className="flex items-center gap-1"><Truck size={13} /> Pickup or delivery</span>
              <span className="flex items-center gap-1"><ShieldCheck size={13} /> MoMo &amp; card</span>
            </p>
          </div>
          {!preview && (soundOn || spinOn) && (
            <div className="flex w-full gap-2 sm:w-auto">
              {soundOn && <SoundToggle className="!h-[38px] !w-[38px] shrink-0" />}
              {spinOn && <button onClick={() => setSpin(true)} className="btn btn-sun btn-sm flex-1 sm:flex-none"><Gift size={15} /> Play &amp; win</button>}
            </div>
          )}
        </div>
      </div>

      <main className="mx-auto max-w-5xl px-4 pb-32 pt-8">
        <div className="mb-5 flex flex-wrap items-center gap-3">
          <h2 className={`mr-auto text-2xl font-semibold tracking-tight ${fonts[store.headingFont]}`}>Our Menu</h2>
          <div className="relative w-full sm:w-64">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink/40" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search menu" className="field !rounded-full !py-2.5 !pl-10" />
          </div>
        </div>
        <div className="no-scrollbar mb-6 flex gap-2 overflow-x-auto pb-1">
          {cats.map((c) => (
            <button
              key={c}
              onClick={() => setCat(c)}
              className="shrink-0 rounded-full px-4 py-1.5 text-sm font-bold transition"
              style={cat === c ? { background: brand, color: "#fff" } : { background: "#fff" }}
            >
              {c}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-4 sm:gap-5 md:grid-cols-3">
          {items.map((m) => (
            <button
              key={m.id}
              onClick={() => setOpen(m)}
              className="nb nb-lift group overflow-hidden bg-white text-left !rounded-3xl"
            >
              <div className="relative overflow-hidden">
                {m.image ? (
                  <img src={m.image} alt={m.name} className="h-36 w-full object-cover transition duration-500 sm:h-44" />
                ) : (
                  <div aria-hidden className="flex h-36 w-full items-center justify-center text-4xl font-semibold text-ink/25 sm:h-44" style={{ background: "#f1f3ef" }}>{m.name.slice(0, 1)}</div>
                )}
                <span className="absolute bottom-2 right-2 flex h-9 w-9 items-center justify-center rounded-full bg-white transition" style={{ color: brand }}>
                  <Plus size={18} strokeWidth={3} />
                </span>
              </div>
              <div className="p-3.5">
                <p className="truncate font-semibold">{m.name}</p>
                <p className="mt-0.5 line-clamp-1 text-xs font-medium text-ink/55">{m.description}</p>
                <p className="mt-2 font-semibold" style={{ color: brand }}>{ghs(m.price)}</p>
              </div>
            </button>
          ))}
        </div>
        {!items.length && <p className="py-16 text-center font-semibold text-ink/50">No dishes match your search.</p>}
      </main>

      {!preview && count > 0 && (
        <Link
          href={`/s/${store.slug}/checkout`}
          className="pop btn btn-ink fixed bottom-5 left-1/2 z-40 !w-[calc(100%-2rem)] max-w-md -translate-x-1/2 !justify-between !py-4 !text-base"
          style={{ background: brand }}
        >
          <span className="flex items-center gap-2"><ShoppingBag size={18} /> View cart · {count}</span>
          <span>{ghs(total)}</span>
        </Link>
      )}
      {open && <ProductModal item={open} extras={extras} brand={brand} onClose={() => setOpen(null)} onAdd={(ids) => !preview && addMany(ids)} />}
      {spin && spinOn && <SpinWheel onClose={() => setSpin(false)} slug={store.slug} />}
    </div>
  );
}
