import { notFound } from "next/navigation";
import { projects } from "@/lib/content";
import { BackLink, ContactBand, PageHeading, ProjectVisual } from "@/components/Editorial";
export function generateStaticParams() { return projects.map(p => ({ slug: p.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return { title: projects.find(p => p.slug === slug)?.name ?? "Work" };
}
export default async function Project({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = projects.find(p => p.slug === slug);
  if (!project) notFound();
  return <main id="main"><div className="light-section"><div className="page-width section-space">
    <BackLink href="/work">All work</BackLink>
    <PageHeading index="01" label="Concept study" title={project.name}>{project.scope}</PageHeading>
    <dl className="fact-grid"><div><dt>Sector</dt><dd>{project.sector}</dd></div><div><dt>Role</dt><dd>{project.role}</dd></div><div><dt>Stage</dt><dd>{project.year}</dd></div></dl>
    <ProjectVisual type={project.type}/>
    <div className="prose"><h2>The challenge</h2><p>{project.challenge}</p><h2>The approach</h2><p>{project.solution}</p></div>
  </div></div><ContactBand/></main>;
}
