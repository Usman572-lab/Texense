import Link from "next/link";
import { ArrowDownRight, ArrowRight, ArrowUpRight } from "lucide-react";
import { projects } from "@/lib/content";
import { SectionLabel } from "./Chrome";

export function ProjectVisual({ type }: { type: "platform" | "workflow" }) {
  const platform = type === "platform";
  return <div className={`project-visual ${platform ? "visual-platform" : "visual-workflow"}`} role="img" aria-label={platform ? "Concept diagram of connected platform layers" : "Concept diagram of a human-guided workflow"}>
    <svg viewBox="0 0 1000 520" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <defs>
        <pattern id={`grid-${type}`} width="32" height="32" patternUnits="userSpaceOnUse"><path d="M 32 0 L 0 0 0 32" fill="none" stroke="currentColor" strokeWidth="0.7" opacity=".22"/></pattern>
        <linearGradient id={`plate-${type}`} x1="0" y1="0" x2="1" y2="1"><stop stopColor={platform ? "#777c7a" : "#77766d"}/><stop offset="1" stopColor={platform ? "#363b3b" : "#43443e"}/></linearGradient>
      </defs>
      <rect width="1000" height="520" fill={`url(#grid-${type})`}/>
      {platform ? <g transform="translate(500 245)">
        {[100, 48, -4, -56].map((y, layer) => <g key={y} transform={`translate(0 ${y})`}>
          <path d="M-240 0 L-18 -90 L245 -15 L22 80 Z" fill={`url(#plate-${type})`} stroke="#969b96" strokeWidth="1.5"/>
          <path d="M-240 0 L22 80 L245 -15 L245 -3 L22 92 L-240 12 Z" fill="#292d2b" stroke="#737773"/>
          {Array.from({length: 8}, (_, i) => <path key={i} d={`M${-195+i*28} ${-5-i*9.5} l 210 63`} stroke="#a5a8a0" strokeWidth="1" opacity=".45"/>)}
          {layer === 2 && <path d="M-170 -8 L-65 22 L35 -19 L140 12 L195 -10" fill="none" stroke="#ff4d24" strokeWidth="5"/>}
        </g>)}
        <path d="M-300 46 L-255 46 M265 -68 L310 -68 M-300 -105 L-250 -105" stroke="#a9aea5" fill="none"/>
        <circle cx="-300" cy="46" r="4" fill="#ff4d24"/>
      </g> : <g transform="translate(500 260)">
        {[-260, 0, 260].map((x, i) => <g key={x} transform={`translate(${x} 0)`}>
          <rect x="-88" y="-100" width="176" height="200" rx="8" fill={`url(#plate-${type})`} stroke="#a3a193"/>
          <path d="M-68 -65 H68 M-68 65 H68" stroke="#99988b"/>
          {Array.from({length: 5}, (_, j) => <path key={j} d={`M-60 ${-37+j*18} H${i === 1 ? 46-j*7 : 60-j*9}`} stroke={i === 1 ? "#ff4d24" : "#a5a296"} strokeWidth="3"/>)}
          {i < 2 && <path d="M88 0 H172" stroke="#ff4d24" strokeWidth="4"/>}
        </g>)}
      </g>}
      <g fill="currentColor" fontFamily="monospace" fontSize="13" opacity=".8">
        <text x="28" y="38">{platform ? "TX / PLATFORM STUDY" : "TX / WORKFLOW STUDY"}</text>
        <text x="28" y="490">{platform ? "LAYERED SYSTEM" : "REVIEW SEQUENCE"}</text>
      </g>
      <path d="M20 55 V20 H55 M945 20 H980 V55 M20 465 V500 H55 M945 500 H980 V465" stroke="currentColor" opacity=".5" fill="none"/>
    </svg>
  </div>;
}

export function WorkRows() {
  return <div className="work-rows">{projects.map((project, i) => <article className="project-row" key={project.slug}>
    <div className="project-info">
      <div className="project-meta"><span>0{i+1}</span><span>{project.sector}</span></div>
      <h3><Link href={`/work/${project.slug}`}>{project.name}</Link></h3>
      <p>{project.scope}</p>
      <Link className="text-link" href={`/work/${project.slug}`}>View concept study <ArrowUpRight size={17}/></Link>
    </div>
    <Link href={`/work/${project.slug}`} className="visual-link" aria-label={`View ${project.name} concept study`}><ProjectVisual type={project.type}/></Link>
  </article>)}</div>;
}

export function ContactBand() {
  return <section className="contact-band">
    <div className="page-width contact-band-inner">
      <div><SectionLabel index="06">Contact</SectionLabel><h2>Have something difficult to build?</h2><p>Tell us what is complicated about it.</p></div>
      <div className="contact-core" aria-hidden="true"><img src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/system-core.png`} alt=""/></div>
      <Link href="/contact" className="button button-signal">Start a conversation <ArrowUpRight size={19}/></Link>
    </div>
  </section>;
}

export function PageHeading({ index, label, title, children }: { index: string; label: string; title: string; children?: React.ReactNode }) {
  return <div className="page-heading"><SectionLabel index={index}>{label}</SectionLabel><h1>{title}</h1>{children && <p>{children}</p>}</div>;
}

export function BackLink({ href, children }: { href: string; children: React.ReactNode }) {
  return <Link className="text-link back-link" href={href}><ArrowDownRight size={16} className="back-arrow"/>{children}</Link>;
}

export function ForwardLink({ href, children }: { href: string; children: React.ReactNode }) {
  return <Link className="text-link" href={href}>{children}<ArrowRight size={17}/></Link>;
}
