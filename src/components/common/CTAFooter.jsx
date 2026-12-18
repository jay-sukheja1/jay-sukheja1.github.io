import { useState, useRef } from "react"

export default function CTAFooter() {
  const [isActive, setIsActive] = useState(false)
  const [pulseKey, setPulseKey] = useState(false)
  const footerRef = useRef(null)

  const handleToggle = (e) => {
    e.preventDefault()
    const next = !isActive
    setIsActive(next)

    if (next) {
      setPulseKey(false)
      requestAnimationFrame(() => {
        if (footerRef.current) {
          void footerRef.current.offsetWidth
        }
        setPulseKey(true)
      })

      setTimeout(() => {
        footerRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "center",
        })
      }, 80)
    } else {
      setPulseKey(false)
    }
  }

  return (
    <>
      <div className="cta-wrapper">
        <div className="cta-section">
          <div>
            <span className="cta-eyebrow">That&apos;s all for now.</span>
            <h2 className="cta-title">
              Got a project in mind?
              <br />
              Let&apos;s talk
            </h2>
          </div>
          <a
            className="cta-circle"
            id="ctaCircleBtn"
            onClick={handleToggle}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") handleToggle(e)
            }}
          >
            <span>Get in touch</span>
          </a>
        </div>
      </div>

      <footer
        ref={footerRef}
        className={`portfolio-footer ${isActive ? "active" : ""} ${pulseKey ? "pulse-anim" : ""}`}
      >
        <div className="footer-item">
          <span className="footer-label">Email</span>
          <a href="mailto:jaysukheja1@gmail.com">
            jaysukheja1@gmail/outlook.com
          </a>
        </div>
        <div className="footer-item">
          <span className="footer-label">Phone</span>
          <p>(+91) 9016608762</p>
        </div>
        <div className="bottom-bar-socials">
          <a
            href="https://github.com/jay-sukheja1"
            target="_blank"
            rel="noopener noreferrer"
            className="bottom-social-btn"
            aria-label="GitHub"
            id="pill-github"
          >
            <svg viewBox="0 0 24 24">
              <path d="M12 .3C5.37.3 0 5.67 0 12.3c0 5.3 3.44 9.8 8.2 11.38.6.11.82-.26.82-.57v-2c-3.34.72-4.04-1.61-4.04-1.61-.55-1.39-1.34-1.76-1.34-1.76-1.09-.75.08-.73.08-.73 1.2.08 1.84 1.23 1.84 1.23 1.07 1.83 2.8 1.3 3.49 1 .1-.78.42-1.3.76-1.6-2.67-.3-5.47-1.33-5.47-5.93 0-1.31.47-2.38 1.24-3.22-.14-.3-.54-1.52.11-3.17 0 0 1-.32 3.3 1.23a11.5 11.5 0 0 1 3-.4c1.02 0 2.04.13 3 .4 2.28-1.55 3.29-1.23 3.29-1.23.65 1.65.25 2.87.12 3.17.77.84 1.23 1.91 1.23 3.22 0 4.61-2.8 5.63-5.48 5.92.43.37.81 1.1.81 2.22v3.29c0 .32.21.69.82.57C20.56 22.1 24 17.6 24 12.3 24 5.67 18.63.3 12 .3z" />
            </svg>
          </a>
          <a
            href="https://www.linkedin.com/in/jay-sukheja"
            target="_blank"
            rel="noopener noreferrer"
            className="bottom-social-btn"
            aria-label="LinkedIn"
            id="pill-linkedin"
          >
            <svg viewBox="0 0 24 24">
              <path d="M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.85 0-2.13 1.45-2.13 2.94v5.67H9.37V9h3.41v1.56h.05c.47-.9 1.63-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28zM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12zM7.12 20.45H3.56V9h3.56v11.45zM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45C23.2 24 24 23.23 24 22.27V1.73C24 .77 23.2 0 22.22 0z" />
            </svg>
          </a>
        </div>
      </footer>
    </>
  )
}
