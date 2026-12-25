# Personal Portfolio — Kennedy Wang

A modern, responsive personal portfolio website built with **React 19**, **Vite 8**, **Tailwind CSS v4**, a custom **WebGL 2.5D seasonal scenery engine**, and an adaptive **4-season × 4-time procedural Pagoda halftone ASCII footer** — designed around the **Fuji Morning / Fuji Night** dual-theme aesthetic and **Apple Liquid Glass** surfaces.

## Live Demo

[View Live Demo Here](https://kennedy-wang.pages.dev/)

## Tech Stack

- **React 19**: Core frontend library powering modular sections, shared seasonal/time state orchestration, and React Context localization.
- **Vite 8**: Fast development server with HMR and optimized production builds (`@vitejs/plugin-react`).
- **Tailwind CSS v4 (`@tailwindcss/vite`)**: CSS-first styling architecture using `@theme inline`, semantic CSS custom properties, seasonal continuity tokens (`[data-season]`), and `@custom-variant dark` for light/dark and section-scoped night theming.
- **WebGL (GLSL Shaders) & HTML5 2D Canvas**:
  - **Hero Live Scenery**: Interactive 2.5D depth-map parallax, GPU cross-fading across four seasons, real-time time-of-day color grading, cursor lamplight glow, and a foreground seasonal particle engine without external 3D library overhead.
  - **Footer Pagoda Halftone ASCII Engine**: Custom procedural 2D canvas renderer (adapted from `kailashsr38/ascii-magic-art`) drawing a 5-tier Japanese pagoda, arched vermilion bridge, pond reflections, swaying branch, flickering lanterns, stars/moon, and seasonal particles as crisp anti-aliased `5×5` halftone dots at 15 FPS.
- **Framer Motion**: Powers spring-smoothed scroll progress, viewport-triggered section reveals, animated category filtering (`AnimatePresence`), case study modal transitions, and navbar active-link indicators.
- **Lucide React & Custom SVG Icons**: Clean UI iconography paired with lightweight custom brand icons (`GitHub`, `LinkedIn`, `X`).
- **GitHub REST API**: Dynamically fetches public repositories tagged with the `portfolio` topic and resolves language breakdowns to populate the GitHub Archive strip alongside curated featured projects.
- **Web3Forms**: Handles serverless contact form submissions, delivering messages directly to email.
- **React Context (i18n)**: Lightweight bilingual localization supporting **English (`EN`)** and **Bahasa Indonesia (`ID`)** with `localStorage` persistence.
- **Cloudflare Pages**: Serves the compiled static production bundle (`dist/`) globally with automatic SPA fallback, immutable asset caching, and security headers via `wrangler.jsonc` and `public/_headers`.
- **ESLint 9**: Flat-config linting with React Hooks and React Refresh rules.

## Theme & Design System

The interface is crafted around an atmospheric **Fuji Morning (Light)** and **Fuji Night (Dark)** design system synchronized across the entire page through live **season** (`spring`, `summer`, `autumn`, `winter`) and **time-of-day** (`morning`, `day`, `dusk`, `night`) states:

| Token | Fuji Morning (Light) | Fuji Night (Dark) | Role |
| --- | --- | --- | --- |
| `--bg` | `#FAF6F2` | `#111625` | Primary page canvas |
| `--surface` | `#F4EAE2` | `#182034` | Secondary section backgrounds |
| `--surface-elevated` | `#FFFFFF` | `#1E2840` | Cards, forms, and elevated containers |
| `--ink` | `#1B2438` | `#F4EAE2` | Primary headings and body ink |
| `--accent` | `#3E5079` | `#ECC8B8` | Primary CTAs and active states |
| `--accent-warm` | `#B5614E` | `#E5A894` | Section eyebrows and warm highlights |

- **Living Seasonal Continuity**: Root `[data-season]` tokens (`--season-glow`, `--season-rim`, `--season-accent`) propagate the active Hero season down through Projects, Contact, and the Pagoda ASCII Footer.
- **Liquid Glass & Frosted Glass Surfaces**: Hero CTA buttons, the floating Time & Season controls dock, Bento project cards, and the case study modal use translucent frost layers, Fresnel rim catch-lights, and pointer-tracked radial specular lighting (`--glass-x`, `--glass-y`).
- **Typography**:
  - **Headlines**: `Space Grotesk`
  - **Body**: `DM Sans`
  - **Metadata, Eyebrows & Tech Tags**: `JetBrains Mono`
- **Accessibility & Performance**:
  - Honors `prefers-reduced-motion` (disabling parallax, particle loops, and rendering a clean still frame for the Pagoda ASCII canvas) and `prefers-reduced-transparency` (replacing translucent glass with solid high-contrast surfaces).
  - Auto-pauses off-screen canvas animations via `IntersectionObserver` and `document.visibilityState`.
  - Accessible focus rings, ARIA states, keyboard modal dismissal, and high-contrast readability scrims.

## Features

- **Live Adaptable 2.5D 4-Season Hero Scenery**:
  - Automatically detects the visitor's local time (**Morning**, **Day**, **Dusk**, **Night**) and calendar season (**Spring**, **Summer**, **Autumn**, **Winter**), with manual overrides in a floating Liquid Glass dock.
  - Converts spectral depth maps on the fly for smooth mouse-driven 2.5D parallax and GPU texture cross-fading.
  - Renders seasonal foreground particles via 2D Canvas (sakura petals, summer motes/fireflies, autumn maple leaves, winter snow) plus warm dusk/night village window glow.
- **Adaptive 4-Season × 4-Time Pagoda Halftone ASCII Footer**:
  - Mirrors the Hero's living scenery as a panoramic closing bookend synced in real time with the selected **season** and **time phase**.
  - **Responsive Panoramic Framing**: Dynamically adapts horizontal ASCII column density via `ResizeObserver` so the entire composition (spire, 5-tier pagoda, swaying branch, sun/moon, arched bridge, and pond reflections) stays framed without vertical cropping on any screen width.
  - **4 Seasons × 4 Times**: Swaps seasonal foliage and particles (sakura blossoms & petals, summer greens & glowing fireflies, autumn maples & drifting leaves, winter frosted pines, snow-capped eaves & snowfall) alongside time-of-day skies, twinkling night stars, crescent moon, and flickering lanterns.
  - **Two-Zone Architecture**: Full-bleed scenic Pagoda horizon above transitioning via a pond-to-floor scrim into a high-contrast 3-column navigation floor.
- **Seamless Atmospheric Contact & Scroll-Aware Header Transitions**:
  - `Contact` smoothly blends its lower background into the exact top color of the Pagoda ASCII sky across all Light/Dark and time combinations.
  - When **Light Mode + Night** is active, a Fuji Evening-to-Night twilight bridge (`#F4EAE2 → #EAD5CB → #C6B7C2 → #7989A7 → #3C4D73 → #111625`) flows smoothly from `Skills` into a locally dark-themed `Contact` section, while the fixed `Navbar` automatically transitions into Fuji Night styling once scrolled into the dark Contact/Footer zone.
- **Bento Projects Showcase & Interactive Case Studies**:
  - Asymmetric Frosted Glass Bento grid with bespoke coded kinetic visuals (`ProjectKineticVisual`), category filters (`All`, `Web`, `Mobile`, `Desktop & Games`), and a smooth blur-curtain reveal for additional projects.
  - Clicking any featured project opens a **Case Study Modal** (`ProjectCaseStudyModal`) featuring an animated system **Architecture Blueprint** (`ArchitectureBlueprint`), problem/solution breakdown, engineering highlights, and stack tags.
  - Includes a live-synced **GitHub Archive Strip** (`GitHubArchiveStrip`) for `portfolio`-tagged repositories.
- **About & Academic Highlights**: Bento highlight cards (GPA, academic standing, core focus) paired with an education timeline.
- **Contextual Skills Matrix**: Technical skills grouped by domain (*Frontend & Web*, *Backend, Data & AI*, *Mobile Development*, *Desktop & Interactive 3D*) and mapped directly to shipped projects.
- **Direct Contact Experience**: Working Web3Forms contact form with accessible success/error banners, plus a direct email card with one-click copy-to-clipboard.
- **Bilingual Support (`EN` / `ID`)**: Instant language switcher with persisted preference.
- **Scroll Progress & Smooth Reveals**: Spring-animated top progress bar and subtle viewport reveal transitions.

## Project Structure

```text
/
├── public/                             # Static public assets (favicon.svg, icons.svg, _headers)
├── src/
│   ├── assets/
│   │   └── scenery/                    # 4-season Mt. Fuji artwork & depth maps (spring, summer, autumn, winter)
│   ├── components/
│   │   ├── projects/
│   │   │   ├── ArchitectureBlueprint.jsx   # Animated system architecture flow diagrams for case studies
│   │   │   ├── GitHubArchiveStrip.jsx      # Live-synced strip for portfolio-tagged GitHub repos
│   │   │   ├── ProjectCaseStudyModal.jsx   # Frosted glass case study detail modal
│   │   │   └── ProjectKineticVisual.jsx    # Coded seasonal kinetic SVG headers for project cards
│   │   ├── BrandIcons.jsx              # Custom SVG icons (GitHub, LinkedIn, X)
│   │   ├── Footer.jsx                  # Two-zone footer: Pagoda ASCII horizon + grounded 3-col navigation
│   │   ├── LiveScenery.jsx             # WebGL 2.5D parallax shader + 2D Canvas seasonal particle engine
│   │   ├── Navbar.jsx                  # Sky- & scroll-adaptive navbar, language dropdown & theme toggle
│   │   ├── pagodaAsciiEngine.js        # Procedural 4-season x 4-time Pagoda halftone-dot engine & sky bridges
│   │   ├── sceneryThemes.js            # Season asset registry, atmosphere tokens & local time/season helpers
│   │   ├── ScrollProgress.jsx          # Spring-animated top scroll indicator
│   │   ├── SeasonalPagodaAscii.jsx     # Responsive, visibility-aware 15 FPS Pagoda ASCII canvas component
│   │   └── SectionReveal.jsx           # Reduced-motion-aware viewport reveal wrapper
│   ├── data/
│   │   └── projectsData.js             # Curated featured project metadata, architecture flows & bento spans
│   ├── i18n/
│   │   ├── en.json                     # English translations
│   │   ├── id.json                     # Bahasa Indonesia translations
│   │   └── LanguageContext.jsx         # Language provider & useLanguage hook
│   ├── sections/
│   │   ├── Hero.jsx                    # Interactive scenery hero, Liquid Glass CTAs & Time/Season dock
│   │   ├── About.jsx                   # Bio, identity strip, Bento highlights & education timeline
│   │   ├── Projects.jsx                # Filterable Bento showcase, blur-curtain reveal & case study modal
│   │   ├── githubProjects.js           # GitHub REST API fetcher for `portfolio`-tagged repos & languages
│   │   ├── Skills.jsx                  # Categorized tech stack mapped to shipped projects
│   │   └── Contact.jsx                 # Sky-synced contact section, Fuji twilight bridge & Web3Forms form
│   ├── App.jsx                         # Root orchestrator syncing theme, season & time across all sections
│   ├── index.css                       # Tailwind v4 entry, Fuji Morning/Night tokens & Liquid Glass styles
│   └── main.jsx                        # React 19 entry point
├── wrangler.jsonc                      # Cloudflare Pages configuration
├── index.html                          # Document metadata & Google Fonts (Space Grotesk, DM Sans, JetBrains Mono)
├── vite.config.js                      # Vite + React + Tailwind CSS v4 plugin config
└── eslint.config.js                    # ESLint 9 flat configuration
```

## Installation & Setup

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Kndy26/Portofolio.git
   cd Portofolio
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Configure environment variables:**
   Create a `.env` file in the root directory and add your Web3Forms access key:
   ```env
   VITE_WEB3FORMS_KEY=your_web3forms_key
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```

### Available Scripts

- `npm run dev` — Start the Vite development server with HMR.
- `npm run build` — Build the production bundle to `dist/`.
- `npm run preview` — Preview the production build locally with Vite.
- `npm run preview:cf` — Build and preview locally on the Cloudflare Pages runtime (`wrangler pages dev`).
- `npm run deploy` — Build and deploy to Cloudflare Pages (`wrangler pages deploy`).
- `npm run lint` — Run ESLint across the codebase.

### Deployment (Cloudflare Pages)

- **CLI deploy**: Run `npx wrangler login` once, then `npm run deploy`. Vite reads `VITE_WEB3FORMS_KEY` from your local `.env` during the build.
- **Git auto-deploy**: Connect `Kndy26/Portofolio` in **Cloudflare Dashboard → Workers & Pages → Create → Pages → Connect to Git** with framework preset `Vite`, build command `npm run build`, output directory `dist`, and add `VITE_WEB3FORMS_KEY` under **Settings → Environment variables**.

## Credits & Attributions

- **Pagoda Halftone ASCII Scene**: Adapted and extended for 4 seasons × 4 time phases from `autumn-pagoda-maples.js` in [kailashsr38/ascii-magic-art](https://github.com/kailashsr38/ascii-magic-art) (MIT License).

## Future Improvements

- **Personal Portrait & Product Media**: Add a real portrait photo in the About identity strip and optional live product screenshots/demos inside featured project case studies.
- **Automated Testing**: Add component and end-to-end tests covering theme switching, seasonal/time synchronization, i18n, project filtering, and contact form states.

## Author

**Kennedy Wang**  
Informatics Student — Full-Stack, Mobile & AI Engineer

- **GitHub**: [github.com/Kndy26](https://github.com/Kndy26)
- **LinkedIn**: [Kennedy Wang](https://www.linkedin.com/in/kennedy-wang-67616a370/?locale=in)
- **X (Twitter)**: [@Kennnn26](https://twitter.com/Kennnn26)
- **Email**: [kennedywang2005@gmail.com](mailto:kennedywang2005@gmail.com)
