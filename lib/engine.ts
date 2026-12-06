// Scoring + analytics engine. Pure functions, all demo data is fictional. "Today" is fixed at 6 Dec 2026.
export const TODAY = "2026-12-06";
export const LATEST_PERIOD = "2026-11";
export const PREV_PERIOD = "2026-10";
export const PREV_ASOF = "2026-11-06";
export const HIGH_VALUE_REVENUE = 200000;

export type Emp = {
  emp_id: string; name: string; company_type: string; location: string; department: string; role: string; manager: string;
  join_date: string; status: string; exit_date: string | null; exit_reason: string | null; regretted_exit: boolean | null;
  monthly_ctc: number; band_midpoint: number; monthly_revenue_contribution: number;
};
export type Input = {
  emp_id: string; period: string; manager_changes_12m: number; last_rating: number; previous_rating: number; leaves_90d: number;
  mon_fri_leaves_90d: number; engagement_score: number; months_since_last_raise: number; last_1on1_date: string | null; escalations_90d: number;
};
export type Issue = { issue_id: string; emp_id: string; date: string; category: string; description: string; status: string };
export type Action = { id: string; emp_id: string; action_type: string; owner: string; due_date: string; note: string | null; status: string; created_at: string; completed_at: string | null };
export type Assumptions = { replacement_cost_months_of_ctc: number; vacancy_days: number; working_days_per_month: number; high_risk_threshold: number; medium_risk_threshold: number };
export type Reason = { key: string; text: string; points: number; source: string };
export type Band = "High" | "Medium" | "Low";

export const DEFAULT_ASSUMPTIONS: Assumptions = { replacement_cost_months_of_ctc: 3, vacancy_days: 45, working_days_per_month: 26, high_risk_threshold: 60, medium_risk_threshold: 35 };

const d = (s: string) => new Date(s + "T00:00:00Z").getTime();
export const daysBetween = (a: string, b: string) => Math.floor((d(b) - d(a)) / 86400000);
export const addDays = (s: string, n: number) => new Date(d(s) + n * 86400000).toISOString().slice(0, 10);

export function bandOf(score: number, a: Assumptions): Band {
  return score >= a.high_risk_threshold ? "High" : score >= a.medium_risk_threshold ? "Medium" : "Low";
}

export function scoreInput(e: Emp, i: Input, asOf: string): { score: number; reasons: Reason[] } {
  const r: Reason[] = [];
  const add = (key: string, text: string, points: number, source: string) => r.push({ key, text, points, source });
  if (i.manager_changes_12m >= 2) add("mgr", `${i.manager_changes_12m} manager changes in the last 12 months`, 15, "Source: Monthly input, manager changes");
  if (i.last_rating < i.previous_rating) add("rating", `Rating dropped from ${i.previous_rating} to ${i.last_rating}`, 15, "Source: Performance ratings");
  if (i.engagement_score < 6) add("eng", `Engagement is low at ${i.engagement_score} out of 10`, 15, "Source: Engagement pulse score");
  const tenure = Math.floor(daysBetween(e.join_date, asOf) / 30.4);
  if (tenure < 12) add("tenure", `Only ${tenure} months in the company`, 10, "Source: Join date");
  if (i.mon_fri_leaves_90d >= 3) add("leaves", `${i.mon_fri_leaves_90d} Monday or Friday leaves in 90 days`, 10, "Source: Attendance and leave records");
  if (e.monthly_ctc < 0.9 * e.band_midpoint) add("pay", `Pay is ${Math.round((1 - e.monthly_ctc / e.band_midpoint) * 100)}% below band`, 10, "Source: CTC vs band midpoint");
  if (i.months_since_last_raise >= 18) add("raise", `${i.months_since_last_raise} months since the last raise`, 10, "Source: Payroll, last raise date");
  const gap = i.last_1on1_date ? daysBetween(i.last_1on1_date, asOf) : 999;
  if (gap >= 45) add("1on1", i.last_1on1_date ? `No 1:1 in ${gap} days` : "No 1:1 on record", 10, "Source: Manager 1:1 log");
  if (i.escalations_90d >= 2) add("esc", `${i.escalations_90d} escalations raised in 90 days`, 5, "Source: Issues and escalations log");
  return { score: r.reduce((s, x) => s + x.points, 0), reasons: r.sort((a, b) => b.points - a.points) };
}

export function rupeesAtRisk(e: Emp, a: Assumptions) {
  const replacement = e.monthly_ctc * a.replacement_cost_months_of_ctc;
  const vacancy = a.vacancy_days * (e.monthly_revenue_contribution / a.working_days_per_month);
  return { replacement, vacancy, total: Math.round(replacement + vacancy) };
}

