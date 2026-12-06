import { db } from "@/lib/db";
export const dynamic = "force-dynamic";
export async function POST(req: Request) {
  const b = await req.json();
  if (!b.emp_id || !b.exit_date || !b.exit_reason) return Response.json({ error: "Employee, date and reason are required" }, { status: 400 });
  const { error } = await db().from("employees").update({ status: "Exited", exit_date: b.exit_date, exit_reason: b.exit_reason, regretted_exit: !!b.regretted_exit }).eq("emp_id", b.emp_id);
  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json({ ok: true });
}
