import { MotionConfig, motion, useReducedMotion } from "motion/react";

export type ServiceVisualKind = "agent" | "webapp" | "automation";

function AgentVisual({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <div className="relative flex h-full w-full items-center justify-between gap-2 px-4 py-3">
      {/* Input */}
      <div className="z-10 flex flex-col items-center gap-1.5">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-border-strong bg-background/90 text-primary-soft shadow-sm">
          <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" aria-hidden>
            <path d="M4 5.5h12M4 10h8M4 14.5h10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-wider text-subtle-foreground">Input</span>
      </div>

      {/* Animated connector 1 */}
      <div className="relative h-px flex-1 bg-border-strong">
        {!reducedMotion && (
          <motion.span
            className="absolute -top-[2.5px] left-0 h-1.5 w-1.5 rounded-full bg-primary-soft shadow-[0_0_8px_var(--primary-soft)]"
            animate={{ left: ["0%", "92%"], opacity: [0, 1, 1, 0] }}
            transition={{ duration: 2.1, repeat: Infinity, ease: "easeInOut" }}
          />
        )}
      </div>

      {/* Central agent core + tools */}
      <div className="z-10 flex flex-col items-center gap-2">
        <div className="relative flex h-12 w-12 items-center justify-center rounded-xl border border-primary/60 bg-surface-elevated text-foreground shadow-[0_0_24px_-6px_rgba(217,220,226,0.35)]">
          {!reducedMotion && (
            <motion.span
              aria-hidden
              className="pointer-events-none absolute -inset-1.5 rounded-2xl border border-primary-soft/25"
              animate={{ scale: [1, 1.12, 1], opacity: [0.5, 0.15, 0.5] }}
              transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
            />
          )}
          <svg viewBox="0 0 20 20" fill="none" className="h-5 w-5" aria-hidden>
            <circle cx="10" cy="10" r="3" stroke="currentColor" strokeWidth="1.5" />
            <path
              d="M10 2.5v2M10 15.5v2M2.5 10h2M15.5 10h2M4.7 4.7l1.4 1.4M13.9 13.9l1.4 1.4M15.3 4.7l-1.4 1.4M6.1 13.9l-1.4 1.4"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            />
          </svg>
        </div>
        <div className="flex gap-1">
          {["Docs", "Tools"].map((pill) => (
            <span
              key={pill}
              className="rounded border border-border bg-background/80 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-wider text-muted-foreground"
            >
              {pill}
            </span>
          ))}
        </div>
      </div>

      {/* Animated connector 2 */}
      <div className="relative h-px flex-1 bg-border-strong">
        {!reducedMotion && (
          <motion.span
            className="absolute -top-[2.5px] left-0 h-1.5 w-1.5 rounded-full bg-primary-soft shadow-[0_0_8px_var(--primary-soft)]"
            animate={{ left: ["0%", "92%"], opacity: [0, 1, 1, 0] }}
            transition={{ duration: 2.1, delay: 0.9, repeat: Infinity, ease: "easeInOut" }}
          />
        )}
      </div>

      {/* Human review output */}
      <div className="z-10 flex flex-col items-center gap-1.5">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-primary/50 bg-background/90 text-foreground shadow-sm">
          <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4" aria-hidden>
            <path d="m5.5 10.5 3 3 6-6.5" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
        <span className="font-mono text-[10px] uppercase tracking-wider text-subtle-foreground">Review</span>
      </div>
    </div>
  );
}

