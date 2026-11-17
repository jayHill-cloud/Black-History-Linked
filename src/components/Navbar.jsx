import { useEffect, useRef, useState } from "react";
import { Link, NavLink } from "react-router-dom";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButtonRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;

    function handleEscape(event) {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    }

    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [menuOpen]);

  function closeMenu() {
    setMenuOpen(false);
  }

  return (
    <header className="navbar">
      <div className="nav-container">
        <Link to="/" className="logo" onClick={closeMenu}>
          Black History <span>Linked</span>
        </Link>

        <button
          ref={menuButtonRef}
          type="button"
          className="nav-menu-toggle"
          aria-label={
            menuOpen ? "Close navigation menu" : "Open navigation menu"
          }
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <svg
            viewBox="0 0 24 24"
            width="24"
            height="24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            {menuOpen ? (
              <path d="M6 6l12 12M18 6L6 18" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
        </button>

        <nav
          id="primary-navigation"
          className={`nav-links${menuOpen ? " is-open" : ""}`}
          aria-label="Primary navigation"
        >
          <NavLink to="/timeline" onClick={closeMenu}>
            Timeline
          </NavLink>
          <NavLink to="/issues" onClick={closeMenu}>
            Modern Issues
          </NavLink>
          <NavLink to="/connections" onClick={closeMenu}>
            Connections
          </NavLink>
          <NavLink to="/research-methodology" onClick={closeMenu}>
            Research
          </NavLink>
          <Link to="/#explore" onClick={closeMenu}>
            Explore
          </Link>
          <Link to="/#about" onClick={closeMenu}>
            About
          </Link>
          <Link
            to="/timeline"
            className="mobile-search-link"
            onClick={closeMenu}
          >
            Search historical events
          </Link>
        </nav>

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
  );
}

export default Navbar;
