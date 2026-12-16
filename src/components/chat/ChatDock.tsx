import { useEffect } from "react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "motion/react";
import { useChat } from "./chat-context";
import ChatInterface from "./ChatInterface";

const EASE = [0.22, 1, 0.36, 1] as const;

export default function ChatDock() {
  const {
    isDesktop,
    isSideChatDocked,
    isBottomChatInView,
    mobileOpen,
    showLauncher,
    unreadCount,
    closeSideChat,
    closeMobileChat,
    openLauncher,
  } = useChat();
  const reducedMotion = Boolean(useReducedMotion());

  // Close mobile modal overlay on Escape.
  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeMobileChat();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen, closeMobileChat]);

  return (
    <MotionConfig reducedMotion="user">
      {/* Desktop right-side docked chat panel (non-overlay: shifts main layout left) */}
      <AnimatePresence>
        {isSideChatDocked && (
          <motion.aside
            key="desktop-side-chat"
            aria-label="Project assistant sidebar"
            initial={
              reducedMotion
                ? { opacity: 0 }
                : { x: "100%", opacity: 0 }
            }
            animate={
              reducedMotion
                ? { opacity: 1 }
                : { x: 0, y: 0, scale: 1, opacity: 1 }
            }
            exit={
              reducedMotion
                ? { opacity: 0 }
                : isBottomChatInView
                  ? { x: "32%", y: 56, scale: 0.94, opacity: 0 }
                  : { x: "100%", opacity: 0 }
            }
            transition={{
              duration: 0.56,
              ease: EASE,
            }}
            style={{ width: "var(--chat-sidebar-w)" }}
            className="fixed inset-y-0 right-0 z-40 hidden border-l border-[#e6e8ef] bg-white shadow-[-24px_0_64px_-18px_rgba(0,0,0,0.45)] lg:flex lg:flex-col"
          >
            <ChatInterface variant="sidebar" onClose={closeSideChat} />
          </motion.aside>
        )}
      </AnimatePresence>

      {/* Mobile / Phone modal overlay (closed by default, opens only from bottom-right button) */}
      <AnimatePresence>
        {!isDesktop && mobileOpen && (
          <motion.div
            key="mobile-chat-modal"
            role="dialog"
            aria-modal="true"
            aria-label="Project assistant chat"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="fixed inset-0 z-50 flex items-end justify-end lg:hidden"
          >
            <button
              type="button"
              aria-label="Close chat overlay"
              onClick={closeMobileChat}
              className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            />

            <motion.div
              initial={
                reducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 28, scale: 0.96 }
              }
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={
                reducedMotion
                  ? { opacity: 0 }
                  : { opacity: 0, y: 24, scale: 0.96 }
              }
              transition={{ duration: 0.38, ease: EASE }}
              className="relative z-10 m-3 h-[min(78dvh,640px)] w-full sm:m-5 sm:w-[400px]"
            >
              <ChatInterface variant="modal" onClose={closeMobileChat} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom-right floating launcher button:
          - On phone/mobile: always the sole trigger to open the modal overlay
          - On desktop: appears when the user manually closed the side chat */}
      <AnimatePresence>
        {showLauncher && (
          <motion.div
            key="chat-launcher"
            initial={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 16, scale: 0.92 }
            }
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={
              reducedMotion
                ? { opacity: 0 }
                : { opacity: 0, y: 12, scale: 0.92 }
            }
            transition={{ duration: 0.3, ease: EASE }}
            className="fixed bottom-5 right-5 z-40 md:bottom-7 md:right-7"
          >
            <button
              type="button"
              onClick={openLauncher}
              aria-label={isDesktop ? "Open side chat" : "Open chat assistant"}
              className="group relative inline-flex cursor-pointer items-center gap-2.5 overflow-hidden rounded-full border border-white/80 bg-[#f5f4f0] px-4 py-2.5 text-xs font-semibold text-[#101216] shadow-[0_18px_42px_-10px_rgba(0,0,0,0.85)] transition-all duration-200 hover:scale-[1.03] hover:bg-white active:scale-[0.98] sm:px-5 sm:py-3 sm:text-sm"
            >
              <span className="relative flex h-2 w-2 shrink-0">
                {!reducedMotion && (
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-600/50" />
                )}
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-600" />
              </span>

              <svg viewBox="0 0 20 20" fill="none" className="h-4 w-4 shrink-0" aria-hidden>
                <path
                  d="M4.5 5.5A2.5 2.5 0 0 1 7 3h6a2.5 2.5 0 0 1 2.5 2.5v5A2.5 2.5 0 0 1 13 13H8.8L5 16.2V13H7a2.5 2.5 0 0 1-2.5-2.5v-5Z"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
              </svg>

              <span>{isDesktop ? "Open chat" : "Chat"}</span>

              {unreadCount > 0 && (
                <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-[#101216] px-1 font-mono text-[10px] font-semibold text-[#f5f4f0]">
                  {unreadCount}
                </span>
              )}
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
}
