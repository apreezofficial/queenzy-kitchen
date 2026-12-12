"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { AlertCircle, Check, Copy, Eye, EyeOff, KeyRound, Pencil, Plus, ShieldCheck, Sparkles, X } from "lucide-react";
import { play } from "@/lib/sounds";

type Member = { id: string; name: string; email: string; phone: string; role: string; active: boolean; hasPin: boolean; lastLogin: number | null; isYou: boolean; canEdit: boolean };
type Form = { id?: string; name: string; email: string; phone: string; role: string; password: string; pin: string; clearPin: boolean; active: boolean };

const ROLE_INFO: Record<string, { label: string; tone: string; text: string }> = {
  owner: { label: "Owner", tone: "bg-gold/30 text-[#6b4f00]", text: "Full access, including staff. Can approve discounts and refunds with a PIN." },
  manager: { label: "Manager", tone: "bg-mint text-forest", text: "Runs the floor and can approve discounts and refunds with a PIN. Cannot change owners." },
  cashier: { label: "Cashier", tone: "bg-sky text-[#1f4f8f]", text: "Takes orders and payments. Sees Terminal, Kitchen, Tables, Pickup, Reports and QR menus. Needs a manager PIN for discounts and refunds." },
  waiter: { label: "Waiter", tone: "bg-lilac text-[#4a3aa8]", text: "Takes table orders. Sees Terminal, Kitchen, Tables, Pickup and QR menus." },
  kitchen: { label: "Kitchen", tone: "bg-tangerine/20 text-[#9a4a14]", text: "Kitchen display and pickup only." },
};
const blank: Form = { name: "", email: "", phone: "", role: "cashier", password: "", pin: "", clearPin: false, active: true };

/** A readable password the owner can pass on: no look-alike characters (0/O, 1/l/I). */
function makePassword() {
  const chars = "abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789";
  const buf = new Uint32Array(12);
  crypto.getRandomValues(buf);
  return Array.from(buf, (n) => chars[n % chars.length]).join("");
}

