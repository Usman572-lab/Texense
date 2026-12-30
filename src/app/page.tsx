import { SystemStory } from "@/components/SystemStory";
import { SectionLabel } from "@/components/Chrome";
import { ContactBand, ForwardLink, WorkRows } from "@/components/Editorial";
import { Process } from "@/components/Process";
import { CapabilityList } from "@/components/Capabilities";

export default function Home() {
  return <main id="main">
    <SystemStory/>
    <section className="light-section" id="work">
      <div className="page-width section-space">
        <div className="section-heading"><div><SectionLabel index="02">Selected work</SectionLabel><h2>Systems in practice.</h2></div><ForwardLink href="/work">All work</ForwardLink></div>
        <p className="section-note">Illustrative concept studies exploring how the proposed capabilities work together.</p>
        <WorkRows/>
      </div>
    </section>
    <section className="page-width section-space" id="process">
      <SectionLabel index="03">Operating model</SectionLabel>
      <h2 className="section-title">From understanding to evolution.</h2>
      <Process/>
    </section>
    <section className="light-section">
      <div className="page-width section-space">
        <SectionLabel index="04">Capabilities</SectionLabel>
        <h2 className="section-title">The disciplines behind the system.</h2>
        <CapabilityList/>
        <p className="section-note">Proposed service areas, subject to company confirmation.</p>
      </div>
    </section>
    <section className="page-width section-space statement">
      <SectionLabel index="05">Company</SectionLabel>
      <h2>Technology should remove complexity, not expose more of it.</h2>
      <ForwardLink href="/company">About Texense</ForwardLink>
    </section>
    <ContactBand/>
  </main>;
}
