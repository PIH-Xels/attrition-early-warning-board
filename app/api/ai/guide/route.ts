import { snapshot } from "@/lib/db";
import { askClaude, parseJson } from "@/lib/ai";
export const dynamic = "force-dynamic";
const QMAP: Record<string, string> = {
  mgr: "How has the change in reporting lines been for you, and what would make it feel more settled?",
  rating: "How do you feel about how your work has been recognised lately, and what support would help?",
  eng: "What part of your work gives you energy these days, and what takes it away?",
  tenure: "How has your first year felt so far, and what would help you feel more at home here?",
  leaves: "How are you finding the schedule and workload, and is there anything we could ease?",
  pay: "How do you feel about your pay and growth here, and what would feel fair to you?",
  raise: "Where do you see your growth in the next year, and what would help you get there?",
  "1on1": "Is there anything you would like us to talk about more regularly, just the two of us?",
  esc: "Is there anything you raised recently that still feels unresolved, and how can I help?",
};
export async function POST(req: Request) {
  const { emp_id } = await req.json();
  const s = await snapshot();
  const p = s.people.find(x => x.emp.emp_id === emp_id);
  if (!p) return Response.json({ error: "Not found" }, { status: 404 });
  const why = p.reasons.slice(0, 4).map(r => r.text).join("; ") || "no warning signals";
  const prompt = `You help an HR business partner at a frontline company in India prepare a warm first conversation. Employee: ${p.emp.name}, ${p.emp.role} at ${p.emp.location}. Signals this month: ${why}. Reply with ONLY JSON: {"summary":"two short sentences on why they may be thinking of leaving, using the signals, never accusing","questions":["q1","q2","q3"]} where questions are three warm, curious, non-accusatory opening questions in plain English. Do not mention scores.`;
  const j = parseJson(await askClaude(prompt));
  if (j?.summary && Array.isArray(j.questions) && j.questions.length >= 3) return Response.json({ source: "AI", summary: j.summary, questions: j.questions.slice(0, 3) });
  const top = p.reasons.slice(0, 2).map(r => r.text.toLowerCase());
  const summary = top.length ? `${p.emp.name.split(" ")[0]} may be feeling stretched or unseen: ${top.join(" and ")}. A calm, curious chat is the best first step.` : `No strong warning signals for ${p.emp.name.split(" ")[0]} right now. A regular check-in keeps it that way.`;
  const qs = p.reasons.slice(0, 3).map(r => QMAP[r.key]);
  const fill = ["What is going well for you at work right now?", "What is one thing we could change to make your week easier?", "Where would you like to be in a year, and how can I help?"];
  while (qs.length < 3) qs.push(fill[qs.length]);
  return Response.json({ source: "template", summary, questions: qs });
}
