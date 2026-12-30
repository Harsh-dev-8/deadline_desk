import { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import tokenStore from "../scripts/tokenStore";
import { logoutApi } from "../auth/logoutApi";
import "../css/Header.css";

const SIDEBAR_STORAGE_KEY = "dd-sidebar-open";

export default function Header() {
  const [sidebarOpen, setSidebarOpen] = useState(() => {
    try {
      const saved = localStorage.getItem(SIDEBAR_STORAGE_KEY);
      return saved === null ? true : saved === "true";
    } catch {
      return true;
    }
  });
  const [mobileOpen, setMobileOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [blogOpen, setBlogOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);

  const isAuthenticated = tokenStore.isAuthenticated();
  const navigate = useNavigate();
  const { pathname, hash } = useLocation();
  const profileRef = useRef(null);

  useEffect(() => {
    try {
      localStorage.setItem(SIDEBAR_STORAGE_KEY, String(sidebarOpen));
    } catch {
      // Ignore storage errors
    }
    document.documentElement.style.setProperty(
      "--dd-sidebar-width",
      sidebarOpen ? "260px" : "68px"
    );
  }, [sidebarOpen]);

  useEffect(() => {
    if (!profileOpen) return;
    const onPointerDown = (e) => {
      if (profileRef.current && !profileRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    };
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setProfileOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [profileOpen]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e) => {
      if (e.key === "Escape") {
        setMobileOpen(false);
      }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);

  const handleLogout = async () => {
    setLogoutLoading(true);
    try {
      await logoutApi();
    } catch {
      // Ignore network errors; still clear local state
    } finally {
      tokenStore.clearTokens();
      setLogoutLoading(false);
      setProfileOpen(false);
      setMobileOpen(false);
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

  const closeMenu = () => {
    setMobileOpen(false);
    setProfileOpen(false);
  };

  const handleHomeClick = () => {
    closeMenu();
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleGroupToggle = (group) => {
    if (!sidebarOpen) {
      setSidebarOpen(true);
      if (group === "tools") {
        setServicesOpen(true);
        setBlogOpen(false);
      } else {
        setBlogOpen(true);
        setServicesOpen(false);
      }
      return;
    }
    if (group === "tools") {
      setServicesOpen((open) => !open);
      setBlogOpen(false);
    } else {
      setBlogOpen((open) => !open);
      setServicesOpen(false);
    }
  };

  const isHomeActive = pathname === "/" && hash !== "#help";
  const isNoticeActive = pathname === "/notice";
  const isHelpActive = pathname === "/" && hash === "#help";

  return (
    <>
      {/* Mobile top-left toggle */}
      <button
        type="button"
        className="dd-mobile-toggle"
        aria-label={mobileOpen ? "Close navigation sidebar" : "Open navigation sidebar"}
        aria-expanded={mobileOpen}
        onClick={() => setMobileOpen((open) => !open)}
      >
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="3" />
          <path d="M9 3v18" />
        </svg>
      </button>

      {mobileOpen && (
        <div
          className="dd-sidebar-backdrop"
          aria-hidden="true"
          onClick={() => setMobileOpen(false)}
        />
      )}

      <aside
        className={`dd-sidebar ${sidebarOpen ? "is-open" : "is-collapsed"} ${
          mobileOpen ? "is-mobile-open" : ""
        }`}
        aria-label="Main navigation"
      >
        {/* Top: Brand + panel toggle */}
        <div className="dd-sidebar__top">
          <Link
            className="dd-sidebar__brand"
            to="/"
            aria-label="DeadlineDesk home"
            title="DeadlineDesk"
            onClick={handleHomeClick}
          >
            <span className="dd-sidebar__logo">DD</span>
            {sidebarOpen && (
              <span className="dd-sidebar__brand-text">
                <span className="dd-sidebar__brand-name">DeadlineDesk</span>
                <small>ALWAYS STAY ALERT</small>
              </span>
            )}
          </Link>

          <button
            type="button"
            className="dd-sidebar__toggle"
            aria-label={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
            aria-expanded={sidebarOpen}
            title={sidebarOpen ? "Collapse sidebar" : "Expand sidebar"}
            onClick={() => setSidebarOpen((open) => !open)}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="3" y="3" width="18" height="18" rx="3" />
              <path d="M9 3v18" />
            </svg>
          </button>
        </div>

        {/* Scrollable link list */}
        <nav className="dd-sidebar__nav" aria-label="Sidebar links">
          <Link
            to="/"
            className={`dd-sidebar__link ${isHomeActive ? "is-active" : ""}`}
            title="Home"
            onClick={handleHomeClick}
          >
            <svg className="dd-sidebar__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M3 10.5L12 3l9 7.5" />
              <path d="M5 9.5V20a1 1 0 0 0 1 1h4v-6h4v6h4a1 1 0 0 0 1-1V9.5" />
            </svg>
            {sidebarOpen && <span>Home</span>}
          </Link>

          <Link
            to="/notice"
            className={`dd-sidebar__link ${isNoticeActive ? "is-active" : ""}`}
            title="Notice"
            onClick={closeMenu}
          >
            <svg className="dd-sidebar__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 0 1-3.46 0" />
            </svg>
            {sidebarOpen && <span>Notice</span>}
          </Link>

          <a
            href="https://www.ignou.ac.in/"
            className="dd-sidebar__link"
            target="_blank"
            rel="noopener noreferrer"
            title="Ignou"
            onClick={closeMenu}
          >
            <svg className="dd-sidebar__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
              <path d="M6 12v5c3 3 9 3 12 0v-5" />
            </svg>
            {sidebarOpen && <span>Ignou</span>}
          </a>

          {/* Student Tools */}
          <div className="dd-sidebar__group">
            <button
              type="button"
              className="dd-sidebar__link dd-sidebar__trigger"
              aria-expanded={sidebarOpen && servicesOpen}
              title="Student Tools"
              onClick={() => handleGroupToggle("tools")}
            >
              <svg className="dd-sidebar__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <rect x="2" y="7" width="20" height="14" rx="2" />
                <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
              </svg>
              {sidebarOpen && (
                <>
                  <span className="dd-sidebar__label">Student Tools</span>
                  <span className={`dd-sidebar__chevron ${servicesOpen ? "is-open" : ""}`} aria-hidden="true">
                    ▾
                  </span>
                </>
              )}
            </button>

            {sidebarOpen && servicesOpen && (
              <div className="dd-sidebar__submenu">
                {studentTools.map(([label, url]) => (
                  <a
                    key={label}
                    className="dd-sidebar__sublink"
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

          <a
            href="/#help"
            className={`dd-sidebar__link ${isHelpActive ? "is-active" : ""}`}
            title="Help"
            onClick={closeMenu}
          >
            <svg className="dd-sidebar__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="12" cy="12" r="10" />
              <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
              <line x1="12" y1="17" x2="12.01" y2="17" />
            </svg>
            {sidebarOpen && <span>Help</span>}
          </a>

          {/* Regional Centres */}
          <div className="dd-sidebar__group">
            <button
              type="button"
              className="dd-sidebar__link dd-sidebar__trigger"
              aria-expanded={sidebarOpen && blogOpen}
              title="Regional Centres"
              onClick={() => handleGroupToggle("rc")}
            >
              <svg className="dd-sidebar__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                <circle cx="12" cy="10" r="3" />
              </svg>
              {sidebarOpen && (
                <>
                  <span className="dd-sidebar__label">Regional Centres</span>
                  <span className={`dd-sidebar__chevron ${blogOpen ? "is-open" : ""}`} aria-hidden="true">
                    ▾
                  </span>
                </>
              )}
            </button>

            {sidebarOpen && blogOpen && (
              <div className="dd-sidebar__submenu">
                {regionalCentres.map(([label, url]) =>
                  url.startsWith("/") ? (
                    <Link
                      key={label}
                      className="dd-sidebar__sublink"
                      to={url}
                      onClick={closeMenu}
                    >
                      {label}
                    </Link>
                  ) : (
                    <a
                      key={label}
                      className="dd-sidebar__sublink"
                      href={url || "#"}
                      target={/^https?:\/\//i.test(url) ? "_blank" : undefined}
                      rel={/^https?:\/\//i.test(url) ? "noopener noreferrer" : undefined}
                      onClick={closeMenu}
                    >
                      {label}
                    </a>
                  )
                )}
              </div>
            )}
          </div>

          <a
            href={githubUrl || "#"}
            className="dd-sidebar__link"
            target={/^https?:\/\//i.test(githubUrl) ? "_blank" : undefined}
            rel={/^https?:\/\//i.test(githubUrl) ? "noopener noreferrer" : undefined}
            title="GitHub"
            onClick={closeMenu}
          >
            <svg
              className="dd-sidebar__icon"
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="currentColor"
              aria-hidden="true"
            >
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12z" />
            </svg>
            {sidebarOpen && <span>GitHub</span>}
          </a>
        </nav>

        {/* Bottom: Account */}
        <div className="dd-sidebar__account" ref={profileRef}>
          {isAuthenticated ? (
            <div className="dd-sidebar__profile-wrap">
              {profileOpen && (
                <div className="dd-sidebar__popup" role="menu">
                  <button
                    type="button"
                    className="dd-sidebar__logout"
                    onClick={handleLogout}
                    disabled={logoutLoading}
                  >
                    {logoutLoading ? "Signing out…" : "Log out"}
                  </button>
                </div>
              )}

              <button
                type="button"
                className="dd-sidebar__profile-btn"
                aria-expanded={profileOpen}
                aria-label="User profile menu"
                title="Account"
                onClick={() => setProfileOpen((open) => !open)}
              >
                <span className="dd-sidebar__avatar" aria-hidden="true">
                  U
                </span>
                {sidebarOpen && <span className="dd-sidebar__user-name">Account</span>}
              </button>
            </div>
          ) : (
            <Link
              to="/signin"
              className="dd-sidebar__signin"
              title="Sign in"
              onClick={closeMenu}
            >
              <svg className="dd-sidebar__icon" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                <polyline points="10 17 15 12 10 7" />
                <line x1="15" y1="12" x2="3" y2="12" />
              </svg>
              {sidebarOpen && <span>Sign in</span>}
            </Link>
          )}
        </div>
      </aside>
    </>
  );
}
