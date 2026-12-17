import { Link } from "react-router-dom";
import "../css/Home.css";

const PLACEHOLDER_DEADLINES = [
  {
    title: "Re-registration for January 2027 Session",
    status: "Portal is open now",
    daysLeft: 18,
  },
  {
    title: "TEE Exam Form (Dec 2026)",
    status: "Last date to apply is 20 Dec 2026",
    daysLeft: 3,
  },
  {
    title: "Assignment Submission",
    status: "Submit at your study centre",
    daysLeft: 9,
  },
];

const PLACEHOLDER_NOTICES = [
  {
    title: "TEE Exam Form for December 2026 Session",
    issuer: "IGNOU Headquarters",
    category: "Notification",
    posted: "10 Dec 2026",
  },
  {
    title: "Assignment Submission Guidelines for January 2027 Session",
    issuer: "Regional Centre Delhi 1",
    category: "Announcement",
    posted: "8 Dec 2026",
  },
  {
    title: "Re-registration for January 2027 Session Begins",
    issuer: "IGNOU Headquarters",
    category: "Notification",
    posted: "5 Dec 2026",
  },
  {
    title: "Practical Examination Schedule for BCA and MCA Programmes",
    issuer: "Regional Centre Karnal",
    category: "Announcement",
    posted: "28 Nov 2026",
  },
  {
    title: "Hall Ticket Download for TEE December 2026",
    issuer: "IGNOU Headquarters",
    category: "Notification",
    posted: "24 Nov 2026",
  },
];

const PLACEHOLDER_STEPS = [
  {
    number: 1,
    tone: "blue",
    title: "We read the notices",
    text: "Our scraper checks the official IGNOU pages for new circulars.",
  },
  {
    number: 2,
    tone: "yellow",
    title: "We put them in one list",
    text: "Every notice is sorted by date and category in one table.",
  },
  {
    number: 3,
    tone: "green",
    title: "You check one place",
    text: "Open DeadlineDesk, search your exam, and see what is due.",
  },
];

const PLACEHOLDER_FAQS = [
  {
    question: "Where do the notices come from?",
    answer: "From the official IGNOU pages and regional centre pages.",
  },
  {
    question: "How often does it update?",
    answer: "[PLACEHOLDER: I will write the real answer.]",
  },
  {
    question: "Is it free?",
    answer: "Yes. You can read every notice without paying.",
  },
  {
    question: "I found a wrong date. What do I do?",
    answer: "Send us a message using the help form below.",
  },
];

/* Placeholder URL — replace with the real repository URL later. */
const PLACEHOLDER_GITHUB_URL = "https://github.com/Harsh-dev-8/deadline_desk";

/* Colour rule: 5 days or fewer = red, 6–14 days = yellow, more = green. */
function deadlineTone(daysLeft) {
  if (daysLeft <= 5) return "is-urgent";
  if (daysLeft <= 14) return "is-soon";
  return "is-open";
}

