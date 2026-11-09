# IndustriaLink: landing site

The public website: **Home** (`/`), **Employee** (`/for-employees`) and **Employer** (`/for-employers`).
Sign-in, jobs, applications and hiring live in the separate dashboard app; every account link goes there.

## Run

```bash
npm install
cp client/.env.example client/.env.local   # VITE_APP_URL = the dashboard's address
npm run dev                                # http://localhost:5174
npm run build                              # output in client/dist
```

## How it's built

- React 18, Vite, TypeScript, Tailwind. Dark theme: background `#0A0C10`, blue `#2563EB` for workers, amber `#F59E0B` for employers.
- Inter, self-hosted (`@fontsource-variable/inter`).
- Motion: framer-motion (scroll zoom, sector gallery, trade worlds, job orbit), GSAP ScrollTrigger (employer pipeline), Lenis smooth scroll on all pages. Everything respects "reduce motion".
- All dashboard links: `client/src/lib/links.ts`. Shared copy: `client/src/utils/landingConfig.ts`.
- Photos: originals in `client/assets-src/photos` (Pexels), videos in `client/assets-src/video`.
  `client/scripts/optimize-media.sh` makes the web versions in `public/media` (needs ffmpeg).

## Content rules

- Only claims we can stand behind: no invented counts, reviews or case studies.
- Example jobs never use real company names.
- Workers never pay. Employers are approved by our team before they post.

## Before launch

- Set `VITE_WHATSAPP_NUMBER` (the Contact links fall back to email until then).
- Confirm the Employer plans and the six hiring programs are real offers.
- Confirm the licence of the two hero videos and the step photos on the Employee page.
- Rotate the JWT secrets that were committed in `server/.env` in the old history.
