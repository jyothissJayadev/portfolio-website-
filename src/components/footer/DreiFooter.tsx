import { MotionConfig, motion, useReducedMotion } from "motion/react";
import { useChat } from "@/components/chat/chat-context";
import ChatInterface from "@/components/chat/ChatInterface";

const EASE = [0.22, 1, 0.36, 1] as const;

export default function DreiFooter() {
  const { isBottomChatInView } = useChat();
  const reducedMotion = Boolean(useReducedMotion());

  return (
    <footer
      id="contact"
      className="relative flex h-dvh w-full flex-col overflow-hidden border-t border-border bg-background px-3 pt-[4.5rem] pb-3 sm:px-6 sm:pt-[4.75rem] sm:pb-5 lg:px-8"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 top-12 mx-auto h-80 max-w-4xl rounded-full bg-white/[0.04] blur-[120px]"
      />

      <MotionConfig reducedMotion="user">
        <motion.div
          animate={
            reducedMotion
              ? { opacity: 1 }
              : isBottomChatInView
                ? { opacity: 1, y: 0, scale: 1 }
                : { opacity: 0.5, y: 24, scale: 0.97 }
          }
          transition={{ duration: 0.62, ease: EASE }}
          className="relative mx-auto flex min-h-0 w-full max-w-[78rem] flex-1 flex-col"
        >
          <ChatInterface variant="fullpage" />
        </motion.div>
      </MotionConfig>
    </footer>
  );
}
