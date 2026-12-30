import { notFound } from "next/navigation";
import { insights } from "@/lib/content";
import { BackLink, ContactBand, PageHeading } from "@/components/Editorial";
export function generateStaticParams() { return insights.map(i => ({ slug: i.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return { title: insights.find(i => i.slug === slug)?.title ?? "Insights" };
}
export default async function Article({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = insights.find(i => i.slug === slug);
  if (!article) notFound();
  return <main id="main"><div className="page-width section-space">
    <BackLink href="/insights">All insights</BackLink>
    <PageHeading index="04" label={article.category} title={article.title}>{article.intro}</PageHeading>
    <div className="prose">{article.paragraphs.map(p => <p key={p}>{p}</p>)}</div>
  </div><ContactBand/></main>;
}
