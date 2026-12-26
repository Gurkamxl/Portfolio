# Gurkamalpreet Singh — Portfolio

Personal portfolio of **Gurkamalpreet Singh**, software engineer (B.E. CSE, Cloud
Computing, 2026), based in India and available for work and freelance projects.

The site is built as a set of connected "worlds", each with its own palette,
motion language and sound:

- **Terminal OS** — the site boots like a small operating system. Press Enter to
  go in, or type real commands (`help`, `whoami`, `skills`, `projects`,
  `contact`, `retro`, `music`, `clear`).
- **Hero** — warm cream editorial world with giant kinetic typography, a
  mouse- and scroll-reactive Three.js particle field with orbit rings, a
  scrubbed marquee, magnetic buttons, and a cat companion who greets
  visitors, travels with the scroll, and offers tips per section.
- **Paper world** — the hero pins while everything choreographs on scroll,
  then releases into About (with monogram artwork), the stack, and
  credentials, in an editorial layout with scroll-driven motion throughout.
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
- GSAP and Framer Motion for entrance and scroll choreography, Lenis for smooth scrolling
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
