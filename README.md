# Dev Vyas - Portfolio

Personal portfolio for **Dev Vyas**, a Product & UX/UI Designer based in Leeds, UK.

**Live: [dev-vyas-portfolio.vercel.app](https://dev-vyas-portfolio.vercel.app)**

The site is built around three strands, in the order a project actually runs:
research decides what to build, craft decides whether anyone wants to use it,
and code decides whether it ships.

---

## Built with

| | |
|---|---|
| Framework | Next.js (App Router), React 19, TypeScript |
| Styling | Custom CSS + SCSS, Bootstrap 5 grid |
| Motion | GSAP with ScrollTrigger, Lenis smooth scroll |
| Graphics | WebGL/GLSL terrain, 2D canvas, three.js on the award letter page |
| Email | Resend, via a validated API route |
| Hosting | Vercel, deployed from `main` |

## What is in here

- **Three case studies** - an MSc research study, a full human-centred design
  lifecycle project, and six years of self-directed brand and motion work
- **Five MSc research write-ups** - short, public summaries of coursework
  (playtesting, a human factors study, a qualitative study design, a data
  analysis and a motion study), each on its own page under `/research`, reached
  from a frosted folder on the homepage
- **[Design review](https://dev-vyas-portfolio.vercel.app/play)** - a five level
  canvas game about spotting usability problems, written for this site
- **Interactive pieces** - the terrain landing screen, an ID card profile on a
  lanyard, work cards that stack as you scroll, tool folders, a flipbook shelf,
  an image gallery, before/after sliders and the wireframe prototypes on the
  case studies. Several began as reference components and were rebuilt in the
  site's own styles

## Running locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

The contact form needs a Resend API key to send. Create `.env.local`:

```bash
RESEND_API_KEY=your_key_here
```

Everything else runs without configuration.

| Script | What it does |
|---|---|
| `npm run dev` | Development server on port 3000 |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | TypeScript, no emit |

Deployment is automatic: every push to `main` redeploys on Vercel. Set
`RESEND_API_KEY` in the Vercel project settings for the contact form. `.env*` is gitignored - never
commit the key.

## Project structure

```text
src/app/          routes: homepage, /work/*, /research/[slug], /play, /awards/*,
                  plus the contact API route, sitemap, robots and manifest
src/components/   page sections and interactive pieces
src/data/         case study, research, award and profile content
src/hooks/        scroll animation, smooth scroll and reveal hooks
src/lib/          shared helpers (page metadata, motion, social images)
public/assets/    compiled CSS and SCSS source, fonts, images, CV PDFs
```

## Accessibility

The target is WCAG 2.2 AA: one `h1` per page, alt text on images, body text at
4.5:1 contrast or better, a skip to content link, a button that pauses moving
decoration, keyboard controls on the interactive pieces and support for the
reduced motion setting. Pages have been checked with axe; screen reader testing
is still to be done.

Copy is British English throughout.

---

© 2026 Dev Vyas. Code is available to read; the written content, case studies,
photography and brand assets are not licensed for reuse.
