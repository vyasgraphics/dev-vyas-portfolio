import Link from "next/link";
import { research } from "@/data/research";

/**
 * "Next study" card at the foot of each MSc write-up, so a reader can carry
 * straight on rather than hitting a dead end. Follows the order in
 * src/data/research.ts and wraps from the last study back to the first.
 * Shares the .vg-next-* look of NextProject, minus the cover image: these
 * studies have no photography, and an invented picture would say nothing.
 * The text-only layout is .vg-next-project--text in styles.css.
 */
export function NextResearch({ current }: { current: string }) {
  const index = research.findIndex((r) => r.slug === current);
  if (index === -1) return null;
  const next = research[(index + 1) % research.length];

  return (
    <nav className="vg-next-project-wrap" aria-label="Next study">
      <Link href={`/research/${next.slug}`} className="vg-next-project vg-next-project--text">
        <div>
          <p className="vg-next-eyebrow">Next study</p>
          <h2 className="vg-next-title">{next.title}</h2>
          <p className="vg-next-impact">{next.summary}</p>
          <span className="vg-next-cta">
            <span className="vg-next-arrow" aria-hidden="true">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </span>
            Read the write-up
          </span>
        </div>
      </Link>
    </nav>
  );
}
