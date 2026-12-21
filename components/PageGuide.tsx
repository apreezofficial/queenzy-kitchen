"use client";
import { useState } from "react";
import { CircleHelp, X } from "lucide-react";

type Guide = { title: string; what: string; steps: string[] };

/** Plain-language help for each dashboard screen, keyed by path. */
export const GUIDES: Record<string, Guide> = {
  "/dashboard": {
    title: "Terminal",
    what: "Where you take orders at the counter.",
    steps: [
      "Tap a dish to add it to the order on the right.",
      "Use + and − to change how many.",
      "Tap Pay to take cash, card or mobile money. A manager PIN is needed for discounts and refunds.",
    ],
  },
  "/dashboard/kitchen": {
    title: "Kitchen",
    what: "The screen the kitchen uses. It shows only paid orders.",
    steps: [
      "A new order appears in Cook these now.",
      "Tap Start cooking when you begin. Tap Food is ready when it is done.",
      "Ready orders wait in Ready to hand over. Tap Call out to call the customer.",
    ],
  },
  "/dashboard/pickup": {
    title: "Pickup",
    what: "Ready orders that customers collect themselves.",
    steps: [
      "Ask the customer for their collection code.",
      "Find the order in the list and confirm the handover.",
      "Collected orders move to Recently collected.",
    ],
  },
  "/dashboard/tables": {
    title: "Tables",
    what: "Your dining room. Each table shows Free, Taken or Being cleaned.",
    steps: [
      "Tap a table to seat guests or open its bill.",
      "Tap Being cleaned after guests leave, then Free when the table is ready.",
      "Use Draw the floor plan to set the room layout. This is optional.",
    ],
  },
  "/dashboard/menu": {
    title: "Menu",
    what: "Every dish you sell. Changes show on the terminal, your storefront and QR menus straight away.",
    steps: [
      "Tap Add a dish. Enter the name, price and a short description.",
      "Upload a real photo of the dish. Photos make people order more.",
      "Switch a dish off when you run out. It stays on the menu but cannot be ordered.",
    ],
  },
  "/dashboard/qr": {
    title: "QR menus",
    what: "Printable QR codes. Customers scan them to see the menu and order from their phone.",
    steps: [
      "Download the QR code as an SVG file.",
      "Print it and place it on each table.",
      "If you change the menu, the QR code stays the same. No reprinting needed.",
    ],
  },
  "/dashboard/staff": {
    title: "Staff",
    what: "The people who can sign in, and what each one is allowed to do.",
    steps: [
      "Tap Add a person. Choose their role: cashier, kitchen or manager.",
      "Give them the password shown on screen. It is only shown once.",
      "Set a manager PIN only for people who approve discounts and refunds.",
    ],
  },
  "/dashboard/reports": {
    title: "Reports & shift",
    what: "Your cash drawer and the day's sales.",
    steps: [
      "Open a shift and enter the opening cash (the float) before taking cash.",
      "Use Cash in or Cash out for money added or taken during the day.",
      "At the end, a manager closes the shift. Print the report before you close.",
    ],
  },
  "/dashboard/payments": {
    title: "Payments",
    what: "Money from payments, and anything that did not match.",
    steps: [
      "Check the Exceptions list each day. It shows late, duplicate or mismatched payments.",
      "To refund, choose the order and give a reason. A manager must approve.",
      "You can never refund more than was paid.",
    ],
  },
  "/dashboard/builder": {
    title: "Storefront",
    what: "What customers see when they visit your online store.",
    steps: [
      "Pick a main colour and heading style for your store.",
      "Add your logo and a header photo.",
      "Use View live store to check how it looks to customers.",
    ],
  },
};

/** A help button that opens the plain guide for the current screen. */
export default function PageGuide({ path, className = "" }: { path: string; className?: string }) {
  const [open, setOpen] = useState(false);
  const guide = GUIDES[path];
  if (!guide) return null;

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} aria-label={`How to use ${guide.title}`} className={`inline-flex items-center gap-1.5 rounded-full border border-current/20 px-3 py-1.5 text-xs font-semibold ${className}`}>
        <CircleHelp size={14} /> How this works
      </button>
      {open && (
        <div role="dialog" aria-modal="true" aria-label={`${guide.title} guide`} className="fixed inset-0 z-50 flex items-end justify-center bg-ink/40 p-0 sm:items-center sm:p-4" onClick={() => setOpen(false)}>
          <div className="nb nb-shadow w-full max-w-md bg-white p-6 sm:rounded-3xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-ink/50">Guide</p>
                <h2 className="mt-0.5 text-xl font-semibold tracking-tight">{guide.title}</h2>
              </div>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close guide" className="rounded-full p-2 hover:bg-ink/5"><X size={18} /></button>
            </div>
            <p className="mt-2 text-sm font-medium text-ink/70">{guide.what}</p>
            <ol className="mt-4 list-decimal space-y-2.5 pl-5 text-sm font-medium">
              {guide.steps.map((s) => <li key={s}>{s}</li>)}
            </ol>
            <button type="button" onClick={() => setOpen(false)} className="btn btn-green mt-6 w-full !py-3">Got it</button>
          </div>
        </div>
      )}
    </>
  );
}
