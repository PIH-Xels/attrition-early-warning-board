"use client";
import { ReactNode } from "react";
import { ArrowUp, ArrowDown, Minus, Inbox } from "lucide-react";
import { initials, colorFor, bandColor } from "@/lib/format";

export const Card = ({ children, className = "" }: { children: ReactNode; className?: string }) => <div className={`card ${className}`}>{children}</div>;

export const Avatar = ({ name, size = 36 }: { name: string; size?: number }) => (
  <div className="shrink-0 grid place-items-center rounded-full font-bold text-white" style={{ width: size, height: size, background: colorFor(name), fontSize: size * 0.36 }} aria-hidden>{initials(name)}</div>
);

export const RiskPill = ({ band, score }: { band: string; score?: number | null }) => {
  const c = bandColor(band);
  return <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-bold" style={{ background: c + "1a", color: c }}><i className="h-1.5 w-1.5 rounded-full" style={{ background: c }} />{band}{score != null ? ` · ${score}` : ""}</span>;
};

export const StatusPill = ({ s }: { s: string }) => {
  const m: Record<string, string> = { "Not started": "#6b7794", Planned: "#2f5ea8", "In progress": "#d98a0b", Done: "#1f9d6b" };
  const c = m[s] || "#6b7794";
  return <span className="whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold" style={{ background: c + "1a", color: c }}>{s}</span>;
};

export const Chip = ({ children, tone = "#16305c" }: { children: ReactNode; tone?: string }) => <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-lg px-2.5 py-1 text-xs font-semibold" style={{ background: tone + "14", color: tone }}>{children}</span>;

export const Trend = ({ t, delta }: { t: string; delta?: number }) => {
  if (t === "up") return <span className="inline-flex items-center gap-0.5 text-xs font-bold text-[#d64545]" title="Higher than last month"><ArrowUp size={14} />{delta ? `+${delta}` : ""}</span>;
  if (t === "down") return <span className="inline-flex items-center gap-0.5 text-xs font-bold text-[#1f9d6b]" title="Lower than last month"><ArrowDown size={14} />{delta}</span>;
  return <span className="inline-flex items-center text-xs font-bold text-muted" title="Same as last month"><Minus size={14} /></span>;
};

export const Skel = ({ h = 20, w = "100%", className = "" }: { h?: number; w?: string | number; className?: string }) => <div className={`skeleton ${className}`} style={{ height: h, width: w }} />;

export const Empty = ({ icon, text, sub }: { icon?: ReactNode; text: string; sub?: string }) => (
  <div className="flex flex-col items-center gap-2 px-6 py-10 text-center">
    <div className="grid h-12 w-12 place-items-center rounded-2xl bg-canvas text-muted">{icon || <Inbox size={22} />}</div>
    <p className="text-sm font-semibold">{text}</p>{sub && <p className="text-xs text-muted">{sub}</p>}
  </div>
);

export const Kpi = ({ icon, label, value, tone, sub }: { icon: ReactNode; label: string; value: string; tone: string; sub?: string }) => (
  <Card className="flex items-center gap-3 p-4">
    <div className="grid h-11 w-11 shrink-0 place-items-center rounded-xl" style={{ background: tone + "1a", color: tone }}>{icon}</div>
    <div className="min-w-0"><p className="text-xs font-semibold leading-tight text-muted">{label}</p><p className="text-lg font-bold leading-tight">{value}</p>{sub && <p className="text-xs text-muted">{sub}</p>}</div>
  </Card>
);

export const SectionTitle = ({ children, right }: { children: ReactNode; right?: ReactNode }) => <div className="mb-3 flex items-center justify-between"><h3 className="text-sm font-bold">{children}</h3>{right}</div>;

export const ScoreRing = ({ score, band, size = 120 }: { score: number; band: string; size?: number }) => {
  const r = size / 2 - 10, C = 2 * Math.PI * r, off = C * (1 - score / 100), c = bandColor(band);
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90"><circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#e9edf5" strokeWidth={10} />
        <circle className="ring-anim" cx={size / 2} cy={size / 2} r={r} fill="none" stroke={c} strokeWidth={10} strokeLinecap="round" strokeDasharray={C} strokeDashoffset={off} style={{ ["--full" as any]: C, ["--off" as any]: off }} /></svg>
      <div className="absolute text-center"><p className="text-3xl font-extrabold leading-none" style={{ color: c }}>{score}</p><p className="text-xs font-semibold text-muted">out of 100</p></div>
    </div>
  );
};
