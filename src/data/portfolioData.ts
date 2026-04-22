export type Project = {
  title: string
  summary: string
  stack: string[]
  githubUrl: string
  liveUrl: string
}

export type TimelineItem = {
  period: string
  title: string
  description: string
}

export const projects: Project[] = [
  {
    title: 'Realtime Incident Command Center',
    summary:
      'A high-availability observability dashboard that unifies traces, logs, and runbooks to accelerate incident response.',
    stack: ['React', 'TypeScript', 'WebSocket', 'GraphQL'],
    githubUrl: 'https://github.com/yourname/incident-command-center',
    liveUrl: 'https://example.com/incident-command-center',
  },
  {
    title: 'Intelligent API Gateway Analytics',
    summary:
      'A performance-focused analytics layer for API gateways with custom anomaly detection and interactive latency breakdowns.',
    stack: ['Next.js', 'D3.js', 'Node.js', 'PostgreSQL'],
    githubUrl: 'https://github.com/yourname/api-gateway-analytics',
    liveUrl: 'https://example.com/api-gateway-analytics',
  },
  {
    title: 'Developer Workflow Automation Suite',
    summary:
      'A CI/CD and internal tooling platform that automates release validation, quality checks, and deployment orchestration.',
    stack: ['React', 'Go', 'Docker', 'GitHub Actions'],
    githubUrl: 'https://github.com/yourname/dev-workflow-suite',
    liveUrl: 'https://example.com/dev-workflow-suite',
  },
]

export const skills = {
  languages: ['TypeScript', 'JavaScript (ESNext)', 'Python', 'Go', 'SQL'],
  frontend: ['React', 'Next.js', 'Vite', 'Tailwind CSS', 'Testing Library'],
  backend: ['Node.js', 'Express', 'GraphQL', 'PostgreSQL', 'Redis'],
  platform: ['AWS', 'Docker', 'Kubernetes', 'Terraform', 'GitHub Actions'],
}

export const timeline: TimelineItem[] = [
  {
    period: '2024 — Present',
    title: 'Senior Software Engineer · Product Platform',
    description:
      'Leading the architecture of reusable frontend systems and developer tooling that improved release velocity and reliability across teams.',
  },
  {
    period: '2021 — 2024',
    title: 'Software Engineer · Cloud Applications',
    description:
      'Built and scaled customer-facing React applications, reducing load times and improving accessibility compliance across core workflows.',
  },
  {
    period: '2019 — 2021',
    title: 'M.S. Computer Science',
    description:
      'Focused on distributed systems and human-computer interaction, with research on developer productivity and system observability.',
  },
]
