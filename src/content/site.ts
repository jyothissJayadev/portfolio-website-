import type { ServiceVisualKind } from "@/components/dom/ServiceVisual";

export const services: {
  label: string;
  title: string;
  body: string;
  examples: string;
  visual: ServiceVisualKind;
}[] = [
  {
    label: "AI systems",
    title: "Agentic AI systems",
    body: "Automate request triage, document checks, and draft replies with human review.",
    examples: "Support triage · Doc processing · Knowledge assistants",
    visual: "agent",
  },
  {
    label: "Development",
    title: "Websites & applications",
    body: "Custom websites, client portals, and dashboards wired to your business data.",
    examples: "Business sites · Client portals · Dashboards",
    visual: "webapp",
  },
  {
    label: "Operations",
    title: "Automation & workflows",
    body: "Connect your tools and run background workflows without manual handoffs.",
    examples: "CRM sync · Webhooks · Scheduled reports",
    visual: "automation",
  },
];

export const site = {
  name: "Jyothiss Jayadevan",
  role: "Freelance AI & Software Engineer",
  tagline: "Jyothiss Jayadevan builds AI agents, websites, and business applications, with deployment and hosting support.",
  email: "jyothiss1kvj@gmail.com",
  links: [{ label: "GitHub", href: "https://github.com/jyothissJayadev" }],
  aboutTopics: [
    {
      title: "Plan a build",
      heading: "Turn a business need into a scope.",
      body: "Start with discovery if the workflow, requirements, or integration points are still unclear. We can map how the work happens today and agree on a first release.",
      tags: ["Workflow review", "Requirements", "Release plan"],
      images: ["/images/about/plan-1.webp", "/images/about/plan-2.webp", "/images/about/plan-3.webp"],
    },
    {
      title: "Build or extend",
      heading: "Launch a new tool or improve an existing one.",
      body: "I can build a standalone product or add an agent, integration, or interface to software your team already uses.",
      tags: ["Prototypes", "Custom development", "Integrations"],
      images: ["/images/about/build-1.webp", "/images/about/build-2.webp", "/images/about/build-3.webp"],
    },
    {
      title: "Deploy and support",
      heading: "Get your application ready for production.",
      body: "I can set up hosting and releases, then document the setup for your team or agree on a maintenance arrangement.",
      tags: ["Production setup", "Handover", "Maintenance"],
      images: ["/images/about/deploy-1.webp", "/images/about/deploy-2.webp", "/images/about/deploy-3.webp"],
    },
  ],
  // Opening 3D sequence. Each phrase is written down one wall of the shaft
  // under the window that the camera falls through (exactly four).
  intro: {
    words: ["AI AGENTS", "WEB DEVELOPMENT", "BUSINESS APPLICATIONS", "CLOUD HOSTING"],
  },
};
