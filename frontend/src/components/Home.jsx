import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import baseUrl from "../scripts/baseUrl";
import githubStarVideo from "../../assets/github_star-no-watermark.mp4";
import "../css/Home.css";

const BASE = (baseUrl.baseURL || "").replace(/\/+$/, "");

const PLACEHOLDER_STEPS = [
  {
    number: "01",
    title: "We collect notices",
    text: "From official IGNOU pages.",
  },
  {
    number: "02",
    title: "We highlight deadlines",
    text: "Urgent dates get their own section.",
  },
  {
    number: "03",
    title: "You check one place",
    text: "Search notices and see what is due.",
  },
];

const PLACEHOLDER_FAQS = [
  {
    question: "Is this an official IGNOU site?",
    answer:
      "No. DeadlineDesk is not run by IGNOU. Always confirm dates on the official IGNOU website.",
  },
  {
    question: "Where do the notices and dates come from?",
    answer:
      "Notices are collected from official IGNOU pages. Urgent deadlines are added by hand.",
  },
  {
    question: "Is it free?",
    answer: "Yes. It's completely free.",
  },
];

const PLACEHOLDER_GITHUB_URL = "https://github.com/Harsh-dev-8/deadline_desk";

/* Colour rule: 5 days or fewer = red, 6–14 days = yellow, more = green. */
function deadlineTone(daysLeft) {
  if (daysLeft <= 5) return "is-urgent";
  if (daysLeft <= 14) return "is-soon";
  return "is-open";
}

