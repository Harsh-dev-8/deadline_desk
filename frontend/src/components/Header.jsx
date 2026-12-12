import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import tokenStore from "../scripts/tokenStore";
import baseUrl from "../scripts/baseUrl";
import "../css/Header.css";

export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [blogOpen, setBlogOpen] = useState(false);

  const isAuthenticated = tokenStore.isAuthenticated();
  const navigate = useNavigate();
  const [profileOpen, setProfileOpen] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 10);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const handleLogout = async () => {
    setLogoutLoading(true);
    try {
      await fetch(`${baseUrl.baseURL}/auth/logout/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
      });
    } catch {
      // Ignore network errors; still clear local state
    } finally {
      tokenStore.clearTokens();
      setLogoutLoading(false);
      setProfileOpen(false);
      navigate("/", { replace: true });
    }
  };

  // Navigation data
  const studentTools = [
    ["Assignment Submission", "https://lms.ignouonline.ac.in/"],
    ["Re-registration Portal", "https://ignou.samarth.edu.in/index.php/site/login"],
    ["Grade Card Status", "https://www.ignou.ac.in/pages/60"],
    ["Hall Ticket Download", "https://ignou.samarth.edu.in/index.php/site/login"],
  ];

  const regionalCentres = [
    ["RC Delhi", "https://rcdelhi1.ignou.ac.in/"],
    ["RC Karnal", "http://rckarnal.ignou.ac.in/"],
    ["ALL RC", "https://www.ignou.ac.in/pages/22"],
  ];

  // GitHub button redirect placeholder
  const githubUrl = "https://github.com/Harsh-dev-8/deadline_desk";

  // Close all menus
  const closeMenu = () => {
    setMenuOpen(false);
    setServicesOpen(false);
    setBlogOpen(false);
    setProfileOpen(false);
  };

  const handleHomeClick = () => {
    closeMenu();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <header className={`vq-site-header ${scrolled ? "is-scrolled" : ""}`}>
      <div className="vq-header-wrap">
        <div className="vq-navrow">
          {/* Brand */}
          <Link
            className="vq-brand"
            to="/"
            aria-label="DeadlineDesk home"
            onClick={handleHomeClick}
          >
            <span className="vq-brand-symbol">DD</span>
            <span>
              <span className="vq-brand-name">
                Deadline<span>Desk</span>
              </span>
              <small>ALWAYS STAY ALERT</small>
            </span>
          </Link>

          {/* Mobile menu button */}
          <button
            type="button"
            className="vq-menu-toggle"
            aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? "×" : "☰"}
          </button>

          {/* Main navigation */}
          <nav className={`vq-nav ${menuOpen ? "is-open" : ""}`} aria-label="Main navigation">
            <Link to="/" className="vq-link" onClick={handleHomeClick}>
              Home
            </Link>

            <Link to="/notice" className="vq-link" onClick={closeMenu}>
              Notice
            </Link>

            <a
              href="https://www.ignou.ac.in/"
              className="vq-link"
              target="_blank"
              rel="noopener noreferrer"
              onClick={closeMenu}
            >
              Ignou
            </a>

            {/* Student Tools dropdown */}
            <div className="vq-nav-group">
              <button
                className="vq-nav-trigger"
                type="button"
                aria-expanded={servicesOpen}
                onClick={() => {
                  setServicesOpen((open) => !open);
                  setBlogOpen(false);
                }}
              >
                Student Tools
                <span className="vq-chevron">⌄</span>
              </button>

                  {servicesOpen && (
                    <div className="vq-dropdown">
                      {studentTools.map(([label, url]) => (
                        <a
                          key={label}
                          className="vq-dropdown-link"
                          href={url || "#"}
                          target={/^https?:\/\//i.test(url) ? "_blank" : undefined}
                          rel={/^https?:\/\//i.test(url) ? "noopener noreferrer" : undefined}
                          onClick={closeMenu}
                        >
                          {label}
                        </a>
                      ))}
                    </div>
                  )}
            </div>

            <a href="/#help" className="vq-link" onClick={closeMenu}>
              Help
            </a>

            {/* Regional Centres dropdown */}
            <div className="vq-nav-group">
              <button
                className="vq-nav-trigger"
                type="button"
                aria-expanded={blogOpen}
                onClick={() => {
                  setBlogOpen((open) => !open);
                  setServicesOpen(false);
                }}
              >
                Regional Centres
                <span className="vq-chevron">⌄</span>
              </button>

              {blogOpen && (
                <div className="vq-dropdown">
                  {regionalCentres.map(([label, url]) =>
                    url.startsWith("/") ? (
                      <Link key={label} className="vq-dropdown-link" to={url} onClick={closeMenu}>
                        {label}
                      </Link>
                    ) : (
                      <a
                        key={label}
                        className="vq-dropdown-link"
                        href={url || "#"}
                        target={/^https?:\/\//i.test(url) ? "_blank" : undefined}
                        rel={/^https?:\/\//i.test(url) ? "noopener noreferrer" : undefined}
                        onClick={closeMenu}
                      >
                        {label}
                      </a>
                    ),
                  )}
                </div>
              )}
            </div>

            <a
              href={githubUrl || "#"}
              className="vq-github-btn"
              target={/^https?:\/\//i.test(githubUrl) ? "_blank" : undefined}
              rel={/^https?:\/\//i.test(githubUrl) ? "noopener noreferrer" : undefined}
              onClick={closeMenu}
            >
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
              </svg>
              GitHub
            </a>

            {/* Sign In / Profile */}
            {isAuthenticated ? (
              <div className="vq-nav-group">
                <button
                  className="vq-profile-btn"
                  type="button"
                  aria-expanded={profileOpen}
                  aria-label="User profile menu"
                  onClick={() => setProfileOpen((open) => !open)}
                >
                  U
                </button>

                {profileOpen && (
                  <div className="vq-dropdown vq-dropdown-end">
                    <button
                      type="button"
                      className="vq-logout-btn"
                      onClick={handleLogout}
                      disabled={logoutLoading}
                    >
                      {logoutLoading ? (
                        <>
                          <span className="vq-spinner" aria-hidden="true" />
                          Signing out…
                        </>
                      ) : (
                        "Logout"
                      )}
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link to="/signin" className="vq-signin-btn" onClick={closeMenu}>
                  Sign In
                </Link>
                <div className="vq-auth-tooltip">
                  <span className="vq-auth-tooltip-arrow" aria-hidden="true" />
                  <div className="vq-auth-tooltip-content">
                    <strong>Sign in</strong> to unlock live notices &amp; deadline alerts
                  </div>
                </div>
              </>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
}
