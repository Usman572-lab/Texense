import type { Metadata } from "next";
import { PageHeading, ContactBand, ForwardLink } from "@/components/Editorial";
import { Process } from "@/components/Process";
export const metadata: Metadata = { title: "Company" };
export default function Company() {
  return <main id="main"><div className="page-width section-space">
    <PageHeading index="03" label="Company" title="Technology should remove complexity.">Texense is presented here as a digital systems engineering partner. This company profile is a draft for review.</PageHeading>
    <div className="prose"><h2>Our approach</h2><p>We believe useful systems start with a clear understanding of the people, processes and constraints around them.</p></div>
    <Process/><div className="prose"><ForwardLink href="/insights">Read engineering notes</ForwardLink></div>
  </div><ContactBand/></main>;
}
