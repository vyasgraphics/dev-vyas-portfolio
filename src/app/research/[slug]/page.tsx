import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ResearchArticle } from "@/components/ResearchArticle";
import { getResearch, research } from "@/data/research";
import { pageMetadata } from "@/lib/pageMetadata";

// One route for every MSc write-up. Every slug is known at build time, so
// each page is generated statically and anything else is a real 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return research.map((r) => ({ slug: r.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const study = getResearch(slug);
  if (!study) return {};
  return pageMetadata({
    title: study.title,
    description: study.description,
    path: `/research/${study.slug}`,
  });
}

export default async function ResearchPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const study = getResearch(slug);
  if (!study) notFound();
  return <ResearchArticle study={study} />;
}
