import { Link, useLocation } from "react-router-dom"

export default function NavPill() {
  const { pathname } = useLocation()
  const isHome = pathname === "/" || pathname === "/index.html"
  const isProjects = pathname === "/projects" || pathname === "/projects.html"
  const isSkills = pathname === "/skills" || pathname === "/skills.html"

  return (
    <div className="nav-pill">
      <Link
        to="/"
        className={`nav-pill-btn ${isHome ? "active" : ""}`}
        aria-label="Home"
        id="pill-home"
        title="Home"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke={isHome ? "#000" : "#fff"}
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
          <polyline points="9 22 9 12 15 12 15 22" />
        </svg>
      </Link>

      <Link
        to="/projects"
        className={`nav-pill-btn ${isProjects ? "active" : ""}`}
        aria-label="Work"
        id="pill-work"
        title="Projects"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill={isProjects ? "#000" : "#fff"}
        >
          <path d="M20 6h-4V4c0-1.11-.89-2-2-2h-4c-1.11 0-2 .89-2 2v2H2c-1.11 0-2 .89-2 2v11c0 1.11.89 2 2 2h20c1.11 0 2-.89 2-2V8c0-1.11-.89-2-2-2zM10 4h4v2h-4V4zm12 15H2V8h20v11z" />
        </svg>
      </Link>

      <Link
        to="/skills"
        className={`nav-pill-btn ${isSkills ? "active" : ""}`}
        aria-label="Skills"
        id="pill-skills"
        title="Skills"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill={isSkills ? "#000" : "#fff"}
        >
          <path d="M12 2C7.58 2 4 5.58 4 10c0 2.21.89 4.21 2.34 5.66L4 22l8-2 8 2-2.34-6.34C19.11 14.21 20 12.21 20 10c0-4.42-3.58-8-8-8zm0 13c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5z" />
        </svg>
      </Link>
    </div>
  )
}
