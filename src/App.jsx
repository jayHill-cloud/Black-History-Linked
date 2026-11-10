
import { useEffect } from 'react'
import {
  Routes,
  Route,
  Link,
  useLocation
} from 'react-router-dom'

import Home from './pages/Home'
import Timeline from './pages/Timeline'
import EventDetails from './pages/EventDetails'
import Issues from "./pages/Issues";
import IssueDetails from "./pages/IssueDetails";
import Connections from "./pages/Connections";
import './App.css'


// Scroll to homepage sections when navigating from another page
function ScrollToSection() {
  const location = useLocation()

  useEffect(() => {
    if (location.hash) {
      const id = location.hash.substring(1)

      requestAnimationFrame(() => {
        document.getElementById(id)?.scrollIntoView()
      })
    } else {
      window.scrollTo(0, 0)
    }
  }, [location.pathname, location.hash])

  return null
}

function App() {
  return (
    <div className="app">
      <ScrollToSection />

      {/* Navigation */}
      <header className="navbar">
        <div className="nav-container">

          <Link to="/" className="logo">
            Black History <span>Linked</span>
          </Link>

          <nav className="nav-links">
            <Link to="/timeline">Timeline</Link>
            <Link to="/issues">Modern Issues</Link>
            <Link to="/connections">Connections</Link>
            <Link to="/#explore">Explore</Link>
           <Link to="/#about">About</Link>
         </nav>

          {/* Search icon */}
          <Link
            to="/timeline"
            className="nav-search"
            aria-label="Search historical events"
            title="Search historical events"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="26"
              height="26"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="11" cy="11" r="8" />
              <path d="m21 21-4.35-4.35" />
            </svg>
          </Link>

        </div>
      </header>

      {/* Website Pages */}
      <Routes>
       <Route path="/" element={<Home />} />
       <Route path="/timeline" element={<Timeline />} />
       <Route path="/events/:id" element={<EventDetails />} />
       <Route path="/issues" element={<Issues />} />
       <Route path="/issues/:id" element={<IssueDetails />} />
       <Route path="/connections" element={<Connections />} />
     </Routes>

      {/* Footer */}
      <footer className="footer" id="about">
        <div>
          <h3>Black History Linked</h3>
          <p>
            Connecting history, context, and the present.
          </p>
        </div>

        <p className="copyright"></p>
      </footer>

    </div>
  )
}

export default App
