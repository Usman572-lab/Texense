export const services = [
  {
    slug: "product-engineering", name: "Product engineering", number: "01",
    short: "From architecture to production software, built around real users and constraints.",
    problem: "A promising product needs an architecture that can carry it from the first release through years of change.",
    situations: ["Turning an early idea into a production product", "Modernizing an existing application", "Connecting design decisions to engineering delivery"],
    capabilities: ["Product discovery and architecture", "Application development", "Testing and release planning"],
    approach: "Map the product constraints, build a thin working slice, then use feedback to guide the next release.",
  },
  {
    slug: "cloud-platforms", name: "Cloud platforms", number: "02",
    short: "Infrastructure, APIs and platforms designed for reliability, scale and change.",
    problem: "Growing systems need a dependable foundation and clear boundaries between services.",
    situations: ["Preparing infrastructure for increased demand", "Connecting services through stable APIs", "Making deployments and operations more predictable"],
    capabilities: ["Cloud architecture", "API and integration design", "Deployment and observability"],
    approach: "Understand workloads and failure modes, establish the platform foundations, then validate operations under realistic conditions.",
  },
  {
    slug: "ai-automation", name: "AI & automation", number: "03",
    short: "Practical intelligence embedded where it improves an actual workflow.",
    problem: "Repetitive decisions can slow a team down when information is scattered across tools.",
    situations: ["Reducing repetitive review work", "Finding information across internal systems", "Adding human review to automated workflows"],
    capabilities: ["Workflow assessment", "Model and tool integration", "Evaluation and human oversight"],
    approach: "Start with a measurable workflow, test against representative examples, and put review controls around the result.",
  },
  {
    slug: "experience-engineering", name: "Experience engineering", number: "04",
    short: "Interfaces where interaction, performance and engineering are treated as one system.",
    problem: "A useful interface must feel clear and responsive across devices and different ways of interacting.",
    situations: ["Building a distinctive interactive website", "Improving a complex application interface", "Creating consistent experiences across screen sizes"],
    capabilities: ["Interaction design", "Frontend engineering", "Accessibility and performance"],
    approach: "Prototype the interaction, build it with semantic foundations, then test it on real screens and input methods.",
  },
] as const;

export const projects = [
  {
    slug: "connected-operations", name: "Connected operations", sector: "Platform concept",
    scope: "A modular platform concept connecting operational data, services and decisions.",
    type: "platform", year: "Concept study", role: "Platform architecture",
    challenge: "Operations teams often work across disconnected tools. This concept explores a shared layer for events, services and decisions.",
    solution: "A modular architecture separates ingestion, processing and delivery. The diagram shows how information moves between those layers.",
  },
  {
    slug: "adaptive-workflow", name: "Adaptive workflow", sector: "Automation concept",
    scope: "A human-guided automation concept for reviewing and routing complex requests.",
    type: "workflow", year: "Concept study", role: "Workflow design",
    challenge: "Complex requests require context and review. This concept explores where automation can assist a person making the final decision.",
    solution: "A staged workflow classifies incoming requests, prepares a recommendation and routes uncertain cases to a human reviewer.",
  },
] as const;

export const insights = [
  {
    slug: "designing-for-change", title: "Designing systems for change", category: "Engineering notes",
    intro: "A practical way to decide where a product needs boundaries and where it needs flexibility.",
    paragraphs: [
      "Start with the changes your team expects to make. A boundary is useful when it lets one part of the system evolve without forcing a release across every other part.",
      "Keep the first version simple. Write down the responsibilities of each component, make the interfaces explicit, and revisit those decisions when real usage reveals a different shape.",
      "A good architecture gives the team a way to change direction with confidence. Tests and observability help make that confidence measurable.",
    ],
  },
  {
    slug: "human-review-in-automation", title: "Where human review belongs", category: "Workflow notes",
    intro: "Identify the decisions that need a person in the loop before automating a workflow.",
    paragraphs: [
      "Separate routine steps from decisions that carry uncertainty or consequences. The latter are natural places to ask for a human review.",
      "Show the reviewer the source information and the reason for the recommendation. Make it easy to correct a result and record the correction.",
      "Evaluate the workflow with representative cases, including ambiguous ones. Improve the process using the mistakes reviewers actually encounter.",
    ],
  },
] as const;

export const stages = [
  { name: "Understand", description: "Map the system, the people using it and the constraints that matter." },
  { name: "Build", description: "Deliver the critical parts in working increments and validate each decision." },
  { name: "Evolve", description: "Use feedback and operational signals to improve what ships." },
] as const;
