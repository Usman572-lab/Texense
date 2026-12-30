"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Minus, Plus } from "lucide-react";
import { services } from "@/lib/content";

export function CapabilityList() {
  const [active, setActive] = useState<number | null>(0);
  return <div className="capability-list">{services.map((service, i) => <div key={service.slug} className={active === i ? "cap-row active" : "cap-row"}>
    <button onClick={() => setActive(active === i ? null : i)} aria-expanded={active === i} aria-controls={`cap-panel-${i}`}>
      <span className="cap-number">{service.number}</span><span>{service.name}</span>{active === i ? <Minus size={22}/> : <Plus size={22}/>}
    </button>
    {active === i && <div className="cap-panel" id={`cap-panel-${i}`}>
      <div><p>{service.short}</p><Link className="text-link" href={`/services/${service.slug}`}>Service details <ArrowUpRight size={16}/></Link></div>
      <div className="mini-system" aria-hidden="true">
        <svg viewBox="0 0 200 80"><path d="M12 40 H188" stroke="currentColor" strokeWidth="1"/>{[0,1,2,3].map((n) => <g key={n}><rect x={18+n*46} y={i === n ? 16 : 26} width="26" height={i === n ? 48 : 28} rx="2" fill={i === n ? "#ff4d24" : "#30302e"} stroke={i === n ? "#ff4d24" : "#6c6c67"}/></g>)}</svg>
      </div>
    </div>}
  </div>)}</div>;
}
