import { useEffect, useState } from "react"
import { motion } from "framer-motion"
import { Link } from "react-router-dom"
import projectsData from "../data/projects.jsx"
import Nav from "../components/common/Nav"
import NavPill from "../components/common/NavPill"
import Marquee from "../components/common/Marquee"
import TiltCard from "../components/common/TiltCard"

const MAX_HOME_POSTS = 3

const bioText =
  "Driven by data and inspired by design, I develop impact-driven analytical solutions. As an undergraduate student, I'm always learning and exploring new ways to turn user problems into beautifully structured solutions."

const bioRightText =
  "The fusion of my passion for design, data, development, and seamless user experiences places me at the intersection of creativity and technology in the digital world."

const DiagonalArrowSvg = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M7 17L17 7M7 7h10v10" />
  </svg>
)

export default function Home() {
  const [posts, setPosts] = useState([])
  const [loadingPosts, setLoadingPosts] = useState(true)

  const featuredProjects = projectsData.filter((p) => p.featuredOnHome)

  useEffect(() => {
    let active = true
    async function loadPosts() {
      try {
        const res = await fetch("/resources/posts.json", { cache: "no-store" })
        if (!res.ok) throw new Error("Failed to load posts.json")
        const data = await res.json()
        if (active) {
          setPosts(Array.isArray(data.posts) ? data.posts.slice(0, MAX_HOME_POSTS) : [])
        }
      } catch {
        if (active) setPosts([])
      } finally {
        if (active) setLoadingPosts(false)
      }
    }
    loadPosts()
    return () => {
      active = false
    }
  }, [])

  return (
    <>
      {/* ── HERO ── */}
      <section className="hero">
        <Nav />

        <img
          src="/resources/hero-background.webp"
          alt="Jay"
          className="hero-bg"
        />
        <div className="hero-overlay" />
        <img
          src="/resources/hero-foreground.webp"
          alt="Jay Cutout"
          className="hero-fg"
        />

        <div className="hero-content">
          <Marquee type="title" />
          <NavPill />
        </div>

      </section>

      {/* ── BIO ── */}
      <motion.section
        className="bio-section"
        initial={{ opacity: 0, y: 28 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.08 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      >
        <p className="bio-text">{bioText}</p>
        <div className="bio-right">
          <p className="bio-right-text">{bioRightText}</p>
          <Link to="/skills" className="more-btn">
            <p className="more-btn-text">Explore my Skills</p>
            <span className="more-btn-arrow">
              <DiagonalArrowSvg />
            </span>
          </Link>
        </div>
      </motion.section>

      {/* ── WORKS ── */}
      <section className="works-section">
        <div className="works-header">
          <h2 className="works-title">Impressive Works</h2>
        </div>

        <div className="projects-grid">
          {featuredProjects.map((project) => (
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

        <div className="explore-wrap">
          <Link to="/projects" className="explore-btn">
            Explore more
          </Link>
        </div>
      </section>

      {/* ── WRITING (SUBSTACK) ── */}
      <section className="writing-section" id="writing">
        <div className="writing-header">
          <h2 className="writing-title">Chaos on paper</h2>
          <p className="writing-desc">
            Notes, fragments and poems from my Substack
          </p>
        </div>

        <div className="writing-list" id="writingList" aria-live="polite">
          {loadingPosts ? (
            <p className="writing-status">Loading latest posts…</p>
          ) : posts.length === 0 ? (
            <div className="writing-empty">
              <p>
                Fresh essays are on the way. Subscribe to get notified when the
                first post drops.
              </p>
            </div>
          ) : (
            posts.map((post, idx) => {
              const metaParts = [post.displayDate, post.readTime].filter(Boolean)
              return (
                <a
                  key={post.link || idx}
                  className="writing-row"
                  href={post.link}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <div className="writing-row-meta">{metaParts.join(" · ")}</div>
                  <div className="writing-row-main">
                    <h3 className="writing-row-title">{post.title}</h3>
                    {post.excerpt && (
                      <p className="writing-row-excerpt">{post.excerpt}</p>
                    )}
                  </div>
                  <span className="writing-row-arrow">
                    <DiagonalArrowSvg />
                  </span>
                </a>
              )
            })
          )}
        </div>

        <div className="writing-actions">
          <a
            href="https://jaykun1.substack.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="writing-archive-link"
          >
            Read on Substack
            <DiagonalArrowSvg />
          </a>
        </div>
      </section>
    </>
  )
}
