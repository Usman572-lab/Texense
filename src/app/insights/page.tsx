import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { insights } from "@/lib/content";
import { PageHeading, ContactBand } from "@/components/Editorial";
export const metadata: Metadata = { title: "Insights" };
export default function Insights() {
  return <main id="main"><div className="page-width section-space">
    <PageHeading index="04" label="Insights" title="Engineering notes.">Short notes on building and operating digital systems.</PageHeading>
    <div className="insight-list">{insights.map(item => <Link href={`/insights/${item.slug}`} key={item.slug}><div><span className="project-meta">{item.category}</span><h2>{item.title}</h2><p>{item.intro}</p></div><ArrowUpRight/></Link>)}</div>
  </div><ContactBand/></main>;
}
