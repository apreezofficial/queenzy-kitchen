"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { Check, Loader2, MousePointer2, RotateCcw, ShieldCheck, Truck } from "lucide-react";

type Method = "momo" | "card" | null;
type Pay = "idle" | "paying" | "paid";

const STEPS = ["Placed", "Preparing", "Ready for pickup"] as const;

/**
 * The "ordering that feels effortless" section as a working demo. A cursor plays the customer: it picks mobile money, presses pay,
 * then the order moves from placed to preparing to ready. Anyone can take over by clicking; "Replay" brings the cursor back.
 * With reduced motion it shows the finished state and no moving cursor.
 */
export default function OrderingDemo() {
  const root = useRef<HTMLDivElement>(null);
  const momoBtn = useRef<HTMLButtonElement>(null);
  const payBtn = useRef<HTMLButtonElement>(null);
  const trackCard = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const replayRef = useRef<() => void>(() => {});

  const [method, setMethod] = useState<Method>(null);
  const [pay, setPay] = useState<Pay>("idle");
  const [step, setStep] = useState(0); // 0 nothing yet, 1 placed, 2 preparing, 3 ready
  const [cursor, setCursor] = useState({ x: 40, y: 40, down: false, show: false });
  const [auto, setAuto] = useState(true);

  const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; };
  const later = useCallback((ms: number, fn: () => void) => { timers.current.push(window.setTimeout(fn, ms)); }, []);

  const moveTo = useCallback((el: HTMLElement | null, dx = 0.55, dy = 0.6) => {
    if (!el || !root.current) return;
    const r = root.current.getBoundingClientRect(), t = el.getBoundingClientRect();
    setCursor((c) => ({ ...c, show: true, x: t.left - r.left + t.width * dx, y: t.top - r.top + t.height * dy }));
  }, []);
  const click = useCallback((fn: () => void) => {
    setCursor((c) => ({ ...c, down: true }));
    later(160, () => { setCursor((c) => ({ ...c, down: false })); fn(); });
  }, [later]);

  // After a payment is confirmed the order moves through the kitchen on its own.
  const progress = useCallback(() => {
    setPay("paid"); setStep(1);
    later(1500, () => setStep(2));
    later(3300, () => setStep(3));
  }, [later]);

  const play = useCallback(() => {
    clear();
    setMethod(null); setPay("idle"); setStep(0);
    // Appear just beside the first button (hidden), then glide onto it.
    if (root.current && momoBtn.current) {
      const r = root.current.getBoundingClientRect(), t = momoBtn.current.getBoundingClientRect();
      setCursor({ x: t.left - r.left - 70, y: t.top - r.top - 50, down: false, show: false });
    }
    later(300, () => moveTo(momoBtn.current));
    later(1500, () => click(() => setMethod("momo")));
    later(2500, () => moveTo(payBtn.current));
    later(3500, () => click(() => setPay("paying")));
    later(4500, () => progress());
    later(5600, () => moveTo(trackCard.current, 0.5, 0.45));
    later(12500, () => replayRef.current()); // loop
  }, [later, moveTo, click, progress]);

  useEffect(() => { replayRef.current = play; }, [play]);

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- start the demo after mount, or show the finished state for reduced motion */
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setAuto(false); setMethod("momo"); setPay("paid"); setStep(3); setCursor((c) => ({ ...c, show: false }));
      return;
    }
    // Only run while the section is on screen, so it starts when the visitor gets here.
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { play(); io.disconnect(); } }, { threshold: 0.35 });
    if (root.current) io.observe(root.current);
    /* eslint-enable react-hooks/set-state-in-effect */
    return () => { io.disconnect(); clear(); };
  }, [play]);

  // A real tap takes over from the cursor and starts from a clean state, so the buttons are always usable.
  function takeOver() {
    if (!auto) return;
    clear(); setAuto(false); setCursor((c) => ({ ...c, show: false, down: false }));
    setMethod(null); setPay("idle"); setStep(0);
  }
  function replay() { setAuto(true); play(); }

  function payNow() {
    if (!method || pay !== "idle") return;
    setPay("paying");
    later(1200, progress);
  }

  return (
    <div ref={root} onPointerDown={takeOver} className="relative mt-10">
      <div className="grid gap-5 lg:grid-cols-2">
        <article className="overflow-hidden rounded-[2rem] border-2 border-ink bg-forest p-6 text-white sm:p-8">
          <div className="rounded-2xl bg-cream p-5 text-ink shadow-lg">
            <p className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-widest text-forest"><ShieldCheck size={15} /> Secure payment</p>
            <div className="mt-3 space-y-2 text-sm font-bold">
              <div className="flex justify-between"><span>Smoky jollof, assorted meat</span><span>GH₵120.00</span></div>
              <div className="flex justify-between"><span>Fried plantain</span><span>GH₵10.00</span></div>
              <div className="flex justify-between border-t-2 border-ink/10 pt-2 text-base font-extrabold"><span>Total</span><span>GH₵130.00</span></div>
            </div>
            <div className="mt-4 flex gap-2 text-xs font-extrabold">
              <button ref={momoBtn} type="button" aria-disabled={pay !== "idle"} onClick={() => pay === "idle" && setMethod("momo")} aria-pressed={method === "momo"} className={`rounded-full border-2 border-ink px-3 py-1.5 transition ${method === "momo" ? "bg-gold shadow-[2px_2px_0_#06140d]" : "bg-white hover:bg-butter"}`}>Mobile money</button>
              <button type="button" aria-disabled={pay !== "idle"} onClick={() => pay === "idle" && setMethod("card")} aria-pressed={method === "card"} className={`rounded-full border-2 border-ink px-3 py-1.5 transition ${method === "card" ? "bg-gold shadow-[2px_2px_0_#06140d]" : "bg-white hover:bg-butter"}`}>Card</button>
            </div>
            <button ref={payBtn} type="button" onClick={payNow} aria-disabled={!method || pay !== "idle"} className={`mt-4 flex w-full items-center justify-center gap-2 rounded-xl border-2 border-ink py-3 text-sm font-extrabold transition ${pay === "paid" ? "bg-leaf text-ink" : method ? "bg-ink text-white hover:bg-forest" : "bg-ink/10 text-ink/40"}`}>
              {pay === "paying" ? <><Loader2 size={16} className="animate-spin" /> Confirming with your provider…</> : pay === "paid" ? <><Check size={16} /> Payment confirmed</> : <>Pay GH₵130.00</>}
            </button>
          </div>
          <h3 className="mt-7 font-display text-2xl font-semibold sm:text-3xl">Pay your way</h3>
          <p className="mt-1 max-w-md text-sm font-medium text-silver/80">Mobile money or card, confirmed instantly. Your order goes to the kitchen the moment your payment is verified.</p>
        </article>

        <article className="overflow-hidden rounded-[2rem] border-2 border-ink bg-gold p-6 sm:p-8">
          <div ref={trackCard} className="rounded-2xl bg-cream p-5 shadow-lg">
            <p className="flex items-center justify-between text-xs font-extrabold uppercase tracking-widest text-forest">
              <span className="flex items-center gap-2"><Truck size={15} /> Order #214</span>
              <span className={`rounded-full px-2.5 py-1 text-[10px] ${step === 0 ? "bg-ink/10 text-ink/45" : step === 3 ? "bg-leaf text-ink" : "bg-butter text-ink"}`}>{step === 0 ? "Waiting for payment" : step === 3 ? "Ready" : "In the kitchen"}</span>
            </p>
            <ol className="mt-4 space-y-3 text-sm font-bold">
              {STEPS.map((l, i) => {
                const done = step > i;
                const now = step > 0 && step < 3 && step === i; // the step the kitchen is working on right now
                return (
                  <li key={l} className="flex items-center gap-3">
                    <span className={`flex h-7 w-7 items-center justify-center rounded-full border-2 border-ink transition-all duration-500 ${done ? "scale-100 bg-forest text-white" : now ? "bg-gold" : "bg-white text-ink/30"}`}>{done ? <Check size={14} /> : now ? <Loader2 size={13} className="animate-spin" /> : null}</span>
                    <span className={`transition-colors duration-500 ${done || now ? "" : "text-ink/40"}`}>{l}</span>
                  </li>
                );
              })}
            </ol>
            <div className={`mt-4 overflow-hidden rounded-xl border-2 border-dashed border-ink/30 transition-all duration-500 ${step === 3 ? "max-h-20 opacity-100" : "max-h-0 border-0 opacity-0"}`}>
              <p className="px-4 py-3 text-center text-sm font-extrabold">Pickup code <span className="ml-1 rounded-lg bg-ink px-2.5 py-1 font-display tracking-[0.25em] text-gold">4821</span></p>
            </div>
          </div>
          <h3 className="mt-7 font-display text-2xl font-semibold sm:text-3xl">Watch it come together</h3>
          <p className="mt-1 max-w-md text-sm font-medium text-ink/70">Follow your order live, then collect it with your pickup code. No guessing, no waiting by the counter.</p>
        </article>
      </div>

      {auto ? (
        <div aria-hidden="true" className="pointer-events-none absolute left-0 top-0 z-20 transition-[transform,opacity] duration-[900ms] ease-[cubic-bezier(.4,0,.2,1)]" style={{ transform: `translate(${cursor.x}px, ${cursor.y}px)`, opacity: cursor.show ? 1 : 0 }}>
          <span className={`absolute -left-3.5 -top-3.5 h-7 w-7 rounded-full bg-ink/25 transition duration-150 ${cursor.down ? "scale-100 opacity-100" : "scale-50 opacity-0"}`} />
          <MousePointer2 size={26} className={`fill-ink text-white drop-shadow-md transition-transform duration-150 ${cursor.down ? "scale-90" : ""}`} />
          <span className="ml-4 -mt-1 block w-fit rounded-full bg-ink px-2.5 py-0.5 text-[10px] font-extrabold text-gold">Customer</span>
        </div>
      ) : (
        <div className="mt-4 flex justify-center">
          <button type="button" onClick={replay} className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-white px-4 py-2 text-xs font-extrabold transition hover:bg-butter"><RotateCcw size={13} /> Replay the demo</button>
        </div>
      )}
    </div>
  );
}