function WebAppVisual({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <div className="relative flex h-full w-full items-center justify-center p-3.5">
      <div className="flex h-full w-full flex-col overflow-hidden rounded-lg border border-border-strong bg-background/90 shadow-lg transition-transform duration-300 group-hover:-translate-y-0.5">
        {/* Browser chrome */}
        <div className="flex items-center justify-between border-b border-border px-2.5 py-1.5">
          <div className="flex items-center gap-1">
            <span className="h-1.5 w-1.5 rounded-full bg-border-strong" />
            <span className="h-1.5 w-1.5 rounded-full bg-border-strong" />
            <span className="h-1.5 w-1.5 rounded-full bg-border-strong" />
          </div>
          <span className="rounded bg-surface px-2 py-0.5 font-mono text-[9px] text-subtle-foreground">
            portal.app/workspace
          </span>
          <span className="h-1.5 w-1.5 rounded-full bg-primary-soft/80" />
        </div>

        {/* Mini dashboard layout */}
        <div className="grid flex-1 grid-cols-12 gap-2 p-2.5">
          {/* Sidebar */}
          <div className="col-span-3 flex flex-col gap-1.5 border-r border-border/70 pr-2">
            <div className="h-2 w-full rounded bg-primary-soft/30" />
            <div className="h-1.5 w-4/5 rounded bg-border-strong" />
            <div className="h-1.5 w-3/5 rounded bg-border" />
            <div className="mt-auto rounded border border-border bg-surface px-1 py-0.5 text-center font-mono text-[8px] text-primary-soft">
              API
            </div>
          </div>

          {/* Content area */}
          <div className="col-span-9 flex flex-col justify-between gap-2">
            <div className="grid grid-cols-2 gap-1.5">
              <div className="rounded border border-border bg-surface/80 p-1.5">
                <div className="h-1.5 w-8 rounded bg-subtle-foreground/40" />
                <div className="mt-1.5 h-2.5 w-11 rounded bg-foreground/80" />
              </div>
              <div className="rounded border border-border bg-surface/80 p-1.5">
                <div className="h-1.5 w-9 rounded bg-subtle-foreground/40" />
                <div className="mt-1.5 flex items-center gap-1">
                  <span className="h-2.5 w-7 rounded bg-primary-soft/75" />
                  <span className="font-mono text-[8px] text-primary-soft">Synced</span>
                </div>
              </div>
            </div>

            {/* Sparkline / activity bars */}
            <div className="flex items-end gap-1 rounded border border-border/80 bg-surface/50 px-2 py-1.5">
              {[35, 55, 42, 74, 62, 88, 70, 95].map((pct, i) => (
                <motion.span
                  key={i}
                  className="flex-1 rounded-xs bg-primary-soft/55"
                  style={{ height: `${Math.round(pct * 0.24)}px` }}
                  animate={
                    reducedMotion
                      ? undefined
                      : { opacity: [0.45, 0.9, 0.45] }
                  }
                  transition={{ duration: 2.2, delay: i * 0.14, repeat: Infinity, ease: "easeInOut" }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function AutomationVisual({ reducedMotion }: { reducedMotion: boolean }) {
  const stages = [
    { label: "Trigger", status: "Event" },
    { label: "Workflow", status: "Rules" },
    { label: "Action", status: "Synced" },
  ];

  return (
    <div className="relative flex h-full w-full flex-col justify-between p-3.5">
      {/* Automation pipeline strip */}
      <div className="flex items-center justify-between gap-1.5">
        {stages.map((stage, i) => (
          <div key={stage.label} className="flex flex-1 items-center gap-1.5">
            <div className="flex-1 rounded-lg border border-border-strong bg-background/90 px-2 py-1.5 text-center">
              <div className="font-mono text-[9px] uppercase tracking-wider text-subtle-foreground">
                {stage.label}
              </div>
              <div className="mt-0.5 font-mono text-[10px] font-medium text-foreground">
                {stage.status}
              </div>
            </div>
            {i < stages.length - 1 && (
              <span className="font-mono text-[10px] text-primary-soft" aria-hidden>
                →
              </span>
            )}
          </div>
        ))}
      </div>

      {/* Scheduled / automated run history */}
      <div className="rounded-lg border border-border bg-background/80 px-2.5 py-2">
        <div className="mb-1.5 flex items-center justify-between font-mono text-[9px] uppercase tracking-wider">
          <span className="flex items-center gap-1.5 text-primary-soft">
            <span className="relative flex h-1.5 w-1.5">
              {!reducedMotion && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary-soft opacity-70" />
              )}
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-primary-soft" />
            </span>
            Workflows active
          </span>
          <span className="text-subtle-foreground">Webhooks · Sync</span>
        </div>
        <div className="grid grid-cols-16 gap-1">
          {Array.from({ length: 16 }).map((_, i) => (
            <motion.span
              key={i}
              className={`h-3.5 rounded-xs ${
                i >= 13 ? "bg-primary/45" : "bg-primary-soft/70"
              }`}
              animate={
                reducedMotion
                  ? undefined
                  : { opacity: [0.55, 1, 0.55] }
              }
              transition={{ duration: 2.4, delay: i * 0.08, repeat: Infinity, ease: "easeInOut" }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/** Crisp schematic visual rendered at the top of each service card. */
export default function ServiceVisual({ kind }: { kind: ServiceVisualKind }) {
  const reducedMotion = Boolean(useReducedMotion());

  return (
    <MotionConfig reducedMotion="user">
      <div
        aria-hidden
        className="relative mb-2 h-36 w-full overflow-hidden rounded-lg border border-border bg-background/60"
      >
        {/* Subtle technical grid */}
        <div
          className="pointer-events-none absolute inset-0 opacity-25"
          style={{
            backgroundImage:
              "radial-gradient(var(--border-strong) 1px, transparent 1px)",
            backgroundSize: "14px 14px",
          }}
        />
        <div className="relative h-full w-full">
          {kind === "agent" && <AgentVisual reducedMotion={reducedMotion} />}
          {kind === "webapp" && <WebAppVisual reducedMotion={reducedMotion} />}
          {kind === "automation" && <AutomationVisual reducedMotion={reducedMotion} />}
        </div>
      </div>
    </MotionConfig>
  );
}
