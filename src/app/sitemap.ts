import type { MetadataRoute } from "next";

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
  "": "2026-12-02",
  // 25 Nov 2026: text cut across all three case studies; dissertation
  // matched to the final results.
  "/work/dissertation": "2026-12-01",
  "/work/move-app": "2026-12-01",
  "/work/vyas-graphics": "2026-12-01",
};

export default function sitemap(): MetadataRoute.Sitemap {
  const routes = Object.keys(LAST_MODIFIED);

  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: LAST_MODIFIED[route],
    changeFrequency: route === "" ? "weekly" : "monthly",
    priority: route === "" ? 1 : 0.8,
  }));
}
