import { useEffect } from "react"
import { Outlet, useLocation } from "react-router-dom"
import Cursor from "../common/Cursor"
import CTAFooter from "../common/CTAFooter"
import BottomBar from "../common/BottomBar"

const ROUTE_META = {
  "/": { page: "home", title: "Jay – Designer & Developer" },
  "/index.html": { page: "home", title: "Jay – Designer & Developer" },
  "/projects": { page: "projects", title: "Jay's Work" },
  "/projects.html": { page: "projects", title: "Jay's Work" },
  "/skills": { page: "skills", title: "Jay's Skills" },
  "/skills.html": { page: "skills", title: "Jay's Skills" },
  "/resume": { page: "resume", title: "Jay's Resume" },
  "/resume.html": { page: "resume", title: "Jay's Resume" },
}

export default function Layout() {
  const { pathname, hash } = useLocation()
  const meta = ROUTE_META[pathname] || ROUTE_META["/"]
  const isResume = meta.page === "resume"

  useEffect(() => {
    document.body.dataset.page = meta.page
    document.title = meta.title

    if (!hash) {
      window.scrollTo({ top: 0, behavior: "instant" })
    }
  }, [meta.page, meta.title, hash])

  return (
    <div className={`min-h-screen flex flex-col relative page-${meta.page}`}>
      <Cursor />

      <main className="flex-1">
        <Outlet />
      </main>

      {!isResume && (
        <>
          <CTAFooter />
          <BottomBar />
        </>
      )}
    </div>
  )
}
