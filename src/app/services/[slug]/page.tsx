import { notFound } from "next/navigation";
import { services } from "@/lib/content";
import { BackLink, ContactBand, PageHeading } from "@/components/Editorial";
export function generateStaticParams() { return services.map(s => ({ slug: s.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return { title: services.find(s => s.slug === slug)?.name ?? "Services" };
}
export default async function Service({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const service = services.find(s => s.slug === slug);
  if (!service) notFound();
  return <main id="main"><div className="light-section"><div className="page-width section-space">
    <BackLink href="/services">All services</BackLink>
    <PageHeading index={service.number} label="Proposed capability" title={service.name}>{service.short}</PageHeading>
    <div className="prose"><h2>The problem</h2><p>{service.problem}</p>
      <h2>Where it helps</h2><ul>{service.situations.map(s => <li key={s}>{s}</li>)}</ul>
      <h2>Capability breakdown</h2><ul>{service.capabilities.map(s => <li key={s}>{s}</li>)}</ul>
      <h2>Delivery approach</h2><p>{service.approach}</p>
      <h2>Common question</h2><details><summary>How does a project begin?</summary><p>Start with a conversation about the problem, constraints and the outcome you need.</p></details>
    </div>
  </div></div><ContactBand/></main>;
}
