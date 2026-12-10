import { renderOgCard } from "@/lib/caseStudyOgImage";
import { getResearch, research } from "@/data/research";

export const alt = "MSc research write-up by Dev Vyas";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return research.map((r) => ({ slug: r.slug }));
}

export default async function OpengraphImage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const study = getResearch(slug);
  return renderOgCard({
    label: "MSc research",
    title: study?.title ?? "MSc research",
    summary: study?.summary ?? "",
    meta: study ? `${study.kind}  ·  ${study.year}` : "",
  });
}
