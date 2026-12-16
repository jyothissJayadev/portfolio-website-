export interface ChatCard {
  badge: string;
  title: string;
  meta: string;
  highlights: string[];
}

export interface ChatMessage {
  id: string;
  sender: "assistant" | "user";
  text: string;
  timestamp: string;
  card?: ChatCard;
}

export interface ScriptedStep {
  id: string;
  sender: "assistant" | "user";
  delayMs: number;
  typingMs: number;
  text: string;
  card?: ChatCard;
}

export const SCRIPTED_SEQUENCE: ScriptedStep[] = [
  {
    id: "msg-1",
    sender: "assistant",
    delayMs: 550,
    typingMs: 700,
    text: "Hi — tell me what you’re looking to build and we can map out the right approach.",
  },
  {
    id: "msg-2",
    sender: "user",
    delayMs: 2800,
    typingMs: 650,
    text: "We receive 200+ client emails a day and need triage plus draft replies before our team sends them.",
  },
  {
    id: "msg-3",
    sender: "assistant",
    delayMs: 2600,
    typingMs: 1150,
    text: "That maps cleanly to a human-in-the-loop agent. Incoming requests are classified against your policy docs, queued with cited sources, and held for 1-click approval.",
    card: {
      badge: "Recommended architecture",
      title: "Support Triage & Draft Agent",
      meta: "2–3 week first release · Human review",
      highlights: ["Policy-grounded drafts", "Audit trail", "One-click approve or edit"],
    },
  },
  {
    id: "msg-4",
    sender: "user",
    delayMs: 3600,
    typingMs: 650,
    text: "Can approved actions also sync back to our CRM and billing portal automatically?",
  },
  {
    id: "msg-5",
    sender: "assistant",
    delayMs: 2800,
    typingMs: 1100,
    text: "Yes. Once an operator approves a reply or update, webhooks update CRM records, trigger billing syncs, and log everything in a custom dashboard.",
  },
  {
    id: "msg-6",
    sender: "assistant",
    delayMs: 3200,
    typingMs: 850,
    text: "Feel free to share your workflow or timeline whenever you’re ready.",
  },
];

export function buildAutoReply(input: string): Omit<ChatMessage, "id" | "timestamp"> {
  const lower = input.toLowerCase();

  if (lower.includes("agent") || lower.includes("ai") || lower.includes("triage")) {
    return {
      sender: "assistant",
      text: "For AI agents, we start by mapping your real inputs and edge cases, then build a grounded workflow with strict guardrails and human approval controls.",
      card: {
        badge: "AI Agent Scope",
        title: "Discovery → Prototype → Production",
        meta: "Includes eval suite & observability",
        highlights: ["Source citations", "Approval queue", "Model & prompt tuning"],
      },
    };
  }

  if (lower.includes("web") || lower.includes("portal") || lower.includes("dashboard") || lower.includes("app")) {
    return {
      sender: "assistant",
      text: "Custom web apps and client portals are built end-to-end — from clean UI architecture and auth to API integrations and cloud deployment.",
      card: {
        badge: "Web Application Scope",
        title: "Custom Portal & Internal Tooling",
        meta: "Responsive UI · Clean handover",
        highlights: ["Role-based access", "Real-time status views", "Cloud hosting setup"],
      },
    };
  }

  if (lower.includes("automat") || lower.includes("crm") || lower.includes("webhook") || lower.includes("billing")) {
    return {
      sender: "assistant",
      text: "Workflow automation connects your existing tools via reliable webhooks, background jobs, and retryable queues so manual handoffs disappear.",
      card: {
        badge: "Automation Scope",
        title: "Background Pipelines & Sync",
        meta: "Zero manual copy-paste",
        highlights: ["Idempotent webhooks", "Error alerts", "Scheduled reporting"],
      },
    };
  }

  if (lower.includes("time") || lower.includes("handover") || lower.includes("pric") || lower.includes("cost")) {
    return {
      sender: "assistant",
      text: "Most focused builds ship a working v1 in 2–4 weeks with milestone check-ins, full repository handover, documentation, and optional ongoing support.",
    };
  }

  return {
    sender: "assistant",
    text: "Got it — that sounds like a great fit to scope together. We can map the workflow, agree on a focused v1 milestone, and take it straight to production.",
  };
}
