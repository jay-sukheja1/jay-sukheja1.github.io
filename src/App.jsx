import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import Layout from "./components/layout/Layout"
import Home from "./pages/Home"
import Projects from "./pages/Projects"
import Skills from "./pages/Skills"
import Resume from "./pages/Resume"

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="index.html" element={<Navigate to="/" replace />} />
          <Route path="projects" element={<Projects />} />
          <Route path="projects.html" element={<Navigate to="/projects" replace />} />
          <Route path="skills" element={<Skills />} />
          <Route path="skills.html" element={<Navigate to="/skills" replace />} />
          <Route path="resume" element={<Resume />} />
          <Route path="resume.html" element={<Navigate to="/resume" replace />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
