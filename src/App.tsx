import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { MotionConfig } from 'framer-motion'
import { Analytics } from '@vercel/analytics/react'
import { countViews } from './analytics'
import { SeasonalBackground } from './components/Seasonal'
import Home from './pages/Home'
import About from './pages/About'
import Projects from './pages/Projects'
import CaseStudy from './pages/CaseStudy'
import Experience from './pages/Experience'
import Contact from './pages/Contact'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ScrollToTop />
      <SeasonalBackground />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/projects/:slug" element={<CaseStudy />} />
        <Route path="/experience" element={<Experience />} />
        {/* Writing moved into the About page; old links land on that section */}
        <Route path="/writing" element={<Navigate to="/about#writing" replace />} />
        <Route path="/contact" element={<Contact />} />
        {/* The accessibility page was removed; old links go home */}
        <Route path="/accessibility" element={<Navigate to="/" replace />} />
        <Route path="*" element={<Home />} />
      </Routes>
      {/* Page views, in the Vercel dashboard. Cookieless; served from this site, so the CSP is unchanged */}
      {countViews && <Analytics />}
    </MotionConfig>
  )
}
