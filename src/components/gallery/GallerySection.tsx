import { Suspense, lazy, useCallback, useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { galleryCards, projects } from "@/content/projects";
import { createControls } from "./controls";

gsap.registerPlugin(ScrollTrigger, useGSAP);

const GalleryCanvas = lazy(() => import("./GalleryCanvas"));

const images = galleryCards.map((card) => card.image);

export default function GallerySection() {
  const navigate = useNavigate();
  const container = useRef<HTMLElement>(null);
  const controls = useRef(createControls());
  const spotlightBadgeRef = useRef<HTMLDivElement>(null);
  const [mounted, setMounted] = useState(false);
  const [active, setActive] = useState(false);
  const [hovered, setHovered] = useState<number | null>(null);
  const [activeCard, setActiveCard] = useState<number | null>(null);

  // Mount the canvas shortly before the section scrolls into view, and only
  // render frames while it is actually on screen.
  useEffect(() => {
    const el = container.current;
    if (!el) return;
    const near = new IntersectionObserver(([entry]) => entry.isIntersecting && setMounted(true), {
      rootMargin: "50% 0px",
    });
    const visible = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting));
    near.observe(el);
    visible.observe(el);
    return () => {
      near.disconnect();
      visible.disconnect();
    };
  }, []);

  useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: container.current,
        // The section is pinned under the fading intro first; hold the sphere still
        // until the fade is almost done, then start zooming in.
        start: "top -60%",
        end: "bottom bottom",
        onUpdate: (self) => {
          controls.current.scroll = self.progress;
        },
      });
    },
    { scope: container },
  );

  const handleSpotlightMove = useCallback((x: number, y: number, opacity: number) => {
    const el = spotlightBadgeRef.current;
    if (!el) return;
    el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) translate(-50%, -50%)`;
    el.style.opacity = opacity < 0.01 ? "0" : opacity.toFixed(3);
  }, []);

  const spotlightIndex = hovered ?? activeCard;

  useEffect(() => {
    if ((!active || spotlightIndex === null) && spotlightBadgeRef.current) {
      spotlightBadgeRef.current.style.opacity = "0";
    }
  }, [active, spotlightIndex]);

  return (
    <section
      ref={container}
      data-covers-background
      // Pulled up under the last 100vh of the intro's pinned scroll (see IntroSection),
      // so the sphere is already there as the camera goes through the window.
      className="relative -mt-[200vh] h-[460vh] bg-background"
    >
      <div className={`sticky top-0 h-screen overflow-hidden ${hovered === null ? "" : "cursor-pointer"}`}>
        {mounted && (
          <Suspense fallback={null}>
            <GalleryCanvas
              images={images}
              controls={controls}
              active={active}
              onSelect={(i) => navigate(galleryCards[i].href)}
              onHover={setHovered}
              onActiveCardChange={setActiveCard}
              onSpotlightMove={handleSpotlightMove}
            />
          </Suspense>
        )}

        <div className="pointer-events-none absolute inset-x-0 top-24 px-6 md:px-16">
          <div className="mx-auto flex max-w-7xl items-end justify-between gap-6">
            <div>
              <h2 className="font-mono text-xs font-medium uppercase tracking-[0.3em] text-primary-soft">
                Interactive gallery
              </h2>
              <p className="mt-2 text-2xl font-semibold tracking-tight text-foreground md:text-3xl">
                Illustrative projects
              </p>
              <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.2em] text-subtle-foreground">
                Scroll through the gallery. Select a card for details.
              </p>
            </div>
            {spotlightIndex !== null && (
              <div className="hidden text-right sm:block">
                <span className="font-mono text-xs tabular-nums text-subtle-foreground">
                  <span className="text-foreground">{String(spotlightIndex + 1).padStart(2, "0")}</span> /{" "}
                  {String(galleryCards.length).padStart(2, "0")}
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Scroll- & card-tracked click prompt for the spotlighted or hovered project card. */}
        <div
          ref={spotlightBadgeRef}
          aria-hidden
          className="pointer-events-none absolute left-0 top-0 z-10 will-change-transform"
          style={{ opacity: 0 }}
        >
          <div
            className={`inline-flex items-center gap-2.5 rounded-full border px-4 py-2 text-xs font-medium backdrop-blur-xl transition-[transform,border-color,background-color,box-shadow] duration-300 sm:px-5 sm:py-2.5 sm:text-sm ${
              hovered !== null
                ? "scale-105 border-primary/70 bg-surface/95 text-foreground shadow-[0_14px_40px_-8px_rgba(161,166,176,0.65)]"
                : "border-border-strong bg-surface/85 text-foreground shadow-[0_12px_36px_-10px_rgba(161,166,176,0.45)]"
            }`}
          >
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="absolute inline-flex h-full w-full rounded-full bg-primary-soft opacity-75 motion-safe:animate-ping" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-primary shadow-[0_0_10px_var(--primary)]" />
            </span>
            <span className="whitespace-nowrap">
              {spotlightIndex !== null && galleryCards[spotlightIndex].title}
            </span>
            <span className="h-3 w-px bg-border-strong" />
            <span className="flex items-center gap-1 whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.18em] text-primary-soft sm:text-[11px]">
              <span>{hovered !== null ? "Open" : "Click"}</span>
              <span
                className={`inline-block transition-transform duration-300 ${
                  hovered !== null ? "translate-x-0.5" : "motion-safe:animate-[nudge-x_1.8s_ease-in-out_infinite]"
                }`}
              >
                →
              </span>
            </span>
          </div>
        </div>

        {/* Soft bottom edge fade so Projects flows smoothly into About. */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-linear-to-t from-background to-transparent"
        />

        {/* The 3D cards can't be reached by keyboard or screen readers, so list the projects as links too. */}
        <nav aria-label="Use cases in the gallery" className="sr-only">
          <ul>
            {projects.map((p) => (
              <li key={p.id}>
                <Link to={`/projects/${p.id}`}>{p.title}</Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </section>
  );
}
