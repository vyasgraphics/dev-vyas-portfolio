import type { Metadata } from "next";
import { pageMetadata } from "@/lib/pageMetadata";
import { PrizeLetterOpening } from "@/components/PrizeLetterOpening";

const LETTER = "/assets/images/awards/departmental-prize-2025-26.jpg";
const ANNOUNCEMENT =
  "https://www.linkedin.com/posts/dev-vyas6_universityofyork-academicexcellence-humancentreddesign-share-7526595150370959360-L5bl/";
const ALT =
  "Letter dated 11 November 2026 from Dr Steven Wright, Chair of the Board of Examiners, University of York Department of Computer Science, awarding Dev Vyas a Departmental Prize for 2025/26. Contact details, signature and prize amount are covered.";

export const metadata: Metadata = {
  // pageMetadata gives a shared link its own title and card; without it the
  // preview showed the homepage's.
  ...pageMetadata({
    title: "Departmental Prize Letter",
    description:
      "University of York letter awarding Dev Vyas the 2025/26 Departmental Prize as highest performing MSc Human-Centred Interactive Technologies student.",
    path: "/awards/departmental-prize",
    type: "website",
  }),
  // A personal letter: reachable from the portfolio, kept out of search results.
  robots: { index: false, follow: true },
};

export default function DepartmentalPrizePage() {
  return (
    <main style={{ background: "#0a0a0a", minHeight: "100vh" }}>
        <span id="content" />
      {/* The letter is an image inside an animated scene, so its words are
          repeated here for screen readers. */}
      <div className="visually-hidden">
        <h1>Departmental Prize 2025/26</h1>
        <p>11th November 2026. Department of Computer Science Prizes, Dev Bimalbhai Vyas.</p>
        <p>
          Dear Dev, I am pleased to inform you that you have been awarded a Departmental Prize. A monetary
          prize is awarded for the Highest Performing Student in the 2025/26 MSc Human-Centred Interactive
          Technologies cohort within the Department of Computer Science. Congratulations on your prize and
          best wishes for your continued success.
        </p>
        <p>Yours sincerely, Dr Steven Wright, Chair, Board of Examiners.</p>
      </div>
      <PrizeLetterOpening src={LETTER} alt={ALT} width={1280} height={1850} announcementHref={ANNOUNCEMENT} />
      <noscript>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={LETTER} alt={ALT} width={1280} height={1850} style={{ display: "block", width: "min(100%, 720px)", height: "auto", margin: "0 auto" }} />
      </noscript>
    </main>
  );
}
