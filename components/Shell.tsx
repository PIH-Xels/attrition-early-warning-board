"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, useMemo, ReactNode } from "react";
import { LayoutDashboard, Users, MapPin, PenSquare, Search, Info, ShieldCheck, UserRound, Building2, Radar } from "lucide-react";
import { useStore } from "./Store";
import { Avatar, RiskPill } from "./ui";

const TITLES: Record<string, [string, string]> = {
  "/": ["Today", "Who to talk to first, and by when"],
  "/people": ["People", "Everyone in your view, with the reasons behind each flag"],
  "/locations": ["Locations", "Attrition, risk and a monthly note for each location head"],
  "/update": ["Update inputs", "Add the latest signals. Every save recalculates instantly."],
};

const BARE = ["/connect", "/network", "/qr"];
export default function Shell({ children }: { children: ReactNode }) {
  const p = usePathname();
  if (BARE.some(b => p === b || p.startsWith(b + "/"))) return <div className="min-h-screen">{children}</div>;
  return <AppShell>{children}</AppShell>;
}

function AppShell({ children }: { children: ReactNode }) {
  const path = usePathname();
  const { view, setView, snap, visible, updated, ready } = useStore();
  const router = useRouter();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const role = view?.role;
  const highCount = visible.filter((p: any) => p.band === "High").length;
  const nav = [
    { href: "/", label: "Today", icon: LayoutDashboard, badge: highCount },
    { href: "/people", label: "People", icon: Users },
    ...(role === "hrbp" || role === "location" ? [{ href: "/locations", label: "Locations", icon: MapPin }] : []),
    ...(role === "hrbp" ? [{ href: "/update", label: "Update inputs", icon: PenSquare }] : []),
  ] as any[];
  const [title, sub] = path.startsWith("/people/") ? ["Profile", "Reasons, a first conversation and next steps"] : TITLES[path] || ["", ""];
  const results = useMemo(() => (q.length < 1 ? [] : visible.filter((p: any) => p.emp.name.toLowerCase().includes(q.toLowerCase())).slice(0, 6)), [q, visible]);
  const roleLabel = role === "hrbp" ? "HRBP" : role === "manager" ? "Manager" : role === "location" ? "Location head" : "";
  const userName = role === "hrbp" ? "HR Business Partner" : view?.name || "";
  const active = (h: string) => (h === "/" ? path === "/" : path.startsWith(h));

  return (
    <div className="min-h-screen">
      <aside className="fixed inset-y-0 left-0 hidden w-[250px] flex-col text-white min-[900px]:flex" style={{ background: "linear-gradient(180deg,#16305c 0%,#0e2043 100%)" }}>
        <div className="flex items-center gap-3 px-5 py-6">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-white/15"><Radar size={22} /></div>
          <div><p className="text-sm font-bold leading-tight">Early-Warning Board</p><p className="text-xs text-white/60">by Pih-xels</p></div>
        </div>
        <nav className="flex-1 space-y-1 px-3">
          {nav.map(n => (
            <Link key={n.href} href={n.href} className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold ${active(n.href) ? "bg-white/15 text-white" : "text-white/70 hover:bg-white/10 hover:text-white"}`}>
              <n.icon size={19} />{n.label}
              {n.badge > 0 && <span className="ml-auto rounded-full bg-[#d64545] px-2 py-0.5 text-xs font-bold text-white">{n.badge}</span>}
            </Link>
          ))}
        </nav>
        {view && (
          <div className="m-3 flex items-center gap-3 rounded-xl bg-white/10 p-3">
            <Avatar name={userName} size={36} />
            <div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{userName}</p><p className="truncate text-xs text-white/60">{roleLabel}</p></div>
            <button onClick={() => setView(null)} className="rounded-lg bg-white/15 px-2.5 py-1.5 text-xs font-bold hover:bg-white/25">Switch</button>
          </div>
        )}
      </aside>

      <div className="min-[900px]:ml-[250px]">
        <header className="sticky top-0 z-30 border-b border-line bg-white/90 backdrop-blur">
          <div className="flex items-center gap-3 px-4 py-3 md:px-8">
            <div className="min-w-0 flex-1"><h1 className="truncate text-lg font-bold">{title}</h1><p className="hidden truncate text-xs text-muted sm:block">{sub}</p></div>
            <div className="relative w-40 sm:w-72">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" />
              <input aria-label="Search people" placeholder="Search people" value={q} onChange={e => { setQ(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)} onBlur={() => setTimeout(() => setOpen(false), 150)} style={{ paddingLeft: 34 }} />
              {open && results.length > 0 && (
                <div className="card absolute left-0 right-0 top-11 z-40 overflow-hidden">
                  {results.map((p: any) => (
                    <button key={p.emp.emp_id} onMouseDown={() => { setQ(""); if (role !== "location") router.push(`/people/${p.emp.emp_id}`); }} className="flex w-full items-center gap-2 px-3 py-2 text-left hover:bg-canvas">
                      <Avatar name={p.emp.name} size={28} /><span className="flex-1 truncate text-sm font-semibold">{p.emp.name}</span><RiskPill band={p.band} />
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="hidden items-center gap-2 rounded-full bg-[#1f9d6b1a] px-3 py-1.5 text-xs font-bold text-[#1f9d6b] sm:flex"><i className="h-2 w-2 animate-pulse rounded-full bg-[#1f9d6b]" />Live{updated ? ` · updated ${updated}` : ""}</div>
          </div>
          <div className="flex items-center justify-center gap-2 bg-[#2f5ea8]/10 px-4 py-1.5 text-xs font-semibold text-accent"><Info size={14} />A score is a reason to talk, never a verdict.</div>
        </header>
        <main className="px-4 pb-28 pt-6 md:px-8 min-[900px]:pb-10">{children}</main>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-40 flex border-t border-line bg-white min-[900px]:hidden">
        {nav.map(n => (
          <Link key={n.href} href={n.href} className={`relative flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px] font-semibold ${active(n.href) ? "text-navy" : "text-muted"}`}>
            <n.icon size={21} />{n.label.split(" ")[0]}
            {n.badge > 0 && <span className="absolute right-[28%] top-1.5 rounded-full bg-[#d64545] px-1.5 text-[10px] font-bold text-white">{n.badge}</span>}
          </Link>
        ))}
        {view && <button onClick={() => setView(null)} className="flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px] font-semibold text-muted"><UserRound size={21} />Switch</button>}
      </nav>

      {ready && !view && <Welcome />}
    </div>
  );
}

function Welcome() {
  const { setView, snap } = useStore();
  const [step, setStep] = useState<"" | "manager" | "location">("");
  const managers = useMemo(() => Array.from(new Set((snap?.people || []).map((p: any) => p.emp.manager))).sort() as string[], [snap]);
  const locs = (snap?.locations || []).map((l: any) => l.location) as string[];
  const Card3 = ({ icon, t, d, onClick }: any) => (
    <button onClick={onClick} className="card flex flex-col items-start gap-2 p-5 text-left hover:-translate-y-0.5 hover:border-accent">
      <div className="grid h-11 w-11 place-items-center rounded-xl bg-navy/10 text-navy">{icon}</div><p className="font-bold">{t}</p><p className="text-xs text-muted">{d}</p>
    </button>
  );
  return (
    <div className="fixed inset-0 z-[90] grid place-items-center bg-[#0e2043]/60 p-4 backdrop-blur-sm">
      <div className="card pop w-full max-w-3xl p-6 md:p-8">
        <div className="mb-1 flex items-center gap-2 text-accent"><Radar size={20} /><span className="text-sm font-bold">Early-Warning Board · by Pih-xels</span></div>
        <h2 className="text-3xl font-extrabold">Welcome. Who is looking today?</h2>
        <p className="mb-6 mt-1 text-sm text-muted">Pick a view. You will only see what that role should. You can switch any time.</p>
        {step === "" && (
          <div className="grid gap-3 md:grid-cols-3">
            <Card3 icon={<ShieldCheck size={22} />} t="I'm an HRBP" d="See everyone, manager follow-ups and update inputs." onClick={() => setView({ role: "hrbp" })} />
            <Card3 icon={<UserRound size={22} />} t="I'm a Manager" d="See your team, log and complete actions." onClick={() => setStep("manager")} />
            <Card3 icon={<Building2 size={22} />} t="I'm a Location head" d="See High and Medium names in your location, plus counts." onClick={() => setStep("location")} />
          </div>
        )}
        {step !== "" && (
          <div>
            <p className="mb-3 text-sm font-bold">{step === "manager" ? "Pick your name" : "Pick your location"}</p>
            {!snap ? <p className="text-sm text-muted">Loading…</p> : (
              <div className="grid max-h-72 gap-2 overflow-auto sm:grid-cols-2">
                {(step === "manager" ? managers : locs).map(n => <button key={n} className="btn2 text-left" onClick={() => setView({ role: step as any, name: n })}>{n}</button>)}
              </div>
            )}
            <button className="mt-4 text-sm font-semibold text-accent" onClick={() => setStep("")}>← Back</button>
          </div>
        )}
      </div>
    </div>
  );
}
