import type { Metadata } from "next";
import { PageHeading, WorkRows, ContactBand } from "@/components/Editorial";
export const metadata: Metadata = { title: "Work" };
export default function Work() {
  return <main id="main"><div className="light-section"><div className="page-width section-space">
    <PageHeading index="01" label="Work" title="Systems in practice.">Concept studies showing how digital systems can be structured. These are illustrative projects.</PageHeading>
    <WorkRows/>
  </div></div><ContactBand/></main>;
}
