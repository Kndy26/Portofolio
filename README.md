# Personal Portfolio — Kennedy Wang

A modern, responsive personal portfolio website built with **React 19**, **Vite 8**, **Tailwind CSS v4**, and a custom **WebGL 2.5D seasonal scenery engine** — designed around the **Fuji Morning / Fuji Night** dual-theme aesthetic and **Liquid Glass** surfaces.

## Live Demo

[View Live Demo Here](https://portofolio-kennedy-wang.web.app/)

## Tech Stack

- **React 19**: Core frontend library powering modular sections, stateful interactions, and React Context localization.
- **Vite 8**: Fast development server with HMR and optimized production builds (`@vitejs/plugin-react`).
- **Tailwind CSS v4 (`@tailwindcss/vite`)**: CSS-first styling architecture using `@theme inline`, semantic CSS custom properties, and `@custom-variant dark` for seamless light/dark theming.
- **WebGL (GLSL Shaders) & HTML5 2D Canvas**: Drives the interactive 2.5D depth-map parallax hero scenery, GPU cross-fading across four seasons, real-time time-of-day color grading, interactive cursor lamplight glow, and a seasonal foreground particle engine without external 3D library overhead.
- **Framer Motion**: Powers spring-smoothed scroll progress, viewport-triggered section reveals, animated category filtering (`AnimatePresence` / `popLayout`), and navbar active-link transitions.
- **Lucide React & Custom SVG Icons**: Clean UI iconography paired with lightweight custom brand icons (`GitHub`, `LinkedIn`, `X`).
- **GitHub REST API**: Dynamically fetches public repositories tagged with the `portfolio` topic and resolves their language breakdowns to stay in sync alongside curated featured projects.
- **Web3Forms**: Handles serverless contact form submissions, delivering messages directly to email.
- **React Context (i18n)**: Lightweight bilingual localization supporting **English (`EN`)** and **Bahasa Indonesia (`ID`)** with `localStorage` persistence.
- **Firebase Hosting**: Hosts and serves the compiled static production bundle (`dist/`).
- **ESLint 9**: Flat-config linting with React Hooks and React Refresh rules.

## Theme & Design System

The interface is crafted around an atmospheric **Fuji Morning (Light)** and **Fuji Night (Dark)** design system that balances editorial clarity with interactive depth:

| Token | Fuji Morning (Light) | Fuji Night (Dark) | Role |
| --- | --- | --- | --- |
| `--bg` | `#FAF6F2` | `#111625` | Primary page canvas |
| `--surface` | `#F4EAE2` | `#182034` | Secondary section backgrounds |
| `--surface-elevated` | `#FFFFFF` | `#1E2840` | Cards, forms, and elevated containers |
| `--ink` | `#1B2438` | `#F4EAE2` | Primary headings and body ink |
| `--accent` | `#3E5079` | `#ECC8B8` | Primary CTAs and active states |
| `--accent-warm` | `#B5614E` | `#E5A894` | Section eyebrows and warm highlights |

- **Liquid Glass & Frosted Glass Surfaces**: Hero CTA buttons and the floating Time & Season controls dock use layered `backdrop-filter` blur/saturation, Fresnel rim highlights, and pointer-tracked radial specular lighting (`--glass-x`, `--glass-y`).
- **Typography**:
  - **Headlines**: `Space Grotesk`
  - **Body**: `DM Sans`
  - **Metadata, Eyebrows & Tech Tags**: `JetBrains Mono`
- **Accessibility & Motion Preferences**: Honors `prefers-reduced-motion` (disabling parallax, particles, and transitions) and `prefers-reduced-transparency` (replacing translucent glass with solid high-contrast surfaces), alongside accessible focus rings, ARIA states, and adaptive readability scrims over the hero sky.

## Features

- **Live Adaptable 2.5D 4-Season Hero Scenery**:
  - Automatically detects the visitor's local time (**Morning**, **Day**, **Dusk**, **Night**) and calendar season (**Spring**, **Summer**, **Autumn**, **Winter**), with manual overrides in a floating Liquid Glass controls dock.
  - Converts Depth Anything spectral depth maps on the fly for smooth mouse-driven 2.5D parallax and GPU texture cross-fading.
  - Renders seasonal foreground particles via 2D Canvas (sakura petals, summer motes/fireflies, autumn maple leaves, and winter snow) plus warm village window illumination at dusk and night.
- **Global Fuji Morning / Fuji Night Theme Toggle**: Respects system `prefers-color-scheme`, persists user choice in `localStorage`, and dynamically adapts the unscrolled navbar contrast to the active hero sky.
- **Hybrid Projects Showcase**: Balanced 2-column responsive grid combining curated featured projects (with custom browser, mobile, desktop, and game window preview frames) and live-synced GitHub repositories, complete with category filters (`All`, `Web`, `Mobile`, `Desktop & Games`) and live item counts.
- **About & Academic Highlights**: Bento highlight cards (GPA, academic standing, core focus) paired with an education timeline.
- **Contextual Skills Matrix**: Technical skills grouped by domain (*Frontend & Web*, *Backend, Data & AI*, *Mobile Development*, *Desktop & Interactive 3D*) and explicitly linked to shipped projects.
- **Direct Contact Experience**: Working Web3Forms contact form with accessible success/error banners, plus a direct email card with one-click copy-to-clipboard.
- **Bilingual Support (`EN` / `ID`)**: Instant language switcher with automatic fallback and persisted preference.
- **Scroll Progress & Smooth Reveals**: Spring-animated top progress bar and subtle viewport reveal transitions.

## Project Structure

```text
/
├── public/                     # Static public assets (favicon.svg, icons.svg)
├── src/
│   ├── assets/
│   │   └── scenery/            # 4-season Mt. Fuji artwork & depth maps (spring, summer, autumn, winter)
│   ├── components/
│   │   ├── BrandIcons.jsx      # Custom SVG icons (GitHub, LinkedIn, X)
│   │   ├── Footer.jsx          # Footer with social links and back-to-top action
│   │   ├── LiveScenery.jsx     # WebGL 2.5D parallax shader + 2D Canvas seasonal particle engine
│   │   ├── Navbar.jsx          # Sky-adaptive navigation bar, language dropdown & theme toggle
│   │   ├── sceneryThemes.js    # Season asset registry & local time/season helpers
│   │   ├── ScrollProgress.jsx  # Spring-animated top scroll indicator
│   │   └── SectionReveal.jsx   # Reduced-motion-aware viewport reveal wrapper
│   ├── i18n/
│   │   ├── en.json             # English translations
│   │   ├── id.json             # Bahasa Indonesia translations
│   │   └── LanguageContext.jsx # Language provider & useLanguage hook
│   ├── sections/
│   │   ├── Hero.jsx            # Interactive scenery hero, Liquid Glass CTAs & Time/Season dock
│   │   ├── About.jsx           # Bio, identity strip, Bento highlights & education timeline
│   │   ├── Projects.jsx        # Filterable project showcase with mockup previews
│   │   ├── githubProjects.js   # GitHub REST API fetcher for `portfolio`-tagged repos
│   │   ├── Skills.jsx          # Categorized tech stack mapped to shipped projects
│   │   └── Contact.jsx         # Direct email copy card, socials & Web3Forms contact form
│   ├── App.jsx                 # Root layout orchestrator & light/dark theme state
│   ├── index.css               # Tailwind v4 entry, Fuji Morning/Night tokens & Liquid Glass styles
│   └── main.jsx                # React 19 entry point
├── firebase.json               # Firebase Hosting configuration
├── index.html                  # Document metadata & Google Fonts (Space Grotesk, DM Sans, JetBrains Mono)
├── vite.config.js              # Vite + React + Tailwind CSS v4 plugin config
└── eslint.config.js            # ESLint 9 flat configuration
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
- `npm run preview` — Preview the production build locally.
- `npm run lint` — Run ESLint across the codebase.

## Future Improvements

- **Real Project Screenshots & Portrait**: Populate project preview headers with live product screenshots and add a personal portrait in the About identity strip (both layouts already support image assets).
- **Automated Testing**: Add component and end-to-end tests covering theme switching, i18n, filtering, and contact form states.
- **Dedicated Project Case Studies**: Expand featured cards with modal or detail views highlighting architecture diagrams and engineering trade-offs.

## Author

**Kennedy Wang**  
Informatics Student — Full-Stack, Mobile & AI Engineer

- **GitHub**: [github.com/Kndy26](https://github.com/Kndy26)
- **LinkedIn**: [Kennedy Wang](https://www.linkedin.com/in/kennedy-wang-67616a370/?locale=in)
- **X (Twitter)**: [@Kennnn26](https://twitter.com/Kennnn26)
- **Email**: [kennedywang2005@gmail.com](mailto:kennedywang2005@gmail.com)
