import { useEffect, useRef } from "react"

const ROTATION_FACTOR = 8
const PARALLAX_FACTOR = 14
const SPRING_STIFFNESS = 0.14

const DiagonalArrow = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.75"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M7 17L17 7M7 7h10v10" />
  </svg>
)

export default function TiltCard({
  title,
  desc,
  descMore,
  tag,
  stack = [],
  icon,
  href = "#",
  external = true,
  noTilt = false,
  coDevelopedWith,
}) {
  const cardRef = useRef(null)
  const bgRef = useRef(null)

  useEffect(() => {
    const card = cardRef.current
    if (!card) return

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
    const isCoarsePointer =
      typeof window !== "undefined" &&
      window.matchMedia?.("(pointer: coarse)").matches

    let targetX = 0
    let targetY = 0
    let curX = 0
    let curY = 0
    let rafId = null

    function render() {
      curX += (targetX - curX) * SPRING_STIFFNESS
      curY += (targetY - curY) * SPRING_STIFFNESS

      if (!noTilt && !prefersReduced && !isCoarsePointer) {
        const rotateX = curY * -2 * ROTATION_FACTOR
        const rotateY = curX * 2 * ROTATION_FACTOR

        card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`

        if (bgRef.current) {
          const px = curX * -PARALLAX_FACTOR
          const py = curY * -PARALLAX_FACTOR
          bgRef.current.style.setProperty("--tc-px", `${px.toFixed(2)}px`)
          bgRef.current.style.setProperty("--tc-py", `${py.toFixed(2)}px`)
        }
      }

      const settled =
        Math.abs(targetX - curX) < 0.0005 && Math.abs(targetY - curY) < 0.0005
      if (!settled) {
        rafId = requestAnimationFrame(render)
      } else {
        rafId = null
      }
    }

    function requestRender() {
      if (!rafId) rafId = requestAnimationFrame(render)
    }

    function updatePointer(e) {
      const rect = card.getBoundingClientRect()
      const nx = (e.clientX - rect.left) / rect.width
      const ny = (e.clientY - rect.top) / rect.height

      targetX = nx - 0.5
      targetY = ny - 0.5

      card.style.setProperty("--tc-gx", `${(nx * 100).toFixed(2)}%`)
      card.style.setProperty("--tc-gy", `${(ny * 100).toFixed(2)}%`)
      requestRender()
    }

    function handleEnter(e) {
      card.dataset.hovered = "true"
      updatePointer(e)
    }

    function handleMove(e) {
      updatePointer(e)
    }

    function handleLeave() {
      delete card.dataset.hovered
      targetX = 0
      targetY = 0
      requestRender()
    }

    card.addEventListener("mouseenter", handleEnter)
    card.addEventListener("mousemove", handleMove)
    card.addEventListener("mouseleave", handleLeave)

    return () => {
      card.removeEventListener("mouseenter", handleEnter)
      card.removeEventListener("mousemove", handleMove)
      card.removeEventListener("mouseleave", handleLeave)
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [noTilt])

  const isHash = !href || href === "#"
  const creditText = Array.isArray(coDevelopedWith)
    ? coDevelopedWith.filter(Boolean).join(", ")
    : coDevelopedWith

  return (
    <a
      className="link-to-project"
      href={href}
      target={external && !isHash ? "_blank" : undefined}
      rel={external && !isHash ? "noopener noreferrer" : undefined}
      onClick={isHash ? (e) => e.preventDefault() : undefined}
    >
      <article className="tilt-card" ref={cardRef}>
        {/* Full-bleed atmospheric backdrop */}
        <div className="tilt-card-backdrop" aria-hidden="true">
          <div ref={bgRef} className="tilt-card-bg-pattern">
            {icon && <span className="tilt-card-watermark">{icon}</span>}
          </div>
          <div className="tilt-card-scrim" />
        </div>

        {/* Foil glare strip */}
        <div className="tilt-card-glare" aria-hidden="true" />

        {/* Foreground poster content */}
        <div className="tilt-card-content">
          <div className="tilt-card-top">
            <div className="tilt-card-meta">
              {/*{icon && <span className="tilt-card-icon">{icon}</span>}*/}
              {tag && (
                <span className="tilt-card-tag">
                  <span className="tilt-card-dot" aria-hidden="true" />
                  {tag}
                </span>
              )}
            </div>
            <span className="tilt-card-arrow" aria-hidden="true">
              <DiagonalArrow />
            </span>
          </div>

          <div className="tilt-card-bottom">
            <h2 className="tilt-card-title">{title}</h2>
            <p className="tilt-card-desc">{desc}</p>
            {descMore && <p className="tilt-card-desc-more">{descMore}</p>}
            {(stack.length > 0 || creditText) && (
              <div className="tilt-card-footer">
                {stack.length > 0 && (
                  <div className="tilt-card-stack">
                    {stack.map((item, idx) => (
                      <span key={item} className="tilt-card-stack-item">
                        {idx > 0 && (
                          <span
                            className="tilt-card-stack-sep"
                            aria-hidden="true"
                          >
                            /
                          </span>
                        )}
                        {item}
                      </span>
                    ))}
                  </div>
                )}
                {creditText && (
                  <span className="tilt-card-credit">
                    Co-developed with {creditText}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>
      </article>
    </a>
  )
}