export type Person = {
  emp: Emp; input: Input | null; score: number; band: Band; reasons: Reason[]; prevScore: number | null; delta: number;
  trend: "up" | "down" | "flat"; rupees: number; replacement: number; vacancy: number; dueDate: string | null; dueLabel: string;
  actionStatus: "Not started" | "Planned" | "In progress" | "Done"; openAction: Action | null; tenureMonths: number; stale1on1: number | null;
};

export function buildPeople(emps: Emp[], inputs: Input[], actions: Action[], a: Assumptions): Person[] {
  return emps.filter(e => e.status === "Active").map(e => {
    const mine = inputs.filter(x => x.emp_id === e.emp_id);
    const latest = mine.find(x => x.period === LATEST_PERIOD) || mine.sort((p, q) => q.period.localeCompare(p.period))[0] || null;
    const prev = mine.find(x => x.period === PREV_PERIOD) || null;
    const cur = latest ? scoreInput(e, latest, TODAY) : { score: 0, reasons: [] as Reason[] };
    const prevScore = prev ? scoreInput(e, prev, PREV_ASOF).score : null;
    const delta = prevScore == null ? 0 : cur.score - prevScore;
    const rp = rupeesAtRisk(e, a);
    const band = bandOf(cur.score, a);
    const acts = actions.filter(x => x.emp_id === e.emp_id);
    const open = acts.filter(x => x.status !== "Done").sort((p, q) => p.due_date.localeCompare(q.due_date))[0] || null;
    const done = acts.some(x => x.status === "Done");
    const actionStatus = open ? (open.status === "In progress" ? "In progress" : "Planned") : done ? "Done" : "Not started";
    const dueDate = band === "High" ? TODAY : band === "Medium" ? addDays(TODAY, 3) : null;
    const dueLabel = open ? `Due ${fmtDay(open.due_date)}` : band === "High" ? "Within 24 hours" : band === "Medium" ? `By ${fmtDay(addDays(TODAY, 3))}` : "No rush";
    return {
      emp: e, input: latest, score: cur.score, band, reasons: cur.reasons, prevScore, delta,
      trend: delta > 0 ? "up" : delta < 0 ? "down" : "flat", rupees: rp.total, replacement: rp.replacement, vacancy: rp.vacancy,
      dueDate, dueLabel, actionStatus, openAction: open, tenureMonths: Math.floor(daysBetween(e.join_date, TODAY) / 30.4),
      stale1on1: latest?.last_1on1_date ? daysBetween(latest.last_1on1_date, TODAY) : null,
    } as Person;
  });
}

export function fmtDay(s: string) {
  const dt = new Date(s + "T00:00:00Z");
  return dt.toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
}

export function buildAnalytics(emps: Emp[], people: Person[], a: Assumptions) {
  const winStart = addDays(TODAY, -365);
  const exits = emps.filter(e => e.status === "Exited" && e.exit_date && e.exit_date > winStart);
  const active = emps.filter(e => e.status === "Active");
  const startHC = emps.filter(e => e.join_date <= winStart && (e.status === "Active" || (e.exit_date && e.exit_date > winStart))).length;
  const avgHC = (startHC + active.length) / 2 || 1;
  const attrition12m = (exits.length / avgHC) * 100;
  const regrettedCount = exits.filter(e => e.regretted_exit).length;
  const regrettedPct = exits.length ? (regrettedCount / exits.length) * 100 : 0;
  const lost = exits.reduce((s, e) => s + rupeesAtRisk(e, a).total, 0);
  const group = (key: (e: Emp) => string) => {
    const m: Record<string, { name: string; exits: number; regretted: number; lost: number }> = {};
    exits.forEach(e => { const k = key(e) || "Unknown"; m[k] ||= { name: k, exits: 0, regretted: 0, lost: 0 }; m[k].exits++; if (e.regretted_exit) m[k].regretted++; m[k].lost += rupeesAtRisk(e, a).total; });
    return Object.values(m).sort((x, y) => y.exits - x.exits);
  };
  const months: { key: string; label: string; exits: number }[] = [];
  const base = new Date(TODAY + "T00:00:00Z");
  for (let k = 11; k >= 0; k--) {
    const dt = new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth() - k, 1));
    const key = dt.toISOString().slice(0, 7);
    months.push({ key, label: dt.toLocaleDateString("en-GB", { month: "short", timeZone: "UTC" }), exits: emps.filter(e => e.exit_date?.slice(0, 7) === key && e.status === "Exited").length });
  }
  return { exits: exits.length, regretted: regrettedCount, attrition12m, regrettedPct, lost, avgHC, headcount: active.length, byReason: group(e => e.exit_reason || ""), byLocation: group(e => e.location), byManager: group(e => e.manager), trend: months };
}

export function topReasonText(p: Person) { return p.reasons[0]?.text || "No warning signals this month"; }
