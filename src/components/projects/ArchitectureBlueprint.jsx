import { ArrowRight, ArrowDown, Layers } from 'lucide-react'

export default function ArchitectureBlueprint({ nodes = [], title }) {
  if (!nodes.length) return null

  return (
    <div className="rounded-2xl border border-border bg-bg/75 dark:bg-bg/60 p-4 sm:p-5">
      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="inline-flex items-center gap-2">
          <Layers size={14} aria-hidden="true" className="text-accent-warm" />
          <h4 className="font-mono text-[11px] font-medium uppercase tracking-[0.16em] text-ink-subtle">
            {title}
          </h4>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-wider text-ink-subtle/80">
          {nodes.length} Layers
        </span>
      </div>

      {/* Desktop horizontal connected flow / Mobile vertical stack */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 relative">
        {nodes.map((node, index) => {
          const isLast = index === nodes.length - 1
          return (
            <div key={node.id} className="relative flex flex-col md:flex-row items-stretch">
              <div className="flex-1 rounded-xl border border-border bg-elevated px-3.5 py-3 shadow-2xs">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="font-mono text-[10px] font-semibold text-accent-warm">
                    0{index + 1}
                  </span>
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: 'var(--season-accent)' }}
                  />
                </div>
                <p className="font-headline text-sm font-semibold text-ink leading-snug">
                  {node.label}
                </p>
                <p className="mt-0.5 font-mono text-[11px] text-ink-muted leading-snug">
                  {node.sub}
                </p>
              </div>

              {/* Animated flow connector */}
              {!isLast && (
                <>
                  {/* Desktop horizontal dashed flow connector */}
                  <div
                    aria-hidden="true"
                    className="hidden md:flex items-center justify-center w-4 shrink-0 -mx-1.5 z-10"
                  >
                    <svg width="24" height="16" viewBox="0 0 24 16" fill="none">
                      <line
                        x1="0"
                        y1="8"
                        x2="18"
                        y2="8"
                        stroke="var(--season-accent)"
                        strokeWidth="1.6"
                        className="blueprint-flow-line"
                      />
                      <path
                        d="M15 4.5L19.5 8L15 11.5"
                        stroke="var(--season-accent)"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </div>

                  {/* Mobile vertical connector */}
                  <div
                    aria-hidden="true"
                    className="flex md:hidden items-center justify-center py-0.5 text-ink-subtle"
                  >
                    <ArrowDown size={13} />
                  </div>
                </>
              )}
            </div>
          )
        })}
      </div>

      {/* Subtle screen-reader summary of flow */}
      <p className="sr-only">
        {nodes.map((n) => `${n.label} (${n.sub})`).join(' -> ')}
      </p>

      {/* Subtle horizontal flow legend for desktop */}
      <div
        aria-hidden="true"
        className="mt-3 pt-2.5 border-t border-border/70 hidden sm:flex items-center justify-between font-mono text-[10px] text-ink-subtle"
      >
        <span>Client / Input</span>
        <span className="inline-flex items-center gap-1">
          <span>Data &amp; Control Flow</span>
          <ArrowRight size={11} />
        </span>
        <span>Persistence / Output</span>
      </div>
    </div>
  )
}
