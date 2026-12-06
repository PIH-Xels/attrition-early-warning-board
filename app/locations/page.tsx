"use client";
import { useEffect, useMemo, useState } from "react";
import { Copy, Sparkles, TrendingDown, HeartCrack, IndianRupee, AlertTriangle, Users, GraduationCap } from "lucide-react";
import { useStore } from "@/components/Store";
import { Card, Chip, Empty, Kpi, SectionTitle, Skel } from "@/components/ui";
import PeopleTable from "@/components/PeopleTable";
import { HBar, VBar } from "@/components/Charts";
import { buildAnalytics } from "@/lib/engine";
import { inr } from "@/lib/format";

export default function Locations() {
  const { snap, view, toast } = useStore();
  const locs: any[] = snap?.locations || [];
  const allowed = view?.role === "location" ? locs.filter(l => l.location === view.name) : locs;
  const [loc, setLoc] = useState("");
  const [note, setNote] = useState<any>(null);
  const cur = loc || allowed[0]?.location || "";

  const data = useMemo(() => {
    if (!snap || !cur) return null;
    const people = (snap.people as any[]).filter(p => p.emp.location === cur);
    const emps = (snap.allEmps as any[]).filter(e => e.location === cur);
    const an = buildAnalytics(emps, people, snap.assumptions);
    const flagged = people.filter(p => p.band !== "Low").sort((a, b) => b.score - a.score);
    const mgrs: Record<string, { name: string; flagged: number; team: number; pastExits: number }> = {};
    people.forEach(p => { const m = (mgrs[p.emp.manager] ||= { name: p.emp.manager, flagged: 0, team: 0, pastExits: 0 }); m.team++; if (p.band !== "Low") m.flagged++; });
    (snap.exited as any[]).filter(e => e.location === cur).forEach(e => { const m = (mgrs[e.manager] ||= { name: e.manager, flagged: 0, team: 0, pastExits: 0 }); m.pastExits++; });
    const mlist = Object.values(mgrs);
    const coach = mlist.filter(m => m.flagged >= 2 || m.pastExits >= 2 || (m.team > 0 && m.flagged / m.team >= 0.5)).sort((a, b) => b.flagged + b.pastExits - (a.flagged + a.pastExits));
    return { people, an, flagged, mlist, coach, head: locs.find(l => l.location === cur)?.location_head };
  }, [snap, cur, locs]);

  useEffect(() => {
    if (!cur || !snap) return;
    setNote(null);
    fetch("/api/ai/locnote", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ location: cur }) }).then(r => r.json()).then(setNote).catch(() => setNote({ error: true }));
  }, [cur, snap?.people?.length, snap && JSON.stringify(snap.people.map((p: any) => p.score))]);

  if (!snap || !view) return <div className="space-y-4"><Skel h={50} /><div className="grid grid-cols-2 gap-4 lg:grid-cols-5">{[...Array(5)].map((_, i) => <Skel key={i} h={84} />)}</div><Skel h={300} /></div>;
  if (view.role === "manager") return <Card><Empty text="Locations are for HRBPs and location heads" /></Card>;
  if (!data) return <Card><Empty text="No location found" /></Card>;
  const { an } = data;
  const copy = () => {
    if (!note || note.error) return;
    const t = `Monthly note: ${cur}\n\nWhat changed: ${note.changed}\n\nTop risks:\n${note.risks.map((r: string) => "- " + r).join("\n")}\n\nManagers to coach:\n${(note.coach || []).map((r: string) => "- " + r).join("\n")}\n\nThree actions:\n${note.actions.map((r: string, i: number) => `${i + 1}. ${r}`).join("\n")}`;
    navigator.clipboard?.writeText(t); toast("Note copied");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex flex-wrap gap-2">{allowed.map(l => <button key={l.location} onClick={() => setLoc(l.location)} className={`rounded-xl border px-4 py-2 text-sm font-bold ${l.location === cur ? "border-navy bg-navy text-white" : "border-line bg-white text-ink hover:border-accent"}`}>{l.location}</button>)}</div>
        <span className="text-sm text-muted">Location head: <b className="text-ink">{data.head}</b></span>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <Kpi icon={<TrendingDown size={22} />} label="Attrition, 12 months" value={`${an.attrition12m.toFixed(1)}%`} tone="#2f5ea8" />
        <Kpi icon={<HeartCrack size={22} />} label="Exits / regretted" value={`${an.exits} / ${an.regretted}`} tone="#b0386b" />
        <Kpi icon={<IndianRupee size={22} />} label="Already lost" value={inr(an.lost)} tone="#7a4fb5" sub="Assumption-based" />
        <Kpi icon={<AlertTriangle size={22} />} label="At risk now" value={inr(data.flagged.reduce((s: number, p: any) => s + p.rupees, 0))} tone="#d98a0b" sub="Assumption-based" />
        <Kpi icon={<Users size={22} />} label="Headcount" value={String(an.headcount)} tone="#0f8a7a" />
      </div>

      <div><h3 className="mb-3 text-sm font-bold">High and Medium people</h3>
        {data.flagged.length ? <PeopleTable people={data.flagged} filters={false} link={view.role !== "location"} showScore={view.role !== "location"} /> : <Card><Empty text="Nobody flagged here" sub="A calm month. Keep the check-ins going." /></Card>}</div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card className="p-5"><SectionTitle>Flagged team members per manager</SectionTitle><VBar data={data.mlist.map(m => ({ name: m.name, value: m.flagged }))} color="#d98a0b" /></Card>
        <Card className="p-5"><SectionTitle>Managers to coach</SectionTitle>
          {data.coach.length ? <ul className="space-y-2">{data.coach.map(m => <li key={m.name} className="flex items-center gap-3 rounded-xl border border-line p-3"><GraduationCap size={18} className="text-accent" /><div className="flex-1"><p className="text-sm font-bold">{m.name}</p><p className="text-xs text-muted">{m.flagged} of {m.team} flagged{m.pastExits ? ` · ${m.pastExits} past exits` : ""}</p></div><Chip tone="#d98a0b">Coach</Chip></li>)}</ul> : <Empty text="No manager needs coaching" sub="Teams look healthy." />}
        </Card>
      </div>

      <Card className="p-5"><SectionTitle>Why people left</SectionTitle>{an.byReason.length ? <HBar data={an.byReason.map((r: any) => ({ name: r.name, value: r.exits }))} color="#7a4fb5" /> : <Empty text="No exits here in the last 12 months" />}</Card>

      <Card className="p-5">
        <SectionTitle right={<span className="flex items-center gap-2">{note && !note.error && <Chip tone={note.source === "AI" ? "#7a4fb5" : "#6b7794"}><Sparkles size={12} />{note.source === "AI" ? "AI" : "Template"}</Chip>}<button className="btn2 flex items-center gap-1.5" onClick={copy}><Copy size={14} />Copy</button></span>}>Monthly note for {data.head}</SectionTitle>
        {!note ? <div className="space-y-2"><Skel h={16} /><Skel h={16} w="70%" /><Skel h={60} /></div> : note.error ? <Empty text="Note unavailable right now" /> : (
          <div className="grid gap-5 md:grid-cols-2 text-sm">
            <div className="md:col-span-2"><p className="mb-1 text-xs font-bold text-muted">What changed</p><p>{note.changed}</p></div>
            <div><p className="mb-1 text-xs font-bold text-muted">Top 3 risks</p><ul className="list-disc space-y-1 pl-5">{note.risks.map((r: string, i: number) => <li key={i}>{r}</li>)}</ul></div>
            <div><p className="mb-1 text-xs font-bold text-muted">Managers to coach</p><ul className="list-disc space-y-1 pl-5">{(note.coach || []).map((r: string, i: number) => <li key={i}>{r}</li>)}</ul></div>
            <div className="md:col-span-2"><p className="mb-1 text-xs font-bold text-muted">Three actions</p><ol className="list-decimal space-y-1 pl-5">{note.actions.map((r: string, i: number) => <li key={i}>{r}</li>)}</ol></div>
          </div>)}
      </Card>
    </div>
  );
}
