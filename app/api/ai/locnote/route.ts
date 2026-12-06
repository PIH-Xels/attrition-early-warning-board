import { snapshot } from "@/lib/db";
import { askClaude, parseJson } from "@/lib/ai";
export const dynamic = "force-dynamic";
export async function POST(req: Request) {
  const { location } = await req.json();
  const s = await snapshot();
  const people = s.people.filter(p => p.emp.location === location);
  const flagged = people.filter(p => p.band !== "Low").sort((a, b) => b.score - a.score);
  const hi = flagged.filter(p => p.band === "High").length;
  const byMgr: Record<string, number> = {};
  flagged.forEach(p => (byMgr[p.emp.manager] = (byMgr[p.emp.manager] || 0) + 1));
  const coach = Object.entries(byMgr).sort((a, b) => b[1] - a[1]).slice(0, 2).map(x => `${x[0]} (${x[1]} flagged)`);
  const exits = s.exited.filter(e => e.location === location);
  const risks = flagged.slice(0, 3).map(p => `${p.emp.name}: ${p.reasons[0]?.text || "watch closely"}`);
  const rupees = flagged.reduce((a, p) => a + p.rupees, 0);
  const L = (n: number) => n >= 1e5 ? `₹${(n / 1e5).toFixed(1)} L` : `₹${n.toLocaleString("en-IN")}`;
  const facts = `Location ${location}. Headcount ${people.length}. High ${hi}, Medium ${flagged.length - hi}. Rupees at risk ${L(rupees)}. Exits last 12 months ${exits.length}. Top risks: ${risks.join(" | ")}. Managers with most flags: ${coach.join(", ") || "none"}.`;
  const prompt = `Write a short monthly note for a location head. Facts: ${facts} Reply with ONLY JSON: {"changed":"one sentence on what changed","risks":["3 top risks as short lines"],"coach":["managers to coach"],"actions":["3 concrete actions"]}. Calm, plain English, no scores, never a verdict on a person.`;
  const j = parseJson(await askClaude(prompt));
  if (j?.changed && j.risks && j.actions) return Response.json({ source: "AI", ...j });
  return Response.json({
    source: "template",
    changed: `${flagged.length} of ${people.length} people in ${location} need a conversation (${hi} High, ${flagged.length - hi} Medium), with about ${L(rupees)} at risk. ${exits.length} people left in the last 12 months.`,
    risks, coach: coach.length ? coach : ["No manager stands out this month"],
    actions: ["Hold stay interviews with every High-risk person within 24 hours", "Review pay and last-raise dates for flagged people with your HRBP", "Ask flagged managers to restart regular 1:1s this week"],
  });
}
