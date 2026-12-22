import type { MetadataRoute } from "next";
import { research } from "@/data/research";

const baseUrl = "https://dev-vyas-portfolio.vercel.app";

// Real dates rather than "now" for every route on every build - a sitemap
// that always reports the current moment as lastModified gives search
// engines no genuine signal about which pages have actually changed
// recently. Case study dates reflect when each was last substantially
// updated.
//
// The three /blog/* routes were removed on 16 Aug 2026 along with the posts
// themselves. Leaving them here would have been worse than never listing
// them: a sitemap that advertises URLs returning 404 is a crawl-budget waste
// and a quality signal against the site.
const LAST_MODIFIED: Record<string, string> = {
  // 10 Nov 2026 final polish pass. Homepage: new meta description and
  // ProfilePage structured data. All three case studies: their own share
  // image, a "Next project" card and richer structured data.
  // 12 Nov 2026: Departmental Prize added to the homepage and both CVs.
  // 14 Nov 2026: both CVs replaced again, CV documents added to the
  // structured data. Move and Vyas Graphics: British quote punctuation.
  // 16 Nov 2026: CVs re-exported with search metadata. Move: mock-up labels
  // in the phone wireframes moved out of the heading outline.
  // 19 Nov 2026: both CVs replaced with the Google Docs exports; homepage
  // title shortened to "Dev Vyas | Product & UX/UI Designer in Leeds, UK".
  // 25 Nov 2026: both CVs replaced with rewritten versions (Leeds, UK).
  // 26 Nov 2026: Selected Work rebuilt as a tilt stack, Tools rebuilt as
  // glass folders. Both CVs replaced with new exports.
  // 1 Dec 2026: the Departmental Prize row opens the letter page, and an
  // accessibility pass across every page.
  // 2 Dec 2026: academic CV added, then all three CVs replaced with new
  // exports.
  // 10 Dec 2026: "Further MSc research and analysis" section added under Selected
  // Work, linking to five new write-ups under /research.
  // 22 Dec 2026: three verified Student Voices publications added to the homepage.
  "": "2026-12-22",
  // 25 Nov 2026: text cut across all three case studies; dissertation
  // matched to the final results.
  "/work/dissertation": "2026-12-01",
  "/work/move-app": "2026-12-01",
  "/work/vyas-graphics": "2026-12-01",
  "/work/claude-code-rebuild": "2026-12-17",
};

// The MSc write-ups under /research/<slug>, all added on 10 Dec 2026. Listed
// from src/data/research.ts so a new study is in the sitemap the moment it is
// in the data. Slightly lower priority than the three flagship case studies.
const RESEARCH_MODIFIED = "2026-12-10";

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = Object.keys(LAST_MODIFIED);

  const pages: MetadataRoute.Sitemap = routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: LAST_MODIFIED[route],
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : 0.8,
  }));

  const studies: MetadataRoute.Sitemap = research.map((study) => ({
    url: `${baseUrl}/research/${study.slug}`,
    lastModified: RESEARCH_MODIFIED,
    changeFrequency: "monthly",
    priority: 0.7,
  }));

  return [...pages, ...studies];
}
