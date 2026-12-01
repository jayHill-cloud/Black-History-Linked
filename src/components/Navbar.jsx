import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const menuButtonRef = useRef(null);
  const searchButtonRef = useRef(null);
  const searchInputRef = useRef(null);
  const headerRef = useRef(null);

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

  useEffect(() => {
    if (!searchOpen) return;

    searchInputRef.current?.focus();

    function handleEscape(event) {
      if (event.key === "Escape") {
        setSearchOpen(false);
        searchButtonRef.current?.focus();
      }
    }

    function handleOutsideClick(event) {
      if (headerRef.current && !headerRef.current.contains(event.target)) {
        setSearchOpen(false);
      }
    }

    document.addEventListener("keydown", handleEscape);
    document.addEventListener("pointerdown", handleOutsideClick);
    return () => {
      document.removeEventListener("keydown", handleEscape);
      document.removeEventListener("pointerdown", handleOutsideClick);
    };
  }, [searchOpen]);

  function closeMenus() {
    setMenuOpen(false);
    setSearchOpen(false);
  }

  function toggleSearch() {
    setMenuOpen(false);
    setSearchOpen((open) => !open);
  }

  function openMobileSearch() {
    setMenuOpen(false);
    setSearchOpen(true);
  }

  function handleSearchSubmit(event) {
    event.preventDefault();
    const query = searchText.trim();
    if (!query) {
      searchInputRef.current?.focus();
      return;
    }

    closeMenus();
    navigate(`/timeline?q=${encodeURIComponent(query)}#timeline-events-heading`);
  }

  return (
    <header className="navbar" ref={headerRef}>
      <div className="nav-container">
        <Link to="/" className="logo" onClick={closeMenus}>
          Black History <span>Linked</span>
        </Link>

        <button
          ref={menuButtonRef}
          type="button"
          className="nav-menu-toggle"
          aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={menuOpen}
          aria-controls="primary-navigation"
          onClick={() => {
            setSearchOpen(false);
            setMenuOpen((open) => !open);
          }}
        >
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none"
            stroke="currentColor" strokeWidth="2" strokeLinecap="round"
            strokeLinejoin="round" aria-hidden="true">
            {menuOpen ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>

        <nav
          id="primary-navigation"
          className={`nav-links${menuOpen ? " is-open" : ""}`}
          aria-label="Primary navigation"
        >
          <NavLink to="/timeline" onClick={closeMenus}>Timeline</NavLink>
          <NavLink to="/issues" onClick={closeMenus}>Modern Issues</NavLink>
          <NavLink to="/connections" onClick={closeMenus}>Connections</NavLink>
          <NavLink to="/research-methodology" onClick={closeMenus}>Research</NavLink>
          <Link to="/#explore" onClick={closeMenus}>Explore</Link>
          <NavLink to="/about" onClick={closeMenus}>About</NavLink>
          <button type="button" className="mobile-search-trigger" onClick={openMobileSearch}>
            Search historical events
          </button>
        </nav>

        <button
          type="button"
          ref={searchButtonRef}
          className="nav-search"
          aria-label={searchOpen ? "Close site search" : "Open site search"}
          title={searchOpen ? "Close site search" : "Search historical events"}
          aria-expanded={searchOpen}
          aria-controls="header-search-panel"
          onClick={toggleSearch}
        >
          <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"
            viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            {searchOpen ? (
              <path d="M6 6l12 12M18 6L6 18" />
            ) : (
              <><circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" /></>
            )}
          </svg>
        </button>
      </div>

      <div id="header-search-panel" className="nav-search-panel" hidden={!searchOpen}>
        <form className="nav-search-form" role="search" aria-label="Search historical events"
          onSubmit={handleSearchSubmit}>
          <label htmlFor="header-search-input">Search historical events</label>
          <div className="nav-search-fields">
            <input
              ref={searchInputRef}
              id="header-search-input"
              type="search"
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
              placeholder="Enter an event, place, or keyword"
              autoComplete="off"
            />
            <button type="submit" className="nav-search-submit">Search</button>
          </div>
          <p>Search results open in the Historical Timeline.</p>
        </form>
      </div>
    </header>
  );
}

export default Navbar;
