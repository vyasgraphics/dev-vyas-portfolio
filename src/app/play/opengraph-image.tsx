import { caseStudyOgSize, renderOgCard } from "@/lib/caseStudyOgImage";

export const alt = "Design review, an interactive usability game by Dev Vyas";
export const size = caseStudyOgSize;
export const contentType = "image/png";

export default function OpengraphImage() {
    return renderOgCard({
        label: "Interactive",
        title: "Design review",
        summary: "Catch the broken interfaces, spare the good ones and learn each fix.",
        meta: "Five level game",
    });
}
