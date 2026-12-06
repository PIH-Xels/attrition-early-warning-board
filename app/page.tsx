"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo } from "react";
import { TrendingDown, HeartCrack, IndianRupee, AlertTriangle, Flame, Gauge, MessageCircle, CheckCheck, ChevronRight, Clock, Sparkles, Trophy, UserCheck, Users, ClipboardList } from "lucide-react";
import { useStore } from "@/components/Store";
import { Avatar, Card, Chip, Empty, Kpi, RiskPill, SectionTitle, Skel, StatusPill, Trend } from "@/components/ui";
import { RiskDonut, HBar, VBar, ValueScatter, TrendLine } from "@/components/Charts";
import { inr } from "@/lib/format";
import { topReasonText, TODAY, daysBetween } from "@/lib/engine";

function Row({ p, link, showScore }: { p: any; link: boolean; showScore: boolean }) {
  const body = (
    <div className="flex items-center gap-3 rounded-xl px-3 py-3 hover:bg-canvas">
      <Avatar name={p.emp.name} />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-bold">{p.emp.name} <span className="font-medium text-muted">· {p.emp.role}</span></p>
        <p className="truncate text-xs text-muted">{p.emp.location} · {p.emp.manager}</p>
        <p className="mt-0.5 truncate text-xs font-semibold text-ink/80">{topReasonText(p)}</p>
        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 2xl:hidden"><span className="num text-xs font-bold">{inr(p.rupees)}</span><Chip tone={p.band === "High" ? "#d64545" : "#d98a0b"}><Clock size={12} />{p.dueLabel}</Chip><StatusPill s={p.actionStatus} /></div>
      </div>
      <div className="hidden shrink-0 flex-col items-end gap-1 2xl:flex"><span className="num text-sm font-bold">{inr(p.rupees)}</span><span className="flex items-center gap-1.5"><Chip tone={p.band === "High" ? "#d64545" : "#d98a0b"}><Clock size={12} />{p.dueLabel}</Chip><StatusPill s={p.actionStatus} /></span></div>
      {link && <ChevronRight size={18} className="shrink-0 text-muted" />}
    </div>
  );
  return link ? <Link href={`/people/${p.emp.emp_id}`} className="block">{body}</Link> : body;
}

