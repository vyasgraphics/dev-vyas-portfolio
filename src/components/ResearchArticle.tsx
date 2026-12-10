import type { CSSProperties } from "react";
import Link from "next/link";
import { BackLink } from "@/components/BackLink";
import { BackToTop } from "@/components/BackToTop";
import { NextResearch } from "@/components/NextResearch";
import { ScrollReveal } from "@/components/ScrollReveal";
import { SectionBox } from "@/components/SectionBox";
import { SectionNav } from "@/components/SectionNav";
import type { ResearchStudy } from "@/data/research";
import { SITE_URL } from "@/lib/pageMetadata";

// One template for every MSc write-up under /research/<slug>. The three
// flagship case studies keep their own bespoke pages; these are shorter and
// all follow the same shape, so they are driven entirely from
// src/data/research.ts. Layout, panels and width follow the case study pages
// (.vg-case-page, SectionBox, ScrollReveal, SectionNav) so the two families
// look and behave alike.

const LABEL: CSSProperties = {
  fontSize: "11px",
  fontWeight: 700,
  letterSpacing: "0.06em",
  textTransform: "uppercase",
  color: "rgba(255,255,255,0.55)",
  marginBottom: "8px",
};

const BODY: CSSProperties = {
  fontSize: "16px",
  lineHeight: 1.7,
  color: "rgba(255,255,255,0.72)",
  marginBottom: "16px",
};

const FACT: CSSProperties = {
  fontSize: "14px",
  lineHeight: 1.6,
  color: "rgba(255,255,255,0.72)",
};

