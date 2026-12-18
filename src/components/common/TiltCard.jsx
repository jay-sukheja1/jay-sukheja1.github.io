import { useEffect, useRef } from "react"

const ROTATION_FACTOR = 11
const SPRING_STIFFNESS = 0.15

export default function TiltCard({
  title,
  desc,
  descMore,
  tag,
  stack = [],
  image,
  icon,
  href = "#",
  external = true,
  noTilt = false,
}) {
  const cardRef = useRef(null)
  const circleRef = useRef(null)

  useEffect(() => {
    const card = cardRef.current
    const circle = circleRef.current
    if (!card || !circle) return

    let targetX = 0
    let targetY = 0
    let curX = 0
    let curY = 0
    let rafId = null

    function render() {
      if (noTilt) {
        card.style.transform = "none"
        rafId = null
        return
      }

      curX += (targetX - curX) * SPRING_STIFFNESS
      curY += (targetY - curY) * SPRING_STIFFNESS

      const rotateX = curY * 2 * ROTATION_FACTOR
      const rotateY = curX * -2 * ROTATION_FACTOR

      card.style.transform = `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg)`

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

    function handleMove(e) {
      const rect = card.getBoundingClientRect()
      targetX = (e.clientX - rect.left) / rect.width - 0.5
      targetY = (e.clientY - rect.top) / rect.height - 0.5
      requestRender()

      const cx = ((e.clientX - rect.left) / rect.width) * 100
      const cy = ((e.clientY - rect.top) / rect.height) * 100
      circle.style.left = `${cx}%`
      circle.style.top = `${cy}%`
    }

    function handleEnter(e) {
      handleMove(e)
      circle.style.transform = "translate(-50%, -50%) scale(1)"
    }

    function handleLeave() {
      targetX = 0
      targetY = 0
      requestRender()
      circle.style.transform = "translate(-50%, -50%) scale(0)"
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

  return (
    <a
      className="link-to-project"
      href={href}
      target={external && !isHash ? "_blank" : undefined}
      rel={external && !isHash ? "noopener noreferrer" : undefined}
      onClick={isHash ? (e) => e.preventDefault() : undefined}
    >
      <div className="tilt-card-link">
        <div className="tilt-card" ref={cardRef}>
          <div className="tilt-card-header">
            <div className="tilt-card-text">
              <span>
                {icon}
                <h2 className="tilt-card-title">{title}</h2>
              </span>
              <p className="tilt-card-desc">{desc}</p>
              <div className="tilt-card-stack">
                {stack.map((item) => (
                  <span key={item} className="tilt-card-stack-item">
                    {item}
                  </span>
                ))}
              </div>
              {descMore && <p className="tilt-card-desc-more">{descMore}</p>}
            </div>
            {tag && <span className="tilt-card-tag">{tag}</span>}
          </div>

          {image && (
            <img src={image} alt={title} className="tilt-card-image" />
          )}

          <div className="clipped-circle-wrap">
            <div className="clipped-circle" ref={circleRef} />
          </div>
        </div>
      </div>
    </a>
  )
}
