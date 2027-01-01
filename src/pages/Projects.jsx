import { motion } from "framer-motion"
import { Link } from "react-router-dom"
import projectsData from "../data/projects.jsx"
import { currentlyItems } from "../data/skills.jsx"
import NavPill from "../components/common/NavPill"
import TiltCard from "../components/common/TiltCard"

export default function Projects() {
  return (
    <div className="work-upper-container">
      {/* Nav */}
      <nav className="nav">
        <Link to="/" className="nav-logo">
          Jay
        </Link>
        <NavPill />
      </nav>

      {/* ── PAGE HERO ── */}
      <section className="page-hero dot-grid-container">
        <div className="dot-grid-bg" />
        <h1 className="page-hero-title">
          Welcome to my realm of{" "}
          <span className="special-words">awesome</span> creations!
        </h1>
      </section>

      {/* ── CURRENTLY ── */}
      <section className="currently">
        <div className="currently-header">
          <h2 className="currently-title">Currently</h2>
          <p className="currently-desc">
            A glimpse into what keeps me occupied — whether it&apos;s building,
            learning, or exploring.
          </p>
        </div>
        <div className="currently-list">
          <div className="currently-row">
            <div className="currently-right">
              {currentlyItems.map((item, i) => (
                <motion.div
                  key={item.title}
                  className="currently-item"
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.45, delay: i * 0.08 }}
                >
                  <h3 className="currently-item-title">{item.title}</h3>
                  <p className="currently-item-sub">{item.sub}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── PROJECTS ── */}
      <section className="works-section dot-grid-container">
        <div className="works-header">
          <h2 className="works-title">Featured Projects</h2>
          <p className="works-desc">
            A collection of my work — from full-stack applications to smaller
            experiments.
          </p>
        </div>

        <div className="projects-grid">
          {projectsData.map((project) => (
            <TiltCard
              key={project.id}
              title={project.title}
              desc={project.desc}
              descMore={project.descMore}
              tag={project.tag}
              stack={project.stack}
              image={project.image}
              icon={project.icon}
              href={project.link}
              coDevelopedWith={project.coDevelopedWith}
            />
          ))}
        </div>
      </section>
    </div>
  )
}
