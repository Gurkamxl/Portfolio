# Gurkamalpreet Singh — Portfolio

Personal portfolio of **Gurkamalpreet Singh**, software engineer (B.E. CSE, Cloud
Computing, 2026), based in India and available for work and freelance projects.

The site is built as a set of connected "worlds", each with its own palette,
motion language and sound:

- **Terminal OS** — the site boots like a small operating system. Press Enter to
  go in, or type real commands (`help`, `whoami`, `skills`, `projects`,
  `contact`, `retro`, `music`, `clear`).
- **3D hero** — editorial typography over a restrained, mouse-reactive
  Three.js particle field with orbit rings, plus a cat companion who greets
  visitors and offers tips.
- **Paper world** — scroll past the hero and the colour morphs from deep
  navy to cream paper: About (with monogram artwork), the stack, and credentials,
  in an editorial layout with scroll-driven motion. The cat follows you in.
- More worlds (projects, retro arcade, contact) are being added in stages;
  the navigation already routes to them.

Details worth noticing: a dot cursor with a trailing ring, a different motion
treatment on every button, smooth colour transitions between worlds, and
ambient music generated live with WebAudio (off by default, toggle in the nav —
no audio files).

## Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS
- Three.js for the hero scene (dynamically imported)
- GSAP and Framer Motion for entrance and transition choreography
- WebAudio for generated ambient sound and terminal blips

## Run locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Build

```bash
npm run build
npm run start
```

## Links

- GitHub: https://github.com/Gurkamxl
- Flagship project (live): gym management system — https://gym-v2-five.vercel.app
