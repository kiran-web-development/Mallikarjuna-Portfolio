# Golla Mallikarjuna — Portfolio

## About

Personal portfolio website for **Golla Mallikarjuna**, a B.Tech Computer Science and Engineering graduate targeting **IT Customer Service New Associate (Service Desk Non-Voice Support)** roles.

Built with React, TypeScript, Vite, Tailwind CSS, and Three.js, combining an iOS-inspired frosted glass interface with interactive WebGL, canvas, and typography effects while preserving all details directly from his resume.

## Features

- **Dark & Light Theme Switching**: Toggleable `Dark` (Colorffy Horizon `#4B0082 -> #FF7F50 -> #FFD700`) and `Light` (Colorffy Glass `#B0B8C6 -> #D8D8DA -> #F0F4F7 -> #fafafa`) themes persisted in `localStorage`, paired with a `Pause motion` / `Resume motion` control.
- **Layered Animated Background**:
  - Drifting ambient radial gradient circles (`.bg-orb-1`, `.bg-orb-2`, `.bg-orb-3`).
  - WebGL GPU fluid simulation and sculpted particle cloud (`ParticleFluidCanvas`) stirred by pointer and touch motion.
  - Interactive black-text monospace scramble grid (`ScrambleGridCanvas`) reacting to waves and pointer proximity.
- **Interactive Hero Portrait (`HeroPortrait`)**: Centered portrait with 3D glass tilt, specular hover highlight, pixel-break scatter physics on hover/click, and an interaction hint bar.
- **Reveal Letter Scramble (`useTextScramble`)**: Progressive character-decode reveal on text elements as sections enter the viewport.
- **Resume Sections**:
  - **About**: Career objective and readiness highlights.
  - **Skills**: Numbered matrix (`01`–`03`) covering Service Desk Operations, Technical & Office Tools, and Professional Attributes.
  - **Education & Academic Score Widget**: Qualification breakdown (`B.Tech CSE 8.54 CGPA`, `Intermediate 75%`, `SSC 98.7%`) paired with an interactive radial tick `Gauge`.
  - **Links & Contact**: Direct email, phone, location, LinkedIn links, copy-email action, quick `mailto:` composer, and declaration footer.

## Tech Stack

- React 19 & TypeScript 5.8
- Vite 6 & Tailwind CSS 4 (`@tailwindcss/vite`)
- Three.js (`three`)
- Lucide React (`lucide-react`)
- Node built-in test runner (`node --test`)

## Project Structure

```text
├── public/
│   └── favicon.svg                  # GM iOS-style SVG favicon
├── src/
│   ├── app/
│   │   ├── components/
│   │   │   ├── AcademicWidget.tsx   # Interactive B.Tech / Inter / SSC gauge switcher
│   │   │   ├── Gauge.tsx            # Radial tick SVG gauge
│   │   │   ├── HeroPortrait.tsx     # Centered portrait with pixel-break & tilt
│   │   │   ├── Navbar.tsx           # Section links + theme/motion controls
│   │   │   ├── ParticleFluidCanvas.tsx # GPU fluid & particle cloud background
│   │   │   └── ScrambleGridCanvas.tsx  # Black monospace canvas scramble grid
│   │   ├── hooks/
│   │   │   └── useTextScramble.ts   # Viewport reveal text scramble hook
│   │   ├── App.tsx                  # Main portfolio layout & contact composer
│   │   └── resume.ts                # Verified resume data constants
│   ├── styles/
│   │   ├── fonts.css
│   │   └── index.css                # Theme tokens, glass styles & orb animations
│   └── main.tsx
├── tests/
│   └── hero.test.mjs                # Unit & SSR markup tests
└── index.html
```

## Getting Started

```bash
npm install
npm run dev
```

## Scripts

- `npm run dev` — Start the Vite development server
- `npm run build` — Run TypeScript typechecking (`tsc -b`) and build production assets to `dist/`
- `npm run preview` — Preview the production build locally
- `npm test` — Run unit and SSR tests via `node --test tests/hero.test.mjs`
