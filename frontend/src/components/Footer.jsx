export default function Footer({ compact }) {
  const year = new Date().getFullYear();

  const studentLinks = [
    ["Assignment Submission", "https://lms.ignouonline.ac.in/"],
    ["Re-registration Portal", "https://ignou.samarth.edu.in/index.php/site/login"],
    ["Grade Card Status", "https://www.ignou.ac.in/pages/60"],
    ["Hall Ticket Download", "https://ignou.samarth.edu.in/index.php/site/login"],
  ];

  return (
    <footer className="vq-site-footer">
      <style>{`
        .vq-site-footer {
          border-top: 1px solid rgba(255, 255, 255, 0.12);
          background: #1d1236;
          color: #d3c8ee;
          font-family: "Space Grotesk", ui-sans-serif, system-ui, -apple-system,
            "Segoe UI", sans-serif;
          font-weight: 500;
        }

        .vq-site-footer *,
        .vq-site-footer *::before,
        .vq-site-footer *::after {
          box-sizing: border-box;
        }

        .vq-site-footer a,
        .vq-site-footer button {
          font-family: inherit;
          color: inherit;
        }

        .vq-site-footer :focus-visible {
          outline: 2px solid #f0719b;
          outline-offset: 2px;
        }

        .vq-footer-container {
          width: min(1180px, calc(100% - 48px));
          margin: 0 auto;
        }

        .vq-footer-main {
          display: grid;
          grid-template-columns: 1.4fr 1fr 1fr 1.15fr;
          gap: 48px;
          padding: 64px 0 52px;
        }

        .vq-footer-brand {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          color: #ffffff;
          text-decoration: none;
          border-radius: 10px;
        }

        .vq-footer-symbol {
          display: grid;
          place-items: center;
          width: 45px;
          height: 45px;
          flex-shrink: 0;
          border: 1px solid rgba(255, 255, 255, 0.16);
          border-radius: 12px;
          background: #6d3fd1;
          color: #ffffff;
          font-size: 17px;
          font-weight: 700;
          letter-spacing: -1px;
        }

        .vq-footer-brand-name {
          display: block;
          color: #ffffff;
          font-size: 23px;
          font-weight: 700;
          letter-spacing: -0.5px;
          line-height: 1;
        }

        .vq-footer-brand small {
          display: block;
          margin-top: 5px;
          color: #d3c8ee;
          font-size: 9px;
          font-weight: 700;
          letter-spacing: 2px;
        }

        .vq-footer-about p {
          max-width: 320px;
          margin: 20px 0 0;
          color: #d3c8ee;
          font-size: 14px;
          font-weight: 500;
          line-height: 1.65;
        }

        .vq-footer-col h3 {
          margin: 0 0 20px;
          color: #ffffff;
          font-size: 16px;
          font-weight: 700;
          line-height: 1.2;
        }

        .vq-footer-col h3::after {
          content: "";
          display: block;
          width: 36px;
          height: 3px;
          margin-top: 10px;
          border-radius: 999px;
          background: #f0719b;
        }

        .vq-footer-links {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .vq-footer-link {
          display: inline-flex;
          align-items: center;
          align-self: flex-start;
          color: #d3c8ee;
          font-size: 14px;
          font-weight: 500;
          text-decoration: none;
          border: 1px solid transparent;
          border-radius: 8px;
          padding: 6px 12px;
          margin-left: -12px;
          transition: color 0.18s ease, background-color 0.18s ease;
        }

        .vq-footer-link:hover {
          background: rgba(255, 255, 255, 0.08);
          color: #ffffff;
        }

        .vq-footer-contact {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .vq-footer-contact-item {
          display: flex;
          align-items: center;
          gap: 10px;
          color: #d3c8ee;
          font-size: 14px;
          font-weight: 500;
          line-height: 1.5;
        }

        .vq-footer-contact-icon {
          display: flex;
          align-items: center;
          justify-content: center;
          width: 24px;
          height: 24px;
          flex-shrink: 0;
          color: #d3c8ee;
        }

        .vq-footer-contact-text {
          padding: 6px 12px;
          margin-left: -12px;
          border: 1px solid transparent;
        }

        .vq-footer-socials {
          margin-top: 8px;
        }

        .vq-footer-github {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 8px 18px;
          border: 1px solid rgba(255, 255, 255, 0.18);
          border-radius: 12px;
          background: transparent;
          color: #ffffff;
          font-size: 14px;
          font-weight: 700;
          text-decoration: none;
          transition: background-color 0.18s ease, border-color 0.18s ease,
            transform 0.18s ease;
          cursor: pointer;
        }

        .vq-footer-github:hover {
          background: #6d3fd1;
          border-color: #6d3fd1;
          color: #ffffff;
          transform: translateY(-1px);
        }

        .vq-footer-github:active {
          transform: translateY(0);
        }

        .vq-footer-bottom {
          background: #150d29;
          border-top: 1px solid rgba(255, 255, 255, 0.12);
          color: #d3c8ee;
        }

        .vq-footer-bottom-inner {
          min-height: 64px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 18px;
        }

        .vq-footer-bottom p {
          margin: 0;
          color: #d3c8ee;
          font-size: 13px;
          font-weight: 500;
        }

        @media (max-width: 900px) {
          .vq-footer-main {
            grid-template-columns: 1fr 1fr;
            gap: 40px 32px;
          }
        }

        @media (max-width: 600px) {
          .vq-footer-container {
            width: calc(100% - 34px);
          }
          .vq-footer-main {
            grid-template-columns: 1fr;
            gap: 36px;
            padding: 48px 0 36px;
          }
          .vq-footer-about p {
            max-width: 100%;
          }
          .vq-footer-bottom-inner {
            align-items: flex-start;
            flex-direction: column;
            justify-content: center;
            padding: 18px 0;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .vq-site-footer *,
          .vq-site-footer *::before,
          .vq-site-footer *::after {
            transition: none !important;
            animation: none !important;
          }
          .vq-footer-github:hover,
          .vq-footer-github:active {
            transform: none;
          }
        }
      `}</style>

      <div className="vq-footer-container vq-footer-main">
        <div className="vq-footer-about">
          <a
            className="vq-footer-brand"
            href="/"
            aria-label="DeadlineDesk home"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: "smooth" });
            }}
          >
            <span className="vq-footer-symbol">DD</span>
            <span>
              <span className="vq-footer-brand-name">DeadlineDesk</span>
              <small>ALWAYS STAY ALERT</small>
            </span>
          </a>
          <p>
            DeadlineDesk scrapes official IGNOU circulars and regional centre notices
            to ensure students never miss another exam form, assignment date, or re-registration window.
          </p>
        </div>

        <div className="vq-footer-col">
          <h3>Quick Links</h3>
          <div className="vq-footer-links">
            <a href="/" className="vq-footer-link">Home</a>
            <a href="#deadlines" className="vq-footer-link">Active Deadlines</a>
            <a href="/notice" className="vq-footer-link">Notice Feed</a>
            <a href="#faqs" className="vq-footer-link">Student FAQs</a>
            <a href="https://ignou.ac.in" target="_blank" rel="noreferrer" className="vq-footer-link">Official IGNOU</a>
          </div>
        </div>

        <div className="vq-footer-col">
          <h3>Student Portals</h3>
          <div className="vq-footer-links">
            {studentLinks.map(([label, url]) => (
              <a
                key={label}
                href={url}
                target="_blank"
                rel="noopener noreferrer"
                className="vq-footer-link"
              >
                {label}
              </a>
            ))}
          </div>
        </div>

        <div className="vq-footer-col">
          <h3>Student Support</h3>
          <div className="vq-footer-contact">
            <div className="vq-footer-contact-item">
              <span className="vq-footer-contact-icon" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#000000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
                  <circle cx="12" cy="10" r="3" />
                </svg>
              </span>
              <span className="vq-footer-contact-text">New Delhi, India (IGNOU Hub)</span>
            </div>

            <div className="vq-footer-contact-item">
              <span className="vq-footer-contact-icon" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#000000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="20" height="16" x="2" y="4" rx="2" />
                  <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
                </svg>
              </span>
              <a href="mailto:support@deadlinedesk.live" className="vq-footer-link">
                support@deadlinedesk.live
              </a>
            </div>

            <div className="vq-footer-contact-item">
              <span className="vq-footer-contact-icon" aria-hidden="true">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#000000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M22 10v6M2 10l10-5 10 5-10 5z" />
                  <path d="M6 12v5c0 2 2 3 6 3s6-1 6-3v-5" />
                </svg>
              </span>
              <span className="vq-footer-contact-text">Built by IGNOU student</span>
            </div>

            <div className="vq-footer-socials" aria-label="Social links">
              <a
                href="https://github.com/Harsh-dev-8/deadline_desk"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="GitHub"
                className="vq-footer-github"
              >
                GitHub
              </a>
            </div>
          </div>
        </div>
      </div>

      <div className="vq-footer-bottom">
        <div className="vq-footer-container vq-footer-bottom-inner">
          <p>© {year} DeadlineDesk. Built independently by IGNOU student.</p>
        </div>
      </div>
    </footer>
  );
}