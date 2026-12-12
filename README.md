# JEEVA — Digital Experiences

Interactive creative developer portfolio built with React, TypeScript, Vite, Three.js / React Three Fiber, GSAP, and Lenis.

## Adding Real Projects

1. Place project images or videos inside `public/projects/<slug>/` (or import from `src/assets/`).
2. Open `src/data/projects.ts` and update an existing slot or append a new `PortfolioProject` object.
3. Change `stage` from `'placeholder'` to `'published'`, and fill in `coverMedia`, `previewUrl`, `repositoryUrl`, `gallery`, and `caseStudy`.

## Adding Playground Experiments

1. Register metadata in `src/data/experiments.ts`.
2. Add a lazy-loaded study module in `src/components/playground/` and wire its `componentKey` in `src/components/PlaygroundSection.tsx`.

## Updating Contact & Availability

Edit `src/config/siteConfig.ts` (or set `VITE_AVAILABILITY_STATUS` in Vercel environment variables).

## Scripts

```bash
npm run dev       # Start local dev server
npm run typecheck # Run strict TypeScript check
npm run build     # Build production bundle to dist/
npm run preview   # Preview production bundle locally
```
