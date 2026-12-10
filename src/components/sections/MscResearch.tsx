import type { CSSProperties } from "react";
import Link from "next/link";
import { research } from "@/data/research";
import { FrostedFolder, type FolderSheet } from "@/components/FrostedFolder";

// "Further MSc research and analysis": the five write-ups that sit behind the
// three flagship case studies, shown as a frosted folder under the work stack.
//
// Why a folder and not more cards in the tilt stack: the stack gives each
// project a full screen of scroll, so eight would turn the strongest
// evidence into a long trudge, and the three flagship pieces would lose
// their weight. The folder keeps these deliberately smaller, and each print
// inside it links to its own indexable page under /research/<slug>, which is
// where the search value is.
//
// The prints are only clickable once the folder is open, so a fan of
// overlapping cards for the same five studies sits under it (.vg-hs-*, the
// "hover stack" look ported from a Tailwind component this project does not
// use). It is pure CSS, so it renders on the server with no hydration flash,
// and the cards are always visible, so a crawler, a screen reader and anyone
// who skips the animation reaches the studies without having to discover
// "click the folder". The title is the only link and its ::after stretches
// over the card, so a screen reader hears one short link per study; the
// stat and footer are decorative repetition and hidden.
// How many colourways the hover-stack cards cycle through (see .vg-hs-card--N).
const HS_TONES = 5;

const sheets: FolderSheet[] = research.map((study, i) => ({
  href: `/research/${study.slug}`,
  code: `Study ${String(i + 1).padStart(2, "0")}`,
  title: study.title,
  kind: study.kind,
  value: study.stats[0].value,
  valueLabel: study.stats[0].label,
  detail: "Read the write-up",
}));

export function MscResearch() {
  return (
    <div id="research" className="section-research flat-spacing" style={{ paddingTop: 0 }}>
      <div className="sect-tag text-caption fw-medium effectFade fadeUp no-div">
        <i className="icon icon-edu" />
        More From My MSc
      </div>
      <h2 className="s-title letter-space--2 text-black-72 split-text effect-blur-fade">
        Further MSc research <br />
        and analysis
      </h2>
      <p className="s-desc text-black-56 scrolling-effect effectTop" style={{ marginBottom: "1rem", maxWidth: "640px" }}>
        The three projects above are the ones I would walk you through first. These five studies sit behind them, and
        each has a short write-up covering what I asked, how I went about it and what came out of it.
      </p>

      <FrostedFolder sheets={sheets} />

      <nav className="vg-hs" aria-label="MSc research write-ups">
        <p className="vg-hs-label">Or go straight to a write-up</p>
        <ul className="vg-hs-stack">
          {research.map((study, i) => (
            <li key={study.slug} className={`vg-hs-card vg-hs-card--${i % HS_TONES}`} style={{ "--i": i } as CSSProperties}>
              <span className="vg-hs-kind">{study.kind}</span>
              <h3 className="vg-hs-title">
                <Link href={`/research/${study.slug}`} className="vg-hs-link">
                  {study.title}
                </Link>
              </h3>
              <p className="vg-hs-stat" aria-hidden="true">
                <b>{study.stats[0].value}</b>
                {study.stats[0].label}
              </p>
              <div className="vg-hs-foot" aria-hidden="true">
                <span className="vg-hs-go">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" focusable="false">
                    <path d="M7 17 17 7M9 7h8v8" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </span>
                <span className="vg-hs-read">Read the write-up</span>
                <span className="vg-hs-no">{String(i + 1).padStart(2, "0")}</span>
              </div>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
