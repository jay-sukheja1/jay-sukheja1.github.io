const skillPanels = [
  {
    id: "fullstack",
    title: "Full-Stack Web Engineering",
    subtitle: "Interactive Interfaces & Web Architecture",
    defaultActive: false,
    concepts: [
      "Responsive Web Design",
      "State Management",
      "Single Page Apps (SPA)",
      "Micro-Animations",
      "REST API Integration",
    ],
    skills: [
      { title: "HTML5", icon: "html" },
      { title: "JavaScript (ES6+)", icon: "javascript" },
      { title: "CSS3 & Flexbox/Grid", icon: "css" },
      { title: "React", icon: "react" },
    ],
  },
  {
    id: "backend",
    title: "Back-End Architecture & Microservices",
    subtitle: "Scalable APIs, Multi-Language Logic & Server Engineering",
    defaultActive: false,
    concepts: [
      "RESTful Microservices",
      "JDBC",
      "System Architecture",
      "JSON Protocol Serialization",
    ],
    skills: [
      { title: "Java", icon: "java" },
      { title: "Spring", icon: "spring" },
      { title: "Go (Golang)", icon: "go" },
      { title: "C++", icon: "cpp" },
      { title: "Gradle", icon: "gradle" },
      { title: "C#", icon: "csharp" },
    ],
  },
  {
    id: "cloud",
    title: "Cloud Infrastructure & Database Management",
    subtitle: "Docker Containerization, AWS, GCP & Relational/NoSQL DBs",
    defaultActive: false,
    concepts: [
      "Relational DB Normalization",
      "Real-Time NoSQL Storage",
      "CI/CD Pipelines",
      "Linux & Shell Scripting",
    ],
    skills: [
      { title: "Docker", icon: "docker" },
      { title: "MySQL / Relational SQL", icon: "mysql" },
      { title: "SQLite", icon: "sqlite" },
      { title: "PostGreSQL", icon: "postgres" },
      { title: "MongoDB", icon: "mongodb" },
      { title: "Git & GitHub Workflows", icon: "git" },
    ],
  },
  {
    id: "datascience",
    title: "Data Science, ML & Artificial Intelligence",
    subtitle: "Core Specialization & Analytics",
    defaultActive: true,
    concepts: [
      "Exploratory Data Analysis (EDA)",
      "Predictive Modelling",
      "Generative AI & LLMs",
      "Machine Learning",
      "Statistical Hypothesis Testing",
      "SQL Analytics",
    ],
    skills: [
      { title: "Python", icon: "python" },
      { title: "Scikit Learn", icon: "scikit" },
      { title: "Pandas", icon: "pandas" },
    ],
  },
  {
    id: "core",
    title: "Core CS, UI/UX Design & Leadership",
    subtitle: "Algorithms, Figma Systems & Project Ownership",
    defaultActive: false,
    concepts: [
      "Data Structures & Algorithms",
      "System Design Architecture & Scalability",
      "Figma Wireframing & UI/UX",
      "Git Flow & Team Workflows",
      "Operating System Concepts",
      "Project Planning",
    ],
    skills: [
      { title: "Data Structures & Algorithms", icon: "dsa" },
      { title: "Figma UI/UX Design", icon: "figma" },
      { title: "Git Flow & Collaboration", icon: "gitflow" },
    ],
  },
]

const currentlyItems = [
  {
    title: "Spring Boot Framework",
    sub: "Backend Engineering & REST Microservices",
  },
  {
    title: "React",
    sub: "Full-Stack Web Engineering",
  },
]

// const marqueeSkills = [
//   "React",
//   "TypeScript",
//   "Tailwind CSS",
//   "Spring Boot",
//   "Go",
//   "Python",
//   "PostgreSQL",
//   "MongoDB",
//   "Docker",
//   "AWS",
//   "Figma",
//   "Git",
// ]

export default skillPanels
export { currentlyItems }
