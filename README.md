# Wonder Pages — Interactive Story Books for Kids

A playful static Next.js app for short interactive storybooks. Parents can enter a hero, story world, friendly companion, and lesson. The app renders a gentle four-page adventure with colorful HTML/CSS illustrations and choose-your-path buttons.

## Live deployment

This project is configured for GitHub Pages static hosting:

- Static export with `output: "export"`
- GitHub Pages base path: `/kids-storybook`
- GitHub Actions deploys the generated `out/` directory

Expected live URL after deployment:

```text
https://ottygent.github.io/kids-storybook/
```

## Features

- Next.js App Router + TypeScript
- Static GitHub Pages compatible export
- Kid-friendly story prompt fields and positive choices
- Local generated demo story, no backend required
- Responsive HTML/CSS picture-book scenes

## Static hosting note

GitHub Pages cannot run a private server-side API route or safely store a Vertex/Gemini key. This deployed version is a static interactive demo. To use a real Vertex AI / Gemini API key, deploy the same UI to a server-capable platform such as Vercel, Netlify Functions, Cloud Run, or a Next.js Node server and add a server-side generation route.

## Setup

```bash
pnpm install
pnpm dev
```

Open http://localhost:3000.

## Scripts

```bash
pnpm lint
pnpm build
pnpm dev
```

For local GitHub Pages export checks:

```bash
NEXT_PUBLIC_BASE_PATH=/kids-storybook pnpm build
```

## Project structure

- `src/app/page.tsx` — home page
- `src/components/storybook-app.tsx` — interactive storybook UI
- `src/lib/story.ts` — story types, normalization, and local story generation
- `src/app/globals.css` — responsive design and HTML/CSS illustrations
- `.github/workflows/deploy.yml` — GitHub Pages deployment workflow