export default function Today() {
  const { snap, error, view, visible, scopePeople, analytics, post } = useStore();
  const router = useRouter();
  const role = view?.role;
  const lists = useMemo(() => {
    const by = (b: string) => visible.filter((p: any) => p.band === b).sort((x: any, y: any) => y.score - x.score || y.rupees - x.rupees);
    return { high: by("High"), med: by("Medium") };
  }, [visible]);

  if (error) return <Card className="p-6"><Empty text="We could not load the data" sub={error} /></Card>;
  if (!snap || !analytics) return <div className="space-y-4"><div className="grid gap-4 lg:grid-cols-2"><Skel h={300} /><Skel h={300} /></div><div className="grid grid-cols-2 gap-4 lg:grid-cols-4">{[...Array(8)].map((_, i) => <Skel key={i} h={84} />)}</div><Skel h={280} /></div>;
  if (!view) return null;

  const showScore = role !== "location";
  const link = role !== "location";
  const flagged = scopePeople.filter((p: any) => p.band !== "Low");
  const atRisk = flagged.reduce((s: number, p: any) => s + p.rupees, 0);
  const actions = (snap.actions as any[]).filter(a => scopePeople.some((p: any) => p.emp.emp_id === a.emp_id));
  const done = actions.filter(a => a.status === "Done").length;
  const due = flagged.filter((p: any) => p.actionStatus === "Not started").length;
  const high = scopePeople.filter((p: any) => p.band === "High").length, med = scopePeople.filter((p: any) => p.band === "Medium").length;
  const low = scopePeople.length - high - med;
  const byLoc: Record<string, number> = {}; flagged.forEach((p: any) => (byLoc[p.emp.location.replace(" Store Cluster", "").replace(" Site", "")] = (byLoc[p.emp.location.replace(" Store Cluster", "").replace(" Site", "")] || 0) + p.rupees));
  const locData = Object.entries(byLoc).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value);
  const keyNames: Record<string, string> = { mgr: "Manager changes", rating: "Rating dropped", eng: "Low engagement", tenure: "Under 1 year tenure", leaves: "Monday/Friday leaves", pay: "Pay below band", raise: "Long since last raise", "1on1": "No recent 1:1", esc: "Escalations" };
  const rcount: Record<string, number> = {}; flagged.forEach((p: any) => p.reasons.forEach((r: any) => (rcount[keyNames[r.key]] = (rcount[keyNames[r.key]] || 0) + 1)));
  const reasonData = Object.entries(rcount).map(([name, value]) => ({ name, value })).sort((a, b) => b.value - a.value).slice(0, 7);
  const wins = scopePeople.filter((p: any) => p.input && p.input.engagement_score >= 9 && (p.stale1on1 ?? 99) <= 14 && p.input.months_since_last_raise <= 6);
  const mgrs = Array.from(new Set(scopePeople.map((p: any) => p.emp.manager))) as string[];
  const zero = mgrs.filter(m => scopePeople.filter((p: any) => p.emp.manager === m).every((p: any) => p.band === "Low"));
  const followups = mgrs.map(m => {
    const team = scopePeople.filter((p: any) => p.emp.manager === m); const fl = team.filter((p: any) => p.band !== "Low");
    const ns = fl.filter((p: any) => p.actionStatus === "Not started").length;
    const overdue = fl.filter((p: any) => p.openAction && p.openAction.due_date < TODAY).length;
    return { m, flagged: fl.length, notStarted: ns, overdue, team: team.length };
  }).filter(x => x.flagged > 0).sort((a, b) => b.notStarted - a.notStarted || b.flagged - a.flagged);

  const Block = ({ title, tone, list, sub }: any) => (
    <Card className="flex flex-col p-4">
      <div className="mb-2 flex items-center justify-between px-1"><div><h2 className="text-base font-bold">{title}</h2><p className="text-xs text-muted">{sub}</p></div><span className="grid h-8 min-w-8 place-items-center rounded-full px-2 text-sm font-bold text-white" style={{ background: tone }}>{list.length}</span></div>
      <div className="max-h-[420px] divide-y divide-line overflow-auto">{list.length ? list.map((p: any) => <Row key={p.emp.emp_id} p={p} link={link} showScore={showScore} />) : <Empty icon={<CheckCheck size={22} />} text="Nobody here right now" sub="Great news. Keep your regular check-ins going." />}</div>
    </Card>
  );

  return (
    <div className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-2">
        <Block title="Act within 24 hours" sub="High risk: start a conversation today" tone="#d64545" list={lists.high} />
        <Block title="Act within 3 days" sub="Medium risk: book a conversation this week" tone="#d98a0b" list={lists.med} />
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Kpi icon={<TrendingDown size={22} />} label="Attrition, last 12 months" value={`${analytics.attrition12m.toFixed(1)}%`} tone="#2f5ea8" sub={`${analytics.exits} exits`} />
        <Kpi icon={<HeartCrack size={22} />} label="Regretted exits" value={`${analytics.regrettedPct.toFixed(0)}%`} tone="#b0386b" sub={`${analytics.regretted} of ${analytics.exits}`} />
        <Kpi icon={<IndianRupee size={22} />} label="Already lost to exits" value={inr(analytics.lost)} tone="#7a4fb5" sub="Assumption-based" />
        <Kpi icon={<AlertTriangle size={22} />} label="At risk now" value={inr(atRisk)} tone="#d98a0b" sub="Assumption-based" />
        <Kpi icon={<Flame size={22} />} label="High" value={String(high)} tone="#d64545" sub="people" />
        <Kpi icon={<Gauge size={22} />} label="Medium" value={String(med)} tone="#d98a0b" sub="people" />
        <Kpi icon={<MessageCircle size={22} />} label="Conversations due" value={String(due)} tone="#2f5ea8" sub="flagged, not started" />
        <Kpi icon={<CheckCheck size={22} />} label="Actions done" value={String(done)} tone="#1f9d6b" sub="completed so far" />
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="p-5"><SectionTitle>Risk split</SectionTitle><RiskDonut high={high} med={med} low={low} /></Card>
        <Card className="p-5"><SectionTitle right={<Chip tone="#d98a0b">Assumption</Chip>}>Rupees at risk by location</SectionTitle>{locData.length ? <VBar data={locData} money color="#2f5ea8" /> : <Empty text="No one flagged" />}</Card>
        <Card className="p-5"><SectionTitle>Top reasons</SectionTitle>{reasonData.length ? <HBar data={reasonData} color="#d98a0b" /> : <Empty text="No reasons to show" />}</Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <Card className="p-5 lg:col-span-3"><SectionTitle right={<span className="text-xs text-muted">Click a dot to open the person</span>}>Value vs risk</SectionTitle><ValueScatter points={scopePeople} onPick={id => link && router.push(`/people/${id}`)} /></Card>
        <Card className="p-5 lg:col-span-2"><SectionTitle>Attrition trend, 12 months</SectionTitle><TrendLine data={analytics.trend} /></Card>
      </div>
      <Card className="p-5"><SectionTitle>Why people left</SectionTitle>{analytics.byReason.length ? <HBar data={analytics.byReason.map((r: any) => ({ name: r.name, value: r.exits }))} color="#7a4fb5" height={Math.max(160, analytics.byReason.length * 40)} /> : <Empty text="No exits in this view" />}</Card>

      <Card className="border-[#1f9d6b]/30 bg-[#1f9d6b]/[0.04] p-5">
        <SectionTitle right={<Sparkles size={18} color="#1f9d6b" />}>What's working</SectionTitle>
        <div className="grid gap-4 md:grid-cols-3">
          <div><p className="mb-2 flex items-center gap-2 text-xs font-bold text-[#1f9d6b]"><Trophy size={14} />Strong signals to repeat</p>
            {wins.length ? wins.map((p: any) => <p key={p.emp.emp_id} className="mb-1 text-sm"><b>{p.emp.name}</b> <span className="text-muted">· engaged, recent 1:1 and raise</span></p>) : <p className="text-sm text-muted">No standout wins yet.</p>}</div>
          <div><p className="mb-2 flex items-center gap-2 text-xs font-bold text-[#1f9d6b]"><UserCheck size={14} />Managers with zero flags</p>
            {zero.length ? zero.map(m => <p key={m} className="mb-1 text-sm font-semibold">{m}</p>) : <p className="text-sm text-muted">Every team has someone to talk to.</p>}</div>
          <div><p className="mb-2 flex items-center gap-2 text-xs font-bold text-[#1f9d6b]"><CheckCheck size={14} />Conversations completed</p><p className="text-3xl font-extrabold text-[#1f9d6b]">{done}</p><p className="text-xs text-muted">actions marked done</p></div>
        </div>
      </Card>

      {role === "hrbp" && (
        <Card className="p-5">
          <SectionTitle right={<ClipboardList size={18} className="text-muted" />}>Manager follow-ups</SectionTitle>
          {followups.length ? (
            <div className="overflow-x-auto"><table className="w-full text-sm"><thead><tr className="text-left text-xs text-muted"><th className="pb-2">Manager</th><th className="num pb-2">Team</th><th className="num pb-2">Flagged</th><th className="num pb-2">Not started</th><th className="num pb-2">Overdue</th></tr></thead>
              <tbody>{followups.map(f => <tr key={f.m} className="border-t border-line"><td className="py-2.5 font-semibold">{f.m}</td><td className="num">{f.team}</td><td className="num">{f.flagged}</td><td className="num">{f.notStarted > 0 ? <Chip tone="#d98a0b">{f.notStarted}</Chip> : "0"}</td><td className="num">{f.overdue > 0 ? <Chip tone="#d64545">{f.overdue}</Chip> : "0"}</td></tr>)}</tbody></table></div>
          ) : <Empty icon={<Users size={22} />} text="No manager follow-ups pending" />}
        </Card>
      )}
    </div>
  );
}