function when(ms: number | null) {
  if (!ms) return "Never signed in";
  const diff = Date.now() - ms, min = Math.floor(diff / 60000);
  if (min < 1) return "Just now";
  if (min < 60) return `${min} min ago`;
  const h = Math.floor(min / 60);
  if (h < 24) return `${h} hour${h === 1 ? "" : "s"} ago`;
  const d = Math.floor(h / 24);
  return d < 14 ? `${d} day${d === 1 ? "" : "s"} ago` : new Date(ms).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

export default function Staff() {
  const [staff, setStaff] = useState<Member[]>([]);
  const [roles, setRoles] = useState<string[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [err, setErr] = useState("");
  const [form, setForm] = useState<Form | null>(null);
  const [orig, setOrig] = useState<Form | null>(null);
  const [busy, setBusy] = useState(false);
  const [formErr, setFormErr] = useState("");
  const [showPw, setShowPw] = useState(false);
  const [created, setCreated] = useState<{ name: string; email: string; password: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    const r = await fetch("/api/team");
    const d = await r.json().catch(() => ({}));
    if (!r.ok) { setErr(d.error ?? "Could not load staff."); setLoaded(true); return; }
    setErr(""); setStaff(d.staff); setRoles(d.roles); setLoaded(true);
  }, []);
  useEffect(() => { const t = setTimeout(load, 0); return () => clearTimeout(t); }, [load]);

  const open = (f: Form) => { setOrig(f); setForm(f); setFormErr(""); setShowPw(false); };
  const edit = (m: Member) => open({ id: m.id, name: m.name, email: m.email, phone: m.phone, role: m.role, password: "", pin: "", clearPin: false, active: m.active });
  const dirty = !!form && JSON.stringify(form) !== JSON.stringify(orig);
  function close() { if (dirty && !confirm("Discard your changes?")) return; setForm(null); }

  const me = form?.id ? staff.find((s) => s.id === form.id) : undefined;
  const isNew = !form?.id;
  const approver = form ? form.role === "owner" || form.role === "manager" : false;
  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => (f ? { ...f, [k]: v } : f));

  async function save() {
    if (!form) return;
    setFormErr("");
    if (!form.name.trim()) return setFormErr("Enter the person's name.");
    if (isNew && !/^\S+@\S+\.\S+$/.test(form.email.trim())) return setFormErr("Enter a valid email address.");
    if (isNew && form.password.length < 8) return setFormErr("The password needs at least 8 characters.");
    if (!isNew && form.password && form.password.length < 8) return setFormErr("The new password needs at least 8 characters.");
    if (form.pin && !/^\d{4,8}$/.test(form.pin)) return setFormErr("The PIN must be 4 to 8 digits.");
    setBusy(true);
    const body: Record<string, unknown> = isNew
      ? { name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim(), role: form.role, password: form.password, pin: approver ? form.pin : "" }
      : {
          name: form.name.trim(), phone: form.phone.trim(), role: form.role,
          ...(me && !me.isYou ? { isActive: form.active } : {}),
          ...(form.password ? { password: form.password } : {}),
          ...(approver && form.pin ? { pin: form.pin } : {}),
          ...(form.clearPin ? { pin: "" } : {}),
        };
    const r = await fetch(isNew ? "/api/team" : `/api/team/${form.id}`, { method: isNew ? "POST" : "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const d = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) { play("error"); return setFormErr(d.error ?? "Could not save."); }
    play("success");
    if (isNew) setCreated({ name: form.name.trim(), email: d.member.email, password: form.password });
    setForm(null); load();
  }

  async function copy(text: string) {
    try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* clipboard blocked */ }
  }

  const counts = useMemo(() => ({ active: staff.filter((s) => s.active).length, off: staff.filter((s) => !s.active).length }), [staff]);

  return (
    <div className="p-4 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">Staff</h1>
          <p className="mt-1 max-w-xl text-sm font-medium text-ink/60">Add the people who work here and choose what each one can open. Staff sign in at the login page with the email and password you set.</p>
        </div>
        <button onClick={() => open({ ...blank, role: roles.includes("cashier") ? "cashier" : roles[0] ?? "cashier" })} className="btn btn-sun"><Plus size={16} /> Add staff</button>
      </div>

      {err && <p className="pop mt-4 flex items-center gap-2 rounded-xl bg-blush px-3 py-2 text-sm font-medium"><AlertCircle size={15} /> {err}</p>}

      {created && (
        <div className="pop mt-5 rounded-2xl border border-leaf/40 bg-mint p-5">
          <p className="flex items-center gap-2 text-sm font-semibold text-forest"><Check size={16} /> {created.name} was added. Share these sign-in details with them.</p>
          <div className="mt-3 grid gap-2 rounded-xl bg-white p-4 text-sm sm:grid-cols-2">
            <p><span className="block text-[11px] font-medium text-ink/45">Email</span><span className="font-semibold">{created.email}</span></p>
            <p><span className="block text-[11px] font-medium text-ink/45">Password</span><span className="font-mono font-semibold">{created.password}</span></p>
          </div>
          <p className="mt-2 text-xs font-medium text-forest/80">This password is shown only now. They can ask you to reset it any time.</p>
          <div className="mt-3 flex gap-2">
            <button onClick={() => copy(`Email: ${created.email}\nPassword: ${created.password}`)} className="btn btn-white btn-sm">{copied ? <Check size={14} /> : <Copy size={14} />} {copied ? "Copied" : "Copy details"}</button>
            <button onClick={() => setCreated(null)} className="btn btn-sm text-forest hover:bg-white/60">Done</button>
          </div>
        </div>
      )}

      {loaded && !err && (
        <>
          <p className="mt-5 text-xs font-medium text-ink/50">{counts.active} active{counts.off > 0 && ` · ${counts.off} deactivated`}</p>
          <div className="nb mt-2 divide-y divide-ink/[.07] overflow-hidden bg-white">
            {staff.map((m) => {
              const info = ROLE_INFO[m.role] ?? ROLE_INFO.cashier;
              return (
                <div key={m.id} className={`flex flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3.5 sm:px-5 ${m.active ? "" : "bg-ink/[.025]"}`}>
                  <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-sm font-bold ${m.active ? "bg-night text-gold" : "bg-ink/10 text-ink/40"}`}>{m.name[0]?.toUpperCase()}</span>
                  <div className="min-w-0 flex-1 basis-48">
                    <p className={`truncate text-sm font-semibold ${m.active ? "" : "text-ink/50"}`}>{m.name}{m.isYou && <span className="ml-2 rounded-full bg-ink/[.07] px-2 py-0.5 text-[10px] font-semibold text-ink/55">You</span>}</p>
                    <p className="truncate text-xs font-medium text-ink/50">{m.email}{m.phone ? ` · ${m.phone}` : ""}</p>
                  </div>
                  <span className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${info.tone}`}>{info.label}</span>
                  {m.hasPin && <span title="Has a manager PIN" className="flex items-center gap-1 text-[11px] font-medium text-ink/45"><ShieldCheck size={13} /> PIN</span>}
                  <span className="hidden w-32 text-xs font-medium text-ink/45 md:block">{m.active ? when(m.lastLogin) : "Deactivated"}</span>
                  {m.canEdit ? (
                    <button onClick={() => edit(m)} aria-label={`Edit ${m.name}`} className="btn btn-white btn-sm"><Pencil size={13} /> Edit</button>
                  ) : <span className="w-[70px]" />}
                </div>
              );
            })}
          </div>
        </>
      )}

      {form && (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-ink/50 p-0 sm:items-center sm:p-4">
          <div className="pop max-h-[94dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">{isNew ? "Add staff" : `Edit ${me?.name ?? "staff"}`}</h2>
              <button onClick={close} aria-label="Close" className="flex h-8 w-8 items-center justify-center rounded-full bg-ink/[.06] hover:bg-ink/10"><X size={15} /></button>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <label className="block sm:col-span-2"><span className="text-xs font-semibold">Full name</span><input value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="Efua Mensah" className="field mt-1" /></label>
              <label className="block"><span className="text-xs font-semibold">Email {!isNew && <span className="font-normal text-ink/40">(cannot be changed)</span>}</span><input value={form.email} onChange={(e) => set("email", e.target.value)} disabled={!isNew} inputMode="email" autoComplete="off" placeholder="efua@example.com" className="field mt-1 disabled:bg-ink/[.04] disabled:text-ink/50" /></label>
              <label className="block"><span className="text-xs font-semibold">Phone <span className="font-normal text-ink/40">(optional)</span></span><input value={form.phone} onChange={(e) => set("phone", e.target.value)} inputMode="tel" placeholder="024 000 0000" className="field mt-1" /></label>

              <label className="block sm:col-span-2"><span className="text-xs font-semibold">Role</span>
                <select value={form.role} onChange={(e) => set("role", e.target.value)} disabled={!!me?.isYou} className="field mt-1 disabled:bg-ink/[.04]">
                  {(roles.length ? roles : ["cashier", "waiter", "kitchen"]).map((r) => <option key={r} value={r}>{ROLE_INFO[r]?.label ?? r}</option>)}
                </select>
                <span className="mt-1.5 block rounded-lg bg-ink/[.035] px-3 py-2 text-xs font-medium leading-relaxed text-ink/60">{ROLE_INFO[form.role]?.text}</span>
              </label>

              <div className="sm:col-span-2">
                <span className="text-xs font-semibold">{isNew ? "Password" : "Set a new password"} {!isNew && <span className="font-normal text-ink/40">(leave blank to keep the current one)</span>}</span>
                <div className="mt-1 flex gap-2">
                  <div className="relative min-w-0 flex-1">
                    <input value={form.password} onChange={(e) => set("password", e.target.value)} type={showPw ? "text" : "password"} autoComplete="new-password" placeholder="At least 8 characters" className="field !pr-10 font-mono" />
                    <button type="button" onClick={() => setShowPw((v) => !v)} aria-label={showPw ? "Hide password" : "Show password"} className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-ink/45 hover:bg-ink/[.06]">{showPw ? <EyeOff size={15} /> : <Eye size={15} />}</button>
                  </div>
                  <button type="button" onClick={() => { set("password", makePassword()); setShowPw(true); }} className="btn btn-white btn-sm !px-3"><Sparkles size={14} /> Generate</button>
                </div>
              </div>

              {approver && (
                <div className="sm:col-span-2">
                  <span className="flex items-center gap-1.5 text-xs font-semibold"><KeyRound size={13} /> Manager PIN <span className="font-normal text-ink/40">(4 to 8 digits)</span></span>
                  <input value={form.pin} onChange={(e) => { set("pin", e.target.value.replace(/\D/g, "").slice(0, 8)); set("clearPin", false); }} inputMode="numeric" autoComplete="off" placeholder={!isNew && me?.hasPin ? "PIN is set. Type a new one to change it" : "Used to approve discounts and refunds"} className="field mt-1 font-mono tracking-widest" />
                  {!isNew && me?.hasPin && (
                    <label className="mt-2 flex items-center gap-2 text-xs font-medium text-ink/60"><input type="checkbox" checked={form.clearPin} onChange={(e) => { set("clearPin", e.target.checked); if (e.target.checked) set("pin", ""); }} className="h-4 w-4" /> Remove this person&apos;s PIN</label>
                  )}
                </div>
              )}

              {!isNew && me && !me.isYou && (
                <div className="flex items-center justify-between gap-3 rounded-xl border border-ink/10 px-4 py-3 sm:col-span-2">
                  <span><span className="block text-sm font-semibold">Active</span><span className="text-xs font-medium text-ink/50">{form.active ? "Can sign in and work." : "Cannot sign in. Their history is kept."}</span></span>
                  <button type="button" role="switch" aria-checked={form.active} aria-label="Active" onClick={() => set("active", !form.active)} className={`relative h-6 w-11 shrink-0 rounded-full transition-colors ${form.active ? "bg-forest" : "bg-ink/20"}`}>
                    <span className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${form.active ? "left-[22px]" : "left-0.5"}`} />
                  </button>
                </div>
              )}
            </div>

            {!isNew && (form.password || (me && form.role !== me.role) || (me && !form.active && me.active)) && (
              <p className="mt-3 rounded-lg bg-butter px-3 py-2 text-xs font-medium text-[#6b4f00]">Saving will sign this person out of every device.</p>
            )}
            {formErr && <p role="alert" className="mt-4 flex items-center gap-2 rounded-xl bg-blush px-3 py-2 text-sm font-medium"><AlertCircle size={15} /> {formErr}</p>}
            <div className="mt-5 flex gap-2">
              <button onClick={close} disabled={busy} className="btn btn-white flex-1">Cancel</button>
              <button onClick={save} disabled={busy} className="btn btn-green flex-[2]">{busy ? "Saving…" : isNew ? "Add staff" : "Save changes"}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
