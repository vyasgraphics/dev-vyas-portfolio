import Link from "next/link";
import { research } from "@/data/research";

// "More UX research from my MSc": the five write-ups that sit behind the
// three flagship case studies, shown as a short list under the work stack.
//
// Why a list and not more cards in the tilt stack: the stack gives each
// project a full screen of scroll, so eight would turn the strongest
// evidence into a long trudge, and the three flagship pieces would lose
// their weight. These are deliberately smaller: a card, a number or two and
// a link to a short write-up. Each write-up is its own indexable page under
// /research/<slug>, which is where the search value is.
//
// The card is not one big link. The title is the link and a ::after
// stretches it over the card (styles: .vg-msc-*), so a screen reader reads
// one short, meaningful link per study instead of the whole card.
export function MscResearch() {
  return (
    <div id="research" className="section-research flat-spacing" style={{ paddingTop: 0 }}>
      <div className="sect-tag text-caption fw-medium effectFade fadeUp no-div">
        <i className="icon icon-edu" />
        More From My MSc
      </div>
      <h2 className="s-title letter-space--2 text-black-72 split-text effect-blur-fade">
        More UX research <br />
        from my MSc
      </h2>
      <p className="s-desc text-black-56 scrolling-effect effectTop" style={{ marginBottom: "1rem", maxWidth: "640px" }}>
        The three projects above are the ones I would walk you through first. These five studies sit behind them, and
        each has a short write-up covering what I asked, how I went about it and what came out of it.
      </p>

      <ul className="vg-msc-list">
        {research.map((study, i) => (
          <li key={study.slug} className="vg-msc-item scrolling-effect effectBottom" data-delay={i * 0.08}>
            <article className="vg-msc-card">
              <div className="vg-msc-top">
                <span className="vg-msc-number" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="vg-msc-kind">{study.kind}</span>
              </div>
              <h3 className="vg-msc-title letter-space--2">
                <Link href={`/research/${study.slug}`} className="vg-msc-link">
                  {study.title}
                </Link>
              </h3>
              <p className="vg-msc-summary">{study.summary}</p>
              <div className="vg-msc-foot">
                <ul className="vg-msc-stats" aria-label="Key figures">
                  {study.stats.map((stat) => (
                    <li key={stat.label}>
                      <strong>{stat.value}</strong>
                      <span>{stat.label}</span>
                    </li>
                  ))}
                </ul>
                <span className="vg-msc-arrow" aria-hidden="true">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <path d="M3 8h10M9 4l4 4-4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </div>
  );
}
