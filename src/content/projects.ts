export const projects = [
  {
    id: "project-one",
    title: "Customer support triage",
    summary: "Route incoming requests and draft replies from approved support documentation.",
    description: [
      "A growing support team needs to sort incoming requests and find the right answers before replying. An agent can classify each ticket, look up relevant material in the help center, and prepare a draft with its sources.",
      "The support team can review replies before sending them. Tickets with missing information or sensitive requests go to a person. The team can test the workflow on historical tickets and check routing accuracy and draft quality before rollout.",
    ],
    tags: ["AI agents", "Knowledge retrieval", "Human review"],
  },
  {
    id: "project-two",
    title: "Client onboarding portal",
    summary: "Give customers one place to submit documents and follow their onboarding progress.",
    description: [
      "A client portal can replace scattered email threads with a guided checklist, secure uploads, and a shared view of what is ready or still pending.",
      "Staff can review submissions, request changes, and hand off approved work to their existing tools. The build can include role-based access, notifications, and a deployment handover.",
    ],
    tags: ["Web application", "Client portal", "File uploads"],
  },
  {
    id: "project-three",
    title: "Production hosting setup",
    summary: "Move a business application into production with a repeatable deployment process.",
    description: [
      "An application ready to launch needs a production environment, a domain, and a predictable release process. The setup can cover DNS, HTTPS, environment variables, and deployments from the source repository.",
      "The handover can document how to release and roll back changes, where to check logs, and how to restore data. Ongoing maintenance can be scoped around the application and the team responsible for it.",
    ],
    tags: ["Hosting", "Deployment", "Monitoring"],
  },
  {
    id: "project-four",
    title: "Service website and lead intake",
    summary: "Help prospective customers understand an offer and send a useful inquiry.",
    description: [
      "A service website can explain the business clearly, answer common buying questions, and guide visitors to a short inquiry form.",
      "The form can capture service needs and route each submission to the right inbox or CRM. The project can include responsive page development, basic search metadata, and domain setup.",
    ],
    tags: ["Website", "Lead capture", "CRM integration"],
  },
  {
    id: "project-five",
    title: "Operations dashboard",
    summary: "Bring work queues, assignments, and approvals into one internal application.",
    description: [
      "An operations dashboard can show what is waiting, who owns each task, and which approvals are outstanding. Teams can filter the queue by owner or status and update records from the same interface.",
      "Where existing systems need to stay in place, the dashboard can sync the relevant records through APIs and track changes for later review.",
    ],
    tags: ["Internal tools", "Approvals", "API integration"],
  },
  {
    id: "project-six",
    title: "Internal knowledge assistant",
    summary: "Help staff find answers across approved policies, guides, and procedures.",
    description: [
      "A knowledge assistant can search a business’s approved documents and return short answers with links to the relevant sources.",
      "Access can follow existing team permissions. When the available material is insufficient, the assistant can surface the gap or direct staff to the document owner.",
    ],
    tags: ["AI assistant", "Document search", "Access controls"],
  },
];

export function getProject(id: string) {
  return projects.find((project) => project.id === id);
}

export const galleryCards = projects.flatMap((project, index) =>
  Array.from({ length: 3 }, (_, offset) => ({
    image: `/images/gallery/${String(index * 3 + offset + 1).padStart(2, "0")}.webp`,
    href: `/projects/${project.id}`,
    title: project.title,
  })),
);
