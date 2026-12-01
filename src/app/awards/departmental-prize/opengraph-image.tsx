import { caseStudyOgSize, renderOgCard } from "@/lib/caseStudyOgImage";

export const alt = "Departmental Prize 2025/26 awarded to Dev Vyas, University of York";
export const size = caseStudyOgSize;
export const contentType = "image/png";

export default function OpengraphImage() {
  return renderOgCard({
    label: "Award",
    title: "Departmental Prize 2025/26",
    summary: "Highest Performing Student, MSc Human-Centred Interactive Technologies, University of York.",
    meta: "University of York  ·  2026",
  });
}
