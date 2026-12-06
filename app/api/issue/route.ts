import { db } from "@/lib/db";
export const dynamic = "force-dynamic";
export async function POST(req: Request) {
  const b = await req.json();
  if (!b.emp_id || !b.category || !b.description) return Response.json({ error: "Employee, category and description are required" }, { status: 400 });
  const id = "I" + Date.now().toString().slice(-7);
  const { error } = await db().from("issues").insert({ issue_id: id, emp_id: b.emp_id, date: b.date || "2026-12-06", category: b.category, description: b.description, status: "Open" });
  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json({ ok: true });
}
