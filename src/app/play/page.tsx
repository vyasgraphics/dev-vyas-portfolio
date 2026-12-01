import type { Metadata } from "next";
import { DesignReview } from "@/components/ui/design-review";
import { pageMetadata } from "@/lib/pageMetadata";

export const metadata: Metadata = {
    ...pageMetadata({
        title: "Design Review",
        description: "A five level game by Dev Vyas: catch broken interfaces, spare the good ones and learn the fix for nine usability problems.",
        path: "/play",
        type: "website",
    }),
    // A side attraction: reachable from the portfolio, kept out of search
    // results so it never outranks the work.
    robots: { index: false, follow: true },
};

export default function PlayPage() {
    return (
        <main>
            <span id="content" />
            <DesignReview />
        </main>
    );
}
