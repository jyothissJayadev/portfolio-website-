import * as React from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";
import { HoverSliderContext, useHoverSliderContext } from "./hover-slider-context";

interface TextStaggerHoverProps {
  text: string;
  index: number;
}

function splitWords(text: string) {
  let charIndex = 0;
  return text.split(" ").map((word) => {
    const chars = word.split("").map((char) => ({
      char,
      index: charIndex++,
    }));
    // Reserve an index for the space between words so stagger timing stays smooth.
    charIndex += 1;
    return { word, chars };
  });
}

export const HoverSlider = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>(
  ({ children, className, ...props }, ref) => {
    const [activeSlide, setActiveSlide] = React.useState<number>(0);
    const changeSlide = React.useCallback((index: number) => setActiveSlide(index), []);
    return (
      <HoverSliderContext.Provider value={{ activeSlide, changeSlide }}>
        <div ref={ref} className={className} {...props}>
          {children}
        </div>
      </HoverSliderContext.Provider>
    );
  },
);
HoverSlider.displayName = "HoverSlider";

export const TextStaggerHover = React.forwardRef<
  HTMLButtonElement,
  React.ButtonHTMLAttributes<HTMLButtonElement> & TextStaggerHoverProps
>(({ text, index, className, onMouseEnter, onClick, onFocus, ...props }, ref) => {
  const { activeSlide, changeSlide } = useHoverSliderContext();
  const words = React.useMemo(() => splitWords(text), [text]);
  const isActive = activeSlide === index;
  const activate = () => changeSlide(index);

  return (
    <button
      type="button"
      className={cn(
        "relative inline-block origin-bottom overflow-hidden text-left",
        className,
      )}
      aria-pressed={isActive}
      aria-label={text}
      {...props}
      ref={ref}
      onMouseEnter={(e) => {
        activate();
        onMouseEnter?.(e);
      }}
      onClick={(e) => {
        activate();
        onClick?.(e);
      }}
      onFocus={(e) => {
        activate();
        onFocus?.(e);
      }}
    >
      {words.map(({ word, chars }, wordIdx) => (
        <React.Fragment key={`${word}-${wordIdx}`}>
          {wordIdx > 0 && " "}
          <span aria-hidden className="inline-block whitespace-nowrap">
            {chars.map(({ char, index: charIdx }) => {
              const transition = {
                delay: charIdx * 0.025,
                duration: 0.3,
                ease: [0.25, 0.46, 0.45, 0.94] as const,
              };
              return (
                <span key={charIdx} className="relative inline-block overflow-hidden align-top">
                  <motion.span
                    className="inline-block text-foreground/25"
                    initial={{ y: "0%" }}
                    animate={isActive ? { y: "-110%" } : { y: "0%" }}
                    transition={transition}
                  >
                    {char}
                  </motion.span>
                  <motion.span
                    className="absolute left-0 top-0 inline-block text-foreground"
                    initial={{ y: "110%" }}
                    animate={isActive ? { y: "0%" } : { y: "110%" }}
                    transition={transition}
                  >
                    {char}
                  </motion.span>
                </span>
              );
            })}
          </span>
        </React.Fragment>
      ))}
    </button>
  );
});
TextStaggerHover.displayName = "TextStaggerHover";
