import { createContext, useContext } from "react";
import type { ChatMessage } from "./chatData";

export interface ChatContextValue {
  isDesktop: boolean;
  desktopOpen: boolean;
  mobileOpen: boolean;
  isBottomChatInView: boolean;
  /** True when the desktop right-side panel is visible and shifting the page layout. */
  isSideChatDocked: boolean;
  /** True when the floating bottom-right launcher button should be shown. */
  showLauncher: boolean;
  messages: ChatMessage[];
  typingSender: "assistant" | "user" | null;
  demoComplete: boolean;
  hasInteracted: boolean;
  unreadCount: number;
  openSideChat: () => void;
  closeSideChat: () => void;
  openMobileChat: () => void;
  closeMobileChat: () => void;
  openLauncher: () => void;
  sendMessage: (text: string) => void;
  scrollToBottomChat: () => void;
}

export const ChatContext = createContext<ChatContextValue | null>(null);

export function useChat() {
  const ctx = useContext(ChatContext);
  if (!ctx) {
    throw new Error("useChat must be used within ChatProvider");
  }
  return ctx;
}

export function useOptionalChat() {
  return useContext(ChatContext);
}
