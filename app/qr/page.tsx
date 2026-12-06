"use client";
import { useEffect, useState } from "react";
import { Printer } from "lucide-react";

export default function QR() {
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(window.location.origin), []);
  const Card = ({ title, sub, img, url }: any) => (
    <div className="card flex flex-col items-center p-8 text-center print:break-inside-avoid">
      <p className="text-xs font-bold uppercase tracking-widest text-accent">Mesa AI in HR Bootcamp</p>
      <h2 className="mt-1 text-3xl font-extrabold text-navy">{title}</h2>
      <p className="mb-5 mt-1 text-sm text-muted">{sub}</p>
      <img src={img} alt={`QR code: ${title}`} className="h-72 w-72" />
      <p className="mt-4 break-all text-xs text-muted">{origin}{url}</p>
    </div>
  );
  return (
    <div className="mx-auto min-h-screen max-w-4xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between print:hidden"><h1 className="text-2xl font-extrabold text-navy">Network QR codes</h1><button className="btn flex items-center gap-2" onClick={() => window.print()}><Printer size={16} />Print</button></div>
      <div className="grid gap-6 md:grid-cols-2">
        <Card title="1. Join" sub="Scan to add your LinkedIn" img="/qr-join.png" url="/connect" />
        <Card title="2. Connect" sub="Scan to see everyone's LinkedIn" img="/qr-directory.png" url="/network" />
      </div>
    </div>
  );
}