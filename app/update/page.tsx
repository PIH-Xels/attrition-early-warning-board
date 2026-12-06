"use client";
import { useEffect, useState } from "react";
import { Lock } from "lucide-react";
import { useStore } from "@/components/Store";
import { Card, Chip, Empty, SectionTitle, Skel } from "@/components/ui";
import { inr } from "@/lib/format";
import { TODAY } from "@/lib/engine";

const Field = ({ l, children }: any) => <div><label>{l}</label>{children}</div>;
const SIG = ["manager_changes_12m", "last_rating", "previous_rating", "leaves_90d", "mon_fri_leaves_90d", "engagement_score", "months_since_last_raise", "escalations_90d"];
const SIGL: Record<string, string> = { manager_changes_12m: "Manager changes (12m)", last_rating: "Last rating", previous_rating: "Previous rating", leaves_90d: "Leaves (90 days)", mon_fri_leaves_90d: "Mon/Fri leaves (90 days)", engagement_score: "Engagement (0-10)", months_since_last_raise: "Months since last raise", escalations_90d: "Escalations (90 days)" };

export default function Update() {
  const { snap, view, post } = useStore();
  const [emp, setEmp] = useState("");
  const [sig, setSig] = useState<any>({});
  const [ex, setEx] = useState<any>({ exit_date: TODAY, exit_reason: "", regretted_exit: false });
  const [iss, setIss] = useState<any>({ category: "Pay", description: "" });
  const [as, setAs] = useState<any>(null);
  useEffect(() => { if (snap && !as) setAs({ ...snap.assumptions }); }, [snap]);
  useEffect(() => {
    if (!snap || !emp) return;
    const p = snap.people.find((x: any) => x.emp.emp_id === emp);
    if (p?.input) setSig({ ...p.input }); else setSig({});
  }, [emp, snap?.inputs?.length]);

  if (!snap || !view || !as) return <div className="grid gap-4 lg:grid-cols-2"><Skel h={360} /><Skel h={360} /></div>;
  if (view.role !== "hrbp") return <Card><Empty icon={<Lock size={22} />} text="Updating inputs is for HRBPs only" sub="Switch to the HRBP view to add signals, exits and issues." /></Card>;
  const people = [...snap.people].sort((a: any, b: any) => a.emp.name.localeCompare(b.emp.name));
  const picked = people.find((p: any) => p.emp.emp_id === emp);
  const pre = (<Field l="Employee"><select value={emp} onChange={e => setEmp(e.target.value)}><option value="">Pick an employee…</option>{people.map((p: any) => <option key={p.emp.emp_id} value={p.emp.emp_id}>{p.emp.name} · {p.emp.role}</option>)}</select></Field>);
  const R = [["replacement_cost_months_of_ctc", "Replacement cost (months of CTC)"], ["vacancy_days", "Vacancy days"], ["working_days_per_month", "Working days per month"], ["high_risk_threshold", "High risk threshold"], ["medium_risk_threshold", "Medium risk threshold"]];

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <Card className="p-5"><SectionTitle>Update signals</SectionTitle>
        <form className="space-y-3" onSubmit={async e => { e.preventDefault(); await post("/api/inputs", { ...sig, emp_id: emp }, "Inputs saved, scores recalculated"); }}>
          {pre}
          {emp && <><div className="grid grid-cols-2 gap-3">{SIG.map(k => <Field key={k} l={SIGL[k]}><input type="number" step="any" required value={sig[k] ?? ""} onChange={e => setSig({ ...sig, [k]: e.target.value })} /></Field>)}</div>
            <Field l="Last 1:1 date"><input type="date" value={sig.last_1on1_date || ""} onChange={e => setSig({ ...sig, last_1on1_date: e.target.value })} /></Field>
            {picked && <p className="text-xs text-muted">Current score: <b>{picked.score}</b> ({picked.band}). It updates the moment you save.</p>}
            <button className="btn w-full">Save and recalculate</button></>}
        </form></Card>

      <div className="space-y-5">
        <Card className="p-5"><SectionTitle>Record an exit</SectionTitle>
          <form className="space-y-3" onSubmit={async e => { e.preventDefault(); const ok = await post("/api/exit", { ...ex, emp_id: emp }, "Exit recorded, attrition updated"); if (ok) setEmp(""); }}>
            {pre}
            <div className="grid grid-cols-2 gap-3"><Field l="Exit date"><input type="date" required value={ex.exit_date} onChange={e => setEx({ ...ex, exit_date: e.target.value })} /></Field>
              <Field l="Reason"><select required value={ex.exit_reason} onChange={e => setEx({ ...ex, exit_reason: e.target.value })}><option value="">Select…</option>{["Better pay elsewhere", "Manager relationship", "Career growth", "Workload", "Relocation", "Personal reasons", "Other"].map(r => <option key={r}>{r}</option>)}</select></Field></div>
            <label className="flex items-center gap-2 !text-sm !text-ink"><input type="checkbox" className="!w-4" checked={ex.regretted_exit} onChange={e => setEx({ ...ex, regretted_exit: e.target.checked })} />Regretted exit (we wanted to keep them)</label>
            <button className="btn w-full" disabled={!emp}>Record exit</button>
          </form></Card>

        <Card className="p-5"><SectionTitle>Log an issue</SectionTitle>
          <form className="space-y-3" onSubmit={async e => { e.preventDefault(); const ok = await post("/api/issue", { ...iss, emp_id: emp, date: TODAY }, "Issue logged"); if (ok) setIss({ ...iss, description: "" }); }}>
            {pre}
            <Field l="Category"><select value={iss.category} onChange={e => setIss({ ...iss, category: e.target.value })}>{["Pay", "Manager conflict", "Workload", "Attendance / punch", "Growth", "Other"].map(c => <option key={c}>{c}</option>)}</select></Field>
            <Field l="Description"><textarea rows={3} required value={iss.description} onChange={e => setIss({ ...iss, description: e.target.value })} /></Field>
            <button className="btn w-full" disabled={!emp}>Log issue</button>
          </form></Card>

        <Card className="p-5"><SectionTitle right={<Chip tone="#d98a0b">Assumption</Chip>}>Assumptions</SectionTitle>
          <form className="space-y-3" onSubmit={async e => { e.preventDefault(); await post("/api/assumptions", as, "Assumptions saved, rupee figures updated"); }}>
            <div className="grid grid-cols-2 gap-3">{R.map(([k, l]) => <Field key={k} l={l}><input type="number" step="any" min="1" value={as[k]} onChange={e => setAs({ ...as, [k]: e.target.value })} /></Field>)}</div>
            <p className="text-xs text-muted">Example: replacing a ₹30,000 CTC person costs about {inr(30000 * (+as.replacement_cost_months_of_ctc || 0))} before vacancy.</p>
            <button className="btn w-full">Save assumptions</button>
          </form></Card>
      </div>
    </div>
  );
}
