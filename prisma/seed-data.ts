/**
 * Original placeholder catalogue used by `npm run db:seed`.
 */

export interface SeedCourse {
  slug: string;
  title: string;
  subtitle: string;
  level: "BEGINNER" | "INTERMEDIATE" | "ADVANCED";
  isFree?: boolean;
  isFeatured?: boolean;
  instructor: string;
  outcomes: string[];
  snippet?: { lang: string; code: string };
  modules: { title: string; lessons: string[] }[];
}

export interface SeedCategory {
  slug: string;
  name: string;
  description: string;
  icon: string;
  courses: SeedCourse[];
}

export const CATALOGUE: SeedCategory[] = [
  {
    slug: "web-development",
    name: "Web Development",
    description: "Build fast, accessible websites and web apps with HTML, CSS, JavaScript, React and Next.js.",
    icon: "code-xml",
    courses: [
      {
        slug: "html-css-foundations",
        title: "HTML & CSS Foundations",
        subtitle: "Write semantic, accessible markup and modern, responsive layouts from scratch.",
        level: "BEGINNER",
        isFree: true,
        isFeatured: true,
        instructor: "Amelia Clarke",
        outcomes: [
          "Structure pages with semantic HTML5 elements",
          "Style layouts with Flexbox and CSS Grid",
          "Build responsive designs that work on any screen",
          "Apply accessibility best practice from day one",
        ],
        snippet: {
          lang: "html",
          code: `<main>\n  <article class="card">\n    <h2>Hello, web!</h2>\n    <p>Semantic HTML gives your content meaning.</p>\n  </article>\n</main>`,
        },
        modules: [
          { title: "Getting started with HTML", lessons: ["How the web works", "Your first HTML page", "Semantic elements that matter"] },
          { title: "Styling with CSS", lessons: ["Selectors and the cascade", "The box model", "Colour, type and spacing"] },
          { title: "Modern layouts", lessons: ["Flexbox in practice", "CSS Grid layouts", "Responsive design with media queries"] },
        ],
      },
      {
        slug: "modern-javascript-essentials",
        title: "Modern JavaScript Essentials",
        subtitle: "Master the language of the web — from variables to async/await and modules.",
        level: "BEGINNER",
        isFeatured: true,
        instructor: "Daniel Okafor",
        outcomes: [
          "Write clean ES2024+ JavaScript",
          "Work confidently with arrays, objects and functions",
          "Handle asynchronous code with promises and async/await",
          "Manipulate the DOM and respond to events",
        ],
        snippet: {
          lang: "js",
          code: `const courses = await fetch("/api/courses").then((r) => r.json());\nconst free = courses.filter((c) => c.isFree);\nconsole.log(\`\${free.length} free courses\`);`,
        },
        modules: [
          { title: "Language fundamentals", lessons: ["Values, variables and types", "Functions and scope", "Arrays and objects"] },
          { title: "Working in the browser", lessons: ["The DOM explained", "Events and interactivity", "Forms and validation"] },
          { title: "Asynchronous JavaScript", lessons: ["Promises", "async and await", "Fetching data from APIs"] },
        ],
      },
      {
        slug: "react-nextjs-production-apps",
        title: "React & Next.js: Building Production Apps",
        subtitle: "Ship full-stack React applications with the Next.js App Router, Server Components and Server Actions.",
        level: "INTERMEDIATE",
        isFeatured: true,
        instructor: "Priya Natarajan",
        outcomes: [
          "Think in components and manage state effectively",
          "Use Server Components and Server Actions",
          "Implement authentication and data access layers",
          "Deploy and monitor a production Next.js app",
        ],
        snippet: {
          lang: "tsx",
          code: `export default async function Page() {\n  const courses = await getCourses();\n  return <CourseGrid courses={courses} />;\n}`,
        },
        modules: [
          { title: "React fundamentals", lessons: ["Components and props", "State and effects", "Composition patterns"] },
          { title: "The Next.js App Router", lessons: ["Routing and layouts", "Server Components", "Server Actions and forms"] },
          { title: "Going to production", lessons: ["Authentication patterns", "Caching and performance", "Deployment checklist"] },
        ],
      },
      {
        slug: "tailwind-css-design-systems",
        title: "Tailwind CSS Design Systems",
        subtitle: "Create consistent, themeable interfaces with Tailwind CSS v4 design tokens.",
        level: "INTERMEDIATE",
        instructor: "Amelia Clarke",
        outcomes: [
          "Configure design tokens with @theme",
          "Build reusable component patterns",
          "Support dark mode and theming",
          "Keep large codebases consistent",
        ],
        snippet: { lang: "css", code: `@theme {\n  --color-brand-600: #5446e8;\n  --font-display: "Plus Jakarta Sans", sans-serif;\n}` },
        modules: [
          { title: "Utility-first thinking", lessons: ["Why utility classes scale", "Responsive and state variants"] },
          { title: "Design tokens", lessons: ["Colours, type and spacing tokens", "Dark mode strategies", "Documenting your system"] },
        ],
      },
    ],
  },
  {
    slug: "programming",
    name: "Programming",
    description: "Learn to think like a programmer with Python, Java, SQL and computer science fundamentals.",
    icon: "terminal",
    courses: [
      {
        slug: "python-for-absolute-beginners",
        title: "Python for Absolute Beginners",
        subtitle: "Go from zero to writing useful Python programs — no experience required.",
        level: "BEGINNER",
        isFree: true,
        isFeatured: true,
        instructor: "Oliver Bennett",
        outcomes: [
          "Write and run Python scripts",
          "Use variables, loops and conditionals",
          "Organise code into functions and modules",
          "Read and write files",
        ],
        snippet: { lang: "python", code: `def greet(name: str) -> str:\n    return f"Hello, {name}!"\n\nprint(greet("student"))` },
        modules: [
          { title: "First steps", lessons: ["Installing Python", "Your first program", "Variables and data types"] },
          { title: "Control flow", lessons: ["Making decisions with if", "Loops", "Functions"] },
          { title: "Working with data", lessons: ["Lists and dictionaries", "Reading and writing files", "Mini project: study planner"] },
        ],
      },
      {
        slug: "object-oriented-java",
        title: "Object-Oriented Programming in Java",
        subtitle: "Classes, interfaces, inheritance and testing — the OOP skills employers expect.",
        level: "INTERMEDIATE",
        instructor: "Hannah Lewis",
        outcomes: [
          "Model problems with classes and objects",
          "Apply encapsulation, inheritance and polymorphism",
          "Use collections and generics",
          "Write unit tests with JUnit",
        ],
        snippet: {
          lang: "java",
          code: `public record Student(int number, String name) {\n  public Student {\n    if (number < 400000) throw new IllegalArgumentException();\n  }\n}`,
        },
        modules: [
          { title: "Classes and objects", lessons: ["Thinking in objects", "Constructors and encapsulation", "Records"] },
          { title: "Inheritance and interfaces", lessons: ["Inheritance", "Interfaces and polymorphism", "Abstract classes"] },
          { title: "Professional Java", lessons: ["Collections and generics", "Exceptions", "Testing with JUnit"] },
        ],
      },
      {
        slug: "data-structures-algorithms",
        title: "Data Structures & Algorithms",
        subtitle: "Big-O, sorting, searching, trees and graphs — explained clearly with practical examples.",
        level: "ADVANCED",
        instructor: "Oliver Bennett",
        outcomes: [
          "Analyse complexity with Big-O notation",
          "Implement core data structures",
          "Choose the right algorithm for the job",
          "Prepare for technical interviews",
        ],
        modules: [
          { title: "Foundations", lessons: ["Complexity and Big-O", "Arrays and linked lists", "Stacks and queues"] },
          { title: "Sorting and searching", lessons: ["Binary search", "Merge sort and quicksort"] },
          { title: "Trees and graphs", lessons: ["Binary search trees", "Graph traversal", "Shortest paths"] },
        ],
      },
      {
        slug: "sql-relational-databases",
        title: "SQL & Relational Databases",
        subtitle: "Design schemas and write powerful queries with PostgreSQL and MySQL.",
        level: "INTERMEDIATE",
        instructor: "Hannah Lewis",
        outcomes: [
          "Design normalised relational schemas",
          "Write joins, aggregates and subqueries",
          "Use indexes and transactions",
          "Connect databases to web applications",
        ],
        snippet: {
          lang: "sql",
          code: `SELECT c.title, COUNT(e.id) AS students\nFROM course c\nLEFT JOIN enrolment e ON e.course_id = c.id\nGROUP BY c.title\nORDER BY students DESC;`,
        },
        modules: [
          { title: "Relational thinking", lessons: ["Tables, keys and relationships", "Normalisation"] },
          { title: "Querying", lessons: ["SELECT and filtering", "Joins", "Aggregates and grouping"] },
          { title: "In production", lessons: ["Indexes and performance", "Transactions and constraints"] },
        ],
      },
    ],
  },
  {
    slug: "data-and-ai",
    name: "Data & AI",
    description: "Turn data into insight and build intelligent products with machine learning and AI APIs.",
    icon: "brain-circuit",
    courses: [
      {
        slug: "data-analysis-with-python",
        title: "Introduction to Data Analysis with Python",
        subtitle: "Clean, explore and visualise real datasets with pandas and matplotlib.",
        level: "BEGINNER",
        instructor: "Sofia Romano",
        outcomes: [
          "Load and clean data with pandas",
          "Explore data with summary statistics",
          "Create clear, honest charts",
          "Communicate findings to stakeholders",
        ],
        snippet: { lang: "python", code: `import pandas as pd\n\ndf = pd.read_csv("enrolments.csv")\nprint(df.groupby("category")["students"].sum())` },
        modules: [
          { title: "Data wrangling", lessons: ["Loading data", "Cleaning messy data", "Reshaping tables"] },
          { title: "Exploration and visualisation", lessons: ["Descriptive statistics", "Charts that communicate", "Telling a data story"] },
        ],
      },
      {
        slug: "practical-machine-learning",
        title: "Practical Machine Learning",
        subtitle: "Train, evaluate and deploy machine learning models with scikit-learn.",
        level: "INTERMEDIATE",
        isFeatured: true,
        instructor: "Sofia Romano",
        outcomes: [
          "Frame problems as supervised or unsupervised learning",
          "Train and evaluate models properly",
          "Avoid overfitting and data leakage",
          "Deploy a model behind an API",
        ],
        modules: [
          { title: "Machine learning basics", lessons: ["What is machine learning?", "Train/test splits", "Your first model"] },
          { title: "Better models", lessons: ["Feature engineering", "Cross-validation", "Evaluating classifiers"] },
          { title: "Shipping models", lessons: ["Model persistence", "Serving predictions", "Monitoring drift"] },
        ],
      },
      {
        slug: "ai-apis-and-automation",
        title: "Building with AI APIs & Automation Workflows",
        subtitle: "Combine large language models with no-code and low-code workflows to automate real tasks.",
        level: "INTERMEDIATE",
        isFree: true,
        instructor: "Marcus Reid",
        outcomes: [
          "Call AI model APIs safely and efficiently",
          "Design prompts that produce reliable output",
          "Automate multi-step workflows with webhooks",
          "Evaluate and monitor AI features",
        ],
        snippet: {
          lang: "ts",
          code: `const res = await fetch(WEBHOOK_URL, {\n  method: "POST",\n  headers: { "Content-Type": "application/json" },\n  body: JSON.stringify({ event: "student.registered", studentNumber }),\n});`,
        },
        modules: [
          { title: "AI fundamentals", lessons: ["How language models work", "Prompting techniques", "Structured outputs"] },
          { title: "Automation workflows", lessons: ["Triggers, webhooks and schedules", "Chaining steps together", "Error handling and retries"] },
        ],
      },
    ],
  },
  {
    slug: "networking-and-cyber-security",
    name: "Networking & Cyber Security",
    description: "Understand how networks work and how to keep systems, data and people safe.",
    icon: "network",
    courses: [
      {
        slug: "networking-fundamentals",
        title: "Networking Fundamentals",
        subtitle: "IP addressing, subnetting, switching and routing — with hands-on simulator labs.",
        level: "BEGINNER",
        isFree: true,
        instructor: "James Whitfield",
        outcomes: [
          "Explain the OSI and TCP/IP models",
          "Calculate subnets with confidence",
          "Configure switches, VLANs and routers in a simulator",
          "Troubleshoot common connectivity issues",
        ],
        snippet: {
          lang: "text",
          code: `Router> enable\nRouter# configure terminal\nRouter(config)# interface g0/0\nRouter(config-if)# ip address 192.168.10.1 255.255.255.0\nRouter(config-if)# no shutdown`,
        },
        modules: [
          { title: "How networks work", lessons: ["The OSI and TCP/IP models", "Ethernet and MAC addresses", "IPv4 addressing"] },
          { title: "Subnetting", lessons: ["Subnet masks explained", "Subnetting step by step", "Introduction to IPv6"] },
          { title: "Switching and routing labs", lessons: ["Configuring a switch", "VLANs", "Static routing"] },
        ],
      },
      {
        slug: "cyber-security-essentials",
        title: "Cyber Security Essentials",
        subtitle: "Threats, defences and secure habits for individuals and organisations.",
        level: "BEGINNER",
        instructor: "James Whitfield",
        outcomes: [
          "Recognise common attacks such as phishing and malware",
          "Apply the principle of least privilege",
          "Secure web applications against the OWASP Top 10",
          "Respond calmly to security incidents",
        ],
        modules: [
          { title: "The threat landscape", lessons: ["Who attacks and why", "Phishing and social engineering", "Malware and ransomware"] },
          { title: "Defending systems", lessons: ["Passwords, MFA and passkeys", "Patching and hardening", "Web application security"] },
        ],
      },
    ],
  },
  {
    slug: "cloud-and-devops",
    name: "Cloud & DevOps",
    description: "Version control, containers, CI/CD and cloud deployment for modern engineering teams.",
    icon: "cloud",
    courses: [
      {
        slug: "git-and-github-for-teams",
        title: "Git & GitHub for Teams",
        subtitle: "Branch, review and collaborate confidently with Git and pull requests.",
        level: "BEGINNER",
        isFree: true,
        instructor: "Ravi Sharma",
        outcomes: [
          "Track changes with commits and branches",
          "Resolve merge conflicts calmly",
          "Collaborate through pull requests and reviews",
          "Automate checks with GitHub Actions",
        ],
        snippet: { lang: "bash", code: `git switch -c feature/student-dashboard\ngit add .\ngit commit -m "Add student dashboard"\ngit push -u origin feature/student-dashboard` },
        modules: [
          { title: "Git essentials", lessons: ["Repositories and commits", "Branching and merging", "Undoing mistakes"] },
          { title: "Collaborating", lessons: ["Remotes and pushing", "Pull requests and code review", "Intro to GitHub Actions"] },
        ],
      },
      {
        slug: "docker-and-deployment-pipelines",
        title: "Docker & Deployment Pipelines",
        subtitle: "Containerise applications and ship them automatically with CI/CD.",
        level: "INTERMEDIATE",
        instructor: "Ravi Sharma",
        outcomes: [
          "Write efficient Dockerfiles",
          "Run multi-service apps with Docker Compose",
          "Build CI/CD pipelines",
          "Deploy to the cloud with zero downtime",
        ],
        snippet: { lang: "dockerfile", code: `FROM node:22-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci\nCOPY . .\nRUN npm run build\nCMD ["npm", "start"]` },
        modules: [
          { title: "Containers", lessons: ["Why containers?", "Writing a Dockerfile", "Docker Compose"] },
          { title: "Pipelines", lessons: ["Continuous integration", "Continuous delivery", "Observability basics"] },
        ],
      },
    ],
  },
  {
    slug: "design-and-ux",
    name: "Design & UX",
    description: "Design intuitive, inclusive digital products that people love to use.",
    icon: "palette",
    courses: [
      {
        slug: "ux-design-principles",
        title: "UX Design Principles",
        subtitle: "Research, wireframe and test interfaces that solve real problems.",
        level: "BEGINNER",
        instructor: "Chloe Martin",
        outcomes: [
          "Plan and run lightweight user research",
          "Turn insights into user journeys and wireframes",
          "Prototype and usability-test designs",
          "Communicate design decisions",
        ],
        modules: [
          { title: "Understanding users", lessons: ["What is UX?", "User interviews", "Personas and journeys"] },
          { title: "Designing solutions", lessons: ["Information architecture", "Wireframing", "Usability testing"] },
        ],
      },
      {
        slug: "accessible-web-design-wcag",
        title: "Accessible Web Design (WCAG 2.2)",
        subtitle: "Build inclusive experiences that meet WCAG 2.2 AA and UK public-sector standards.",
        level: "INTERMEDIATE",
        isFeatured: true,
        instructor: "Chloe Martin",
        outcomes: [
          "Understand the four WCAG principles",
          "Design accessible colour, type and focus states",
          "Build keyboard- and screen-reader-friendly components",
          "Audit and fix real accessibility issues",
        ],
        snippet: {
          lang: "html",
          code: `<button aria-expanded="false" aria-controls="menu">\n  Courses\n</button>\n<div id="menu" hidden>…</div>`,
        },
        modules: [
          { title: "Accessibility foundations", lessons: ["Why accessibility matters", "WCAG 2.2 explained", "Assistive technologies"] },
          { title: "Accessible components", lessons: ["Colour and contrast", "Keyboard and focus", "Forms and error messages"] },
          { title: "Testing", lessons: ["Automated testing tools", "Manual screen reader testing"] },
        ],
      },
    ],
  },
  {
    slug: "photography-and-video",
    name: "Photography & Video",
    description: "Capture stunning images and footage — from camera basics to aerial cinematography.",
    icon: "camera",
    courses: [
      {
        slug: "digital-photography-masterclass",
        title: "Digital Photography Masterclass",
        subtitle: "Exposure, composition and editing — take control of your camera.",
        level: "BEGINNER",
        instructor: "Isabella Grant",
        outcomes: [
          "Master aperture, shutter speed and ISO",
          "Compose striking images",
          "Shoot in challenging light",
          "Edit RAW files with a professional workflow",
        ],
        modules: [
          { title: "Camera fundamentals", lessons: ["The exposure triangle", "Focus and depth of field", "Shooting modes"] },
          { title: "Creative photography", lessons: ["Composition rules (and breaking them)", "Working with natural light", "Editing RAW photos"] },
        ],
      },
      {
        slug: "aerial-filmmaking-with-drones",
        title: "Aerial Filmmaking with Drones",
        subtitle: "Fly safely and legally in the UK and capture cinematic aerial footage.",
        level: "BEGINNER",
        isFree: true,
        isFeatured: true,
        instructor: "Isabella Grant",
        outcomes: [
          "Understand UK drone rules and registration",
          "Plan safe, legal flights",
          "Fly smooth cinematic camera moves",
          "Edit and colour-grade aerial footage",
        ],
        modules: [
          { title: "Flying safely", lessons: ["UK drone regulations", "Pre-flight checks", "Weather and airspace"] },
          { title: "Cinematic techniques", lessons: ["Camera settings for video", "Signature aerial shots", "Editing your first aerial film"] },
        ],
      },
    ],
  },
  {
    slug: "business-and-productivity",
    name: "Business & Productivity",
    description: "Study smarter, work better and build a career you love.",
    icon: "briefcase",
    courses: [
      {
        slug: "productivity-systems-for-students",
        title: "Productivity Systems for Students",
        subtitle: "Evidence-based techniques to plan, focus and remember more.",
        level: "BEGINNER",
        instructor: "Grace Holloway",
        outcomes: [
          "Plan your week with time-blocking",
          "Use active recall and spaced repetition",
          "Beat procrastination",
          "Balance study, work and life",
        ],
        modules: [
          { title: "Planning", lessons: ["Setting meaningful goals", "Time-blocking your week"] },
          { title: "Learning how to learn", lessons: ["Active recall", "Spaced repetition", "Deep work sessions"] },
        ],
      },
      {
        slug: "freelancing-as-a-web-developer",
        title: "Freelancing as a Web Developer",
        subtitle: "Win clients, price projects and run a sustainable freelance business in the UK.",
        level: "INTERMEDIATE",
        instructor: "Grace Holloway",
        outcomes: [
          "Position yourself and build a portfolio",
          "Price projects with confidence",
          "Write proposals and contracts",
          "Handle UK tax and admin basics",
        ],
        modules: [
          { title: "Getting started", lessons: ["Finding your niche", "Building a portfolio that sells"] },
          { title: "Running the business", lessons: ["Pricing and proposals", "Contracts and scope", "Tax, invoicing and admin"] },
        ],
      },
    ],
  },
];
