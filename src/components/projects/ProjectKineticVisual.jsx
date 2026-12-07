import { useEffect, useRef, useState } from 'react'
import { useReducedMotion } from 'framer-motion'
import {
  MapPin,
  Search,
  ShieldCheck,
  ShieldAlert,
  Film,
  Sparkles,
  Footprints,
  Users,
  KeyRound,
  Moon,
  Sun,
  Plane,
  Crosshair,
  CheckCircle2,
  Compass,
} from 'lucide-react'

function TopographicOverlay({ opacity = 0.24 }) {
  return (
    <svg
      className="pointer-events-none absolute inset-0 h-full w-full"
      style={{ opacity }}
      viewBox="0 0 600 360"
      preserveAspectRatio="none"
    >
      <path
        d="M-20 84 C 140 46, 310 132, 620 72"
        fill="none"
        stroke="rgba(255,255,255,0.48)"
        strokeWidth="1.1"
      />
      <path
        d="M-20 176 C 175 218, 375 138, 620 192"
        fill="none"
        stroke="rgba(255,255,255,0.34)"
        strokeWidth="1.1"
      />
      <path
        d="M-20 278 C 195 242, 395 316, 620 264"
        fill="none"
        stroke="rgba(255,255,255,0.24)"
        strokeWidth="1.1"
      />
    </svg>
  )
}

const FINDIT_CASES = [
  {
    id: 'airpods',
    item: 'AirPods Pro Case',
    zone: 'Library • 2F',
    status: 'FOUND',
    statusClass: 'bg-[#8FD3B6]/18 text-[#8FD3B6] border-[#8FD3B6]/30',
    proof: 'Initials "K.W." inside lid',
    step: 3,
    result: 'Ownership Verified',
  },
  {
    id: 'id-card',
    item: 'Student ID & Keys',
    zone: 'Lab B • Room 104',
    status: 'MATCHING',
    statusClass: 'bg-[#ECC8B8]/18 text-[#ECC8B8] border-[#ECC8B8]/30',
    proof: 'NIM & blue lanyard tag',
    step: 2,
    result: 'Verifying Claim',
  },
  {
    id: 'tumbler',
    item: 'Matte Black Tumbler',
    zone: 'Student Cafeteria',
    status: 'RETURNED',
    statusClass: 'bg-[#A7C4E8]/18 text-[#A7C4E8] border-[#A7C4E8]/30',
    proof: 'Sticker mark confirmed',
    step: 3,
    result: 'Handed Over',
  },
]

