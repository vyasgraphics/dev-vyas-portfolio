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
// The prints are only clickable once the folder is open, but they are real
// links in the server HTML (inert while closed), so a crawler still finds all
// five hrefs, and every write-up is also listed in the sitemap.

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
    </div>
  );
}
