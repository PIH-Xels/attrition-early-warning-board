import { db } from "@/lib/db";
export const dynamic = "force-dynamic";
export async function POST(req: Request) {
  const b = await req.json();
  const row = { emp_id: b.emp_id, period: b.period || "2026-12", manager_changes_12m: +b.manager_changes_12m, last_rating: +b.last_rating, previous_rating: +b.previous_rating, leaves_90d: +b.leaves_90d, mon_fri_leaves_90d: +b.mon_fri_leaves_90d, engagement_score: +b.engagement_score, months_since_last_raise: +b.months_since_last_raise, last_1on1_date: b.last_1on1_date || null, escalations_90d: +b.escalations_90d };
  if (!row.emp_id) return Response.json({ error: "Pick an employee" }, { status: 400 });
  // latest period drives the score: store as the 2026-11 row so the score recalculates against the live month
  row.period = "2026-11";
  const { error } = await db().from("monthly_inputs").upsert(row, { onConflict: "emp_id,period" });
  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json({ ok: true });
}
