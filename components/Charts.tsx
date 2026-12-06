"use client";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid, ScatterChart, Scatter, ZAxis, ReferenceArea, LineChart, Line, ReferenceLine, Label } from "recharts";
import { inr, bandColor } from "@/lib/format";
import { HIGH_VALUE_REVENUE } from "@/lib/engine";

const AX = { fontSize: 12, fill: "#6b7794" };
const TIP = { contentStyle: { borderRadius: 12, border: "1px solid #e3e8f1", fontSize: 12 } };

export function RiskDonut({ high, med, low }: { high: number; med: number; low: number }) {
  const data = [{ name: "High", value: high }, { name: "Medium", value: med }, { name: "Low", value: low }];
  return (
    <div className="flex items-center gap-4">
      <div className="relative h-40 w-40 shrink-0">
        <ResponsiveContainer><PieChart><Pie data={data} dataKey="value" innerRadius={48} outerRadius={70} paddingAngle={2} stroke="none">{data.map(d => <Cell key={d.name} fill={bandColor(d.name)} />)}</Pie><Tooltip {...TIP} /></PieChart></ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 grid place-items-center text-center"><div><p className="text-lg font-bold">{high + med + low}</p><p className="text-xs text-muted">people</p></div></div>
      </div>
      <ul className="space-y-2 text-sm">{data.map(d => <li key={d.name} className="flex items-center gap-2"><i className="h-2.5 w-2.5 rounded-full" style={{ background: bandColor(d.name) }} /><span className="w-16 font-semibold">{d.name}</span><span className="text-muted">{d.value}</span></li>)}</ul>
    </div>
  );
}

export function HBar({ data, color = "#2f5ea8", money = false, height }: { data: { name: string; value: number }[]; color?: string; money?: boolean; height?: number }) {
  return (
    <div style={{ height: height || Math.max(180, data.length * 38) }}>
      <ResponsiveContainer><BarChart data={data} layout="vertical" margin={{ left: 8, right: 24 }}>
        <CartesianGrid horizontal={false} stroke="#eef1f7" /><XAxis type="number" allowDecimals={false} tick={AX} tickFormatter={v => (money ? inr(v) : v)} axisLine={false} tickLine={false} />
        <YAxis type="category" dataKey="name" width={130} tick={AX} axisLine={false} tickLine={false} />
        <Tooltip {...TIP} formatter={(v: any) => (money ? inr(v) : v)} cursor={{ fill: "#f3f5f9" }} /><Bar dataKey="value" fill={color} radius={[0, 8, 8, 0]} barSize={18} />
      </BarChart></ResponsiveContainer>
    </div>
  );
}

export function VBar({ data, color = "#2f5ea8", money = false, height = 220 }: { data: { name: string; value: number }[]; color?: string; money?: boolean; height?: number }) {
  return (
    <div style={{ height }}>
      <ResponsiveContainer><BarChart data={data} margin={{ left: 0, right: 8, top: 8 }}>
        <CartesianGrid vertical={false} stroke="#eef1f7" /><XAxis dataKey="name" tick={AX} axisLine={false} tickLine={false} interval={0} tickFormatter={(v: string) => v.split(" ")[0]} />
        <YAxis tick={AX} axisLine={false} tickLine={false} width={money ? 56 : 30} tickFormatter={v => (money ? inr(v) : v)} allowDecimals={false} />
        <Tooltip {...TIP} formatter={(v: any) => (money ? inr(v) : v)} cursor={{ fill: "#f3f5f9" }} /><Bar dataKey="value" fill={color} radius={[8, 8, 0, 0]} barSize={36} />
      </BarChart></ResponsiveContainer>
    </div>
  );
}

export function ValueScatter({ points, onPick }: { points: any[]; onPick: (id: string) => void }) {
  const data = points.map(p => ({ x: p.emp.monthly_revenue_contribution, y: p.score, name: p.emp.name, id: p.emp.emp_id, band: p.band }));
  const maxX = Math.max(500000, ...data.map(d => d.x)) * 1.05;
  return (
    <div className="h-72">
      <ResponsiveContainer><ScatterChart margin={{ left: 0, right: 16, top: 8, bottom: 8 }}>
        <CartesianGrid stroke="#eef1f7" /><XAxis type="number" dataKey="x" name="Value" domain={[0, maxX]} tick={AX} tickFormatter={v => inr(v)} axisLine={false} tickLine={false}><Label value="Monthly revenue contribution (value)" position="insideBottom" offset={-4} style={AX} /></XAxis>
        <YAxis type="number" dataKey="y" name="Risk" domain={[0, 100]} tick={AX} axisLine={false} tickLine={false} width={32} />
        <ZAxis range={[70, 70]} />
        <ReferenceArea x1={HIGH_VALUE_REVENUE} x2={maxX} y1={60} y2={100} fill="#d64545" fillOpacity={0.08} stroke="#d64545" strokeOpacity={0.3}><Label value="Stars at risk" position="insideTopRight" fill="#d64545" style={{ fontSize: 12, fontWeight: 700 }} /></ReferenceArea>
        <Tooltip {...TIP} cursor={{ strokeDasharray: "3 3" }} content={({ payload }: any) => payload?.[0] ? <div className="card px-3 py-2 text-xs"><b>{payload[0].payload.name}</b><br />{inr(payload[0].payload.x)} / month · {payload[0].payload.band}</div> : null} />
        <Scatter data={data} onClick={(d: any) => onPick(d.id)} cursor="pointer">{data.map((d, i) => <Cell key={i} fill={bandColor(d.band)} />)}</Scatter>
      </ScatterChart></ResponsiveContainer>
    </div>
  );
}

export function TrendLine({ data }: { data: { label: string; exits: number }[] }) {
  return (
    <div className="h-52">
      <ResponsiveContainer><LineChart data={data} margin={{ left: 0, right: 12, top: 8 }}>
        <CartesianGrid vertical={false} stroke="#eef1f7" /><XAxis dataKey="label" tick={AX} axisLine={false} tickLine={false} /><YAxis allowDecimals={false} tick={AX} axisLine={false} tickLine={false} width={28} />
        <Tooltip {...TIP} /><Line type="monotone" dataKey="exits" name="Exits" stroke="#2f5ea8" strokeWidth={3} dot={{ r: 4, fill: "#2f5ea8" }} />
      </LineChart></ResponsiveContainer>
    </div>
  );
}
