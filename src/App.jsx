import { useEffect } from "react";
import { Link, Routes, Route, useLocation } from "react-router-dom";

import Navbar from "./components/Navbar";
import Home from "./pages/Home";
import Timeline from "./pages/Timeline";
import EventDetails from "./pages/EventDetails";
import Issues from "./pages/Issues";
import IssueDetails from "./pages/IssueDetails";
import Connections from "./pages/Connections";
import ResearchMethodology from "./pages/ResearchMethodology";
import ContributeResearch from "./pages/ContributeResearch";
import ReviewSubmissions from "./pages/ReviewSubmissions";
import "./App.css";

// Scroll to homepage sections when navigating from another page
function ScrollToSection() {
  const location = useLocation();

  useEffect(() => {
    if (location.hash) {
      const id = location.hash.substring(1);

      requestAnimationFrame(() => {
        document.getElementById(id)?.scrollIntoView();
      });
    } else {
      window.scrollTo(0, 0);
    }
  }, [location.pathname, location.hash]);

  return null;
}

function NavbarTheme() {
  const location = useLocation();

  useEffect(() => {
    const navbar = document.querySelector(".navbar");

    if (!navbar) return;

    let animationFrame = null;

    function updateNavbarColor() {
      // The homepage sections with dark backgrounds.
      const darkSections = document.querySelectorAll(
        ".hero, .connection-section",
      );

      // Check which section is directly below the navbar.
      const navbarBottom = navbar.getBoundingClientRect().bottom + 2;

      const isOverDarkSection = Array.from(darkSections).some((section) => {
        const rect = section.getBoundingClientRect();

        return rect.top <= navbarBottom && rect.bottom > navbarBottom;
      });

      // Cream navbar over dark content.
      // Black navbar over everything else.
      navbar.classList.toggle("navbar--over-dark", isOverDarkSection);

      // Shrink the navbar after scrolling 40 pixels.
      // Restore its full height at the top of the page.
      const shouldCompact = window.scrollY > 40;

      navbar.classList.toggle("navbar--compact", shouldCompact);
    }

    // Prevent excessive calculations while scrolling.
    function scheduleUpdate() {
      if (animationFrame !== null) return;

      animationFrame = requestAnimationFrame(() => {
        animationFrame = null;
        updateNavbarColor();
      });
    }

    // Set the correct color on page load.
    scheduleUpdate();

    // Check again whenever the user scrolls or resizes.
    window.addEventListener("scroll", scheduleUpdate, {
      passive: true,
    });

    window.addEventListener("resize", scheduleUpdate);

    return () => {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);

      if (animationFrame !== null) {
        cancelAnimationFrame(animationFrame);
      }
    };
  }, [location.pathname, location.hash]);

  return null;
}

function App() {
  return (
    <div className="app">
      <ScrollToSection />
      <NavbarTheme />

      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <Navbar />

      {/* Website Pages */}
      <div id="main-content" tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/timeline" element={<Timeline />} />
          <Route path="/events/:id" element={<EventDetails />} />
          <Route path="/issues" element={<Issues />} />
          <Route path="/issues/:id" element={<IssueDetails />} />
          <Route path="/connections" element={<Connections />} />
          <Route path="/research-methodology" element={<ResearchMethodology />} />
          <Route path="/contribute" element={<ContributeResearch />} />
          <Route path="/admin/research-submissions" element={<ReviewSubmissions />} />
        </Routes>
      </div>

      {/* Footer */}
      <footer className="footer" id="about">
        <div>
          <h3>Black History Linked</h3>
          <p>Connecting history, context, and the present.</p>
        </div>

        <div className="footer-research">
          <Link to="/research-methodology">Research &amp; Methodology →</Link>
          <Link to="/contribute">Contribute research or suggest a correction →</Link>
          <p className="copyright">Research transparency matters.</p>
        </div>
      </footer>
    </div>
  );
}

export default App;
