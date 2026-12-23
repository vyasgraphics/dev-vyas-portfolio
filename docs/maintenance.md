# Portfolio maintenance

This repository is the source of Dev Vyas's personal portfolio. Keep maintenance changes small, reviewable and easy to reverse.

## Before editing

- Start a new branch from the latest `main`.
- Keep the change focused; preserve the existing design, routing and public asset URLs unless an update explicitly requires them.
- For a case study, check claims against the underlying work. Distinguish personal contributions, team results, proposed studies and completed validation.
- Never commit API keys, personal records, private research materials or internal working files.

## Where to make changes

| Area | Location |
| --- | --- |
| Page content and routes | `src/app/` |
| Reusable sections and interactive components | `src/components/` |
| Portfolio and research content | `src/data/` |
| Shared helpers and hooks | `src/lib/` and `src/hooks/` |
| Styles and public assets | `public/assets/` |
| Setup and overview | `README.md` |

Both compiled styles and SCSS source are used by the application. Check the resulting cascade when changing styles. Keep existing public CV links and assets stable.

## Review checklist

1. Install the locked dependencies with `npm ci`.
2. Run `npm run lint`, `npm run typecheck` and `npm run build`.
3. Review affected pages in a browser, including a narrow viewport and keyboard navigation where relevant.
4. Check wording, links, metadata and image alternatives for content changes. Respect reduced-motion preferences.
5. Open a pull request with a clear summary and note any checks that could not be completed.
6. Confirm the Vercel preview succeeds before merging.
7. After merging, verify the production deployment and affected public pages.

Only claim that a check passed if it was actually performed successfully. If further work is required, record it rather than overstating the validation.

## Environment and deployment

The application uses Vercel for deployment and Resend for the contact form. Use `.env.local` for local secrets and the Vercel project settings for deployment secrets. The committed `.env.example` contains placeholders only.

Keep `main` production-ready. Temporary branches can be cleaned up after their changes are confirmed merged and deployed.