export function ResearchArticle({ study }: { study: ResearchStudy }) {
  const pagePath = `/research/${study.slug}`;
  const pageUrl = `${SITE_URL}${pagePath}`;

  // Structured data. BreadcrumbList gives the Home > MSc research > page
  // path; CreativeWork describes the write-up and ties it to the one Person
  // entity the homepage defines. Group coursework uses "contributor" rather
  // than "creator", because the work was shared.
  const person = {
    "@type": "Person",
    "@id": `${SITE_URL}/#person`,
    name: "Dev Vyas",
    url: SITE_URL,
  };
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Dev Vyas", item: SITE_URL },
          { "@type": "ListItem", position: 2, name: "MSc research", item: `${SITE_URL}/#research` },
          { "@type": "ListItem", position: 3, name: study.title, item: pageUrl },
        ],
      },
      {
        "@type": "CreativeWork",
        "@id": pageUrl,
        name: study.heading,
        description: study.description,
        url: pageUrl,
        image: `${pageUrl}/opengraph-image`,
        inLanguage: "en-GB",
        genre: study.kind,
        dateModified: "2026-12-10",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        ...(study.shared ? { contributor: person } : { creator: person }),
        keywords: study.keywords,
      },
    ],
  };

  const sections = study.sections.map((s) => ({ id: s.id, label: s.label }));

  return (
    <main style={{ minHeight: "100vh", background: "#0a0a0a", color: "#fff" }}>
      <span id="content" />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }} />
      <div className="vg-case-page" style={{ margin: "0 auto", padding: "56px 24px 100px" }}>
        <BackLink href="/#research" label="← Back to MSc research" />

        <header style={{ marginTop: "40px", marginBottom: "32px" }}>
          <h1 style={{ fontSize: "clamp(28px, 4vw + 8px, 44px)", fontWeight: 700, lineHeight: 1.2, marginBottom: "16px" }}>
            {study.heading}
          </h1>
          <p
            style={{
              fontSize: "16px",
              lineHeight: 1.55,
              color: "#fff",
              fontWeight: 600,
              marginBottom: "20px",
              paddingLeft: "16px",
              borderLeft: "3px solid #00DE51",
            }}
          >
            {study.outcome}
          </p>
          <p style={{ fontSize: "16px", color: "rgba(255,255,255,0.72)", lineHeight: 1.6, marginBottom: "24px" }}>
            {study.intro}
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "10px", fontSize: "13px" }}>
            {[study.kind, study.year, ...study.tags].map((t) => (
              <span key={t} className="vg-chip">
                {t}
              </span>
            ))}
          </div>
          <p style={{ fontSize: "13px", lineHeight: 1.6, color: "rgba(255,255,255,0.6)", marginTop: "20px", marginBottom: 0 }}>
            A short write-up of coursework from my MSc at the University of York. The full submission is not published.
          </p>
        </header>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(168px, 1fr))",
            gap: "26px 20px",
            marginBottom: "44px",
          }}
        >
          <div>
            <p style={LABEL}>Module</p>
            <p style={FACT}>{study.module}</p>
          </div>
          <div>
            <p style={LABEL}>Type</p>
            <p style={FACT}>{study.kind}</p>
          </div>
          <div>
            <p style={LABEL}>Role</p>
            <p style={FACT}>{study.role}</p>
          </div>
          <div>
            <p style={LABEL}>Team</p>
            <p style={FACT}>{study.team}</p>
          </div>
          <div>
            <p style={LABEL}>Key skills</p>
            <p style={FACT}>{study.skills}</p>
          </div>
        </div>

        <div
          style={{
            padding: "34px 30px",
            borderRadius: "14px",
            marginBottom: "72px",
            background: "rgba(255,255,255,0.03)",
            border: "1px solid rgba(255,255,255,0.08)",
          }}
        >
          <p style={{ ...LABEL, marginBottom: "18px" }}>At a glance</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "36px" }}>
            {study.stats.map((stat) => (
              <div key={stat.label}>
                <p style={LABEL}>{stat.label}</p>
                <p style={{ fontSize: "34px", fontWeight: 800, color: "#00DE51", lineHeight: 1, marginBottom: "8px" }}>
                  {stat.value}
                </p>
                <p style={{ ...FACT, margin: 0 }}>{stat.text}</p>
              </div>
            ))}
          </div>
        </div>

        <SectionNav sections={sections} />

        {study.sections.map((section) => (
          <ScrollReveal key={section.id}>
            <SectionBox id={section.id} tag={section.tag}>
              <h2 style={{ fontSize: "22px", fontWeight: 700, marginBottom: "12px" }}>{section.heading}</h2>
              {section.paragraphs.map((p) => (
                <p key={p} style={BODY}>
                  {p}
                </p>
              ))}

              {section.points && (
                <div style={{ display: "flex", flexDirection: "column", gap: "28px", margin: "28px 0 8px" }}>
                  {section.points.map((point) => (
                    <div key={point.title} style={{ paddingLeft: "22px", borderLeft: "2px solid rgba(0,222,81,0.45)" }}>
                      <h3
                        style={{
                          fontSize: "17px",
                          fontWeight: 700,
                          color: "#fff",
                          marginBottom: "8px",
                          display: "flex",
                          flexWrap: "wrap",
                          alignItems: "center",
                          gap: "10px",
                        }}
                      >
                        {point.title}
                        {point.badge && (
                          <span
                            style={{
                              fontSize: "11px",
                              fontWeight: 700,
                              letterSpacing: "0.06em",
                              textTransform: "uppercase",
                              padding: "3px 10px",
                              borderRadius: "100px",
                              border: `1px solid ${point.badge === "Minor" ? "rgba(255,255,255,0.3)" : "rgba(0,222,81,0.5)"}`,
                              color: point.badge === "Minor" ? "rgba(255,255,255,0.8)" : "#00DE51",
                            }}
                          >
                            {point.badge}
                          </span>
                        )}
                      </h3>
                      <p style={{ ...FACT, fontSize: "15px", margin: 0 }}>{point.text}</p>
                    </div>
                  ))}
                </div>
              )}

              {section.after?.map((p) => (
                <p key={p} style={{ ...BODY, marginTop: "24px" }}>
                  {p}
                </p>
              ))}

              {section.closing && (
                <p
                  style={{
                    fontSize: "16px",
                    lineHeight: 1.6,
                    color: "rgba(255,255,255,0.55)",
                    fontStyle: "italic",
                    marginTop: "24px",
                    marginBottom: 0,
                  }}
                >
                  {section.closing}
                </p>
              )}
            </SectionBox>
          </ScrollReveal>
        ))}

        <ScrollReveal>
          <div
            style={{
              marginBottom: "64px",
              padding: "28px 24px",
              borderRadius: "14px",
              background: "rgba(255,255,255,0.03)",
              border: "1px solid rgba(255,255,255,0.08)",
            }}
          >
            <h2 style={{ fontSize: "22px", fontWeight: 700, marginBottom: "18px" }}>What this shows about how I work</h2>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))", gap: "22px" }}>
              {study.takeaways.map((t) => (
                <p key={t.title} style={{ ...FACT, margin: 0 }}>
                  <strong style={{ color: "#fff" }}>{t.title}.</strong> {t.text}
                </p>
              ))}
            </div>
          </div>
        </ScrollReveal>

        <NextResearch current={study.slug} />

        <p style={{ ...FACT, textAlign: "center", marginTop: "40px", marginBottom: 0 }}>
          Looking for the full case studies? Read{" "}
          <Link href="/work/move-app" className="vg-inline-link">Move, the exercise app</Link>, the{" "}
          <Link href="/work/dissertation" className="vg-inline-link">dissertation on distraction and interfaces</Link> or{" "}
          <Link href="/work/vyas-graphics" className="vg-inline-link">Vyas Graphics</Link>.
        </p>

        <div style={{ marginTop: "28px", textAlign: "center" }}>
          <BackLink href="/#research" label="← Back to MSc research" />
        </div>
        <div aria-hidden style={{ height: "45vh" }} />
      </div>
      <BackToTop />
    </main>
  );
}
