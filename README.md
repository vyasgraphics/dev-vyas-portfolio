# Dev Vyas | Design Portfolio

My personal portfolio bringing together **product design, UX/UI, human-centred research and interactive front-end development**.

I'm a Product & UX/UI Designer based in Leeds, UK, with an MSc in Human-Centred Interactive Technologies (Distinction and Departmental Prize) from the University of York.

**[View the live portfolio](https://dev-vyas-portfolio.vercel.app)**

The site presents the connection between research, visual craft and implementation: understanding a problem, translating evidence into a design, and making the result tangible on the web.

## Selected work

| Project | Focus |
| --- | --- |
| [Move – University Exercise App](https://dev-vyas-portfolio.vercel.app/work/move-app) | Team MSc project: questionnaire research, interactive prototyping, moderated usability testing and evidence-led iteration. The case study distinguishes my individual contributions from the team's work. |
| [Distraction Resistance & Complex User Interfaces](https://dev-vyas-portfolio.vercel.app/work/dissertation) | MSc dissertation exploring visual working memory, distraction resistance and the design of complex interfaces. |
| [Vyas Graphics](https://dev-vyas-portfolio.vercel.app/work/vyas-graphics) | Self-directed visual identity, graphic design and motion work. |
| [Portfolio implementation: Claude Code rebuild](https://dev-vyas-portfolio.vercel.app/work/claude-code-rebuild) | A transparent look at the AI-assisted implementation of interactive portfolio components. |

### Research and experiments

Five MSc coursework summaries, covering completed studies and proposed research designs:

- [Wayfinding and micro-animations in dashboards](https://dev-vyas-portfolio.vercel.app/research/wayfinding-micro-animations-dashboards)
- [Super Mario World playtesting](https://dev-vyas-portfolio.vercel.app/research/super-mario-world-playtesting)
- [Self-checkout, human error and AI risk](https://dev-vyas-portfolio.vercel.app/research/self-checkout-human-error-ai-risk)
- [Family location-sharing: qualitative study design](https://dev-vyas-portfolio.vercel.app/research/family-location-sharing-qualitative-study)
- [Renewable electricity and CO₂ emissions analysis](https://dev-vyas-portfolio.vercel.app/research/renewable-electricity-co2-analysis)

[Design review](https://dev-vyas-portfolio.vercel.app/play) is a five-level interactive canvas game about spotting usability problems. Other experiments include a WebGL terrain, an interactive lanyard, stacking work cards, tool folders, a flipbook, before/after sliders and interactive wireframes. Several components originated as reference designs and were rebuilt in the portfolio's own visual style.

## Technology

| Area | Tools |
| --- | --- |
| Framework | Next.js (App Router), React 19, TypeScript |
| Styling | Custom CSS, SCSS and Bootstrap 5 grid |
| Motion | GSAP, ScrollTrigger and Lenis |
| Graphics | WebGL/GLSL, 2D canvas and three.js |
| Email | Resend, via a validated API route |
| Hosting | Vercel, deployed from `main` |

## Getting started

**Prerequisites:** Node.js 20.9 or later (Node.js 22 LTS recommended), and npm.

```bash
git clone https://github.com/vyasgraphics/dev-vyas-portfolio.git
cd dev-vyas-portfolio
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment configuration

The contact form requires a Resend API key. Copy [.env.example](.env.example) to `.env.local` and supply your own key locally:

```dotenv
RESEND_API_KEY=your_key_here
```

Other pages run without this key. Never commit a populated environment file or API key.

### Development commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run lint` | Run ESLint |
| `npm run typecheck` | Type-check without emitting files |
| `npm run build` | Create the production build |
| `npm run start` | Serve the production build |

Before opening a pull request, verify the relevant changes locally using lint, type-checking and a production build. See [maintenance guidance](docs/maintenance.md) for the review and deployment checklist.

## Repository structure

```text
src/
├── app/          # App Router routes, page metadata and contact API
├── components/   # Page sections, UI and interactive pieces
├── data/         # Portfolio, research, award and profile content
├── hooks/        # Scroll, motion and reveal hooks
├── lib/          # Shared metadata, motion and social-image helpers
└── types/        # Shared types
public/
└── assets/       # CSS, SCSS, fonts, images and public CV PDFs
docs/             # Maintenance guidance
.github/          # Pull request template
```

## Accessibility

The target is WCAG 2.2 AA. The portfolio uses a skip-to-content link, meaningful image alternatives, heading hierarchy, keyboard interaction, reduced-motion support and a control for pausing moving decoration. Pages have previously been checked with axe; screen reader testing remains to be completed. The target is not a claim of comprehensive conformance.

Content uses British English.

## Deployment

Vercel automatically deploys changes merged into `main`. Review preview deployments before merging. Configure `RESEND_API_KEY` in the Vercel project settings if the contact form is to send email.

---

© 2026 Dev Vyas. Code is available to read; the written content, case studies, photography and brand assets are not licensed for reuse.
