import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { ChatContext, type ChatContextValue } from "./chat-context";
import {
  SCRIPTED_SEQUENCE,
  buildAutoReply,
  type ChatMessage,
} from "./chatData";

const DESKTOP_MEDIA_QUERY = "(min-width: 1024px)";
const CHAT_POPUP_DELAY_MS = 6000;

function formatTime(date = new Date()): string {
  return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export function ChatProvider({ children }: { children: ReactNode }) {
  const [isDesktop, setIsDesktop] = useState<boolean>(() =>
    typeof window !== "undefined" ? window.matchMedia(DESKTOP_MEDIA_QUERY).matches : true,
  );
  // Desktop side chat opens automatically after a 6s delay; mobile starts closed until clicked.
  const [desktopOpen, setDesktopOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isBottomChatInView, setIsBottomChatInView] = useState(false);
  const [scriptReady, setScriptReady] = useState(false);

  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [typingSender, setTypingSender] = useState<"assistant" | "user" | null>(null);
  const [demoComplete, setDemoComplete] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const replyTimerRef = useRef<number | null>(null);
  const isAnyChatVisibleRef = useRef(false);
  const isDesktopRef = useRef(isDesktop);
  const userToggledDesktopRef = useRef(false);

  // Track responsive breakpoint cleanly.
  useEffect(() => {
    isDesktopRef.current = isDesktop;
  }, [isDesktop]);

  useEffect(() => {
    const mql = window.matchMedia(DESKTOP_MEDIA_QUERY);
    const onChange = (event: MediaQueryListEvent) => {
      isDesktopRef.current = event.matches;
      setIsDesktop(event.matches);
      if (event.matches) {
        setMobileOpen(false);
      }
    };
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  // Open the desktop chat interface 6s after the page is opened (unless already toggled).
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setScriptReady(true);
      if (isDesktopRef.current && !userToggledDesktopRef.current) {
        setDesktopOpen(true);
      }
    }, CHAT_POPUP_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, []);

  // Lock body scroll when mobile overlay modal is open.
  useEffect(() => {
    if (!isDesktop && mobileOpen) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [isDesktop, mobileOpen]);

  // Observe when the user scrolls into the bottom full-window chat (#contact).
  // Uses hysteresis (enter at 72% vh, exit at 84% vh) so collapsing the sidebar
  // never causes threshold oscillation.
  useEffect(() => {
    let active = false;
    let rafId = 0;

    const evaluate = () => {
      rafId = 0;
      const target = document.getElementById("contact");
      if (!target) return;

      const rect = target.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const nearPageBottom =
        window.scrollY + vh >= document.documentElement.scrollHeight - 24;

      const next = active
        ? rect.top <= vh * 0.84 || nearPageBottom
        : rect.top <= vh * 0.72 || nearPageBottom;

      if (next !== active) {
        active = next;
        setIsBottomChatInView(next);
        if (next) {
          setScriptReady(true);
          setUnreadCount(0);
        }
      }
    };

    const scheduleEval = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(evaluate);
      }
    };

    scheduleEval();
    window.addEventListener("scroll", scheduleEval, { passive: true });
    window.addEventListener("resize", scheduleEval);

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleEval);
      window.removeEventListener("resize", scheduleEval);
    };
  }, []);

  const isSideChatDocked = isDesktop && desktopOpen && !isBottomChatInView;
  const isAnyChatVisible =
    isBottomChatInView || (isDesktop ? isSideChatDocked : mobileOpen);

  useEffect(() => {
    isAnyChatVisibleRef.current = isAnyChatVisible;
  }, [isAnyChatVisible]);

  // Fixed-interval scripted chat playback (starts once the chat pops up or is opened).
  useEffect(() => {
    if (hasInteracted || !scriptReady) return;

    let cancelled = false;
    const timers: number[] = [];
    let stepIndex = 0;

    const runStep = () => {
      if (cancelled || stepIndex >= SCRIPTED_SEQUENCE.length) {
        if (!cancelled) {
          setTypingSender(null);
          setDemoComplete(true);
        }
        return;
      }

      const step = SCRIPTED_SEQUENCE[stepIndex];
      const waitTimer = window.setTimeout(() => {
        if (cancelled) return;
        setTypingSender(step.sender);

        const typeTimer = window.setTimeout(() => {
          if (cancelled) return;
          setTypingSender(null);
          setMessages((prev) => [
            ...prev,
            {
              id: step.id,
              sender: step.sender,
              text: step.text,
              timestamp: formatTime(),
              card: step.card,
            },
          ]);
          if (!isAnyChatVisibleRef.current) {
            setUnreadCount((prev) => prev + 1);
          }
          stepIndex += 1;
          runStep();
        }, step.typingMs);

        timers.push(typeTimer);
      }, step.delayMs);

      timers.push(waitTimer);
    };

    runStep();

    return () => {
      cancelled = true;
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [hasInteracted, scriptReady]);

  useEffect(() => {
    return () => {
      if (replyTimerRef.current) {
        window.clearTimeout(replyTimerRef.current);
      }
    };
  }, []);

  const openSideChat = useCallback(() => {
    userToggledDesktopRef.current = true;
    setScriptReady(true);
    setDesktopOpen(true);
    setUnreadCount(0);
  }, []);

  const closeSideChat = useCallback(() => {
    userToggledDesktopRef.current = true;
    setDesktopOpen(false);
  }, []);

  const openMobileChat = useCallback(() => {
    setScriptReady(true);
    setMobileOpen(true);
    setUnreadCount(0);
  }, []);

  const closeMobileChat = useCallback(() => {
    setMobileOpen(false);
  }, []);

  const openLauncher = useCallback(() => {
    setScriptReady(true);
    if (isDesktop) {
      userToggledDesktopRef.current = true;
      setDesktopOpen(true);
    } else {
      setMobileOpen(true);
    }
    setUnreadCount(0);
  }, [isDesktop]);

  const sendMessage = useCallback((rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;

    if (replyTimerRef.current) {
      window.clearTimeout(replyTimerRef.current);
    }

    setHasInteracted(true);
    setDemoComplete(true);

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: trimmed,
      timestamp: formatTime(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setTypingSender("assistant");

    replyTimerRef.current = window.setTimeout(() => {
      const reply = buildAutoReply(trimmed);
      setTypingSender(null);
      setMessages((prev) => [
        ...prev,
        {
          ...reply,
          id: `assistant-${Date.now()}`,
          timestamp: formatTime(),
        },
      ]);
    }, 850);
  }, []);

  const scrollToBottomChat = useCallback(() => {
    const contact = document.getElementById("contact");
    if (!contact) return;
    if (!isDesktop) {
      setMobileOpen(false);
    }
    contact.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [isDesktop]);

  const showLauncher = !isBottomChatInView && (isDesktop ? !desktopOpen : !mobileOpen);

  const value = useMemo<ChatContextValue>(
    () => ({
      isDesktop,
      desktopOpen,
      mobileOpen,
      isBottomChatInView,
      isSideChatDocked,
      showLauncher,
      messages,
      typingSender,
      demoComplete,
      hasInteracted,
      unreadCount: isAnyChatVisible ? 0 : unreadCount,
      openSideChat,
      closeSideChat,
      openMobileChat,
      closeMobileChat,
      openLauncher,
      sendMessage,
      scrollToBottomChat,
    }),
    [
      isDesktop,
      desktopOpen,
      mobileOpen,
      isBottomChatInView,
      isSideChatDocked,
      showLauncher,
      messages,
      typingSender,
      demoComplete,
      hasInteracted,
      isAnyChatVisible,
      unreadCount,
      openSideChat,
      closeSideChat,
      openMobileChat,
      closeMobileChat,
      openLauncher,
      sendMessage,
      scrollToBottomChat,
    ],
  );

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}
