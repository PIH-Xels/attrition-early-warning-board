"use client";
import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Briefcase, MapPin, UserRound, CalendarClock, Sparkles, Lock, FileText, History, Calculator, Check, Play } from "lucide-react";
import { useStore } from "@/components/Store";
import { Avatar, Card, Chip, Empty, RiskPill, ScoreRing, SectionTitle, Skel, StatusPill, Trend } from "@/components/ui";
import { inr } from "@/lib/format";
import { addDays, TODAY, fmtDay } from "@/lib/engine";

const TYPES = ["Stay interview", "Pay review", "Role change", "Mentor", "Coaching"];

export default function Profile() {
  const { id } = useParams<{ id: string }>();
  const { snap, view, visible, post } = useStore();
  const [guide, setGuide] = useState<any>(null);
  const [form, setForm] = useState<any>({ action_type: TYPES[0], owner: "Manager", note: "", due_date: "" });
  const p = visible.find((x: any) => x.emp.emp_id === id);

  useEffect(() => {
    if (!p) return;
    setGuide(null);
    fetch("/api/ai/guide", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ emp_id: id }) }).then(r => r.json()).then(setGuide).catch(() => setGuide({ error: true }));
  }, [id, p?.score, !!p]);
  useEffect(() => { if (p) setForm((f: any) => ({ ...f, owner: view.role === "hrbp" ? "HRBP" : "Manager", due_date: p.band === "High" ? TODAY : p.band === "Medium" ? addDays(TODAY, 3) : addDays(TODAY, 7) })); }, [p?.emp.emp_id, p?.band]);

  if (!snap || !view) return <div className="space-y-4"><Skel h={160} /><Skel h={220} /></div>;
  if (view.role === "location") return <Card><Empty icon={<Lock size={22} />} text="Profiles are for HRBPs and managers" sub="As a location head you see names and counts. Ask the HRBP for details." /></Card>;
  if (!p) return <Card><Empty icon={<Lock size={22} />} text="This person is not in your view" sub="Managers see only their own team." /></Card>;

  const issues = (snap.issues as any[]).filter(i => i.emp_id === id);
  const acts = (snap.actions as any[]).filter(a => a.emp_id === id);
  const a = snap.assumptions;
  const submit = async (e: any) => {
    e.preventDefault();
    const ok = await post("/api/actions", { ...form, emp_id: id }, "Action saved");
    if (ok) setForm((f: any) => ({ ...f, note: "" }));
  };

  return (
    <div className="space-y-5">
      <Link href="/people" className="inline-flex items-center gap-1 text-sm font-semibold text-accent"><ArrowLeft size={16} />Back to people</Link>
      <Card className="flex flex-col items-center gap-5 p-6 md:flex-row">
        <Avatar name={p.emp.name} size={84} />
        <div className="min-w-0 flex-1 text-center md:text-left">
          <h2 className="text-3xl font-extrabold">{p.emp.name}</h2>
          <div className="mt-2 flex flex-wrap justify-center gap-2 md:justify-start">
            <Chip><Briefcase size={12} />{p.emp.role}</Chip><Chip><MapPin size={12} />{p.emp.location}</Chip><Chip><UserRound size={12} />Manager: {p.emp.manager}</Chip><Chip><CalendarClock size={12} />{p.tenureMonths >= 12 ? `${Math.floor(p.tenureMonths / 12)}y ${p.tenureMonths % 12}m` : `${p.tenureMonths} months`} tenure</Chip>
          </div>
        </div>
        <div className="flex items-center gap-4"><ScoreRing score={p.score} band={p.band} />
          <div className="space-y-2"><RiskPill band={p.band} /><div className="flex items-center gap-1 text-xs text-muted"><Trend t={p.trend} delta={p.delta} />{p.prevScore == null ? "No last month" : p.delta === 0 ? "Same as last month" : p.delta > 0 ? "Up from last month" : "Down from last month"}</div></div>
        </div>
      </Card>

      <div className="grid gap-5 lg:grid-cols-5">
        <div className="space-y-5 lg:col-span-3">
          <Card className="p-5">
            <SectionTitle>Why the score is {p.score}</SectionTitle>
            {p.reasons.length === 0 ? <Empty text="No warning signals this month" sub="Keep the regular 1:1s going." /> : (
              <ul className="space-y-2">{p.reasons.map((r: any) => (
                <li key={r.key} className="flex items-start gap-3 rounded-xl border border-line p-3">
                  <span className="grid h-8 min-w-12 place-items-center rounded-lg bg-[#d64545]/10 text-sm font-bold text-[#d64545]">+{r.points}</span>
                  <div><p className="text-sm font-bold">{r.text}</p><p className="text-xs text-muted">{r.source}</p></div></li>))}</ul>)}
          </Card>

          <Card className="p-5">
            <SectionTitle right={guide && !guide.error ? <Chip tone={guide.source === "AI" ? "#7a4fb5" : "#6b7794"}><Sparkles size={12} />{guide.source === "AI" ? "AI" : "Template"}</Chip> : null}>AI conversation guide</SectionTitle>
            {!guide ? <div className="space-y-2"><Skel h={16} /><Skel h={16} w="80%" /><Skel h={40} /><Skel h={40} /></div> : guide.error ? <Empty text="Guide unavailable right now" /> : (
              <>
                <p className="mb-3 text-sm leading-relaxed">{guide.summary}</p>
                <p className="mb-2 text-xs font-bold text-muted">Three ways to open the conversation</p>
                <ol className="space-y-2">{guide.questions.map((q: string, i: number) => <li key={i} className="flex gap-3 rounded-xl bg-canvas p-3 text-sm"><b className="text-accent">{i + 1}</b>{q}</li>)}</ol>
              </>)}
          </Card>

          <Card className="p-5">
            <SectionTitle>Issues raised</SectionTitle>
            {issues.length === 0 ? <Empty icon={<FileText size={22} />} text="No issues raised" sub="Nothing logged for this person." /> : issues.map(i => (
              <div key={i.issue_id} className="mb-2 flex items-start gap-3 rounded-xl border border-line p-3"><div className="min-w-0 flex-1"><p className="text-sm font-bold">{i.category}</p><p className="text-sm text-muted">{i.description}</p><p className="mt-1 text-xs text-muted">{fmtDay(i.date)}</p></div><Chip tone={i.status === "Open" ? "#d98a0b" : "#1f9d6b"}>{i.status}</Chip></div>))}
          </Card>
        </div>

        <div className="space-y-5 lg:col-span-2">
          <Card className="p-5">
            <SectionTitle right={<Chip tone="#d98a0b">Assumption</Chip>}>Rupees at risk</SectionTitle>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-muted">Replacement ({a.replacement_cost_months_of_ctc} months of CTC)</dt><dd className="num font-bold">{inr(p.replacement)}</dd></div>
              <div className="flex justify-between"><dt className="text-muted">Vacancy ({a.vacancy_days} days of revenue)</dt><dd className="num font-bold">{inr(p.vacancy)}</dd></div>
              <div className="flex justify-between border-t border-line pt-2 text-base"><dt className="font-bold">Total</dt><dd className="num font-extrabold text-accent">{inr(p.rupees)}</dd></div>
            </dl>
            <p className="mt-3 flex items-start gap-2 text-xs text-muted"><Calculator size={14} className="mt-0.5 shrink-0" />Vacancy = {a.vacancy_days} days × (monthly revenue {inr(p.emp.monthly_revenue_contribution)} ÷ {a.working_days_per_month} working days). Editable under Update inputs.</p>
          </Card>

          <Card className="p-5">
            <SectionTitle>Log an action</SectionTitle>
            <form onSubmit={submit} className="space-y-3">
              <div><label>Action</label><select value={form.action_type} onChange={e => setForm({ ...form, action_type: e.target.value })}>{TYPES.map(t => <option key={t}>{t}</option>)}</select></div>
              <div className="grid grid-cols-2 gap-3"><div><label>Owner</label><select value={form.owner} onChange={e => setForm({ ...form, owner: e.target.value })}><option>HRBP</option><option>Manager</option></select></div>
                <div><label>Due date</label><input type="date" value={form.due_date} onChange={e => setForm({ ...form, due_date: e.target.value })} /></div></div>
              <div><label>Outcome note</label><textarea rows={3} value={form.note} onChange={e => setForm({ ...form, note: e.target.value })} placeholder="What was agreed or learned?" /></div>
              <button className="btn w-full">Save action</button>
              <p className="text-xs text-muted">Due date is set from the risk band ({p.band === "High" ? "24 hours" : p.band === "Medium" ? "3 days" : "a week"}). You can change it.</p>
            </form>
          </Card>

          <Card className="p-5">
            <SectionTitle>Action history</SectionTitle>
            {acts.length === 0 ? <Empty icon={<History size={22} />} text="No actions yet" sub="Log the first conversation above." /> : (
              <ol className="relative space-y-4 border-l-2 border-line pl-5">{acts.map(x => (
                <li key={x.id} className="relative"><i className="absolute -left-[27px] top-1 h-3 w-3 rounded-full border-2 border-white" style={{ background: x.status === "Done" ? "#1f9d6b" : "#2f5ea8" }} />
                  <div className="flex flex-wrap items-center gap-2"><p className="text-sm font-bold">{x.action_type}</p><StatusPill s={x.status} /></div>
                  <p className="text-xs text-muted">{x.owner} · due {fmtDay(x.due_date)}</p>{x.note && <p className="mt-1 text-sm">{x.note}</p>}
                  {x.status !== "Done" && <div className="mt-2 flex gap-2">
                    {x.status === "Planned" && <button className="btn2 flex items-center gap-1 !py-1 !text-xs" onClick={() => post("/api/actions", { id: x.id, status: "In progress" }, "Action saved", "PATCH")}><Play size={12} />Start</button>}
                    <button className="btn2 flex items-center gap-1 !py-1 !text-xs" onClick={() => post("/api/actions", { id: x.id, status: "Done" }, "Action saved, marked done", "PATCH")}><Check size={12} />Mark done</button></div>}
                </li>))}</ol>)}
          </Card>
        </div>
      </div>
    </div>
  );
}
