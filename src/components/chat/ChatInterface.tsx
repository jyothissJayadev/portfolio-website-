import { useEffect, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import { useChat } from "./chat-context";
import type { ChatMessage } from "./chatData";

export type ChatVariant = "sidebar" | "modal" | "fullpage";

const EASE = [0.22, 1, 0.36, 1] as const;

function TypingIndicator({ sender }: { sender: "assistant" | "user" }) {
  const reducedMotion = Boolean(useReducedMotion());
  const isUser = sender === "user";

  return (
    <motion.div
      initial={{ opacity: 0, y: 8, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 4, scale: 0.96 }}
      transition={{ duration: 0.24, ease: EASE }}
      className={cn("flex w-full", isUser ? "justify-end" : "justify-start")}
    >
      <div
        className={cn(
          "inline-flex items-center gap-1.5 rounded-2xl border px-3.5 py-2.5",
          isUser
            ? "rounded-tr-md border-[#101216] bg-[#101216] text-white"
            : "rounded-tl-md border-[#e6e8ef] bg-[#f4f5f8] text-[#6d7380]",
        )}
      >
        <span className="sr-only">
          {isUser ? "Visitor is typing" : "Assistant is typing"}
        </span>
        {[0, 1, 2].map((dot) => (
          <motion.span
            key={dot}
            aria-hidden
            className={cn(
              "h-1.5 w-1.5 rounded-full",
              isUser ? "bg-white/80" : "bg-[#8a909e]",
            )}
            animate={
              reducedMotion
                ? { opacity: 0.6 }
                : { opacity: [0.3, 1, 0.3], y: [0, -2.5, 0] }
            }
            transition={{
              duration: 0.85,
              repeat: Infinity,
              delay: dot * 0.16,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>
    </motion.div>
  );
}

function MessageBubble({
  message,
  compact,
}: {
  message: ChatMessage;
  compact: boolean;
}) {
  const isUser = message.sender === "user";

  return (
    <motion.div
      layout="position"
      initial={{ opacity: 0, y: 10, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ duration: 0.34, ease: EASE }}
      className={cn("flex w-full flex-col", isUser ? "items-end" : "items-start")}
    >
      <div
        className={cn(
          "max-w-[86%] rounded-2xl border text-[13.5px] leading-[1.6]",
          compact ? "px-3.5 py-2.5" : "px-4 py-3 sm:max-w-[74%] sm:text-[14px]",
          isUser
            ? "rounded-tr-md border-[#101216] bg-[#101216] text-[#f7f7f5] shadow-[0_10px_24px_-12px_rgba(16,18,22,0.5)]"
            : "rounded-tl-md border-[#e6e8ef] bg-[#f4f5f8] text-[#14161b] shadow-[0_2px_10px_-6px_rgba(16,18,22,0.08)]",
        )}
      >
        <p>{message.text}</p>

        {message.card && (
          <div className="mt-3 rounded-xl border border-[#e1e4ec] bg-white p-3.5 text-left shadow-[0_4px_16px_-8px_rgba(16,18,22,0.1)]">
            <span className="font-mono text-[10px] font-medium uppercase tracking-[0.14em] text-[#636976]">
              {message.card.badge}
            </span>
            <p className="mt-1 text-[13.5px] font-semibold tracking-tight text-[#101216]">
              {message.card.title}
            </p>
            <p className="mt-0.5 font-mono text-[11px] text-[#787f8d]">
              {message.card.meta}
            </p>
            <ul className="mt-2.5 flex flex-wrap gap-1.5">
              {message.card.highlights.map((item) => (
                <li
                  key={item}
                  className="rounded-md border border-[#e6e8ef] bg-[#f7f8fa] px-2 py-0.5 font-mono text-[10px] text-[#454a54]"
                >
                  {item}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <span className="mt-1 px-1 font-mono text-[10px] text-[#9aa0ad]">
        {message.timestamp}
      </span>
    </motion.div>
  );
}

export default function ChatInterface({
  variant,
  onClose,
}: {
  variant: ChatVariant;
  onClose?: () => void;
}) {
  const {
    messages,
    typingSender,
    sendMessage,
    scrollToBottomChat,
    isBottomChatInView,
  } = useChat();
  const [draft, setDraft] = useState("");
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const isNearBottomRef = useRef(true);
  const reducedMotion = Boolean(useReducedMotion());

  const isCompact = variant !== "fullpage";

  const handleThreadScroll = () => {
    const el = scrollContainerRef.current;
    if (!el) return;
    isNearBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < 96;
  };

  // Keep the chat scroll container pinned to the newest message unless the user scrolled up to read.
  useEffect(() => {
    const el = scrollContainerRef.current;
    if (!el) return;
    const latestSender = messages[messages.length - 1]?.sender;
    if (isNearBottomRef.current || latestSender === "user") {
      el.scrollTo({
        top: el.scrollHeight,
        behavior: reducedMotion ? "auto" : "smooth",
      });
    }
  }, [messages, typingSender, reducedMotion]);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!draft.trim()) return;
    sendMessage(draft);
    setDraft("");
  };

  return (
    <div
      className={cn(
        "flex h-full min-h-0 flex-col overflow-hidden bg-white text-[#101216]",
        variant === "fullpage" &&
          "rounded-2xl border border-[#e6e8ef] shadow-[0_30px_90px_-24px_rgba(0,0,0,0.75)] sm:rounded-3xl",
        variant === "modal" &&
          "rounded-2xl border border-[#e6e8ef] shadow-[0_28px_80px_-16px_rgba(0,0,0,0.7)]",
      )}
    >
      {/* Clean Minimal Header */}
      <header
        className={cn(
          "flex shrink-0 items-center justify-between gap-3 border-b border-[#eceef3] bg-white/95 backdrop-blur-sm",
          isCompact ? "px-4 py-3.5" : "px-5 py-3.5 sm:px-7",
        )}
      >
        <div className="flex min-w-0 items-center gap-3">
          <div className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#101216] text-white shadow-[0_4px_12px_-4px_rgba(16,18,22,0.5)]">
            <img
              src="/images/logo.png"
              alt=""
              aria-hidden
              className="h-4.5 w-4.5 object-contain invert"
            />
            <span
              aria-hidden
              className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white"
            />
          </div>

          <div className="min-w-0">
            <h3 className="truncate text-[13.5px] font-semibold tracking-tight text-[#101216]">
              Assistant
            </h3>
            <p className="truncate text-[11px] font-medium text-[#6e7481]">
              {typingSender
                ? typingSender === "assistant"
                  ? "Typing…"
                  : "Visitor typing…"
                : "Online"}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          {variant === "sidebar" && !isBottomChatInView && (
            <button
              type="button"
              onClick={scrollToBottomChat}
              title="Enlarge chat"
              aria-label="Enlarge chat to full window"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#e6e8ef] bg-[#f8f9fb] text-[#555a65] transition-colors hover:border-[#cfd4df] hover:bg-[#eef0f5] hover:text-[#101216]"
            >
              <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5" aria-hidden>
                <path
                  d="M9.5 2.5h4v4M13.5 2.5 9 7M6.5 13.5h-4v-4M2.5 13.5 7 9"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          )}

          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close chat"
              className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg border border-[#e6e8ef] bg-[#f8f9fb] text-[#555a65] transition-colors hover:border-[#cfd4df] hover:bg-[#eef0f5] hover:text-[#101216]"
            >
              <svg viewBox="0 0 16 16" fill="none" className="h-3.5 w-3.5" aria-hidden>
                <path
                  d="m4 4 8 8M12 4l-8 8"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          )}
        </div>
      </header>

      {/* Scrollable Message Thread */}
      <div
        ref={scrollContainerRef}
        onScroll={handleThreadScroll}
        className={cn(
          "chat-scrollbar flex-1 overflow-y-auto overscroll-contain bg-linear-to-b from-[#fafbfd] to-white",
          isCompact ? "px-4 py-4" : "px-4 py-6 sm:px-8",
        )}
      >
        <div
          className={cn(
            "flex flex-col space-y-4",
            variant === "fullpage" && "mx-auto w-full max-w-3xl",
          )}
        >
          {messages.map((msg) => (
            <MessageBubble key={msg.id} message={msg} compact={isCompact} />
          ))}

          <AnimatePresence mode="popLayout">
            {typingSender && <TypingIndicator key="typing" sender={typingSender} />}
          </AnimatePresence>
        </div>
      </div>

      {/* Composer */}
      <div
        className={cn(
          "shrink-0 border-t border-[#eceef3] bg-white",
          isCompact ? "px-3.5 py-3" : "px-4 py-3.5 sm:px-8 sm:py-4",
        )}
      >
        <form
          onSubmit={handleSubmit}
          className={cn(
            "flex items-center gap-2 rounded-2xl border border-[#e2e5ed] bg-[#f6f7fa] p-1.5 pl-4 transition-all focus-within:border-[#101216]/35 focus-within:bg-white focus-within:shadow-[0_8px_24px_-10px_rgba(16,18,22,0.14)]",
            variant === "fullpage" && "mx-auto w-full max-w-3xl",
          )}
        >
          <label htmlFor={`chat-input-${variant}`} className="sr-only">
            Write a message
          </label>
          <input
            id={`chat-input-${variant}`}
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Write a message…"
            className="h-9 min-w-0 flex-1 bg-transparent text-[13.5px] text-[#101216] placeholder:text-[#8b919d] focus:outline-none sm:text-sm"
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            aria-label="Send message"
            className="inline-flex h-9 w-9 shrink-0 cursor-pointer items-center justify-center rounded-xl bg-[#101216] text-white shadow-xs transition-all duration-150 hover:bg-[#23262e] active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-30"
          >
            <svg viewBox="0 0 16 16" fill="none" className="h-4 w-4" aria-hidden>
              <path
                d="M8 12.5V3.5m0 0L4.25 7.25M8 3.5l3.75 3.75"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        </form>
      </div>
    </div>
  );
}
