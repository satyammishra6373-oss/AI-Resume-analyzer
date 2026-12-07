export interface SampleResumePreset {
  id: string;
  label: string;
  profileNote: string;
  targetRole: string;
  jobDescription: string;
  resumeText: string;
}

export const SAMPLE_RESUMES: SampleResumePreset[] = [
  {
    id: 'frontend-grad',
    label: 'CS Grad · Frontend',
    profileNote: 'Strong React basics, missing testing & CI/CD',
    targetRole: 'Frontend Developer',
    jobDescription:
      'Seeking a Frontend Developer with React, TypeScript, Tailwind CSS, REST API integration, Jest/Playwright automated testing, accessibility (WCAG), and CI/CD experience.',
    resumeText: `MAYA PATEL
Austin, TX | maya.patel@example.com | github.com/mayapatel

SUMMARY
Recent Computer Science graduate with internship and capstone experience building responsive React and TypeScript web applications.

EDUCATION
B.S. in Computer Science, University of Texas at Austin (May 2026) | GPA: 3.7/4.0
Relevant Coursework: Data Structures, Web Systems, Human-Computer Interaction, Database Management

TECHNICAL SKILLS
Languages: JavaScript (ES6+), TypeScript, HTML5, CSS3, Python, SQL
Frameworks & Tools: React, Next.js, Tailwind CSS, Git, GitHub, Figma, Vite

EXPERIENCE
Frontend Engineering Intern — BrightLoop Labs (May 2025 – Aug 2025)
- Built reusable dashboard components using React, TypeScript, and Tailwind CSS for an internal analytics portal.
- Integrated 6 REST API endpoints and improved page load behavior with lazy route loading.
- Collaborated with 2 UI designers and 3 backend interns in weekly sprint reviews.

PROJECTS
Campus Study Room Finder
- Created a full-stack study room booking web app using React, Express, and PostgreSQL used by 180+ students during finals week.
- Implemented search filters by building, seating capacity, and real-time availability.`,
  },
  {
    id: 'data-analyst',
    label: 'Mid-Level · Data Analyst',
    profileNote: 'Strong SQL & BI, partial Python/cloud',
    targetRole: 'Senior Data Analyst',
    jobDescription:
      'Looking for a Senior Data Analyst skilled in SQL, Python (pandas/numpy), dbt, Tableau or Power BI, A/B testing experimentation, Snowflake/BigQuery, and stakeholder storytelling.',
    resumeText: `DANIEL CHEN
Chicago, IL | d.chen@example.com | linkedin.com/in/danielchen-analytics

PROFESSIONAL SUMMARY
Data Analyst with 3.5 years of experience turning e-commerce transaction and funnel data into actionable dashboards and executive reporting.

EXPERIENCE
Data Analyst — Northstar Retail Group (2023 – Present)
- Maintained 12 Tableau dashboards tracking weekly conversion rate, average order value, and customer churn across 4 product lines.
- Wrote complex PostgreSQL queries to reconcile order attribution data, reducing weekly reporting prep time by 4 hours.
- Partnered with marketing managers to evaluate email campaign lift and regional sales trends.

Junior Reporting Analyst — Metro Logistics (2022 – 2023)
- Automated daily Excel inventory summaries using Power Query and SQL extracts.
- Identified recurring warehouse delay bottlenecks in Midwest hubs.

SKILLS
SQL (PostgreSQL, MySQL), Tableau, Power BI, Microsoft Excel (PivotTables, VLOOKUP), Basic Python, Google Analytics

EDUCATION
B.A. in Economics, University of Illinois (2021)
Google Data Analytics Certificate`,
  },
  {
    id: 'career-switcher-pm',
    label: 'Career Switcher · PM',
    profileNote: 'Operations background pivoting to Product',
    targetRole: 'Associate Product Manager',
    jobDescription:
      'Associate Product Manager needed to own user discovery, PRDs, backlog prioritization, SQL funnel metrics, cross-functional engineering/design collaboration, and feature launches.',
    resumeText: `PRIYA NAIR
Seattle, WA | priya.nair@example.com

PROFILE
Customer Success Team Lead with 4 years of SaaS onboarding and workflow optimization experience transitioning into Product Management.

EXPERIENCE
Customer Success Lead — CloudDesk Software (2023 – Present)
- Led onboarding for 35+ mid-market B2B accounts, gathering recurring feature requests and categorizing friction points for engineering.
- Partnered with product managers to beta-test a self-serve billing workflow, reducing support tickets during renewal season.
- Trained and mentored 4 junior customer success specialists and authored internal help-center playbooks.

Customer Support Specialist — CloudDesk Software (2021 – 2023)
- Resolved 50+ technical and account configuration inquiries per week with a 96% CSAT score.
- Documented bug reproduction steps in Jira and escalated high-severity issues to QA.

SKILLS & TOOLS
Jira, Notion, Miro, HubSpot, Customer Discovery Interviews, User Onboarding, Cross-Functional Communication, Basic Wireframing

EDUCATION
B.B.A. in Marketing, University of Washington (2021)`,
  },
  {
    id: 'weak-backend-draft',
    label: 'Rough Draft · Backend',
    profileNote: 'Unpolished resume needing major ATS & bullet fixes',
    targetRole: 'Backend Software Engineer',
    jobDescription: '',
    resumeText: `JORDAN TAYLOR
jordan.t@example.com

Objective: Looking for a good backend developer job at a growing tech company where I can use my coding skills and learn new things.

Experience:
IT Support & Web Helper, Local Print Shop (2024 - 2025)
- Helped fix computers and updated the company website sometimes.
- Worked on a small database for tracking customer print orders.
- Helped coworkers when software crashed.

Freelance Coding (2023 - 2024)
- Made a few simple websites for friends.
- Learned Node.js and Express on my own.

Skills:
Java, Python, Node.js, HTML, CSS, MySQL, hard worker, fast learner, team player

Education:
Associate Degree in Information Technology (2024)`,
  },
];