export default function Home() {
  const nextDeadlines = [...PLACEHOLDER_DEADLINES].sort(
    (a, b) => a.daysLeft - b.daysLeft,
  );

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
                <Link to="/notice" className="dd-home__btn">
                  See active deadlines
                </Link>
                <Link
                  to="/notice"
                  className="dd-home__btn dd-home__btn--white"
                >
                  Read latest notices
                </Link>
              </div>
            </div>

            <div>
              <h2 className="dd-home__next-title">Next deadlines</h2>
              <ul className="dd-home__deadline-list">
                {nextDeadlines.map((deadline) => (
                  <li
                    key={deadline.title}
                    className={`dd-home__deadline-card ${deadlineTone(deadline.daysLeft)}`}
                  >
                    <div className="dd-home__deadline-info">
                      <h3 className="dd-home__deadline-title">
                        {deadline.title}
                      </h3>
                      <p className="dd-home__deadline-status">
                        {deadline.status}
                      </p>
                    </div>
                    <span className="dd-home__days-pill">
                      {deadline.daysLeft}{" "}
                      {deadline.daysLeft === 1 ? "day" : "days"}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* 2. Latest notices */}
        <section className="dd-home__section" id="notices">
          <div className="dd-home__section-head">
            <div>
              <h2 className="dd-home__section-title">Latest notices</h2>
              <p className="dd-home__subtitle">
                Recent circulars and announcements from IGNOU, in one place.
              </p>
            </div>
            <Link to="/notice" className="dd-home__btn">
              View all notices
            </Link>
          </div>

          <div className="dd-home__table-card">
            <div className="dd-home__table-wrap">
              <table className="dd-home__table">
                <thead>
                  <tr>
                    <th scope="col">Title</th>
                    <th scope="col">Issuer</th>
                    <th scope="col">Category</th>
                    <th scope="col">Posted</th>
                  </tr>
                </thead>
                <tbody>
                  {PLACEHOLDER_NOTICES.map((notice) => (
                    <tr key={notice.title}>
                      <td className="dd-home__table-title">{notice.title}</td>
                      <td>{notice.issuer}</td>
                      <td>
                        <span
                          className={`dd-home__tag dd-home__tag--${notice.category.toLowerCase()}`}
                        >
                          {notice.category}
                        </span>
                      </td>
                      <td>{notice.posted}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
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
          <div className="dd-home__steps-grid">
            {PLACEHOLDER_STEPS.map((step) => (
              <article
                key={step.number}
                className={`dd-home__step-card dd-home__step-card--${step.tone}`}
              >
                <p className="dd-home__step-number">{step.number}</p>
                <h3 className="dd-home__step-title">{step.title}</h3>
                <p className="dd-home__step-text">{step.text}</p>
              </article>
            ))}
          </div>
        </section>

        {/* 4. Why I built this */}
        <section className="dd-home__section">
          <div className="dd-home__why-card">
            <h2 className="dd-home__why-title">Why I built this</h2>
            <p className="dd-home__why-text">
              I am an IGNOU student, and I missed my TEE exam form because the
              notice was buried in an old page. I built DeadlineDesk so no
              other student has to go through that.
            </p>
          </div>
        </section>

        {/* 5. Questions students ask */}
        <section className="dd-home__section" id="faqs">
          <div className="dd-home__section-heading">
            <h2 className="dd-home__section-title">Questions students ask</h2>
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
            {PLACEHOLDER_FAQS.map((faq) => (
              <details key={faq.question} className="dd-home__faq-item">
                <summary className="dd-home__faq-question">
                  {faq.question}
                </summary>
                <p className="dd-home__faq-answer">{faq.answer}</p>
              </details>
            ))}
          </div>
        </section>

        {/* 6. Need help? */}
        <section className="dd-home__section" id="help">
          <div className="dd-home__help-grid">
            <div>
              <h2 className="dd-home__section-title">Need help?</h2>
              <p className="dd-home__help-text">
                Found a problem, a wrong date, or have an idea? Send us a
                message. We usually reply within 2 days.
              </p>
            </div>

            <div className="dd-home__form-card">
              {/* TODO: connect to backend
                  Error state: add class `dd-home__input--error` to a field and
                  render a `dd-home__field-error` message below it.
                  Success state: render a `dd-home__form-success` message.
                  The Send button stays disabled-ready via the `:disabled`
                  styles on `dd-home__btn`. */}
              <form className="dd-home__form">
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
                  />
                </div>

                <button
                  type="button"
                  className="dd-home__btn dd-home__btn--blue dd-home__send-btn"
                >
                  Send message
                </button>
              </form>
            </div>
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
                {/* TODO: swap each placeholder box for an <img> tag, e.g.
                    <img src="..." alt="Screenshot 1: ..." /> — the
                    `.dd-home__screenshot img` styles already fit images
                    into the box with object-fit: contain. */}
                <div className="dd-home__screenshot">
                  <span>Screenshot 1</span>
                </div>
                <div className="dd-home__screenshot">
                  <span>Screenshot 2</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
