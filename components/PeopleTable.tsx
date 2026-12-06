"use client";
import Link from "next/link";
import { useState, useMemo } from "react";
import { Search, UsersRound } from "lucide-react";
import { Avatar, Card, Empty, RiskPill, StatusPill, Trend } from "./ui";
import { inr } from "@/lib/format";
import { topReasonText } from "@/lib/engine";

export default function PeopleTable({ people, link = true, showScore = true, filters = true }: { people: any[]; link?: boolean; showScore?: boolean; filters?: boolean }) {
  const [q, setQ] = useState("");
  const [f, setF] = useState("All");
  const [sort, setSort] = useState<"risk" | "rupees">("risk");
  const rows = useMemo(() => people
    .filter(p => (f === "All" || p.band === f) && (p.emp.name.toLowerCase().includes(q.toLowerCase()) || p.emp.location.toLowerCase().includes(q.toLowerCase()) || p.emp.manager.toLowerCase().includes(q.toLowerCase())))
    .sort((a, b) => (sort === "risk" ? b.score - a.score || b.rupees - a.rupees : b.rupees - a.rupees)), [people, q, f, sort]);
  return (
    <Card>
      {filters && (
        <div className="flex flex-wrap items-center gap-3 border-b border-line p-4">
          <div className="relative min-w-[200px] flex-1"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted" /><input placeholder="Search name, location or manager" value={q} onChange={e => setQ(e.target.value)} style={{ paddingLeft: 34 }} /></div>
          <div className="flex rounded-xl bg-canvas p-1" role="tablist">{["All", "High", "Medium", "Low"].map(x => <button key={x} onClick={() => setF(x)} className={`rounded-lg px-3 py-1.5 text-xs font-bold ${f === x ? "bg-white text-navy shadow-card" : "text-muted hover:text-ink"}`}>{x}</button>)}</div>
          <select value={sort} onChange={e => setSort(e.target.value as any)} style={{ width: "auto" }} aria-label="Sort"><option value="risk">Sort: risk</option><option value="rupees">Sort: rupees at risk</option></select>
        </div>
      )}
      {rows.length === 0 ? <Empty icon={<UsersRound size={22} />} text="No one matches this filter" sub="Try another filter or clear the search." /> : (
        <>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-sm"><thead><tr className="text-left text-xs text-muted"><th className="px-4 py-3">Person</th><th>Location</th><th>Manager</th><th>Risk</th><th>Trend</th><th>Top reason</th><th className="num">Rupees at risk</th><th className="pr-4 text-right">Status</th></tr></thead>
              <tbody>{rows.map(p => (
                <tr key={p.emp.emp_id} className="border-t border-line hover:bg-canvas">
                  <td className="px-4 py-3">{link ? <Link href={`/people/${p.emp.emp_id}`} className="flex items-center gap-3"><Avatar name={p.emp.name} size={32} /><span className="font-bold">{p.emp.name}</span></Link> : <span className="flex items-center gap-3"><Avatar name={p.emp.name} size={32} /><span className="font-bold">{p.emp.name}</span></span>}</td>
                  <td className="text-muted">{p.emp.location.replace(" Store Cluster", "").replace(" Site", "")}</td><td className="text-muted">{p.emp.manager}</td>
                  <td><RiskPill band={p.band} score={showScore ? p.score : null} /></td><td><Trend t={p.trend} delta={p.delta} /></td>
                  <td className="max-w-[240px] truncate text-xs font-semibold">{topReasonText(p)}</td><td className="num font-bold">{inr(p.rupees)}</td><td className="pr-4 text-right"><StatusPill s={p.actionStatus} /></td>
                </tr>))}</tbody></table>
          </div>
          <div className="divide-y divide-line md:hidden">{rows.map(p => {
            const inner = <div className="flex items-center gap-3 p-4"><Avatar name={p.emp.name} /><div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{p.emp.name}</p><p className="truncate text-xs text-muted">{p.emp.manager} · {p.emp.location.replace(" Store Cluster", "").replace(" Site", "")}</p><p className="truncate text-xs font-semibold">{topReasonText(p)}</p></div><div className="flex flex-col items-end gap-1"><RiskPill band={p.band} score={showScore ? p.score : null} /><span className="num text-xs font-bold">{inr(p.rupees)}</span></div></div>;
            return link ? <Link key={p.emp.emp_id} href={`/people/${p.emp.emp_id}`} className="block">{inner}</Link> : <div key={p.emp.emp_id}>{inner}</div>;
          })}</div>
        </>
      )}
    </Card>
  );
}
