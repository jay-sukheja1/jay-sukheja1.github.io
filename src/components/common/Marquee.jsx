import { Fragment } from "react"

export default function Marquee({ type = "title", items = [] }) {
  if (type === "title") {
    const text = "Creative Designer & Developer"
    return (
      <div className="hero-title-marquee">
        <div className="hero-title-track">
          {Array.from({ length: 4 }).map((_, i) => (
            <span key={i}>{text}&nbsp;·&nbsp;</span>
          ))}
        </div>
      </div>
    )
  }

  const doubled = [...items, ...items]

  return (
    <div className="marquee-bar">
      <div className="marquee-inner">
        {doubled.map((skill, i) => (
          <Fragment key={`${skill}-${i}`}>
            <span>{skill}</span>
            <span className="dot">·</span>
          </Fragment>
        ))}
      </div>
    </div>
  )
}
