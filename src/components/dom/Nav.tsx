import { useEffect, useMemo, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useReducedMotion } from "motion/react";
import { useOptionalChat } from "@/components/chat/chat-context";
import { site } from "@/content/site";

const allItems = [
  { id: "services", label: "Services", motionOnly: false },
  { id: "projects", label: "Gallery", motionOnly: true },
  { id: "about", label: "Engagement", motionOnly: false },
  { id: "contact", label: "Contact", motionOnly: false },
];

export default function Nav() {
  const { pathname } = useLocation();
  const isHome = pathname === "/";
  const reducedMotion = Boolean(useReducedMotion());
  const chat = useOptionalChat();
  const isSideChatDocked = Boolean(chat?.isSideChatDocked);
  const progressRef = useRef<HTMLDivElement>(null);
  const [activeId, setActiveId] = useState<string | null>(null);

  const items = useMemo(
    () => (reducedMotion ? allItems.filter((item) => !item.motionOnly) : allItems),
    [reducedMotion],
  );

  useEffect(() => {
    if (!isHome) {
      if (progressRef.current) progressRef.current.style.transform = "scaleX(0)";
      return;
    }

    let current: string | null = null;

    const update = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const p = max > 0 ? Math.min(Math.max(window.scrollY / max, 0), 1) : 0;
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${p})`;
      }

      const vh = window.innerHeight;
      let next: string | null = null;
      for (const item of items) {
        const el = document.getElementById(item.id);
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        if (rect.top <= vh * 0.45 && rect.bottom > vh * 0.2) {
          next = item.id;
        }
      }

      if (next !== current) {
        current = next;
        setActiveId(next);
      }
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [isHome, items]);

  return (
    <header
      className={`fixed left-0 top-0 z-40 border-b border-border bg-background/80 backdrop-blur-xl transition-[right] duration-[560ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
        isSideChatDocked ? "right-0 lg:right-[var(--chat-sidebar-w)]" : "right-0"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4 md:px-16">
        <Link
          to="/#home"
          className="group flex items-center gap-2.5 text-sm font-semibold tracking-tight text-foreground transition-colors hover:text-primary-soft"
        >
          <img
            src="/images/logo.png"
            alt=""
            aria-hidden
            className="h-6 w-6 shrink-0 object-contain invert transition-transform duration-300 group-hover:scale-105"
          />
          <span>{site.name}</span>
        </Link>
        <nav aria-label="Primary" className="flex items-center gap-4 text-[13px] font-medium text-muted-foreground sm:gap-7">
          {items.map((item) => {
            const isActive = isHome && activeId === item.id;
            const linkClass = `relative py-0.5 transition-colors duration-200 hover:text-foreground ${
              isActive ? "text-foreground" : ""
            }`;
            const underline = (
              <span
                aria-hidden
                className={`absolute inset-x-0 -bottom-1 h-px rounded-full bg-linear-to-r from-secondary via-primary-soft to-primary transition-opacity duration-300 ${
                  isActive ? "opacity-100" : "opacity-0"
                }`}
              />
            );
            return isHome ? (
              <a
                key={item.id}
                href={`#${item.id}`}
                aria-current={isActive ? "location" : undefined}
                className={linkClass}
              >
                {item.label}
                {underline}
              </a>
            ) : (
              <Link key={item.id} to={`/#${item.id}`} className={linkClass}>
                {item.label}
                {underline}
              </Link>
            );
          })}
        </nav>
      </div>
      <div
        ref={progressRef}
        aria-hidden
        className="h-[1.5px] w-full origin-left bg-linear-to-r from-secondary via-primary-soft to-primary will-change-transform"
        style={{ transform: "scaleX(0)" }}
      />
    </header>
  );
}
