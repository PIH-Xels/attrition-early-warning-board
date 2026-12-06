export async function askClaude(prompt: string): Promise<string | null> {
  // Uses Gemini when GEMINI_API_KEY is set, else Anthropic when ANTHROPIC_API_KEY is set. Returns null so callers use the template fallback.
  const gk = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY;
  const ak = process.env.ANTHROPIC_API_KEY;
  const ok = process.env.OPENROUTER_API_KEY;
  if (!gk && !ak && !ok) return null;
  try {
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 15000);
    let r: Response;
    if (ok && !gk) {
      r = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST", signal: ctl.signal,
        headers: { Authorization: `Bearer ${ok}`, "content-type": "application/json" },
        body: JSON.stringify({ model: "google/gemini-2.5-flash-lite", max_tokens: 800, messages: [{ role: "user", content: prompt }] }),
      });
    } else if (gk) {
      r = await fetch("https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent", {
        method: "POST", signal: ctl.signal,
        headers: { "x-goog-api-key": gk, "content-type": "application/json" },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { maxOutputTokens: 800, temperature: 0.6, responseMimeType: "application/json" } }),
      });
    } else {
      r = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST", signal: ctl.signal,
        headers: { "x-api-key": ak!, "anthropic-version": "2023-06-01", "content-type": "application/json" },
        body: JSON.stringify({ model: "claude-haiku-5-5", max_tokens: 700, messages: [{ role: "user", content: prompt }] }),
      });
    }
    clearTimeout(t);
    if (!r.ok) return null;
    const j = await r.json();
    if (ok && !gk) return j.choices?.[0]?.message?.content || null;
    return gk ? j.candidates?.[0]?.content?.parts?.[0]?.text || null : j.content?.[0]?.text || null;
  } catch { return null; }
}
export function parseJson(t: string | null) {
  if (!t) return null;
  try { const m = t.match(/\{[\s\S]*\}/); return m ? JSON.parse(m[0]) : null; } catch { return null; }
}
