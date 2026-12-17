import { renderOgCard } from "@/lib/caseStudyOgImage";

export const alt = "Rebuilding my Tools section with Claude Code, by Dev Vyas";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return renderOgCard({
    label: "Case study",
    title: "Rebuilding my Tools section with Claude Code",
    summary: "Folders that work with a mouse or touch, and read without animation.",
    meta: "Portfolio website  ·  2026",
  });
}
