import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";

/** Floating bottom-right CTA button that scrolls to the final contact form and hides once it is in view. */
export default function StickyCta() {
  const reducedMotion = Boolean(useReducedMotion());
  const [contactInView, setContactInView] = useState(false);

  useEffect(() => {
    const contact = document.getElementById("contact");
    if (!contact) return;

    const observer = new IntersectionObserver(
      ([entry]) => setContactInView(entry.isIntersecting),
      { threshold: 0.02, rootMargin: "0px 0px 80px 0px" },
    );
    observer.observe(contact);
    return () => observer.disconnect();
  }, []);

  const visible = !contactInView;

  const handleClick = () => {
    const contact = document.getElementById("contact");
    if (!contact) return;

    const targetTop = Math.max(
      0,
      Math.min(
        contact.getBoundingClientRect().top + window.scrollY - 64,
        document.documentElement.scrollHeight - window.innerHeight,
      ),
    );

    if (reducedMotion) {
      window.scrollTo({ top: targetTop, behavior: "instant" });
      return;
    }

    const startY = window.scrollY;
    const distance = targetTop - startY;
    if (Math.abs(distance) < 4) return;

    const duration = 650;
    const startTime = performance.now();
    const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

    const step = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(elapsed / duration, 1);
      window.scrollTo({ top: startY + distance * easeOutCubic(t), behavior: "instant" });
      if (t < 1) {
        requestAnimationFrame(step);
      }
    };

    requestAnimationFrame(step);
  };

  return (
    <div
      aria-hidden={!visible}
      className={`fixed bottom-5 right-5 z-30 transition-all duration-300 md:bottom-7 md:right-7 ${
        visible
          ? "translate-y-0 opacity-100"
          : "pointer-events-none translate-y-3 opacity-0"
      }`}
    >
      <button
        type="button"
        onClick={handleClick}
        tabIndex={visible ? 0 : -1}
        className="group relative inline-flex cursor-pointer items-center gap-2.5 overflow-hidden rounded-full border border-white/80 bg-[#f5f4f0] px-4 py-2.5 text-xs font-semibold text-[#101216] shadow-[0_16px_38px_-10px_rgba(0,0,0,0.8)] transition-all duration-200 hover:scale-[1.03] hover:bg-white active:scale-[0.98] sm:px-5 sm:py-3 sm:text-sm"
      >
        <span className="relative flex h-2 w-2 shrink-0">
          {!reducedMotion && (
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#101216]/35" />
          )}
          <span className="relative inline-flex h-2 w-2 rounded-full bg-[#101216]" />
        </span>
        <span>Request a callback</span>
        <span
          aria-hidden
          className="font-mono transition-transform duration-200 group-hover:translate-x-0.5"
        >
          →
        </span>
      </button>
    </div>
  );
}
