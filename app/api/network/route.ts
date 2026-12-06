import { db } from "@/lib/db";
export const dynamic = "force-dynamic";

function cleanLinkedIn(raw: string): string | null {
  let s = (raw || "").trim();
  if (!s) return null;
  if (!/^https?:\/\//i.test(s)) s = "https://" + s;
  try {
    const u = new URL(s);
    const host = u.hostname.toLowerCase();
    if (!(host === "linkedin.com" || host.endsWith(".linkedin.com") || host === "lnkd.in")) return null;
    return `https://${host === "lnkd.in" ? "lnkd.in" : "www.linkedin.com"}${u.pathname.replace(/\/+$/, "")}`;
  } catch { return null; }
}

export async function GET() {
  const { data, error } = await db().from("network_people").select("id,name,headline,company,linkedin,contact,created_at").order("created_at", { ascending: false }).limit(500);
  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json({ people: data });
}

export async function POST(req: Request) {
  const b = await req.json().catch(() => ({}));
  if (b.website) return Response.json({ ok: true }); // honeypot for bots
  const name = String(b.name || "").trim().slice(0, 80);
  const linkedin = cleanLinkedIn(String(b.linkedin || ""));
  if (name.length < 2) return Response.json({ error: "Please enter your name" }, { status: 400 });
  if (!linkedin) return Response.json({ error: "Please paste your LinkedIn profile link (linkedin.com/in/...)" }, { status: 400 });
  const row = { name, linkedin, headline: String(b.headline || "").trim().slice(0, 100) || null, company: String(b.company || "").trim().slice(0, 80) || null, contact: String(b.contact || "").trim().slice(0, 100) || null };
  const { error } = await db().from("network_people").upsert(row, { onConflict: "linkedin" });
  if (error) return Response.json({ error: error.message }, { status: 500 });
  return Response.json({ ok: true });
}