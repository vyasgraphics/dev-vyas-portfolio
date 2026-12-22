import type { CSSProperties } from "react";
import { BackLink } from "@/components/BackLink";
import { SectionBox } from "@/components/SectionBox";
import { ScrollReveal } from "@/components/ScrollReveal";
import { pageMetadata } from "@/lib/pageMetadata";

// A short case study on working with AI, linked from the Tools section.
// Facts come from commit 5e3de9f (26 Nov 2026) and the comments in
// ToolFolder.tsx and styles.css. Nothing here claims how the folders were
// tested, because that is not recorded.
export const metadata = pageMetadata({
  title: "Tools section with Claude Code",
  description: "How I used Claude Code to rebuild the Tools section of my portfolio as folders that work with a mouse or touch.",
  path: "/work/claude-code-rebuild",
});

const BODY: CSSProperties = {
  fontSize: "16px",
  lineHeight: 1.7,
  color: "rgba(255,255,255,0.72)",
  marginBottom: "16px",
};

const H2: CSSProperties = { fontSize: "22px", fontWeight: 700, marginBottom: "12px" };

const CHANGES = [
  "One glass folder for each of my seven tool categories, in my green theme",
  "Sized from its own width, to fit screens as narrow as 320px",
  "Opens on hover with a mouse, or on tap on a touch screen",
  "Every tool name stays visible, so nobody needs the animation to read it",
];

export default function ClaudeCodeRebuildPage() {
  return (
    <main style={{ minHeight: "100vh", background: "#0a0a0a", color: "#fff" }}>
      <span id="content" />
      <div className="vg-case-page" style={{ margin: "0 auto", padding: "56px 24px 100px" }}>
        <BackLink href="/#tech" label="← Back to tools" />

        <header style={{ marginTop: "40px", marginBottom: "44px" }}>
          <h1 style={{ fontSize: "clamp(28px, 4vw + 8px, 44px)", fontWeight: 700, lineHeight: 1.2, marginBottom: "16px" }}>
            Rebuilding my Tools section with Claude Code
          </h1>
          <p style={{ ...BODY, marginBottom: 0 }}>Portfolio website, November 2026</p>
        </header>

        <ScrollReveal>
          <SectionBox id="task" tag="The task">
            <h2 style={H2}>A new home for my tools</h2>
            <p style={BODY}>
              I wanted the Tools section of my portfolio to feel more interactive and polished, in the site&rsquo;s green and
              dark palette, and to work on every screen size.
            </p>
            <p style={{ ...BODY, marginBottom: 0 }}>
              So I gave Claude Code a folder design as a reference and asked it to replace the old cards with folders.
            </p>
          </SectionBox>
        </ScrollReveal>

        <ScrollReveal>
          <SectionBox id="changes" tag="What changed">
            <h2 style={H2}>Making the reference fit my site</h2>
            <p style={BODY}>
              The reference was a fixed-size component built with Tailwind. With Claude Code, it was rebuilt in plain CSS to
              fit my site:
            </p>
            <ul style={{ ...BODY, paddingLeft: "20px", listStyle: "disc", marginBottom: 0 }}>
              {CHANGES.map((c) => (
                <li key={c} style={{ listStyle: "disc", marginBottom: "8px" }}>
                  {c}
                </li>
              ))}
            </ul>
          </SectionBox>
        </ScrollReveal>

        <ScrollReveal>
          <SectionBox id="details" tag="Two details">
            <h2 style={H2}>Decisions that shaped the build</h2>
            <p style={BODY}>
              <strong>Tap is decided by the input, not the screen.</strong> Touchscreen laptops and iPads with a trackpad
              report that they can hover, so a finger tap would otherwise have done nothing on them. The folder now looks at
              the kind of pointer that made the tap.
            </p>
            <p style={{ ...BODY, marginBottom: 0 }}>
              <strong>Phones get a lighter blur.</strong> Seven blurs is a lot for a mid-range phone while scrolling, so
              phones use 12px instead of 18px.
            </p>
          </SectionBox>
        </ScrollReveal>

        <ScrollReveal>
          <SectionBox id="point" tag="The point">
            <h2 style={H2}>Motion is extra, not essential</h2>
            <p style={{ ...BODY, marginBottom: 0 }}>The animation is decoration. The information works without it.</p>
          </SectionBox>
        </ScrollReveal>

        <div style={{ textAlign: "center" }}>
          <BackLink href="/#tech" label="← Back to tools" />
        </div>
      </div>
    </main>
  );
}
