/**
 * Experience page (/experience): roles and education as a release timeline, newest first.
 * Keep [square brackets] for anything not yet confirmed.
 *
 * section   'work' entries get a summary and project changelogs; 'education' entries are compact.
 * version   Version tag in the timeline rail, e.g. 'v2.0'.
 * current   Marks the current role: filled accent dot and a CURRENT label.
 * title     Role or qualification (<h3>).
 * org       Employer or institution.
 * period    Date range or year.
 * summary   Work only: one line under the title.
 * projects  Work only: changelog sub-entries. Each has a name, an optional "— context" after it,
 *           an optional one-line description, and bullets.
 */

export type ReleaseProject = {
  name: string
  context?: string
  description?: string
  bullets: string[]
}

export type Release = {
  section: 'work' | 'education'
  version: string
  current?: boolean
  title: string
  org: string
  period: string
  summary?: string
  projects?: ReleaseProject[]
}

export const experiencePage = {
  eyebrow: 'GET /experience',
  title: 'Release history',
  intro: 'Roles and education, shipped as releases.',
  sections: { work: 'Work', education: 'Education' },
  currentLabel: 'CURRENT',
  changelogLabel: 'changelog',
}

export const releases: Release[] = [
  {
    section: 'work',
    version: 'v2.0',
    current: true,
    title: 'Trainee – Software Engineer',
    org: 'Ones and Zeros Pvt Ltd',
    period: 'Nov 2025 – present',
    summary: 'Full-stack development on government agriculture systems for Sri Lanka and four Pacific island nations.',
    projects: [
      {
        name: 'CROPIX Seed Certification',
        context: 'Department of Agriculture, Sri Lanka',
        description: 'The national seed certification platform, covering the SCS and SPMDC modules.',
        bullets: [
          'Built and fixed features across the SCS and SPMDC modules in a Spring Boot + React codebase',
          'Attended training programmes on the system',
        ],
      },
      {
        name: 'Digital Farmer Registry',
        description:
          'National farmer registry for Tonga, the Cook Islands, the Solomon Islands and Vanuatu, with the FAO (UN). It connects farmers, field officers and ministries through secure registration, offline data collection and reporting.',
        bullets: ['Built and fixed features', 'Took part in UAT sessions with users'],
      },
      {
        name: 'CROPIX Agricultural Data API Gateway',
        description: "The Department of Agriculture's official API gateway for national agricultural data.",
        bullets: [
          'Developed the Public and Registered API pages of the developer portal, with base URLs and documentation cards',
          'Developed sample responses for the public open-data API documentation',
        ],
      },
    ],
  },
  {
    section: 'education',
    version: 'v1.0',
    title: 'BSc. Information Systems',
    org: 'University of Colombo School of Computing',
    period: '2025',
  },
  {
    section: 'education',
    version: 'v0.1',
    title: 'G.C.E. Advanced Level, Physical Science',
    org: 'Ranabima Royal College',
    period: '2020',
  },
]