function FindItVisual({ inModal = false }) {
  const prefersReducedMotion = useReducedMotion()
  const [activeIndex, setActiveIndex] = useState(0)

  useEffect(() => {
    if (prefersReducedMotion) return undefined
    const timer = setInterval(() => {
      setActiveIndex((current) => (current + 1) % FINDIT_CASES.length)
    }, 5200)
    return () => clearInterval(timer)
  }, [prefersReducedMotion])

  const activeCase = FINDIT_CASES[activeIndex]

  return (
    <div
      className={`relative h-full w-full overflow-hidden flex items-center justify-center ${
        inModal ? 'px-5 py-6 sm:px-8' : 'px-4 pt-12 pb-5 sm:px-7 sm:pt-12 sm:pb-6'
      }`}
    >
      {/* Subtle Campus Building Blueprint Background */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full opacity-25"
        viewBox="0 0 600 340"
        preserveAspectRatio="xMidYMid meet"
      >
        <g stroke="rgba(255,255,255,0.45)" strokeWidth="1" fill="rgba(255,255,255,0.03)">
          <rect x="28" y="38" width="136" height="84" rx="10" strokeDasharray="4 4" />
          <rect x="432" y="34" width="140" height="78" rx="10" strokeDasharray="4 4" />
          <rect x="34" y="218" width="146" height="88" rx="10" strokeDasharray="4 4" />
          <rect x="424" y="212" width="148" height="92" rx="10" strokeDasharray="4 4" />
          <path d="M 164 80 L 432 72 M 100 122 L 100 218 M 500 112 L 500 212 M 180 262 L 424 258" strokeDasharray="2 5" />
        </g>
        <g fill="rgba(244,234,226,0.55)" fontSize="9" fontFamily="monospace">
          <text x="42" y="56">LIBRARY</text>
          <text x="446" y="52">LAB B</text>
          <text x="48" y="294">CAFETERIA</text>
          <text x="438" y="290">STUDENT HALL</text>
        </g>
      </svg>

      {/* Main Campus Lost & Found Mini-Workspace Panel */}
      <div className="relative z-10 w-full max-w-[490px] rounded-2xl border border-white/22 bg-[#0F1729]/92 shadow-2xl overflow-hidden transition-transform duration-700 ease-out group-hover:-translate-y-0.5">
        {/* Mini App Top Search & Live Status Bar */}
        <div className="flex items-center justify-between gap-2 px-3.5 py-2.5 border-b border-white/12 bg-white/[0.03]">
          <div className="flex items-center gap-2 min-w-0">
            <Search size={12} className="text-[#ECC8B8] shrink-0" />
            <span className="font-mono text-[10px] text-[#F4EAE2]/90 truncate">
              findit.campus / {activeCase.item}
            </span>
          </div>
          <span className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-[#52C99D]/15 border border-[#52C99D]/30 px-2 py-0.5 font-mono text-[9px] text-[#8FD3B6]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#52C99D]" />
            Live Board
          </span>
        </div>

        {/* Two-Column Interactive Board: Feed (Left) + Verification Panel (Right) */}
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3 p-3.5">
          {/* Left: Campus Lost & Found Item Feed */}
          <div className="sm:col-span-6 space-y-1.5">
            {FINDIT_CASES.map((entry, idx) => {
              const isActive = idx === activeIndex
              return (
                <div
                  key={entry.id}
                  className={`rounded-xl border px-2.5 py-2 transition-colors duration-500 ${
                    isActive
                      ? 'border-[#ECC8B8]/45 bg-white/[0.08]'
                      : 'border-white/10 bg-white/[0.02] opacity-70'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span className="font-headline text-[11px] font-semibold text-[#F4EAE2] truncate">
                      {entry.item}
                    </span>
                    <span
                      className={`shrink-0 rounded-md border px-1.5 py-0.5 font-mono text-[8px] font-medium ${entry.statusClass}`}
                    >
                      {entry.status}
                    </span>
                  </div>
                  <div className="mt-1 flex items-center gap-1 font-mono text-[9px] text-[#B6C5DC]/80">
                    <MapPin size={9} className="text-[#ECC8B8] shrink-0" />
                    <span className="truncate">{entry.zone}</span>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Right: Active Claim & Ownership Verification Card */}
          <div className="sm:col-span-6 rounded-xl border border-[#8FD3B6]/30 bg-[#132135]/90 p-3 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2">
                <span className="inline-flex items-center gap-1 font-mono text-[9px] uppercase tracking-wider text-[#8FD3B6]">
                  <ShieldCheck size={11} />
                  Claim Check
                </span>
                <span className="font-mono text-[9px] text-[#C8D4E6]/70">
                  {activeCase.step}/3 Steps
                </span>
              </div>

              <p className="font-headline text-xs font-semibold text-[#F4EAE2]">
                {activeCase.item}
              </p>

              <div className="mt-2 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1.5">
                <p className="font-mono text-[8px] uppercase tracking-wider text-[#9BB0CE]">
                  Verification Proof
                </p>
                <p className="mt-0.5 font-mono text-[10px] text-[#F4EAE2]/92 leading-snug">
                  {activeCase.proof}
                </p>
              </div>
            </div>

            {/* 3-Step Verification Progress + Confirmed Pill */}
            <div className="mt-3 pt-2 border-t border-white/10">
              <div className="grid grid-cols-3 gap-1 mb-2">
                {[1, 2, 3].map((stage) => (
                  <span
                    key={stage}
                    className={`h-1 rounded-full transition-colors duration-500 ${
                      stage <= activeCase.step ? 'bg-[#8FD3B6]' : 'bg-white/15'
                    }`}
                  />
                ))}
              </div>
              <div className="flex items-center justify-between gap-1 font-mono text-[9px]">
                <span className="inline-flex items-center gap-1 text-[#8FD3B6] font-medium">
                  <CheckCircle2 size={10} />
                  {activeCase.result}
                </span>
                <span className="text-[#9BB0CE]/80">Supabase</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

const CINEMATCH_QUERIES = [
  {
    id: 'scifi',
    tag: 'Query 1/3',
    seeds: [
      { title: 'Interstellar', meta: '2014 · Sci-Fi' },
      { title: 'Inception', meta: '2010 · Thriller' },
    ],
    matches: [
      { title: 'Gravity', genre: 'Space · Sci-Fi', score: '0.94', pct: 94 },
      { title: 'The Martian', genre: 'Space · Drama', score: '0.89', pct: 89 },
      { title: 'Arrival', genre: 'Sci-Fi · Mystery', score: '0.86', pct: 86 },
    ],
  },
  {
    id: 'animation',
    tag: 'Query 2/3',
    seeds: [
      { title: 'Toy Story', meta: '1995 · Animation' },
      { title: 'Finding Nemo', meta: '2003 · Adventure' },
    ],
    matches: [
      { title: 'Toy Story 2', genre: 'Animation · Family', score: '0.96', pct: 96 },
      { title: 'Monsters, Inc.', genre: 'Comedy · Pixar', score: '0.91', pct: 91 },
      { title: 'Up', genre: 'Adventure · Drama', score: '0.87', pct: 87 },
    ],
  },
  {
    id: 'thriller',
    tag: 'Query 3/3',
    seeds: [
      { title: 'The Dark Knight', meta: '2008 · Crime' },
      { title: 'Se7en', meta: '1995 · Mystery' },
    ],
    matches: [
      { title: 'Batman Begins', genre: 'Action · Crime', score: '0.93', pct: 93 },
      { title: 'Zodiac', genre: 'Crime · Thriller', score: '0.88', pct: 88 },
      { title: 'Prisoners', genre: 'Mystery · Drama', score: '0.85', pct: 85 },
    ],
  },
]

function CineMatchVisual({ inModal = false }) {
  const prefersReducedMotion = useReducedMotion()
  const [queryIndex, setQueryIndex] = useState(0)

  useEffect(() => {
    if (prefersReducedMotion) return undefined
    const timer = setInterval(() => {
      setQueryIndex((current) => (current + 1) % CINEMATCH_QUERIES.length)
    }, 5400)
    return () => clearInterval(timer)
  }, [prefersReducedMotion])

  const activeQuery = CINEMATCH_QUERIES[queryIndex]

  return (
    <div
      className={`relative h-full w-full overflow-hidden flex items-center justify-center ${
        inModal ? 'px-5 py-6 sm:px-8' : 'px-4 pt-12 pb-5 sm:px-6 sm:pt-12 sm:pb-5'
      }`}
    >
      <TopographicOverlay opacity={0.15} />

      {/* Self-contained 3-Column KNN Vector Discovery Panel (100% consistent connector alignment) */}
      <div className="relative z-10 w-full max-w-[490px] rounded-2xl border border-white/22 bg-[#121124]/92 shadow-2xl overflow-hidden transition-transform duration-700 ease-out group-hover:-translate-y-0.5">
        {/* Panel Header */}
        <div className="flex items-center justify-between gap-2 px-3.5 py-2 border-b border-white/12 bg-white/[0.03]">
          <div className="inline-flex items-center gap-1.5 font-mono text-[10px] text-[#ECC8B8]">
            <Film size={11} />
            <span>KNN Cosine • TF-IDF</span>
          </div>
          <div className="flex items-center gap-2 font-mono text-[9px] text-[#C8D4E6]/80">
            <span className="hidden sm:inline">MovieLens 20M</span>
            <span className="rounded-full border border-white/18 bg-white/[0.06] px-2 py-0.5 text-[#F4EAE2]">
              {activeQuery.tag}
            </span>
          </div>
        </div>

        {/* Aligned 3-Column Body: Multi-Seed Input | Locked SVG Bezier Bridge | Top-3 Ranked Matches */}
        <div className="grid grid-cols-1 sm:grid-cols-[1fr_54px_1.25fr] items-stretch gap-2 sm:gap-0 p-3.5">
          {/* Left Column: Multi-Seed Inputs + Vector Badge */}
          <div className="flex flex-col justify-between gap-2">
            <div className="space-y-2 my-auto">
              {activeQuery.seeds.map((seed, idx) => (
                <div
                  key={seed.title}
                  className="relative rounded-xl border border-white/18 bg-white/[0.05] px-2.5 py-2"
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-mono text-[8px] uppercase tracking-wider text-[#ECC8B8]/90">
                      Seed #{idx + 1}
                    </span>
                    <span className="h-1.5 w-1.5 rounded-full bg-[#ECC8B8]" />
                  </div>
                  <p className="mt-0.5 font-headline text-[11px] font-semibold text-[#F4EAE2] truncate">
                    {seed.title}
                  </p>
                  <p className="font-mono text-[9px] text-[#B6C5DC]/75 truncate">{seed.meta}</p>
                </div>
              ))}
            </div>

            <div className="rounded-lg border border-white/10 bg-white/[0.03] px-2 py-1 font-mono text-[8px] text-[#B6C5DC]/80 text-center">
              Multi-Hot + TF-IDF Vec
            </div>
          </div>

          {/* Center Column: Exact Port-to-Port SVG Bezier Connectors */}
          <div className="hidden sm:flex items-center justify-center">
            <svg
              key={activeQuery.id}
              className="h-full w-full"
              viewBox="0 0 54 156"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="cm-bridge-top" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#ECC8B8" stopOpacity="0.9" />
                  <stop offset="100%" stopColor="#A7C4E8" stopOpacity="0.95" />
                </linearGradient>
                <linearGradient id="cm-bridge-mid" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#ECC8B8" stopOpacity="0.7" />
                  <stop offset="100%" stopColor="#ECC8B8" stopOpacity="0.85" />
                </linearGradient>
              </defs>

              {/* Seed #1 (y=42) -> Match #1 (y=26) & Match #2 (y=78) */}
              <path
                d="M 2 42 C 24 42, 30 26, 52 26"
                fill="none"
                stroke="url(#cm-bridge-top)"
                strokeWidth="1.8"
                pathLength="100"
                className={prefersReducedMotion ? 'kinetic-route-path' : 'kinetic-route-draw'}
              />
              <path
                d="M 2 42 C 24 42, 30 78, 52 78"
                fill="none"
                stroke="url(#cm-bridge-mid)"
                strokeWidth="1.4"
                strokeOpacity="0.65"
                pathLength="100"
                className={prefersReducedMotion ? 'kinetic-route-path' : 'kinetic-route-draw'}
              />

              {/* Seed #2 (y=102) -> Match #2 (y=78) & Match #3 (y=130) */}
              <path
                d="M 2 102 C 24 102, 30 78, 52 78"
                fill="none"
                stroke="url(#cm-bridge-mid)"
                strokeWidth="1.4"
                strokeOpacity="0.65"
                pathLength="100"
                className={prefersReducedMotion ? 'kinetic-route-path' : 'kinetic-route-draw'}
              />
              <path
                d="M 2 102 C 24 102, 30 130, 52 130"
                fill="none"
                stroke="rgba(236,200,184,0.65)"
                strokeWidth="1.5"
                pathLength="100"
                className={prefersReducedMotion ? 'kinetic-route-path' : 'kinetic-route-draw'}
              />

              {/* Crisp aligned terminal anchor dots */}
              <circle cx="3" cy="42" r="2.5" fill="#ECC8B8" />
              <circle cx="3" cy="102" r="2.5" fill="#ECC8B8" />
              <circle cx="51" cy="26" r="2.5" fill="#A7C4E8" />
              <circle cx="51" cy="78" r="2.5" fill="#ECC8B8" />
              <circle cx="51" cy="130" r="2.5" fill="#ECC8B8" opacity="0.8" />
            </svg>
          </div>

          {/* Right Column: Top-3 Ranked KNN Matches with Cosine Bars */}
          <div className="flex flex-col justify-between gap-1.5">
            {activeQuery.matches.map((match, idx) => (
              <div
                key={match.title}
                className={`rounded-xl border px-2.5 py-1.5 ${
                  idx === 0
                    ? 'border-[#A7C4E8]/40 bg-[#1A213A]/90'
                    : 'border-white/14 bg-white/[0.04]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-headline text-[11px] font-semibold text-[#F4EAE2] truncate">
                    {match.title}
                  </span>
                  <span
                    className={`shrink-0 inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 font-mono text-[9px] font-medium ${
                      idx === 0
                        ? 'bg-[#A7C4E8]/22 text-[#C4DCFA]'
                        : 'bg-[#ECC8B8]/18 text-[#ECC8B8]'
                    }`}
                  >
                    {idx === 0 && <Sparkles size={8} />}
                    {match.score}
                  </span>
                </div>
                <div className="mt-1 flex items-center justify-between gap-2">
                  <span className="font-mono text-[8.5px] text-[#B6C5DC]/75 truncate">
                    {match.genre}
                  </span>
                  <div className="w-12 h-1 rounded-full bg-white/12 overflow-hidden shrink-0">
                    <div
                      className={`h-full rounded-full ${
                        idx === 0 ? 'bg-[#A7C4E8]' : 'bg-[#ECC8B8]/80'
                      }`}
                      style={{ width: `${match.pct}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

function EmpathyVisual() {
  return (
    <div className="relative h-full w-full overflow-hidden p-5 flex items-center justify-center">
      <TopographicOverlay opacity={0.18} />

      {/* Concentric resonance waves */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full"
        viewBox="0 0 460 280"
        preserveAspectRatio="xMidYMid meet"
      >
        <g transform="translate(230, 140)">
          <circle r="34" fill="rgba(236,200,184,0.14)" stroke="rgba(236,200,184,0.5)" strokeWidth="1.2" />
          <circle r="68" fill="none" stroke="rgba(236,200,184,0.34)" strokeWidth="1" />
          <circle
            r="68"
            fill="none"
            stroke="rgba(244,234,226,0.55)"
            strokeWidth="1.3"
            className="kinetic-ripple-ring"
          />
          <circle r="106" fill="none" stroke="rgba(255,255,255,0.18)" strokeDasharray="4 5" />
        </g>
      </svg>

      {/* Two reflective dialogue chips */}
      <div className="relative z-10 flex flex-col items-center gap-3 w-full max-w-xs">
        <div className="self-start rounded-2xl rounded-bl-sm border border-white/22 bg-[#181424]/88 px-3.5 py-2.5 shadow-lg transition-transform duration-700 ease-out group-hover:-translate-y-0.5">
          <p className="font-mono text-[10px] uppercase tracking-wider text-[#ECC8B8]/90">
            Perspective Shift
          </p>
          <p className="mt-0.5 text-xs text-[#F4EAE2]/95">
            Pause before replying online.
          </p>
        </div>

        <div className="self-end inline-flex items-center gap-2 rounded-2xl rounded-br-sm border border-[#ECC8B8]/40 bg-[#2A1F31]/92 px-3.5 py-2.5 shadow-xl transition-transform duration-700 ease-out group-hover:translate-y-0.5">
          <Sparkles size={13} className="text-[#ECC8B8] shrink-0" />
          <span className="text-xs font-medium text-[#F4EAE2]">
            Constructive &amp; kind response
          </span>
        </div>
      </div>
    </div>
  )
}

const RUNNING_ROUTES = [
  {
    id: 'north-ridge',
    steps: '5,000 steps',
    distance: '3.8 km',
    tag: 'Route 1/3',
    d: 'M 96 178 L 96 116 L 106 66 L 194 70 L 276 62 L 346 72 L 340 122',
  },
  {
    id: 'park-diagonal',
    steps: '4,200 steps',
    distance: '3.1 km',
    tag: 'Route 2/3',
    d: 'M 96 178 L 188 176 L 194 120 L 276 62 L 272 114 L 340 122',
  },
  {
    id: 'south-detour',
    steps: '6,400 steps',
    distance: '4.9 km',
    tag: 'Route 3/3',
    d: 'M 96 178 L 178 224 L 266 220 L 272 170 L 344 174 L 340 122',
  },
]

const STREET_INTERSECTIONS = [
  [106, 66],
  [194, 70],
  [276, 62],
  [346, 72],
  [96, 116],
  [194, 120],
  [272, 114],
  [188, 176],
  [272, 170],
  [344, 174],
  [178, 224],
  [266, 220],
]

function RunningPathVisual({ inModal = false }) {
  const prefersReducedMotion = useReducedMotion()
  const [routeIndex, setRouteIndex] = useState(0)

  useEffect(() => {
    if (prefersReducedMotion) return undefined
    const timer = setInterval(() => {
      setRouteIndex((current) => (current + 1) % RUNNING_ROUTES.length)
    }, 4800)
    return () => clearInterval(timer)
  }, [prefersReducedMotion])

  const activeRoute = RUNNING_ROUTES[routeIndex]

  return (
    <div className="relative h-full w-full overflow-hidden p-5 flex flex-col justify-between">
      <TopographicOverlay opacity={0.18} />

      {/* Branching city street network with alternating highlighted Start -> End routes */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full"
        viewBox="0 0 420 270"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <linearGradient id="running-route-grad" x1="0%" y1="100%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#F4EAE2" />
            <stop offset="55%" stopColor="#ECC8B8" />
            <stop offset="100%" stopColor="#8FD3B6" />
          </linearGradient>
        </defs>

        {/* Full branching street graph (arterials, side streets, diagonals, spurs) */}
        <g stroke="rgba(255,255,255,0.20)" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" fill="none">
          {/* Horizontal avenues */}
          <path d="M 32 72 L 106 66 L 194 70 L 276 62 L 346 72 L 404 66" />
          <path d="M 24 122 L 96 116 L 194 120 L 272 114 L 340 122 L 404 120" />
          <path d="M 30 182 L 96 178 L 188 176 L 272 170 L 344 174 L 402 168" />
          <path d="M 46 228 L 96 226 L 178 224 L 266 220 L 346 226" />

          {/* Vertical streets */}
          <path d="M 106 30 L 106 66 L 96 116 L 96 178 L 96 246" />
          <path d="M 194 34 L 194 70 L 194 120 L 188 176 L 178 224 L 172 254" />
          <path d="M 276 30 L 276 62 L 272 114 L 272 170 L 266 220" />
          <path d="M 346 36 L 346 72 L 340 122 L 344 174 L 346 226" />

          {/* Diagonal parkways & secondary branches */}
          <path d="M 46 70 L 96 116 M 194 120 L 276 62 M 96 178 L 178 224 M 272 114 L 344 174" />
          <path d="M 150 68 L 150 118 M 234 117 L 232 173 M 310 67 L 308 118 M 62 120 L 62 180" />
        </g>

        {/* Faint preview of alternative candidate routes */}
        {RUNNING_ROUTES.map((route, idx) =>
          idx === routeIndex ? null : (
            <path
              key={route.id}
              d={route.d}
              fill="none"
              stroke="rgba(236,200,184,0.20)"
              strokeWidth="1.6"
              strokeDasharray="3 5"
              strokeLinejoin="round"
              strokeLinecap="round"
            />
          )
        )}

        {/* Street junction nodes */}
        {STREET_INTERSECTIONS.map(([cx, cy]) => (
          <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="2" fill="rgba(255,255,255,0.34)" />
        ))}

        {/* Soft glow under active highlighted route */}
        <path
          key={`glow-${activeRoute.id}`}
          d={activeRoute.d}
          fill="none"
          stroke="rgba(236,200,184,0.35)"
          strokeWidth="7"
          strokeLinejoin="round"
          strokeLinecap="round"
          pathLength="100"
          className={prefersReducedMotion ? 'kinetic-route-path' : 'kinetic-route-draw'}
        />

        {/* Crisp active highlighted route tracing smoothly from Start -> End */}
        <path
          key={`main-${activeRoute.id}`}
          d={activeRoute.d}
          fill="none"
          stroke="url(#running-route-grad)"
          strokeWidth="3"
          strokeLinejoin="round"
          strokeLinecap="round"
          pathLength="100"
          className={prefersReducedMotion ? 'kinetic-route-path' : 'kinetic-route-draw'}
        />

        {/* Start Node (Origin) */}
        <circle cx="96" cy="178" r="11" fill="rgba(244,234,226,0.16)" />
        <circle cx="96" cy="178" r="5.5" fill="#F4EAE2" stroke="#1E344B" strokeWidth="2.4" />

        {/* End Node (Destination) */}
        <circle cx="340" cy="122" r="11" fill="rgba(143,211,182,0.20)" />
        <circle cx="340" cy="122" r="5.5" fill="#8FD3B6" stroke="#1E344B" strokeWidth="2.4" />
      </svg>

      {/* Top telemetry pills synchronized with active generated route */}
      <div className={`relative z-10 flex items-center justify-between gap-2 ${inModal ? 'pr-14' : ''}`}>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/22 bg-[#111929]/88 px-2.5 py-1 font-mono text-[10px] text-[#F4EAE2] transition-opacity duration-500">
            <Footprints size={11} className="text-[#ECC8B8]" />
            {activeRoute.steps}
          </span>
          {inModal && (
            <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-[#111929]/78 px-2.5 py-1 font-mono text-[9px] text-[#D3DCEB]">
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-[#F4EAE2]" />
                Start
              </span>
              <span className="inline-flex items-center gap-1">
                <span className="h-2 w-2 rounded-full bg-[#8FD3B6]" />
                Finish
              </span>
            </div>
          )}
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-[#111929]/82 px-2.5 py-1 font-mono text-[10px] text-[#D3DCEB]">
          <span className="h-1.5 w-1.5 rounded-full bg-[#8FD3B6]" />
          {activeRoute.tag}
        </span>
      </div>

      {/* Bottom legend + active distance telemetry */}
      <div className={`relative z-10 flex items-end gap-2 ${inModal ? 'justify-end' : 'justify-between'}`}>
        {!inModal && (
          <div className="inline-flex items-center gap-2.5 rounded-full border border-white/15 bg-[#111929]/75 px-2.5 py-1 font-mono text-[9px] text-[#D3DCEB]">
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[#F4EAE2]" />
              Start
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="h-2 w-2 rounded-full bg-[#8FD3B6]" />
              Finish
            </span>
          </div>
        )}

        <div className="rounded-xl border border-white/22 bg-[#111929]/88 px-3 py-2 shadow-lg transition-transform duration-700 ease-out group-hover:-translate-y-0.5">
          <p className="font-mono text-[10px] text-[#C8D4E6]/80">OpenRouteService</p>
          <p className="font-headline text-xs font-semibold text-[#F4EAE2]">
            {activeRoute.distance} • Street-Snapped
          </p>
        </div>
      </div>
    </div>
  )
}

function MuGenGymVisual() {
  return (
    <div className="relative h-full w-full overflow-hidden p-5 flex items-center justify-center">
      <TopographicOverlay opacity={0.18} />

      {/* Layered Liquid Glass Role Access Pass */}
      <div className="relative z-10 w-full max-w-[260px] rounded-2xl border border-white/25 bg-[#1A1419]/88 p-4 shadow-2xl transition-transform duration-700 ease-out group-hover:-translate-y-1">
        <div className="flex items-center justify-between mb-3">
          <div className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#ECC8B8]">
            <KeyRound size={11} />
            RBAC Pass
          </div>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#52C99D]/20 px-2 py-0.5 font-mono text-[10px] text-[#7CE2BA]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#52C99D]" />
            Synced
          </span>
        </div>

        {/* Role toggle bar */}
        <div className="grid grid-cols-2 gap-1.5 rounded-xl bg-white/8 p-1 border border-white/10">
          <div className="flex items-center justify-center gap-1 rounded-lg bg-[#ECC8B8] px-2 py-1.5 font-mono text-[10px] font-semibold text-[#1B2438] transition-opacity duration-200 group-hover:opacity-75">
            <Users size={11} />
            Admin
          </div>
          <div className="flex items-center justify-center gap-1 rounded-lg bg-white/10 px-2 py-1.5 font-mono text-[10px] font-medium text-[#F4EAE2] transition-colors duration-200 group-hover:bg-white/25">
            Member
          </div>
        </div>

        {/* Mini live metrics */}
        <div className="mt-3 flex items-end gap-1.5 h-8">
          <span className="flex-1 h-[45%] rounded-sm bg-white/20" />
          <span className="flex-1 h-[70%] rounded-sm bg-white/25" />
          <span className="flex-1 h-[55%] rounded-sm bg-white/20" />
          <span className="flex-1 h-[92%] rounded-sm bg-[#ECC8B8]/80" />
          <span className="flex-1 h-[68%] rounded-sm bg-white/25" />
        </div>
      </div>
    </div>
  )
}

function CyberSafeVisual() {
  return (
    <div className="relative h-full w-full overflow-hidden p-5 sm:p-6 flex items-center justify-center">
      <TopographicOverlay opacity={0.2} />

      <div className="relative z-10 w-full max-w-sm rounded-2xl border border-white/22 bg-[#10182B]/90 p-4 shadow-2xl overflow-hidden">
        {/* Scanning shield beam */}
        <div
          className="kinetic-scan-beam pointer-events-none absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-transparent via-[#ECC8B8]/25 to-transparent"
          aria-hidden="true"
        />

        <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-white/12">
          <span className="inline-flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-[#C8D4E6]">
            <ShieldCheck size={12} className="text-[#7CE2BA]" />
            Chat Safety Guard
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#ECC8B8]/20 border border-[#ECC8B8]/35 px-2 py-0.5 font-mono text-[10px] text-[#ECC8B8]">
            <ShieldAlert size={10} />
            Red Flag
          </span>
        </div>

        <div className="space-y-2">
          <div className="w-[88%] rounded-xl rounded-tl-sm border border-[#ECC8B8]/35 bg-[#ECC8B8]/12 px-3 py-2">
            <p className="font-mono text-[10px] leading-snug text-[#F4EAE2]/90">
              &quot;Keep this chat secret from everyone...&quot;
            </p>
          </div>
          <div className="ml-auto w-[82%] rounded-xl rounded-tr-sm border border-[#7CE2BA]/35 bg-[#52C99D]/14 px-3 py-2">
            <p className="font-mono text-[10px] leading-snug text-[#D7F7EA]">
              Isolation red-flag • Block &amp; report
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

const JETLAG_SCENARIOS = [
  {
    id: 'jkt-ldn',
    from: 'JKT',
    to: 'LDN',
    delta: '-7h',
    target: '22:30',
    // TranslateX % offsets (relative to 36% bar width) for D-2, D-1, ARR staircase shift
    shifts: [12, 68, 128],
  },
  {
    id: 'jkt-syd',
    from: 'JKT',
    to: 'SYD',
    delta: '+4h',
    target: '21:00',
    shifts: [126, 76, 26],
  },
  {
    id: 'jkt-sfo',
    from: 'JKT',
    to: 'SFO',
    delta: '-14h',
    target: '23:00',
    shifts: [22, 88, 152],
  },
]

const SHIFT_LABELS = ['D-2', 'D-1', 'ARR']

function JetLagVisual({ inModal = false }) {
  const prefersReducedMotion = useReducedMotion()
  const [scenarioIndex, setScenarioIndex] = useState(0)

  useEffect(() => {
    if (prefersReducedMotion) return undefined
    const timer = setInterval(() => {
      setScenarioIndex((current) => (current + 1) % JETLAG_SCENARIOS.length)
    }, 5200)
    return () => clearInterval(timer)
  }, [prefersReducedMotion])

  const scenario = JETLAG_SCENARIOS[scenarioIndex]

  return (
    <div className="relative h-full w-full overflow-hidden p-4 sm:p-5 flex items-center justify-center">
      <TopographicOverlay opacity={0.16} />

      {/* Centered Sleep-Shift Schedule Card (adapts cleanly to both col-span-4 card & wide modal) */}
      <div
        className={`relative z-10 w-full rounded-2xl border border-white/22 bg-[#0F182A]/90 p-3.5 shadow-2xl transition-transform duration-700 ease-out group-hover:-translate-y-0.5 ${
          inModal ? 'max-w-md' : 'max-w-[310px]'
        }`}
      >
        {/* Flight route + timezone delta header */}
        <div className="flex items-center justify-between gap-2 pb-2.5 mb-2.5 border-b border-white/12">
          <div className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold text-[#F4EAE2]">
            <span>{scenario.from}</span>
            <Plane size={11} className="text-[#ECC8B8]" />
            <span>{scenario.to}</span>
            <span className="ml-0.5 rounded-md bg-[#ECC8B8]/18 px-1.5 py-0.5 text-[10px] font-medium text-[#ECC8B8]">
              {scenario.delta}
            </span>
          </div>
          <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[#A7C4E8]">
            <Moon size={10} />
            <span>{scenario.target}</span>
          </span>
        </div>

        {/* 24h Day/Night Ruler */}
        <div className="flex items-center justify-between pl-8 pr-1 mb-1.5 font-mono text-[9px] text-[#9BB0CE]/75">
          <span>00h</span>
          <span className="inline-flex items-center gap-1 text-[#ECC8B8]/85">
            <Sun size={9} />
            12h
          </span>
          <span>24h</span>
        </div>

        {/* 3-Day Progressive Sleep Shift Staircase */}
        <div className="space-y-1.5">
          {SHIFT_LABELS.map((dayLabel, idx) => {
            const isArrival = idx === 2
            const barShift = scenario.shifts[idx]
            return (
              <div key={dayLabel} className="flex items-center gap-2">
                <span
                  className={`w-6 shrink-0 font-mono text-[9px] font-medium ${
                    isArrival ? 'text-[#8FD3B6]' : 'text-[#9BB0CE]/80'
                  }`}
                >
                  {dayLabel}
                </span>
                <div className="relative h-4 flex-1 rounded-full bg-white/8 border border-white/8 overflow-hidden">
                  {/* Subtle midday daylight zone tint */}
                  <div
                    className="pointer-events-none absolute inset-y-0 left-[28%] w-[44%] bg-[#ECC8B8]/8"
                  />
                  {/* Gliding sleep window pill */}
                  <div
                    className={`h-full w-[36%] rounded-full transition-transform duration-[1400ms] ease-out ${
                      isArrival
                        ? 'bg-gradient-to-r from-[#A7C4E8] to-[#8FD3B6]'
                        : idx === 1
                          ? 'bg-gradient-to-r from-[#ECC8B8]/85 to-[#B6C7E2]/90'
                          : 'bg-[#ECC8B8]/75'
                    }`}
                    style={{
                      transform: `translateX(${barShift}%)`,
                    }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

function BanaspatiVisual({ inModal = false }) {
  const stageRef = useRef(null)

  const handleTorchMove = (e) => {
    const el = stageRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / Math.max(rect.width, 1)) * 100
    const y = ((e.clientY - rect.top) / Math.max(rect.height, 1)) * 100
    el.style.setProperty('--torch-x', `${x.toFixed(1)}%`)
    el.style.setProperty('--torch-y', `${y.toFixed(1)}%`)
  }

  return (
    <div
      ref={stageRef}
      onPointerMove={handleTorchMove}
      className="relative h-full w-full overflow-hidden p-5 flex flex-col justify-between"
    >
      {/* Layered dark temple silhouettes */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
        viewBox="0 0 420 260"
        preserveAspectRatio="xMidYMid meet"
      >
        {/* Distant temple gate */}
        <path
          d="M110 260 L110 92 L134 92 L134 260 M286 260 L286 92 L310 92 L310 260 M84 96 L336 96 L326 78 L94 78 Z M102 68 L318 68 L302 54 L118 54 Z"
          fill="#0B1316"
        />
        {/* Subtle glowing amber runes inside sanctuary */}
        <circle cx="210" cy="144" r="2.5" fill="#F2AE72" opacity="0.85" />
        <circle cx="198" cy="152" r="1.5" fill="#F2AE72" opacity="0.6" />
        <circle cx="222" cy="152" r="1.5" fill="#F2AE72" opacity="0.6" />
      </svg>

      {/* Interactive warm torchlight beam (echoing Hero's village lamplight) */}
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          background:
            'radial-gradient(155px circle at var(--torch-x, 52%) var(--torch-y, 54%), rgba(242, 184, 128, 0.34), rgba(20, 36, 38, 0.16) 48%, rgba(8, 14, 17, 0.72) 86%)',
        }}
      />

      {/* Minimalist FPS compass HUD */}
      <div className={`relative z-10 flex items-center justify-between font-mono text-[10px] text-[#E6D5C3]/85 ${inModal ? 'pr-14' : ''}`}>
        <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/40 px-2.5 py-1">
          <Compass size={11} className="text-[#ECC8B8]" />
          N • 024° • NE
        </span>
        <span className="rounded-full border border-[#ECC8B8]/30 bg-black/40 px-2.5 py-1 text-[#ECC8B8]">
          Unity 3D
        </span>
      </div>

      {/* Subtle center reticle */}
      <div className="relative z-10 self-center text-[#ECC8B8]/70 transition-transform duration-700 ease-out group-hover:scale-110">
        <Crosshair size={20} strokeWidth={1.5} />
      </div>

      <div
        className={`relative z-10 flex items-center font-mono text-[10px] text-[#C8D4E6]/80 ${
          inModal ? 'justify-end gap-3' : 'justify-between'
        }`}
      >
        <span>Sector: Inner Sanctum</span>
        <span className="text-[#ECC8B8]/90">Torch Active</span>
      </div>
    </div>
  )
}

export default function ProjectKineticVisual({
  visualId,
  palette,
  inModal = false,
  className = '',
}) {
  const [c1, c2, c3] = palette || ['#2B3958', '#3E5079', '#7989A7']

  return (
    <div
      aria-hidden="true"
      className={`relative w-full overflow-hidden ${className}`}
      style={{
        background: `linear-gradient(142deg, ${c1} 0%, ${c2} 58%, ${c3} 100%)`,
      }}
    >
      {/* Soft seasonal ambient sheen inside visual canvas (no mix-blend readback) */}
      <div
        className="pointer-events-none absolute inset-0 opacity-30"
        style={{
          background:
            'radial-gradient(70% 60% at 82% 16%, var(--season-glow), transparent 72%)',
        }}
      />

      {visualId === 'findit' && <FindItVisual inModal={inModal} />}
      {visualId === 'cinematch' && <CineMatchVisual inModal={inModal} />}
      {visualId === 'empathy' && <EmpathyVisual />}
      {visualId === 'running' && <RunningPathVisual inModal={inModal} />}
      {visualId === 'mugengym' && <MuGenGymVisual />}
      {visualId === 'cybersafe' && <CyberSafeVisual />}
      {visualId === 'jetlag' && <JetLagVisual inModal={inModal} />}
      {visualId === 'banaspati' && <BanaspatiVisual inModal={inModal} />}
    </div>
  )
}
