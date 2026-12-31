import { useRef } from "react"
// Swap between JaykunLights (Christmas) and JaykunGarden (default) on the line below
import JaykunLights from "./JaykunLights"
// import JaykunGarden from "./JaykunGarden"

export const CURRENT_YEAR = new Date().getFullYear()

export default function BottomBar() {
  const eyebrowRef = useRef(null)
  const arrowRef = useRef(null)

  return (
    <div className="bottom-bar dot-grid-container">
      <div className="dot-grid-bg" />
      <p className="bottom-bar-eyebrow" ref={eyebrowRef}>
        your friendly chaos creator
      </p>
      <JaykunLights eyebrowRef={eyebrowRef} arrowRef={arrowRef} />
      <button
        ref={arrowRef}
        type="button"
        className="bottom-bar-arrow"
        aria-label="Back to top"
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="#000"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M5 19L19 5M19 5H9M19 5v10" />
        </svg>
      </button>
      <p
        className="bottom-bar-copyright"
        style={{ fontFamily: "var(--font-mono)" }}
      >
        © { CURRENT_YEAR } Jay Sukheja
      </p>
    </div>
  )
}
