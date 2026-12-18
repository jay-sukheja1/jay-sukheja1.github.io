import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import skillPanelsData from "../data/skills.jsx"
import NavPill from "../components/common/NavPill"
import SKILL_ICONS from "../components/common/SkillIcons"

export default function Skills() {
  const defaultPanel =
    skillPanelsData.find((p) => p.defaultActive)?.id || skillPanelsData[0].id
  const [activePanel, setActivePanel] = useState(defaultPanel)
  const [canHover, setCanHover] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia("(hover: hover) and (pointer: fine)")
    const update = () => {
      setCanHover(mq.matches && window.innerWidth > 768)
    }
    update()
    mq.addEventListener("change", update)
    window.addEventListener("resize", update)
    return () => {
      mq.removeEventListener("change", update)
      window.removeEventListener("resize", update)
    }
  }, [])

  const handleHeaderClick = (e, panelId) => {
    if (e.target.closest("a, button") && !e.target.closest(".panel-arrow")) {
      return
    }
    if (canHover) {
      setActivePanel(panelId)
    } else {
      setActivePanel((prev) => (prev === panelId ? null : panelId))
    }
  }

  return (
    <>
      {/* Nav */}
      <nav className="nav">
        <Link to="/" className="nav-logo">
          Jay
        </Link>
        <NavPill />
      </nav>

      {/* ── SKILLS HERO ── */}
      <section className="skills-hero dot-grid-container">
        <div className="dot-grid-bg" />
        <h1 className="skills-hero-title">Skills that fuel my</h1>
        <h1 id="passion">passion</h1>
      </section>

      {/* ── INTERACTIVE CATEGORY ACCORDION SKILLS SECTION ── */}
      <section className="skills-section" id="skillsAccordionSection">
        <div className="skills-accordion-container">
          {skillPanelsData.map((panel) => {
            const isActive = activePanel === panel.id
            return (
              <div
                key={panel.id}
                className={`accordion-panel ${isActive ? "active" : ""}`}
                onMouseEnter={() => {
                  if (canHover) setActivePanel(panel.id)
                }}
              >
                <div
                  className="accordion-header"
                  onClick={(e) => handleHeaderClick(e, panel.id)}
                >
                  <div className="panel-header-left">
                    <span className="panel-index">#</span>
                    <div className="panel-title-group">
                      <h3>{panel.title}</h3>
                      <p>{panel.subtitle}</p>
                    </div>
                  </div>
                  <div className="panel-header-right">
                    <div className="panel-arrow">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M6 9l6 6 6-6" />
                      </svg>
                    </div>
                  </div>
                </div>

                <div className="accordion-content">
                  <div className="accordion-body-inner">
                    <div className="accordion-left-col">
                      <div className="accordion-concept-pills">
                        {panel.concepts.map((concept) => (
                          <span key={concept} className="concept-pill">
                            {concept}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="accordion-right-col">
                      <div className="accordion-skills-grid">
                        {panel.skills.map((skill) => {
                          const Icon =
                            SKILL_ICONS[skill.icon.toLowerCase()] ||
                            SKILL_ICONS.html
                          return (
                            <div
                              key={skill.title}
                              className="skill-card-item"
                              title={skill.title}
                            >
                              {Icon}
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </section>
    </>
  )
}
