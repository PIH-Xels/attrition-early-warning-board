import { db } from "@/lib/db";
export const dynamic = "force-dynamic";
export async function POST(req: Request) {
  const b = await req.json();
  const keys = ["replacement_cost_months_of_ctc", "vacancy_days", "working_days_per_month", "high_risk_threshold", "medium_risk_threshold"];
  for (const k of keys) {
    if (b[k] == null || isNaN(+b[k]) || +b[k] <= 0) return Response.json({ error: `${k} must be a positive number` }, { status: 400 });
    const { error } = await db().from("assumptions").update({ value: +b[k] }).eq("key", k);
    if (error) return Response.json({ error: error.message }, { status: 500 });
  }
  return Response.json({ ok: true });
}