export default function Home() {
  const [deadlines, setDeadlines] = useState([]);
  const [deadlinesLoading, setDeadlinesLoading] = useState(true);
  const [deadlinesError, setDeadlinesError] = useState("");
  const [stepsVisible, setStepsVisible] = useState(false);
  const stepsRef = useRef(null);
  const [openFaqIndex, setOpenFaqIndex] = useState(null);
  const [contactLoading, setContactLoading] = useState(false);
  const [contactError, setContactError] = useState("");
  const [contactSuccess, setContactSuccess] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function fetchDeadlines() {
      setDeadlinesLoading(true);
      setDeadlinesError("");
      try {
        const res = await fetch(`${BASE}/api/deadlines/`, {
          signal: controller.signal,
        });
        if (!res.ok) {
          throw new Error("Failed to load deadlines.");
        }
        const data = await res.json();
        setDeadlines(Array.isArray(data) ? data : []);
      } catch (err) {
        if (err.name === "AbortError") return;
        setDeadlinesError(err.message || "Failed to load deadlines.");
      } finally {
        if (!controller.signal.aborted) {
          setDeadlinesLoading(false);
        }
      }
    }

    fetchDeadlines();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const el = stepsRef.current;
    if (
      !el ||
      typeof IntersectionObserver === "undefined" ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setStepsVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setStepsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.15 }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const handleContactSubmit = async (event) => {
    event.preventDefault();
    setContactError("");
    setContactSuccess("");

    const form = event.currentTarget;
    const formData = new FormData(form);
    const email = String(formData.get("email") || "").trim();
    const subject = String(formData.get("subject") || "").trim();
    const message = String(formData.get("message") || "").trim();

    if (!email || !subject || !message) {
      setContactError("Please fill in your email, subject, and message.");
      return;
    }

    setContactLoading(true);
    try {
      // Backend endpoint to implement: POST /api/contact/
      const res = await fetch(`${BASE}/api/contact/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, subject, message }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          data.detail || data.message || "Failed to send message. Please try again."
        );
      }

      setContactSuccess("Message sent! We will reply within 2 days.");
      form.reset();
    } catch (err) {
      setContactError(err.message || "Something went wrong. Please try again.");
    } finally {
      setContactLoading(false);
    }
  };

  const formatDaysLeft = (daysLeft) => {
    if (daysLeft === 0) return "Today";
    if (daysLeft === 1) return "1 day left";
    return `${daysLeft} days left`;
  };

  return (
    <main className="dd-home">
      <div className="dd-home__container">
        {/* 1. Hero */}
        <section className="dd-home__section" id="deadlines">
          <div className="dd-home__hero">
            <div>
              <h1 className="dd-home__hero-title">
                Never miss another{" "}
                <span className="dd-home__highlight">IGNOU deadline</span>.
              </h1>
              <p className="dd-home__hero-copy">
                Exam forms, assignments and re-registration dates are buried
                across many pages. DeadlineDesk reads the official notices and
                shows you what is due next, in one place.
              </p>
              <div className="dd-home__actions">
                <Link
                  to="/notice"
                  className="dd-home__btn"
                  style={{ color: "#ffffff" }}
                >
                  See all notices
                </Link>
              </div>
            </div>

            <div>
              <h2 className="dd-home__next-title">
                <span className="dd-home__flame" aria-hidden="true">🔥</span>{" "}
                Hot &amp; Urgent Deadlines
              </h2>
              {deadlinesLoading ? (
                <p className="dd-home__deadline-status">Loading deadlines...</p>
              ) : deadlinesError ? (
                <p className="dd-home__deadline-status">{deadlinesError}</p>
              ) : deadlines.length === 0 ? (
                <ul className="dd-home__deadline-list">
                  <li className="dd-home__deadline-card is-open">
                    <div className="dd-home__deadline-info">
                      <h3 className="dd-home__deadline-title">
                        No urgent deadlines right now.
                      </h3>
                      <p className="dd-home__deadline-status">
                        Check back soon for upcoming dates.
                      </p>
                    </div>
                  </li>
                </ul>
              ) : (
                <ul className="dd-home__deadline-list">
                  {deadlines.map((deadline, index) => {
                    const tone = ["is-urgent", "is-soon", "is-open"][index % 3];
                    return (
                    <li
                      key={deadline.id}
                      className={`dd-home__deadline-card dd-home__deadline-card--hot ${tone}`}
                    >
                      <div className="dd-home__deadline-info">
                        <h3 className="dd-home__deadline-title">
                          {deadline.title}
                        </h3>
                        <p className="dd-home__deadline-status">
                          {deadline.subtitle}
                        </p>
                      </div>
                      <span className="dd-home__days-pill">
                        {formatDaysLeft(deadline.days_left)}
                      </span>
                    </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </div>
        </section>

        {/* 3. How it works */}
        <section className="dd-home__section">
          <div className="dd-home__section-heading">
            <h2 className="dd-home__section-title">How it works</h2>
            <p className="dd-home__subtitle">
              Three steps from scattered pages to one clear list.
            </p>
          </div>
          <div
            ref={stepsRef}
            className={`dd-home__steps-grid${stepsVisible ? " is-visible" : ""}`}
          >
            {PLACEHOLDER_STEPS.map((step, index) => (
              <article
                key={step.number}
                className="dd-home__step-card"
                style={{ "--step-delay": `${index * 110}ms` }}
              >
                <p className="dd-home__step-number">{step.number}</p>
                <h3 className="dd-home__step-title">{step.title}</h3>
                <p className="dd-home__step-text">{step.text}</p>
              </article>
            ))}
          </div>
        </section>

        {/* 5. Common questions */}
        <section className="dd-home__section" id="faqs">
          <div className="dd-home__section-heading">
            <h2 className="dd-home__section-title">Common questions</h2>
            <p className="dd-home__subtitle">
              Quick answers about where notices come from and how this site
              works.
            </p>
          </div>

          <p className="dd-home__note-box">
            Not an official site. DeadlineDesk is not run by IGNOU. Always
            confirm a deadline on the official IGNOU website before you act.
          </p>

          <div className="dd-home__faq-list">
            {PLACEHOLDER_FAQS.map((faq, index) => {
              const isOpen = openFaqIndex === index;
              return (
                <div
                  key={faq.question}
                  className={`dd-home__faq-item${isOpen ? " is-open" : ""}`}
                >
                  <button
                    type="button"
                    className="dd-home__faq-question"
                    aria-expanded={isOpen}
                    onClick={() =>
                      setOpenFaqIndex(isOpen ? null : index)
                    }
                  >
                    <span>{faq.question}</span>
                    <span className="dd-home__faq-icon" aria-hidden="true">
                      +
                    </span>
                  </button>
                  <div className="dd-home__faq-panel">
                    <div className="dd-home__faq-panel-inner">
                      <p className="dd-home__faq-answer">{faq.answer}</p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          <p className="dd-home__faq-footer">
            Found something wrong?{" "}
            <a href="#help" className="dd-home__faq-link">
              Tell us
            </a>
          </p>
        </section>

        {/* 6. Need help? */}
        <section className="dd-home__section" id="help">
          <div className="dd-home__help-card">
            <div className="dd-home__help-content">
              <h2 className="dd-home__section-title">Need help?</h2>
              <p className="dd-home__help-text">
                Found a problem, a wrong date, or have an idea? Send us a
                message. We usually reply within 1-2 days.
              </p>
            </div>

            <form className="dd-home__form" onSubmit={handleContactSubmit}>
            <div className="dd-home__field">
              <label className="dd-home__label" htmlFor="home-contact-email">
                Your email
              </label>
              <input
                className="dd-home__input"
                id="home-contact-email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="name@example.com"
                required
              />
            </div>

            <div className="dd-home__field">
              <label className="dd-home__label" htmlFor="home-contact-subject">
                Subject
              </label>
              <input
                className="dd-home__input"
                id="home-contact-subject"
                name="subject"
                type="text"
                required
              />
            </div>

            <div className="dd-home__field">
              <label className="dd-home__label" htmlFor="home-contact-message">
                Message
              </label>
              <textarea
                className="dd-home__input dd-home__textarea"
                id="home-contact-message"
                name="message"
                rows={6}
                required
              />
            </div>

            {contactError && (
              <p
                role="alert"
                style={{
                  margin: 0,
                  padding: "10px 14px",
                  borderRadius: "12px",
                  border: "1px solid #fecaca",
                  background: "#fef2f2",
                  color: "#991b1b",
                  fontSize: "14px",
                  fontWeight: 600,
                }}
              >
                {contactError}
              </p>
            )}

            {contactSuccess && (
              <p
                role="status"
                style={{
                  margin: 0,
                  padding: "10px 14px",
                  borderRadius: "12px",
                  border: "1px solid #bbf7d0",
                  background: "#f0fdf4",
                  color: "#166534",
                  fontSize: "14px",
                  fontWeight: 600,
                }}
              >
                {contactSuccess}
              </p>
            )}

            <button
              type="submit"
              disabled={contactLoading}
              className="dd-home__btn dd-home__btn--blue dd-home__send-btn"
            >
              {contactLoading ? "Sending..." : "Send message"}
            </button>
              </form>
            </div>
          </section>

        {/* 7. GitHub star guide */}
        <section className="dd-home__section">
          <div className="dd-home__github-card">
            <h2 className="dd-home__github-title">
              Like DeadlineDesk? Give it a star
            </h2>
            <p className="dd-home__github-text">
              A free GitHub star helps more students find the site. It takes
              20 seconds.
            </p>

            <div className="dd-home__github-grid">
              <div>
                <ol className="dd-home__github-steps">
                  <li>Open our GitHub page with the button below.</li>
                  <li>Sign in to your GitHub account.</li>
                  <li>Find the Star button near the top right.</li>
                  <li>Click it. The star turns yellow.</li>
                  <li>That is all. Thank you!</li>
                </ol>
                <a
                  className="dd-home__btn dd-home__btn--white dd-home__github-btn"
                  href={PLACEHOLDER_GITHUB_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open GitHub
                </a>
              </div>

              <div className="dd-home__screenshots">
                <div className="dd-home__screenshot">
                  <video
                    src={githubStarVideo}
                    autoPlay
                    loop
                    muted
                    playsInline
                    aria-label="DeadlineDesk GitHub star demo"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
