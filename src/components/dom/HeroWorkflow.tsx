import { useEffect, useState } from "react";
import { MotionConfig, motion, useReducedMotion } from "motion/react";

interface Step {
  id: string;
  tag: string;
  title: string;
  detail: string;
  meta: string;
  badge: string;
}

const STEPS: Step[] = [
  {
    id: "input",
    tag: "01 · Input",
    title: "Customer request",
    detail: "“Update billing email on invoice #4082”",
    meta: "Email → Queue",
    badge: "Received",
  },
  {
    id: "agent",
    tag: "02 · AI agent",
    title: "Match policy & draft reply",
    detail: "Billing Policy §2.4 · Draft ready",
    meta: "2 sources cited",
    badge: "Drafted",
  },
  {
    id: "review",
    tag: "03 · Human review",
    title: "Approve or edit",
    detail: "One-click send by your team",
    meta: "Human-in-the-loop",
    badge: "Ready",
  },
];

function StepIcon({ id, active }: { id: string; active: boolean }) {
  const stroke = active ? "var(--foreground)" : "var(--muted-foreground)";
  if (id === "input") {
    return (
      <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4 shrink-0" aria-hidden>
        <rect x="2.5" y="4" width="15" height="12" rx="2.5" stroke={stroke} strokeWidth="1.5" />
        <path d="M3.5 6.5 10 11l6.5-4.5" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (id === "agent") {
    return (
      <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4 shrink-0" aria-hidden>
        <circle cx="10" cy="10" r="3.2" stroke={stroke} strokeWidth="1.5" />
        <path
          d="M10 2.5v2.2M10 15.3v2.2M2.5 10h2.2M15.3 10h2.2M4.7 4.7l1.6 1.6M13.7 13.7l1.6 1.6M15.3 4.7l-1.6 1.6M6.3 13.7l-1.6 1.6"
          stroke={stroke}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4 shrink-0" aria-hidden>
      <circle cx="10" cy="10" r="7.2" stroke={stroke} strokeWidth="1.5" />
      <path d="m7 10.2 2 2 4-4.2" stroke={stroke} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/** Interactive visual representation of an AI-assisted business workflow in the Hero. */
export default function HeroWorkflow() {
  const reducedMotion = Boolean(useReducedMotion());
  const [active, setActive] = useState(1);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (reducedMotion || paused) return;
    const timer = window.setInterval(() => {
      setActive((prev) => (prev + 1) % STEPS.length);
    }, 3200);
    return () => window.clearInterval(timer);
  }, [reducedMotion, paused]);

  return (
    <MotionConfig reducedMotion="user">
      <figure
        className="workflow-panel relative overflow-hidden"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -right-14 -top-14 h-52 w-52 rounded-full bg-primary-soft/10 blur-3xl"
        />

        <figcaption className="relative flex items-start justify-between gap-4 border-b border-border/80 pb-4">
          <div>
            <span className="font-mono text-xs uppercase tracking-[0.16em] text-primary-soft">
              Example workflow
            </span>
            <strong className="mt-1 block text-lg font-semibold tracking-tight text-foreground">
              Support request triage
            </strong>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-border-strong bg-background/70 px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.14em] text-primary-soft">
            <span className="relative flex h-1.5 w-1.5">
              {!reducedMotion && (
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary-soft opacity-70" />
              )}
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-primary-soft" />
            </span>
            Live flow
          </span>
        </figcaption>

        <ol className="relative mt-4 grid gap-2.5">
          {STEPS.map((step, index) => {
            const isActive = active === index;
            return (
              <li key={step.id} className="relative">
                {index > 0 && (
                  <div
                    aria-hidden
                    className="pointer-events-none absolute -top-2.5 left-5 flex h-2.5 w-px items-center justify-center bg-border-strong"
                  >
                    {!reducedMotion && active >= index && (
                      <motion.span
                        className="h-1.5 w-1.5 rounded-full bg-primary-soft shadow-[0_0_8px_var(--primary-soft)]"
                        initial={{ y: -5, opacity: 0 }}
                        animate={{ y: 5, opacity: [0, 1, 0] }}
                        transition={{ duration: 0.9, repeat: Infinity, ease: "easeInOut" }}
                      />
                    )}
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setActive(index);
                    setPaused(true);
                  }}
                  aria-pressed={isActive}
                  className={`group relative w-full rounded-xl border p-3 text-left transition-all duration-300 ${
                    isActive
                      ? "border-primary/70 bg-background/85 shadow-[0_12px_32px_-16px_rgba(217,220,226,0.32)]"
                      : "border-border bg-background/45 hover:border-border-strong hover:bg-background/65"
                  }`}
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <span
                        className={`flex h-7 w-7 items-center justify-center rounded-lg border transition-colors ${
                          isActive
                            ? "border-primary/60 bg-surface-elevated text-foreground"
                            : "border-border bg-surface text-muted-foreground"
                        }`}
                      >
                        <StepIcon id={step.id} active={isActive} />
                      </span>
                      <span className="font-mono text-xs text-primary-soft">{step.tag}</span>
                    </div>

                    <span
                      className={`rounded-full border px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors ${
                        isActive
                          ? "border-primary/50 bg-primary/15 text-foreground"
                          : "border-border bg-surface/70 text-subtle-foreground"
                      }`}
                    >
                      {step.badge}
                    </span>
                  </div>

                  <strong className="mt-2.5 block text-[15px] font-semibold leading-snug text-foreground">
                    {step.title}
                  </strong>

                  <div className="mt-2 flex flex-col gap-2">
                    <p className="text-xs leading-relaxed text-muted-foreground">{step.detail}</p>
                    <div className="flex items-center justify-between gap-2 pt-0.5">
                      <span className="font-mono text-[11px] text-subtle-foreground">{step.meta}</span>
                      {step.id === "agent" && (
                        <span className="flex items-center gap-1" aria-hidden>
                          {[0.55, 1, 0.7, 0.9, 0.45].map((h, barIdx) => (
                            <motion.span
                              key={barIdx}
                              className="w-0.5 rounded-full bg-primary-soft/80"
                              style={{ height: 10 }}
                              animate={
                                isActive && !reducedMotion
                                  ? { scaleY: [0.35, h, 0.35] }
                                  : { scaleY: h * 0.6 }
                              }
                              transition={{
                                duration: 0.9,
                                repeat: Infinity,
                                delay: barIdx * 0.12,
                                ease: "easeInOut",
                              }}
                            />
                          ))}
                        </span>
                      )}
                      {step.id === "review" && (
                        <span className="flex items-center gap-1.5 font-mono text-[10px]" aria-hidden>
                          <span className="rounded border border-primary/50 bg-primary-soft/15 px-1.5 py-0.5 text-foreground">
                            Approve
                          </span>
                          <span className="rounded border border-border px-1.5 py-0.5 text-subtle-foreground">
                            Edit
                          </span>
                        </span>
                      )}
                    </div>
                  </div>
                </button>
              </li>
            );
          })}
        </ol>

        <div className="mt-3.5 flex items-center justify-end border-t border-border/80 pt-2.5 font-mono text-[11px] text-subtle-foreground">
          <span>Click a step to inspect</span>
        </div>
      </figure>
    </MotionConfig>
  );
}
