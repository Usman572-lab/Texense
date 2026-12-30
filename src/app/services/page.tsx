import type { Metadata } from "next";
import { PageHeading, ContactBand } from "@/components/Editorial";
import { CapabilityList } from "@/components/Capabilities";
export const metadata: Metadata = { title: "Services" };
export default function Services() {
  return <main id="main"><div className="light-section"><div className="page-width section-space">
    <PageHeading index="02" label="Services" title="The disciplines behind the system.">Explore the proposed service areas, from product architecture to interactive experiences.</PageHeading>
    <CapabilityList/>
  </div></div><ContactBand/></main>;
}
