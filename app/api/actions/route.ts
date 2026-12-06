import { db } from "@/lib/db";
export const dynamic = "force-dynamic";
export async function POST(req: Request) {
  const b = await req.json();
  if (!b.emp_id || !b.action_type || !b.owner || !b.due_date) return Response.json({ error: "Missing fields" }, { status: 400 });
  const { error } = await db().from("actions").insert({ emp_id: b.emp_id, action_type: b.action_type, owner: b.owner, due_date: b.due_date, note: b.note || null, status: "Planned" });
  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json({ ok: true });
}
export async function PATCH(req: Request) {
  const b = await req.json();
  if (!b.id || !["In progress", "Done"].includes(b.status)) return Response.json({ error: "Bad request" }, { status: 400 });
  const { error } = await db().from("actions").update({ status: b.status, completed_at: b.status === "Done" ? new Date().toISOString() : null }).eq("id", b.id);
  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json({ ok: true });
}
