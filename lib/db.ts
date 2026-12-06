import { createClient } from "@supabase/supabase-js";
import { Emp, Input, Issue, Action, Assumptions, DEFAULT_ASSUMPTIONS, buildPeople, buildAnalytics, TODAY, LATEST_PERIOD } from "./engine";

export function db() {
  return createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_SECRET_KEY!, { auth: { persistSession: false } });
}

export async function loadAll() {
  const s = db();
  const [emps, inputs, issues, actions, assum, locs] = await Promise.all([
    s.from("employees").select("*"), s.from("monthly_inputs").select("*"), s.from("issues").select("*").order("date", { ascending: false }),
    s.from("actions").select("*").order("created_at", { ascending: false }), s.from("assumptions").select("*"), s.from("locations").select("*"),
  ]);
  const err = [emps, inputs, issues, actions, assum, locs].find(r => r.error)?.error;
  if (err) throw new Error(err.message);
  const a: any = { ...DEFAULT_ASSUMPTIONS };
  (assum.data || []).forEach((r: any) => (a[r.key] = Number(r.value)));
  const E = (emps.data || []).map((e: any) => ({ ...e, monthly_ctc: Number(e.monthly_ctc), band_midpoint: Number(e.band_midpoint), monthly_revenue_contribution: Number(e.monthly_revenue_contribution) })) as Emp[];
  return { emps: E, inputs: (inputs.data || []) as Input[], issues: (issues.data || []) as Issue[], actions: (actions.data || []) as Action[], assumptions: a as Assumptions, assumptionRows: assum.data || [], locations: locs.data || [] };
}

export async function snapshot() {
  const x = await loadAll();
  const people = buildPeople(x.emps, x.inputs, x.actions, x.assumptions);
  const analytics = buildAnalytics(x.emps, people, x.assumptions);
  return { today: TODAY, period: LATEST_PERIOD, people, analytics, exited: x.emps.filter(e => e.status === "Exited"), issues: x.issues, actions: x.actions, assumptions: x.assumptions, assumptionRows: x.assumptionRows, locations: x.locations, inputs: x.inputs, allEmps: x.emps };
}
