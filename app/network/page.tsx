"use client";
import { useEffect, useState, useMemo } from "react";
import Link from "next/link";
import { Linkedin, Mail, MessageCircle, Search, Copy, UserPlus, Users } from "lucide-react";
import { Avatar, Empty, Skel } from "@/components/ui";

const contactHref = (c: string) => (c.includes("@") ? `mailto:${c}` : `https://wa.me/${c.replace(/\D/g, "")}`);

export default function Network() {
  const [people, setPeople] = useState<any[] | null>(null);
  const [q, setQ] = useState("");
  const [copied, setCopied] = useState(false);
  const [err, setErr] = useState("");
  const load = () => fetch("/api/network", { cache: "no-store" }).then(r => r.json()).then(j => { if (j.error) throw new Error(j.error); setPeople(j.people); setErr(""); }).catch(e => setErr(e.message));
  useEffect(() => { load(); const t = setInterval(load, 15000); return () => clearInterval(t); }, []);
  const rows = useMemo(() => (people || []).filter(p => `${p.name} ${p.headline || ""} ${p.company || ""}`.toLowerCase().includes(q.toLowerCase())), [people, q]);
  const copyAll = () => {
    navigator.clipboard?.writeText(rows.map(p => `${p.name}${p.headline ? " (" + p.headline + ")" : ""}: ${p.linkedin}`).join("\n"));
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  };
  return (
    <div className="mx-auto min-h-screen max-w-2xl px-4 py-6">
      <div className="mb-5 flex items-start gap-3">
        <div className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl bg-navy text-white"><Users size={24} /></div>
        <div className="flex-1"><h1 className="text-3xl font-extrabold text-navy">Bootcamp network</h1><p className="text-sm text-muted">Mesa AI in HR Bootcamp{people ? ` · ${people.length} people` : ""}. Tap to connect on LinkedIn.</p></div>
      </div>
      <div className="mb-4 flex gap-2">
        <div className="relative flex-1"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" /><input placeholder="Search name, role or company" value={q} onChange={e => setQ(e.target.value)} style={{ paddingLeft: 34 }} /></div>
        <button onClick={copyAll} className="btn2 flex shrink-0 items-center gap-1.5" disabled={!rows.length}><Copy size={15} />{copied ? "Copied" : "Copy all"}</button>
      </div>
      {err && <p className="mb-3 rounded-lg bg-[#d64545]/10 p-3 text-sm font-semibold text-[#d64545]">{err}</p>}
      {!people && !err ? <div className="space-y-3">{[...Array(5)].map((_, i) => <Skel key={i} h={72} />)}</div> : rows.length === 0 ? (
        <div className="card"><Empty icon={<UserPlus size={22} />} text={people?.length ? "No one matches your search" : "No one has joined yet"} sub={people?.length ? "Try another name or company." : "Scan the Join QR and be the first."} /></div>
      ) : (
        <ul className="space-y-3">{rows.map(p => (
          <li key={p.id} className="card flex items-center gap-3 p-3.5">
            <Avatar name={p.name} size={46} />
            <div className="min-w-0 flex-1"><p className="truncate font-bold">{p.name}</p><p className="truncate text-xs text-muted">{[p.headline, p.company].filter(Boolean).join(" · ") || "Bootcamp participant"}</p></div>
            {p.contact && <a href={contactHref(p.contact)} target="_blank" rel="noopener noreferrer" aria-label={`Contact ${p.name}`} className="btn2 grid h-10 w-10 place-items-center !p-0">{p.contact.includes("@") ? <Mail size={17} /> : <MessageCircle size={17} />}</a>}
            <a href={p.linkedin} target="_blank" rel="noopener noreferrer" aria-label={`${p.name} on LinkedIn`} className="btn flex h-10 items-center gap-1.5 !px-3.5"><Linkedin size={17} />Connect</a>
          </li>))}</ul>
      )}
      <p className="mt-6 text-center text-sm"><Link href="/connect" className="font-semibold text-accent">Not on the list? Add yourself</Link></p>
    </div>
  );
}