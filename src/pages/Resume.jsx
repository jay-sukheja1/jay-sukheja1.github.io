import { Fragment, useState } from "react"
import { Link } from "react-router-dom"
import resumeData from "../data/resume.jsx"
import {CURRENT_YEAR} from "../components/common/BottomBar.jsx";


export const SkillDot = () => (
  <svg
    className="skill-dot"
    width="10"
    height="10"
    viewBox="0 0 10 10"
    aria-hidden="true"
  >
    <circle cx="5" cy="5" r="3.5" fill="#78A4CB" />
  </svg>
)

const CopyIcon = () => (
  <svg
    className="copy-icon"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </svg>
)

const ArrowUpRightIcon = () => (
  <svg
    viewBox="0 0 24 24"
    width="14"
    height="14"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M7 17L17 7M7 7h10v10" />
  </svg>
)

export default function Resume() {
  const [copiedKey, setCopiedKey] = useState(null)

  const handleCopy = async (text) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopiedKey(text)
      setTimeout(() => {
        setCopiedKey((prev) => (prev === text ? null : prev))
      }, 2000)
    } catch (err) {
      console.error("Clipboard copy failed:", err)
    }
  }

  const scrollToContact = (e) => {
    e.preventDefault()
    const contactSection = document.getElementById("contact")
    if (contactSection) {
      contactSection.scrollIntoView({ behavior: "smooth" })
    }
  }

  const scrollToHero = (e) => {
    e.preventDefault()
    const heroSection = document.getElementById("hero")
    if (heroSection) {
      heroSection.scrollIntoView({ behavior: "smooth" })
    }
  }

  const skillGroups = [
    { title: "Languages", items: resumeData.resumeSkills.languages },
    { title: "Frameworks", items: resumeData.resumeSkills.frameworks },
    { title: "Tools", items: resumeData.resumeSkills.tools },
  ]

  return (
    <>
      {/* ── FIXED TOP BAR ── */}
      <header className="top-nav" id="topNav">
        <div className="top-nav-inner">
          <a href="#hero" onClick={scrollToHero} className="nav-brand">
            Resume
          </a>

          <nav className="nav-actions" aria-label="Quick links">
            <button
              type="button"
              onClick={() => window.print()}
              className="nav-icon-link"
              title="Download / Print CV"
              aria-label="Download or Print CV"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
            </button>

            <Link
              to="/"
              className="nav-icon-link"
              title="View Main Portfolio"
              aria-label="View Main Portfolio"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
                <polyline points="15 3 21 3 21 9" />
                <line x1="10" y1="14" x2="21" y2="3" />
              </svg>
            </Link>
          </nav>
        </div>
      </header>

      <main className="page-container">
        {/* ── HERO SECTION ── */}
        <section className="hero-section" id="hero">
          <h1 className="hero-title">Jay Sukheja</h1>
          <hr className="hero-rule" aria-hidden="true" />
          <div className="hero-badges">
            <div className="contact-lead-wrap">
              <div className="contact-status-badges">
                <span className="contact-status-badge location">
                  <svg
                    viewBox="0 0 24 24"
                    width="14"
                    height="14"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  {resumeData.contactInfo.location}
                </span>
              </div>
            </div>
            <a
              href="#contact"
              onClick={scrollToContact}
              className="hero-badge badge-available"
              title="Scroll to Contact section"
              aria-label="Open to Internships - Jump to Contact section"
            >
              <span className="pulse-dot" aria-hidden="true" />
              Open to Internships
            </a>
          </div>
          <div className="hero-portrait-wrap">
            <img
              src="/resources/resume-picture.webp"
              alt="Portrait of Jay Sukheja"
              className="hero-portrait-blob"
            />
          </div>
        </section>

        {/* ── ABOUT SECTION ── */}
        <section className="portfolio-section about-section" id="about">
          <h2 className="section-title">About</h2>
          <div className="about-content">
            <p className="about-text">
              Computer Science student interested in building digital products at
              the intersection of technology and design. Passionate about
              software development, data and creating thoughtful user
              experiences.
            </p>
          </div>
        </section>

        {/* ── EXPERIENCE SECTION ── */}
        <section
          className="portfolio-section experience-section"
          id="experience"
        >
          <h2 className="section-title">Experience</h2>
          <div className="timeline-list">
            {resumeData.experience.map((exp, i) => (
              <article key={i} className="timeline-entry">
                <div className="timeline-date-col">
                  <span className="timeline-date">{exp.date}</span>
                </div>
                <div className="timeline-spine-col" aria-hidden="true">
                  <div className="timeline-node" />
                  <div className="timeline-line" />
                </div>
                <div className="timeline-details-col">
                  <h3 className="timeline-role">{exp.role}</h3>
                  <p className="timeline-org">
                    {exp.orgLink ? (
                      <a
                        className="company"
                        href={exp.orgLink}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {exp.org}
                      </a>
                    ) : (
                      exp.org
                    )}
                  </p>
                  <p className="timeline-desc">
                    {exp.lines.map((line, li) => (
                      <Fragment key={li}>
                        {line}
                        {li < exp.lines.length - 1 && <br />}
                      </Fragment>
                    ))}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* ── EDUCATION SECTION ── */}
        <section
          className="portfolio-section education-section"
          id="education"
        >
          <h2 className="section-title">Education</h2>
          <div className="timeline-list">
            {resumeData.education.map((edu, i) => (
              <article key={i} className="timeline-entry">
                <div className="timeline-date-col">
                  <span className="timeline-date">{edu.date}</span>
                </div>
                <div className="timeline-spine-col" aria-hidden="true">
                  <div className="timeline-node" />
                  <div className="timeline-line" />
                </div>
                <div className="timeline-details-col">
                  <h3 className="timeline-role">{edu.role}</h3>
                  <p className="timeline-org">
                    <a
                      className="company"
                      href={edu.orgLink}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {edu.org}
                    </a>
                  </p>
                  <p className="timeline-desc">{edu.desc}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        {/* ── SKILLS SECTION ── */}
        <section className="portfolio-section skills-section" id="skills">
          <h2 className="section-title">Skills</h2>
          <div className="skills-container">
            {skillGroups.map((group) => (
              <div key={group.title} className="skills-group">
                <h3 className="skills-group-title">{group.title}</h3>
                <p className="skills-inline-list">
                  {group.items.map((skill, idx) => (
                    <Fragment key={skill}>
                      <span className="skill-tag">{skill}</span>
                      {idx < group.items.length - 1 && <SkillDot />}
                    </Fragment>
                  ))}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ── CONTACT SECTION & FOOTER ── */}
        <section className="portfolio-section contact-section" id="contact">
          <h2 className="section-title">Contact</h2>

          <div className="contact-content-wrap">
            <div className="contact-list">
              {/* Email */}
              <div className="contact-group">
                <h3 className="contact-group-title">Email</h3>
                <div className="contact-row">
                  <a
                    href={`mailto:${resumeData.contactInfo.email}`}
                    className="contact-value"
                    title={`Send email to ${resumeData.contactInfo.email}`}
                  >
                    {resumeData.contactInfo.email}
                  </a>
                  <div className="contact-actions">
                    <a
                      href={`mailto:${resumeData.contactInfo.email}?subject=Hello%20Jay%20-%20From%20Resume`}
                      className="contact-action-btn primary"
                      title="Send Email"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <line x1="22" y1="2" x2="11" y2="13" />
                        <polygon points="22 2 15 22 11 13 2 9 22 2" />
                      </svg>
                      <span>Email</span>
                    </a>
                    <button
                      type="button"
                      className={`contact-action-btn copy-btn ${
                        copiedKey === resumeData.contactInfo.email ? "copied" : ""
                      }`}
                      onClick={() => handleCopy(resumeData.contactInfo.email)}
                      title="Copy email address"
                      aria-label="Copy email address"
                    >
                      <CopyIcon />
                      <span className="copy-text">
                        {copiedKey === resumeData.contactInfo.email
                          ? "Copied! ✓"
                          : "Copy"}
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Phone & WhatsApp */}
              <div className="contact-group">
                <h3 className="contact-group-title">Phone &amp; WhatsApp</h3>
                <div className="contact-row">
                  <a
                    href={`tel:${resumeData.contactInfo.phoneLink}`}
                    className="contact-value"
                  >
                    {resumeData.contactInfo.phone}
                  </a>
                  <div className="contact-actions">
                    <a
                      href={`https://wa.me/${resumeData.contactInfo.phoneLink.replace("+", "")}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="contact-action-btn whatsapp"
                      title="Chat on WhatsApp"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
                      </svg>
                      <span>Chat</span>
                    </a>
                    <button
                      type="button"
                      className={`contact-action-btn copy-btn ${
                        copiedKey === resumeData.contactInfo.phoneLink
                          ? "copied"
                          : ""
                      }`}
                      onClick={() =>
                        handleCopy(resumeData.contactInfo.phoneLink)
                      }
                      title="Copy phone number"
                      aria-label="Copy phone number"
                    >
                      <CopyIcon />
                      <span className="copy-text">
                        {copiedKey === resumeData.contactInfo.phoneLink
                          ? "Copied! ✓"
                          : "Copy"}
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {/* LinkedIn */}
              <div className="contact-group">
                <h3 className="contact-group-title">LinkedIn</h3>
                <div className="contact-row">
                  <a
                    href={resumeData.contactInfo.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="contact-value"
                  >
                    in/jay-sukheja
                  </a>
                  <div className="contact-actions">
                    <a
                      href={resumeData.contactInfo.linkedin}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="contact-action-btn linkedin"
                    >
                      <span id="linkedin-connect">Connect</span>
                      <ArrowUpRightIcon />
                    </a>
                  </div>
                </div>
              </div>

              {/* GitHub */}
              <div className="contact-group">
                <h3 className="contact-group-title">GitHub</h3>
                <div className="contact-row">
                  <a
                    href={resumeData.contactInfo.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="contact-value"
                  >
                    @jay-sukheja1
                  </a>
                  <div className="contact-actions">
                    <a
                      href={resumeData.contactInfo.github}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="contact-action-btn github"
                    >
                      <span>Repositories</span>
                      <ArrowUpRightIcon />
                    </a>
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Action / CTA Callout */}
            <div className="contact-cta-box">
              <div className="contact-cta-content">
                <h3 className="contact-cta-title">
                  Got an interesting challenge or opportunity?
                </h3>
                <p className="contact-cta-desc">
                  Feel free to reach out directly. I&apos;m always keen on
                  discussing potential internships, technical projects, or
                  answering questions.
                </p>
              </div>
              <div className="contact-cta-actions">
                <a
                  href={resumeData.contactInfo.typeform}
                  className="cta-pill-btn primary"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span>Say Hello</span>
                  <svg
                    viewBox="0 0 24 24"
                    width="15"
                    height="15"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </a>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="cta-pill-btn secondary"
                  title="Print or Save PDF"
                >
                  <svg
                    viewBox="0 0 24 24"
                    width="15"
                    height="15"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <polyline points="6 9 6 2 18 2 18 9" />
                    <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                    <rect x="6" y="14" width="12" height="8" />
                  </svg>
                  <span>Save / Print PDF</span>
                </button>
              </div>
            </div>

            {/* Resume Footer */}
            <footer className="resume-footer">
              <div className="resume-footer-left">
                <span
                  className="resume-footer-copy"
                  style={{ fontFamily: "var(--font-mono)" }}
                >
                  © {CURRENT_YEAR} Jay Sukheja
                </span>
              </div>
              <div className="resume-footer-right">
                <Link
                  target="_blank"
                  rel="noopener noreferrer"
                  to="/"
                  className="resume-footer-link"
                >
                  Main Portfolio ↗
                </Link>
              </div>
            </footer>
          </div>
        </section>
      </main>
    </>
  )
}
