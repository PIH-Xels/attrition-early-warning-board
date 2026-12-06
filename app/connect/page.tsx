"use client";
import { useState } from "react";
import Link from "next/link";
import { Users, CheckCircle2, Linkedin } from "lucide-react";

export default function Connect() {
  const [f, setF] = useState({ name: "", linkedin: "", headline: "", company: "", contact: "", website: "" });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [done, setDone] = useState(false);
  const set = (k: string) => (e: any) => setF({ ...f, [k]: e.target.value });
  const submit = async (e: any) => {
    e.preventDefault(); setBusy(true); setErr("");
    const r = await fetch("/api/network", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(f) });
    const j = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok || j.error) return setErr(j.error || "Something went wrong, please try again");
    setDone(true);
  };
  return (
    <div className="mx-auto min-h-screen max-w-md px-4 py-8">
      <div className="mb-6 text-center">
        <div className="mx-auto mb-3 grid h-14 w-14 place-items-center rounded-2xl bg-navy text-white"><Users size={28} /></div>
        <h1 className="text-3xl font-extrabold text-navy">Join the network</h1>
        <p className="mt-1 text-sm text-muted">Mesa AI in HR Bootcamp. Add yourself so everyone here can connect with you.</p>
      </div>
      {done ? (
        <div className="card pop p-6 text-center">
          <CheckCircle2 size={44} className="mx-auto mb-3 text-[#1f9d6b]" />
          <h2 className="text-lg font-bold">You are in!</h2>
          <p className="mb-5 mt-1 text-sm text-muted">Now go and connect with everyone else.</p>
          <Link href="/network" className="btn block">See everyone's LinkedIn</Link>
        </div>
      ) : (
        <form onSubmit={submit} className="card space-y-4 p-5">
          <div><label>Your name *</label><input required maxLength={80} value={f.name} onChange={set("name")} placeholder="e.g. Priya Sharma" autoComplete="name" /></div>
          <div><label>LinkedIn profile link *</label><input required value={f.linkedin} onChange={set("linkedin")} placeholder="linkedin.com/in/your-name" inputMode="url" autoCapitalize="none" /></div>
          <div><label>Role (optional)</label><input maxLength={100} value={f.headline} onChange={set("headline")} placeholder="e.g. HR Business Partner" /></div>
          <div><label>Company (optional)</label><input maxLength={80} value={f.company} onChange={set("company")} placeholder="e.g. Arrowhead" /></div>
          <div><label>Email or WhatsApp (optional)</label><input maxLength={100} value={f.contact} onChange={set("contact")} placeholder="you@email.com or +91..." /></div>
          <input tabIndex={-1} autoComplete="off" aria-hidden className="hidden" value={f.website} onChange={set("website")} />
          {err && <p className="rounded-lg bg-[#d64545]/10 p-3 text-sm font-semibold text-[#d64545]" role="alert">{err}</p>}
          <button className="btn flex w-full items-center justify-center gap-2" disabled={busy}><Linkedin size={18} />{busy ? "Saving…" : "Add me to the network"}</button>
          <p className="text-center text-xs text-muted">Everything you add here is visible to everyone who scans the directory QR. Only share what you are happy to share.</p>
        </form>
      )}
      <p className="mt-5 text-center text-sm"><Link href="/network" className="font-semibold text-accent">View the directory</Link></p>
    </div>
  );
}