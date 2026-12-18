import { useEffect, useRef } from "react"

export default function Cursor() {
  const dotRef = useRef(null)
  const followerRef = useRef(null)

  useEffect(() => {
    if (window.matchMedia("(hover: none)").matches) return

    let mx = 0
    let my = 0
    let fx = 0
    let fy = 0
    let rafId = null

    const handleMove = (e) => {
      mx = e.clientX
      my = e.clientY
      if (dotRef.current) {
        dotRef.current.style.left = `${mx}px`
        dotRef.current.style.top = `${my}px`
      }
    }

    const loop = () => {
      fx += (mx - fx) * 0.13
      fy += (my - fy) * 0.13
      if (followerRef.current) {
        followerRef.current.style.left = `${fx}px`
        followerRef.current.style.top = `${fy}px`
      }
      rafId = requestAnimationFrame(loop)
    }

    document.addEventListener("mousemove", handleMove)
    rafId = requestAnimationFrame(loop)

    return () => {
      document.removeEventListener("mousemove", handleMove)
      if (rafId) cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <>
      <div className="cursor" id="cursor" ref={dotRef} />
      <div className="cursor-follower" id="cursorFollower" ref={followerRef} />
    </>
  )
}
