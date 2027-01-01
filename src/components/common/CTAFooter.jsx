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
          <span className="footer-label">Github</span>
          <a href="https://github.com/jay-sukheja1">
            @jay-sukheja1
          </a>
        </div>
        <div className="footer-item">
          <span className="footer-label">LinkedIn</span>
          <a href="https://www.linkedin.com/in/jay-sukheja">
            in/jay-sukheja
          </a>
        </div>
        <div className="bottom-bar-socials">
        </div>
      </footer>
    </>
  )
}
