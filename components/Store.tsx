"use client";
import { createContext, useContext, useEffect, useState, useCallback, ReactNode, useMemo } from "react";
import { CheckCircle2, AlertCircle } from "lucide-react";
import { buildAnalytics } from "@/lib/engine";

export type View = { role: "hrbp" | "manager" | "location"; name?: string } | null;
const Ctx = createContext<any>(null);
export const useStore = () => useContext(Ctx);

export function Provider({ children }: { children: ReactNode }) {
  const [snap, setSnap] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [view, setViewState] = useState<View>(null);
  const [ready, setReady] = useState(false);
  const [toasts, setToasts] = useState<{ id: number; msg: string; bad?: boolean }[]>([]);
  const [updated, setUpdated] = useState("");

  const refresh = useCallback(async () => {
    try {
      const r = await fetch("/api/snapshot", { cache: "no-store" });
      const j = await r.json();
      if (j.error) throw new Error(j.error);
      setSnap(j); setError(null);
      setUpdated(new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }));
    } catch (e: any) { setError(e.message); }
  }, []);

  useEffect(() => {
    try { const v = localStorage.getItem("ewb_view"); if (v) setViewState(JSON.parse(v)); } catch {}
    setReady(true); refresh();
  }, [refresh]);

  const setView = (v: View) => { setViewState(v); if (v) localStorage.setItem("ewb_view", JSON.stringify(v)); else localStorage.removeItem("ewb_view"); };
  const toast = (msg: string, bad = false) => { const id = Date.now() + Math.random(); setToasts(t => [...t, { id, msg, bad }]); setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), 3200); };

  const post = async (url: string, body: any, okMsg: string, method = "POST") => {
    try {
      const r = await fetch(url, { method, headers: { "content-type": "application/json" }, body: JSON.stringify(body) });
      const j = await r.json();
      if (!r.ok || j.error) throw new Error(j.error || "Save failed");
      toast(okMsg); await refresh(); return true;
    } catch (e: any) { toast(e.message, true); return false; }
  };

  // Role-based visibility: each person sees only what they should.
  const visible = useMemo(() => {
    if (!snap || !view) return [];
    const all = snap.people as any[];
    if (view.role === "hrbp") return all;
    if (view.role === "manager") return all.filter(p => p.emp.manager === view.name);
    return all.filter(p => p.emp.location === view.name && p.band !== "Low");
  }, [snap, view]);

  const scope = useMemo(() => {
    if (!snap || !view) return { people: [] as any[], analytics: null as any };
    const all = snap.people as any[];
    const people = view.role === "hrbp" ? all : view.role === "manager" ? all.filter(p => p.emp.manager === view.name) : all.filter(p => p.emp.location === view.name);
    const emps = (snap.allEmps as any[]).filter(e => view.role === "hrbp" || (view.role === "manager" ? e.manager === view.name : e.location === view.name));
    return { people, analytics: buildAnalytics(emps, people, snap.assumptions) };
  }, [snap, view]);

  return (
    <Ctx.Provider value={{ snap, error, view, setView, ready, refresh, toast, post, visible, updated, scopePeople: scope.people, analytics: scope.analytics }}>
      {children}
      <div className="fixed right-4 top-4 z-[100] flex flex-col gap-2">
        {toasts.map(t => (
          <div key={t.id} className="pop card flex items-center gap-2 px-4 py-3 text-sm font-semibold" role="status">
            {t.bad ? <AlertCircle size={18} color="#d64545" /> : <CheckCircle2 size={18} color="#1f9d6b" />}{t.msg}
          </div>
        ))}
      </div>
    </Ctx.Provider>
  );
}

